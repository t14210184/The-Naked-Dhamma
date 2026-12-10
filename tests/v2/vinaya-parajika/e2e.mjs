// Browser tests for the vinaya-parajika scene, using a contract-only harness (tests/v2/vinaya-parajika/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/vinaya-parajika/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/vinaya-parajika.scene.mjs";
import { WITNESSES } from "../../../runtime/stages/vinaya-parajika.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-vinaya-parajika";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-006-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/vinaya-parajika/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];
const cardOf = (id) => scene.cards.find((c) => c.id === id);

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

const root = (page) => page.locator(".vinaya-parajika");
const attr = (page, a) => root(page).getAttribute(a);
const selAct = (name, witness) => witness ? `.vinaya-parajika [data-act="${name}"][data-witness="${witness}"]` : `.vinaya-parajika [data-act="${name}"]`;
async function tabTo(page, sel, max = 90) {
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
const press = (page, mode, name, witness, key) => pressSel(page, mode, selAct(name, witness), key);
const unitOnBoard = (page, witness) => page.locator(`[data-cardunit="${witness}"]`).getAttribute("data-onboard");
const boardFilled = (page) => page.locator('[data-boardcard][data-filled="1"]').count();
const sharedRows = (page) => page.locator(".vinaya-parajika [data-shared]").evaluateAll((n) => n.map((li) => ({ who: li.dataset.shared, field: li.dataset.field, t: li.firstChild.textContent, cite: li.querySelector("cite") ? li.querySelector("cite").textContent : "" })));
const ruleRows = (page) => page.locator(".vinaya-parajika [data-rule]").evaluateAll((n) => n.map((li) => ({ who: li.dataset.rule, witness: li.dataset.witness, field: li.dataset.field, t: li.firstChild.textContent, cite: li.querySelector("cite") ? li.querySelector("cite").textContent : "" })));
async function dragCard(page, witness) {
  const tokenLoc = page.locator(selAct("lay", witness));
  const boardLoc = page.locator(selAct("board"));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.witness || ""}`));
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
    [`[data-act="lay"][data-witness="${witness}"]`, `[data-act="board"]`],
  );
  for (const [name, p] of [["token", pts.token], ["board", pts.board]]) {
    ok(p, `dragCard(${witness}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragCard(${witness}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `token rect ${JSON.stringify(pts.token)} board rect ${JSON.stringify(pts.board)}`,
    );
    ok(p.y < p.barTop, `dragCard(${witness}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragCard(${witness}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await tokenLoc.boundingBox();
  const t = await boardLoc.boundingBox();
  ok(c && t, `dragCard(${witness}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragCard(${witness}): drag did not lift the card (data-dragging)`);
  ok(await boardLoc.evaluate((n) => n.classList.contains("is-over")), `dragCard(${witness}): board button itself is not the highlighted drop target`);
  ok(await page.evaluate(([x, y]) => { const b = document.querySelector('[data-act="board"]'); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2]), `dragCard(${witness}): drop point is inside the board bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.witness || ""}`));
  ok(after.length > before.length, `dragCard(${witness}): drag did not change state (history ${JSON.stringify(before)} -> ${JSON.stringify(after)})`);
  eq(await unitOnBoard(page, witness), "1", `dragCard(${witness}): card not on the table after drag`);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".vinaya-parajika").innerText);
async function placeAll(page, mode) {
  for (const w of WITNESSES) await press(page, mode, "lay", w);
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="vinaya-parajika"] .vinaya-parajika').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".vinaya-parajika button").count() >= 11, true, "buttons");
      const svgInfo = await page.evaluate(() => ({
        svgs: document.querySelectorAll(".vinaya-parajika svg").length,
        texts: [...document.querySelectorAll(".vinaya-parajika svg")].some((s) => s.querySelector("text")),
      }));
      ok(svgInfo.svgs >= 8, "blank card art drawn: " + svgInfo.svgs);
      eq(svgInfo.texts, false, "card art carries no text");
      const panelBg = await page.locator(".vinaya-parajika-panel").evaluate((n) => getComputedStyle(n).backgroundColor);
      ok(panelBg && panelBg !== "rgba(0, 0, 0, 0)", "paper panel has a theme background colour: " + panelBg);
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".vinaya-parajika [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".vinaya-parajika [onclick],.vinaya-parajika [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 10, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: lay pali, board hint, drag mula, then the rest to all tried`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "lay", "E11-PM-pali");
      eq(await attr(page, "data-front"), "E11-PM-pali");
      eq(await boardFilled(page), 1);
      eq(await unitOnBoard(page, "E11-PM-pali"), "1");
      eq(await page.locator(selAct("lay", "E11-PM-pali")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("巴利本"), "caption: pali card");
      eq((await ruleRows(page)).length, 4, "four rule rows for this book");
      eq((await sharedRows(page)).length, 4, "four shared rows kept apart");
      ok(await page.locator(".vinaya-parajika-closing").isHidden(), "closing hidden after one lay");
      const histBeforeBoard = (await history(page)).length;
      await press(page, mode, "board");
      eq((await history(page)).length, histBeforeBoard, "board press alone dispatches nothing");
      eq(await attr(page, "data-front"), "E11-PM-pali", "board press leaves the table unchanged");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("閱覽桌"), "board hint caption");
      await dragCard(page, "E11-PM-mula");
      eq(await boardFilled(page), 1);
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("根本說一切本"), "caption: dragged mula card");
      for (const w of ["E11-PM-dharm", "E11-PM-mahi-a", "E11-PM-mahi-b", "E11-PM-sarva", "E11-PM-maha"]) {
        await press(page, mode, "lay", w);
      }
      eq(await attr(page, "data-all-tried"), "1");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("七張卡都看過"), "all-tried caption");
      ok(await page.locator(".vinaya-parajika-closing").isVisible(), "closing visible after all tried");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    if (width < 1000) {
      await R.T("a card and the table are in the viewport together at narrow width", async () => {
        await press(page, "click", "reset");
        await page.locator(selAct("lay", "E11-PM-mula")).evaluate((n) => n.scrollIntoView({ block: "center" }));
        const v = await page.evaluate(() => {
          const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
          const inside = (r) => r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
          const hit = (sel) => { const n = document.querySelector(sel); const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t === n || n.contains(t); };
          const token = box('[data-act="lay"][data-witness="E11-PM-mula"]');
          const board = box('[data-act="board"]');
          const barTop = document.getElementById("source-bar").getBoundingClientRect().top;
          return { token, board, barTop, tokenIn: inside(token), boardIn: inside(board), boardHit: hit('[data-act="board"]') };
        });
        ok(v.tokenIn && v.boardIn, "card and table in viewport: " + JSON.stringify(v));
        ok(v.board.bottom <= v.barTop + 0.5, "table clears the fixed source bar");
        ok(v.boardHit, "table centre is a reachable hit target (its own bounding box)");
        ok(v.token.bottom <= v.board.top || v.token.top >= v.board.bottom, "card is not underneath the table");
      });
    }

    await R.T("rows are shared apart from this book, literal, captioned, and never merged; fourth row keeps its exclusion wording", async () => {
      // front is mula after the reset + scroll check above laid nothing; lay mula explicitly.
      await press(page, "click", "lay", "E11-PM-mula");
      const shared = await sharedRows(page);
      eq(shared.length, 4, "four shared rows");
      for (const r of shared) {
        eq(r.who, "claim");
        eq(r.field, "story");
        ok(claim.story.includes(r.t), "shared row literal in story: " + r.t);
        ok(r.cite.includes("（登錄摘要，非經文逐字）") && r.cite.includes("C11-006-R9-01") && r.cite.includes("story"), "shared cite: " + r.cite);
      }
      let rows = await ruleRows(page);
      eq(rows.length, 4, "four rows for this book");
      const mula = cardOf("E11-PM-mula");
      rows.forEach((r, i) => {
        eq(r.witness, "E11-PM-mula");
        eq(r.t, mula.rules[i].snippet, "row text is exactly that witness snippet");
        ok(evidence(r.witness).support.includes(r.t), "literal in support: " + r.t);
        ok(r.cite.includes("（登錄摘要，非經文逐字）") && r.cite.includes("E11-PM-mula") && r.cite.includes("support"), "row cite: " + r.cite);
        ok(r.cite.includes(extras.witnessLabels["E11-PM-mula"]), "witness title in cite: " + r.cite);
      });
      ok(rows[3].t.includes("除增上慢"), "fourth mula row keeps exclusion wording: " + rows[3].t);
      await press(page, "click", "lay", "E11-PM-mahi-b");
      rows = await ruleRows(page);
      eq(rows.length, 4);
      ok(rows.every((r) => r.witness === "E11-PM-mahi-b"), "turning replaces this book rows only");
      eq((await sharedRows(page)).length, 4, "shared rows unchanged after turning");
      ok(rows[1].t.includes("輸金罪等王法後果"), "mahi-b second row keeps its own king-law wording: " + rows[1].t);
      const ratios = await contrastRatios(page, [".vinaya-parajika-tag", ".vinaya-parajika-invite", ".vinaya-parajika-caption", "[data-shared='claim']", "[data-shared='claim'] cite", "[data-rule='E11-PM-mahi-b'] cite", ".vinaya-parajika-tokenlabel", ".vinaya-parajika-boardlabel"]);
      for (const c of ratios) ok(c.ratio >= 4.5, `light-theme contrast ${c.sel}: ${c.ratio}`);
    });

    await R.T("readout lists every tried card", async () => {
      await placeAll(page, "click");
      const t = await page.locator("[data-readout]").innerText();
      for (const card of scene.cards) ok(t.includes(card.label), card.id + " in readout");
      eq(await page.locator("[data-row]").count(), 7, "seven tried rows");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".vinaya-parajika-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".vinaya-parajika-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      const all = [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
      eq(quotes.length, all.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = all.find((s) => (s.witness || "claim") === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C11-006-R9-01"), "claim id in cite: " + q.cite);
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

    await R.T("same-card re-select and retry with nothing out are no-ops with messages; reset keeps history", async () => {
      eq(await attr(page, "data-front"), "E11-PM-mula", "front is the last card laid by placeAll");
      const before = (await history(page)).length;
      await press(page, "click", "lay", "E11-PM-mula");
      eq((await history(page)).length, before, "no history entry for a card already on the table");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("已經在閱覽桌上了"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "", "retry took the front card back");
      eq(await boardFilled(page), 0);
      eq(await page.locator('[data-row="E11-PM-mula"]').count(), 1, "mula still in readout after retry");
      ok(await page.locator("[data-rule-list]").isHidden(), "rule rows hidden with nothing on the table");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("收回等候區了"), "retry caption");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry with nothing out");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("沒有剛放上的這一本"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-tried-count"), "0", "reset clears tried counts");
      eq(await attr(page, "data-all-tried"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".vinaya-parajika-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/vinaya-parajika-390-start.png`, fullPage: true });
        await press(page, "click", "lay", "E11-PM-pali");
        await page.locator(".vinaya-parajika-panel").screenshot({ path: `${SHOTS}/vinaya-parajika-390-placed.png` });
        await placeAll(page, "click");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/vinaya-parajika-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/vinaya-parajika-390-start.png`).size > 4000, "start shot");
        ok(fs.statSync(`${SHOTS}/vinaya-parajika-390-placed.png`).size > 3000, "placed shot");
        ok(fs.statSync(`${SHOTS}/vinaya-parajika-390-closing.png`).size > 4000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space lays cards, board hint, retry and reset work; focus ring is visible", async () => {
      await pressSel(page, "kbd", selAct("lay", "E11-PM-pali"), "Enter");
      eq(await attr(page, "data-front"), "E11-PM-pali");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressSel(page, "kbd", selAct("board"), "Space");
      eq(await attr(page, "data-front"), "E11-PM-pali", "board press by keyboard leaves the table unchanged");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("閱覽桌"), "board hint by keyboard");
      await pressSel(page, "kbd", selAct("retry"), "Space");
      eq(await attr(page, "data-front"), "");
      eq(await unitOnBoard(page, "E11-PM-pali"), "");
      await pressSel(page, "kbd", selAct("lay", "E11-PM-pali"), "Space");
      eq(await unitOnBoard(page, "E11-PM-pali"), "1");
      for (const w of WITNESSES.slice(1)) {
        await pressSel(page, "kbd", selAct("lay", w), "Enter");
      }
      eq(await attr(page, "data-all-tried"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await pressSel(page, "kbd", selAct("again"), "Enter");
      eq(await attr(page, "data-tried-count"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "lay" && document.activeElement.dataset.witness === "E11-PM-pali"), "focus returns to the first card after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "lay", "E11-PM-pali");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await unitOnBoard(page, "E11-PM-pali"), "1", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("dark-theme");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dark theme variables: text contrast stays at least 4.5:1, including text over the paper panel", async () => {
      await page.addStyleTag({ content: ":root{--bg:#1b1713;--ink:#efe6d8;--muted:#cdbfa9;--surface:#26201a;--line:#6b5b47;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--note:#33291d}" });
      await press(page, "click", "lay", "E11-PM-pali");
      const ratios = await contrastRatios(page, [".vinaya-parajika-tag", ".vinaya-parajika-invite", ".vinaya-parajika-caption", "[data-shared='claim']", "[data-shared='claim'] cite", ".vinaya-parajika-tokenlabel", ".vinaya-parajika-boardlabel", ".vinaya-parajika-paneltitle", "[data-drag-hint='1']"]);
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
        for (const n of document.querySelectorAll(".vinaya-parajika *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".vinaya-parajika-token")).transitionDuration, calm: document.querySelector(".vinaya-parajika").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .vinaya-parajika, html.comfort body .vinaya-parajika *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .vinaya-parajika button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .vinaya-parajika button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 2, "removing the 56px rule is detected with 16px text (text-only buttons shrink below 56)");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 10, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await press(page, "tap", "lay", "E11-PM-pali");
        await page.screenshot({ path: `${SHOTS}/vinaya-parajika-390-comfort.png`, fullPage: true });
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
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vp-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-parajika").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-parajika").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vp-sway");
    });
    await R.T("harness ctx.comfort is a live { on } object with subscribe/setComfort, matching lifecycle.mjs + comfort.mjs", async () => {
      const shape = await page.evaluate(() => {
        const c = window.__h.comfort;
        const onDesc = c ? Object.getOwnPropertyDescriptor(c, "on") : null;
        const rmDesc = c ? Object.getOwnPropertyDescriptor(c, "reducedMotion") : null;
        let unsubType = null;
        if (c && typeof c.subscribe === "function") { const u = c.subscribe(() => {}); unsubType = typeof u; if (typeof u === "function") u(); }
        return {
          type: typeof c, isObj: !!c && typeof c === "object", onType: typeof (c && c.on), on: c && c.on,
          onIsGetter: !!(onDesc && typeof onDesc.get === "function"), rmIsGetter: !!(rmDesc && typeof rmDesc.get === "function"),
          reducedMotion: c && c.reducedMotion,
          hasSubscribe: !!(c && typeof c.subscribe === "function"), hasSetComfort: !!(c && typeof c.setComfort === "function"),
          hasSetObjectOnly: !!(c && typeof c.setObjectOnly === "function"), unsubType,
          htmlComfort: document.documentElement.classList.contains("comfort"),
        };
      });
      eq(shape.type, "object", "ctx.comfort is an object, not a bare boolean snapshot (lifecycle.mjs passes services.comfort)");
      eq(shape.isObj, true, "ctx.comfort is an object");
      eq(shape.onType, "boolean", "ctx.comfort.on is a live boolean");
      eq(shape.on, false, "ctx.comfort.on is false after the toggle-back test");
      eq(shape.onIsGetter, true, "ctx.comfort.on is a live getter, not a mount-time snapshot");
      eq(shape.rmIsGetter, true, "ctx.comfort.reducedMotion is a live getter");
      eq(shape.reducedMotion, false, "ctx.comfort.reducedMotion tracks on/matchMedia (both off here)");
      eq(shape.hasSubscribe, true, "ctx.comfort.subscribe exists");
      eq(shape.hasSetComfort, true, "ctx.comfort.setComfort exists");
      eq(shape.hasSetObjectOnly, true, "ctx.comfort.setObjectOnly exists for ctx-only toggling");
      eq(shape.unsubType, "function", "ctx.comfort.subscribe returns an unsubscribe function");
      eq(shape.htmlComfort, false, "html.comfort off here, so on=false is not inherited from the class");
    });
    await R.T("ctx.comfort as { on: true } (no html.comfort, no reducedMotion) calms the view and applies comfort sizing", async () => {
      const res = await page.evaluate(async () => {
        const { mount } = await import("/runtime/stages/vinaya-parajika.view.mjs");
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
        const rootEl = host.querySelector(".vinaya-parajika");
        const btn = rootEl.querySelector('[data-act="lay"]');
        const out = {
          calm: rootEl.dataset.calm,
          comfort: rootEl.dataset.comfort,
          sway: getComputedStyle(rootEl.querySelector("[data-sway]")).animationName,
          tr: getComputedStyle(btn).transitionDuration,
          fontSize: parseFloat(getComputedStyle(rootEl).fontSize),
          btnMinH: getComputedStyle(btn).minHeight,
          btnMinW: getComputedStyle(btn).minWidth,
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
      ok(res.fontSize >= 28, `ctx.comfort.on gives >= 28px root text: ${res.fontSize}px`);
      eq(res.btnMinH, "56px", "ctx.comfort.on gives 56px min-height via [data-comfort] button rule");
      eq(res.btnMinW, "56px", "ctx.comfort.on gives 56px min-width via [data-comfort] button rule");
      eq(res.htmlComfort, false, "no html.comfort class involved");
    });
    await R.T("live ctx.comfort.subscribe flips calm/comfort both ways without html.comfort, and dispose unsubscribes", async () => {
      const res = await page.evaluate(async () => {
        const { mount } = await import("/runtime/stages/vinaya-parajika.view.mjs");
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
        const rootEl = host.querySelector(".vinaya-parajika");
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
      eq(res.off.comfort, "0", "comfort off: data-comfort=0");
      eq(res.off.sway, "vp-sway", "comfort off: sway runs");
      eq(res.onSnap.calm, "1", "subscribe notify with on=true calms the view");
      eq(res.onSnap.comfort, "1", "subscribe notify sets data-comfort=1");
      eq(res.onSnap.sway, "none", "subscribe notify stops the sway");
      eq(res.onSnap.htmlComfort, false, "no html.comfort class involved");
      eq(res.offAgain.calm, "0", "subscribe notify with on=false restores motion");
      eq(res.offAgain.comfort, "0", "subscribe notify with on=false clears data-comfort");
      eq(res.offAgain.sway, "vp-sway", "sway runs again");
      eq(res.unsubscribed, true, "dispose unsubscribes from ctx.comfort");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  // Comfort arriving only via ctx.comfort.on/subscribe (?comfortObj=1 sets the object state
  // with NO html.comfort class) must still resize and calm the scene. Harness chrome buttons
  // are out of scope here: their 56px rule keys on html.comfort only.
  R.group("comfort-object");
  {
    const { ctx, page, errs } = await open(390, { touch: true, query: "?comfortObj=1" });
    await R.T("harness ctx.comfort alone (no html class) gives scene controls >= 56px, text >= 28px, no animation", async () => {
      const c = await page.evaluate(() => ({ type: typeof window.__h.comfort, on: window.__h.comfort && window.__h.comfort.on, sub: window.__h.comfort && typeof window.__h.comfort.subscribe, hasClass: document.documentElement.classList.contains("comfort") }));
      eq(c.type, "object", "ctx.comfort must be an object, not a boolean (lifecycle.mjs)");
      eq(c.on, true, "ctx-only comfort object is on");
      eq(c.hasClass, false, "no html.comfort class in this scenario: comfort arrives only via ctx");
      eq(c.sub, "function", "ctx.comfort.subscribe exists");
      eq(await attr(page, "data-comfort"), "1", "view honours ctx.comfort.on without the html class");
      eq(await attr(page, "data-calm"), "1", "ctx-only comfort calms the scene");
      await placeAll(page, "tap");
      eq(await attr(page, "data-all-tried"), "1");
      const badBtns = await page.evaluate(() => [...document.querySelectorAll(".vinaya-parajika button")].filter((n) => { const r = n.getBoundingClientRect(); return r.width && (r.width < 56 - 0.01 || r.height < 56 - 0.01); }).map((n) => n.textContent.trim().slice(0, 12) + " " + n.getBoundingClientRect().width.toFixed(0) + "x" + n.getBoundingClientRect().height.toFixed(0)));
      eq(badBtns.length, 0, "scene buttons < 56px under ctx-only comfort: " + JSON.stringify(badBtns));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".vinaya-parajika *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c2) => c2.nodeType === 3 && c2.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, "scene text < 28px under ctx-only comfort: " + smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".vinaya-parajika-token")).transitionDuration }));
      eq(anim.sway, "none", "ctx-only comfort stops the sway");
      eq(anim.tr, "0s", "ctx-only comfort stops transitions");
      await noOverflow(page, "comfort-object");
    });
    await R.T("ctx-only comfort toggled live via subscribe (html class never changes) calms, restores, and re-calms the scene", async () => {
      await page.evaluate(() => window.__h.comfort.setObjectOnly(false));
      await page.waitForFunction(() => document.querySelector(".vinaya-parajika").dataset.comfort === "0" && document.querySelector(".vinaya-parajika").dataset.calm === "0");
      eq(await page.evaluate(() => document.documentElement.classList.contains("comfort")), false, "html class untouched by ctx-only toggle");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vp-sway", "sway restored when ctx comfort goes off");
      await page.evaluate(() => window.__h.comfort.setObjectOnly(true));
      await page.waitForFunction(() => document.querySelector(".vinaya-parajika").dataset.comfort === "1" && document.querySelector(".vinaya-parajika").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none", "sway stops again when ctx comfort returns via subscribe");
      eq(await page.evaluate(() => document.documentElement.classList.contains("comfort")), false, "html class still untouched");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still lay cards instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".vinaya-parajika-token")).transitionDuration, calm: document.querySelector(".vinaya-parajika").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selAct("lay", "E11-PM-pali")).tap();
      eq(await unitOnBoard(page, "E11-PM-pali"), "1", "tap laid the card at once under reduced motion");
      await dragCard(page, "E11-PM-mula");
      eq(await unitOnBoard(page, "E11-PM-mula"), "1", "drag laid the card at once under reduced motion");
      eq(await boardFilled(page), 1);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/vinaya-parajika-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; drag lifts the card and dropping away lays nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vp-sway");
      const tokenLoc = page.locator(selAct("lay", "E11-PM-dharm"));
      await tokenLoc.scrollIntoViewIfNeeded();
      const c = await tokenLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await tokenLoc.evaluate((n) => n.classList.contains("is-dragging")), "card lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnBoard(page, "E11-PM-dharm"), "", "release away from the table laid nothing");
      ok((await page.locator(".vinaya-parajika-caption").innerText()).includes("還在等候區"), "dropped-away caption");
    });
    await ctx.close();
  }

  R.group("drag-lostpointercapture");
  {
    const { ctx, page, errs } = await open(1440, { touch: false });
    await R.T("mid-press lostpointercapture (buttons=1) keeps the live drag and the drop still lays; buttons=0 cancels", async () => {
      const tokenLoc = page.locator(selAct("lay", "E11-PM-dharm"));
      const boardLoc = page.locator(selAct("board"));
      await tokenLoc.scrollIntoViewIfNeeded();
      await boardLoc.scrollIntoViewIfNeeded();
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
            return { x: cx, y: cy, w: window.innerWidth, h: window.innerHeight, barTop, hit: at === el || el.contains(at) };
          };
          return { token: centre(tokenSel), board: centre(boardSel) };
        },
        [`[data-act="lay"][data-witness="E11-PM-dharm"]`, `[data-act="board"]`],
      );
      for (const [name, p] of [["token", pts.token], ["board", pts.board]]) {
        ok(p, `lostpointercapture drag: ${name} not found`);
        ok(p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h && p.y < p.barTop, `lostpointercapture drag: ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) not in viewport above the source bar (${p.w}x${p.h}, barTop ${p.barTop.toFixed(1)})`);
        ok(p.hit, `lostpointercapture drag: ${name} centre is not hit-testable`);
      }
      // Synthetic pointer drag (pinned pointerId 77): lift the card, fire a mid-press
      // lostpointercapture with buttons=1 (WebKit can do this without an up), then keep
      // moving over the table and release there. The window move/up tracking must still
      // own the drag, exactly as in vinaya-money.view.mjs.
      const mid = await page.evaluate(
        ([tokenSel, boardSel, pid]) => {
          const btn = document.querySelector(tokenSel);
          const board = document.querySelector(boardSel);
          const b = btn.getBoundingClientRect(), bd = board.getBoundingClientRect();
          const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
          const bx = bd.left + bd.width / 2, by = bd.top + bd.height / 2;
          const ev = (type, x, y, buttons) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: pid, pointerType: "mouse", button: 0, buttons, clientX: x, clientY: y });
          const snap = () => ({ dragging: document.querySelector(".vinaya-parajika").dataset.dragging, lifted: btn.classList.contains("is-dragging"), over: board.classList.contains("is-over"), front: document.querySelector(".vinaya-parajika").dataset.front });
          const mx = cx + (bx - cx) / 2, my = cy + (by - cy) / 2;
          btn.dispatchEvent(ev("pointerdown", cx, cy, 1));
          window.dispatchEvent(ev("pointermove", mx, my, 1));
          const lifted = snap();
          btn.dispatchEvent(ev("lostpointercapture", mx, my, 1));
          const afterLost = snap();
          window.dispatchEvent(ev("pointermove", bx, by, 1));
          const atBoard = snap();
          window.dispatchEvent(ev("pointerup", bx, by, 0));
          const afterUp = snap();
          return { lifted, afterLost, atBoard, afterUp };
        },
        [`[data-act="lay"][data-witness="E11-PM-dharm"]`, `[data-act="board"]`, 77],
      );
      eq(mid.lifted.dragging, "1", "synthetic drag lifted the card");
      eq(mid.lifted.lifted, true, "card button is-dragging while lifted");
      eq(mid.afterLost.dragging, "1", "mid-press lostpointercapture (buttons=1) must not end the drag / reset data-dragging");
      eq(mid.afterLost.lifted, true, "mid-press lostpointercapture keeps the lifted visual");
      eq(mid.atBoard.over, true, "drag still tracks over the table after the mid-press capture loss");
      eq(mid.atBoard.dragging, "1", "drag still live over the table after the mid-press capture loss");
      eq(mid.afterUp.dragging, "0", "pointerup after the mid-press capture loss ends the drag");
      eq(mid.afterUp.front, "E11-PM-dharm", "drop on the table after a mid-press lostpointercapture lays the card");
      eq(await unitOnBoard(page, "E11-PM-dharm"), "1", "dharm card on the table after the guarded drag");
      // With no button pressed the up really was missed: buttons=0 must still cancel.
      const mahaLoc = page.locator(selAct("lay", "E11-PM-maha"));
      await mahaLoc.scrollIntoViewIfNeeded();
      const cancel = await page.evaluate(
        ([tokenSel, pid]) => {
          const btn = document.querySelector(tokenSel);
          const b = btn.getBoundingClientRect();
          const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
          const ev = (type, x, y, buttons) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: pid, pointerType: "mouse", button: 0, buttons, clientX: x, clientY: y });
          const snap = () => ({ dragging: document.querySelector(".vinaya-parajika").dataset.dragging, lifted: btn.classList.contains("is-dragging"), front: document.querySelector(".vinaya-parajika").dataset.front });
          btn.dispatchEvent(ev("pointerdown", cx, cy, 1));
          window.dispatchEvent(ev("pointermove", cx + 80, cy + 50, 1));
          const lifted = snap();
          btn.dispatchEvent(ev("lostpointercapture", cx + 80, cy + 50, 0));
          const afterLost = snap();
          return { lifted, afterLost };
        },
        [`[data-act="lay"][data-witness="E11-PM-maha"]`, 78],
      );
      eq(cancel.lifted.dragging, "1", "second synthetic drag lifted");
      eq(cancel.afterLost.dragging, "0", "lostpointercapture with buttons=0 (release missed) cancels the drag");
      eq(cancel.afterLost.lifted, false, "cancelled drag clears the lifted visual");
      eq(cancel.afterLost.front, "E11-PM-dharm", "cancelled drag lays nothing (previous card stays)");
      eq(await unitOnBoard(page, "E11-PM-maha"), "", "maha was not laid by the cancelled drag");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "lay", "E11-PM-pali");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("巴利本") && x.includes("閱覽桌")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet lay sound per new card, with a caption for it", async () => {
      await press(o.page, "click", "lay", "E11-PM-pali");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "lay"); eq(log[0].witness, "E11-PM-pali"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".vinaya-parajika-caption").innerText()).includes("放下聲"), "sound caption");
      await press(o.page, "click", "lay", "E11-PM-pali");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "lay", "E11-PM-dharm");
      eq(await unitOnBoard(s.page, "E11-PM-dharm"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".vinaya-parajika").count(), 0, ".vinaya-parajika removed");
      eq(await page.locator('section[data-stage="vinaya-parajika"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "lay", "E11-PM-pali");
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
      await press(page, "click", "lay", "E11-PM-pali");
      eq(await unitOnBoard(page, "E11-PM-pali"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
