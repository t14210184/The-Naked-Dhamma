// Browser tests for the anatta scene, using a contract-only harness (tests/v2/anatta/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/anatta/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras } from "../../../content/scenes/anatta.scene.mjs";
import { AGGREGATE_IDS } from "../../../runtime/stages/anatta.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-002-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/anatta/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];

// instrumentation installed before any page script: pending timers, listeners on long-lived targets, observers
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

const root = (page) => page.locator(".anatta");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, agg) => agg ? `.anatta [data-act="${name}"][data-aggregate="${agg}"]` : `.anatta [data-act="${name}"]`;
const aggOf = (id) => scene.aggregates.find((a) => a.id === id);
async function tabTo(page, sel, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate((s) => !!document.activeElement && document.activeElement.matches(s), sel)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached " + sel);
}
async function pressSel(page, mode, sel, key = "Enter") {
  if (mode === "kbd") { await tabTo(page, sel); await page.keyboard.press(key); }
  else if (mode === "tap") await page.locator(sel).tap();
  else await page.locator(sel).click();
}
const press = (page, mode, name, agg, key) => pressSel(page, mode, selAct(name, agg), key);
const unitOnWindow = (page, agg) => page.locator(`[data-tileunit="${agg}"]`).getAttribute("data-onwindow");
async function dragTile(page, agg) {
  const tileLoc = page.locator(selAct("open", agg));
  const windowLoc = page.locator(selAct("window"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.aggregate || ""}`));
  await tileLoc.scrollIntoViewIfNeeded();
  await windowLoc.scrollIntoViewIfNeeded();
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([tileSel, windowSel]) => {
      const centre = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const at = document.elementFromPoint(cx, cy);
        const bar = document.getElementById("source-bar");
        const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
        return { x: cx, y: cy, left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: window.innerWidth, h: window.innerHeight, barTop, hit: at === el || el.contains(at), hitName: at ? (at.dataset.act || at.className || at.tagName) : "none" };
      };
      return { tile: centre(tileSel), window: centre(windowSel) };
    },
    [`[data-act="open"][data-aggregate="${agg}"]`, `[data-act="window"]`],
  );
  for (const [name, p] of [["tile", pts.tile], ["window", pts.window]]) {
    ok(p, `dragTile(${agg}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragTile(${agg}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `tile rect ${JSON.stringify(pts.tile)} window rect ${JSON.stringify(pts.window)}`,
    );
    ok(p.y < p.barTop, `dragTile(${agg}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragTile(${agg}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await tileLoc.boundingBox();
  const t = await windowLoc.boundingBox();
  ok(c && t, `dragTile(${agg}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragTile(${agg}): drag did not lift the tile (data-dragging)`);
  ok(await windowLoc.evaluate((n) => n.classList.contains("is-over")), `dragTile(${agg}): window button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-act="window"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2]), `dragTile(${agg}): drop point is inside the window bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.aggregate || ""}`));
  ok(after.length > before.length, `dragTile(${agg}): drag did not change state (history ${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(await unitOnWindow(page, agg), "1", `dragTile(${agg}): tile not in the window after drag`);
}
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".anatta").innerText);
async function placeAll(page, mode) {
  for (const agg of AGGREGATE_IDS) await press(page, mode, "open", agg);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="anatta"] .anatta').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".anatta button").count() >= 8, true, "buttons");
      ok(await page.locator("[data-window-empty]").isVisible(), "window empty note at start");
      for (const agg of scene.aggregates) {
        ok(await page.locator(`[data-windowblock="${agg.id}"]`).isHidden(), `window block ${agg.id} hidden at start`);
        const blockText = await page.locator(`[data-windowblock="${agg.id}"]`).evaluate((n) => n.textContent);
        ok(blockText.includes(agg.snippet), `agg ${agg.id} claim snippet in its window block`);
        ok(blockText.includes("（登錄摘要，非經文逐字）"), `agg ${agg.id} summary mark`);
        ok(blockText.includes("C11-002-R9-02") && blockText.includes(agg.field), `agg ${agg.id} source id and field`);
        for (const q of agg.witnessQuotes) {
          ok(blockText.includes(q.snippet), `agg ${agg.id} witness quote ${q.witness} shown`);
          ok(blockText.includes(q.witness), `agg ${agg.id} witness id ${q.witness} captioned`);
        }
      }
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const mode = touch ? "tap" : "click";
      const bg = page.locator(".anatta-stage svg.anatta-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 60, "backdrop svg has non-zero box");
      const artSvg = page.locator(".anatta-stage svg.anatta-art");
      eq(await artSvg.count(), 1, "stage art svg present");
      eq(await artSvg.getAttribute("aria-hidden"), "true", "stage art svg aria-hidden (decorative; state stays in the HTML controls)");
      eq(await artSvg.getAttribute("focusable"), "false", "stage art svg focusable=false");
      eq(await artSvg.getAttribute("role"), null, "stage art svg carries no role");
      const artBox = await artSvg.boundingBox();
      ok(artBox && artBox.width > 100 && artBox.height > 60, "stage art svg has non-zero box");
      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".anatta-stage svg.anatta-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".anatta-stage svg.anatta-art [data-layer]")];
        const stageEl = document.querySelector(".anatta-stage");
        const stageBox = stageEl.getBoundingClientRect();
        const inside = (sel) => {
          const n = document.querySelector(`.anatta-stage ${sel}`);
          const r = n ? n.getBoundingClientRect() : null;
          return !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right && r.bottom > stageBox.top && r.top < stageBox.bottom);
        };
        const minis = [...document.querySelectorAll(".anatta-stage [data-mini-tile]")];
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".anatta-stage .paper-piece").length,
          filters: document.querySelectorAll(".anatta-stage filter").length,
          patterns: document.querySelectorAll(".anatta-stage pattern").length,
          svgText: document.querySelectorAll(".anatta-stage svg text").length,
          minis: minis.map((n) => n.getAttribute("data-mini-tile")),
          minisHidden: minis.every((n) => n.getAttribute("aria-hidden") === "true"),
          banned: /(halo|lotus|throne|temple|gold|buddha|wheel)/i.test(stageEl.innerHTML),
          parts: {
            board: inside('[data-part="board"]'),
            windowFrame: inside('[data-part="window-frame"]'),
            shutter: inside('[data-part="window-shutter"]'),
            firstMini: inside('[data-mini-tile="form"]'),
          },
          formMiniT: document.querySelector('[data-mini-tile="form"]')?.getAttribute("data-t") || "",
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      for (const name of ["paper-back", "wood-planks", "clay-ledge", "cotton-runner"]) ok(layerCheck.bgNames.includes(name), "backdrop layer " + name);
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 3, "expected >= 3 stage art layers: " + layerCheck.artNames.join(","));
      for (const name of ["far", "mid", "front"]) ok(layerCheck.artNames.includes(name), "stage art layer " + name);
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.svgText, 0, "stage art carries no svg text (no text fill can fail contrast)");
      eq(layerCheck.banned, false, "no forbidden or anachronistic motifs in stage art");
      eq(JSON.stringify(layerCheck.minis), JSON.stringify(["form", "feeling", "perception", "formation", "consciousness"]), "five miniature slabs in aggregate order");
      ok(layerCheck.minisHidden, "every miniature slab is aria-hidden");
      for (const [name, visible] of Object.entries(layerCheck.parts)) ok(visible, "state part visible in stage: " + name);
      eq(layerCheck.formMiniT, "translate(0px,0px)", "form miniature rests on the board at start");
      await press(page, mode, "open", "form");
      eq(await page.locator('[data-mini-tile="form"]').getAttribute("data-t"), "translate(212px,-24px)", "form miniature slides into the window (242-30, 92-116)");
      await page.waitForFunction(() => +getComputedStyle(document.querySelector(".a-shutter")).opacity > 0.9, null, { timeout: 4000 });
      await press(page, mode, "retry");
      eq(await page.locator('[data-mini-tile="form"]').getAttribute("data-t"), "translate(0px,0px)", "retry sends the miniature back to the board");
      eq(await page.locator('[data-mini-tile="feeling"]').getAttribute("data-t"), "translate(0px,0px)", "other miniatures stay on the board");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-viewed-count"), "0", "layer test restores the start state for the flow below");
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".anatta [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".anatta [onclick],.anatta [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 9, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: open one window, window hint, drag one, one window at a time, retry keeps seen, reopen, then all viewed`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "open", "form");
      eq(await attr(page, "data-front"), "form");
      eq(await unitOnWindow(page, "form"), "1");
      eq(await page.locator(selAct("open", "form")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".anatta-caption").innerText()).includes("色"), "caption: form tile");
      eq(await page.locator('[data-row="form"]').count(), 1, "form readout row");
      ok(await page.locator(".anatta-closing").isHidden(), "closing hidden after one open");
      ok(await page.locator('[data-windowblock="form"]').isVisible(), "form window block visible");
      ok(await page.locator('[data-windowblock="feeling"]').isHidden(), "feeling window block still closed");
      ok(await page.locator("[data-window-empty]").isHidden(), "empty note hidden while a window is open");
      const formQuotes = await page.locator('[data-windowblock="form"] blockquote').evaluateAll((ns) => ns.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(formQuotes.length, 1 + aggOf("form").witnessQuotes.length, "form window shows claim + witness quotes, separately");
      for (const q of formQuotes) {
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "window quote not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）") && q.cite.includes("C11-002-R9-02") && q.cite.includes(q.field), "window cite: " + q.cite);
        if (q.who !== "claim") {
          ok(q.cite.includes(q.who), "evidence id in cite: " + q.cite);
          ok(q.t.includes("色"), "form window quote names 色: " + q.t);
        }
      }
      const histBeforeWindow = (await history(page)).length;
      await press(page, mode, "window");
      eq((await history(page)).length, histBeforeWindow, "window press alone dispatches nothing");
      eq(await attr(page, "data-front"), "form", "window press leaves the open window unchanged");
      ok((await page.locator(".anatta-caption").innerText()).includes("拖到這個窗上"), "window hint caption");
      await dragTile(page, "feeling");
      ok((await page.locator(".anatta-caption").innerText()).includes("受"), "caption: dragged feeling tile");
      eq(await attr(page, "data-front"), "feeling", "window moved to the dragged tile");
      ok(await page.locator('[data-windowblock="feeling"]').isVisible(), "feeling window block visible after drag");
      ok(await page.locator('[data-windowblock="form"]').isHidden(), "one window at a time: form block closed by opening feeling");
      eq(await page.locator('[data-row="form"]').count(), 1, "form still in readout after its window closed");
      eq(await unitOnWindow(page, "form"), "", "form tile no longer in the window");
      await press(page, mode, "open", "consciousness");
      await press(page, mode, "retry");
      eq(await attr(page, "data-front"), "", "retry closed the open window");
      eq(await unitOnWindow(page, "consciousness"), "", "retry took the consciousness tile out of the window");
      eq(await page.locator('[data-row="consciousness"]').count(), 1, "consciousness still in readout after retry");
      ok(await page.locator(".anatta-caption").innerText().then((t) => t.includes("收起來了")), "retry caption");
      ok(await page.locator("[data-window-empty]").isVisible(), "empty note back after retry");
      await press(page, mode, "open", "consciousness");
      ok((await page.locator(".anatta-caption").innerText()).includes("又開在窗裡"), "reopen caption");
      for (const agg of ["perception", "formation"]) await press(page, mode, "open", agg);
      eq(await attr(page, "data-all-viewed"), "1");
      eq(await attr(page, "data-viewed-count"), "5");
      ok(await page.locator(".anatta-closing").isVisible(), "closing visible after all viewed");
      ok(await page.evaluate(() => { const ae = document.activeElement; return ae && ae !== document.body && ae.dataset.closingTitle !== "1"; }), "fix06: focus stays on the activated control (or the 看收束 fallback), never body and not jumped to the closing heading");
      await press(page, mode, "see-closing");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "fix06: activating 看收束 moves focus to the closing heading");
      await noOverflow(page, "closing");
    });

    if (width < 1000) {
      await R.T("a tile and the window are in the viewport together at narrow width", async () => {
        await page.locator(selAct("open", "feeling")).evaluate((n) => n.scrollIntoView({ block: "center" }));
        const v = await page.evaluate(() => {
          const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
          const inside = (r) => r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
          const hit = (sel) => { const n = document.querySelector(sel); const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t === n || n.contains(t); };
          const tile = box('[data-act="open"][data-aggregate="feeling"]');
          const win = box('[data-act="window"]');
          const barTop = document.getElementById("source-bar").getBoundingClientRect().top;
          return { tile, win, barTop, tileIn: inside(tile), winIn: inside(win), winHit: hit('[data-act="window"]') };
        });
        ok(v.tileIn && v.winIn, "tile and window in viewport: " + JSON.stringify(v));
        ok(v.win.bottom <= v.barTop + 0.5, "window clears the fixed source bar");
        ok(v.winHit, "window centre is a reachable hit target (its own bounding box)");
        ok(v.tile.bottom <= v.win.top || v.tile.top >= v.win.bottom, "tile is not underneath the window");
      });
    }

    await R.T("readout lists every viewed tile", async () => {
      const t = await page.locator("[data-readout]").innerText();
      for (const agg of scene.aggregates) ok(t.includes(agg.label), agg.id + " in readout");
      eq(await page.locator("[data-row]").count(), 5, "five rows");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".anatta-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".anatta-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = scene.quotes.find((s) => s.witness === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C11-002-R9-02"), "claim id in cite: " + q.cite);
        ok(q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no points, money or reward wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry and same-tile open are no-ops with messages; reset keeps history", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "open", "formation");
      eq((await history(page)).length, before, "no history entry for a tile whose window is already open");
      ok((await page.locator(".anatta-caption").innerText()).includes("已經開在窗裡"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "", "retry closed the last open tile (formation)");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry with no window open");
      ok((await page.locator(".anatta-caption").innerText()).includes("沒有開著這一格"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-viewed-count"), "0", "reset clears viewed counts");
      eq(await attr(page, "data-all-viewed"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".anatta-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      ok((await page.locator(".anatta-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, opened, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/anatta-390-start.png`, fullPage: true });
        await press(page, "click", "open", "form");
        await page.locator(".anatta-panel").screenshot({ path: `${SHOTS}/anatta-390-opened.png` });
        await placeAll(page, "click");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/anatta-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/anatta-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/anatta-390-opened.png`).size > 5000, "opened shot");
        ok(fs.statSync(`${SHOTS}/anatta-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space opens windows, window hint, retry and reset work; focus ring is visible", async () => {
      await pressSel(page, "kbd", selAct("open", "form"), "Enter");
      eq(await attr(page, "data-front"), "form");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressSel(page, "kbd", selAct("window"), "Space");
      eq(await attr(page, "data-front"), "form", "window press by keyboard leaves the open window unchanged");
      ok((await page.locator(".anatta-caption").innerText()).includes("拖到這個窗上"), "window hint by keyboard");
      await pressSel(page, "kbd", selAct("retry"), "Space");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnWindow(page, "form"), "");
      await pressSel(page, "kbd", selAct("open", "form"), "Space");
      eq(await unitOnWindow(page, "form"), "1");
      for (const agg of ["feeling", "perception", "formation", "consciousness"]) {
        await pressSel(page, "kbd", selAct("open", agg), "Enter");
      }
      eq(await attr(page, "data-all-viewed"), "1");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.act === "open" && document.activeElement.dataset.aggregate === "consciousness"), "fix06: focus stays on the last activated tile after completion, never body");
      await pressSel(page, "kbd", selAct("see-closing"), "Enter");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "fix06: activating 看收束 by keyboard moves focus to the closing heading");
      await pressSel(page, "kbd", selAct("again"), "Enter");
      eq(await attr(page, "data-viewed-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "open" && document.activeElement.dataset.aggregate === "form"), "focus returns to the first tile after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "open", "form");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await unitOnWindow(page, "form"), "1", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("fix06-drag-then-keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("fix06: drag a tile away, then press Enter on another tile — the second activation registers (no stale swallow)", async () => {
      const tileLoc = page.locator(selAct("open", "formation"));
      // Centre the tile (the scroll hitTargetCheck uses) instead of a minimal
      // scrollIntoViewIfNeeded: a minimal scroll can leave this tile's centre under the
      // fixed source bar at 390 -- an already-"visible" tile is not scrolled at all, and
      // WebKit's minimal scroll ignores scroll-margin -- so the real mouse-down would hit
      // the bar, not the tile, no drag would start, and data-dragging would stay "0"
      // (the kalama/vinaya-money precedent). The guard refuses a centre that is still
      // under the bar or covered; the real mouse drag below and every assertion are
      // unchanged, and the elementFromPoint hit-test stays exactly as strict.
      await tileLoc.evaluate((n) => n.scrollIntoView({ block: "center" }));
      const placed = await page.evaluate(() => {
        const el = document.querySelector('[data-act="open"][data-aggregate="formation"]');
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const at = document.elementFromPoint(cx, cy);
        const bar = document.getElementById("source-bar");
        return {
          hit: at === el || el.contains(at),
          aboveBar: cy < (bar ? bar.getBoundingClientRect().top : window.innerHeight),
          inView: cx >= 0 && cy >= 0 && cx <= window.innerWidth && cy <= window.innerHeight,
        };
      });
      ok(placed.inView && placed.aboveBar, "fix06: formation centre is in the viewport above the fixed source bar");
      ok(placed.hit, "fix06: formation centre is hit-testable (elementFromPoint is the tile itself)");
      const c = await tileLoc.boundingBox();
      ok(c, "formation tile has a bounding box");
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 90, c.y + c.height / 2 + 30, { steps: 8 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted the formation tile");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnWindow(page, "formation"), "", "release away from the window opened nothing");
      await pressSel(page, "kbd", selAct("open", "feeling"), "Enter");
      eq(await attr(page, "data-front"), "feeling", "Enter on feeling after a completed drag registers");
      eq(await unitOnWindow(page, "feeling"), "1", "feeling tile is in the window after Enter");
    });
    await R.T("fix06: a cancelled press does not swallow the next keyboard activation", async () => {
      await page.evaluate(() => {
        const b = document.querySelector('[data-act="open"][data-aggregate="perception"]');
        const r = b.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 77, clientX: cx, clientY: cy, button: 0 }));
        window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 77, clientX: cx + 90, clientY: cy + 30 }));
        b.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true, pointerId: 77, clientX: cx + 90, clientY: cy + 30 }));
      });
      await pressSel(page, "kbd", selAct("open", "consciousness"), "Enter");
      eq(await unitOnWindow(page, "consciousness"), "1", "Enter after a cancelled press registers");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      await placeAll(page, "tap");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".anatta *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".anatta-tile")).transitionDuration, calm: document.querySelector(".anatta").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .anatta, html.comfort body .anatta *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .anatta button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .anatta button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 9, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "open", "form");
        await page.screenshot({ path: `${SHOTS}/anatta-390-comfort.png`, fullPage: true });
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the panel, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "anatta-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".anatta").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".anatta").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "anatta-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still open windows instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".anatta-tile")).transitionDuration, calm: document.querySelector(".anatta").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("open", "form")).tap();
      eq(await unitOnWindow(page, "form"), "1", "tap opened the window at once under reduced motion");
      await dragTile(page, "feeling");
      eq(await unitOnWindow(page, "feeling"), "1", "drag opened the window at once under reduced motion");
    });
    await R.T("D-4 stage under reduced motion: parallax off, miniature and shutter change at once", async () => {
      await page.locator(".anatta-stage").evaluate((n) => n.scrollIntoView({ block: "center" }));
      const box = await page.locator(".anatta-stage").boundingBox();
      ok(box, "stage has a bounding box");
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "far layer not parallaxed");
      eq(await page.locator('svg.anatta-bg [data-layer="wood-planks"]').getAttribute("transform"), null, "backdrop layer not parallaxed");
      eq(await page.locator('[data-mini-tile="feeling"]').getAttribute("data-t"), "translate(180px,-22px)", "dragged feeling miniature is in the window at once (242-62, 92-114)");
      eq(+(await page.locator(".a-shutter").evaluate((n) => getComputedStyle(n).opacity)) > 0.9, true, "shutter shown without waiting");
      eq(await page.locator(".a-curtain").evaluate((n) => getComputedStyle(n).animationName), "none", "curtain animation off");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/anatta-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the tile and dropping away opens nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "anatta-sway");
      const tileLoc = page.locator(selAct("open", "formation"));
      await tileLoc.scrollIntoViewIfNeeded();
      const c = await tileLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await tileLoc.evaluate((n) => n.classList.contains("is-dragging")), "tile lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnWindow(page, "formation"), "", "release away from the window opened nothing");
      ok((await page.locator(".anatta-caption").innerText()).includes("還在板上"), "dropped-away caption");
    });
    await R.T("D-4 stage in normal motion: parallax moves layers with the pointer; miniature slides into the window", async () => {
      await page.locator(".anatta-stage").evaluate((n) => n.scrollIntoView({ block: "center" }));
      const box = await page.locator(".anatta-stage").boundingBox();
      ok(box, "stage has a bounding box");
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      const bt = await page.locator('svg.anatta-bg [data-layer="cotton-runner"]').getAttribute("transform");
      ok(bt && bt.startsWith("translate(-"), "backdrop runner layer moved: " + bt);
      await press(page, "click", "open", "perception");
      eq(await page.locator('[data-mini-tile="perception"]').getAttribute("data-t"), "translate(148px,-24px)", "perception miniature target is the window (242-94, 92-116)");
      await page.waitForFunction(() => +getComputedStyle(document.querySelector(".a-shutter")).opacity > 0.9, null, { timeout: 4000 });
      eq(await page.locator(".a-curtain").evaluate((n) => getComputedStyle(n).animationName), "anatta-curtain", "curtain animation runs in normal motion");
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "open", "form");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("色") && x.includes("開在窗裡")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet open sound per new window, with a caption for it", async () => {
      await press(o.page, "click", "open", "form");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "open"); eq(log[0].aggregate, "form"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".anatta-caption").innerText()).includes("開窗聲"), "sound caption");
      await press(o.page, "click", "open", "form");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "open", "feeling");
      eq(await unitOnWindow(s.page, "feeling"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".anatta").count(), 0, ".anatta removed");
      eq(await page.locator('section[data-stage="anatta"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "open", "form");
      await press(page, "click", "retry");
      await press(page, "click", "reset");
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
      eq(later.listeners, base.listeners, "nothing re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "open", "form");
      eq(await unitOnWindow(page, "form"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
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
      for (const n of document.querySelectorAll(".anatta *")) {
        if (n.closest("style, [hidden]")) continue;
        const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(n);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        // SVG text (if any is ever added) paints with fill, not color: measure the rendered fill.
        const isSvgText = n instanceof SVGElement && n.tagName === "text";
        const fg = parseRgb(isSvgText ? cs.fill : cs.color);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) bad.push(`${n.tagName}.${n.className.baseVal ?? n.className} ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      return bad;
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states (including any svg text fills) and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "open", "form");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} form-open contrast: ${JSON.stringify(bad)}`);
        for (const agg of ["feeling", "perception", "formation", "consciousness"]) await press(page, "click", "open", agg);
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} closing contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-closing-${width}`);
      });
    }
    await R.T(`w${width}: zero console errors in theme-contrast`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
