export const ADS_CONSENT_COOKIE = "iso_assistant_ads_measurement_consent";
export const ADS_CLICK_COOKIE = "iso_assistant_ads_click_ref";
export type AdsConsent = "accepted" | "declined";

export function isAdsMeasurementAvailable(host: string) {
  return host === "isoassistant.com" || host === "www.isoassistant.com";
}

export function buildAdsMeasurementCookieUpdates(url: URL, choice: AdsConsent | null, saveChoice: boolean) {
  if (!isAdsMeasurementAvailable(url.hostname) || !choice) return [];
  const cookie = (name: string, value: string, age: number) =>
    `${name}=${encodeURIComponent(value)}; Path=/; Domain=isoassistant.com; Max-Age=${age}; SameSite=Lax; Secure`;
  const updates = saveChoice ? [cookie(ADS_CONSENT_COOKIE, choice, 365 * 24 * 60 * 60)] : [];
  if (choice === "declined") return [...updates, cookie(ADS_CLICK_COOKIE, "", 0)];
  const ref = url.searchParams.get("oppref");
  if (ref && /^[\x21-\x7e]{1,1024}$/.test(ref)) {
    updates.push(cookie(ADS_CLICK_COOKIE, ref, 30 * 24 * 60 * 60));
  }
  return updates;
}
