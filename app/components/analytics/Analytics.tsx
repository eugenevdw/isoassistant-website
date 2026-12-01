"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ADS_CONSENT_COOKIE, buildAdsMeasurementCookieUpdates, isAdsMeasurementAvailable,
  type AdsConsent,
} from "../../lib/ads-trial-attribution";
import {
  ANALYTICS_CONSENT_COOKIE,
  ANALYTICS_MEASUREMENT_ID,
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_FIELDS,
  trackAnalyticsEvent,
} from "../../lib/analytics";

type Consent = "accepted" | "declined" | null;

function readConsent(cookieName = ANALYTICS_CONSENT_COOKIE): Consent {
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${cookieName}=`));
  const value = match?.split("=").slice(1).join("=");
  return value === "accepted" || value === "declined" ? value : null;
}

function writeCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Domain=.isoassistant.com; Max-Age=${maxAge}; SameSite=Lax; Secure`;
}

function captureAttribution() {
  const url = new URL(window.location.href);
  const attribution: Record<string, string> = {};
  let hasCampaignAttribution = false;

  for (const field of ATTRIBUTION_FIELDS) {
    const value = url.searchParams.get(field)?.trim();
    if (value) {
      attribution[field] = value.slice(0, 300);
      hasCampaignAttribution = true;
    }
  }

  const gclid = url.searchParams.get("gclid")?.trim();
  if (gclid) {
    attribution.gclid = gclid.slice(0, 300);
    hasCampaignAttribution = true;
  }

  const existingAttribution = document.cookie
    .split("; ")
    .some((entry) => entry.startsWith(`${ATTRIBUTION_COOKIE}=`));
  if (existingAttribution && !hasCampaignAttribution) return;

  attribution.landing_path = url.pathname.slice(0, 300);

  if (document.referrer) {
    try {
      attribution.referrer_host = new URL(document.referrer).hostname.slice(0, 300);
    } catch {
      // Ignore an invalid browser referrer.
    }
  }

  writeCookie(ATTRIBUTION_COOKIE, JSON.stringify(attribution), 60 * 60 * 24 * 90);
}

function enableAnalytics() {
  (window as typeof window & Record<string, unknown>)[`ga-disable-${ANALYTICS_MEASUREMENT_ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag commands must be Arguments objects, not plain arrays.
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", ANALYTICS_MEASUREMENT_ID, {
    linker: { domains: ["isoassistant.com", "app.isoassistant.com"] },
  });
  captureAttribution();
}

function disableAnalytics() {
  (window as typeof window & Record<string, unknown>)[`ga-disable-${ANALYTICS_MEASUREMENT_ID}`] = true;
  window.gtag?.("consent", "update", { analytics_storage: "denied" });
  for (const entry of document.cookie.split("; ")) {
    const name = entry.split("=")[0];
    if (name === "_gid" || name.startsWith("_ga")) {
      document.cookie = `${name}=; Path=/; Domain=.isoassistant.com; Max-Age=0; SameSite=Lax; Secure`;
    }
  }
}

export function Analytics() {
  const [consent, setConsent] = useState<Consent>(null);
  const [ready, setReady] = useState(false);
  const [adsAvailable, setAdsAvailable] = useState(false);
  const [adsConsent, setAdsConsent] = useState<AdsConsent | null>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [allowAnalytics, setAllowAnalytics] = useState(false);
  const [allowAds, setAllowAds] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const openPreferences = () => {
      setAllowAnalytics(readConsent() === "accepted");
      setAllowAds(readConsent(ADS_CONSENT_COOKIE) === "accepted");
      setPreferencesOpen(true);
    };
    const syncPreferences = () => {
      const choice = readConsent();
      setConsent(choice);
      setAllowAnalytics(choice === "accepted");
      if (isAdsMeasurementAvailable(window.location.hostname)) {
        const adsChoice = readConsent(ADS_CONSENT_COOKIE);
        setAdsAvailable(true);
        setAdsConsent(adsChoice);
        setAllowAds(adsChoice === "accepted");
      }
    };
    syncPreferences();
    setReady(true);
    if (new URLSearchParams(window.location.search).has("cookie-preferences")) openPreferences();
    window.addEventListener("isoassistant:analytics-preferences", openPreferences);
    window.addEventListener("focus", syncPreferences);
    return () => {
      window.removeEventListener("isoassistant:analytics-preferences", openPreferences);
      window.removeEventListener("focus", syncPreferences);
    };
  }, []);

  useEffect(() => {
    if (!adsAvailable) return;
    buildAdsMeasurementCookieUpdates(new URL(window.location.href), readConsent(ADS_CONSENT_COOKIE), false)
      .forEach((cookie) => { document.cookie = cookie; });
  }, [adsAvailable, adsConsent, pathname]);

  useEffect(() => {
    if (consent !== "accepted") return;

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

  function chooseConsent(value: Exclude<Consent, null>, adsChoice: AdsConsent) {
    writeCookie(ANALYTICS_CONSENT_COOKIE, value, 60 * 60 * 24 * 365);
    if (value === "declined") disableAnalytics();
    setConsent(value);
    if (adsAvailable) {
      buildAdsMeasurementCookieUpdates(new URL(window.location.href), adsChoice, true)
        .forEach((cookie) => { document.cookie = cookie; });
      setAdsConsent(adsChoice);
    }
    setAllowAnalytics(value === "accepted");
    setAllowAds(adsChoice === "accepted");
    setPreferencesOpen(false);
  }

  return (
    <>
      {consent === "accepted" ? (
        <Script
          id="google-analytics"
          src={`https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_MEASUREMENT_ID}`}
          strategy="afterInteractive"
          onReady={enableAnalytics}
        />
      ) : null}

      {ready && (preferencesOpen || consent === null || (adsAvailable && adsConsent === null)) ? (
        <aside className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-3xl rounded-2xl border border-ink/10 bg-white p-5 shadow-soft" aria-label="Cookie preferences">
          <div className="flex flex-col gap-3">
            <p className="text-sm text-slate">Optional cookies. You can still start a trial if you decline.</p>
            <label className="flex items-center gap-2 text-sm text-slate">
              <input type="checkbox" checked={allowAnalytics} onChange={(event) => setAllowAnalytics(event.target.checked)} />
              Google Analytics: help us understand how you use ISO Assistant.
            </label>
            {adsAvailable ? <label className="flex items-start gap-2 text-sm text-slate">
              <input type="checkbox" checked={allowAds} onChange={(event) => setAllowAds(event.target.checked)} />
              ChatGPT Ads measurement: let us connect a completed trial to an ad click. We don’t send your contact details.
            </label> : null}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="rounded-full border border-ink/10 px-4 py-2 text-sm font-semibold text-ink" onClick={() => chooseConsent("declined", "declined")}>
                Decline optional cookies
              </button>
              <button type="button" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white" onClick={() => chooseConsent(allowAnalytics ? "accepted" : "declined", allowAds ? "accepted" : "declined")}>
                Save preferences
              </button>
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
