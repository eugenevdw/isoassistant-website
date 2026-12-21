"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ADS_MEASUREMENT_CONSENT_COOKIE,
  captureAdsClickReference,
  clearAdsClickReference,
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
import { applyGoogleConsent, GOOGLE_ADS_CONSENT_COOKIE } from "../../lib/google-consent";

type Consent = "accepted" | "declined" | null;

function readConsent(cookieName: string): Consent {
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${cookieName}=`));
  const value = match?.split("=").slice(1).join("=");
  return value === "accepted" || value === "declined" ? value : null;
}

function writeCookie(name: string, value: string, maxAge: number) {
  try {
    document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Domain=.isoassistant.com; Max-Age=${maxAge}; SameSite=Lax; Secure`;
  } catch { /* Restricted storage must not block withdrawal. */ }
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
  if (allowAds && !chatgpt && (google || attribution.utm_source)) clearAdsClickReference();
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

type Choices = { analytics: Consent; google: Consent; chatgpt: Consent };

function savedChoices(): Choices {
  try {
    return {
      analytics: readConsent(ANALYTICS_CONSENT_COOKIE),
      google: readConsent(GOOGLE_ADS_CONSENT_COOKIE),
      chatgpt: readConsent(ADS_MEASUREMENT_CONSENT_COOKIE),
    };
  } catch {
    return { analytics: null, google: null, chatgpt: null };
  }
}

function applyChoices(choices: Choices) {
  const analytics = choices.analytics === "accepted";
  applyGoogleConsent(analytics, choices.google === "accepted");
  if (isAdsMeasurementAvailable()) {
    if (analytics && choices.chatgpt === "accepted") enableAdsMeasurement();
    else disableAdsMeasurement();
  }
}

