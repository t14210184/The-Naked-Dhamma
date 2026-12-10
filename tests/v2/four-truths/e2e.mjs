// Browser tests for the four-truths scene, using a contract-only harness (tests/v2/four-truths/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/four-truths/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras } from "../../../content/scenes/four-truths.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-four-truths";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-002-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/four-truths/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "得分", "積分", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "倒數", "計時", "福報", "成就"];
const KEYS = ["suffering", "origin", "cessation", "path"];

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

const root = (page) => page.locator(".four-truths");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.four-truths [data-act="${name}"]`;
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
const pair = async (page, mode, task, truth) => { await press(page, mode, `select-${task}`); await press(page, mode, `place-${truth}`); };
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const game = (page) => page.evaluate(() => window.__h.store.getState().game);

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".four-truths").innerText);
const centerOf = (page, sel) => page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
// Measure in viewport coordinates via getBoundingClientRect (works for SVG <g> where boundingBox() is null).
async function rectOf(page, sel) {
  const r = await page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
  if (r && r.width && r.height) return r;
  return page.locator(sel).boundingBox();
}
// Wait until the tile is sitting still (it may still be travelling back after a reset/retry),
// so the measured centre is where the pointer actually lands. Same helper as leaks/giving.
async function settleRect(page, sel) {
  let prev = null;
  for (let k = 0; k < 40; k++) {
    const cur = await rectOf(page, sel);
    if (prev && Math.abs(cur.x - prev.x) < 0.5 && Math.abs(cur.y - prev.y) < 0.5 && Math.abs(cur.width - prev.width) < 0.5 && Math.abs(cur.height - prev.height) < 0.5) return cur;
    prev = cur;
    await page.waitForTimeout(60);
  }
  return prev;
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled model and no overflow", async () => {
      eq(await page.locator('section[data-stage="four-truths"] .four-truths').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".four-truths button").count() >= 11, true, "buttons");
      eq(await page.locator(".four-truths [aria-disabled]").count(), 0, "no aria-disabled on operable controls");
      eq(await page.locator(act("retry")).getAttribute("data-idle"), "true", "bRetry marks idle via data-idle");
      const retryStyle = await page.evaluate(() => {
        const parse = (c) => c.match(/[\d.]+/g).map(Number);
        const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const bgOf = (n) => { let e = n; while (e) { const bc = getComputedStyle(e).backgroundColor; if (bc && bc !== "rgba(0, 0, 0, 0)" && bc !== "transparent") return bc; e = e.parentElement; } return "rgb(255, 255, 255)"; };
        const b = document.querySelector('.four-truths [data-act="retry"]');
        const cs = getComputedStyle(b);
        const L1 = lum(parse(cs.color)), L2 = lum(parse(bgOf(b)));
        return { opacity: cs.opacity, ratio: (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) };
      });
      eq(retryStyle.opacity, "1", "bRetry keeps full opacity");
      ok(retryStyle.ratio >= 4.5, `bRetry contrast >= 4.5:1 (got ${retryStyle.ratio.toFixed(2)})`);
      const vt = await visibleText(page);
      ok(vt.includes("專案登錄中的摘要") && !vt.includes("原句"), "quoteNote labels registry text as 摘要, not 原句");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".four-truths [data-act], .four-truths .four-truths-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".four-truths [onclick],.four-truths [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 10, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: own pairing shows its registry text; mismatched pairing shows that position's registry text, no penalty wording; closing after all four placed`, async () => {
      const mode = touch ? "tap" : "click";
      await pair(page, mode, "suffering", "suffering");
      eq((await game(page)).placed.suffering, "suffering");
      eq(await page.locator(act("retry")).getAttribute("data-idle"), "false", "bRetry active when a tile is placed");
      eq(await page.locator(".four-truths [aria-disabled]").count(), 0, "still no aria-disabled after placement");
      eq(await page.locator('[data-row="suffering"]').getAttribute("data-status"), "own");
      const rowText = await page.locator('[data-row="suffering"]').innerText();
      ok(rowText.includes("苦應充分認識"), "row shows registry text: " + rowText);
      ok(rowText.includes("命題 C11-002-R9-01") && rowText.includes("登錄欄位：story"), "row captioned with claim id and field");
      ok((await page.locator(".four-truths-caption").innerText()).includes("苦應充分認識"), "caption shows registry text");
      ok(await page.locator(".four-truths-closing").isHidden(), "closing hidden with one placed");
      // mismatched: put the origin tile onto the suffering position
      await pair(page, mode, "origin", "suffering");
      eq((await game(page)).placed.suffering, "origin");
      eq(await page.locator('[data-row="suffering"]').getAttribute("data-status"), "other");
      const cap = await page.locator(".four-truths-caption").innerText();
      ok(cap.includes("登錄寫苦是：苦應充分認識"), "mismatch caption shows that truth's registry text: " + cap);
      const t = await visibleText(page);
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}" after mismatch`);
      // complete all four with their own tiles
      await pair(page, mode, "suffering", "suffering");
      await pair(page, mode, "origin", "origin");
      await pair(page, mode, "cessation", "cessation");
      await pair(page, mode, "path", "path");
      eq(await attr(page, "data-all"), "1");
      eq(await attr(page, "data-placed"), "4");
      ok(await page.locator(".four-truths-closing").isVisible(), "closing visible after all placed");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".four-truths-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".four-truths-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E17-SN5611"]) && c.includes(extras.witnessLabels["E17-SA379"]), "witness titles");
      ok(c.includes("登錄摘要，非經文逐字") && c.includes("登錄欄位：support"), "quote captions name field and status");
      ok(c.includes("專案登錄中的摘要") && !c.includes("原句"), "saidNote labels registry text as 摘要, not 原句");
    });

    await R.T("retry keeps what was tried; place without selecting and same-value re-select are no-ops with a message", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-placed"), "0", "reset clears placements");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".four-truths-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      const before0 = (await history(page)).length;
      await press(page, "click", "place-suffering");
      eq((await history(page)).length, before0, "no history entry when no tile is selected");
      ok((await page.locator(".four-truths-caption").innerText()).includes("先選一塊牌"), "hint message");
      await press(page, "click", "select-origin");
      const before1 = (await history(page)).length;
      await press(page, "click", "select-origin");
      eq((await history(page)).length, before1, "same-value re-select is a no-op");
      await press(page, "click", "place-suffering");
      eq((await game(page)).placed.suffering, "origin");
      await press(page, "click", "retry");
      eq((await game(page)).placed.suffering, null, "retry lifts the tile");
      eq((await game(page)).tried.suffering, true, "tried kept after retry");
      eq(await page.locator("[data-row]").count(), 0, "rows cleared after retry");
    });

    if (width === 390) {
      await R.T("drag: dragging the suffering tile onto the origin plate places it there (drop target is the plate itself)", async () => {
        await press(page, "click", "reset");
        // Button clicks above may have scrolled the stage out of the viewport; mouse
        // coordinates are viewport coordinates, so bring the stage into view first (as leaks does).
        await page.locator(".four-truths-stage").scrollIntoViewIfNeeded();
        const tok = await settleRect(page, '[data-token="suffering"]');
        const mat = await rectOf(page, '[data-part="mat-origin"]');
        ok(!!tok && !!mat, "drag boxes measured");
        await page.mouse.move(tok.x + tok.width / 2, tok.y + tok.height / 2);
        await page.mouse.down();
        await page.mouse.move(mat.x + mat.width / 2, mat.y + mat.height / 2, { steps: 12 });
        await page.mouse.up();
        await page.waitForFunction(() => window.__h.store.getState().game.placed.origin === "suffering");
        eq(await page.locator('[data-row="origin"]').getAttribute("data-status"), "other");
        ok((await page.locator('[data-row="origin"]').innerText()).includes("登錄寫苦的集起是：苦的集起應斷除"), "dragged mismatch shows the position registry text");
        const beforeDrop = (await history(page)).length;
        const box = await page.locator(".four-truths-stage").boundingBox();
        const tok2 = await settleRect(page, '[data-token="path"]');
        await page.mouse.move(tok2.x + tok2.width / 2, tok2.y + tok2.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + 14, box.y + 14, { steps: 10 });
        await page.mouse.up();
        eq((await history(page)).length, beforeDrop, "off-target drag leaves game history unchanged");
        ok((await page.locator(".four-truths-caption").innerText()).includes("還沒有放到空位上"), "off-target drag shows visible caption");
      });
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/four-truths-390-start.png`, fullPage: true });
        await pair(page, "click", "suffering", "suffering");
        await page.waitForTimeout(1200);
        await page.locator(".four-truths-stage").screenshot({ path: `${SHOTS}/four-truths-390-placed.png` });
        await pair(page, "click", "origin", "origin");
        await pair(page, "click", "cessation", "cessation");
        await pair(page, "click", "path", "path");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/four-truths-390-closing.png`, fullPage: true });
        for (const f of ["start", "closing"]) ok(fs.statSync(`${SHOTS}/four-truths-390-${f}.png`).size > 10000, f);
        ok(fs.statSync(`${SHOTS}/four-truths-390-placed.png`).size > 5000, "placed");
      });
    }

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space selects and places all four; focus ring visible; again resets", async () => {
      await press(page, "kbd", "select-suffering", "Enter");
      eq((await game(page)).selectedTask, "suffering");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "place-suffering", "Space");
      eq((await game(page)).placed.suffering, "suffering");
      await press(page, "kbd", "select-path", "Enter");
      await press(page, "kbd", "place-path", "Space");
      await press(page, "kbd", "select-origin", "Enter");
      await press(page, "kbd", "place-origin", "Enter");
      await press(page, "kbd", "select-cessation", "Enter");
      await press(page, "kbd", "place-cessation", "Space");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-placed"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "select-suffering"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await pair(page, "click", "suffering", "suffering");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq((await game(page)).placed.suffering, "suffering", "game untouched by source view");
      eq(await page.evaluate(() => window.__h.store.getState().reading.opened.length), 0, "reading untouched");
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
      await pair(page, "tap", "suffering", "suffering");
      await pair(page, "tap", "origin", "origin");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".four-truths *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ wheel: getComputedStyle(document.querySelector(".ft-wheel-spin")).animationName, tr: getComputedStyle(document.querySelector(".ft-tx")).transitionDuration, calm: document.querySelector(".four-truths").dataset.calm }));
      eq(anim.wheel, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .four-truths, html.comfort body .four-truths *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .four-truths button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .four-truths button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 10, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.screenshot({ path: `${SHOTS}/four-truths-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".ft-wheel-spin").evaluate((n) => getComputedStyle(n).animationName), "four-truths-spin");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".four-truths").dataset.calm === "1");
      eq(await page.locator(".ft-wheel-spin").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".four-truths").dataset.calm === "0");
      eq(await page.locator(".ft-wheel-spin").evaluate((n) => getComputedStyle(n).animationName), "four-truths-spin");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no wheel spin, no sway, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ wheel: getComputedStyle(document.querySelector(".ft-wheel-spin")).animationName, tr: getComputedStyle(document.querySelector(".ft-tx")).transitionDuration, calm: document.querySelector(".four-truths").dataset.calm }));
      eq(a.wheel, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".four-truths-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      await pair(page, "tap", "suffering", "suffering");
      eq((await game(page)).placed.suffering, "suffering", "placement applied at once");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/four-truths-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await pair(page, "click", "suffering", "suffering");
      await pair(page, "click", "origin", "suffering");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 4 && ann.some((a) => a.includes("苦應充分認識")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new placement, with a caption for it, none for a no-op", async () => {
      await pair(o.page, "click", "suffering", "suffering");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".four-truths-caption").innerText()).includes("放下的聲音"), "sound caption");
      await pair(o.page, "click", "suffering", "suffering");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await pair(s.page, "click", "path", "path");
      eq((await game(s.page)).placed.path, "path");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".four-truths").count(), 0, ".four-truths removed");
      eq(await page.locator('section[data-stage="four-truths"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["select-suffering", "place-suffering", "select-origin"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".four-truths-stage").boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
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
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await pair(page, "click", "cessation", "cessation");
      eq((await game(page)).placed.cessation, "cessation", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
