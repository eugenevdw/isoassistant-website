"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ADS_MEASUREMENT_CONSENT_COOKIE,
  captureAdsClickReference,
  disableAdsMeasurement,
  enableAdsMeasurement,
  isAdsMeasurementAvailable,
  measureAdsPageView,
} from "../../lib/ads-measurement";
import {
  ANALYTICS_CONSENT_COOKIE,
  ANALYTICS_MEASUREMENT_ID,
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_FIELDS,
  trackAnalyticsEvent,
} from "../../lib/analytics";

type Consent = "accepted" | "declined" | null;

function readConsent(cookieName: string): Consent {
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${cookieName}=`));
  const value = match?.split("=").slice(1).join("=");
  return value === "accepted" || value === "declined" ? value : null;
}

function writeCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Domain=.isoassistant.com; Max-Age=${maxAge}; SameSite=Lax; Secure`;
}

function captureAttribution(allowAds: boolean) {
  const url = new URL(window.location.href);
  const attribution: Record<string, string> = {};

  for (const field of ATTRIBUTION_FIELDS) {
    const value = url.searchParams.get(field)?.trim();
    if (value) {
      attribution[field] = value.slice(0, 300);
    }
  }

  const google = ["gclid", "gbraid", "wbraid"].some((key) => Boolean(url.searchParams.get(key)?.trim()));
  const chatgpt = allowAds && isAdsMeasurementAvailable() && captureAdsClickReference();
  if (google || chatgpt) {
    attribution.click_source = google && chatgpt ? "conflict" : google ? "google" : "chatgpt";
  }

  const existingAttribution = document.cookie
    .split("; ")
    .some((entry) => entry.startsWith(`${ATTRIBUTION_COOKIE}=`));
  if (existingAttribution && !attribution.click_source && !attribution.utm_source) return;

  attribution.landing_path = url.pathname.slice(0, 300);

  if (document.referrer) {
    try {
      attribution.referrer_host = new URL(document.referrer).hostname.slice(0, 300);
    } catch {
      // Ignore an invalid browser referrer.
    }
  }

  writeCookie(ATTRIBUTION_COOKIE, JSON.stringify(attribution), 60 * 60 * 24 * (chatgpt ? 30 : 90));
}