export function Analytics() {
  const pathname = usePathname();
  const [choices, setChoices] = useState<Choices | null>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [google, setGoogle] = useState(false);
  const [chatgpt, setChatgpt] = useState(false);

  useEffect(() => {
    function sync() {
      const saved = savedChoices();
      // Do not carry a previous advertising grant across an analytics withdrawal.
      if (saved.analytics !== "accepted" && saved.google === "accepted") {
        saved.google = "declined";
        writeCookie(GOOGLE_ADS_CONSENT_COOKIE, "declined", 31536000);
      }
      if (saved.analytics !== "accepted" && saved.chatgpt === "accepted") {
        saved.chatgpt = "declined";
        writeCookie(ADS_MEASUREMENT_CONSENT_COOKIE, "declined", 31536000);
      }
      applyChoices(saved);
      setChoices(saved);
      setGoogle(saved.google === "accepted" && saved.analytics === "accepted");
      setChatgpt(saved.chatgpt === "accepted" && saved.analytics === "accepted");
    }
    function openPreferences() {
      sync();
      setPreferencesOpen(true);
    }
    sync();
    window.addEventListener("isoassistant:analytics-preferences", openPreferences);
    window.addEventListener("pageshow", sync);
    const store = (window as Window & { cookieStore?: EventTarget }).cookieStore;
    const refreshConsent = (event: Event) => {
      const { changed = [], deleted = [] } = event as Event & { changed?: { name: string }[]; deleted?: { name: string }[] };
      if ([...changed, ...deleted].some(({ name }) =>
        [ANALYTICS_CONSENT_COOKIE, GOOGLE_ADS_CONSENT_COOKIE, ADS_MEASUREMENT_CONSENT_COOKIE].includes(name)
      )) sync();
    };
    store?.addEventListener("change", refreshConsent);
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("iso-cookie-choices") : null;
    if (channel) channel.onmessage = sync;
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("isoassistant:analytics-preferences", openPreferences);
      window.removeEventListener("pageshow", sync);
      store?.removeEventListener("change", refreshConsent);
      channel?.close();
      window.removeEventListener("focus", sync);
    };
  }, []);

  const consent = choices?.analytics;
  const adsConsent = choices?.chatgpt;
  useEffect(() => {
    if (consent !== "accepted" || savedChoices().analytics !== "accepted") return;
    // Record the latest tagged landing even if a third-party script is slow or blocked.
    captureAttribution(adsConsent === "accepted");
    if (adsConsent === "accepted" && pathname) {
      enableAdsMeasurement();
      measureAdsPageView(pathname);
    }
  }, [consent, adsConsent, pathname]);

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

  function chooseConsent(analytics: boolean, googleAds = false, chatgptAds = false) {
    const choice = (allow: boolean): Exclude<Consent, null> => allow ? "accepted" : "declined";
    const available = isAdsMeasurementAvailable();
    const next = {
      analytics: choice(analytics),
      google: choice(analytics && available && googleAds),
      chatgpt: choice(analytics && available && chatgptAds),
    };
    writeCookie(ANALYTICS_CONSENT_COOKIE, next.analytics, 31536000);
    writeCookie(GOOGLE_ADS_CONSENT_COOKIE, next.google, 31536000);
    writeCookie(ADS_MEASUREMENT_CONSENT_COOKIE, next.chatgpt, 31536000);
    // Fail closed when the browser cannot retain the new ad preference.
    const saved = savedChoices();
    if (saved.analytics !== "accepted" || saved.google !== "accepted") next.google = "declined";
    if (saved.analytics !== "accepted" || saved.chatgpt !== "accepted") next.chatgpt = "declined";
    // Store the consented landing before a fast cross-domain signup navigation.
    if (next.analytics === "accepted" && saved.analytics === "accepted") {
      captureAttribution(next.chatgpt === "accepted");
    }
    applyChoices(next);
    if (next.chatgpt === "accepted" && pathname) measureAdsPageView(pathname);
    setChoices(next);
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel("iso-cookie-choices");
      channel.postMessage("refresh");
      channel.close();
    }
    setPreferencesOpen(false);
    setDetailsOpen(false);
  }

  const showPreferences = choices && (
    preferencesOpen || consent === null ||
    (isAdsMeasurementAvailable() && consent === "accepted" && (!choices.google || !choices.chatgpt))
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
        <aside className="sticky bottom-0 z-50 max-h-[55dvh] overflow-auto border-t border-ink/10 bg-white shadow-[0_-5px_25px_#1023420a]" aria-label="Cookie preferences">
          <div className="mx-auto max-w-[1248px] space-y-2 px-4 py-3 text-sm text-slate sm:px-6">
            <p>
              <strong className="text-ink">Optional cookies</strong> · Google Analytics links visits to trials and subscriptions.
              Select any additional services below. Both require analytics.{" "}
              <button type="button" className="underline underline-offset-2" aria-expanded={detailsOpen} aria-controls="cookie-details" onClick={() => setDetailsOpen(!detailsOpen)}>
                {detailsOpen ? "Hide details" : "Details"}
              </button>
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              <label className="flex cursor-pointer items-center gap-2 py-1">
                <input type="checkbox" className="h-4 w-4 shrink-0 accent-brand" checked={google} onChange={(e) => setGoogle(e.target.checked)} />
                Google Ads · Measure ads and show personalised ISO Assistant ads after your visit
              </label>
              <label className="flex cursor-pointer items-center gap-2 py-1">
                <input type="checkbox" className="h-4 w-4 shrink-0 accent-brand" checked={chatgpt} onChange={(e) => setChatgpt(e.target.checked)} />
                ChatGPT Ads · Share conversion events with OpenAI for measurement
              </label>
            </div>
            <div id="cookie-details" hidden={!detailsOpen} className="space-y-2">
              <p>With Google Ads enabled, Google can store advertising cookies, use device identifiers and public website activity to measure ads and build audiences, and match visits across devices for personalised advertising. This choice does not enable personalised advertising inside the app.{" "}
                <a className="underline" href="https://policies.google.com/technologies/partner-sites">How Google uses data</a>
              </p>
              <p>With ChatGPT Ads measurement enabled, OpenAI receives page views, successful enquiry and demo forms, and completed trial signups as events. OpenAI may use securely hashed contact details from forms to match website events to ads.</p>
              <p>We remember your choices for up to a year. Change them or withdraw consent at any time using Cookie preferences in the footer.{" "}
                <a href="/website-privacy" className="underline">Website privacy and cookies</a>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 font-semibold text-ink [&_button]:min-h-10 [&_button]:rounded-lg [&_button]:border [&_button]:border-ink/20 [&_button]:px-3 [&_button]:py-2">
              <button type="button" onClick={() => chooseConsent(false)}>Decline all</button>
              <button type="button" onClick={() => chooseConsent(true)}>Analytics only</button>
              {(google || chatgpt) && (
                <button type="button" onClick={() => chooseConsent(true, google, chatgpt)}>Accept analytics + selection</button>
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
