const PIXEL_ID = "7V2oNaVub1urakSNnWL2ir";
const PIXEL_SCRIPT_URL = "https://bzrcdn.openai.com/sdk/oaiq.min.js";

export const ADS_MEASUREMENT_CONSENT_COOKIE = "iso_assistant_ads_measurement_consent";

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

let measurementEnabled = false;
let lastMeasuredPath: string | undefined;

export function isAdsMeasurementAvailable() {
  return ["isoassistant.com", "www.isoassistant.com"].includes(window.location.hostname);
}

export function enableAdsMeasurement() {
  if (measurementEnabled || !isAdsMeasurementAvailable()) return;

  if (!window.oaiq) {
    const queue: IArguments[] = [];
    window.oaiq = Object.assign(function enqueuePixelCommand() {
      queue.push(arguments);
    }, { q: queue });

    window.oaiq("consent", false);
    window.oaiq("init", { pixelId: PIXEL_ID });

    const script = document.createElement("script");
    script.async = true;
    script.src = PIXEL_SCRIPT_URL;
    document.head.append(script);
  }

  window.oaiq("consent", true);
  measurementEnabled = true;
}

export function disableAdsMeasurement() {
  if (!measurementEnabled) return;
  measurementEnabled = false;
  lastMeasuredPath = undefined;
  window.oaiq?.("consent", false);
}

export function measureAdsPageView(pathname: string) {
  if (!measurementEnabled || pathname === lastMeasuredPath) return;
  lastMeasuredPath = pathname;
  window.oaiq?.("measure", "page_viewed", {
    type: "contents",
    contents: [{ id: pathname, content_type: "page" }],
  }, { opt_out: true });
}

export function measureAdsLead() {
  if (!measurementEnabled) return;
  try {
    window.oaiq?.("measure", "lead_created", { type: "customer_action" }, { opt_out: true });
  } catch {
    // A tracking failure must never change the result of a submitted form.
  }
}
