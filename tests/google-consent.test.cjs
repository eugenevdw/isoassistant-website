// Run with node --test tests/google-consent.test.cjs
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const path = require("node:path");
const out = mkdtempSync(path.join(require("node:os").tmpdir(), "iso-consent-"));
after(() => rmSync(out, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"),
  "--outDir", out, "--module", "commonjs", "--target", "es2020", "--skipLibCheck", "app/lib/google-consent.ts"]);
const modulePath = path.join(out, "google-consent.js");

function visit(hostname = "isoassistant.com") {
  const expired = [];
  global.window = { location: { hostname } };
  global.document = {
    get cookie() { return "_ga=a; _gcl_au=b; iso_assistant_attribution=c; session=d"; },
    set cookie(value) { expired.push(value.split("=")[0]); },
  };
  delete require.cache[require.resolve(modulePath)];
  const { applyGoogleConsent } = require(modulePath);
  const commands = (key) => window.dataLayer.filter(c => c[0] === key);
  return { applyGoogleConsent, commands, expired };
}

function expectAds(commands, value) {
  const signals = commands("consent").at(-1)[2];
  for (const key of ["ad_storage", "ad_user_data", "ad_personalization"]) {
    assert.equal(signals[key], value ? "granted" : "denied");
  }
}

test("no choice and decline keep tracking off", () => {
  const { applyGoogleConsent, commands } = visit();
  applyGoogleConsent(false, true);
  assert.equal(window.dataLayer[0][1], "default");
  assert.ok(Object.values(window.dataLayer[0][2]).every(s => s === "denied"));
  assert.equal(commands("config").length, 0);
  expectAds(commands, false);
});

test("analytics-only, including a legacy visit, never grants ads", () => {
  const { applyGoogleConsent, commands, expired } = visit();
  applyGoogleConsent(true, false);
  expectAds(commands, false);
  assert.equal(commands("config")[0][2].allow_google_signals, false);
  assert.equal(commands("config")[0][2].allow_ad_personalization_signals, false);
  assert.ok(!expired.includes("_ga"));
});

test("explicit grant, repeated focus, ad withdrawal and full withdrawal", () => {
  const { applyGoogleConsent, commands, expired } = visit("www.isoassistant.com");
  applyGoogleConsent(true, true);
  applyGoogleConsent(true, true);
  expectAds(commands, true);
  assert.equal(commands("config").length, 1);
  assert.equal(commands("config")[0][2].allow_google_signals, true);
  assert.equal(expired.length, 0);
  applyGoogleConsent(true, false);
  expectAds(commands, false);
  assert.equal(commands("config")[1][2].send_page_view, false);
  assert.equal(commands("config")[1][2].allow_ad_personalization_signals, false);
  assert.ok(expired.includes("_gcl_au") && !expired.includes("_ga"));
  applyGoogleConsent(false, false);
  assert.ok(expired.includes("_ga") && !expired.includes("session"));
  assert.equal(commands("consent").at(-1)[2].analytics_storage, "denied");
});

test("app and preview hosts never qualify", () => {
  for (const host of ["app.isoassistant.com", "isoassistant.com.example.org", "localhost"]) {
    const { applyGoogleConsent, commands } = visit(host);
    applyGoogleConsent(true, true);
    expectAds(commands, false);
  }
});
