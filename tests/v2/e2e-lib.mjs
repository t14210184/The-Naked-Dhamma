// Tiny helpers shared by the R11 browser tests: a static server rooted at the repository,
// a Playwright launcher (chromium only locally), a pass/fail recorder and optional axe.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MIME = {
  ".html": "text/html;charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".webp": "image/webp", ".png": "image/png",
};

export async function startServer(root = ROOT) {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split("?")[0]);
    const f = path.join(root, rel);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, close: () => new Promise((ok) => server.close(ok)) };
}

export function playwright() { return require("playwright"); }

/** @axe-core/playwright is optional locally; returns null when not installed (record NOT_RUN). */
export function loadAxe() {
  try { return require("@axe-core/playwright"); } catch { return null; }
}

export function recorder() {
  const results = [];
  let label = "";
  return {
    results,
    setLabel(l) { label = l; },
    async T(name, fn) {
      try { await fn(); results.push({ label, name, ok: true }); console.log(`PASS ${label} ${name}`); }
      catch (e) {
        const msg = String((e && e.message) || e).split("\n").slice(0, 3).join(" | ");
        results.push({ label, name, ok: false, msg }); console.log(`FAIL ${label} ${name} :: ${msg}`);
      }
    },
    summary() {
      const bad = results.filter((r) => !r.ok);
      console.log(`\n${results.length - bad.length}/${results.length} checks passed${bad.length ? `, ${bad.length} FAILED` : ""}`);
      return bad.length;
    },
  };
}

export const eq = (a, b, m) => { if (a !== b) throw new Error(`${m || "expected"}: got ${JSON.stringify(a)} want ${JSON.stringify(b)}`); };
export const ok = (c, m) => { if (!c) throw new Error(m || "assertion failed"); };

/** Open a page and collect console errors / page errors. */
export async function openPage(browser, url, { width = 390, height = 844, js = true, touch = false, reducedMotion, colorScheme = "light", init, dsf = 1, waitReady = true } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: dsf, javaScriptEnabled: js,
    hasTouch: touch, isMobile: touch && width < 800, reducedMotion, colorScheme,
  });
  const page = await ctx.newPage();
  const errs = { page: [], console: [] };
  page.on("pageerror", (e) => errs.page.push(String((e && e.message) || e)));
  page.on("console", (m) => { if (m.type() === "error") errs.console.push(m.text()); });
  if (init) await page.addInitScript(init);
  await page.goto(url);
  if (js && waitReady) await page.waitForSelector("[data-stage][data-ready='1']", { timeout: 8000 });
  return { ctx, page, errs };
}
