// Browser tests for the vinaya-training scene, using a contract-only harness (tests/v2/vinaya-training/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/vinaya-training/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/vinaya-training.scene.mjs";
import { STOPS } from "../../../runtime/stages/vinaya-training.mjs";
import { pick, ENGINE } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-vinaya-training";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-017-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
// The sandbox flags are Chromium-only: the WebKit launcher (R11_BROWSER=webkit) rejects them, which
// crashed this e2e at launch before any test ran. Like salt and every other scene, launch bare on WebKit.
const browser = await (ENGINE === "chromium"
  ? engine.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"] })
  : engine.launch());
const URL_ = (q = "") => `${srv.origin}/tests/v2/vinaya-training/harness/index.html${q}`;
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

const root = (page) => page.locator(".vinaya-training");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, stop) => stop ? `.vinaya-training [data-act="${name}"][data-stop="${stop}"]` : `.vinaya-training [data-act="${name}"]`;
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
const press = (page, mode, name, stop, key) => pressSel(page, mode, selAct(name, stop), key);
const discFill = (page, stop) => page.locator(`[data-part="disc-${stop}"]`).getAttribute("fill");

// Drag a stop button onto the matching visible disc on the board. The drop target is the
// disc group itself, hit-tested by its own bounding box (verified before the drag starts).
async function dragStop(page, stop) {
  const btnLoc = page.locator(selAct("slide", stop));
  await page.locator(".vinaya-training-stage").evaluate((n) => {
    const r = n.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + r.top - 16);
  });
  await page.waitForTimeout(60);
  const pts = await page.evaluate((s) => {
    const centreOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; };
    const btn = document.querySelector(`[data-act="slide"][data-stop="${s}"]`);
    const discEl = document.querySelector(`[data-part="station-${s}"]`);
    if (!btn || !discEl) return null;
    const bc = centreOf(btn), pc = centreOf(discEl);
    const atBtn = document.elementFromPoint(bc.x, bc.y);
    const atDisc = document.elementFromPoint(pc.x, pc.y);
    const bar = document.getElementById("source-bar");
    return {
      btn: bc, disc: pc, vw: window.innerWidth, vh: window.innerHeight,
      barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight,
      btnHit: atBtn === btn || btn.contains(atBtn),
      discHit: atDisc === discEl || discEl.contains(atDisc),
      discHitName: atDisc ? (atDisc.className.baseVal || atDisc.className || atDisc.tagName) : "none",
    };
  }, stop);
  ok(pts, `dragStop(${stop}): button or disc not found`);
  for (const [name, c] of [["button", pts.btn], ["disc", pts.disc]]) {
    ok(c.x >= 0 && c.y >= 0 && c.x <= pts.vw && c.y <= pts.vh, `dragStop(${stop}): ${name} centre (${c.x.toFixed(1)},${c.y.toFixed(1)}) outside viewport ${pts.vw}x${pts.vh}`);
    ok(c.y < pts.barTop, `dragStop(${stop}): ${name} centre y=${c.y.toFixed(1)} at/under source bar top ${pts.barTop.toFixed(1)}`);
  }
  ok(pts.btnHit, `dragStop(${stop}): button centre is covered`);
  ok(pts.discHit, `dragStop(${stop}): disc centre is covered by "${pts.discHitName}", not the visible disc itself`);
  const before = (await history(page)).length;
  await page.mouse.move(pts.btn.x, pts.btn.y);
  await page.mouse.down();
  await page.mouse.move(pts.disc.x, pts.disc.y, { steps: 14 });
  eq(await attr(page, "data-dragging"), "1", `dragStop(${stop}): drag did not lift`);
  eq(await attr(page, "data-drag-over"), stop, `dragStop(${stop}): visible disc itself is not the highlighted drop target`);
  ok(pts.disc.x >= pts.disc.left && pts.disc.x <= pts.disc.right && pts.disc.y >= pts.disc.top && pts.disc.y <= pts.disc.bottom,
    `dragStop(${stop}): drop point is inside the visible disc bounding box`);
  await page.mouse.up();
  ok((await history(page)).length > before, `dragStop(${stop}): drag did not dispatch`);
  eq(await page.locator(`[data-part="station-${stop}"]`).getAttribute("data-on"), "1", `dragStop(${stop}): marker not on disc after drag`);
  eq(await page.locator('[data-part="marker"]').getAttribute("data-marker-on"), stop, `dragStop(${stop}): wooden marker not slid to the disc`);
}