function enableAnalytics() {
  (window as typeof window & Record<string, unknown>)[`ga-disable-${ANALYTICS_MEASUREMENT_ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag commands must be Arguments objects, not plain arrays.
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("consent", "update", { analytics_storage: "granted" });
  window.gtag("config", ANALYTICS_MEASUREMENT_ID, {
    linker: { domains: ["isoassistant.com", "app.isoassistant.com"] },
  });
}

function disableAnalytics() {
  (window as typeof window & Record<string, unknown>)[`ga-disable-${ANALYTICS_MEASUREMENT_ID}`] = true;
  window.gtag?.("consent", "update", { analytics_storage: "denied" });
  for (const entry of document.cookie.split("; ")) {
    const name = entry.split("=")[0];
    if (name === "_gid" || name.startsWith("_ga") || name === ATTRIBUTION_COOKIE) {
      document.cookie = `${name}=; Path=/; Domain=.isoassistant.com; Max-Age=0; SameSite=Lax; Secure`;
    }
  }
}

export function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>(null);
  const [adsConsent, setAdsConsent] = useState<Consent>(null);
  const [adsMeasurementAvailable, setAdsMeasurementAvailable] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedConsent = readConsent(ANALYTICS_CONSENT_COOKIE);
    setConsent(savedConsent);
    if (isAdsMeasurementAvailable()) {
      const savedAdsConsent = readConsent(ADS_MEASUREMENT_CONSENT_COOKIE);
      setAdsMeasurementAvailable(true);
      setAdsConsent(savedAdsConsent);
      if (savedConsent === "accepted" && savedAdsConsent === "accepted") enableAdsMeasurement();
    }
    setReady(true);
    const openPreferences = () => setPreferencesOpen(true);
    window.addEventListener("isoassistant:analytics-preferences", openPreferences);
    return () => window.removeEventListener("isoassistant:analytics-preferences", openPreferences);
  }, []);

  useEffect(() => {
    if (consent !== "accepted") return;
    // Record the latest tagged landing even if a third-party script is slow or blocked.
    captureAttribution(adsConsent === "accepted");
    if (adsConsent === "accepted" && pathname) measureAdsPageView(pathname);
  }, [consent, adsConsent, pathname]);

  useEffect(() => {
    if (consent !== "accepted") return;

    // Queue events immediately so a fast signup click can precede the script download.
    enableAnalytics();
    const handleClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!target) return;
      const isDemo = target.dataset.ctaKind === "demo";
      if (!isDemo && !target.href.startsWith("https://app.isoassistant.com/app/signup")) return;
      trackAnalyticsEvent(isDemo ? "demo_cta_click" : "trial_cta_click", {
        cta_text: (target.textContent || "Start trial").trim().slice(0, 100),
        cta_location: target.dataset.ctaLocation || "page",
        page_path: window.location.pathname,
        transport_type: "beacon",
      });
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [consent]);

  function chooseConsent(value: Exclude<Consent, null>, adsValue: Exclude<Consent, null> = "declined") {
    writeCookie(ANALYTICS_CONSENT_COOKIE, value, 60 * 60 * 24 * 365);
    if (value === "accepted") captureAttribution(adsValue === "accepted");
    if (value === "declined") disableAnalytics();
    setConsent(value);
    if (adsMeasurementAvailable) {
      writeCookie(ADS_MEASUREMENT_CONSENT_COOKIE, adsValue, 60 * 60 * 24 * 365);
      if (adsValue === "accepted") enableAdsMeasurement();
      else disableAdsMeasurement();
      setAdsConsent(adsValue);
    }
    setPreferencesOpen(false);
    setDetailsOpen(false);
  }

  const showPreferences = ready && (
    preferencesOpen || consent === null ||
    (adsMeasurementAvailable && consent === "accepted" && adsConsent === null)
  );

  return (
    <>
      {consent === "accepted" ? (
        <Script
          id="google-analytics"
          src={`https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
      ) : null}

      {showPreferences ? (
        <aside className="sticky bottom-0 z-50 max-h-[45dvh] overflow-auto border-t border-ink/10 bg-white shadow-[0_-5px_25px_#1023420a]" aria-label="Analytics and ad measurement preferences">
          <div className="mx-auto flex max-w-[1248px] flex-col gap-2 px-4 py-3 text-sm text-slate sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div>
              <p>
                Optional analytics cookies link visits to trials and subscriptions.{adsMeasurementAvailable && " ChatGPT Ads measurement shares conversion events with OpenAI."}{" "}
                <button type="button" className="underline underline-offset-2" aria-expanded={detailsOpen} aria-controls="cookie-details" onClick={() => setDetailsOpen(!detailsOpen)}>
                  {detailsOpen ? "Hide details" : "Details"}
                </button>
              </p>
              <p id="cookie-details" hidden={!detailsOpen} className="mt-2">
                Analytics links the source of a visit to your company’s trial and any later subscription.
                {adsMeasurementAvailable && " If you allow ChatGPT Ads measurement, OpenAI receives page views, successful enquiry and demo forms, and completed trial signups as events. OpenAI may use securely hashed contact details from forms to match website events to ads."}{" "}
                <a href="https://app.isoassistant.com/privacy" className="underline underline-offset-2">Privacy Policy</a>
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 font-semibold text-ink [&_button]:min-h-10 [&_button]:rounded-lg [&_button]:border [&_button]:border-ink/20 [&_button]:px-3 [&_button]:py-2 max-[370px]:[&_button]:px-2">
              <button type="button" onClick={() => chooseConsent("declined")}>Decline</button>
              <button type="button" onClick={() => chooseConsent("accepted")}>
                {adsMeasurementAvailable ? "Analytics only" : "Accept analytics"}
              </button>
              {adsMeasurementAvailable && (
                <button type="button" onClick={() => chooseConsent("accepted", "accepted")}>Allow both</button>
              )}
            </div>
          </div>
        </aside>
      ) : null}
    </>
  );
}

export function AnalyticsPreferencesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event("isoassistant:analytics-preferences"))}
    >
      Cookie preferences
    </button>
  );
}
