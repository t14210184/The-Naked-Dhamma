// Browser check for the paper puppets: renders all three kinds and all expressions, saves screenshots,
// verifies breathing / reduced motion / disposal in real Chromium. Run: node tests/v2/view2d/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq } from "./static-server.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const engine = pick(loadPlaywright());
const srv = await startServer();
const R = makeRunner();
const browser = await engine.launch();

async function open(o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.width || 1000, height: 700 }, reducedMotion: o.reducedMotion, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message || e)));
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await page.goto(`${srv.origin}/tests/v2/view2d/gallery.html${o.query || ""}`);
  await page.waitForFunction(() => window.__ready === true);
  return { ctx, page, errs };
}

try {
  R.group("gallery");
  const { ctx, page, errs } = await open();
  await R.T("renders 3 kinds x 5 expressions + 2 drinking poses with no console errors", async () => {
    const n = await page.evaluate(() => document.querySelectorAll(".pp").length);
    eq(n, 17, "puppet count");
    const exprs = await page.evaluate(() => [...document.querySelectorAll(".pp")].map((e) => e.dataset.kind + ":" + e.dataset.expression));
    for (const k of ["adult", "child", "elder"]) for (const e of ["neutral", "curious", "surprised", "grimace", "content"]) ok(exprs.includes(`${k}:${e}`), `${k}:${e} missing`);
    eq(errs.length, 0, "console errors: " + errs.join(" | "));
  });
  await R.T("every puppet draws visible, non-empty boxes of sensible size", async () => {
    const boxes = await page.evaluate(() => [...document.querySelectorAll(".pp")].map((e) => { const b = e.getBBox(); return [Math.round(b.width), Math.round(b.height)]; }));
    for (const [w, hgt] of boxes) ok(w > 30 && hgt > 70 && hgt < 190, `odd box ${w}x${hgt}`);
  });
  await R.T("kinds differ in height (child shorter than adult)", async () => {
    const hs = await page.evaluate(() => { const o = {}; for (const e of document.querySelectorAll(".pp")) o[e.dataset.kind] = e.getBBox().height; return o; });
    ok(hs.child < hs.adult - 20, JSON.stringify(hs));
  });
  await R.T("screenshot: full gallery", async () => {
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${SHOTS}/puppets-gallery.png`, fullPage: true });
    ok(fs.statSync(`${SHOTS}/puppets-gallery.png`).size > 20000, "screenshot too small");
  });
  await R.T("breathing runs with a 2-4 s cycle in normal motion", async () => {
    const info = await page.evaluate(() => { const b = document.querySelector(".pp-breath"); const cs = getComputedStyle(b); return { name: cs.animationName, dur: parseFloat(cs.animationDuration) }; });
    eq(info.name, "pp-breathe", "animation name");
    ok(info.dur >= 2 && info.dur <= 4, "duration " + info.dur);
  });
  await R.T("mouth pieces: exactly one visible per puppet", async () => {
    const bad = await page.evaluate(() => [...document.querySelectorAll(".pp")].filter((p) => [...p.querySelectorAll("[data-mouth]")].filter((m) => getComputedStyle(m).display !== "none").length !== 1).length);
    eq(bad, 0, "puppets with !=1 visible mouth");
  });
  await R.T("blink closes the lids briefly in real time and reopens (seeded, short wait)", async () => {
    await page.evaluate(() => { window.__log = []; const p = window.__puppets[0].root; new MutationObserver(() => window.__log.push(p.getAttribute("data-blink"))).observe(p, { attributes: true, attributeFilter: ["data-blink"] }); });
    await page.waitForFunction(() => window.__log.includes("1") && window.__log[window.__log.length - 1] === "0", null, { timeout: 12000 });
  });
  await R.T("dispose removes nodes and leaves no timers in the page", async () => {
    const r = await page.evaluate(async () => {
      const real = { st: window.setTimeout, ct: window.clearTimeout };
      const live = new Set();
      window.setTimeout = (f, ms, ...a) => { const id = real.st.call(window, (...x) => { live.delete(id); f(...x); }, ms, ...a); live.add(id); return id; };
      window.clearTimeout = (id) => { live.delete(id); real.ct.call(window, id); };
      const { createPuppet } = await import("/runtime/view2d/puppet.mjs");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      document.body.appendChild(svg);
      const before = svg.querySelectorAll("*").length;
      const p = createPuppet(svg, { kind: "elder", seed: 3 });
      p.react("surprised");
      const during = { nodes: svg.querySelectorAll("*").length, timers: live.size };
      p.dispose();
      const after = { nodes: svg.querySelectorAll("*").length, timers: live.size };
      svg.remove();
      window.setTimeout = real.st; window.clearTimeout = real.ct;
      return { before, during, after };
    });
    ok(r.during.nodes > 50 && r.during.timers >= 2, JSON.stringify(r));
    eq(r.after.nodes, r.before, "nodes after dispose");
    eq(r.after.timers, 0, "timers after dispose");
  });
  await ctx.close();

  R.group("reduced-motion");
  {
    const { ctx: c2, page: p2, errs: e2 } = await open({ reducedMotion: "reduce", query: "?reduced=1" });
    await R.T("no breathing animation and no blink under reduced motion", async () => {
      const info = await p2.evaluate(() => { const b = document.querySelector(".pp-breath"); return { name: getComputedStyle(b).animationName, reducedAttr: document.querySelector(".pp").dataset.reduced }; });
      eq(info.name, "none", "animation");
      eq(info.reducedAttr, "1", "data-reduced");
      await p2.waitForTimeout(400);
      const blinks = await p2.evaluate(() => window.__puppets.filter((p) => p.state().pendingTimers > 0).length);
      eq(blinks, 0, "puppets with pending timers");
      eq(e2.length, 0, "console errors");
    });
    await R.T("screenshot: reduced-motion gallery", async () => { await p2.screenshot({ path: `${SHOTS}/puppets-gallery-reduced.png`, fullPage: true }); });
    await R.T("react under reduced motion changes expression without a body animation", async () => {
      const r = await p2.evaluate(() => { const p = window.__puppets[0]; p.react("surprised"); const el = p.root; return { ex: el.dataset.expression, react: el.dataset.react, anim: getComputedStyle(el.querySelector(".pp-react")).animationName }; });
      eq(r.ex, "surprised"); eq(r.react, ""); eq(r.anim, "none");
    });
    await c2.close();
  }

  R.group("runtime-toggle");
  {
    const { ctx: c3, page: p3 } = await open();
    await R.T("setReducedMotion(true) stops breathing live; false restores it", async () => {
      const a = await p3.evaluate(() => { const p = window.__puppets[1]; p.setReducedMotion(true); return getComputedStyle(p.root.querySelector(".pp-breath")).animationName; });
      eq(a, "none");
      const b = await p3.evaluate(() => { const p = window.__puppets[1]; p.setReducedMotion(false); return getComputedStyle(p.root.querySelector(".pp-breath")).animationName; });
      eq(b, "pp-breathe");
    });
    await c3.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
