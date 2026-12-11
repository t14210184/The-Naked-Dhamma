// Browser tests for the vinaya-retreat scene, using a contract-only harness (tests/v2/vinaya-retreat/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/vinaya-retreat/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/vinaya-retreat.scene.mjs";
import { PLACES } from "../../../runtime/stages/vinaya-retreat.mjs";
import { pick, ENGINE } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-vinaya-retreat";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-014-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
// The sandbox flags are Chromium-only: the WebKit launcher (R11_BROWSER=webkit) rejects them, which
// crashed this e2e at launch before any test ran. Like vinaya-sima and every other scene, launch bare on WebKit.
const browser = await (ENGINE === "chromium"
  ? engine.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"] })
  : engine.launch());
const URL_ = (q = "") => `${srv.origin}/tests/v2/vinaya-retreat/harness/index.html${q}`;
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

const root = (page) => page.locator(".vinaya-retreat");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, place) => place ? `.vinaya-retreat [data-act="${name}"][data-place="${place}"]` : `.vinaya-retreat [data-act="${name}"]`;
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
const press = (page, mode, name, place, key) => pressSel(page, mode, selAct(name, place), key);
const markerT = (page) => page.locator('[data-part="marker"]').getAttribute("data-t");
const zoneOccupied = (page, place) => page.locator(`[data-part="zone-${place}"]`).getAttribute("data-occupied");

// Drag a place button onto the matching visible plot on the map. The drop target is the
// plot group itself, hit-tested by its own bounding box (verified before the drag starts).
async function dragPlace(page, place) {
  await page.locator(".vinaya-retreat-stage").evaluate((n) => {
    const r = n.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + r.top - 16);
  });
  await page.waitForTimeout(60);
  const pts = await page.evaluate((p) => {
    const centreOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; };
    const btn = document.querySelector(`[data-act="place"][data-place="${p}"]`);
    const zoneEl = document.querySelector(`[data-part="zone-${p}"]`);
    if (!btn || !zoneEl) return null;
    const bc = centreOf(btn), pc = centreOf(zoneEl);
    const atBtn = document.elementFromPoint(bc.x, bc.y);
    const atZone = document.elementFromPoint(pc.x, pc.y);
    const bar = document.getElementById("source-bar");
    return {
      btn: bc, zone: pc, vw: window.innerWidth, vh: window.innerHeight,
      barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight,
      btnHit: atBtn === btn || btn.contains(atBtn),
      zoneHit: atZone === zoneEl || zoneEl.contains(atZone),
      zoneHitName: atZone ? (atZone.className.baseVal || atZone.className || atZone.tagName) : "none",
    };
  }, place);
  ok(pts, `dragPlace(${place}): button or plot not found`);
  for (const [name, c] of [["button", pts.btn], ["plot", pts.zone]]) {
    ok(c.x >= 0 && c.y >= 0 && c.x <= pts.vw && c.y <= pts.vh, `dragPlace(${place}): ${name} centre (${c.x.toFixed(1)},${c.y.toFixed(1)}) outside viewport ${pts.vw}x${pts.vh}`);
    ok(c.y < pts.barTop, `dragPlace(${place}): ${name} centre y=${c.y.toFixed(1)} at/under source bar top ${pts.barTop.toFixed(1)}`);
  }
  ok(pts.btnHit, `dragPlace(${place}): button centre is covered`);
  ok(pts.zoneHit, `dragPlace(${place}): plot centre is covered by "${pts.zoneHitName}", not the visible plot itself`);
  const before = (await history(page)).length;
  await page.mouse.move(pts.btn.x, pts.btn.y);
  await page.mouse.down();
  await page.mouse.move(pts.zone.x, pts.zone.y, { steps: 14 });
  eq(await attr(page, "data-dragging"), "1", `dragPlace(${place}): drag did not lift`);
  eq(await attr(page, "data-drag-over"), place, `dragPlace(${place}): visible plot itself is not the highlighted drop target`);
  ok(pts.zone.x >= pts.zone.left && pts.zone.x <= pts.zone.right && pts.zone.y >= pts.zone.top && pts.zone.y <= pts.zone.bottom,
    `dragPlace(${place}): drop point is inside the visible plot bounding box`);
  await page.mouse.up();
  ok((await history(page)).length > before, `dragPlace(${place}): drag did not dispatch`);
  eq(await zoneOccupied(page, place), "1", `dragPlace(${place}): marker not on the plot after drag`);
}

