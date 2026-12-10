// Browser tests for the vinaya-uposatha scene, using a contract-only harness (tests/v2/vinaya-uposatha/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/vinaya-uposatha/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/vinaya-uposatha.scene.mjs";
import { SIZES, SIZE_COUNTS } from "../../../runtime/stages/vinaya-uposatha.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-vinaya-uposatha";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-009-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/vinaya-uposatha/harness/index.html${q}`;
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

const root = (page) => page.locator(".vinaya-uposatha");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, size) => size ? `.vinaya-uposatha [data-act="${name}"][data-size="${size}"]` : `.vinaya-uposatha [data-act="${name}"]`;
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
const press = (page, mode, name, size, key) => pressSel(page, mode, selAct(name, size), key);
const unitOnBoard = (page, size) => page.locator(`[data-sizeunit="${size}"]`).getAttribute("data-onboard");
const filledSeats = (page) => page.locator('[data-seat][data-filled="1"]').count();
const skeletonRows = (page) => page.locator(".vinaya-uposatha [data-skeleton]").evaluateAll((n) => n.map((li) => ({ who: li.dataset.skeleton, size: li.dataset.skeletonSize, t: li.firstChild.textContent, cite: li.querySelector("cite") ? li.querySelector("cite").textContent : "" })));
async function dragToken(page, size) {
  const tokenLoc = page.locator(selAct("set-out", size));
  const boardLoc = page.locator(selAct("board"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.size || ""}`));
  await tokenLoc.scrollIntoViewIfNeeded();
  await boardLoc.scrollIntoViewIfNeeded();
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([tokenSel, boardSel]) => {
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
      return { token: centre(tokenSel), board: centre(boardSel) };
    },
    [`[data-act="set-out"][data-size="${size}"]`, `[data-act="board"]`],
  );
  for (const [name, p] of [["token", pts.token], ["board", pts.board]]) {
    ok(p, `dragToken(${size}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragToken(${size}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `token rect ${JSON.stringify(pts.token)} board rect ${JSON.stringify(pts.board)}`,
    );
    ok(p.y < p.barTop, `dragToken(${size}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragToken(${size}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await tokenLoc.boundingBox();
  const t = await boardLoc.boundingBox();
  ok(c && t, `dragToken(${size}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragToken(${size}): drag did not lift the token (data-dragging)`);
  ok(await boardLoc.evaluate((n) => n.classList.contains("is-over")), `dragToken(${size}): board button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-act="board"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2]), `dragToken(${size}): drop point is inside the board bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.size || ""}`));
  ok(after.length > before.length, `dragToken(${size}): drag did not change state (history ${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(await unitOnBoard(page, size), "1", `dragToken(${size}): group not on the seats after drag`);
}
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const contrastRatios = (page, sels) => page.evaluate((list) => {
  const parse = (s) => s.match(/[\d.]+/g).map(Number).slice(0, 3);
  const lum = (rgb) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };
  const bgOf = (n) => { let e = n; while (e) { const bc = getComputedStyle(e).backgroundColor; if (bc && bc !== "rgba(0, 0, 0, 0)" && bc !== "transparent") return bc; e = e.parentElement; } return "rgb(255, 255, 255)"; };
  return list.map((sel) => {
    const n = document.querySelector(sel);
    if (!n) return { sel, ratio: 0 };
    const fg = parse(getComputedStyle(n).color), bg = parse(bgOf(n));
    const a = lum(fg), b = lum(bg);
    return { sel, ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 };
  });
}, sels);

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".vinaya-uposatha").innerText);
async function placeAll(page, mode) {
  for (const size of SIZES) await press(page, mode, "set-out", size);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="vinaya-uposatha"] .vinaya-uposatha').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".vinaya-uposatha button").count() >= 8, true, "buttons");
      for (const size of scene.sizes) {
        const src = await page.locator(`[data-sizesrc="${size.id}"]`).innerText();
        ok(src.includes(size.claimSnippet), `size ${size.id} claim snippet shown`);
        ok(src.includes("（登錄摘要，非經文逐字）"), `size ${size.id} summary mark`);
        ok(src.includes("C11-009-R9-01") && src.includes(size.claimField), `size ${size.id} source id and field`);
      }
      const svgInfo = await page.evaluate(() => ({
        svgs: document.querySelectorAll(".vinaya-uposatha svg").length,
        texts: [...document.querySelectorAll(".vinaya-uposatha svg")].some((s) => s.querySelector("text")),
      }));
      ok(svgInfo.svgs >= 14, "simple figures drawn: " + svgInfo.svgs);
      eq(svgInfo.texts, false, "figure art carries no text");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".vinaya-uposatha [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".vinaya-uposatha [onclick],.vinaya-uposatha [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 7, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: set out one, board hint, drag three, then four and two to all tried`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "set-out", "one");
      eq(await attr(page, "data-front"), "one");
      eq(await attr(page, "data-count"), "1");
      eq(await filledSeats(page), 1);
      eq(await unitOnBoard(page, "one"), "1");
      eq(await page.locator(selAct("set-out", "one")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("一位比丘"), "caption: one figure");
      eq((await skeletonRows(page)).length, 7, "one claim row plus six witness rows for the size");
      ok(await page.locator(".vinaya-uposatha-closing").isHidden(), "closing hidden after one set out");
      const histBeforeBoard = (await history(page)).length;
      await press(page, mode, "board");
      eq((await history(page)).length, histBeforeBoard, "board press alone dispatches nothing");
      eq(await attr(page, "data-front"), "one", "board press leaves the seats unchanged");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("座位區"), "board hint caption");
      await dragToken(page, "three");
      eq(await attr(page, "data-count"), "3");
      eq(await filledSeats(page), 3);
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("三位比丘"), "caption: dragged three figures");
      const claimRow = (await skeletonRows(page)).find((r) => r.who === "claim");
      ok(claimRow && claimRow.t.includes("二人或三人互相表明清淨等相向作法"), "two-to-three claim skeleton row: " + JSON.stringify(claimRow));
      await press(page, mode, "set-out", "four");
      eq(await filledSeats(page), 4);
      await press(page, mode, "set-out", "two");
      eq(await attr(page, "data-all-tried"), "1");
      eq(await filledSeats(page), 2);
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("四組人偶都擺過"), "all-tried caption");
      ok(await page.locator(".vinaya-uposatha-closing").isVisible(), "closing visible after all tried");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    if (width < 1000) {
      await R.T("a token and the board are in the viewport together at narrow width", async () => {
        await page.locator(selAct("set-out", "three")).evaluate((n) => n.scrollIntoView({ block: "center" }));
        const v = await page.evaluate(() => {
          const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
          const inside = (r) => r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
          const hit = (sel) => { const n = document.querySelector(sel); const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t === n || n.contains(t); };
          const token = box('[data-act="set-out"][data-size="three"]');
          const board = box('[data-act="board"]');
          const barTop = document.getElementById("source-bar").getBoundingClientRect().top;
          return { token, board, barTop, tokenIn: inside(token), boardIn: inside(board), boardHit: hit('[data-act="board"]') };
        });
        ok(v.tokenIn && v.boardIn, "token and board in viewport: " + JSON.stringify(v));
        ok(v.board.bottom <= v.barTop + 0.5, "board clears the fixed source bar");
        ok(v.boardHit, "board centre is a reachable hit target (its own bounding box)");
        ok(v.token.bottom <= v.board.top || v.token.top >= v.board.bottom, "token is not underneath the board");
      });
    }

    await R.T("skeleton rows are per witness, literal, captioned, and never merged; four does not fill seats from a message", async () => {
      // front is now "two" from the flow above
      let rows = await skeletonRows(page);
      eq(rows.length, 7, "claim row plus six witness rows");
      eq(new Set(rows.map((r) => r.who)).size, 7, "each row bound to a distinct source");
      const two = scene.sizes.find((s) => s.id === "two");
      for (const r of rows) {
        eq(r.size, "two");
        ok(r.cite.includes("（登錄摘要，非經文逐字）"), "summary mark: " + r.cite);
        ok(r.cite.includes("C11-009-R9-01"), "claim id: " + r.cite);
        if (r.who === "claim") {
          ok(claim.story.includes(r.t), "claim row literal in story: " + r.t);
          ok(r.cite.includes("story"), "claim row field: " + r.cite);
        } else {
          const spec = two.witnesses.find((w) => w.witness === r.who);
          ok(spec, "unknown witness row " + r.who);
          eq(r.t, spec.snippet, "row text is exactly that witness snippet");
          ok(evidence(r.who).support.includes(r.t), "literal in support: " + r.t);
          ok(r.cite.includes(r.who) && r.cite.includes("support"), "evidence id and field: " + r.cite);
          ok(r.cite.includes(extras.witnessLabels[r.who]), "witness title: " + r.cite);
        }
      }
      await press(page, "click", "set-out", "four");
      rows = await skeletonRows(page);
      const pali = rows.find((r) => r.who === "E11-UP-pali");
      const dharm = rows.find((r) => r.who === "E11-UP-dharm");
      ok(pali && pali.t.includes("不許以缺席者傳達清淨把三人補成四人"), "pali four row keeps the missing-fourth rule: " + JSON.stringify(pali));
      ok(dharm && dharm.t.includes("三人不得受第四人欲清淨而白說戒"), "dharm four row keeps its own rule: " + JSON.stringify(dharm));
      eq(await attr(page, "data-count"), "4", "four figures are seated figures, not a message counted as a person");
      eq(await filledSeats(page), 4);
      const ratios = await contrastRatios(page, [".vinaya-uposatha-tag", ".vinaya-uposatha-invite", ".vinaya-uposatha-caption", ".vinaya-uposatha-sizesrc", ".vinaya-uposatha-sizesrc cite", "[data-skeleton='claim']", "[data-skeleton='claim'] cite", ".vinaya-uposatha-tokenlabel"]);
      for (const c of ratios) ok(c.ratio >= 4.5, `light-theme contrast ${c.sel}: ${c.ratio}`);
    });

    await R.T("readout lists every tried size", async () => {
      const t = await page.locator("[data-readout]").innerText();
      for (const size of scene.sizes) ok(t.includes(size.label), size.id + " in readout");
      eq(await page.locator("[data-row]").count(), 4, "four tried rows");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".vinaya-uposatha-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".vinaya-uposatha-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      const all = [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
      eq(quotes.length, all.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = all.find((s) => (s.witness || "claim") === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C11-009-R9-01"), "claim id in cite: " + q.cite);
        ok(q.who === "claim" || q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      const storyClaimQuote = quotes.find((q) => q.who === "claim" && q.field === "story");
      ok(storyClaimQuote && storyClaimQuote.t.startsWith("巴利律及四分律另明說："), "standalone story claimQuote keeps tradition attribution: " + JSON.stringify(storyClaimQuote));
      ok(claim.story.includes(storyClaimQuote.t), "story claimQuote remains literal substring of claim.story");
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no points, money or reward wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("same-size re-select and retry with nothing out are no-ops with messages; reset keeps history", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "set-out", "four");
      eq((await history(page)).length, before, "no history entry for an already-seated group");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("已經擺在座位上了"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "", "retry took the front group back");
      eq(await filledSeats(page), 0);
      eq(await page.locator('[data-row="four"]').count(), 1, "four still in readout after retry");
      ok(await page.locator("[data-skeleton-list]").isHidden(), "skeleton rows hidden with nothing on the seats");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("收回等候區了"), "retry caption");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry with nothing out");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("沒有剛擺出的這組"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-tried-count"), "0", "reset clears tried counts");
      eq(await attr(page, "data-all-tried"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".vinaya-uposatha-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/vinaya-uposatha-390-start.png`, fullPage: true });
        await press(page, "click", "set-out", "one");
        await page.locator(".vinaya-uposatha-panel").screenshot({ path: `${SHOTS}/vinaya-uposatha-390-placed.png` });
        await placeAll(page, "click");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/vinaya-uposatha-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/vinaya-uposatha-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/vinaya-uposatha-390-placed.png`).size > 4000, "placed shot");
        ok(fs.statSync(`${SHOTS}/vinaya-uposatha-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space sets out groups, board hint, retry and reset work; focus ring is visible", async () => {
      await pressSel(page, "kbd", selAct("set-out", "one"), "Enter");
      eq(await attr(page, "data-front"), "one");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressSel(page, "kbd", selAct("board"), "Space");
      eq(await attr(page, "data-front"), "one", "board press by keyboard leaves the seats unchanged");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("座位區"), "board hint by keyboard");
      await pressSel(page, "kbd", selAct("retry"), "Space");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnBoard(page, "one"), "");
      await pressSel(page, "kbd", selAct("set-out", "one"), "Space");
      eq(await unitOnBoard(page, "one"), "1");
      for (const size of ["two", "three", "four"]) {
        await pressSel(page, "kbd", selAct("set-out", size), "Enter");
      }
      eq(await attr(page, "data-all-tried"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await pressSel(page, "kbd", selAct("again"), "Enter");
      eq(await attr(page, "data-tried-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "set-out" && document.activeElement.dataset.size === "one"), "focus returns to the first token after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "set-out", "one");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await unitOnBoard(page, "one"), "1", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("dark-theme");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dark theme variables: text contrast stays at least 4.5:1", async () => {
      await page.addStyleTag({ content: ":root{--bg:#1b1713;--ink:#efe6d8;--muted:#cdbfa9;--surface:#26201a;--line:#6b5b47;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--note:#33291d}" });
      await press(page, "click", "set-out", "four");
      const ratios = await contrastRatios(page, [".vinaya-uposatha-tag", ".vinaya-uposatha-invite", ".vinaya-uposatha-caption", ".vinaya-uposatha-sizesrc", ".vinaya-uposatha-sizesrc cite", "[data-skeleton='claim']", "[data-skeleton='claim'] cite", ".vinaya-uposatha-tokenlabel"]);
      for (const c of ratios) ok(c.ratio >= 4.5, `dark-theme contrast ${c.sel}: ${c.ratio}`);
      await noOverflow(page, "dark theme");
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
        for (const n of document.querySelectorAll(".vinaya-uposatha *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".vinaya-uposatha-token")).transitionDuration, calm: document.querySelector(".vinaya-uposatha").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .vinaya-uposatha, html.comfort body .vinaya-uposatha *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .vinaya-uposatha button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .vinaya-uposatha button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 2, "removing the 56px rule is detected with 16px text (text-only buttons shrink below 56)");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 8, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "set-out", "one");
        await page.screenshot({ path: `${SHOTS}/vinaya-uposatha-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vu-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-uposatha").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-uposatha").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vu-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still set out instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".vinaya-uposatha-token")).transitionDuration, calm: document.querySelector(".vinaya-uposatha").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("set-out", "one")).tap();
      eq(await unitOnBoard(page, "one"), "1", "tap set out at once under reduced motion");
      await dragToken(page, "three");
      eq(await unitOnBoard(page, "three"), "1", "drag set out at once under reduced motion");
      eq(await filledSeats(page), 3);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/vinaya-uposatha-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the token and dropping away set nothing out", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vu-sway");
      const tokenLoc = page.locator(selAct("set-out", "two"));
      await tokenLoc.scrollIntoViewIfNeeded();
      const c = await tokenLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await tokenLoc.evaluate((n) => n.classList.contains("is-dragging")), "token lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnBoard(page, "two"), "", "release away from the board set nothing out");
      ok((await page.locator(".vinaya-uposatha-caption").innerText()).includes("還在等候區"), "dropped-away caption");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "set-out", "one");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("一位比丘") && x.includes("擺出了")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet set-out sound per new group, with a caption for it", async () => {
      await press(o.page, "click", "set-out", "one");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "set-out"); eq(log[0].size, "one"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".vinaya-uposatha-caption").innerText()).includes("放下聲"), "sound caption");
      await press(o.page, "click", "set-out", "one");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "set-out", "two");
      eq(await unitOnBoard(s.page, "two"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".vinaya-uposatha").count(), 0, ".vinaya-uposatha removed");
      eq(await page.locator('section[data-stage="vinaya-uposatha"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "set-out", "one");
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
      await press(page, "click", "set-out", "one");
      eq(await unitOnBoard(page, "one"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
