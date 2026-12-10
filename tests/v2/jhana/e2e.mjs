// Browser tests for the jhana scene, using a contract-only harness (tests/v2/jhana/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/jhana/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/jhana.scene.mjs";
import { CARD_IDS } from "../../../runtime/stages/jhana.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-003-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/jhana/harness/index.html${q}`;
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

const root = (page) => page.locator(".jhana");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, card) => card ? `.jhana [data-act="${name}"][data-card="${card}"]` : `.jhana [data-act="${name}"]`;
const selShelf = (shelf) => `.jhana [data-act="shelf"][data-shelf="${shelf}"]`;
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
const pressShelf = (page, mode, shelf, key) => pressSel(page, mode, selShelf(shelf), key);
const unitOnShelf = (page, card) => page.locator(`[data-cardunit="${card}"]`).getAttribute("data-onshelf");
// scrollIntoViewIfNeeded scrolls the MINIMUM amount: on WebKit that puts the drop target's
// bottom flush with the viewport bottom (its minimal scroll does not honour
// scroll-margin-bottom the way Chromium's does), so a 96px-tall shelf's centre lands at
// y~796, under the fixed source bar (top 783). A real user simply scrolls a little further
// until the card and the shelf are visible above the bar; this does that same extra scroll
// in ONE computed step. (The previous version looped between "shelf bottom 12px above the
// bar" and "card centre back below the top edge": for the topmost card, formula-first, the
// shelf-bottom-to-card-centre span is ~771px, wider than the 771px that combination leaves,
// so it oscillated and stopped (iteration cap) with the card centre at y=-0.3. The tiers
// below relax only this helper's own preferences -- shelf-bottom clearance first, then the
// card-top requirement -- never the guard in dragCard, which still refuses any centre
// outside the viewport or at/under barTop and any centre not hit-testable.
async function scrollEndpointsAboveBar(page, cardSel, targetSel) {
  await page.evaluate(([cSel, tSel]) => {
    const bar = document.getElementById("source-bar");
    const card = document.querySelector(cSel);
    const target = document.querySelector(tSel);
    if (!card || !target) return;
    const cur = window.scrollY;
    const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    const cRect = card.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    // Document coordinates (scroll-invariant): final rect = doc coordinate - new scrollY.
    const cTop = cRect.top + cur;
    const cCentre = cTop + cRect.height / 2;
    const tBottom = tRect.bottom + cur;
    const tCentre = tRect.top + cur + tRect.height / 2;
    const EPS = 1; // fallback tiers keep centres >=1px inside the hard edges
    // Feasible scrollY interval for one preference tier: lo = scroll at least this far,
    // hi = scroll at most this far. Every tier keeps both centres inside the viewport and
    // strictly above barTop (the guard's hard criteria, with EPS to spare).
    const interval = (bottomLimit, centreTopMin, needCardTop) => {
      let lo = Math.max(cCentre - (barTop - EPS), tCentre - (barTop - EPS));
      if (bottomLimit !== null) lo = Math.max(lo, tBottom - bottomLimit);
      let hi = Math.min(cCentre - centreTopMin, tCentre);
      if (needCardTop) hi = Math.min(hi, cTop);
      return [lo, hi];
    };
    const tiers = [
      interval(barTop - 12, 12, true), // shelf bottom clears the bar by 12px, card fully on screen
      interval(barTop, EPS, true), // shelf bottom at the bar top, card fully on screen
      interval(barTop, 8, false), // shelf bottom at the bar top, card centre >=8px from the top
      interval(barTop, EPS, false), // shelf bottom at the bar top, card centre >=1px from the top
      interval(null, EPS, false), // centres only: shelf bottom may pass under the bar, its centre cannot
    ];
    let desired = null;
    for (let i = 0; i < tiers.length; i++) {
      const [lo, hi] = tiers[i];
      if (lo > hi) continue;
      // Tier 1: smallest move that satisfies it (keeps positions engines already got right).
      // Fallback tiers: midpoint, balancing the margins to both hard edges.
      desired = i === 0 ? Math.min(Math.max(cur, lo), hi) : (lo + hi) / 2;
      break;
    }
    if (desired === null) return; // no scroll position satisfies even the centres; the guard reports it
    desired = Math.max(0, desired);
    if (desired !== cur) window.scrollTo(0, desired);
  }, [cardSel, targetSel]);
}
async function dragCard(page, card, shelf) {
  const cardLoc = page.locator(selAct("set-on", card));
  const shelfLoc = page.locator(selShelf(shelf));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}:${h.shelf || ""}`));
  await cardLoc.scrollIntoViewIfNeeded();
  await shelfLoc.scrollIntoViewIfNeeded();
  await scrollEndpointsAboveBar(page, `[data-act="set-on"][data-card="${card}"]`, `[data-act="shelf"][data-shelf="${shelf}"]`);
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([cardSel, shelfSel]) => {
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
      return { card: centre(cardSel), shelf: centre(shelfSel) };
    },
    [`[data-act="set-on"][data-card="${card}"]`, `[data-act="shelf"][data-shelf="${shelf}"]`],
  );
  for (const [name, p] of [["card", pts.card], ["shelf", pts.shelf]]) {
    ok(p, `dragCard(${card}->${shelf}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragCard(${card}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h})`,
    );
    ok(p.y < p.barTop, `dragCard(${card}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragCard(${card}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await cardLoc.boundingBox();
  const t = await shelfLoc.boundingBox();
  ok(c && t, `dragCard(${card}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragCard(${card}): drag did not lift the card (data-dragging)`);
  eq(await attr(page, "data-drag-over"), shelf, `dragCard(${card}->${shelf}): the visible shelf button itself is not the drop target`);
  ok(await shelfLoc.evaluate((n) => n.classList.contains("is-over")), `dragCard(${card}): shelf button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y, s]) => { const b = document.querySelector(`[data-act="shelf"][data-shelf="${s}"]`); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2, shelf]), `dragCard(${card}): drop point is inside the shelf bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}:${h.shelf || ""}`));
  return { before, after };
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".jhana").innerText);
async function placeAll(page, mode) {
  for (const card of CARD_IDS) await press(page, mode, "set-on", card);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="jhana"] .jhana').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".jhana button").count() >= 12, true, "buttons");
      for (const card of scene.cards) {
        const src = await page.locator(`[data-cardsrc="${card.id}"]`).innerText();
        ok(src.includes(card.snippet), `card ${card.id} snippet shown`);
        ok(src.includes("（登錄摘要，非經文逐字）"), `card ${card.id} summary mark`);
        ok(src.includes("C11-003-R9-02") && src.includes(card.field), `card ${card.id} source id and field`);
      }
      eq(await page.locator('.jhana [data-act="shelf"][data-shelf="formula"]').count(), 1, "formula shelf button");
      eq(await page.locator('.jhana [data-act="shelf"][data-shelf="simile"]').count(), 1, "simile shelf button");
      {
        const order = await page.evaluate(() => {
          const nodes = [...document.querySelectorAll(".jhana-srcs [data-srcshead], .jhana-srcs [data-cardsrc]")];
          return nodes.map((n) => n.dataset.srcshead ? `head:${n.dataset.srcshead}:${n.textContent.trim()}` : `src:${n.dataset.cardsrc}`);
        });
        eq(order.filter((x) => x.startsWith("head:")).length, 2, "two layer headings in .jhana-srcs: " + JSON.stringify(order));
        ok(order.includes("head:formula:公式層") && order.includes("head:simile:譬喻層"), "headings are 公式層 / 譬喻層: " + JSON.stringify(order));
        const fi = order.indexOf("head:formula:公式層"), si = order.indexOf("head:simile:譬喻層");
        for (const card of scene.cards.filter((c) => c.shelf === "formula")) {
          const at = order.indexOf(`src:${card.id}`);
          ok(at > fi && at < si, `formula card ${card.id} grouped under 公式層`);
        }
        for (const card of scene.cards.filter((c) => c.shelf === "simile")) {
          const at = order.indexOf(`src:${card.id}`);
          ok(at > si, `simile card ${card.id} grouped under 譬喻層`);
        }
        eq(await page.locator(".jhana-srcs [data-srcsgroup]").count(), 2, "two separate source groups");
      }
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".jhana [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".jhana [onclick],.jhana [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 12, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: formula card, shelf hint, drag simile to its shelf, wrong-shelf drag refused, retry, then all tried`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "set-on", "formula-first");
      eq(await attr(page, "data-front"), "formula-first");
      eq(await unitOnShelf(page, "formula-first"), "1");
      eq(await page.locator(selAct("set-on", "formula-first")).getAttribute("aria-pressed"), "true");
      eq(await attr(page, "data-formula-count"), "1");
      eq(await attr(page, "data-simile-count"), "0");
      ok((await page.locator(".jhana-caption").innerText()).includes("初禪"), "caption: first formula card");
      eq(await page.locator('[data-row="formula-first"]').count(), 1, "formula-first readout row");
      ok(await page.locator(".jhana-closing").isHidden(), "closing hidden after one placed");
      const histBeforeShelf = (await history(page)).length;
      await pressShelf(page, mode, "formula");
      eq((await history(page)).length, histBeforeShelf, "shelf press alone dispatches nothing");
      eq(await attr(page, "data-front"), "formula-first", "shelf press leaves the shelves unchanged");
      ok((await page.locator(".jhana-caption").innerText()).includes("公式架"), "shelf hint caption");
      const dragOk = await dragCard(page, "simile-cloth", "simile");
      ok(dragOk.after.length > dragOk.before.length, "correct-shelf drag changed state");
      eq(await unitOnShelf(page, "simile-cloth"), "1", "dragged simile card on the simile shelf");
      eq(await attr(page, "data-simile-count"), "1");
      ok((await page.locator(".jhana-caption").innerText()).includes("衣物覆蓋全身"), "caption: dragged simile card");
      const dragWrong = await dragCard(page, "simile-lotus", "formula");
      eq(dragWrong.after.length, dragWrong.before.length, "wrong-shelf drag dispatched no state change");
      eq(await unitOnShelf(page, "simile-lotus"), "", "simile card refused by the formula shelf");
      eq(await attr(page, "data-formula-count"), "1", "formula shelf unchanged by the wrong drag");
      ok((await page.locator(".jhana-caption").innerText()).includes("不能放到公式架"), "wrong-shelf caption");
      await press(page, mode, "set-on", "formula-fourth");
      eq(await unitOnShelf(page, "formula-fourth"), "1", "button alternative places the formula card on its own shelf");
      await press(page, mode, "retry");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnShelf(page, "formula-fourth"), "", "retry took the front card back to the table");
      eq(await page.locator('[data-row="formula-fourth"]').count(), 1, "formula-fourth still in readout after retry");
      ok((await page.locator(".jhana-caption").innerText()).includes("收回桌面了"), "retry caption");
      for (const card of ["formula-fourth", "formula-second", "formula-third", "simile-bath", "simile-spring", "simile-lotus"]) await press(page, mode, "set-on", card);
      eq(await attr(page, "data-all-tried"), "1");
      eq(await attr(page, "data-placed-count"), "8");
      eq(await attr(page, "data-formula-count"), "4");
      eq(await attr(page, "data-simile-count"), "4");
      ok(await page.locator(".jhana-closing").isVisible(), "closing visible after all tried");
      {
        const ae = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, card: a && a.dataset.card, act: a && a.dataset.act, closingTitle: a && a.dataset.closingTitle }; });
        ok(ae.tag !== "BODY", "focus did not fall to body on completion: " + JSON.stringify(ae));
        ok(ae.closingTitle !== "1", "focus did not jump to the closing heading on completion");
        ok(ae.card === "simile-lotus" || ae.act === "to-closing", "focus stayed on the activated card or the 看收束 control: " + JSON.stringify(ae));
        const ann = await page.evaluate(() => window.__h.announced);
        ok(ann.length > 0 && ann[ann.length - 1].includes("擺過一遍了"), "completion announced through the live region: " + JSON.stringify(ann[ann.length - 1]));
      }
      await press(page, mode, "to-closing");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "看收束 control moves focus to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout lists every tried card on its own shelf layer", async () => {
      const t = await page.locator("[data-readout]").innerText();
      for (const card of scene.cards) ok(t.includes(card.label), card.id + " in readout");
      eq(await page.locator("[data-row]").count(), 8, "eight rows");
      ok(t.includes("公式架") && t.includes("譬喻架"), "both shelf layers named in readout");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".jhana-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".jhana-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = scene.quotes.find((s) => s.witness === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C11-003-R9-02"), "claim id in cite: " + q.cite);
        ok(q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no points, money or reward wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(scene.closing.limits, "").replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("same-card placement and empty retry are no-ops with messages; reset keeps history", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "set-on", "formula-first");
      eq((await history(page)).length, before, "no history entry for an already-placed card");
      ok((await page.locator(".jhana-caption").innerText()).includes("已經在架上了"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "", "retry took the last card (simile-lotus) back");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry with nothing in front");
      ok((await page.locator(".jhana-caption").innerText()).includes("沒有剛放上的那張"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-tried-count"), "0", "reset clears tried counts");
      eq(await attr(page, "data-all-tried"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".jhana-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      ok((await page.locator(".jhana-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/jhana-390-start.png`, fullPage: true });
        await press(page, "click", "set-on", "formula-first");
        await page.locator(".jhana-panel").screenshot({ path: `${SHOTS}/jhana-390-placed.png` });
        await placeAll(page, "click");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/jhana-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/jhana-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/jhana-390-placed.png`).size > 5000, "placed shot");
        ok(fs.statSync(`${SHOTS}/jhana-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space places cards on both shelves, shelf hint and retry work; focus ring is visible", async () => {
      await pressSel(page, "kbd", selAct("set-on", "formula-first"), "Enter");
      eq(await attr(page, "data-front"), "formula-first");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressShelf(page, "kbd", "simile", "Space");
      eq(await attr(page, "data-front"), "formula-first", "shelf press by keyboard leaves the shelves unchanged");
      ok((await page.locator(".jhana-caption").innerText()).includes("譬喻架"), "shelf hint by keyboard");
      await pressSel(page, "kbd", selAct("retry"), "Space");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnShelf(page, "formula-first"), "");
      await pressSel(page, "kbd", selAct("set-on", "formula-first"), "Space");
      eq(await unitOnShelf(page, "formula-first"), "1");
      for (const card of ["formula-second", "formula-third", "formula-fourth", "simile-bath", "simile-spring", "simile-lotus", "simile-cloth"]) {
        await pressSel(page, "kbd", selAct("set-on", card), "Enter");
      }
      eq(await attr(page, "data-all-tried"), "1");
      {
        const ae = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, card: a && a.dataset.card, act: a && a.dataset.act, closingTitle: a && a.dataset.closingTitle }; });
        ok(ae.tag !== "BODY", "focus did not fall to body on keyboard completion: " + JSON.stringify(ae));
        ok(ae.closingTitle !== "1", "focus did not jump to the closing heading on keyboard completion");
        ok(ae.card === "simile-cloth" || ae.act === "to-closing", "focus stayed on the activated card or the 看收束 control: " + JSON.stringify(ae));
      }
      await pressSel(page, "kbd", selAct("again"), "Enter");
      eq(await attr(page, "data-tried-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "set-on" && document.activeElement.dataset.card === "formula-first"), "focus returns to the first card after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "set-on", "formula-first");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await unitOnShelf(page, "formula-first"), "1", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag-then-keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("a completed drag does not swallow a following Enter on another card", async () => {
      await dragCard(page, "formula-first", "formula");
      eq(await unitOnShelf(page, "formula-first"), "1", "drag placed the first card");
      await pressSel(page, "kbd", selAct("set-on", "formula-second"), "Enter");
      eq(await attr(page, "data-front"), "formula-second", "Enter on another card registers after the completed drag");
      eq(await unitOnShelf(page, "formula-second"), "1", "second card placed by keyboard");
    });
    await R.T("a cancelled press does not swallow a following Space on another card", async () => {
      await page.evaluate(() => {
        const btn = document.querySelector('[data-act="set-on"][data-card="simile-bath"]');
        btn.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 77, clientX: 10, clientY: 10, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointermove", { pointerId: 77, clientX: 60, clientY: 60, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 77, clientX: 60, clientY: 60, bubbles: true }));
      });
      await pressSel(page, "kbd", selAct("set-on", "simile-spring"), "Space");
      eq(await unitOnShelf(page, "simile-spring"), "1", "Space on another card registers after the cancelled press");
      eq(await unitOnShelf(page, "simile-bath"), "", "cancelled press placed nothing");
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
        for (const n of document.querySelectorAll(".jhana *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".jhana-card")).transitionDuration, calm: document.querySelector(".jhana").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .jhana, html.comfort body .jhana *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .jhana button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .jhana button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 12, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "set-on", "formula-first");
        await page.screenshot({ path: `${SHOTS}/jhana-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "jhana-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".jhana").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".jhana").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "jhana-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still place instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".jhana-card")).transitionDuration, calm: document.querySelector(".jhana").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("set-on", "formula-first")).tap();
      eq(await unitOnShelf(page, "formula-first"), "1", "tap placed at once under reduced motion");
      await dragCard(page, "simile-cloth", "simile");
      eq(await unitOnShelf(page, "simile-cloth"), "1", "drag placed at once under reduced motion");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/jhana-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the card and dropping away placed nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "jhana-sway");
      const cardLoc = page.locator(selAct("set-on", "formula-second"));
      await cardLoc.scrollIntoViewIfNeeded();
      const c = await cardLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await cardLoc.evaluate((n) => n.classList.contains("is-dragging")), "card lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnShelf(page, "formula-second"), "", "release away from both shelves placed nothing");
      ok((await page.locator(".jhana-caption").innerText()).includes("還在桌面"), "dropped-away caption");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "set-on", "formula-first");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("初禪") && x.includes("放上架了")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet set-on sound per new card, with a caption for it", async () => {
      await press(o.page, "click", "set-on", "formula-first");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "set-on"); eq(log[0].shelf, "formula"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".jhana-caption").innerText()).includes("放下聲"), "sound caption");
      await press(o.page, "click", "set-on", "formula-first");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "set-on", "simile-spring");
      eq(await unitOnShelf(s.page, "simile-spring"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".jhana").count(), 0, ".jhana removed");
      eq(await page.locator('section[data-stage="jhana"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "set-on", "formula-first");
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
      await press(page, "click", "set-on", "formula-first");
      eq(await unitOnShelf(page, "formula-first"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