// scrollIntoViewIfNeeded scrolls the MINIMUM amount. Chromium's protocol scroll honours
// scroll-margin-bottom, but WebKit's minimal scroll leaves the element bottom flush with the
// viewport bottom, so a place button pushed below the fold by the tall stage (the near button
// in the normal-motion drag below, the only retreat drag that does not first scroll the stage
// into view) ends with its centre at/under the fixed source-bar top: a real mouse-down there
// hits the bar, not the button, no drag starts, and data-dragging stays "0". A real user simply
// scrolls a little further until the button centre is above the bar; this does that same extra
// scroll in ONE computed step (kalama/mindfulness precedent). It changes no assertion: the drag
// assertions still require the lift, and the check added at the call site refuses a centre that
// is still at/under the bar.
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
    // centre inside the viewport and strictly above barTop (the dragPlace guard's criteria).
    const interval = (bottomLimit, centreTopMin, needBtnTop) => {
      let lo = cCentre - (barTop - EPS);
      if (bottomLimit !== null) lo = Math.max(lo, cBottom - bottomLimit);
      let hi = cCentre - centreTopMin;
      if (needBtnTop) hi = Math.min(hi, cTop);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".vinaya-retreat").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled map and no overflow", async () => {
      eq(await page.locator('section[data-stage="vinaya-retreat"] .vinaya-retreat').count(), 1, "one view");
      const t = await visibleText(page);
      ok(t.includes("現代改編／示意"), "modern-adaptation label visible");
      ok(t.includes("示意模型"), "model label visible");
      ok(await page.locator(".vinaya-retreat button").count() >= 5, "buttons");
      eq(await attr(page, "data-place"), "");
      eq(await attr(page, "data-both"), "0");
      ok(await page.locator(".vinaya-retreat-closing").isHidden(), "closing hidden at start");
      ok(await page.locator("[data-statement-block]").isHidden(), "statement hidden before both plots are tried");
      for (const wid of scene.witnessesShown) ok(await page.locator(`[data-witness-block="${wid}"]`).isHidden(), `witness block hidden at start: ${wid}`);
      const art = await page.evaluate(() => {
        const stage = document.querySelector(".vinaya-retreat-stage");
        const html = stage.innerHTML;
        const parts = ["zone-near", "zone-far", "monks-residence", "marker", "start-mat"].map((name) => {
          const n = document.querySelector(`[data-part="${name}"]`);
          const r = n ? n.getBoundingClientRect() : null;
          const b = stage.getBoundingClientRect();
          return { name, ok: !!(r && r.width > 0 && r.height > 0 && r.right > b.left && r.left < b.right) };
        });
        return { parts, banned: /(halo|lotus|throne|temple|gold|buddha)/i.test(html), faces: html.includes("<circle") && /eye|mouth|face/i.test(html) };
      });
      for (const p of art.parts) ok(p.ok, `map part visible: ${p.name}`);
      eq(art.banned, false, "no forbidden motifs in stage art");
      eq(art.faces, false, "no face features in stage art");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers acting as buttons)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".vinaya-retreat [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".vinaya-retreat [onclick],.vinaya-retreat [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 5, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: button places near, drag places far: both tried, closing shows`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "place", "near");
      eq(await attr(page, "data-place"), "near");
      eq(await attr(page, "data-outcome"), "near");
      eq(await zoneOccupied(page, "near"), "1");
      eq(await zoneOccupied(page, "far"), "0");
      ok((await markerT(page)).includes("88px"), "marker moved to the near plot: " + (await markerT(page)));
      eq(await page.locator(selAct("place", "near")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".vinaya-retreat-caption").innerText()).includes("靠近比丘住處"), "caption: near plot");
      eq(await page.locator('[data-row="near"]').count(), 1, "near readout row");
      eq(await page.locator('[data-row="far"]').count(), 0, "no far row yet");
      ok(await page.locator(".vinaya-retreat-closing").isHidden(), "closing hidden after one plot");
      ok(await page.locator("[data-statement-block]").isHidden(), "statement still hidden after one plot");
      // drag the far button onto the visible far plot
      await dragPlace(page, "far");
      eq(await attr(page, "data-place"), "far");
      eq(await attr(page, "data-both"), "1");
      eq(await attr(page, "data-outcome"), "far");
      ok((await markerT(page)).includes("-88px"), "marker moved to the far plot: " + (await markerT(page)));
      ok((await page.locator(".vinaya-retreat-caption").innerText()).includes("離得遠的空地"), "caption: far plot");
      ok(await page.locator(".vinaya-retreat-closing").isVisible(), "closing visible after both plots");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout and closing show the statement and per-witness registry text, each bound to its own witness and field", async () => {
      const st = await page.locator("[data-statement-quote]").innerText();
      ok(st.includes(claim.statement), "statement block shows the registry statement verbatim");
      ok(st.includes("C11-014-R9-01") && st.includes("statement") && st.includes("登錄摘要，非經文逐字"), "statement caption: " + st.slice(0, 120));
      for (const wid of scene.witnessesShown) {
        const block = page.locator(`[data-witness-block="${wid}"]`);
        ok(await block.isVisible(), `witness block visible: ${wid}`);
        const bt = await block.innerText();
        const card = extras.witnessCards[wid];
        ok(bt.includes(card.snippet), `${wid} card snippet literal`);
        ok(bt.includes(wid) && bt.includes(card.field) && bt.includes("C11-014-R9-01") && bt.includes("登錄摘要，非經文逐字"), `${wid} caption bound`);
        ok(bt.includes(extras.witnessLabels[wid]), `${wid} heading is its registry title`);
        const citeText = await page.locator(`[data-witness-block="${wid}"] cite`).innerText();
        eq(citeText.split("證據登錄：").length - 1, 1, `${wid} witness cite carries 證據登錄： exactly once (sourceCaption already appends it): ${citeText}`);
        for (const other of scene.witnessesShown.filter((x) => x !== wid)) {
          ok(!bt.includes(extras.witnessCards[other].snippet), `${wid} block must not carry ${other} wording`);
        }
      }
      const c = await page.locator(".vinaya-retreat-closing").innerText();
      for (const hd of [text.sawHeading, text.saidHeading, text.limitsHeading]) ok(c.includes(hd), "missing heading " + hd);
      const quotes = await page.locator(".vinaya-retreat-closing blockquote[data-quote]").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite") ? b.querySelector("cite").textContent : "" })));
      eq(quotes.length, scene.quotes.length + 1, "closing shows the six witness quotes plus the statement");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "closing quote not literal: " + q.t);
        if (q.who !== "claim") eq(q.cite.split("證據登錄：").length - 1, 1, `closing ${q.who} witness cite carries 證據登錄： exactly once: ${q.cite}`);
      }
      eq((await page.locator("[data-differences]").innerText()).trim(), claim.differences, "differences verbatim in closing");
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim in closing");
    });

    await R.T("visible text has no points, money, rewards or timers anywhere", async () => {
      const t = await visibleText(page);
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("reset clears the marker but keeps history; retry keeps tried plots; same-plot place is a no-op; map plot click places", async () => {
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-both"), "0");
      eq(await attr(page, "data-place"), "");
      eq(await zoneOccupied(page, "near"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".vinaya-retreat-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "place", "far");
      await press(page, "click", "retry");
      eq(await attr(page, "data-place"), "", "retry lifts the marker");
      eq(await page.locator('[data-row="far"]').count(), 1, "far remembered after retry");
      // tapping the visible near plot on the map itself places the marker there
      await page.locator('[data-part="zone-near"]').click();
      eq(await attr(page, "data-place"), "near");
      eq(await attr(page, "data-both"), "1", "far then near (via map plot) also reaches both");
      const before = (await history(page)).length;
      await press(page, "click", "place", "near");
      eq((await history(page)).length, before, "no history entry for a no-op place");
      ok((await page.locator(".vinaya-retreat-caption").innerText()).includes("已經在靠近比丘住處的空地"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, near, complete, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/vinaya-retreat-390-start.png`, fullPage: true });
        await press(page, "click", "place", "near"); await page.waitForTimeout(900);
        await page.locator(".vinaya-retreat-stage").screenshot({ path: `${SHOTS}/vinaya-retreat-390-near.png` });
        await press(page, "click", "place", "far");
        await page.waitForTimeout(900);
        await page.locator(".vinaya-retreat-stage").screenshot({ path: `${SHOTS}/vinaya-retreat-390-complete.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/vinaya-retreat-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/vinaya-retreat-390-start.png`).size > 12000, "start shot");
        ok(fs.statSync(`${SHOTS}/vinaya-retreat-390-near.png`).size > 5000, "near shot");
        ok(fs.statSync(`${SHOTS}/vinaya-retreat-390-complete.png`).size > 5000, "complete shot");
        ok(fs.statSync(`${SHOTS}/vinaya-retreat-390-closing.png`).size > 12000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space places near then far, retry works; focus ring visible; again resets and refocuses", async () => {
      await press(page, "kbd", "place", "near", "Enter");
      eq(await attr(page, "data-place"), "near");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", undefined, "Space");
      eq(await attr(page, "data-place"), "");
      await press(page, "kbd", "place", "far", "Space");
      eq(await attr(page, "data-both"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "place", "near", "Enter");
      eq(await attr(page, "data-place"), "near", "switching plot directly works from the keyboard");
      await press(page, "kbd", "again", undefined, "Enter");
      eq(await attr(page, "data-both"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "place" && document.activeElement.dataset.place === "near"), "focus returns to the near place button after 'again'");
    });
    await R.T("source control stays reachable and operable mid-game (stand-in button works, game untouched)", async () => {
      await press(page, "click", "place", "near");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.place), "near", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("reading events never change game state", async () => {
      const before = JSON.stringify(await page.evaluate(() => window.__h.store.getState().game));
      await page.evaluate(() => window.__h.store.dispatch({ type: "READ_OPEN", id: "E49-PALI" }));
      await page.evaluate(() => window.__h.store.dispatch({ type: "SOURCE_VIEW", id: "E49-DHARM" }));
      eq(JSON.stringify(await page.evaluate(() => window.__h.store.getState().game)), before, "game identical after reading/source events");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const p of PLACES) await page.locator(selAct("place", p)).tap();
      eq(await attr(page, "data-both"), "1");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".vinaya-retreat *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".vr-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-part="marker"]')).transitionDuration, calm: document.querySelector(".vinaya-retreat").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .vinaya-retreat, html.comfort body .vinaya-retreat *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .vinaya-retreat button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 5 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .vinaya-retreat button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 5, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(selAct("place", "near")).tap();
        await page.screenshot({ path: `${SHOTS}/vinaya-retreat-390-comfort.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/vinaya-retreat-390-comfort.png`).size > 8000, "comfort shot");
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene, and toggling back restores it", async () => {
      eq(await page.evaluate(() => typeof window.__h.comfort), "object", "harness comfort is an object {on}, not a boolean (lifecycle.mjs contract)");
      eq(await page.evaluate(() => window.__h.comfort.on), false, "harness comfort.on is live and false at start");
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator(".vr-sway").first().evaluate((n) => getComputedStyle(n).animationName), "vinaya-retreat-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-retreat").dataset.calm === "1");
      eq(await page.evaluate(() => window.__h.comfort.on), true, "harness comfort.on follows the live comfort class");
      eq(await page.locator(".vr-sway").first().evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-retreat").dataset.calm === "0");
      eq(await page.evaluate(() => window.__h.comfort.on), false, "harness comfort.on follows the comfort class back off");
      eq(await page.locator(".vr-sway").first().evaluate((n) => getComputedStyle(n).animationName), "vinaya-retreat-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, instant state change; tap, map plot click and drag all work", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".vr-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-part="marker"]')).transitionDuration, calm: document.querySelector(".vinaya-retreat").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("place", "near")).tap();
      ok((await markerT(page)).includes("88px"), "marker moved at once");
      await page.locator('[data-part="zone-far"]').click();
      eq(await attr(page, "data-both"), "1", "both plots tried under reduced motion");
      await dragPlace(page, "near");
      eq(await attr(page, "data-place"), "near");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/vinaya-retreat-390-reduced.png`, fullPage: true }); ok(fs.statSync(`${SHOTS}/vinaya-retreat-390-reduced.png`).size > 8000, "reduced shot"); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway runs in normal motion; dropping the button away from its plot places nothing and says so", async () => {
      eq(await page.locator(".vr-sway").first().evaluate((n) => getComputedStyle(n).animationName), "vinaya-retreat-sway");
      const btn = page.locator(selAct("place", "near"));
      await btn.scrollIntoViewIfNeeded();
      await scrollBtnCentreAboveBar(page, `[data-act="place"][data-place="near"]`);
      const c = await btn.boundingBox();
      const centre = await page.evaluate((s) => {
        const n = document.querySelector(s);
        const b = n.getBoundingClientRect();
        const bar = document.getElementById("source-bar");
        const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return { y: b.top + b.height / 2, barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight, hit: t === n || n.contains(t) };
      }, `[data-act="place"][data-place="near"]`);
      ok(centre.y < centre.barTop && centre.hit, `normal-motion drag: near button centre y=${centre.y.toFixed(1)} must be above the fixed source bar top (${centre.barTop.toFixed(1)}) and hit-testable, so a real mouse-down lands on the button`);
      ok(c, "button bounding box");
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 70, c.y + c.height / 2 + 50, { steps: 8 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted");
      ok(await btn.evaluate((n) => n.classList.contains("is-dragging")), "button lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0");
      eq(await attr(page, "data-place"), "", "nothing placed by a drop elsewhere");
      ok((await page.locator(".vinaya-retreat-caption").innerText()).includes("還沒有拖到"), "dropped-away message");
      await page.mouse.move(10, 10);
      await page.waitForTimeout(50);
    });
    await R.T("dragging onto the matching visible plot places the marker (normal motion)", async () => {
      await dragPlace(page, "near");
      eq(await attr(page, "data-place"), "near");
    });
    await ctx.close();
  }

  R.group("drag-then-keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("a real pointer drag released off the plots places nothing, and the following keyboard and click activations both register", async () => {
      const btn = page.locator(selAct("place", "near"));
      await btn.scrollIntoViewIfNeeded();
      await scrollBtnCentreAboveBar(page, `[data-act="place"][data-place="near"]`);
      const c = await btn.boundingBox();
      ok(c, "near button boundingBox");
      const centre = await page.evaluate((s) => {
        const n = document.querySelector(s);
        const b = n.getBoundingClientRect();
        const bar = document.getElementById("source-bar");
        const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return { y: b.top + b.height / 2, barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight, hit: t === n || n.contains(t) };
      }, `[data-act="place"][data-place="near"]`);
      ok(centre.y < centre.barTop && centre.hit, `drag-then-keyboard: near button centre y=${centre.y.toFixed(1)} must be above the fixed source bar top (${centre.barTop.toFixed(1)}) and hit-testable, so a real mouse-down lands on the button`);
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 70, c.y + c.height / 2 + 50, { steps: 8 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended");
      eq(await attr(page, "data-place"), "", "drop away from the plots places nothing");
      ok((await page.locator(".vinaya-retreat-caption").innerText()).includes("還沒有拖到"), "dropped-away message");
      await press(page, "kbd", "place", "far", "Enter");
      eq(await attr(page, "data-place"), "far", "keyboard Enter immediately after the drag registers (a stale swallow would eat it)");
      await press(page, "click", "place", "near");
      eq(await attr(page, "data-place"), "near", "a real click after the drag + keyboard still registers");
      eq(await attr(page, "data-both"), "1");
    });
    await R.T("a completed pointer drag that generated no click leaves no stale swallow: keyboard Space and a following click both register", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-place"), "");
      await page.locator(selAct("place", "far")).scrollIntoViewIfNeeded();
      const pt = await page.evaluate(() => {
        const btn = document.querySelector('[data-act="place"][data-place="far"]');
        const b = btn.getBoundingClientRect();
        const x = b.left + b.width / 2, y = b.top + b.height / 2;
        // A completed pointer drag with no following click (synthetic events generate
        // none): this used to leave swallowClick armed forever, so the next keyboard
        // activation was swallowed.
        btn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 77, button: 0, buttons: 1, clientX: x, clientY: y }));
        window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 77, buttons: 1, clientX: x + 80, clientY: y + 40 }));
        return { x, y };
      });
      eq(await attr(page, "data-dragging"), "1", "synthetic drag lifted");
      await page.evaluate((p) => window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 77, button: 0, buttons: 0, clientX: p.x + 80, clientY: p.y + 40 })), pt);
      eq(await attr(page, "data-dragging"), "0", "synthetic drag ended");
      eq(await attr(page, "data-place"), "", "synthetic drag dropped away from the plots: nothing placed");
      ok((await page.locator(".vinaya-retreat-caption").innerText()).includes("還沒有拖到"), "dropped-away message");
      await press(page, "kbd", "place", "near", "Space");
      eq(await attr(page, "data-place"), "near", "keyboard Space after the click-less drag registers (swallow was reset, not stale)");
      await press(page, "click", "place", "far");
      eq(await attr(page, "data-place"), "far", "a real click after the click-less drag + keyboard still registers");
      eq(await attr(page, "data-both"), "1");
    });
    await R.T("a cancelled pointer drag (pointercancel, a non-click completion) resets the swallow: keyboard and click both register after it", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-place"), "");
      const pt = await page.evaluate(() => {
        const btn = document.querySelector('[data-act="place"][data-place="near"]');
        const b = btn.getBoundingClientRect();
        const x = b.left + b.width / 2, y = b.top + b.height / 2;
        btn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 78, button: 0, buttons: 1, clientX: x, clientY: y }));
        window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 78, buttons: 1, clientX: x + 70, clientY: y + 30 }));
        return { x, y };
      });
      eq(await attr(page, "data-dragging"), "1", "synthetic drag lifted before cancel");
      await page.evaluate((p) => window.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true, pointerId: 78, buttons: 0, clientX: p.x + 70, clientY: p.y + 30 })), pt);
      eq(await attr(page, "data-dragging"), "0", "cancelled drag ended");
      eq(await attr(page, "data-place"), "", "cancelled drag places nothing");
      await press(page, "kbd", "place", "far", "Enter");
      eq(await attr(page, "data-place"), "far", "keyboard Enter after the cancelled drag registers (swallow reset on cancel, not stale)");
      await press(page, "click", "place", "near");
      eq(await attr(page, "data-place"), "near", "a real click after the cancelled drag + keyboard still registers");
      eq(await attr(page, "data-both"), "1");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "place", "near"); await press(page, "click", "place", "far");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("靠近比丘住處") && ann[1].includes("離得遠的空地"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new place, with a caption for it", async () => {
      await press(o.page, "click", "place", "near");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".vinaya-retreat-caption").innerText()).includes(text.sound.place), "sound caption");
      await press(o.page, "click", "place", "near");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "place", "far");
      eq(await attr(s.page, "data-place"), "far");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".vinaya-retreat").count(), 0, ".vinaya-retreat removed");
      eq(await page.locator('section[data-stage="vinaya-retreat"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const p of PLACES) await page.locator(selAct("place", p)).click();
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
      await press(page, "click", "place", "near");
      eq(await attr(page, "data-place"), "near", "state survives in the store and the new view shows it");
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
      // Rendered SVG <text> is measured too (it used to be excluded wholesale): its
      // foreground is its actual computed fill, and its background is what is actually
      // painted under sampled points of the text -- the hit-tested layers below the text
      // in paint order (document order), composited over the HTML ancestor background.
      // Layers painted over the text are occluders, not its background, and are excluded.
      const paintOf = (el) => {
        const cs = getComputedStyle(el);
        const isSvgShape = el instanceof SVGElement && /^(rect|circle|ellipse|path|polygon|polyline|line)$/i.test(el.tagName);
        if (isSvgShape) {
          const fill = parseRgb(cs.fill);
          const col = fill && fill[3] > 0 ? fill : parseRgb(cs.stroke);
          if (!col || col[3] <= 0) return null;
          const op = parseFloat(cs.opacity);
          return [col[0], col[1], col[2], col[3] * (Number.isFinite(op) ? op : 1)];
        }
        if (el instanceof SVGElement) return null; // svg root / g / defs / text: no own painted area
        const bgc = parseRgb(cs.backgroundColor);
        return bgc && bgc[3] > 0 ? bgc : null;
      };
      const svgBgAt = (textEl, x, y) => {
        const layers = [];
        let covered = 0;
        for (const cand of document.elementsFromPoint(x, y)) {
          if (cand === textEl) continue;
          if (!(textEl.compareDocumentPosition(cand) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
          const p = paintOf(cand);
          if (!p) continue;
          layers.push(p);
          covered = covered + p[3] * (1 - covered);
          if (covered >= 1) break;
        }
        let bg = effectiveBg(textEl);
        for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg);
        return bg;
      };
      const bad = [];
      let svgTextChecked = 0;
      for (const n of document.querySelectorAll(".vinaya-retreat *")) {
        if (n.closest("style") || n.closest("[hidden]")) continue;
        const inSvg = !!n.closest("svg");
        const isSvgText = inSvg && String(n.tagName).toLowerCase() === "text";
        if (inSvg && !isSvgText) continue;
        const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(n);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        if (isSvgText) {
          svgTextChecked++;
          const fg = parseRgb(cs.fill);
          if (!fg || fg[3] <= 0) { bad.push(`svg text unmeasurable fill "${cs.fill}" "${n.textContent.trim().slice(0, 12)}"`); continue; }
          try { n.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); } catch { /* sampling below still uses the live box */ }
          const r = n.getBoundingClientRect();
          if (!r.width || !r.height) { bad.push(`svg text has no rendered box "${n.textContent.trim().slice(0, 12)}"`); continue; }
          for (const frac of [0.3, 0.5, 0.7]) {
            const bg = svgBgAt(n, r.left + r.width * frac, r.top + r.height / 2);
            const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
            if (cr < 4.5) bad.push(`svg text ${cr.toFixed(2)}:1 fill=rgb(${fg.slice(0, 3).join(",")}) bg=rgb(${bg.slice(0, 3).map((v) => Math.round(v)).join(",")}) @${frac} "${n.textContent.trim().slice(0, 12)}"`);
          }
          continue;
        }
        const fg = parseRgb(cs.color);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) bad.push(`${n.tagName}.${n.className} ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      if (svgTextChecked === 0) bad.push("no rendered svg text was contrast-checked");
      return bad;
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "place", "near");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} near contrast: ${JSON.stringify(bad)}`);
        await press(page, "click", "place", "far");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} far/closing contrast: ${JSON.stringify(bad)}`);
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
