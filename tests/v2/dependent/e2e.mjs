// Browser tests for the dependent scene, using a contract-only harness (tests/v2/dependent/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/dependent/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/dependent.scene.mjs";
import { CARD_IDS, TAKEN_CARD } from "../../../runtime/stages/dependent.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-004-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/dependent/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];
const FIRST_LABEL = scene.cards.find((c) => c.id === TAKEN_CARD).label;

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

const root = (page) => page.locator(".dependent");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, card) => card ? `.dependent [data-act="${name}"][data-card="${card}"]` : `.dependent [data-act="${name}"]`;
async function tabTo(page, sel, max = 100) {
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
const unitLinked = (page, card) => page.locator(`[data-cardunit="${card}"]`).getAttribute("data-linked");
// scrollIntoViewIfNeeded scrolls the MINIMUM amount: on WebKit that puts the drop target's
// bottom flush with the viewport bottom (its minimal scroll does not honour
// scroll-margin-bottom the way Chromium's does), so a 96px-tall board's centre lands at
// y~796, under the fixed source bar (top 783). A real user simply scrolls a little further
// until the card and the board are visible above the bar; this does that same extra scroll
// in ONE computed step. (The previous version looped between "board bottom 12px above the
// bar" and "card centre back below the top edge": for a card whose span to the board bottom
// exceeds the width that combination leaves, it oscillated and stopped (iteration cap) on
// whichever step came last -- the same defect that left jhana's formula-first card centre
// at y=-0.3. The tiers below relax only this helper's own preferences -- board-bottom
// clearance first, then the card-top requirement -- never the guard in dragCard, which
// still refuses any centre outside the viewport or at/under barTop and any centre not
// hit-testable, nor the w320 co-visibility assertions, whose feasible positions are the
// first tiers here.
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
async function dragCard(page, card) {
  const cardLoc = page.locator(selAct("link", card));
  const boardLoc = page.locator(selAct("board"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}`));
  await cardLoc.scrollIntoViewIfNeeded();
  await boardLoc.scrollIntoViewIfNeeded();
  await scrollEndpointsAboveBar(page, `[data-act="link"][data-card="${card}"]`, `[data-act="board"]`);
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
    [`[data-act="link"][data-card="${card}"]`, `[data-act="board"]`],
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
  eq(await unitLinked(page, card), "1", `dragCard(${card}): card not linked after drag`);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".dependent").innerText);
async function linkAll(page, mode, except = []) {
  for (const card of CARD_IDS) {
    if (except.includes(card)) continue;
    await press(page, mode, "link", card);
  }
}
async function placeAll(page, mode) {
  await linkAll(page, mode);
  await press(page, mode, "unlink");
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="dependent"] .dependent').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".dependent button").count() >= 15, true, "buttons");
      for (const card of scene.cards) {
        const src = await page.locator(`[data-cardsrc="${card.id}"]`).innerText();
        ok(src.includes(card.snippet), `card ${card.id} snippet shown`);
        ok(src.includes("（登錄摘要，非經文逐字）"), `card ${card.id} summary mark`);
        ok(src.includes("C11-004-R9-01") && src.includes(card.field), `card ${card.id} source id and field`);
      }
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".dependent [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".dependent [onclick],.dependent [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 15, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: wrong order and early take-away are no-ops, links in order, drag, take away, relink`, async () => {
      const mode = touch ? "tap" : "click";
      let histLen = (await history(page)).length;
      await press(page, mode, "link", "volition");
      eq((await history(page)).length, histLen, "out-of-order link adds no history");
      ok((await page.locator(".dependent-caption").innerText()).includes("還沒輪到「行」"), "wrong-order caption");
      await press(page, mode, "unlink");
      eq((await history(page)).length, histLen, "early take-away adds no history");
      ok((await page.locator(".dependent-caption").innerText()).includes("還沒有全部連上"), "early take-away caption");
      await press(page, mode, "link", "ignorance");
      eq(await attr(page, "data-front"), "ignorance");
      eq(await unitLinked(page, "ignorance"), "1");
      eq(await page.locator(selAct("link", "ignorance")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".dependent-caption").innerText()).includes("「無明」連到板上了"), "caption: first link");
      eq(await page.locator('[data-row="ignorance"]').count(), 1, "ignorance readout row");
      ok(await page.locator(".dependent-closing").isHidden(), "closing hidden after one link");
      histLen = (await history(page)).length;
      await press(page, mode, "board");
      eq((await history(page)).length, histLen, "board press alone dispatches nothing");
      eq(await attr(page, "data-front"), "ignorance", "board press leaves the chain unchanged");
      ok((await page.locator(".dependent-caption").innerText()).includes("拖到這塊板"), "board hint caption");
      await dragCard(page, "volition");
      ok((await page.locator(".dependent-caption").innerText()).includes("「行」連到板上了"), "caption: dragged second link");
      histLen = (await history(page)).length;
      await press(page, mode, "link", "volition");
      eq((await history(page)).length, histLen, "re-selecting a linked card adds no history");
      ok((await page.locator(".dependent-caption").innerText()).includes("已經連上了") && (await page.locator(".dependent-caption").innerText()).includes("下一張是「識」"), "already-linked caption");
      for (const card of CARD_IDS.slice(2)) await press(page, mode, "link", card);
      eq(await attr(page, "data-linked-count"), "12");
      eq(await attr(page, "data-ceased"), "0");
      ok((await page.locator(".dependent-caption").innerText()).includes("全部連上了"), "complete caption");
      ok(await page.locator(".dependent-closing").isHidden(), "closing still hidden before the take-away");
      ok(await page.locator("[data-cease-block]").isHidden(), "cessation block hidden before the take-away");
      await press(page, mode, "unlink");
      eq(await attr(page, "data-ceased"), "1");
      eq(await attr(page, "data-outcome"), "ceased");
      eq(await attr(page, "data-linked-count"), "11");
      eq(await unitLinked(page, "ignorance"), "", "first link taken away");
      ok((await page.locator('[data-cardstate="ignorance"]').innerText()).includes("已拿走"), "taken-away card state");
      const chain = await page.locator("[data-chain]").innerText();
      ok(chain.includes("已拿走") && chain.includes("行") && chain.includes("老死"), "chain shows the taken link and the rest: " + chain);
      const cease = await page.locator("[data-cease-block]").innerText();
      ok(cease.includes(extras.ceaseCard.snippet), "cessation wording shown after take-away");
      ok(cease.includes("（登錄摘要，非經文逐字）") && cease.includes("C11-004-R9-01") && cease.includes("story"), "cessation cite carries mark, claim id and field");
      ok(await page.locator("[data-cease-block]").isVisible(), "cessation block visible after take-away");
      ok(await page.locator(".dependent-closing").isVisible(), "closing visible after take-away");
      ok(await page.evaluate(() => { const ae = document.activeElement; return ae && ae !== document.body && ae.dataset.closingTitle !== "1"; }), "fix06: focus stays on the activated control (or the 看收束 fallback), never body and not jumped past the cessation block to the closing heading");
      await press(page, mode, "see-closing");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "fix06: activating 看收束 moves focus to the closing heading");
      await noOverflow(page, "closing");
      histLen = (await history(page)).length;
      await press(page, mode, "unlink");
      eq((await history(page)).length, histLen, "second take-away adds no history");
      ok((await page.locator(".dependent-caption").innerText()).includes("已經拿走了"), "already-taken caption");
      await press(page, mode, "link", "ignorance");
      eq(await attr(page, "data-ceased"), "0", "relinking the first card restores the chain");
      ok(await page.locator(".dependent-closing").isHidden(), "closing hidden again after relinking");
      await press(page, mode, "unlink");
      eq(await attr(page, "data-ceased"), "1", "take-away shows again");
      ok(await page.locator(".dependent-closing").isVisible(), "closing visible again");
    });

    if (width < 1000) {
      await R.T("a card and the board are in the viewport together at narrow width", async () => {
        await page.locator(selAct("link", "consciousness")).evaluate((n) => n.scrollIntoView({ block: "center" }));
        // Centring the card alone can leave the board's centre under the fixed source bar on
        // WebKit; a user scrolls a little further so both are visible above the bar.
        await scrollEndpointsAboveBar(page, `[data-act="link"][data-card="consciousness"]`, `[data-act="board"]`);
        const v = await page.evaluate(() => {
          const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
          const inside = (r) => r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
          const hit = (sel) => { const n = document.querySelector(sel); const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t === n || n.contains(t); };
          const card = box('[data-act="link"][data-card="consciousness"]');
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

    await R.T("readout lists every tried card in order, taken link marked", async () => {
      const t = await page.locator("[data-readout]").innerText();
      for (const card of scene.cards) ok(t.includes(card.label), card.id + " in readout");
      eq(await page.locator("[data-row]").count(), 12, "twelve rows");
      ok((await page.locator('[data-row="ignorance"]').innerText()).includes("已拿走"), "taken row marked");
      ok(t.indexOf("無明") < t.indexOf("老死"), "rows keep the listed order");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".dependent-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".dependent-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      const all = [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
      eq(quotes.length, all.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = all.find((s) => (s.witness || "claim") === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C11-004-R9-01"), "claim id in cite: " + q.cite);
        ok(q.who === "claim" || q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no points, money or reward wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("reset keeps history and clears the chain, the cessation block and the readout", async () => {
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-linked-count"), "0");
      eq(await attr(page, "data-tried-count"), "0");
      eq(await attr(page, "data-ceased"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".dependent-closing").isHidden(), "closing hidden after reset");
      ok(await page.locator("[data-cease-block]").isHidden(), "cessation block hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      ok((await page.locator(".dependent-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, linked, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/dependent-390-start.png`, fullPage: true });
        await press(page, "click", "link", "ignorance");
        await press(page, "click", "link", "volition");
        await page.locator(".dependent-panel").screenshot({ path: `${SHOTS}/dependent-390-linked.png` });
        await linkAll(page, "click", ["ignorance", "volition"]);
        await press(page, "click", "unlink");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/dependent-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/dependent-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/dependent-390-linked.png`).size > 5000, "linked shot");
        ok(fs.statSync(`${SHOTS}/dependent-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space links in order, board hint, take-away and reset work; focus ring is visible", async () => {
      await pressSel(page, "kbd", selAct("link", "ignorance"), "Enter");
      eq(await attr(page, "data-front"), "ignorance");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressSel(page, "kbd", selAct("board"), "Space");
      eq(await attr(page, "data-front"), "ignorance", "board press by keyboard leaves the chain unchanged");
      ok((await page.locator(".dependent-caption").innerText()).includes("拖到這塊板"), "board hint by keyboard");
      await pressSel(page, "kbd", selAct("link", "volition"), "Space");
      eq(await attr(page, "data-linked-count"), "2");
      await pressSel(page, "kbd", selAct("unlink"), "Enter");
      eq(await attr(page, "data-ceased"), "0", "early take-away by keyboard is a no-op");
      ok((await page.locator(".dependent-caption").innerText()).includes("還沒有全部連上"), "early take-away caption by keyboard");
      for (const card of CARD_IDS.slice(2)) {
        await pressSel(page, "kbd", selAct("link", card), "Enter");
      }
      eq(await attr(page, "data-linked-count"), "12");
      await pressSel(page, "kbd", selAct("unlink"), "Space");
      eq(await attr(page, "data-ceased"), "1");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.act === "unlink"), "fix06: focus stays on the activated take-away control after completion, never body");
      await pressSel(page, "kbd", selAct("see-closing"), "Enter");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "fix06: activating 看收束 by keyboard moves focus to the closing heading");
      await pressSel(page, "kbd", selAct("again"), "Enter");
      eq(await attr(page, "data-tried-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "link" && document.activeElement.dataset.card === "ignorance"), "focus returns to the first card after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "link", "ignorance");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "ignorance", "game untouched by source view");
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
      const cardLoc = page.locator(selAct("link", "volition"));
      await cardLoc.scrollIntoViewIfNeeded();
      const c = await cardLoc.boundingBox();
      ok(c, "volition card has a bounding box");
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 70, c.y + c.height / 2 + 35, { steps: 8 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted the volition card");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitLinked(page, "volition"), "", "release away from the board linked nothing");
      await pressSel(page, "kbd", selAct("link", "ignorance"), "Enter");
      eq(await attr(page, "data-linked-count"), "1", "Enter on ignorance after a completed drag registers");
      eq(await unitLinked(page, "ignorance"), "1", "ignorance is linked after Enter");
    });
    await R.T("fix06: a cancelled press does not swallow the next keyboard activation", async () => {
      await page.evaluate(() => {
        const b = document.querySelector('[data-act="link"][data-card="volition"]');
        const r = b.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 77, clientX: cx, clientY: cy, button: 0 }));
        window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 77, clientX: cx + 70, clientY: cy + 35 }));
        b.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true, pointerId: 77, clientX: cx + 70, clientY: cy + 35 }));
      });
      await pressSel(page, "kbd", selAct("link", "volition"), "Enter");
      eq(await attr(page, "data-linked-count"), "2", "Enter after a cancelled press registers");
      eq(await unitLinked(page, "volition"), "1", "volition is linked after Enter");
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
        for (const n of document.querySelectorAll(".dependent *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".dependent-card")).transitionDuration, calm: document.querySelector(".dependent").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      const cols = await page.evaluate(() => getComputedStyle(document.querySelector(".dependent-cards")).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length);
      if (width === 320) eq(cols, 1, "fix06: at 320px in comfort mode the card grid is 1 column (no single-CJK-character wrapping)");
      if (width === 390) eq(cols, 2, "fix06: at 390px in comfort mode the card grid falls back to 2 columns");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .dependent, html.comfort body .dependent *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .dependent button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .dependent button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 15, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "link", "ignorance");
        await page.screenshot({ path: `${SHOTS}/dependent-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "dependent-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".dependent").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".dependent").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "dependent-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still link instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".dependent-card")).transitionDuration, calm: document.querySelector(".dependent").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("link", "ignorance")).tap();
      eq(await unitLinked(page, "ignorance"), "1", "tap linked at once under reduced motion");
      await dragCard(page, "volition");
      eq(await unitLinked(page, "volition"), "1", "drag linked at once under reduced motion");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/dependent-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the card and dropping away links nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "dependent-sway");
      const cardLoc = page.locator(selAct("link", "ignorance"));
      await cardLoc.scrollIntoViewIfNeeded();
      const c = await cardLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await cardLoc.evaluate((n) => n.classList.contains("is-dragging")), "card lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitLinked(page, "ignorance"), "", "release away from the board linked nothing");
      ok((await page.locator(".dependent-caption").innerText()).includes("還在卡池"), "dropped-away caption");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "link", "ignorance");
      await press(page, "click", "link", "volition");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("「無明」連到板上了") && ann[1].includes("「行」連到板上了"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet link sound per new link, with a caption for it", async () => {
      await press(o.page, "click", "link", "ignorance");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "link"); eq(log[0].card, "ignorance"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".dependent-caption").innerText()).includes("放下聲"), "sound caption");
      await press(o.page, "click", "link", "ignorance");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "link", "volition");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 2, "one sound per new link");
      await press(o.page, "click", "unlink");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 2, "no sound for an early take-away");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "link", "ignorance");
      eq(await unitLinked(s.page, "ignorance"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("art-layers");
  for (const width of [320, 390, 1440]) {
    const { ctx, page, errs } = await open(width, { touch: width < 1000 });
    await R.T(`w${width}: paper-cut stage layers are present, aria-hidden, text-free, and wider than nothing (no horizontal scroll)`, async () => {
      eq(await page.locator(".dependent-stage").count(), 1, "stage present");
      eq(await page.locator("svg.dependent-bg").count(), 1, "backdrop svg present");
      eq(await page.locator("svg.dependent-art").count(), 1, "foreground svg present");
      eq(await page.locator("svg.dependent-bg").getAttribute("aria-hidden"), "true", "backdrop aria-hidden");
      eq(await page.locator("svg.dependent-art").getAttribute("aria-hidden"), "true", "foreground aria-hidden");
      const layers = await page.evaluate(() => [...document.querySelectorAll(".dependent-stage [data-layer]")].map((n) => n.dataset.layer));
      for (const l of ["sky-hills", "earth-ground", "shelter", "floor-front", "board", "bench"]) ok(layers.includes(l), `missing art layer ${l}: ${layers.join(",")}`);
      const tags = await page.evaluate(() => [...document.querySelectorAll(".dependent-art .d-tag")].map((n) => n.dataset.card));
      eq(JSON.stringify(tags), JSON.stringify([...CARD_IDS]), "twelve tags in registry order");
      eq(await page.locator(".dependent-art .d-link").count(), 11, "eleven cord segments");
      eq(await page.locator(".dependent-stage text").count(), 0, "no text inside the art svg (HTML carries all wording)");
      eq(await page.locator(".dependent-stage [data-act]").count(), 0, "art has no fake buttons");
      await noOverflow(page, "art stage " + width);
    });
    await R.T(`w${width}: art mirrors linked state only (tags/cord), take-away drops the first tag, HTML state unchanged`, async () => {
      await press(page, "click", "link", "ignorance");
      await press(page, "click", "link", "volition");
      const on = await page.evaluate(() => ({
        tags: [...document.querySelectorAll(".dependent-art .d-tag")].map((n) => n.classList.contains("on")),
        links: [...document.querySelectorAll(".dependent-art .d-link")].map((n) => n.classList.contains("on")),
      }));
      eq(JSON.stringify(on.tags.slice(0, 3)), JSON.stringify([true, true, false]), "first two tags on, third off");
      eq(on.links[0], true, "first cord segment joined");
      eq(on.links[1], false, "second cord segment not joined yet");
      eq(await unitLinked(page, "volition"), "1", "HTML card state still authoritative");
      for (const card of CARD_IDS.slice(2)) await press(page, "click", "link", card);
      await press(page, "click", "unlink");
      const ceased = await page.evaluate(() => ({
        svg: document.querySelector(".dependent-art").getAttribute("data-ceased"),
        first: document.querySelector('.dependent-art .d-tag[data-card="ignorance"]').className.baseVal,
        link0: document.querySelector('.dependent-art .d-link[data-link="0"]').classList.contains("on"),
      }));
      eq(ceased.svg, "1", "art svg marked ceased");
      ok(ceased.first.includes("off"), "first tag dropped after take-away: " + ceased.first);
      eq(ceased.link0, false, "first cord segment released after take-away");
      await noOverflow(page, "art ceased " + width);
    });
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("reduced motion: art transitions and cloud drift are off, end state still applies at once", async () => {
      const a = await page.evaluate(() => ({
        tagTr: getComputedStyle(document.querySelector(".dependent-art .d-tag")).transitionDuration,
        clouds: getComputedStyle(document.querySelector(".dependent-art .d-clouds, .dependent-bg .d-clouds")).animationName,
        calm: document.querySelector(".dependent").dataset.calm,
      }));
      eq(a.tagTr, "0s", "tag transition off");
      eq(a.clouds, "none", "cloud drift off");
      eq(a.calm, "1");
      await page.locator(selAct("link", "ignorance")).tap();
      ok(await page.locator('.dependent-art .d-tag[data-card="ignorance"]').evaluate((n) => n.classList.contains("on")), "tag on at once under reduced motion");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".dependent").count(), 0, ".dependent removed");
      eq(await page.locator('section[data-stage="dependent"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "link", "ignorance");
      await press(page, "click", "unlink");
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
      await press(page, "click", "link", "ignorance");
      eq(await unitLinked(page, "ignorance"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
