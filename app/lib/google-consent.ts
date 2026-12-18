import { ANALYTICS_MEASUREMENT_ID, ATTRIBUTION_COOKIE } from "./analytics";

export const GOOGLE_ADS_CONSENT_COOKIE = "iso_assistant_google_ads_consent_v1";

function signals(analytics: boolean, googleAds: boolean) {
  const advertising = analytics && googleAds ? "granted" : "denied";
  return {
    analytics_storage: analytics ? "granted" : "denied",
    ad_storage: advertising,
    ad_user_data: advertising,
    ad_personalization: advertising,
  };
}

function clearCookies(clearAnalytics: boolean) {
  try {
    for (const cookie of document.cookie.split("; ")) {
      const name = cookie.split("=")[0];
      const measurement = name === "_gid" || name === "_ga" || name.startsWith("_ga_") || name === ATTRIBUTION_COOKIE;
      if (!/^(_gcl_|_gac_|__gads$|__gpi$)/.test(name) && !(clearAnalytics && measurement)) continue;
      const expired = `${name}=; Path=/; Max-Age=0; SameSite=Lax; Secure`;
      document.cookie = expired;
      document.cookie = expired + "; Domain=.isoassistant.com";
    }
  } catch { /* Cookie restrictions must not prevent the consent update. */ }
}

let configured = false;
let previous: string | undefined;

// Called before mounting the Google script, and synchronously when a choice changes.
export function applyGoogleConsent(analytics: boolean, optIn: boolean) {
  const ads = analytics && optIn && ["isoassistant.com", "www.isoassistant.com"].includes(window.location.hostname);
  const state = analytics ? (ads ? "personalised" : "analytics") : "off";
  if (state === previous) return;
  previous = state;

  if (!window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag consumes Arguments objects.
      window.dataLayer?.push(arguments);
    };
    window.gtag("consent", "default", signals(false, false));
    window.gtag("set", "ads_data_redaction", true);
  }

  const flags = window as typeof window & Record<string, unknown>;
  flags[`ga-disable-${ANALYTICS_MEASUREMENT_ID}`] = !analytics;
  window.gtag("consent", "update", signals(analytics, ads));
  if (!ads) clearCookies(!analytics);
  if (!analytics) return;

  if (!configured) window.gtag("js", new Date());
  window.gtag("config", ANALYTICS_MEASUREMENT_ID, {
    linker: { domains: ["isoassistant.com", "app.isoassistant.com"] },
    allow_google_signals: ads,
    allow_ad_personalization_signals: ads,
    // A preference edit is not a second page view.
    ...(configured ? { update: true, send_page_view: false } : {}),
  });
  // Make a mid-visit opt-in observable without duplicating the landing page view.
  if (ads && configured) window.gtag("event", "google_ads_consent_granted");
  configured = true;
}
