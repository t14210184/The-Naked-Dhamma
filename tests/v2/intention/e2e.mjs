// Browser tests for the intention scene, using a contract-only harness (tests/v2/intention/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/intention/e2e.mjs
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene from "../../../content/scenes/intention.scene.mjs";
import { pick } from "../engine.mjs";

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-020-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/intention/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "抵消", "計時", "倒數", "限時", "公式", "算式", "排行榜"];
const POINT_IDS = scene.points.map((p) => p.id);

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
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, isMobile: !!o.touch, reducedMotion: o.reducedMotion, colorScheme: o.colorScheme || "light" });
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

const root = (page) => page.locator(".intention");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.intention [data-act="${name}"]`;
const pointSel = (p) => `.intention [data-act="open"][data-point="${p}"]`;
const srcSel = (p) => `.intention [data-pointsrc="${p}"]`;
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
const pressPoint = (page, mode, p, key) => pressSel(page, mode, pointSel(p), key);
const press = (page, mode, name, key) => pressSel(page, mode, act(name), key);
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const visibleText = (page) => page.evaluate(() => document.querySelector(".intention").innerText);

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

async function checkOpenPoint(page, pointId) {
  const point = scene.points.find((p) => p.id === pointId);
  eq(await attr(page, "data-front"), pointId, `front is ${pointId}`);
  for (const p of POINT_IDS) {
    const vis = await page.locator(srcSel(p)).isVisible();
    eq(vis, p === pointId, `point text ${p} visible=${vis}, expected only ${pointId}`);
    if (p === pointId) {
      const t = await page.locator(srcSel(p)).evaluate((n) => n.firstChild.textContent);
      eq(t, point.snippet, `${p} snippet is the registry text`);
      const cite = await page.locator(srcSel(p)).locator("cite").innerText();
      ok(cite.includes("（登錄摘要，非經文逐字）"), `cite mark: ${cite}`);
      ok(cite.includes("C00-020-R9-01") && cite.includes(point.field) && cite.includes(`欄位：${point.field}`), `cite id+field: ${cite}`);
    }
  }
  eq(await page.locator(pointSel(pointId)).getAttribute("aria-pressed"), "true", `${pointId} button pressed`);
}

async function dragPoint(page, pointId) {
  const pointLoc = page.locator(pointSel(pointId));
  const boardLoc = page.locator(act("board"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.point || ""}`));
  await pointLoc.scrollIntoViewIfNeeded();
  await boardLoc.scrollIntoViewIfNeeded();
  const pts = await page.evaluate(
    ([pointSel2, boardSel2]) => {
      const centre = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const at = document.elementFromPoint(cx, cy);
        const bar = document.getElementById("source-bar");
        const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
        return { x: cx, y: cy, w: window.innerWidth, h: window.innerHeight, barTop, hit: at === el || el.contains(at), hitName: at ? (at.dataset.act || at.className || at.tagName) : "none" };
      };
      return { point: centre(pointSel2), board: centre(boardSel2) };
    },
    [pointSel(pointId), act("board")],
  );
  for (const [name, p] of [["point", pts.point], ["board", pts.board]]) {
    ok(p, `dragPoint(${pointId}): ${name} not found`);
    ok(p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h, `dragPoint(${pointId}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) outside viewport (${p.w}x${p.h})`);
    ok(p.y < p.barTop, `dragPoint(${pointId}): ${name} centre y=${p.y.toFixed(1)} at/under fixed source bar top (${p.barTop.toFixed(1)})`);
    ok(p.hit, `dragPoint(${pointId}): ${name} centre covered by "${p.hitName}"`);
  }
  const c = await pointLoc.boundingBox();
  const t = await boardLoc.boundingBox();
  ok(c && t, `dragPoint(${pointId}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragPoint(${pointId}): drag did not lift the point (data-dragging)`);
  ok(await boardLoc.evaluate((n) => n.classList.contains("is-over")), `dragPoint(${pointId}): board button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-act="board"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2]), `dragPoint(${pointId}): drop point inside board bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.point || ""}`));
  ok(after.length > before.length, `dragPoint(${pointId}): drag did not change state (${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(await attr(page, "data-front"), pointId, `dragPoint(${pointId}): point not open after drag`);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });
    const mode = touch ? "tap" : "click";

    await R.T("mounts into the stage host with the labelled panel, no point text visible, no overflow", async () => {
      eq(await page.locator('section[data-stage="intention"] .intention').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".intention button").count() >= 8, true, "point + board + retry + reset buttons");
      for (const p of POINT_IDS) ok(!(await page.locator(srcSel(p)).isVisible()), `${p} text hidden before opening`);
      ok(await page.locator("[data-nothing-open]").isVisible(), "nothing-open note visible");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".intention [data-act], .intention .intention-points *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "SPAN" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".intention [onclick],.intention [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 8, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: open points one at a time, each replaces the last, closing after all five`, async () => {
      await pressPoint(page, mode, "arising");
      await checkOpenPoint(page, "arising");
      eq(await attr(page, "data-opened-count"), "1");
      ok((await page.locator(".intention-caption").innerText()).includes("生起"), "caption mentions the arising point");
      eq(await page.locator('[data-row="arising"]').count(), 1, "arising readout row");
      ok(await page.locator(".intention-closing").isHidden(), "closing hidden after one point");
      await pressPoint(page, mode, "diversity");
      await checkOpenPoint(page, "diversity");
      eq(await attr(page, "data-opened-count"), "2");
      for (const p of ["result", "cessation"]) {
        await pressPoint(page, mode, p);
        await checkOpenPoint(page, p);
      }
      eq(await attr(page, "data-all-opened"), "0");
      ok(await page.locator(".intention-closing").isHidden(), "closing hidden before the fifth point");
      await pressPoint(page, mode, "path");
      await checkOpenPoint(page, "path");
      eq(await attr(page, "data-all-opened"), "1");
      ok(await page.locator(".intention-closing").isVisible(), "closing visible after all five");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes, differences and limits are literal registry text with id+field captions", async () => {
      const c = await page.locator(".intention-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".intention-closing blockquote[data-quote]").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length + (scene.claimQuotes || []).length, "only the scene quotes are shown");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）") && q.cite.includes(q.field), "cite mark+field: " + q.cite);
        if (q.who !== "claim") ok(q.cite.includes(q.who) && q.cite.includes("C00-020-R9-01"), "cite ids: " + q.cite);
      }
      const limits = await page.locator("[data-limits]").evaluate((n) => n.firstChild.textContent);
      eq(limits, claim.limitations, "limits verbatim");
      const diff = await page.locator("[data-differences]").evaluate((n) => n.firstChild.textContent);
      eq(diff, claim.differences, "differences verbatim");
      ok(c.includes("《增支部》6.63 Nibbedhikasutta") && c.includes("《中阿含經》第111經《達梵行經》"), "witness titles");
    });

    await R.T("visible text outside verbatim registry apparatus has no scoring, timing or formula wording", async () => {
      const t = (await visibleText(page)).split(claim.limitations).join("").split(claim.differences).join("");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
      ok(FORBIDDEN.some((w) => "用公式推算全部果報".includes(w)), "forbidden scan is sensitive");
    });

    await R.T("retry closes the front point but keeps opened history; reset clears to a clean game and keeps store history", async () => {
      await press(page, mode, "retry");
      eq(await attr(page, "data-front"), "", "front closed after retry");
      eq(await attr(page, "data-opened-count"), "5", "opened count kept after retry");
      ok(await page.locator("[data-nothing-open]").isVisible(), "nothing-open note back");
      for (const p of POINT_IDS) ok(!(await page.locator(srcSel(p)).isVisible()), `${p} hidden after retry`);
      ok(await page.locator(".intention-closing").isVisible(), "closing still shown: all five had been opened");
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      const hBefore = (await history(page)).length;
      await press(page, mode, "reset");
      eq(await attr(page, "data-opened-count"), "0", "reset clears opened");
      eq(await attr(page, "data-all-opened"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > hBefore, "reset keeps earlier history"); }
      ok(await page.locator(".intention-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await noOverflow(page, "after reset");
    });

    await R.T("reverse order also reaches all-opened; re-opening the front point is a no-op with a message", async () => {
      await pressPoint(page, mode, "path");
      await press(page, mode, "retry");
      await pressPoint(page, mode, "arising");
      for (const p of ["diversity", "result", "cessation"]) await pressPoint(page, mode, p);
      eq(await attr(page, "data-all-opened"), "1", "path-first order also reaches all opened");
      await checkOpenPoint(page, "cessation");
      const before = (await history(page)).length;
      await pressPoint(page, mode, "cessation");
      eq((await history(page)).length, before, "no history entry for a no-op reopen");
      ok((await page.locator(".intention-caption").innerText()).includes("已經打開著了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space opens points, retry and reset; focus ring is visible; again returns focus", async () => {
      await pressPoint(page, "kbd", "arising", "Enter");
      eq(await attr(page, "data-front"), "arising");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "", "retry via keyboard closes the front point");
      eq(await attr(page, "data-opened-count"), "1", "opened kept after keyboard retry");
      await pressPoint(page, "kbd", "diversity", "Space");
      eq(await attr(page, "data-front"), "diversity");
      for (const p of ["result", "cessation", "path"]) await pressPoint(page, "kbd", p, "Enter");
      eq(await attr(page, "data-all-opened"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-opened-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "open" && document.activeElement.dataset.point === "arising"), "focus returns to the first point after 'again'");
    });
    await R.T("source control stays reachable and operable mid-game and never changes game state", async () => {
      await pressPoint(page, "click", "arising");
      const gameBefore = await page.evaluate(() => JSON.stringify(window.__h.store.getState().game));
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => JSON.stringify(window.__h.store.getState().game)), gameBefore, "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a point button onto the visible board button (its own bounding box) opens that point", async () => {
      await dragPoint(page, "arising");
      await checkOpenPoint(page, "arising");
      await dragPoint(page, "diversity");
      await checkOpenPoint(page, "diversity");
      eq(await attr(page, "data-opened-count"), "2");
    });
    await R.T("dropping a point away from the board opens nothing and says so", async () => {
      const loc = page.locator(pointSel("result"));
      await loc.scrollIntoViewIfNeeded();
      const c = await loc.boundingBox();
      ok(c, "result button box");
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 40, c.y + c.height / 2 - 30, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging while lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await attr(page, "data-front"), "diversity", "front unchanged after drop-away");
      ok((await page.locator(".intention-caption").innerText()).includes("還在桌上"), "drop-away message");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const p of POINT_IDS) await page.locator(pointSel(p)).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".intention *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector('[data-act="open"]')).transitionDuration, calm: document.querySelector(".intention").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .intention, html.comfort body .intention *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: comfort mode keeps min-width >= 56px and min-height >= 56px on every button (including .intention-point)`, async () => {
      const mins = await page.evaluate(() => [...document.querySelectorAll(".intention button")]
        .filter((n) => !n.closest("[hidden]") && getComputedStyle(n).display !== "none")
        .map((n) => ({
          cls: n.className || n.dataset.act,
          minW: parseFloat(getComputedStyle(n).minWidth),
          minH: parseFloat(getComputedStyle(n).minHeight),
        })));
      ok(mins.length >= 8, "checked buttons: " + mins.length);
      for (const m of mins) {
        ok(Number.isFinite(m.minW) && m.minW >= 56 - 0.01, `${m.cls} min-width ${m.minW} < 56`);
        ok(Number.isFinite(m.minH) && m.minH >= 56 - 0.01, `${m.cls} min-height ${m.minH} < 56`);
      }
      const sTag = await page.addStyleTag({ content: "html.comfort body .intention button{width:auto !important;padding:0 !important}" });
      try {
        eq((await small(page, 56)).length, 0, "controls stay >= 56x56 with width:auto and padding:0: " + JSON.stringify(await small(page, 56)));
      } finally {
        await sTag.evaluate((n) => n.remove());
      }
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .intention button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 5 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .intention button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 5, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 9, "checked " + n); });
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "intention-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".intention").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".intention").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "intention-sway");
    });
    await R.T("calm() reads ctx.comfort.on when comfort is passed as { on: true } without html.comfort", async () => {
      const res = await page.evaluate(async () => {
        const { mount } = await import("/runtime/stages/intention.view.mjs");
        const host = document.createElement("div");
        document.body.appendChild(host);
        const state = window.__h.store.getState();
        const v = mount(host, {
          dispatch: () => {},
          getState: () => state,
          audio: { enabled: false, play() {} },
          comfort: { on: true },
          reducedMotion: false,
          announce: () => {},
          t0: 0,
        });
        const rootEl = host.querySelector(".intention");
        const calm = rootEl ? rootEl.dataset.calm : null;
        const sway = rootEl ? getComputedStyle(rootEl.querySelector("[data-sway]")).animationName : null;
        v.dispose();
        host.remove();
        return { calm, sway };
      });
      eq(res.calm, "1", "ctx.comfort.on sets data-calm=1");
      eq(res.sway, "none", "ctx.comfort.on stops sway animation");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still open instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector('[data-act="open"]')).transitionDuration, calm: document.querySelector(".intention").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(pointSel("arising")).tap();
      eq(await attr(page, "data-front"), "arising");
      ok(await page.locator(srcSel("arising")).isVisible(), "arising text shown at once");
      await dragPoint(page, "result");
      await checkOpenPoint(page, "result");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await pressPoint(page, "click", "arising"); await pressPoint(page, "click", "diversity");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("生起") && ann[1].includes("差異"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet open sound per new open, with a caption for it", async () => {
      await pressPoint(o.page, "click", "arising");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "open"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".intention-caption").innerText()).includes("打開的聲音"), "sound caption");
      await pressPoint(o.page, "click", "arising");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await pressPoint(s.page, "click", "path");
      eq(await attr(s.page, "data-front"), "path");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("no-js");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${srv.origin}/s/intention.html`);
    await R.T("no-JS page shows the full story, differences, limitations and sources", async () => {
      const t = await page.content();
      ok(t.includes(claim.statement), "statement");
      ok(t.includes(claim.story), "story");
      ok(t.includes(claim.differences), "differences verbatim");
      ok(t.includes(claim.limitations), "limitations verbatim");
      for (const f of scene.staticFrames) ok(t.includes(f.caption), "frame caption: " + f.caption);
      for (const id of scene.witnessesShown) ok(t.includes(evidence(id).title), "source title " + id);
      eq(await page.locator(".intention").count(), 0, "no JS view mounted");
    });
    await ctx.close();
  }

  R.group("dark-theme");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "dark" });
    const page = await ctx.newPage();
    const errs = [];
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(`${srv.origin}/s/intention.html`);
    await page.waitForSelector(".intention");
    await R.T("dark theme: view text contrast >= 4.5:1 against its theme background", async () => {
      await page.locator(pointSel("arising")).evaluate((n) => n.click());
      const ratios = await page.evaluate(() => {
        const lum = (rgb) => {
          const m = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
          return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
        };
        const bgOf = (n) => { let x = n; while (x) { const bg = getComputedStyle(x).backgroundColor; if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return bg; x = x.parentElement; } return "rgb(255, 255, 255)"; };
        const ratio = (n) => { const fg = lum(getComputedStyle(n).color), bg = lum(bgOf(n)); const hi = Math.max(fg, bg), lo = Math.min(fg, bg); return (hi + 0.05) / (lo + 0.05); };
        const sels = [".intention-tag", ".intention-caption", ".intention-invite", '[data-pointsrc="arising"]', ".intention-note", ".intention-pointstate"];
        return sels.map((s) => { const n = document.querySelector(s); return { s, r: n ? ratio(n) : null, theme: document.documentElement.getAttribute("data-theme") }; });
      });
      for (const { s, r } of ratios) ok(r !== null && r >= 4.5, `${s} contrast ${r}`);
    });
    await R.T("zero console errors on the real page", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or long-lived listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".intention").count(), 0, ".intention removed");
      eq(await page.locator('section[data-stage="intention"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await pressPoint(page, "click", "arising");
      await press(page, "click", "retry");
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers, "tracker sees the live observer while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(300);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.observers, base.observers, "no observer re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works; store state survives", async () => {
      await page.evaluate(() => window.__h.mountView());
      eq(await attr(page, "data-opened-count"), "1", "previously opened point survives in the store");
      await pressPoint(page, "click", "diversity");
      eq(await attr(page, "data-front"), "diversity", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
