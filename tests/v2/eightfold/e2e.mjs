// Browser tests for the eightfold scene, using a contract-only harness (tests/v2/eightfold/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/eightfold/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/eightfold.scene.mjs";
import { CARD_IDS } from "../../../runtime/stages/eightfold.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-002-R9-03");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/eightfold/harness/index.html${q}`;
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

const root = (page) => page.locator(".eightfold");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, card) => card ? `.eightfold [data-act="${name}"][data-card="${card}"]` : `.eightfold [data-act="${name}"]`;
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
const press = (page, mode, name, card, key) => pressSel(page, mode, selAct(name, card), key);
const unitOnRing = (page, card) => page.locator(`[data-cardunit="${card}"]`).getAttribute("data-onboard");
async function dragCard(page, card) {
  const cardLoc = page.locator(selAct("place", card));
  const ringLoc = page.locator(selAct("ring"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}`));
  await cardLoc.scrollIntoViewIfNeeded();
  await ringLoc.scrollIntoViewIfNeeded();
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([cardSel, ringSel]) => {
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
      return { card: centre(cardSel), ring: centre(ringSel) };
    },
    [`[data-act="place"][data-card="${card}"]`, `[data-act="ring"]`],
  );
  for (const [name, p] of [["card", pts.card], ["ring", pts.ring]]) {
    ok(p, `dragCard(${card}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragCard(${card}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `card rect ${JSON.stringify(pts.card)} ring rect ${JSON.stringify(pts.ring)}`,
    );
    ok(p.y < p.barTop, `dragCard(${card}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragCard(${card}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await cardLoc.boundingBox();
  const t = await ringLoc.boundingBox();
  ok(c && t, `dragCard(${card}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragCard(${card}): drag did not lift the card (data-dragging)`);
  ok(await ringLoc.evaluate((n) => n.classList.contains("is-over")), `dragCard(${card}): ring button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-act="ring"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2]), `dragCard(${card}): drop point is inside the ring bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}`));
  ok(after.length > before.length, `dragCard(${card}): drag did not change state (history ${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(await unitOnRing(page, card), "1", `dragCard(${card}): card not on the ring after drag`);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".eightfold").innerText);
async function placeAll(page, mode) {
  for (const card of CARD_IDS) await press(page, mode, "place", card);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="eightfold"] .eightfold').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".eightfold button").count() >= 11, true, "buttons");
      for (const card of scene.cards) {
        const src = await page.locator(`[data-cardreadings="${card.id}"]`).innerText();
        for (const r of card.readings) {
          ok(src.includes(r.snippet), `card ${card.id} reading of ${r.witness} shown`);
          ok(src.includes(r.witness) && src.includes(r.field), `card ${card.id} reading source id and field`);
          ok(src.includes("（登錄摘要，非經文逐字）"), `card ${card.id} summary mark`);
          ok(src.includes("C11-002-R9-03"), `card ${card.id} claim id`);
        }
      }
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut stage present, aria-hidden, table/tiles/threads/ring visible, no SVG text, no overflow", async () => {
      const stageLoc = page.locator(".eightfold .eightfold-stage");
      eq(await stageLoc.count(), 1, "paper-cut stage present");
      eq(await stageLoc.getAttribute("aria-hidden"), "true", "stage is decorative (aria-hidden)");
      const bg = page.locator(".eightfold-stage svg.eightfold-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");
      const fg = page.locator(".eightfold-stage svg.eightfold-art");
      eq(await fg.count(), 1, "stage art svg present");
      eq(await fg.getAttribute("aria-hidden"), "true", "stage art svg aria-hidden");
      eq(await fg.getAttribute("focusable"), "false", "stage art svg focusable=false");
      const fgBox = await fg.boundingBox();
      ok(fgBox && fgBox.width > 100 && fgBox.height > 80, "stage art svg has non-zero box");
      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".eightfold-stage svg.eightfold-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".eightfold-stage svg.eightfold-art [data-layer]")];
        const stageHtml = document.querySelector(".eightfold-stage").innerHTML;
        const stageBox = document.querySelector(".eightfold-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='table']", "[data-part='mat']", "[data-part='threads']", "[data-part='ring']", "[data-part='tiles']"]
          .map((sel) => {
            const n = document.querySelector(`.eightfold-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right && r.bottom > stageBox.top && r.top < stageBox.bottom) };
          });
        const tiles = [...document.querySelectorAll(".eightfold-stage [data-tile]")].map((n) => {
          const r = n.getBoundingClientRect();
          return { id: n.dataset.tile, inStage: r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right && r.bottom > stageBox.top && r.top < stageBox.bottom };
        });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".eightfold-stage .paper-piece").length,
          filters: document.querySelectorAll(".eightfold-stage filter").length,
          patterns: document.querySelectorAll(".eightfold-stage pattern").length,
          banned: /(halo|lotus|throne|temple|gold|buddha|wheel|spoke|hub)/i.test(stageHtml),
          svgText: document.querySelectorAll(".eightfold-stage svg text").length,
          threads: document.querySelectorAll(".eightfold-stage [data-thread]").length,
          tiles,
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 3, "expected >= 3 backdrop layers: " + layerCheck.bgNames.join(","));
      for (const name of ["sky-hills", "shelter", "earth-ground"]) ok(layerCheck.bgNames.includes(name), "backdrop layer " + name);
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 2, "expected >= 2 stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      eq(layerCheck.svgText, 0, "no SVG text elements (no SVG text fills to contrast-check)");
      eq(layerCheck.threads, 8, "eight cotton threads, one per card");
      eq(layerCheck.tiles.length, 8, "eight card tiles");
      for (const t of layerCheck.tiles) ok(t.inStage, `tile ${t.id} visible inside the stage`);
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("D-4 tiles echo placed state while the buttons stay the source of state", async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "place", "view");
      eq(await page.locator('[data-tile="view"]').getAttribute("data-on"), "1", "view tile clay-tinted when its card is on the ring");
      eq(await page.locator('[data-tile="view"]').getAttribute("data-front"), "1", "view tile marked front");
      eq(await page.locator('[data-thread="view"]').getAttribute("stroke-dasharray"), null, "view thread solid when placed");
      eq(await page.locator('[data-tile="speech"]').getAttribute("data-on"), "", "speech tile untouched");
      eq(await page.locator(selAct("place", "view")).getAttribute("aria-pressed"), "true", "card button still shows the placed state");
      await press(page, mode, "reset");
      eq(await page.locator('[data-tile="view"]').getAttribute("data-on"), "", "tile cleared by reset");
      eq(await page.locator('[data-thread="view"]').getAttribute("stroke-dasharray"), "4 3", "thread dashed again after reset");
      eq(await attr(page, "data-tried-count"), "0", "reset restores the pristine state for the flow below");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".eightfold [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".eightfold [onclick],.eightfold [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 11, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: place one, ring hint, drag one, retry, then all tried on one ring`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "place", "view");
      eq(await attr(page, "data-front"), "view");
      eq(await unitOnRing(page, "view"), "1");
      eq(await page.locator(selAct("place", "view")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".eightfold-caption").innerText()).includes("正見"), "caption: view card");
      ok((await page.locator(".eightfold-caption").innerText()).includes("放到圓環上了"), "caption: placed on ring");
      eq(await page.locator('[data-cardreadings="view"]').getAttribute("data-active"), "1", "fix06: placing view highlights view's readings block");
      eq(await page.locator('[data-cardreadings="speech"]').getAttribute("data-active"), "", "fix06: speech readings not highlighted while view is active");
      eq(await page.locator('[data-row="view"]').count(), 1, "view readout row");
      ok(await page.locator(".eightfold-closing").isHidden(), "closing hidden after one placed");
      const histBeforeRing = (await history(page)).length;
      await press(page, mode, "ring");
      eq((await history(page)).length, histBeforeRing, "ring press alone dispatches nothing");
      eq(await attr(page, "data-front"), "view", "ring press leaves the ring unchanged");
      ok((await page.locator(".eightfold-caption").innerText()).includes("拖到這個圓環"), "ring hint caption");
      await dragCard(page, "speech");
      ok((await page.locator(".eightfold-caption").innerText()).includes("正語"), "caption: dragged speech card");
      eq(await page.locator('[data-cardreadings="speech"]').getAttribute("data-active"), "1", "fix06: dragging speech highlights speech's readings block");
      eq(await page.locator('[data-cardreadings="view"]').getAttribute("data-active"), "", "fix06: highlight moved off view to the active speech card");
      await press(page, mode, "place", "concentration");
      ok((await page.locator(".eightfold-caption").innerText()).includes("正定"), "caption: concentration card on the same ring");
      await press(page, mode, "retry");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnRing(page, "concentration"), "", "retry took the front (concentration) card back");
      eq(await page.locator('[data-row="concentration"]').count(), 1, "concentration still in readout after retry");
      ok((await page.locator(".eightfold-caption").innerText()).includes("收回桌邊了"), "retry caption");
      eq(await page.locator('[data-cardreadings="concentration"]').getAttribute("data-active"), "", "fix06: no readings block highlighted after retry takes the active card back");
      for (const card of ["concentration", "intention", "action", "livelihood", "effort", "mindfulness"]) await press(page, mode, "place", card);
      eq(await attr(page, "data-all-tried"), "1");
      eq(await attr(page, "data-placed-count"), "8");
      ok(await page.locator(".eightfold-closing").isVisible(), "closing visible after all tried");
      ok(await page.evaluate(() => { const ae = document.activeElement; return ae && ae !== document.body && ae.dataset.closingTitle !== "1"; }), "fix06: focus stays on the activated control (or the 看收束 fallback), never body and not jumped to the closing heading");
      await press(page, mode, "see-closing");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "fix06: activating 看收束 moves focus to the closing heading");
      await noOverflow(page, "closing");
    });

    if (width < 1000) {
      await R.T("a card and the ring are in the viewport together at narrow width", async () => {
        await page.locator(selAct("place", "intention")).evaluate((n) => n.scrollIntoView({ block: "center" }));
        const v = await page.evaluate(() => {
          const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
          const inside = (r) => r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
          const hit = (sel) => { const n = document.querySelector(sel); const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t === n || n.contains(t); };
          const card = box('[data-act="place"][data-card="intention"]');
          const ring = box('[data-act="ring"]');
          const barTop = document.getElementById("source-bar").getBoundingClientRect().top;
          return { card, ring, barTop, cardIn: inside(card), ringIn: inside(ring), ringHit: hit('[data-act="ring"]') };
        });
        ok(v.cardIn && v.ringIn, "card and ring in viewport: " + JSON.stringify(v));
        ok(v.ring.bottom <= v.barTop + 0.5, "ring clears the fixed source bar");
        ok(v.ringHit, "ring centre is a reachable hit target (its own bounding box)");
        ok(v.card.bottom <= v.ring.top || v.card.top >= v.ring.bottom, "card is not underneath the ring");
      });
    }

    await R.T("readout lists every tried card on the one ring", async () => {
      const t = await page.locator("[data-readout]").innerText();
      for (const card of scene.cards) ok(t.includes(card.label), card.id + " in readout");
      eq(await page.locator("[data-row]").count(), 8, "eight rows");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".eightfold-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".eightfold-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      const all = [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
      eq(quotes.length, all.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = all.find((s) => (s.witness || "claim") === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C11-002-R9-03"), "claim id in cite: " + q.cite);
        ok(q.who === "claim" || q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no reward wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry and same-card place are no-ops with messages; reset keeps history", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "place", "view");
      eq((await history(page)).length, before, "no history entry for an already-on-ring card");
      ok((await page.locator(".eightfold-caption").innerText()).includes("已經在圓環上了"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "", "retry took the last card (mindfulness) back");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry with nothing in front");
      ok((await page.locator(".eightfold-caption").innerText()).includes("沒有剛放上的那張"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-tried-count"), "0", "reset clears tried counts");
      eq(await attr(page, "data-all-tried"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".eightfold-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      ok((await page.locator(".eightfold-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/eightfold-390-start.png`, fullPage: true });
        await press(page, "click", "place", "view");
        await page.locator(".eightfold-panel").screenshot({ path: `${SHOTS}/eightfold-390-placed.png` });
        await placeAll(page, "click");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/eightfold-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/eightfold-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/eightfold-390-placed.png`).size > 5000, "placed shot");
        ok(fs.statSync(`${SHOTS}/eightfold-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space places cards, ring hint, retry and reset work; focus ring is visible", async () => {
      await pressSel(page, "kbd", selAct("place", "view"), "Enter");
      eq(await attr(page, "data-front"), "view");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressSel(page, "kbd", selAct("ring"), "Space");
      eq(await attr(page, "data-front"), "view", "ring press by keyboard leaves the ring unchanged");
      ok((await page.locator(".eightfold-caption").innerText()).includes("拖到這個圓環"), "ring hint by keyboard");
      await pressSel(page, "kbd", selAct("retry"), "Space");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnRing(page, "view"), "");
      await pressSel(page, "kbd", selAct("place", "view"), "Space");
      eq(await unitOnRing(page, "view"), "1");
      for (const card of ["intention", "speech", "action", "livelihood", "effort", "mindfulness", "concentration"]) {
        await pressSel(page, "kbd", selAct("place", card), "Enter");
      }
      eq(await attr(page, "data-all-tried"), "1");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.act === "place" && document.activeElement.dataset.card === "concentration"), "fix06: focus stays on the last activated card after completion, never body");
      await pressSel(page, "kbd", selAct("see-closing"), "Enter");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "fix06: activating 看收束 by keyboard moves focus to the closing heading");
      await pressSel(page, "kbd", selAct("again"), "Enter");
      eq(await attr(page, "data-tried-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "place" && document.activeElement.dataset.card === "view"), "focus returns to the first card after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "place", "view");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await unitOnRing(page, "view"), "1", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("fix06-drag-then-keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("fix06: drag a card away, then press Enter on another card — the second activation registers (no stale swallow)", async () => {
      const cardLoc = page.locator(selAct("place", "intention"));
      await cardLoc.scrollIntoViewIfNeeded();
      const c = await cardLoc.boundingBox();
      ok(c, "intention card has a bounding box");
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 70, c.y + c.height / 2 + 35, { steps: 8 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted the intention card");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnRing(page, "intention"), "", "release away from the ring placed nothing");
      await pressSel(page, "kbd", selAct("place", "speech"), "Enter");
      eq(await unitOnRing(page, "speech"), "1", "Enter on speech after a completed drag registers");
      eq(await page.locator('[data-cardreadings="speech"]').getAttribute("data-active"), "1", "speech readings highlighted after keyboard placement");
    });
    await R.T("fix06: a cancelled press does not swallow the next keyboard activation", async () => {
      await page.evaluate(() => {
        const b = document.querySelector('[data-act="place"][data-card="action"]');
        const r = b.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 77, clientX: cx, clientY: cy, button: 0 }));
        window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 77, clientX: cx + 70, clientY: cy + 35 }));
        b.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true, pointerId: 77, clientX: cx + 70, clientY: cy + 35 }));
      });
      await pressSel(page, "kbd", selAct("place", "action"), "Enter");
      eq(await unitOnRing(page, "action"), "1", "Enter after a cancelled press registers");
      eq(await page.locator('[data-cardreadings="action"]').getAttribute("data-active"), "1", "action readings highlighted after keyboard placement");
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
        for (const n of document.querySelectorAll(".eightfold *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".eightfold-card")).transitionDuration, calm: document.querySelector(".eightfold").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .eightfold, html.comfort body .eightfold *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .eightfold button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .eightfold button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 11, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "place", "view");
        await page.screenshot({ path: `${SHOTS}/eightfold-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "eightfold-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".eightfold").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".eightfold").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "eightfold-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still place instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".eightfold-card")).transitionDuration, calm: document.querySelector(".eightfold").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("place", "view")).tap();
      eq(await unitOnRing(page, "view"), "1", "tap placed at once under reduced motion");
      await dragCard(page, "speech");
      eq(await unitOnRing(page, "speech"), "1", "drag placed at once under reduced motion");
    });
    await R.T("D-4: no paper-cut layer carries a parallax transform under reduced motion", async () => {
      const layers = await page.evaluate(() => [...document.querySelectorAll(".eightfold-stage [data-layer]")].map((n) => ({ layer: n.dataset.layer, transform: n.getAttribute("transform") })));
      ok(layers.length >= 5, "parallax layers present: " + JSON.stringify(layers));
      for (const l of layers) eq(l.transform, null, `layer ${l.layer} must not move under reduced motion`);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/eightfold-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the card and dropping away places nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "eightfold-sway");
      const cardLoc = page.locator(selAct("place", "speech"));
      await cardLoc.scrollIntoViewIfNeeded();
      const c = await cardLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await cardLoc.evaluate((n) => n.classList.contains("is-dragging")), "card lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnRing(page, "speech"), "", "release away from the ring placed nothing");
      ok((await page.locator(".eightfold-caption").innerText()).includes("還在桌邊"), "dropped-away caption");
    });
    await R.T("D-4: paper-cut backdrop layers shift with the pointer (parallax on)", async () => {
      const stageLoc = page.locator(".eightfold-stage");
      await stageLoc.scrollIntoViewIfNeeded();
      const box = await stageLoc.boundingBox();
      ok(box, "stage has a bounding box");
      await page.mouse.move(box.x + box.width * 0.08, box.y + box.height * 0.12);
      const t = await page.locator('.eightfold-stage svg.eightfold-bg [data-layer="shelter"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "shelter layer shifted: " + t);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "place", "view");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("正見") && x.includes("放到圓環上了")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new card, with a caption for it", async () => {
      await press(o.page, "click", "place", "view");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); eq(log[0].card, "view"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".eightfold-caption").innerText()).includes("放下聲"), "sound caption");
      await press(o.page, "click", "place", "view");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "place", "speech");
      eq(await unitOnRing(s.page, "speech"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".eightfold").count(), 0, ".eightfold removed");
      eq(await page.locator('section[data-stage="eightfold"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "place", "view");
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
      await press(page, "click", "place", "view");
      eq(await unitOnRing(page, "view"), "1", "state survives in the store and the new view shows it");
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
      const svgText = document.querySelectorAll(".eightfold-stage svg text").length;
      if (svgText) bad.push(`${svgText} svg text element(s) present (their fills would need measuring)`);
      for (const n of document.querySelectorAll(".eightfold *")) {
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
      return bad;
    });
    const mode = width < 1000 ? "tap" : "click";
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, mode, "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, mode, "place", "view");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} one-placed contrast: ${JSON.stringify(bad)}`);
        await placeAll(page, mode);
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
