import { ANALYTICS_CONSENT_COOKIE } from "./analytics";

const PIXEL_ID = "7V2oNaVub1urakSNnWL2ir";
const PIXEL_SCRIPT_URL = "https://bzrcdn.openai.com/sdk/oaiq.min.js";

export const ADS_MEASUREMENT_CONSENT_COOKIE = "iso_assistant_ads_measurement_consent";
const ADS_CLICK_REFERENCE_COOKIE = "iso_assistant_ads_click_ref";

type PixelCommand =
  | ["consent", boolean]
  | ["init", { pixelId: string }]
  | [
      "measure",
      "page_viewed" | "lead_created",
      { type: "contents"; contents: { id: string; content_type: "page" }[] } | { type: "customer_action" },
      { opt_out: true },
    ];

declare global {
  interface Window {
    oaiq?: (...command: PixelCommand) => void;
  }
}

let pendingQueue: IArguments[] | undefined;
let measurementEnabled = false;
let lastMeasuredPath: string | undefined;

export function isAdsMeasurementAvailable() {
  return ["isoassistant.com", "www.isoassistant.com"].includes(window.location.hostname);
}

function permitted() {
  if (!isAdsMeasurementAvailable()) return false;
  try {
    const cookies = document.cookie.split("; ");
    return [ANALYTICS_CONSENT_COOKIE, ADS_MEASUREMENT_CONSENT_COOKIE].every((name) => {
      const choices = cookies.filter((entry) => entry.startsWith(`${name}=`));
      return choices.length === 1 && choices[0] === `${name}=accepted`;
    });
  } catch {
    return false;
  }
}

export function clearAdsClickReference() {
  try {
    document.cookie = `${ADS_CLICK_REFERENCE_COOKIE}=; Path=/; Domain=.isoassistant.com; Max-Age=0; SameSite=Lax; Secure`;
  } catch { /* Storage restrictions cannot prevent revocation. */ }
}

export function captureAdsClickReference() {
  if (!permitted()) return false;
  const reference = new URL(window.location.href).searchParams.get("oppref");
  if (!reference || !/^[!-~]{1,1024}$/.test(reference)) return false;
  try {
    document.cookie = `${ADS_CLICK_REFERENCE_COOKIE}=${encodeURIComponent(reference)}; Path=/; Domain=.isoassistant.com; Max-Age=2592000; SameSite=Lax; Secure`;
    return true;
  } catch {
    return false;
  }
}

export function enableAdsMeasurement() {
  if (!permitted()) return disableAdsMeasurement();
  if (measurementEnabled) return;

  if (!window.oaiq) {
    const queue: IArguments[] = [];
    pendingQueue = queue;
    window.oaiq = Object.assign(function enqueuePixelCommand() {
      queue.push(arguments);
    }, { q: queue });

    window.oaiq("consent", false);
    window.oaiq("init", { pixelId: PIXEL_ID });

    const script = document.createElement("script");
    script.async = true;
    script.src = PIXEL_SCRIPT_URL;
    const stub = window.oaiq;
    script.onload = () => { pendingQueue = undefined; };
    script.onerror = () => {
      // Let a later navigation try again after a transient load failure.
      if (window.oaiq !== stub) return;
      delete window.oaiq;
      pendingQueue = undefined;
      measurementEnabled = false;
      lastMeasuredPath = undefined;
    };
    document.head.append(script);
  }

  window.oaiq("consent", true);
  measurementEnabled = true;
}

export function disableAdsMeasurement() {
  clearAdsClickReference();
  if (!measurementEnabled) return;
  // Discard grants and events waiting for a slow SDK, keeping consent=false and init.
  pendingQueue?.splice(2);
  measurementEnabled = false;
  lastMeasuredPath = undefined;
  window.oaiq?.("consent", false);
}

export function measureAdsPageView(pathname: string) {
  if (!permitted()) return disableAdsMeasurement();
  if (!measurementEnabled || pathname === lastMeasuredPath) return;
  lastMeasuredPath = pathname;
  window.oaiq?.("measure", "page_viewed", {
    type: "contents",
    contents: [{ id: pathname, content_type: "page" }],
  }, { opt_out: true });
}

export function measureAdsLead() {
  if (!permitted()) return disableAdsMeasurement();
  if (!measurementEnabled) return;
  try {
    window.oaiq?.("measure", "lead_created", { type: "customer_action" }, { opt_out: true });
  } catch {
    // A tracking failure must never change the result of a submitted form.
  }
}
