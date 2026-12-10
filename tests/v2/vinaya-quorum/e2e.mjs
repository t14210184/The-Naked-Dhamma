// Browser tests for the vinaya-quorum scene, using a contract-only harness (tests/v2/vinaya-quorum/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/vinaya-quorum/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/vinaya-quorum.scene.mjs";
import { MAX_SEATED, SIZES, SIZE_COUNTS } from "../../../runtime/stages/vinaya-quorum.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-vinaya-quorum";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-010-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/vinaya-quorum/harness/index.html${q}`;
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

const root = (page) => page.locator(".vinaya-quorum");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.vinaya-quorum [data-act="${name}"]`;
async function tabTo(page, sel, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate((s) => !!document.activeElement && document.activeElement.matches(s), sel)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached " + sel);
}
async function press(page, mode, name, key = "Enter") {
  const sel = act(name);
  if (mode === "kbd") { await tabTo(page, sel); await page.keyboard.press(key); }
  else if (mode === "tap") await page.locator(sel).tap();
  else await page.locator(sel).click();
}
const seatN = async (page, mode, n) => { for (let i = 0; i < n; i++) await press(page, mode, "seat"); };
const filledSeats = (page) => page.locator('[data-seat][data-filled="1"]').count();
const skeletonRows = (page) => page.locator(".vinaya-quorum [data-skeleton]").evaluateAll((n) => n.map((li) => ({ who: li.dataset.skeleton, size: li.dataset.skeletonSize, t: li.firstChild.textContent, cite: li.querySelector("cite") ? li.querySelector("cite").textContent : "" })));
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const visibleText = (page) => page.evaluate(() => document.querySelector(".vinaya-quorum").innerText);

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

