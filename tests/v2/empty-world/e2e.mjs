// Browser tests for the empty-world scene, using a contract-only harness (tests/v2/empty-world/harness)
// with a TEST-ONLY store. Chromium at 320 / 390 / 1440. Run: node tests/v2/empty-world/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/empty-world.scene.mjs";
import { WINDOWS } from "../../../runtime/stages/empty-world.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-empty-world";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-004-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/empty-world/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "羊", "欠款", "債", "解鎖", "通關"];

const TRACK = () => {
  const timers = new Set(); const rafs = new Set(); const listeners = new Map(); const observers = new Set();
  const wrap = (obj, name, add, del) => {
    const orig = obj[name];
    obj[name] = function (fn, ...a) {
      if (typeof fn !== "function") return orig.call(this, fn, ...a);
      const id = orig.call(this, (...x) => { del(id); return fn(...x); }, ...a); add(id); return id;
    };
  };
  wrap(window, "setTimeout", (i) => timers.add(i), (i) => timers.delete(i));
  wrap(window, "requestAnimationFrame", (i) => rafs.add(i), (i) => rafs.delete(i));
  const oSI = window.setInterval; window.setInterval = function (...a) { const id = oSI.apply(this, a); timers.add(id); return id; };
  const oCT = window.clearTimeout; window.clearTimeout = function (id) { timers.delete(id); return oCT.call(this, id); };
  const oCI = window.clearInterval; window.clearInterval = function (id) { timers.delete(id); return oCI.call(this, id); };
  const oCR = window.cancelAnimationFrame; window.cancelAnimationFrame = function (id) { rafs.delete(id); return oCR.call(this, id); };
  const oAdd = EventTarget.prototype.addEventListener, oRem = EventTarget.prototype.removeEventListener;
  const key = (t, f, c) => `${t}|${typeof c === "object" ? !!c.capture : !!c}`;
  EventTarget.prototype.addEventListener = function (t, f, c) {
    if (f) { let m = listeners.get(this); if (!m) listeners.set(this, (m = new Map())); m.set(key(t, f, c) + "|" + (f.__id || (f.__id = Math.random())), 1); }
    return oAdd.call(this, t, f, c);
  };
  EventTarget.prototype.removeEventListener = function (t, f, c) {
    const m = listeners.get(this); if (m && f) m.delete(key(t, f, c) + "|" + f.__id);
    return oRem.call(this, t, f, c);
  };
  const OMO = window.MutationObserver;
  window.MutationObserver = class extends OMO {
    constructor(cb) { super(cb); this.__live = false; }
    observe(...a) { observers.add(this); return super.observe(...a); }
    disconnect() { observers.delete(this); return super.disconnect(); }
  };
  window.__track = {
    snapshot() {
      let l = 0;
      for (const [t, m] of listeners) {
        const longLived = t === window || t === document || t === document.documentElement || t === document.body || (typeof MediaQueryList !== "undefined" && t instanceof MediaQueryList) || (t.isConnected && !t.closest?.("#source-bar,.shared-bar"));
        if (longLived && t !== window.__harnessOwn) l += m.size;
      }
      return { timers: timers.size, rafs: rafs.size, listeners: l, observers: observers.size };
    },
  };
};

async function open(width, o = {}) {
  const height = width >= 1000 ? 900 : 844;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, isMobile: !!o.touch, reducedMotion: o.reducedMotion, colorScheme: "light" });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + String(e.message || e)));
  page.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  if (o.track) await page.addInitScript(TRACK);
  if (o.throwStorage) await page.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("storage blocked"); } }); });
  await page.goto(URL_(o.query || ""));
  await page.waitForFunction(() => window.__ready === true);
  const err = await page.evaluate(() => window.__mountError || null);
  if (err) throw new Error("mount failed: " + err);
  return { ctx, page, errs };
}

