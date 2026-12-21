const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const path = require("node:path");
const out = mkdtempSync(path.join(require("node:os").tmpdir(), "iso-ads-"));
after(() => rmSync(out, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"),
  "--outDir", out, "--module", "commonjs", "--target", "es2020", "--skipLibCheck", "app/lib/ads-measurement.ts"]);
const modulePath = path.join(out, "ads-measurement.js");
const analytics = "iso_assistant_analytics_consent=accepted";
const ads = "iso_assistant_ads_measurement_consent=accepted";

function visit(consent, hostname = "isoassistant.com") {
  const scripts = [], writes = [];
  global.window = { location: { hostname, href: "https://" + hostname + "/?oppref=test%2Bclick" } };
  global.document = {
    get cookie() { return consent; },
    set cookie(value) { writes.push(value); },
    createElement: () => ({}), head: { append: script => scripts.push(script) },
  };
  delete require.cache[require.resolve(modulePath)];
  const pixel = require(modulePath);
  const events = () => (window.oaiq?.q ?? []).filter(item => item[0] === "measure").map(item => item[1]);
  return { pixel, scripts, writes, events, change: next => { consent = next; } };
}

test("neither permission alone, duplicate cookies or preview can track", () => {
  for (const consent of ["", analytics, ads, analytics + "; " + ads + "; " + ads, analytics + "; " + ads]) {
    const { pixel, scripts, writes } = visit(consent, consent === analytics + "; " + ads ? "preview.example" : undefined);
    assert.equal(pixel.captureAdsClickReference(), false);
    pixel.enableAdsMeasurement();
    pixel.measureAdsPageView("/");
    assert.equal(scripts.length, 0);
    assert.ok(writes.every(value => value.includes("Max-Age=0")));
  }
});

test("a consented click survives a slow SDK and each path is counted once", () => {
  const { pixel, scripts, writes, events } = visit(analytics + "; " + ads);
  assert.ok(pixel.captureAdsClickReference());
  assert.match(writes[0], /test%2Bclick.*Domain=.isoassistant.com/);
  pixel.enableAdsMeasurement();
  pixel.measureAdsPageView("/");
  pixel.enableAdsMeasurement();
  pixel.measureAdsPageView("/");
  pixel.measureAdsPageView("/pricing");
  assert.equal(scripts.length, 1);
  assert.deepEqual(events(), ["page_viewed", "page_viewed"]);
});

test("cross-tab withdrawal discards pending events, even before focus", () => {
  for (const remaining of [analytics, ads]) {
    const { pixel, change, events, writes } = visit(analytics + "; " + ads);
    pixel.enableAdsMeasurement();
    pixel.measureAdsPageView("/");
    change(remaining);
    pixel.measureAdsLead();
    pixel.measureAdsPageView("/pricing");
    assert.deepEqual(events(), []);
    assert.equal(window.oaiq.q.at(-1)[1], false);
    assert.ok(writes.at(-1).includes("Max-Age=0"));
  }
});

test("a failed script can recover on a later consented visit", () => {
  const { pixel, scripts, events } = visit(analytics + "; " + ads);
  pixel.enableAdsMeasurement();
  pixel.measureAdsPageView("/");
  scripts[0].onerror();
  pixel.enableAdsMeasurement();
  pixel.measureAdsPageView("/pricing");
  assert.equal(scripts.length, 2);
  assert.deepEqual(events(), ["page_viewed"]);
});