async function dragSeat(page) {
  const tokenLoc = page.locator(act("seat"));
  const boardLoc = page.locator(act("board"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
  const seatedBefore = Number(await attr(page, "data-seated"));
  // One scroll that shows the whole panel (token above board) so both centres are hit-testable at once.
  await page.evaluate(() => document.querySelector(".vinaya-quorum-panel").scrollIntoView({ block: "start" }));
  const pts = await page.evaluate(() => {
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
    return { token: centre('[data-act="seat"]'), board: centre('[data-act="board"]') };
  });
  for (const [name, p] of [["token", pts.token], ["board", pts.board]]) {
    ok(p, `dragSeat: ${name} not found`);
    ok(p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h, `dragSeat: ${name} centre outside the viewport`);
    ok(p.y < p.barTop, `dragSeat: ${name} centre is at/under the fixed source bar top; a real drag could not land there`);
    ok(p.hit, `dragSeat: ${name} centre is covered by "${p.hitName}", not the ${name} itself`);
  }
  const c = await tokenLoc.boundingBox();
  const t = await boardLoc.boundingBox();
  ok(c && t, "dragSeat: boundingBox missing");
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", "dragSeat: drag did not lift the token (data-dragging)");
  ok(await boardLoc.evaluate((n) => n.classList.contains("is-over")), "dragSeat: board button itself is not the highlighted drop target");
  ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-act="board"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2]), "dragSeat: drop point is inside the board bounding box");
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
  ok(after.length > before.length, `dragSeat: drag did not change state (history ${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(Number(await attr(page, "data-seated")), seatedBefore + 1, "dragSeat: exactly one figure seated by the drag");
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const mode = touch ? "tap" : "click";
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel, theme-coloured paper panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="vinaya-quorum"] .vinaya-quorum').count(), 1, "one view");
      const t = await visibleText(page);
      ok(t.includes("現代改編／示意"), "modern-adaptation label visible");
      ok(t.includes("示意模型"), "model label visible");
      eq(await page.locator(".vinaya-quorum button").count() >= 5, true, "buttons");
      const panelStyle = await page.locator(".vinaya-quorum-panel").getAttribute("style");
      ok(panelStyle && panelStyle.includes("var(--note,#f1e6cc)"), "panel passes the theme colour to paperBackground: " + panelStyle);
      eq(await page.locator("[data-seat]").count(), MAX_SEATED, "twenty seat slots");
      eq(await filledSeats(page), 0, "mat starts empty");
      eq(await page.locator(".vinaya-quorum-seat svg").count(), MAX_SEATED, "faceless figure in every seat slot");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".vinaya-quorum [data-act], .vinaya-quorum .vinaya-quorum-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".vinaya-quorum [onclick],.vinaya-quorum [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 5, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: seat one at a time to four (skeleton rows), six (between, no rows), then twenty; closing after all sizes tried`, async () => {
      await seatN(page, mode, 3);
      eq(await attr(page, "data-seated"), "3");
      eq(await attr(page, "data-outcome"), "", "no skeleton outcome at three");
      eq(await page.locator(".vinaya-quorum [data-skeleton]").count(), 0, "no skeleton rows at three");
      ok(await page.locator("[data-readout-between]").isVisible(), "between note at three");
      await press(page, mode, "seat");
      eq(await attr(page, "data-seated"), "4");
      eq(await attr(page, "data-outcome"), "four");
      eq(await filledSeats(page), 4, "four seats filled");
      const rows = await skeletonRows(page);
      eq(rows.length, 1 + scene.witnessesShown.length, "claim row + one row per witness");
      for (const row of rows) {
        eq(row.size, "four");
        if (row.who === "claim") {
          ok(claim.story.includes(row.t), "claim row is literal story text: " + row.t);
          ok(row.cite.includes("C11-010-R9-01") && row.cite.includes("story") && row.cite.includes("（登錄摘要，非經文逐字）"), "claim cite: " + row.cite);
        } else {
          ok(evidence(row.who).support.includes(row.t), `${row.who} row is literal support text: ` + row.t);
          ok(row.cite.includes(row.who) && row.cite.includes("support") && row.cite.includes("C11-010-R9-01"), "witness cite: " + row.cite);
        }
      }
      ok(await page.locator(".vinaya-quorum-closing").isHidden(), "closing hidden after one size");
      await seatN(page, mode, 2);
      eq(await attr(page, "data-seated"), "6");
      eq(await attr(page, "data-outcome"), "", "between sizes at six: no outcome");
      eq(await page.locator(".vinaya-quorum [data-skeleton]").count(), 0, "no skeleton rows between sizes");
      ok(await page.locator("[data-readout-between]").isVisible(), "between note at six");
      ok((await page.locator(".vinaya-quorum-caption").innerText()).includes("墊子上坐著六位"), "caption counts six");
      await seatN(page, mode, 14);
      eq(await attr(page, "data-seated"), "20");
      eq(await attr(page, "data-outcome"), "twenty");
      eq(await filledSeats(page), 20, "all seats filled");
      eq(await attr(page, "data-all-tried"), "1");
      ok(await page.locator(".vinaya-quorum-closing").isVisible(), "closing visible after all sizes tried");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("seat at the full mat is a no-op with a message; unseat takes one back and keeps tried sizes", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "seat");
      eq((await history(page)).length, before, "no history entry for a no-op seat");
      ok((await page.locator(".vinaya-quorum-caption").innerText()).includes("已經坐滿二十位"), "full-mat message");
      await press(page, "click", "unseat");
      eq(await attr(page, "data-seated"), "19");
      eq(await attr(page, "data-all-tried"), "1", "tried sizes kept after unseat");
      ok(await page.locator(".vinaya-quorum-closing").isVisible(), "closing stays after unseat");
      await press(page, "click", "seat");
      eq(await attr(page, "data-seated"), "20");
    });

    await R.T("dragging the next figure onto the mat board seats exactly one (board is the drop target)", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-seated"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".vinaya-quorum-closing").isHidden(), "closing hidden after reset");
      await dragSeat(page);
      eq(await attr(page, "data-seated"), "1");
      // a drag that lands away from the board seats nothing
      await page.locator(act("seat")).scrollIntoViewIfNeeded();
      const c = await page.locator(act("seat")).boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2, c.y - 120, { steps: 8 });
      await page.mouse.up();
      eq(await attr(page, "data-seated"), "1", "drop away from the board seats nothing");
      ok((await page.locator(".vinaya-quorum-caption").innerText()).includes("沒有坐到墊子上"), "dropped-away message");
    });

    await R.T("closing has 你看到的 / 登錄說的 / 差異 / 模型的限制; quotes, differences and limits are literal registry text", async () => {
      await press(page, "click", "reset");
      await seatN(page, "click", 20);
      const c = await page.locator(".vinaya-quorum-closing").innerText();
      for (const hd of ["你看到的", "登錄說的", "各本之間的差異（登錄原文）", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".vinaya-quorum-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length + (scene.claimQuotes || []).length, "only the scene quotes are shown");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-differences]").innerText()).trim(), claim.differences, "differences verbatim");
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title: " + id);
    });

    await R.T("visible text has no points, badges, timers or reward wording outside registry text", async () => {
      let t = await visibleText(page);
      t = t.replace(claim.limitations, "").replace(claim.differences, "");
      for (const id of scene.witnessesShown) t = t.replace(evidence(id).support, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, seated, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/vinaya-quorum-390-start.png`, fullPage: true });
        await seatN(page, "click", 10); await page.waitForTimeout(300);
        await page.locator(".vinaya-quorum-panel").screenshot({ path: `${SHOTS}/vinaya-quorum-390-ten.png` });
        await seatN(page, "click", 10); await page.waitForTimeout(300);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/vinaya-quorum-390-closing.png`, fullPage: true });
        for (const f of ["start", "ten", "closing"]) ok(fs.statSync(`${SHOTS}/vinaya-quorum-390-${f}.png`).size > 4000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space seats and unseats one at a time, reset restores; focus ring is visible", async () => {
      await press(page, "kbd", "seat", "Enter");
      eq(await attr(page, "data-seated"), "1");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "seat", "Space");
      await press(page, "kbd", "seat", "Enter");
      await press(page, "kbd", "seat", "Enter");
      eq(await attr(page, "data-seated"), "4");
      eq(await attr(page, "data-outcome"), "four");
      await press(page, "kbd", "unseat", "Enter");
      eq(await attr(page, "data-seated"), "3");
      await press(page, "kbd", "reset", "Enter");
      eq(await attr(page, "data-seated"), "0");
      eq((await page.locator("[data-row]").count()), 0, "tried list cleared by reset");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "seat");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.seated), 1, "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reset-announcement");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("unseating everyone then reset announces the reset, not the start caption", async () => {
      eq((await page.locator(".vinaya-quorum-caption").innerText()).trim(), text.startCaption, "fresh page shows the start caption");
      await seatN(page, "click", 4);
      eq(await attr(page, "data-outcome"), "four");
      for (let i = 0; i < 4; i++) await press(page, "click", "unseat");
      eq(await attr(page, "data-seated"), "0");
      ok((await page.locator(".vinaya-quorum-caption").innerText()).includes("墊子上的人都離座了"), "retry caption after unseating everyone");
      await press(page, "click", "reset");
      eq((await page.locator(".vinaya-quorum-caption").innerText()).trim(), text.resetCaption, "reset after unseating everyone announces resetCaption");
      const ann = await page.evaluate(() => window.__h.announced);
      eq(ann[ann.length - 1].trim(), text.resetCaption, "live region received resetCaption");
      eq(await attr(page, "data-tried-count"), "0");
    });
    await R.T("reset directly from seated figures also announces the reset", async () => {
      await seatN(page, "click", 2);
      await press(page, "click", "reset");
      eq((await page.locator(".vinaya-quorum-caption").innerText()).trim(), text.resetCaption);
      eq(await attr(page, "data-seated"), "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag-then-keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    const dragAway = async () => {
      await page.evaluate(() => document.querySelector(".vinaya-quorum-panel").scrollIntoView({ block: "start" }));
      const c = await page.locator(act("seat")).boundingBox();
      ok(c, "seat token boundingBox");
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2, c.y - 120, { steps: 8 });
      eq(await attr(page, "data-dragging"), "1", "drag lifted the token");
      await page.mouse.up();
    };
    await R.T("a drag released off the board seats nothing, and the first keyboard activation after it still registers", async () => {
      await dragAway();
      eq(await attr(page, "data-seated"), "0", "drop away from the board seats nothing");
      ok((await page.locator(".vinaya-quorum-caption").innerText()).includes("沒有坐到墊子上"), "dropped-away message");
      await press(page, "kbd", "seat", "Enter");
      eq(await attr(page, "data-seated"), "1", "Enter on seat registers immediately after the off-target drag (a stale swallow would eat it)");
    });
    await R.T("a board activation after another off-target drag is not swallowed either", async () => {
      await dragAway();
      eq(await attr(page, "data-seated"), "1", "second drop away still seats nothing");
      await press(page, "kbd", "board", "Space");
      eq((await page.locator(".vinaya-quorum-caption").innerText()).trim(), text.boardHint, "Space on the board shows the board hint after the drag");
      eq(await attr(page, "data-seated"), "1", "board hint seats nothing");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      await seatN(page, "tap", 20);
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".vinaya-quorum *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector('[data-act="seat"]')).transitionDuration, calm: document.querySelector(".vinaya-quorum").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .vinaya-quorum, html.comfort body .vinaya-quorum *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .vinaya-quorum button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .vinaya-quorum button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("seat")).tap();
        await page.screenshot({ path: `${SHOTS}/vinaya-quorum-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vq-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-quorum").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-quorum").dataset.calm === "0");
    });
    await R.T("harness ctx.comfort is a live { on } object with subscribe/setComfort, matching lifecycle.mjs", async () => {
      const shape = await page.evaluate(() => {
        const c = window.__h.comfort;
        return { type: typeof c, onType: typeof (c && c.on), hasSubscribe: !!(c && typeof c.subscribe === "function"), hasSetComfort: !!(c && typeof c.setComfort === "function"), on: c && c.on };
      });
      eq(shape.type, "object", "comfort is an object, not a boolean");
      eq(shape.onType, "boolean", "comfort.on is a boolean");
      eq(shape.hasSubscribe, true, "comfort.subscribe exists");
      eq(shape.hasSetComfort, true, "comfort.setComfort exists");
      eq(shape.on, false, "comfort off after the toggle-back test");
    });
    await R.T("ctx.comfort as { on: true } (no html.comfort, no reducedMotion) calms the view", async () => {
      const res = await page.evaluate(async () => {
        const { mount } = await import("/runtime/stages/vinaya-quorum.view.mjs");
        const host = document.createElement("div");
        document.body.appendChild(host);
        const v = mount(host, {
          dispatch: (e) => window.__h.store.dispatch(e),
          getState: () => window.__h.store.getState(),
          audio: { enabled: false, play() {} },
          comfort: { on: true },
          reducedMotion: false,
          announce: () => {},
          t0: 0,
        });
        const rootEl = host.querySelector(".vinaya-quorum");
        const out = {
          calm: rootEl.dataset.calm,
          comfort: rootEl.dataset.comfort,
          sway: getComputedStyle(rootEl.querySelector("[data-sway]")).animationName,
          tr: getComputedStyle(rootEl.querySelector('[data-act="seat"]')).transitionDuration,
          htmlComfort: document.documentElement.classList.contains("comfort"),
        };
        v.dispose();
        host.remove();
        return out;
      });
      eq(res.calm, "1", "ctx.comfort.on sets data-calm=1");
      eq(res.comfort, "1", "ctx.comfort.on sets data-comfort=1");
      eq(res.sway, "none", "ctx.comfort.on stops the sway animation");
      eq(res.tr, "0s", "ctx.comfort.on stops transitions");
      eq(res.htmlComfort, false, "no html.comfort class involved");
    });
    await R.T("live ctx.comfort.subscribe flips calm both ways without html.comfort, and dispose unsubscribes", async () => {
      const res = await page.evaluate(async () => {
        const { mount } = await import("/runtime/stages/vinaya-quorum.view.mjs");
        const host = document.createElement("div");
        document.body.appendChild(host);
        let notifyFn = null;
        const comfortObj = { on: false, subscribe(fn) { notifyFn = fn; return () => { notifyFn = null; }; } };
        const v = mount(host, {
          dispatch: (e) => window.__h.store.dispatch(e),
          getState: () => window.__h.store.getState(),
          audio: { enabled: false, play() {} },
          comfort: comfortObj,
          reducedMotion: false,
          announce: () => {},
          t0: 0,
        });
        const rootEl = host.querySelector(".vinaya-quorum");
        const snap = () => ({ calm: rootEl.dataset.calm, comfort: rootEl.dataset.comfort, sway: getComputedStyle(rootEl.querySelector("[data-sway]")).animationName, htmlComfort: document.documentElement.classList.contains("comfort") });
        const off = snap();
        comfortObj.on = true; if (notifyFn) notifyFn(comfortObj);
        const onSnap = snap();
        comfortObj.on = false; if (notifyFn) notifyFn(comfortObj);
        const offAgain = snap();
        v.dispose();
        const unsubscribed = notifyFn === null;
        host.remove();
        return { off, onSnap, offAgain, unsubscribed };
      });
      eq(res.off.calm, "0", "comfort off: not calm");
      eq(res.off.sway, "vq-sway", "comfort off: sway runs");
      eq(res.onSnap.calm, "1", "subscribe notify with on=true calms the view");
      eq(res.onSnap.comfort, "1", "subscribe notify sets data-comfort=1");
      eq(res.onSnap.sway, "none", "subscribe notify stops the sway");
      eq(res.onSnap.htmlComfort, false, "no html.comfort class involved");
      eq(res.offAgain.calm, "0", "subscribe notify with on=false restores motion");
      eq(res.offAgain.sway, "vq-sway", "sway runs again");
      eq(res.unsubscribed, true, "dispose unsubscribes from ctx.comfort");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, instant state change", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector('[data-act="seat"]')).transitionDuration, calm: document.querySelector(".vinaya-quorum").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(act("seat")).tap();
      eq(await attr(page, "data-seated"), "1", "state changed at once");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/vinaya-quorum-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "seat"); await press(page, "click", "seat");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("墊子上坐著一位") && ann[1].includes("墊子上坐著二位"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet seat sound per new seating, with a caption for it; none for a no-op", async () => {
      await seatN(o.page, "click", 20);
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 20, "one sound per seating");
      const log0 = await o.page.evaluate(() => window.__h.audioLog[0]);
      eq(log0.kind, "seat"); ok(log0.gain <= 0.2, "quiet");
      ok((await o.page.locator(".vinaya-quorum-caption").innerText()).includes("落座聲"), "sound caption present when seated");
      await press(o.page, "click", "seat");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 20, "no sound for a no-op at the full mat");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "seat");
      eq(await attr(s.page, "data-seated"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".vinaya-quorum").count(), 0, ".vinaya-quorum removed");
      eq(await page.locator('section[data-stage="vinaya-quorum"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (let i = 0; i < 3; i++) await page.locator(act("seat")).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "seat");
      eq(await attr(page, "data-seated"), "4", "state survives in the store and the new view shows it");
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
      for (const n of document.querySelectorAll(".vinaya-quorum *")) {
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
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await seatN(page, mode, 4);
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} seated-four contrast: ${JSON.stringify(bad)}`);
        await seatN(page, mode, 16);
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
