// Browser tests for the dhamma-gift scene, using a contract-only harness (tests/v2/dhamma-gift/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/dhamma-gift/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/dhamma-gift.scene.mjs";
import { CARD_IDS, POINT_IDS } from "../../../runtime/stages/dhamma-gift.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-022-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/dhamma-gift/harness/index.html${q}`;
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

const root = (page) => page.locator(".dhamma-gift");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, card) => card ? `.dhamma-gift [data-act="${name}"][data-card="${card}"]` : `.dhamma-gift [data-act="${name}"]`;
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
const unitOnBoard = (page, card) => page.locator(`[data-cardunit="${card}"]`).getAttribute("data-onboard");
const cellText = (page, card) => page.locator(`[data-cell="${card}"]`).innerText();
// scrollIntoViewIfNeeded scrolls the MINIMUM amount: on WebKit that puts the drop target's
// bottom flush with the viewport bottom (its minimal scroll does not honour
// scroll-margin-bottom the way Chromium's does), so a 96px-tall board's centre lands at
// y~796, under the fixed source bar (top 783). A real user simply scrolls a little further
// until the card and the board are visible above the bar; this does that same extra scroll
// in ONE computed step. (A loop between "board bottom 12px above the bar" and "card centre
// back below the top edge" can oscillate when the card-to-board-bottom span exceeds the
// width that combination leaves -- the defect that left jhana's formula-first card centre
// at y=-0.3 in the earlier looped helper. The tiers below relax only this helper's own
// preferences -- board-bottom clearance first, then the card-top requirement -- never the
// guard in dragCard, which still refuses any centre outside the viewport or at/under
// barTop and any centre not hit-testable, nor the w320 co-visibility assertions, whose
// feasible positions are the first tiers here.)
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
      interval(barTop - 12, 12, true), // board bottom clears the bar by 12px, card fully on screen
      interval(barTop, EPS, true), // board bottom at the bar top, card fully on screen
      interval(barTop, 8, false), // board bottom at the bar top, card centre >=8px from the top
      interval(barTop, EPS, false), // board bottom at the bar top, card centre >=1px from the top
      interval(null, EPS, false), // centres only: board bottom may pass under the bar, its centre cannot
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
// Wait for a settled layout before measuring or hit-testing: document fonts finished
// loading, no card is mid-glide, and the measured boxes + scroll position are identical
// across two consecutive animation frames (bounded timeout). A completed drag's card
// glides back to its slot (transition:transform .35s) still covering the board centre it
// was dropped on, and on WebKit the scroll-into-view / a font swap can still be moving
// boxes when they are sampled between two evaluates -- both leave the settled layout
// correct yet make a centre hit test report the gliding card (or a stale box) instead of
// the board. This only waits for the settled state a user pauses in; every assertion and
// guard below still applies unchanged to that settled layout.
async function waitLayoutSettled(page, sels) {
  await page.waitForFunction((list) => {
    if (document.fonts && document.fonts.status !== "loaded") { window.__dgSettledPrev = null; return false; }
    const identity = (n) => {
      const t = getComputedStyle(n).transform;
      if (t === "none") return true;
      const m = /^matrix\(([^)]+)\)$/.exec(t);
      if (!m) return false;
      const v = m[1].split(",").map(Number);
      return v[0] === 1 && v[1] === 0 && v[2] === 0 && v[3] === 1 && Math.abs(v[4]) < 0.5 && Math.abs(v[5]) < 0.5;
    };
    if (![...document.querySelectorAll(".dhamma-gift-card")].every(identity)) { window.__dgSettledPrev = null; return false; }
    const snap = (sel) => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].join(",") : "missing"; };
    const cur = [...list.map(snap), window.scrollX, window.scrollY].join("|");
    const same = window.__dgSettledPrev === cur;
    window.__dgSettledPrev = cur;
    return same;
  }, sels, { timeout: 5000, polling: "raf" });
}
async function dragCard(page, card) {
  await waitLayoutSettled(page, [`[data-act="place"][data-card="${card}"]`, `[data-act="board"]`]);
  const cardLoc = page.locator(selAct("place", card));
  const boardLoc = page.locator(selAct("board"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}`));
  await cardLoc.scrollIntoViewIfNeeded();
  await boardLoc.scrollIntoViewIfNeeded();
  await scrollEndpointsAboveBar(page, `[data-act="place"][data-card="${card}"]`, `[data-act="board"]`);
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([cardSel, boardSel]) => {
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
      return { card: centre(cardSel), board: centre(boardSel) };
    },
    [`[data-act="place"][data-card="${card}"]`, `[data-act="board"]`],
  );
  for (const [name, p] of [["card", pts.card], ["board", pts.board]]) {
    ok(p, `dragCard(${card}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragCard(${card}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `card rect ${JSON.stringify(pts.card)} board rect ${JSON.stringify(pts.board)}`,
    );
    ok(p.y < p.barTop, `dragCard(${card}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragCard(${card}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await cardLoc.boundingBox();
  const t = await boardLoc.boundingBox();
  ok(c && t, `dragCard(${card}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragCard(${card}): drag did not lift the card (data-dragging)`);
  ok(await boardLoc.evaluate((n) => n.classList.contains("is-over")), `dragCard(${card}): board button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-act="board"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2]), `dragCard(${card}): drop point is inside the board bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}`));
  ok(after.length > before.length, `dragCard(${card}): drag did not change state (history ${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(await unitOnBoard(page, card), "1", `dragCard(${card}): card not on the board after drag`);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".dhamma-gift").innerText);
async function placeAll(page, mode) {
  for (const card of CARD_IDS) await press(page, mode, "place", card);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="dhamma-gift"] .dhamma-gift').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".dhamma-gift button").count() >= 14, true, "buttons");
      for (const card of scene.cards) {
        const cell = await cellText(page, card.id);
        ok(cell.includes("還沒放這張卡"), `cell ${card.id} starts empty`);
      }
      for (const p of scene.points) {
        const row = await page.locator(`[data-row-point="${p.key}"]`).innerText();
        ok(row.includes(p.title), `row ${p.key} title shown`);
        ok(row.includes("C00-022-R9-01") && row.includes("meritComparison"), `row ${p.key} captioned with claim id and field`);
      }
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers present, aria-hidden, blank chips in pool, no svg text, no overflow", async () => {
      const bg = page.locator(".dhamma-gift-stage svg.dhamma-gift-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      eq(await page.locator(".dhamma-gift-stage svg.dhamma-gift-art").count(), 1, "stage art svg present");
      eq(await page.locator(".dhamma-gift-stage [data-part='board']").count(), 1, "wooden board part present");
      eq(await page.locator(".dhamma-gift-stage [data-part='tray']").count(), 1, "clay tray part present");
      const info = await page.evaluate(() => {
        const stage = document.querySelector(".dhamma-gift-stage");
        const layers = [...document.querySelectorAll(".dhamma-gift-stage [data-layer]")];
        const chips = [...document.querySelectorAll(".dhamma-gift-stage [data-chip]")];
        return {
          stageW: stage.getBoundingClientRect().width,
          layerNames: layers.map((n) => n.dataset.layer),
          layersHidden: layers.every((n) => n.getAttribute("aria-hidden") === "true"),
          layersInteractive: layers.some((n) => n.querySelector("button,a,[tabindex]")),
          chipCount: chips.length,
          chipT: chips.map((n) => n.getAttribute("data-t")),
          paperPieces: document.querySelectorAll(".dhamma-gift-stage .paper-piece").length,
          filters: document.querySelectorAll(".dhamma-gift-stage filter").length,
          patterns: document.querySelectorAll(".dhamma-gift-stage pattern").length,
          svgText: document.querySelectorAll(".dhamma-gift-stage svg text").length,
          banned: /(halo|lotus|throne|temple|buddha)/i.test(stage.innerHTML),
        };
      });
      ok(info.stageW > 100, "stage has non-zero width");
      ok(info.layerNames.length >= 5, "backdrop+art layers present: " + info.layerNames.join(","));
      ok(info.layersHidden, "every data-layer carries aria-hidden=true");
      eq(info.layersInteractive, false, "layers contain no interactive elements");
      eq(info.chipCount, 10, "ten blank chips");
      ok(info.chipT.every((t) => t === "translate(0.0px,0px)"), "chips start in the pool: " + info.chipT.join(" ; "));
      ok(info.paperPieces >= 12, "cut-paper pieces present: " + info.paperPieces);
      ok(info.filters >= 2 && info.patterns >= 2, "paper grain filters/patterns present");
      eq(info.svgText, 0, "no svg text elements (so no svg text fills to contrast)");
      eq(info.banned, false, "no forbidden motifs in stage art");
      await noOverflow(page, "d4-layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".dhamma-gift [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".dhamma-gift [onclick],.dhamma-gift [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 13, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: place one line, board hint, drag the matching line, retry, then all placed`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "place", "dhp-giving");
      eq(await attr(page, "data-front"), "dhp-giving");
      eq(await unitOnBoard(page, "dhp-giving"), "1");
      eq(await page.locator(selAct("place", "dhp-giving")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("法施"), "caption: giving line");
      ok((await cellText(page, "dhp-giving")).includes("教法的布施勝過一切布施。"), "dhp giving cell shows its registry body");
      ok((await cellText(page, "dhp-giving")).includes("（登錄摘要，非經文逐字）"), "cell carries the summary mark");
      ok((await cellText(page, "dhp-giving")).includes("E00-DHAMMA-DHP354") && (await cellText(page, "dhp-giving")).includes("meritReading"), "cell captioned with evidence id and field");
      ok((await cellText(page, "uv-giving")).includes("還沒放這張卡"), "the other tradition's cell is still empty: lines are not merged");
      ok(await page.locator(".dhamma-gift-closing").isHidden(), "closing hidden after one placed");
      const histBeforeBoard = (await history(page)).length;
      await press(page, mode, "board");
      eq((await history(page)).length, histBeforeBoard, "board press alone dispatches nothing");
      eq(await attr(page, "data-front"), "dhp-giving", "board press leaves the board unchanged");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("拖到這塊對照表"), "board hint caption");
      await dragCard(page, "uv-craving");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("渴愛止息"), "caption: dragged craving line");
      ok((await cellText(page, "uv-craving")).includes("渴愛止息與一切樂相比"), "uv craving cell shows its own registry body");
      await press(page, mode, "place", "dhp-craving");
      await press(page, mode, "retry");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnBoard(page, "dhp-craving"), "", "retry took the front card back");
      ok((await cellText(page, "dhp-craving")).includes("還沒放這張卡"), "retried cell is empty again");
      eq(await attr(page, "data-tried-count"), "3", "tried history kept after retry");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("收回卡池了"), "retry caption");
      for (const card of ["dhp-craving", "uv-giving", "dhp-taste", "uv-taste", "dhp-delight", "uv-delight", "dhp-patience", "uv-patience"]) await press(page, mode, "place", card);
      eq(await attr(page, "data-all-placed"), "1");
      eq(await attr(page, "data-placed-count"), "10");
      ok(await page.locator(".dhamma-gift-closing").isVisible(), "closing visible after all placed");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    if (width < 1000) {
      await R.T("a card and the board are in the viewport together at narrow width", async () => {
        // Settle first (fonts, any drag glide-back, in-progress scroll) so the scroll
        // computation and the measurement below see the same final layout, then settle
        // again after scrolling before asserting. Assertions are unchanged.
        await waitLayoutSettled(page, [`[data-act="place"][data-card="uv-craving"]`, `[data-act="board"]`]);
        await page.locator(selAct("place", "uv-craving")).evaluate((n) => n.scrollIntoView({ block: "center" }));
        // Centring the card alone can leave the board's centre under the fixed source bar on
        // WebKit; a user scrolls a little further so both are visible above the bar.
        await scrollEndpointsAboveBar(page, `[data-act="place"][data-card="uv-craving"]`, `[data-act="board"]`);
        await waitLayoutSettled(page, [`[data-act="place"][data-card="uv-craving"]`, `[data-act="board"]`]);
        const v = await page.evaluate(() => {
          const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
          const inside = (r) => r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
          const hit = (sel) => { const n = document.querySelector(sel); const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t === n || n.contains(t); };
          const card = box('[data-act="place"][data-card="uv-craving"]');
          const board = box('[data-act="board"]');
          const barTop = document.getElementById("source-bar").getBoundingClientRect().top;
          return { card, board, barTop, cardIn: inside(card), boardIn: inside(board), boardHit: hit('[data-act="board"]') };
        });
        ok(v.cardIn && v.boardIn, "card and board in viewport: " + JSON.stringify(v));
        ok(v.board.bottom <= v.barTop + 0.5, "board clears the fixed source bar");
        ok(v.boardHit, "board centre is a reachable hit target (its own bounding box)");
        ok(v.card.bottom <= v.board.top || v.card.top >= v.board.bottom, "card is not underneath the board");
      });
    }

    await R.T("rows show both traditions side by side, each cell bound to its own witness", async () => {
      const t = await page.locator("[data-readout]").innerText();
      for (const card of scene.cards) {
        eq(await page.locator(`[data-cell="${card.id}"]`).count(), 1, card.id + " cell");
        ok(t.includes(card.snippet), card.id + " body in readout");
        const cell = await cellText(page, card.id);
        ok(cell.includes(card.witness) && cell.includes("meritReading"), card.id + " cell carries its witness id and field");
      }
      eq(await page.locator("[data-row-point]").count(), 5, "five comparison rows");
      for (const p of POINT_IDS) {
        const row = await page.locator(`[data-row-point="${p}"]`).innerText();
        ok(row.includes(scene.points.find((x) => x.key === p).title), p + " row title");
        for (const prefix of ["dhp", "uv"]) {
          const card = scene.cards.find((c) => c.id === `${prefix}-${p}`);
          ok(row.includes(card.snippet), `${p}/${prefix} body in its row`);
        }
      }
    });

    await R.T("D-4 chips mirror placed state in their own slots, stage unobstructed, no overflow", async () => {
      const info = await page.evaluate(() => {
        const stage = document.querySelector(".dhamma-gift-stage");
        const chips = [...document.querySelectorAll(".dhamma-gift-stage [data-chip]")];
        const sb = stage.getBoundingClientRect();
        return {
          chipT: chips.map((n) => n.getAttribute("data-t")),
          inside: chips.map((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.left >= sb.left - 1 && r.right <= sb.right + 1 && r.top >= sb.top - 1 && r.bottom <= sb.bottom + 1; }),
        };
      });
      eq(info.chipT.length, 10, "ten chips");
      eq(info.chipT[0], "translate(139.0px,0px)", "chip 0 (dhp-giving) moved pool->its own slot");
      ok(info.chipT.every((t, i) => i === 0 || (t && t.startsWith("translate(") && t !== "translate(0.0px,0px)")), "every chip left the pool: " + info.chipT.join(" ; "));
      ok(info.inside.every(Boolean), "all chips inside the stage box");
      await noOverflow(page, "d4-chips-placed");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".dhamma-gift-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".dhamma-gift-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      const all = [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
      eq(quotes.length, all.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = all.find((s) => (s.witness || "claim") === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C00-022-R9-01"), "claim id in cite: " + q.cite);
        ok(q.who === "claim" || q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok((await page.locator("[data-differences]").innerText()).includes(claim.differences), "differences verbatim");
      ok(c.includes(extras.witnessLabels["E00-DHAMMA-DHP354"]) && c.includes(extras.witnessLabels["E00-DHAMMA-UV2631"]), "witness titles");
    });

    await R.T("visible text has no points, money or reward wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry and same-card place are no-ops with messages; reset keeps history", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "place", "dhp-giving");
      eq((await history(page)).length, before, "no history entry for an already-placed card");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("已經在表裡了"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "", "retry took the last card (uv-patience) back");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry with nothing in front");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("沒有剛放上的那張"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-tried-count"), "0", "reset clears tried counts");
      eq(await attr(page, "data-all-placed"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".dhamma-gift-closing").isHidden(), "closing hidden after reset");
      ok((await cellText(page, "dhp-giving")).includes("還沒放這張卡"), "cells cleared after reset");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/dhamma-gift-390-start.png`, fullPage: true });
        await press(page, "click", "place", "dhp-giving");
        await page.locator(".dhamma-gift-panel").screenshot({ path: `${SHOTS}/dhamma-gift-390-placed.png` });
        await placeAll(page, "click");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/dhamma-gift-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/dhamma-gift-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/dhamma-gift-390-placed.png`).size > 5000, "placed shot");
        ok(fs.statSync(`${SHOTS}/dhamma-gift-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space places cards, board hint, retry and reset work; focus ring is visible", async () => {
      await pressSel(page, "kbd", selAct("place", "dhp-giving"), "Enter");
      eq(await attr(page, "data-front"), "dhp-giving");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressSel(page, "kbd", selAct("board"), "Space");
      eq(await attr(page, "data-front"), "dhp-giving", "board press by keyboard leaves the board unchanged");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("拖到這塊對照表"), "board hint by keyboard");
      await pressSel(page, "kbd", selAct("retry"), "Space");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnBoard(page, "dhp-giving"), "");
      await pressSel(page, "kbd", selAct("place", "dhp-giving"), "Space");
      eq(await unitOnBoard(page, "dhp-giving"), "1");
      for (const card of CARD_IDS.filter((c) => c !== "dhp-giving")) {
        await pressSel(page, "kbd", selAct("place", card), "Enter");
      }
      eq(await attr(page, "data-all-placed"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await pressSel(page, "kbd", selAct("again"), "Enter");
      eq(await attr(page, "data-tried-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "place" && document.activeElement.dataset.card === "dhp-giving"), "focus returns to the first card after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "place", "dhp-giving");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await unitOnBoard(page, "dhp-giving"), "1", "game untouched by source view");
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
      await placeAll(page, "tap");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".dhamma-gift *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".dhamma-gift-card")).transitionDuration, calm: document.querySelector(".dhamma-gift").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .dhamma-gift, html.comfort body .dhamma-gift *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .dhamma-gift button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .dhamma-gift button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 13, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "place", "dhp-giving");
        await page.screenshot({ path: `${SHOTS}/dhamma-gift-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "dg-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".dhamma-gift").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".dhamma-gift").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "dg-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still place instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".dhamma-gift-card")).transitionDuration, calm: document.querySelector(".dhamma-gift").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("place", "dhp-giving")).tap();
      eq(await unitOnBoard(page, "dhp-giving"), "1", "tap placed at once under reduced motion");
      await dragCard(page, "uv-craving");
      eq(await unitOnBoard(page, "uv-craving"), "1", "drag placed at once under reduced motion");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/dhamma-gift-390-reduced.png`, fullPage: true }); });
    await R.T("reduced motion: D-4 layers present, chips do not animate", async () => {
      const info = await page.evaluate(() => ({
        layers: document.querySelectorAll(".dhamma-gift-stage [data-layer]").length,
        chipTr: getComputedStyle(document.querySelector(".dhamma-gift-stage .dg-chipx")).transitionDuration,
        chipYTr: getComputedStyle(document.querySelector(".dhamma-gift-stage .dg-chipy")).transitionDuration,
      }));
      ok(info.layers >= 5, "layers present under reduced motion: " + info.layers);
      eq(info.chipTr, "0s", "chip x transition stopped");
      eq(info.chipYTr, "0s", "chip y transition stopped");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the card and dropping away places nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "dg-sway");
      const cardLoc = page.locator(selAct("place", "uv-taste"));
      await cardLoc.scrollIntoViewIfNeeded();
      const c = await cardLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await cardLoc.evaluate((n) => n.classList.contains("is-dragging")), "card lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnBoard(page, "uv-taste"), "", "release away from the board placed nothing");
      ok((await page.locator(".dhamma-gift-caption").innerText()).includes("還在卡池"), "dropped-away caption");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "place", "dhp-giving");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("法施") && x.includes("放進對照表了")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new card, with a caption for it", async () => {
      await press(o.page, "click", "place", "dhp-giving");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); eq(log[0].card, "dhp-giving"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".dhamma-gift-caption").innerText()).includes("放下聲"), "sound caption");
      await press(o.page, "click", "place", "dhp-giving");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "place", "uv-taste");
      eq(await unitOnBoard(s.page, "uv-taste"), "1");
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
      for (const n of document.querySelectorAll(".dhamma-gift *")) {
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
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states, no svg text, no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        eq(await page.locator(".dhamma-gift-stage svg text").count(), 0, "no svg text fills to contrast");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "place", "dhp-giving");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} one-placed contrast: ${JSON.stringify(bad)}`);
        await placeAll(page, "click");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} all-placed/closing contrast: ${JSON.stringify(bad)}`);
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
      eq(await page.locator(".dhamma-gift").count(), 0, ".dhamma-gift removed");
      eq(await page.locator('section[data-stage="dhamma-gift"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "place", "dhp-giving");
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
      await press(page, "click", "place", "dhp-giving");
      eq(await unitOnBoard(page, "dhp-giving"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