// scrollIntoViewIfNeeded scrolls the MINIMUM amount. Chromium's protocol scroll honours
// scroll-margin-bottom, but WebKit's minimal scroll leaves the element bottom flush with the
// viewport bottom, so a button pushed below the fold by the tall stage ends with its centre
// at/under the fixed source-bar top: a real mouse-down there hits the bar, not the button,
// no drag starts, and data-dragging stays "0". A real user simply scrolls a little further
// until the button centre is above the bar; this does that same extra scroll in ONE computed
// step. It changes no assertion: the drag assertions still require the lift, and the check
// added at the call site refuses a centre that is still at/under the bar.
async function scrollBtnCentreAboveBar(page, sel) {
  await page.evaluate((s) => {
    const bar = document.getElementById("source-bar");
    const el = document.querySelector(s);
    if (!el) return;
    const cur = window.scrollY;
    const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    const r = el.getBoundingClientRect();
    // Document coordinates (scroll-invariant): final rect = doc coordinate - new scrollY.
    const cTop = r.top + cur;
    const cCentre = cTop + r.height / 2;
    const cBottom = r.bottom + cur;
    const EPS = 1; // fallback tiers keep the centre >=1px inside the hard edges
    // Feasible scrollY interval for one preference tier: [lo, hi]. Every tier keeps the
    // centre inside the viewport and strictly above barTop (the dragStop guard's criteria).
    const interval = (bottomLimit, centreTopMin, needTop) => {
      let lo = cCentre - (barTop - EPS);
      if (bottomLimit !== null) lo = Math.max(lo, cBottom - bottomLimit);
      let hi = cCentre - centreTopMin;
      if (needTop) hi = Math.min(hi, cTop);
      return [lo, hi];
    };
    const tiers = [
      interval(barTop - 12, 12, true), // button bottom clears the bar by 12px, button fully on screen
      interval(barTop, EPS, true), // button bottom at the bar top, button fully on screen
      interval(barTop, 8, false), // button bottom at the bar top, button centre >=8px from the top
      interval(barTop, EPS, false), // button bottom at the bar top, button centre >=1px from the top
      interval(null, EPS, false), // centre only: button bottom may pass under the bar, its centre cannot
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
    if (desired === null) return; // no scroll position satisfies even the centre; the call-site check reports it
    desired = Math.max(0, desired);
    if (desired !== cur) window.scrollTo(0, desired);
  }, sel);
}

// The readout block for one stop: claim row plus one row per witness, each bound to its own
// witness and field; no row carries another witness's wording for the same stop.
async function checkStopBlock(page, stopId) {
  const stop = scene.stops.find((s) => s.id === stopId);
  ok(await page.locator(`[data-stop-block="${stopId}"]`).isVisible(), `stop block visible: ${stopId}`);
  const claimT = await page.locator(`[data-stop-claim="${stopId}"]`).innerText();
  ok(claimT.includes(stop.claimSnippet), `${stopId} claim snippet literal`);
  ok(claimT.includes("C11-017-R9-01") && claimT.includes(stop.claimField) && claimT.includes("登錄摘要，非經文逐字"), `${stopId} claim caption bound: ` + claimT.slice(0, 120));
  for (const row of stop.witnesses) {
    const bt = await page.locator(`[data-witness-row="${stopId}:${row.witness}"]`).innerText();
    ok(bt.includes(row.snippet), `${stopId}:${row.witness} row snippet literal`);
    ok(bt.includes(row.witness) && bt.includes(row.field) && bt.includes("C11-017-R9-01") && bt.includes("登錄摘要，非經文逐字"), `${stopId}:${row.witness} caption bound`);
    ok(bt.includes(extras.witnessLabels[row.witness]), `${stopId}:${row.witness} heading is its registry title`);
    eq(bt.split("證據登錄：").length - 1, 1, `${stopId}:${row.witness} cite carries 證據登錄 exactly once (sourceCaption already appends it): ` + bt.slice(0, 160));
    for (const other of stop.witnesses.filter((x) => x.witness !== row.witness)) {
      ok(!bt.includes(other.snippet), `${stopId}:${row.witness} row must not carry ${other.witness} wording`);
    }
  }
  for (const other of scene.stops.filter((s) => s.id !== stopId)) {
    ok(await page.locator(`[data-stop-block="${other.id}"]`).isHidden(), `other stop block hidden: ${other.id}`);
  }
}

const noOverflow = async (page, where) => {
  // Self-diagnosing failure message (the check itself is unchanged): on overflow,
  // name the elements whose rect.right sticks out past innerWidth the most, so the
  // next failure identifies the culprit instead of just the excess in px.
  const o = await page.evaluate(() => {
    const win = window.innerWidth;
    const pseudo = (el, which) => {
      try {
        const c = getComputedStyle(el, which).content;
        return c && c !== "none" ? String(c).slice(0, 24) : "";
      } catch {
        return "";
      }
    };
    const offenders = [];
    for (const el of document.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      const excess = r.right - win;
      if (excess <= 0) continue;
      const cs = getComputedStyle(el);
      offenders.push({
        tag: el.tagName,
        id: el.id || "",
        cls: el.getAttribute("class") || "",
        right: +r.right.toFixed(1),
        width: +r.width.toFixed(1),
        excess: +excess.toFixed(1),
        position: cs.position,
        transform: cs.transform,
        marginRight: cs.marginRight,
        computedWidth: cs.width,
        pseudoBefore: pseudo(el, "::before"),
        pseudoAfter: pseudo(el, "::after"),
      });
    }
    offenders.sort((a, b) => b.excess - a.excess);
    return {
      doc: document.documentElement.scrollWidth,
      body: document.body ? document.body.scrollWidth : null,
      win,
      top: offenders.slice(0, 6),
    };
  });
  ok(o.doc <= o.win, `horizontal overflow at ${where}: doc=${o.doc} body=${o.body} win=${o.win} top6=${JSON.stringify(o.top)}`);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".vinaya-training").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled board and no overflow", async () => {
      eq(await page.locator('section[data-stage="vinaya-training"] .vinaya-training').count(), 1, "one view");
      const t = await visibleText(page);
      ok(t.includes("現代改編／示意"), "modern-adaptation label visible");
      ok(t.includes("示意模型"), "model label visible");
      ok(await page.locator(".vinaya-training button").count() >= 6, "buttons");
      eq(await attr(page, "data-marker"), "");
      eq(await attr(page, "data-tried-count"), "0");
      ok(await page.locator(".vinaya-training-closing").isHidden(), "closing hidden at start");
      for (const s of STOPS) ok(await page.locator(`[data-stop-block="${s}"]`).isHidden(), `stop block hidden at start: ${s}`);
      await noOverflow(page, "start");
    });

    await R.T("paper-cut board art present, decorative layers aria-hidden, no faces or forbidden motifs, stations unobstructed", async () => {
      const layerCheck = await page.evaluate((stops) => {
        const layers = [...document.querySelectorAll(".vinaya-training-stage svg [data-layer]")];
        const stageBox = document.querySelector(".vinaya-training-stage").getBoundingClientRect();
        const stageHtml = document.querySelector(".vinaya-training-stage").innerHTML;
        const visibleParts = stops.flatMap((s) => [`[data-part="station-${s}"]`, `[data-part="disc-${s}"]`])
          .concat(['[data-part="marker"]'])
          .map((sel) => {
            const n = document.querySelector(`.vinaya-training-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          names: layers.map((n) => n.dataset.layer),
          hidden: layers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".vinaya-training-stage .paper-piece").length,
          filters: document.querySelectorAll(".vinaya-training-stage filter").length,
          banned: /(halo|lotus|throne|temple|gold|buddha)/i.test(stageHtml),
          visibleParts,
        };
      }, STOPS);
      ok(layerCheck.names.length >= 3, "expected >= 3 art layers: " + layerCheck.names.join(","));
      ok(layerCheck.hidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 8, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2, "paperDefs filters present");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers acting as buttons)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".vinaya-training [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".vinaya-training [onclick],.vinaya-training [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 6, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: button slides to elapsed, disc click slides to learned, drag slides to ordained`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "slide", "elapsed");
      eq(await attr(page, "data-marker"), "elapsed");
      eq(await attr(page, "data-tried-count"), "1");
      eq(await page.locator('[data-part="station-elapsed"]').getAttribute("data-on"), "1");
      ok((await discFill(page, "elapsed")) !== "#f7ead0", "elapsed disc changed colour");
      eq(await page.locator('[data-part="marker"]').getAttribute("data-marker-on"), "elapsed");
      eq(await page.locator(selAct("slide", "elapsed")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".vinaya-training-caption").innerText()).includes(text.stops.elapsed), "caption names the elapsed position");
      eq(await page.locator('[data-row="elapsed"]').count(), 1, "elapsed readout row");
      eq(await page.locator('[data-row="learned"]').count(), 0, "no learned row yet");
      ok(await page.locator(".vinaya-training-closing").isHidden(), "closing hidden after one position");
      // tapping the visible disc on the board itself
      await page.locator('[data-part="station-learned"]').click();
      eq(await attr(page, "data-marker"), "learned");
      eq(await page.locator('[data-part="station-elapsed"]').getAttribute("data-on"), "0", "elapsed disc released");
      eq(await page.locator('[data-part="station-learned"]').getAttribute("data-on"), "1");
      ok(await page.locator(".vinaya-training-closing").isHidden(), "closing hidden after two positions");
      // drag the ordained button onto the visible ordained disc
      await dragStop(page, "ordained");
      eq(await attr(page, "data-marker"), "ordained");
      eq(await attr(page, "data-all"), "1");
      ok((await page.locator(".vinaya-training-caption").innerText()).includes("都停過了"), "all-positions caption");
      ok(await page.locator(".vinaya-training-closing").isVisible(), "closing visible after all three positions");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout rows per stop and closing show registry text, each bound to its own witness and field", async () => {
      for (const stopId of STOPS) {
        await press(page, "click", "slide", stopId);
        eq(await attr(page, "data-marker"), stopId);
        await checkStopBlock(page, stopId);
      }
      const c = await page.locator(".vinaya-training-closing").innerText();
      for (const hd of [text.sawHeading, text.saidHeading, text.limitsHeading]) ok(c.includes(hd), "missing heading " + hd);
      ok(c.includes(text.diffHeading), "missing differences heading");
      const quotes = await page.locator(".vinaya-training-closing blockquote[data-quote]").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length + scene.claimQuotes.length, "closing shows the six witness quotes plus the claim quotes");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "closing quote not literal: " + q.t);
      }
      eq((await page.locator("[data-differences]").innerText()).trim(), claim.differences, "differences verbatim in closing");
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim in closing");
      { const cap = await page.locator("[data-differences-caption]").innerText(); ok(cap.includes("C11-017-R9-01") && cap.includes("differences") && cap.includes("登錄摘要，非經文逐字"), "differences caption carries the claim id"); }
    });

    await R.T("visible text has no points, money, rewards or timers anywhere", async () => {
      const t = await visibleText(page);
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
      ok(!/%|％/.test(t), "no percentage readout anywhere");
    });

    await R.T("reset clears the marker but keeps history; retry sends it home keeping tried rows; same-stop slide is a no-op", async () => {
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0");
      eq(await attr(page, "data-marker"), "");
      eq(await attr(page, "data-tried-count"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".vinaya-training-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "tried rows cleared");
      eq(await discFill(page, "elapsed"), "#f7ead0", "discs back to free colour");
      await press(page, "click", "slide", "elapsed");
      await press(page, "click", "slide", "learned");
      await press(page, "click", "retry");
      eq(await attr(page, "data-marker"), "", "retry sent the marker home");
      eq(await attr(page, "data-tried-count"), "2", "tried positions kept after retry");
      eq(await page.locator("[data-row]").count(), 2, "two tried rows kept after retry");
      eq(await page.locator('[data-part="station-learned"]').getAttribute("data-on"), "0");
      await press(page, "click", "slide", "elapsed");
      const before = (await history(page)).length;
      await press(page, "click", "slide", "elapsed");
      eq((await history(page)).length, before, "no history entry for a no-op slide");
      ok((await page.locator(".vinaya-training-caption").innerText()).includes("已經停在"), "no-op message");
      await press(page, "click", "slide", "ordained");
      eq(await attr(page, "data-all"), "1", "any order reaches all three positions");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, one stop, complete, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/vinaya-training-390-start.png`, fullPage: true });
        await press(page, "click", "slide", "elapsed"); await page.waitForTimeout(900);
        await page.locator(".vinaya-training-stage").screenshot({ path: `${SHOTS}/vinaya-training-390-one.png` });
        for (const s of ["learned", "ordained"]) await press(page, "click", "slide", s);
        await page.waitForTimeout(900);
        await page.locator(".vinaya-training-stage").screenshot({ path: `${SHOTS}/vinaya-training-390-complete.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/vinaya-training-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/vinaya-training-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/vinaya-training-390-one.png`).size > 3000, "one-stop shot");
        ok(fs.statSync(`${SHOTS}/vinaya-training-390-complete.png`).size > 3000, "complete shot");
        ok(fs.statSync(`${SHOTS}/vinaya-training-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space slides to all three positions; focus ring visible; again resets and refocuses", async () => {
      await press(page, "kbd", "slide", "elapsed", "Enter");
      eq(await attr(page, "data-marker"), "elapsed");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", undefined, "Space");
      eq(await attr(page, "data-marker"), "");
      await press(page, "kbd", "slide", "learned", "Space");
      await press(page, "kbd", "slide", "ordained", "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", undefined, "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "slide" && document.activeElement.dataset.stop === "elapsed"), "focus returns to the first slide button after 'again'");
    });
    await R.T("source control stays reachable and operable mid-game (stand-in button works, game untouched)", async () => {
      await press(page, "click", "slide", "elapsed");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.marker), "elapsed", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("reading events never change game state", async () => {
      const before = JSON.stringify(await page.evaluate(() => window.__h.store.getState().game));
      await page.evaluate(() => window.__h.store.dispatch({ type: "READ_OPEN", id: "E52-PALI" }));
      await page.evaluate(() => window.__h.store.dispatch({ type: "SOURCE_VIEW", id: "E52-DHARM" }));
      eq(JSON.stringify(await page.evaluate(() => window.__h.store.getState().game)), before, "game identical after reading/source events");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const s of STOPS) await page.locator(selAct("slide", s)).tap();
      eq(await attr(page, "data-all"), "1");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".vinaya-training *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".vt-sway")).animationName, markerTr: getComputedStyle(document.querySelector(".vt-marker")).transitionDuration, discTr: getComputedStyle(document.querySelector(".vt-disc")).transitionDuration, calm: document.querySelector(".vinaya-training").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.markerTr, "0s"); eq(anim.discTr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .vinaya-training, html.comfort body .vinaya-training *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .vinaya-training button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 5 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .vinaya-training button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 5, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 7, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(selAct("slide", "elapsed")).tap();
        await page.screenshot({ path: `${SHOTS}/vinaya-training-390-comfort.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/vinaya-training-390-comfort.png`).size > 8000, "comfort shot");
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator(".vt-sway").first().evaluate((n) => getComputedStyle(n).animationName), "vinaya-training-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-training").dataset.calm === "1");
      eq(await page.locator(".vt-sway").first().evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-training").dataset.calm === "0");
      eq(await page.locator(".vt-sway").first().evaluate((n) => getComputedStyle(n).animationName), "vinaya-training-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  // X-2: comfort arriving only via ctx.comfort.on/subscribe (harness ?comfortObj=1 sets the
  // object state with NO html.comfort class) must still resize and calm the scene. The harness
  // chrome buttons are out of scope here: their 56px rule keys on html.comfort only.
  R.group("comfort-object");
  {
    const { ctx, page, errs } = await open(390, { touch: true, query: "?comfortObj=1" });
    await R.T("harness ctx.comfort is an object {on, subscribe} and ctx-only comfort gives scene controls >= 56px, text >= 28px, no animation", async () => {
      const c = await page.evaluate(() => ({ type: typeof window.__h.comfort, isObj: !!window.__h.comfort && typeof window.__h.comfort === "object", on: window.__h.comfort && window.__h.comfort.on, sub: window.__h.comfort && typeof window.__h.comfort.subscribe, hasClass: document.documentElement.classList.contains("comfort") }));
      eq(c.type, "object", "ctx.comfort must be an object, not a boolean (lifecycle.mjs)");
      eq(c.isObj, true, "ctx.comfort is an object");
      eq(c.on, true, "ctx-only comfort object is on");
      eq(c.hasClass, false, "no html.comfort class in this scenario: comfort arrives only via ctx");
      eq(c.sub, "function", "ctx.comfort.subscribe exists");
      eq(await attr(page, "data-comfort"), "1", "view honours ctx.comfort.on without the html class");
      eq(await attr(page, "data-calm"), "1", "ctx-only comfort calms the scene");
      for (const s of STOPS) await page.locator(selAct("slide", s)).tap();
      eq(await attr(page, "data-all"), "1");
      const badBtns = await page.evaluate(() => [...document.querySelectorAll(".vinaya-training button")].filter((n) => { const r = n.getBoundingClientRect(); return r.width && (r.width < 56 - 0.01 || r.height < 56 - 0.01); }).map((n) => n.textContent.trim().slice(0, 12)));
      eq(badBtns.length, 0, "scene buttons < 56px under ctx-only comfort: " + JSON.stringify(badBtns));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".vinaya-training *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, "scene text < 28px under ctx-only comfort: " + smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".vt-sway")).animationName, markerTr: getComputedStyle(document.querySelector(".vt-marker")).transitionDuration }));
      eq(anim.sway, "none", "ctx-only comfort stops the sway");
      eq(anim.markerTr, "0s", "ctx-only comfort stops transitions");
      await noOverflow(page, "comfort-object");
    });
    await R.T("ctx-only comfort toggled live via subscribe (html class never changes) calms, restores, and re-calms the scene", async () => {
      await page.evaluate(() => window.__h.comfort.setObjectOnly(false));
      await page.waitForFunction(() => document.querySelector(".vinaya-training").dataset.comfort === "0" && document.querySelector(".vinaya-training").dataset.calm === "0");
      eq(await page.evaluate(() => document.documentElement.classList.contains("comfort")), false, "html class untouched by ctx-only toggle");
      eq(await page.locator(".vt-sway").first().evaluate((n) => getComputedStyle(n).animationName), "vinaya-training-sway", "sway restored when ctx comfort goes off");
      await page.evaluate(() => window.__h.comfort.setObjectOnly(true));
      await page.waitForFunction(() => document.querySelector(".vinaya-training").dataset.comfort === "1" && document.querySelector(".vinaya-training").dataset.calm === "1");
      eq(await page.locator(".vt-sway").first().evaluate((n) => getComputedStyle(n).animationName), "none", "sway stops again when ctx comfort returns via subscribe");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, instant state change; tap, disc click and drag all work", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".vt-sway")).animationName, markerTr: getComputedStyle(document.querySelector(".vt-marker")).transitionDuration, discTr: getComputedStyle(document.querySelector(".vt-disc")).transitionDuration, calm: document.querySelector(".vinaya-training").dataset.calm }));
      eq(a.sway, "none"); eq(a.markerTr, "0s"); eq(a.discTr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("slide", "elapsed")).tap();
      ok((await discFill(page, "elapsed")) !== "#f7ead0", "disc changed at once");
      eq(await page.locator('[data-part="station-elapsed"]').getAttribute("data-on"), "1");
      await page.locator('[data-part="station-learned"]').click();
      eq(await attr(page, "data-marker"), "learned");
      await dragStop(page, "ordained");
      eq(await attr(page, "data-all"), "1");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/vinaya-training-390-reduced.png`, fullPage: true }); ok(fs.statSync(`${SHOTS}/vinaya-training-390-reduced.png`).size > 8000, "reduced shot"); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway runs in normal motion; dropping the button away from its disc slides nothing and says so", async () => {
      eq(await page.locator(".vt-sway").first().evaluate((n) => getComputedStyle(n).animationName), "vinaya-training-sway");
      const btn = page.locator(selAct("slide", "elapsed"));
      await btn.scrollIntoViewIfNeeded();
      await scrollBtnCentreAboveBar(page, `[data-act="slide"][data-stop="elapsed"]`);
      const c = await btn.boundingBox();
      ok(c, "button bounding box");
      const centre = await page.evaluate((s) => {
        const n = document.querySelector(s);
        const b = n.getBoundingClientRect();
        const bar = document.getElementById("source-bar");
        const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return { y: b.top + b.height / 2, barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight, hit: t === n || n.contains(t) };
      }, `[data-act="slide"][data-stop="elapsed"]`);
      ok(centre.y < centre.barTop && centre.hit, `normal-motion drag: elapsed button centre y=${centre.y.toFixed(1)} must be above the fixed source bar top (${centre.barTop.toFixed(1)}) and hit-testable, so a real mouse-down lands on the button`);
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 70, c.y + c.height / 2 + 50, { steps: 8 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted");
      ok(await btn.evaluate((n) => n.classList.contains("is-dragging")), "button lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0");
      eq(await attr(page, "data-marker"), "", "nothing slid by a drop elsewhere");
      ok((await page.locator(".vinaya-training-caption").innerText()).includes("還沒有滑到"), "dropped-away message");
      await page.mouse.move(10, 10);
      await page.waitForTimeout(50);
    });
    await R.T("dragging onto the matching visible disc slides the marker there (normal motion)", async () => {
      await dragStop(page, "elapsed");
      eq(await attr(page, "data-marker"), "elapsed");
    });
    await ctx.close();
  }

  // T-2: the drag drop target and the station click target are the same element (the station
  // group). A drop on the station ring -- inside the station bbox but outside the inner disc
  // bbox -- must highlight the station and slide, exactly like clicking the station there.
  R.group("drag-station-target");
  {
    const { ctx, page, errs } = await open(1440, { touch: false });
    await R.T("dropping on the station ring (inside station bbox, outside disc bbox) slides like clicking the station", async () => {
      await page.locator(".vinaya-training-stage").evaluate((n) => {
        const r = n.getBoundingClientRect();
        window.scrollTo(0, window.scrollY + r.top - 16);
      });
      await page.waitForTimeout(60);
      await scrollBtnCentreAboveBar(page, `[data-act="slide"][data-stop="elapsed"]`);
      const pts = await page.evaluate((s) => {
        const btn = document.querySelector(`[data-act="slide"][data-stop="${s}"]`);
        const station = document.querySelector(`[data-part="station-${s}"]`);
        const disc = document.querySelector(`[data-part="disc-${s}"]`);
        const b = btn.getBoundingClientRect(), st = station.getBoundingClientRect(), di = disc.getBoundingClientRect();
        const atBtn = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        const bar = document.getElementById("source-bar");
        return {
          btn: { x: b.left + b.width / 2, y: b.top + b.height / 2 },
          target: { x: st.right - 2, y: st.top + st.height / 2 },
          station: { left: st.left, right: st.right, top: st.top, bottom: st.bottom },
          disc: { left: di.left, right: di.right, top: di.top, bottom: di.bottom },
          vw: window.innerWidth, vh: window.innerHeight,
          barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight,
          btnHit: atBtn === btn || btn.contains(atBtn),
        };
      }, "elapsed");
      const inStation = pts.target.x >= pts.station.left && pts.target.x <= pts.station.right && pts.target.y >= pts.station.top && pts.target.y <= pts.station.bottom;
      const inDisc = pts.target.x >= pts.disc.left && pts.target.x <= pts.disc.right && pts.target.y >= pts.disc.top && pts.target.y <= pts.disc.bottom;
      ok(inStation, "drop point is inside the station bounding box");
      ok(!inDisc, "drop point is genuinely outside the inner disc bounding box (ring area only)");
      ok(pts.btn.x >= 0 && pts.btn.y >= 0 && pts.btn.x <= pts.vw && pts.btn.y <= pts.vh && pts.btn.y < pts.barTop, "elapsed button centre in viewport and above the source bar");
      ok(pts.btnHit, "elapsed button centre is hit-testable (not covered, e.g. by the fixed source bar)");
      ok(pts.target.x >= 0 && pts.target.x <= pts.vw && pts.target.y >= 0 && pts.target.y <= pts.vh && pts.target.y < pts.barTop, "ring drop point in viewport and above the source bar");
      const before = (await history(page)).length;
      await page.mouse.move(pts.btn.x, pts.btn.y);
      await page.mouse.down();
      await page.mouse.move(pts.target.x, pts.target.y, { steps: 14 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted");
      eq(await attr(page, "data-drag-over"), "elapsed", "station (not just the inner disc) is the highlighted drop target");
      await page.mouse.up();
      ok((await history(page)).length > before, "ring drop dispatched");
      eq(await attr(page, "data-marker"), "elapsed", "marker rests on elapsed after a ring-area drop");
    });
    await R.T("keyboard activation after a synthetic mouse drag that generated no click is not swallowed", async () => {
      await page.locator(selAct("slide", "learned")).scrollIntoViewIfNeeded();
      await scrollBtnCentreAboveBar(page, `[data-act="slide"][data-stop="learned"]`);
      await page.evaluate(() => {
        const btn = document.querySelector('[data-act="slide"][data-stop="learned"]');
        const b = btn.getBoundingClientRect();
        const x = b.left + b.width / 2, y = b.top + b.height / 2;
        // A completed mouse drag with no following click (no pointer capture on the mouse
        // path, up away from the button): this used to leave swallowClick armed forever.
        btn.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0, buttons: 1, clientX: x, clientY: y }));
        window.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, button: 0, buttons: 1, clientX: x + 80, clientY: y + 40 }));
        window.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, button: 0, buttons: 0, clientX: x + 80, clientY: y + 40 }));
      });
      eq(await attr(page, "data-dragging"), "0", "synthetic drag ended");
      eq(await attr(page, "data-marker"), "elapsed", "synthetic drag dropped away from its disc: nothing slid");
      ok((await page.locator(".vinaya-training-caption").innerText()).includes("還沒有滑到"), "dropped-away message");
      await press(page, "kbd", "slide", "learned", "Enter");
      eq(await attr(page, "data-marker"), "learned", "keyboard Enter after the click-less drag slides (swallow was reset, not stale)");
    });
    await R.T("zero console errors in drag-station-target", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "slide", "elapsed"); await press(page, "click", "slide", "learned");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes(text.stops.elapsed) && ann[1].includes(text.stops.learned), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet slide sound per new slide, with a caption for it", async () => {
      await press(o.page, "click", "slide", "elapsed");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "slide"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".vinaya-training-caption").innerText()).includes(text.sound.slide), "sound caption");
      await press(o.page, "click", "slide", "elapsed");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "slide", "ordained");
      eq(await attr(s.page, "data-marker"), "ordained");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".vinaya-training").count(), 0, ".vinaya-training removed");
      eq(await page.locator('section[data-stage="vinaya-training"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const s of ["elapsed", "learned"]) await page.locator(selAct("slide", s)).click();
      await page.locator(selAct("retry")).click();
      await page.locator(selAct("reset")).click();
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
      await press(page, "click", "slide", "elapsed");
      eq(await attr(page, "data-marker"), "elapsed", "state survives in the store and the new view shows it");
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
      for (const n of document.querySelectorAll(".vinaya-training *")) {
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
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "slide", "elapsed");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} elapsed contrast: ${JSON.stringify(bad)}`);
        await press(page, "click", "slide", "learned");
        await press(page, "click", "slide", "ordained");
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