const root = (page) => page.locator(".empty-world");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.empty-world [data-act="${name}"]`;
const curtainT = (page, sense) => page.locator(`[data-part="curtain-${sense}"]`).getAttribute("data-t");
async function tabTo(page, sel, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate((s) => !!document.activeElement && document.activeElement.matches(s), sel)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached " + sel);
}
async function press(page, mode, name, key = "Enter") {
  const sel = act(name);
  if (mode === "kbd") { await tabTo(page, sel); await page.keyboard.press(key); }
  else if (mode === "tap") await page.locator(sel).tap();
  else await page.locator(sel).click();
}
const settle = (page) => page.waitForFunction(() => { const c = document.querySelector('[data-part="curtain-eye"]'); return c && c.dataset.t.includes("-66px"); }, null, { timeout: 4000 });
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
// Bring the stage into view ONCE, then measure both ends without scrolling in between:
// scrolling to the drop target after measuring the cover would move the cover, and the
// press would land where the cover used to be (same pattern as the saw scene helper).
async function dragCover(page, sense, targetSense) {
  await page.locator(".empty-world-stage").scrollIntoViewIfNeeded();
  const from = await page.locator(`[data-drag-cover="${sense}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  const to = targetSense
    ? await page.locator(`[data-part="window-${targetSense}-frame"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })
    : await page.locator(".empty-world-stage").evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.left + 3, y: b.top + 3 }; });
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 14 });
  await page.mouse.up();
}

const targets = (page) => page.evaluate(() => {
  const out = [];
  for (const n of document.querySelectorAll("button, a[href], summary, [tabindex]:not([tabindex='-1'])")) {
    const cs = getComputedStyle(n);
    if (cs.display === "none" || cs.visibility === "hidden" || n.closest("[hidden]")) continue;
    const r = n.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    out.push({ name: (n.dataset.act || n.id || n.textContent.trim().slice(0, 8)), w: r.width, h: r.height, fixed: !!n.closest("#source-bar") });
  }
  return out;
});
const small = async (page, min) => (await targets(page)).filter((t) => t.w < min - 0.01 || t.h < min - 0.01);

async function hitTargetCheck(page, where) {
  const sels = await page.evaluate(() => [...document.querySelectorAll("button")].filter((n) => { const r = n.getBoundingClientRect(); return r.width && r.height && !n.closest("[hidden]"); }).map((n, i) => { n.setAttribute("data-hit", i); return i; }));
  const rects = [];
  for (const i of sels) {
    const sel = `[data-hit="${i}"]`;
    await page.locator(sel).evaluate((n) => n.scrollIntoView({ block: "center" }));
    const r = await page.locator(sel).evaluate((n) => {
      const b = n.getBoundingClientRect();
      const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      const fixed = !!n.closest("#source-bar");
      return { hit: top === n || n.contains(top), left: b.left + scrollX, top: b.top + scrollY, w: b.width, h: b.height, fixed, name: n.dataset.act || n.id };
    });
    ok(r.hit, `${where}: center of ${r.name} is covered by another element`);
    if (!r.fixed) rects.push(r);
  }
  for (let a = 0; a < rects.length; a++) for (let b = a + 1; b < rects.length; b++) {
    const A = rects[a], B = rects[b];
    const overlap = A.left < B.left + B.w && B.left < A.left + A.w && A.top < B.top + B.h && B.top < A.top + A.h;
    ok(!overlap, `${where}: hit targets ${A.name} and ${B.name} overlap`);
  }
  return rects.length;
}

const visibleText = (page) => page.evaluate(() => document.querySelector(".empty-world").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with labelled windows and no overflow", async () => {
      eq(await page.locator('section[data-stage="empty-world"] .empty-world').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("六窗示意"), "model label visible");
      eq(await page.locator(".empty-world button").count() >= 9, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 art: layered paper-cut backdrop + clay/wood windows present and aria-hidden, no svg text or forbidden motifs, nothing hides state, no overflow", async () => {
      const bg = page.locator(".empty-world-stage svg.empty-world-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop not focusable");
      const artSvg = page.locator(".empty-world-stage svg.empty-world-art");
      eq(await artSvg.count(), 1, "stage art svg present");
      eq(await artSvg.getAttribute("role"), "img", "stage art role");
      const info = await page.evaluate(() => {
        const stage = document.querySelector(".empty-world-stage");
        const sr = stage.getBoundingClientRect();
        const bgEl = document.querySelector(".empty-world-stage svg.empty-world-bg");
        const br = bgEl.getBoundingClientRect();
        const inside = (sel) => {
          const n = document.querySelector(sel);
          if (!n) return false;
          const r = n.getBoundingClientRect();
          return r.width > 0 && r.left >= sr.left - 1 && r.top >= sr.top - 1 && r.right <= sr.right + 1 && r.bottom <= sr.bottom + 1;
        };
        const layers = [...document.querySelectorAll(".empty-world-bg [data-layer]")];
        return {
          layerCount: layers.length,
          layersAriaHidden: layers.every((n) => n.getAttribute("aria-hidden") === "true"),
          layersInteractive: layers.reduce((a, n) => a + n.querySelectorAll("button, a[href], [tabindex]").length, 0),
          bgMatchesStage: Math.abs(br.width - sr.width) < 6 && Math.abs(br.height - sr.height) < 6 && Math.abs(br.left - sr.left) < 3 && Math.abs(br.top - sr.top) < 3,
          pieces: document.querySelectorAll(".empty-world-stage .paper-piece").length,
          patterns: document.querySelectorAll(".empty-world-stage svg pattern").length,
          filters: document.querySelectorAll(".empty-world-stage svg filter").length,
          svgText: document.querySelectorAll(".empty-world-stage svg text").length,
          images: document.querySelectorAll(".empty-world-stage svg image").length,
          windowsInside: ["eye", "ear", "nose", "tongue", "body", "mind"].every((s) => inside(`[data-part="window-${s}-frame"]`) && inside(`[data-drag-cover="${s}"]`)),
          markup: stage.outerHTML.toLowerCase(),
        };
      });
      ok(info.layerCount >= 3, "backdrop layers >= 3: " + info.layerCount);
      ok(info.layersAriaHidden, "every backdrop layer aria-hidden");
      eq(info.layersInteractive, 0, "no interactive elements inside backdrop layers");
      ok(info.bgMatchesStage, "backdrop svg covers the stage box exactly");
      ok(info.pieces >= 20, "paper-cut pieces present: " + info.pieces);
      ok(info.patterns >= 2, "grain patterns present: " + info.patterns);
      ok(info.filters >= 2, "paper filters present: " + info.filters);
      eq(info.svgText, 0, "no svg <text> elements (no svg text fills to contrast)");
      eq(info.images, 0, "no raster/external images in the stage");
      ok(info.windowsInside, "all six frames and covers sit inside the stage box (art hides no state)");
      for (const motif of ["halo", "lotus", "throne", "temple", "buddha"]) ok(!info.markup.includes(motif), "forbidden motif absent: " + motif);
      for (const sense of WINDOWS) {
        eq(await page.locator(`[data-part="window-${sense}"]`).count(), 1, `${sense} window group`);
        eq(await page.locator(`[data-part="curtain-${sense}"]`).count(), 1, `${sense} curtain`);
        eq(await page.locator(`[data-part="inside-${sense}"]`).count(), 1, `${sense} interior mark`);
        eq(await page.locator(`[data-part="window-${sense}-frame"]`).count(), 1, `${sense} frame`);
        eq(await page.locator(`[data-drag-cover="${sense}"]`).count(), 1, `${sense} cover`);
      }
      await noOverflow(page, "D-4 layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".empty-world [data-act], .empty-world .empty-world-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".empty-world [onclick],.empty-world [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 8, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: eye, ear, nose, tongue, body, mind in turn; closing only after all six`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "open-eye");
      eq(await attr(page, "data-front"), "eye");
      eq(await attr(page, "data-outcome"), "eye");
      await settle(page);
      ok((await curtainT(page, "eye")).includes("-66px"), "eye curtain lifted");
      ok((await page.locator(".empty-world-caption").innerText()).includes("眼窗"), "caption names the eye window");
      ok(await page.locator('[data-windowcard="eye"]').isVisible(), "eye card visible");
      eq(await page.locator('[data-windowcard="ear"]').isVisible().catch(() => false), false, "ear card hidden");
      ok(await page.locator(".empty-world-closing").isHidden(), "closing hidden after one window");
      for (const sense of ["ear", "nose", "tongue", "body"]) {
        await press(page, mode, `open-${sense}`);
        eq(await attr(page, "data-front"), sense);
        ok(await page.locator(".empty-world-closing").isHidden(), `closing hidden before all six (${sense})`);
      }
      eq(await attr(page, "data-opened-count"), "5");
      await press(page, mode, "open-mind");
      eq(await attr(page, "data-all"), "1");
      eq(await attr(page, "data-opened-count"), "6");
      ok((await curtainT(page, "eye")).includes("0px"), "eye curtain back down once mind is in front");
      ok((await curtainT(page, "mind")).includes("-66px"), "mind curtain lifted");
      ok(await page.locator(".empty-world-closing").isVisible(), "closing visible after all six");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout cards quote the registry literally, each captioned with source ID, real field and 登錄摘要 mark", async () => {
      for (const sense of WINDOWS) {
        const entry = extras.windowCards[sense];
        const t = await page.locator(`[data-window-quote="${sense}"]`).innerText();
        ok(t.includes(entry.snippet), `${sense} snippet literal`);
        const source = entry.sourceId === claim.id ? claim[entry.field] : evidence(entry.sourceId)[entry.field];
        ok(source.includes(entry.snippet), `${sense} snippet in ${entry.sourceId}.${entry.field}`);
        ok(t.includes("（登錄摘要，非經文逐字）") && t.includes(entry.sourceId) && t.includes(entry.field), `${sense} cite: ${t}`);
        ok(await page.locator(`[data-windowcard="${sense}"]`).isVisible(), `${sense} card visible`);
      }
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".empty-world-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".empty-world-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E77-SN35.85"]) && c.includes(extras.witnessLabels["E77-SA232"]), "witness titles");
    });

    await R.T("visible text has no points, badges, rankings, timers or locked-source wording outside registry quotes", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("close keeps what was opened; reverse order reaches all; same-window open is a no-op with a message; reset keeps history", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      eq(await attr(page, "data-opened-count"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".empty-world-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-windowcard]:not([hidden])").count(), 0, "readout cards cleared");
      for (const sense of [...WINDOWS].reverse()) {
        await press(page, "click", `open-${sense}`);
        await press(page, "click", "close");
        eq(await attr(page, "data-front"), "", `closed after ${sense}`);
      }
      eq(await attr(page, "data-all"), "1", "reverse order with closes also reaches all");
      eq(await attr(page, "data-opened-count"), "6");
      await press(page, "click", "open-eye");
      const before = (await history(page)).length;
      await press(page, "click", "open-eye");
      eq((await history(page)).length, before, "no history entry for a no-op open");
      ok((await page.locator(".empty-world-caption").innerText()).includes("已經開著了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, eye open, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/empty-world-390-start.png`, fullPage: true });
        await press(page, "click", "open-eye"); await settle(page); await page.waitForTimeout(300);
        await page.locator(".empty-world-stage").screenshot({ path: `${SHOTS}/empty-world-390-eye.png` });
        for (const sense of ["ear", "nose", "tongue", "body", "mind"]) await press(page, "click", `open-${sense}`);
        await page.waitForTimeout(400);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/empty-world-390-closing.png`, fullPage: true });
        for (const f of ["start", "eye", "closing"]) ok(fs.statSync(`${SHOTS}/empty-world-390-${f}.png`).size > 10000, f);
      });
    }

    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a cover onto its own window frame opens it (bbox hit-test); buttons give the same result", async () => {
      await dragCover(page, "eye", "eye");
      eq(await attr(page, "data-front"), "eye");
      ok((await page.locator(".empty-world-caption").innerText()).includes("眼窗"), "drag-open caption");
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "eye");
    });
    await R.T("dropping a cover on another window's frame does not open that window", async () => {
      await dragCover(page, "ear", "eye");
      eq(await attr(page, "data-front"), "eye", "front unchanged after cross drop");
      ok((await page.locator(".empty-world-caption").innerText()).includes("自己的窗上"), "cross-drop message");
      eq(await page.evaluate(() => window.__h.store.getState().game.opened.ear), false, "ear not opened by cross drop");
    });
    await R.T("dropping a cover outside every frame opens nothing", async () => {
      await dragCover(page, "ear", null);
      eq(await attr(page, "data-front"), "eye", "front unchanged after outside drop");
      ok((await page.locator(".empty-world-caption").innerText()).includes("還沒有放到窗上"), "outside-drop message");
    });
    await R.T("dragging the ear cover onto the ear frame then opens the ear; re-drop on the front window is a no-op", async () => {
      await dragCover(page, "ear", "ear");
      eq(await attr(page, "data-front"), "ear");
      const before = (await history(page)).length;
      await dragCover(page, "ear", "ear");
      eq((await history(page)).length, before, "no history entry for re-drop no-op");
      ok((await page.locator(".empty-world-caption").innerText()).includes("已經開著了"), "re-drop no-op message");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space opens all six in turn, closes, and again resets; focus ring is visible", async () => {
      await press(page, "kbd", "open-eye", "Enter");
      eq(await attr(page, "data-front"), "eye");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "close", "Space");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-opened-count"), "1", "close keeps the opened record");
      for (const sense of ["ear", "nose", "tongue", "body"]) await press(page, "kbd", `open-${sense}`, "Space");
      await press(page, "kbd", "open-mind", "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      eq(await attr(page, "data-opened-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "open-eye"), "focus returns to the first action after 'again'");
    });
    await R.T("source and reading events never change game state; source control stays reachable mid-game", async () => {
      await press(page, "click", "open-eye");
      await page.evaluate(() => window.__h.store.dispatch({ type: "READ_OPEN", id: "eye" }));
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "eye", "READ_OPEN left game untouched");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "eye", "SOURCE_VIEW left game untouched");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const sense of WINDOWS) await page.locator(act(`open-${sense}`)).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".empty-world *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".ew-drift")).animationName, tr: getComputedStyle(document.querySelector('[data-part="curtain-mind"]')).transitionDuration, calm: document.querySelector(".empty-world").dataset.calm }));
      eq(anim.drift, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .empty-world, html.comfort body .empty-world *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .empty-world button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .empty-world button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 9, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("open-eye")).tap();
        await page.screenshot({ path: `${SHOTS}/empty-world-390-comfort.png`, fullPage: true });
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator(".ew-drift").evaluate((n) => getComputedStyle(n).animationName), "empty-world-drift");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".empty-world").dataset.calm === "1");
      eq(await page.locator(".ew-drift").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".empty-world").dataset.calm === "0");
      eq(await page.locator(".ew-drift").evaluate((n) => getComputedStyle(n).animationName), "empty-world-drift");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no drift, no transitions, instant curtain change", async () => {
      const a = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".ew-drift")).animationName, tr: getComputedStyle(document.querySelector('[data-part="curtain-eye"]')).transitionDuration, calm: document.querySelector(".empty-world").dataset.calm }));
      eq(a.drift, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(act("open-eye")).tap();
      eq(await attr(page, "data-front"), "eye");
      ok((await curtainT(page, "eye")).includes("-66px"), "curtain lifted at once");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/empty-world-390-reduced.png`, fullPage: true }); });
    await R.T("reduced motion: D-4 backdrop layers present, parallax off (no layer transform), covers do not animate", async () => {
      const info = await page.evaluate(() => ({
        layers: document.querySelectorAll(".empty-world-bg [data-layer]").length,
        transformed: [...document.querySelectorAll(".empty-world-bg [data-layer]")].filter((n) => n.getAttribute("transform")).length,
        coverTr: getComputedStyle(document.querySelector('[data-drag-cover="eye"]')).transitionDuration,
      }));
      ok(info.layers >= 3, "backdrop layers present under reduced motion: " + info.layers);
      eq(info.transformed, 0, "no backdrop layer carries a parallax transform under reduced motion");
      eq(info.coverTr, "0s", "cover transition stopped under reduced motion");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("curtain transition runs in normal motion and settles on the lifted position", async () => {
      const tr = await page.locator('[data-part="curtain-eye"]').evaluate((n) => getComputedStyle(n).transitionDuration);
      ok(tr !== "0s", "curtain transition present: " + tr);
      await page.locator(act("open-eye")).click();
      await settle(page);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "open-eye"); await press(page, "click", "open-ear");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("簾子拉起來") && ann[1].includes("簾子拉起來"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet open sound per new window, with a caption for it", async () => {
      await press(o.page, "click", "open-eye");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "open"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".empty-world-caption").innerText()).includes("簾子拉起的輕聲"), "sound caption");
      await press(o.page, "click", "open-eye");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "open-mind");
      eq(await attr(s.page, "data-front"), "mind");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("theme-contrast");
  for (const width of [320, 1440]) {
    const { ctx, page, errs } = await open(width, { touch: width < 1000 });
    await page.evaluate(() => new Promise((res, rej) => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "/runtime/ui/v2.css";
      l.onload = res;
      l.onerror = () => rej(new Error("failed to load /runtime/ui/v2.css"));
      document.head.appendChild(l);
    }));
    const checkContrast = () => page.evaluate(() => {
      const parseRgb = (str) => {
        const m = String(str).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
      };
      const blend = (fg, bg) => [
        fg[0] * fg[3] + bg[0] * (1 - fg[3]),
        fg[1] * fg[3] + bg[1] * (1 - fg[3]),
        fg[2] * fg[3] + bg[2] * (1 - fg[3]),
        1,
      ];
      const effectiveBg = (el) => {
        const chain = [];
        for (let cur = el; cur; cur = cur.parentElement) chain.push(cur);
        let acc = [255, 255, 255, 1];
        for (let i = chain.length - 1; i >= 0; i--) {
          const c = parseRgb(getComputedStyle(chain[i]).backgroundColor);
          if (c && c[3] > 0) acc = c[3] >= 1 ? c : blend(c, acc);
        }
        return acc;
      };
      const lum = ([r, g, b]) => {
        const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ratio = (c1, c2) => {
        const l1 = lum(c1), l2 = lum(c2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };
      const bad = [];
      for (const n of document.querySelectorAll(".empty-world *")) {
        if (n.closest("svg, style, [hidden]")) continue;
        const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(n);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        const fg = parseRgb(cs.color);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) bad.push(`${n.tagName}.${n.className} ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      // svg text fills, if any ever appear, are measured the same way (fill vs effective background)
      const svgBad = [];
      for (const n of document.querySelectorAll(".empty-world-stage svg text")) {
        const fg = parseRgb(getComputedStyle(n).fill);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) svgBad.push(`svg text ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      return { bad, svgBad, svgTextCount: document.querySelectorAll(".empty-world-stage svg text").length };
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let res = await checkContrast();
        eq(res.bad.length, 0, `${theme} start contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgBad.length, 0, `${theme} start svg text contrast: ${JSON.stringify(res.svgBad)}`);
        eq(res.svgTextCount, 0, "no svg text elements in either theme");
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "open-eye");
        res = await checkContrast();
        eq(res.bad.length, 0, `${theme} one-open contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgBad.length, 0, `${theme} one-open svg text contrast: ${JSON.stringify(res.svgBad)}`);
        for (const sense of ["ear", "nose", "tongue", "body", "mind"]) await press(page, "click", `open-${sense}`);
        res = await checkContrast();
        eq(res.bad.length, 0, `${theme} full/closing contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgBad.length, 0, `${theme} closing svg text contrast: ${JSON.stringify(res.svgBad)}`);
        await noOverflow(page, `${theme}-closing-${width}`);
      });
    }
    await R.T(`w${width}: zero console errors in theme-contrast`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".empty-world").count(), 0, ".empty-world removed");
      eq(await page.locator('section[data-stage="empty-world"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["open-eye", "open-ear", "close"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers && during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.observers, base.observers, "observers still baseline");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "open-eye");
      eq(await attr(page, "data-front"), "eye", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
