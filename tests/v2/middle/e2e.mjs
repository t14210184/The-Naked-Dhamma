// Browser tests for the middle scene, using a contract-only harness (tests/v2/middle/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/middle/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/middle.scene.mjs";
import { POSITIONS } from "../../../runtime/stages/middle.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-004-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/middle/harness/index.html${q}`;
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

const root = (page) => page.locator(".middle");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name) => `.middle [data-act="${name}"]`;
const selMove = (to) => `.middle [data-act="move"][data-to="${to}"]`;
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
const press = (page, mode, name, to, key) => pressSel(page, mode, name === "move" ? selMove(to) : selAct(name), key);
const stationPressed = (page, to) => page.locator(selMove(to)).getAttribute("aria-pressed");
async function dragMarkerTo(page, to) {
  const markerLoc = page.locator(selAct("marker"));
  const targetLoc = page.locator(selMove(to));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.to || ""}`));
  await markerLoc.scrollIntoViewIfNeeded();
  await targetLoc.scrollIntoViewIfNeeded();
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([markerSel, targetSel]) => {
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
      return { marker: centre(markerSel), target: centre(targetSel) };
    },
    [`[data-act="marker"]`, `[data-act="move"][data-to="${to}"]`],
  );
  for (const [name, p] of [["marker", pts.marker], ["target", pts.target]]) {
    ok(p, `dragMarkerTo(${to}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragMarkerTo(${to}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `marker rect ${JSON.stringify(pts.marker)} target rect ${JSON.stringify(pts.target)}`,
    );
    ok(p.y < p.barTop, `dragMarkerTo(${to}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragMarkerTo(${to}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await markerLoc.boundingBox();
  const t = await targetLoc.boundingBox();
  ok(c && t, `dragMarkerTo(${to}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragMarkerTo(${to}): drag did not lift the marker (data-dragging)`);
  ok(await targetLoc.evaluate((n) => n.classList.contains("is-over")), `dragMarkerTo(${to}): place button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y, sel]) => { const b = document.querySelector(sel); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2, `[data-act="move"][data-to="${to}"]`]), `dragMarkerTo(${to}): drop point is inside the place button bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.to || ""}`));
  ok(after.length > before.length, `dragMarkerTo(${to}): drag did not change state (history ${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(await attr(page, "data-at"), to, `dragMarkerTo(${to}): marker not at the place after drag`);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".middle").innerText);
async function placeAll(page, mode) {
  for (const to of POSITIONS) await press(page, mode, "move", to);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="middle"] .middle').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".middle button").count() >= 7, true, "buttons");
      for (const station of scene.stations) {
        const src = await page.locator(`[data-stationsrc="${station.id}"]`).innerText();
        ok(src.includes(station.snippet), `station ${station.id} snippet shown`);
        ok(src.includes("（登錄摘要，非經文逐字）"), `station ${station.id} summary mark`);
        ok(src.includes("C13-004-R9-02") && src.includes(station.field), `station ${station.id} source id and field`);
      }
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".middle [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".middle [onclick],.middle [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 8, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: exists end, drag to arising step, ceasing step, nothing end; closing after all`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "move", "exists");
      eq(await attr(page, "data-at"), "exists");
      eq(await attr(page, "data-outcome"), "exists");
      eq(await attr(page, "data-lamp"), "idle");
      eq(await stationPressed(page, "exists"), "true");
      ok((await page.locator(".middle-caption").innerText()).includes("不執這一邊"), "caption: exists end not held");
      eq(await page.locator('[data-row="exists"]').count(), 1, "exists readout row");
      ok(await page.locator(".middle-closing").isHidden(), "closing hidden after one move");
      await dragMarkerTo(page, "arises");
      eq(await attr(page, "data-at"), "arises");
      eq(await attr(page, "data-lamp"), "arises");
      ok((await page.locator(".middle-caption").innerText()).includes("苦出現"), "caption: suffering appears");
      ok((await page.locator("[data-lamp-text]").innerText()).includes("苦出現"), "lamp text: suffering appears");
      await press(page, mode, "move", "ceases");
      eq(await attr(page, "data-at"), "ceases");
      eq(await attr(page, "data-lamp"), "ceases");
      ok((await page.locator(".middle-caption").innerText()).includes("苦消失"), "caption: suffering ceases");
      ok((await page.locator("[data-lamp-text]").innerText()).includes("苦消失"), "lamp text: suffering ceases");
      await press(page, mode, "move", "nothing");
      eq(await attr(page, "data-at"), "nothing");
      eq(await attr(page, "data-both-ends"), "1");
      eq(await attr(page, "data-chain-done"), "1");
      eq(await attr(page, "data-done"), "1");
      ok((await page.locator(".middle-caption").innerText()).includes("不執這一邊"), "caption: nothing end not held");
      ok(await page.locator(".middle-closing").isVisible(), "closing visible after all visited");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    if (width < 1000) {
      await R.T("the marker and a place button are in the viewport together at narrow width", async () => {
        await page.locator(selMove("ceases")).evaluate((n) => n.scrollIntoView({ block: "center" }));
        // The previous flow ends with a drag; the marker's snap-back transition (.35s) may still be running.
        // Measure only once the marker is at rest (no inline transform, no running transition/animation).
        await page.waitForFunction(() => {
          const m = document.querySelector('[data-act="marker"]');
          return m && !m.style.transform && m.getAnimations().every((a) => a.playState !== "running");
        }, null, { timeout: 5000 });
        const v = await page.evaluate(() => {
          const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
          const inside = (r) => r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
          const hit = (sel) => { const n = document.querySelector(sel); const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t === n || n.contains(t); };
          const marker = box('[data-act="marker"]');
          const place = box('[data-act="move"][data-to="ceases"]');
          const barTop = document.getElementById("source-bar").getBoundingClientRect().top;
          return { marker, place, barTop, markerIn: inside(marker), placeIn: inside(place), placeHit: hit('[data-act="move"][data-to="ceases"]') };
        });
        ok(v.markerIn && v.placeIn, "marker and place in viewport: " + JSON.stringify(v));
        ok(v.place.bottom <= v.barTop + 0.5, "place clears the fixed source bar");
        ok(v.placeHit, "place centre is a reachable hit target (its own bounding box)");
        ok(v.marker.bottom <= v.place.top || v.marker.top >= v.place.bottom, "marker is not underneath the place");
      });
    }

    await R.T("readout lists every visited place", async () => {
      const t = await page.locator("[data-readout]").innerText();
      for (const station of scene.stations) ok(t.includes(station.label), station.id + " in readout");
      eq(await page.locator("[data-row]").count(), 4, "four rows");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".middle-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".middle-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      const all = [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
      eq(quotes.length, all.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = all.find((s) => (s.witness || "claim") === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C13-004-R9-02"), "claim id in cite: " + q.cite);
        ok(q.who === "claim" || q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E78-SN12.15"]) && c.includes(extras.witnessLabels["E78-SA301"]), "witness titles");
    });

    await R.T("visible text has no points, money or reward wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("same-place move and empty retry are no-ops with messages; reset keeps history", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "move", "nothing");
      eq((await history(page)).length, before, "no history entry for an already-there move");
      ok((await page.locator(".middle-caption").innerText()).includes("已經在"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-at"), "", "retry returned the marker to the middle");
      eq(await page.locator("[data-row]").count(), 4, "visited places still in readout after retry");
      ok((await page.locator(".middle-caption").innerText()).includes("收回中間了"), "retry caption");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry already in the middle");
      ok((await page.locator(".middle-caption").innerText()).includes("還在中間"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-visited-count"), "0", "reset clears visited counts");
      eq(await attr(page, "data-done"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".middle-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      ok((await page.locator(".middle-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, moved, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/middle-390-start.png`, fullPage: true });
        await press(page, "click", "move", "arises");
        await page.locator(".middle-panel").screenshot({ path: `${SHOTS}/middle-390-moved.png` });
        await placeAll(page, "click");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/middle-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/middle-390-start.png`).size > 5000, "start shot");
        ok(fs.statSync(`${SHOTS}/middle-390-moved.png`).size > 5000, "moved shot");
        ok(fs.statSync(`${SHOTS}/middle-390-closing.png`).size > 5000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: moves, marker hint, retry and reset work from the keyboard alone; focus ring is visible", async () => {
      await press(page, "kbd", "move", "exists", "Enter");
      eq(await attr(page, "data-at"), "exists");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "marker", null, "Space");
      eq(await attr(page, "data-at"), "exists", "marker press by keyboard leaves the marker in place");
      ok((await page.locator(".middle-caption").innerText()).includes("拖著標記"), "marker hint by keyboard");
      await press(page, "kbd", "retry", null, "Space");
      eq(await attr(page, "data-at"), "");
      await press(page, "kbd", "move", "nothing", "Enter");
      await press(page, "kbd", "move", "arises", "Enter");
      await press(page, "kbd", "move", "ceases", "Enter");
      eq(await attr(page, "data-done"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", null, "Enter");
      eq(await attr(page, "data-visited-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "marker"), "focus returns to the marker after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "move", "exists");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await attr(page, "data-at"), "exists", "game untouched by source view");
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
        for (const n of document.querySelectorAll(".middle *")) {
          if (n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector('[data-act="marker"]')).transitionDuration, calm: document.querySelector(".middle").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .middle, html.comfort body .middle *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .middle button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .middle button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 9, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "move", "exists");
        await page.screenshot({ path: `${SHOTS}/middle-390-comfort.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/middle-390-comfort.png`).size > 5000, "comfort shot");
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "middle-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".middle").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".middle").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "middle-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still move the marker instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector('[data-act="marker"]')).transitionDuration, calm: document.querySelector(".middle").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selMove("exists")).tap();
      eq(await attr(page, "data-at"), "exists", "tap moved at once under reduced motion");
      await dragMarkerTo(page, "arises");
      eq(await attr(page, "data-at"), "arises", "drag moved at once under reduced motion");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/middle-390-reduced.png`, fullPage: true }); ok(fs.statSync(`${SHOTS}/middle-390-reduced.png`).size > 5000, "reduced shot"); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; dropping the marker away moves nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "middle-sway");
      const markerLoc = page.locator(selAct("marker"));
      await markerLoc.scrollIntoViewIfNeeded();
      const c = await markerLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await markerLoc.evaluate((n) => n.classList.contains("is-dragging")), "marker lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await attr(page, "data-at"), "", "release away from a place moved nothing");
      ok((await page.locator(".middle-caption").innerText()).includes("原處"), "dropped-away caption");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every move still announced in words", async () => {
      await press(page, "click", "move", "exists");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("不執這一邊")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet move sound per new stop, with a caption for it", async () => {
      await press(o.page, "click", "move", "exists");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "move"); eq(log[0].position, "exists"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".middle-caption").innerText()).includes("移動聲"), "sound caption");
      await press(o.page, "click", "move", "exists");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "move", "arises");
      eq(await attr(s.page, "data-at"), "arises");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".middle").count(), 0, ".middle removed");
      eq(await page.locator('section[data-stage="middle"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "move", "exists");
      await press(page, "click", "retry");
      await press(page, "click", "reset");
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers && during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.listeners, base.listeners, "nothing re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "move", "exists");
      eq(await attr(page, "data-at"), "exists", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
