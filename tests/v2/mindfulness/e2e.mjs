// Browser tests for the mindfulness scene, using a contract-only harness (tests/v2/mindfulness/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/mindfulness/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/mindfulness.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-mindfulness";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-003-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/mindfulness/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "開悟", "證悟", "成佛", "放鬆"];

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

const root = (page) => page.locator(".mindfulness");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.mindfulness [data-act="${name}"]`;
const turnSel = (card) => `.mindfulness [data-act="turn"][data-card="${card}"]`;
const cardOf = (id) => scene.cards.find((c) => c.id === id);
async function tabTo(page, sel, max = 60) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate((s) => !!document.activeElement && document.activeElement.matches(s), sel)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached " + sel);
}
async function press(page, mode, name, key = "Enter") {
  const sel = name.startsWith("turn-") ? turnSel(name.slice(5)) : act(name);
  if (mode === "kbd") { await tabTo(page, sel); await page.keyboard.press(key); }
  else if (mode === "tap") await page.locator(sel).tap();
  else await page.locator(sel).click();
}
// scrollIntoViewIfNeeded scrolls the MINIMUM amount: on WebKit that puts the drop target's
// bottom flush with the viewport bottom (its minimal scroll does not honour
// scroll-margin-bottom the way Chromium's does), so the reading panel's centre lands at
// y~790, at/under the fixed source bar (top 783) — a real pointer release there hits the
// bar, not the panel, and the drop is never registered. A real user simply scrolls a little
// further until the card and the panel are visible above the bar; this does that same extra
// scroll in ONE computed, settled step. The tiers below relax only this helper's own
// preferences -- panel-bottom clearance first, then the card-top requirement -- never the
// guard in dragCard, which still refuses any centre outside the viewport or at/under
// barTop and any centre not hit-testable.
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
      interval(barTop - 12, 12, true), // panel bottom clears the bar by 12px, card fully on screen
      interval(barTop, EPS, true), // panel bottom at the bar top, card fully on screen
      interval(barTop, 8, false), // panel bottom at the bar top, card centre >=8px from the top
      interval(barTop, EPS, false), // panel bottom at the bar top, card centre >=1px from the top
      interval(null, EPS, false), // centres only: panel bottom may pass under the bar, its centre cannot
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
async function dragCard(page, card, drop = "panel") {
  // A completed drag's card glides back to its slot (transition:transform .35s on
  // .mindfulness-card; the inline transform is cleared on release and the transition
  // animates it home). Mid-glide that card still covers the panel centre it was dropped
  // on, so a hit test taken then reports panel covered by "turn" even though nothing is
  // wrong with the settled layout — the immediately following dragCard in a sequence
  // (e.g. mind after feeling) samples exactly that window. Wait for the glide to land
  // (computed transform back to none/identity on every card) before scrolling or
  // guarding, the same settled-state precondition the scroll helper below provides.
  // The guard after this wait is unchanged and still refuses any centre at/under
  // barTop or not hit-testable in the settled layout.
  await page.waitForFunction(() => {
    const settled = (n) => {
      const t = getComputedStyle(n).transform;
      if (t === "none") return true;
      const m = /^matrix\(([^)]+)\)$/.exec(t);
      if (!m) return false;
      const v = m[1].split(",").map(Number);
      return v[0] === 1 && v[1] === 0 && v[2] === 0 && v[3] === 1 && Math.abs(v[4]) < 0.5 && Math.abs(v[5]) < 0.5;
    };
    const cards = document.querySelectorAll(".mindfulness-card");
    return cards.length > 0 && [...cards].every(settled);
  }, null, { timeout: 5000 });
  const cardLoc = page.locator(turnSel(card));
  const panelLoc = page.locator(".mindfulness-readpanel");
  await cardLoc.scrollIntoViewIfNeeded();
  await panelLoc.scrollIntoViewIfNeeded();
  await scrollEndpointsAboveBar(page, turnSel(card), `[data-readpanel="1"]`);
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([cardSel, panelSel]) => {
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
      return { card: centre(cardSel), panel: centre(panelSel) };
    },
    [turnSel(card), `[data-readpanel="1"]`],
  );
  for (const [name, p] of [["card", pts.card], ["panel", pts.panel]]) {
    ok(p, `dragCard(${card}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragCard(${card}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `card rect ${JSON.stringify(pts.card)} panel rect ${JSON.stringify(pts.panel)}`,
    );
    ok(p.y < p.barTop, `dragCard(${card}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragCard(${card}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await cardLoc.boundingBox();
  const t = await panelLoc.boundingBox();
  ok(c && t, `dragCard(${card}): boundingBox missing`);
  const from = { x: c.x + c.width / 2, y: c.y + c.height / 2 };
  const to = drop === "panel"
    ? { x: t.x + t.width / 2, y: t.y + t.height / 2 }
    : { x: t.x + t.width / 2, y: Math.max(8, t.y - 48) };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
  return { cardLoc, panelLoc, from, to };
}
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const faceup = (page, card) => page.locator(`[data-cardunit="${card}"]`).getAttribute("data-faceup");

// visible interactive elements of the whole page (includes harness stand-ins for shared UI)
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".mindfulness").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="mindfulness"] .mindfulness').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("翻卡示意"), "model label visible");
      eq(await page.locator(".mindfulness button").count() >= 7, true, "buttons (4 cards + retry/reset/again)");
      const panelBg = await page.locator(".mindfulness-panel").getAttribute("style");
      ok(panelBg && panelBg.includes("var(--note,#f1e6cc)"), "paper panel uses the theme colour, never the fixed cream default: " + panelBg);
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".mindfulness [data-act], .mindfulness .mindfulness-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".mindfulness [onclick],.mindfulness [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 6, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: turn one card at a time; closing after all four`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "turn-body");
      eq(await attr(page, "data-front"), "body");
      eq(await attr(page, "data-outcome"), "body");
      eq(await attr(page, "data-all-turned"), "0");
      eq(await faceup(page, "body"), "1", "body card face-up");
      eq(await faceup(page, "feeling"), "", "only one card face-up at a time");
      ok((await page.locator(".mindfulness-caption").innerText()).includes("翻開了"), "caption: card turned");
      const rp = await page.locator(".mindfulness-readpanel").innerText();
      ok(rp.includes(cardOf("body").snippet), "read panel shows the body registry summary");
      ok(rp.includes("（登錄摘要，非經文逐字）") && rp.includes("C11-003-R9-01") && rp.includes("mindfulnessRows"), "read panel captioned with claim and field");
      ok(!rp.includes(cardOf("mind").snippet), "read panel shows only the front card");
      eq(await page.locator('[data-cardsrc="body"]').count(), 0, "no duplicate per-card source copy below the panel");
      eq((await page.locator(".mindfulness-panel").innerText()).split(cardOf("body").snippet).length - 1, 1, "active snippet rendered exactly once in the panel");
      eq(await page.locator(".mindfulness-readpanel").evaluate((n) => n.tagName), "DIV", "reading panel is a passive region, not a fake control");
      {
        const capBefore = await page.locator(".mindfulness-caption").innerText();
        const histBefore = (await history(page)).length;
        await page.locator(".mindfulness-readpanel").click();
        eq(await page.locator(".mindfulness-caption").innerText(), capBefore, "clicking the passive reading panel announces nothing");
        eq((await history(page)).length, histBefore, "clicking the passive reading panel dispatches nothing");
      }
      ok(await page.locator(".mindfulness-closing").isHidden(), "closing hidden after one card");
      eq(await page.locator('[data-row="body"]').count(), 1, "readout row for body");
      await press(page, mode, "turn-feeling");
      eq(await attr(page, "data-front"), "feeling");
      eq(await faceup(page, "body"), "", "previous card turned back");
      eq(await faceup(page, "feeling"), "1");
      const rp2 = await page.locator(".mindfulness-readpanel").innerText();
      ok(rp2.includes(cardOf("feeling").snippet) && !rp2.includes(cardOf("body").snippet), "read panel swaps to the feeling summary only");
      await press(page, mode, "turn-mind");
      await press(page, mode, "turn-dhamma");
      eq(await attr(page, "data-all-turned"), "1");
      ok(await page.locator(".mindfulness-closing").isVisible(), "closing visible after all four turned");
      {
        const ae = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, card: a && a.dataset.card, act: a && a.dataset.act, closingTitle: a && a.dataset.closingTitle }; });
        ok(ae.tag !== "BODY", "focus did not fall to body on completion: " + JSON.stringify(ae));
        ok(ae.closingTitle !== "1", "focus did not jump to the closing heading on completion");
        ok(ae.card === "dhamma" || ae.act === "to-closing", "focus stayed on the activated card or the 看收束 control: " + JSON.stringify(ae));
        const ann = await page.evaluate(() => window.__h.announced);
        ok(ann.length > 0 && ann[ann.length - 1].includes("翻開讀過了"), "completion announced through the live region: " + JSON.stringify(ann[ann.length - 1]));
      }
      await press(page, mode, "to-closing");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "看收束 control moves focus to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".mindfulness-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".mindfulness-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length + (scene.claimQuotes || []).length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const bound = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(bound && bound.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E17-MN10"]) && c.includes(extras.witnessLabels["E17-MA98"]), "witness titles");
      ok(c.includes("（登錄摘要，非經文逐字）｜命題 C11-003-R9-01｜證據 E17-MN10｜欄位：support"), "quote caption carries claim, evidence, field and mark");
    });

    await R.T("visible text has no points/rankings/attainment wording and no progress meter outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(scene.closing.limits, "").replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
      ok(!/\d+\s*\/\s*\d+/.test(t), "no fractional progress meter");
      ok(!t.includes("%") && !t.includes("％"), "no percentage progress meter");
    });

    await R.T("retry keeps what was turned; any order works; same-card re-select is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all-turned"), "0", "reset clears all-turned");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".mindfulness-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "turn-dhamma");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "");
      eq(await page.locator('[data-row="dhamma"]').count(), 1, "dhamma remembered after retry");
      await press(page, "click", "turn-body");
      await press(page, "click", "turn-feeling");
      await press(page, "click", "turn-mind");
      eq(await attr(page, "data-all-turned"), "1", "reverse order also reaches all four");
      const before = (await history(page)).length;
      await press(page, "click", "turn-mind");
      eq((await history(page)).length, before, "no history entry for a same-value re-select");
      ok((await page.locator(".mindfulness-caption").innerText()).includes("已經翻開了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, body, all, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/mindfulness-390-start.png`, fullPage: true });
        await press(page, "click", "turn-body"); await page.waitForTimeout(600);
        await page.locator(".mindfulness-panel").screenshot({ path: `${SHOTS}/mindfulness-390-body.png` });
        await press(page, "click", "turn-feeling"); await press(page, "click", "turn-mind"); await press(page, "click", "turn-dhamma");
        await page.waitForTimeout(400);
        await page.locator(".mindfulness-panel").screenshot({ path: `${SHOTS}/mindfulness-390-all.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/mindfulness-390-closing.png`, fullPage: true });
        for (const f of ["start", "body", "all", "closing"]) ok(fs.statSync(`${SHOTS}/mindfulness-390-${f}.png`).size > 3000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space turns all four cards, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "turn-body", "Enter");
      eq(await attr(page, "data-front"), "body");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      await press(page, "kbd", "turn-feeling", "Space");
      eq(await attr(page, "data-front"), "feeling");
      await press(page, "kbd", "turn-mind", "Enter");
      await press(page, "kbd", "turn-dhamma", "Enter");
      eq(await attr(page, "data-all-turned"), "1");
      {
        const ae = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, card: a && a.dataset.card, act: a && a.dataset.act, closingTitle: a && a.dataset.closingTitle }; });
        ok(ae.tag !== "BODY", "focus did not fall to body on keyboard completion: " + JSON.stringify(ae));
        ok(ae.closingTitle !== "1", "focus did not jump to the closing heading on keyboard completion");
        ok(ae.card === "dhamma" || ae.act === "to-closing", "focus stayed on the activated card or the 看收束 control: " + JSON.stringify(ae));
      }
      await press(page, "kbd", "turn-body", "Enter");
      eq(await attr(page, "data-front"), "body", "directly re-turning a card works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all-turned"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.card === "body"), "focus returns to the first card after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "turn-body");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "body", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a card onto the reading panel turns it, exactly like the buttons", async () => {
      const before = (await history(page)).length;
      const { panelLoc, to } = await dragCard(page, "body", "panel");
      await page.waitForFunction(() => document.querySelector(".mindfulness").dataset.front === "body");
      ok((await history(page)).length > before, "drag wrote history");
      eq(await faceup(page, "body"), "1");
      ok(to.x >= 0 && to.y >= 0, "drop point computed from the panel bounding box");
      ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-readpanel="1"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [to.x, to.y]), "drop point is inside the visible read panel bounding box");
      ok(!(await panelLoc.evaluate((n) => n.classList.contains("is-over"))), "drop highlight cleared after release");
    });
    await R.T("dragging a card away from the panel turns nothing and explains itself", async () => {
      const before = (await history(page)).length;
      await dragCard(page, "feeling", "away");
      eq((await history(page)).length, before, "no history entry for a drop away from the panel");
      eq(await attr(page, "data-front"), "body", "front unchanged after a drop away");
      ok((await page.locator(".mindfulness-caption").innerText()).includes("沒有翻開"), "dropped-away message");
    });
    await R.T("dragging the remaining cards onto the panel completes all four; buttons still work after", async () => {
      for (const card of ["feeling", "mind", "dhamma"]) {
        await dragCard(page, card, "panel");
        await page.waitForFunction((c) => document.querySelector(".mindfulness").dataset.front === c, card);
      }
      eq(await attr(page, "data-all-turned"), "1");
      ok(await page.locator(".mindfulness-closing").isVisible(), "closing visible after drag completes all four");
      {
        const ae = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, card: a && a.dataset.card, act: a && a.dataset.act, closingTitle: a && a.dataset.closingTitle }; });
        ok(ae.tag !== "BODY", "focus did not fall to body after drag completion: " + JSON.stringify(ae));
        ok(ae.closingTitle !== "1", "focus did not jump to the closing heading after drag completion");
        ok(ae.card === "dhamma" || ae.act === "to-closing", "focus stayed on the dragged card or the 看收束 control: " + JSON.stringify(ae));
      }
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all-turned"), "0", "buttons still work after dragging");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag-then-keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("a completed drag drop-away does not swallow a following Enter on another card", async () => {
      await dragCard(page, "body", "away");
      eq(await attr(page, "data-front"), "", "drop-away turned nothing");
      await press(page, "kbd", "turn-feeling", "Enter");
      eq(await attr(page, "data-front"), "feeling", "Enter on another card registers after the completed drag");
    });
    await R.T("a cancelled press does not swallow a following Space on another card", async () => {
      await page.evaluate(() => {
        const btn = document.querySelector('[data-act="turn"][data-card="mind"]');
        btn.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 77, clientX: 10, clientY: 10, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointermove", { pointerId: 77, clientX: 60, clientY: 60, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 77, clientX: 60, clientY: 60, bubbles: true }));
      });
      await press(page, "kbd", "turn-dhamma", "Space");
      eq(await attr(page, "data-front"), "dhamma", "Space on another card registers after the cancelled press");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      await page.locator(turnSel("body")).tap(); await page.locator(turnSel("mind")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".mindfulness *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".mindfulness-card")).transitionDuration, calm: document.querySelector(".mindfulness").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .mindfulness, html.comfort body .mindfulness *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .mindfulness button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .mindfulness button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(turnSel("body")).tap();
        await page.screenshot({ path: `${SHOTS}/mindfulness-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "mindfulness-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".mindfulness").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".mindfulness").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "mindfulness-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, calm flagged, tap and drag still turn instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".mindfulness-card")).transitionDuration, calm: document.querySelector(".mindfulness").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(turnSel("mind")).tap();
      eq(await attr(page, "data-front"), "mind", "turned instantly under reduced motion");
      await dragCard(page, "dhamma", "panel");
      eq(await attr(page, "data-front"), "dhamma", "drag turned instantly under reduced motion");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/mindfulness-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the card, drop-away turns nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "mindfulness-sway");
      const cardLoc = page.locator(turnSel("body"));
      const c = await cardLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 24, c.y + c.height / 2 + 18, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await cardLoc.evaluate((n) => n.classList.contains("is-dragging")), "card lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await attr(page, "data-front"), "", "drop away from the panel turned nothing");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "turn-body"); await press(page, "click", "turn-feeling");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("翻開了") && ann[1].includes("翻開了"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet turn sound per new turn, with a caption for it", async () => {
      await press(o.page, "click", "turn-body");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "turn"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".mindfulness-caption").innerText()).includes("翻卡聲"), "sound caption");
      await press(o.page, "click", "turn-body");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op re-select");
      await press(o.page, "click", "turn-mind");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2);
      eq(log2[1].kind, "turn");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "turn-feeling");
      eq(await attr(s.page, "data-front"), "feeling");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".mindfulness").count(), 0, ".mindfulness removed");
      eq(await page.locator('section[data-stage="mindfulness"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["turn-body", "retry", "turn-mind"]) await press(page, "click", name);
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers || during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.observers, base.observers, "observers still clean");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "turn-mind");
      eq(await attr(page, "data-front"), "mind", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
