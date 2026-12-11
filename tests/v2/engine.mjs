// Selects the Playwright engine for the R11 browser tests.
// R11_BROWSER=chromium (default) | webkit. CI runs every R11 scene e2e under both, so a WebKit
// result here is the R11 scenes' own WebKit acceptance, not the old history-browser pages.
// WebKit in CI is still not a real iPhone: physical-device checks stay NOT_RUN.
export const ENGINE = process.env.R11_BROWSER || "chromium";
if (!["chromium", "webkit"].includes(ENGINE)) throw new Error(`R11_BROWSER must be chromium or webkit, got "${ENGINE}"`);
console.log(`R11_ENGINE ${ENGINE}`);
/** Returns the selected BrowserType from a loaded playwright module (throws if it is missing). */
export function pick(pw) {
  const e = pw && pw[ENGINE];
  if (!e || typeof e.launch !== "function") throw new Error(`playwright module has no ${ENGINE} engine`);
  return e;
}
