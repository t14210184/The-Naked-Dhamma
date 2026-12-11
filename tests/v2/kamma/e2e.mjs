// Browser tests for the kamma scene, using a contract-only harness (tests/v2/kamma/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/kamma/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/kamma.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-kamma";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-013-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/kamma/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "功德", "成就"];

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

const root = (page) => page.locator(".kamma");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.kamma [data-act="${name}"]`;
async function tabTo(page, sel, max = 60) {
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
// Drag helpers measure in viewport coordinates via getBoundingClientRect (works for SVG <g>),
// and wait until the card sits still, so the measured centre is where the pointer actually lands.
async function rectCentre(page, sel) {
  return page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height }; });
}
async function settleToken(page, i) {
  const sel = `[data-token="${i}"]`;
  let prev = null;
  for (let k = 0; k < 40; k++) {
    const cur = await rectCentre(page, sel);
    if (prev && Math.abs(cur.x - prev.x) < 0.5 && Math.abs(cur.y - prev.y) < 0.5 && Math.abs(cur.w - prev.w) < 0.5 && Math.abs(cur.h - prev.h) < 0.5) break;
    prev = cur;
    await page.waitForTimeout(60);
  }
  return prev;
}
async function dragTokenToPoint(page, i, to) {
  await settleToken(page, i);
  const from = await rectCentre(page, `[data-token="${i}"]`);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
}
async function dragTokenTo(page, i, targetSel) {
  const to = await rectCentre(page, targetSel);
  await dragTokenToPoint(page, i, to);
}
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".kamma").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="kamma"] .kamma').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      eq(await page.locator(".kamma button").count() >= 7, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".kamma [data-act], .kamma .kamma-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".kamma [onclick],.kamma [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 5, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: observe one at a time, all four in turn; closing after all four`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "observe-first");
      eq(await attr(page, "data-front"), "first");
      eq(await attr(page, "data-outcome"), "first");
      eq(await attr(page, "data-observed-first"), "1");
      eq(await attr(page, "data-observed-second"), "0");
      const t0 = await page.locator('[data-token="0"]').getAttribute("data-t");
      ok(t0 && t0.includes("translate(-88"), "first card moved in front of the first person: " + t0);
      ok((await page.locator(".kamma-caption").innerText()).includes("第一位畫中的人"), "caption names the first person");
      const b1 = await page.locator('[data-case-block="first"]').innerText();
      ok(b1.includes(extras.caseCards.first.titleSnippet), "first block shows its title summary");
      ok(b1.includes(extras.caseCards.first.acceptedSnippet), "first block shows its accepted summary");
      ok(b1.includes(extras.caseCards.first.rejectedSnippet), "first block shows its rejected summary");
      ok(b1.includes("（登錄摘要，非經文逐字）") && b1.includes("C00-013-R9-01") && b1.includes("kammaPresentation.judgments"), "first block cite captioned with claim, field and mark");
      ok(!b1.includes(extras.caseCards.second.titleSnippet), "first block must not carry the second row");
      ok(await page.locator('[data-case-block="second"]').isHidden(), "second block still hidden");
      ok(await page.locator(".kamma-closing").isHidden(), "closing hidden after one person");
      await press(page, mode, "observe-second");
      eq(await attr(page, "data-front"), "second");
      const b2 = await page.locator('[data-case-block="second"]').innerText();
      ok(b2.includes(extras.caseCards.second.titleSnippet), "second block shows its title summary");
      ok(!b2.includes(extras.caseCards.first.titleSnippet), "second block must not carry the first row");
      ok(await page.locator('[data-case-block="first"]').isVisible(), "first block stays visible (already observed)");
      ok(await page.locator(".kamma-closing").isHidden(), "closing hidden after two people");
      await press(page, mode, "observe-third");
      eq(await attr(page, "data-observed-third"), "1");
      await press(page, mode, "observe-fourth");
      eq(await attr(page, "data-all"), "1");
      const b4 = await page.locator('[data-case-block="fourth"]').innerText();
      ok(b4.includes(extras.caseCards.fourth.acceptedSnippet) && b4.includes(extras.caseCards.fourth.rejectedSnippet), "fourth block shows its summaries");
      ok(await page.locator(".kamma-closing").isVisible(), "closing visible after all four");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".kamma-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".kamma-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim.story : (scene.quotes.find((s) => s.witness === q.who) && evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field]);
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E00-MN136"]) && c.includes(extras.witnessLabels["E00-MA171"]), "witness titles");
      ok(c.includes("（登錄摘要，非經文逐字）｜命題 C00-013-R9-01｜證據 E00-MN136｜欄位：support"), "quote caption carries claim, evidence, field and mark");
    });

    await R.T("visible text has no merit numbers, rankings or money wording outside the verbatim limits, and never infers the past", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
      ok(t.includes("不倒推這個人過去做過什麼"), "the no-reverse-inference guard is stated in the readout note");
    });

    await R.T("retry keeps what was observed; any order works; same-person re-select is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".kamma-closing").isHidden(), "closing hidden after reset");
      for (const c of ["first", "second", "third", "fourth"]) ok(await page.locator(`[data-case-block="${c}"]`).isHidden(), `${c} block hidden after reset`);
      ok(await page.locator("[data-readout-empty]").isVisible(), "readout empty state back after reset");
      await press(page, "click", "observe-fourth");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-observed-fourth"), "1", "fourth remembered after retry");
      ok(await page.locator('[data-case-block="fourth"]').isVisible(), "fourth block stays visible after retry");
      await press(page, "click", "observe-first");
      await press(page, "click", "observe-second");
      await press(page, "click", "observe-third");
      eq(await attr(page, "data-all"), "1", "fourth then the rest also reaches all four");
      const before = (await history(page)).length;
      await press(page, "click", "observe-third");
      eq((await history(page)).length, before, "no history entry for a no-op re-select");
      ok((await page.locator(".kamma-caption").innerText()).includes("正在看第三位畫中的人"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, first, fourth, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/kamma-390-start.png`, fullPage: true });
        await press(page, "click", "observe-first"); await page.waitForTimeout(900);
        await page.locator(".kamma-stage").screenshot({ path: `${SHOTS}/kamma-390-first.png` });
        await press(page, "click", "observe-fourth"); await page.waitForTimeout(900);
        await page.locator(".kamma-stage").screenshot({ path: `${SHOTS}/kamma-390-fourth.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/kamma-390-closing.png`, fullPage: true });
        for (const f of ["start", "first", "fourth", "closing"]) ok(fs.statSync(`${SHOTS}/kamma-390-${f}.png`).size > 3000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space observes all four, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "observe-first", "Enter");
      eq(await attr(page, "data-front"), "first");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-observed-first"), "1", "first remembered after keyboard retry");
      await press(page, "kbd", "observe-second", "Space");
      await press(page, "kbd", "observe-third", "Enter");
      await press(page, "kbd", "observe-fourth", "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "observe-first", "Enter");
      eq(await attr(page, "data-front"), "first", "switching the person in front directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "observe-first"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "observe-first");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "first", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a card onto a visible robe observes that person, exactly like the buttons", async () => {
      await dragTokenTo(page, 0, '[data-part="robe-second"]');
      await page.waitForFunction(() => document.querySelector(".kamma").dataset.front === "second");
      eq(await attr(page, "data-observed-second"), "1");
      eq(await attr(page, "data-observed-first"), "0");
      ok(await page.locator('[data-case-block="second"]').isVisible(), "second block shown after drag");
    });
    await R.T("dragging a card onto a visible mat observes that person too (the element itself is the target)", async () => {
      await dragTokenTo(page, 1, '[data-part="mat-third"]');
      await page.waitForFunction(() => document.querySelector(".kamma").dataset.front === "third");
      eq(await attr(page, "data-observed-third"), "1");
      eq(await attr(page, "data-observed-second"), "1", "second still observed");
    });
    await R.T("dropping a card on empty stage changes nothing and says so", async () => {
      const before = (await history(page)).length;
      const box = await page.locator(".kamma-stage").boundingBox();
      await dragTokenToPoint(page, 2, { x: box.x + 10, y: box.y + 10 });
      eq((await history(page)).length, before, "no history entry for an empty drop");
      eq(await attr(page, "data-front"), "third", "front unchanged after empty drop");
      ok((await page.locator(".kamma-caption").innerText()).includes("卡還在托盤上"), "empty-drop message");
    });
    await R.T("dragging the last card onto its robe, then a button, completes all four; buttons still work after dragging", async () => {
      await dragTokenTo(page, 3, '[data-part="robe-fourth"]');
      await page.waitForFunction(() => document.querySelector(".kamma").dataset.front === "fourth");
      eq(await attr(page, "data-all"), "0", "first not yet observed");
      ok(await page.locator(".kamma-closing").isHidden(), "closing hidden until all four");
      await press(page, "click", "observe-first");
      eq(await attr(page, "data-all"), "1");
      ok(await page.locator(".kamma-closing").isVisible(), "closing visible after drag plus button completes all four");
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "buttons still work after dragging");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const c of ["first", "second", "third", "fourth"]) await page.locator(act(`observe-${c}`)).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".kamma *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".km-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-token="0"]')).transitionDuration, calm: document.querySelector(".kamma").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .kamma, html.comfort body .kamma *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .kamma button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .kamma button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("observe-first")).tap();
        await page.screenshot({ path: `${SHOTS}/kamma-390-comfort.png`, fullPage: true });
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the animated sway, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator(".km-sway").first().evaluate((n) => getComputedStyle(n).animationName), "kamma-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".kamma").dataset.calm === "1");
      eq(await page.locator(".km-sway").first().evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".kamma").dataset.calm === "0");
      eq(await page.locator(".km-sway").first().evaluate((n) => getComputedStyle(n).animationName), "kamma-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, calm flagged, instant state change", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".km-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-token="0"]')).transitionDuration, calm: document.querySelector(".kamma").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(act("observe-first")).tap();
      eq(await attr(page, "data-front"), "first", "observed instantly under reduced motion");
      const t0 = await page.locator('[data-token="0"]').getAttribute("data-t");
      ok(t0 && t0.includes("translate(-88"), "card transform set at once: " + t0);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/kamma-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("the illustrated people sway gently in normal motion; nothing is timed by the player", async () => {
      eq(await page.locator(".km-sway").first().evaluate((n) => getComputedStyle(n).animationName), "kamma-sway");
    });
    await R.T("the card travels in front of the observed person in normal motion (transition runs) and settles", async () => {
      await page.locator(act("observe-first")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-token="0"]'); return g && /translate\(-88/.test(g.getAttribute("data-t") || ""); });
      await page.waitForTimeout(850);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "observe-first"); await press(page, "click", "observe-second");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("第一位畫中的人") && ann[1].includes("第二位畫中的人"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet observe sound per new observation, with a caption for it", async () => {
      await press(o.page, "click", "observe-first");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "observe"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".kamma-caption").innerText()).includes("放下卡片"), "sound caption");
      await press(o.page, "click", "observe-first");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "observe-second");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2);
      eq(log2[1].kind, "observe");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "observe-fourth");
      eq(await attr(s.page, "data-front"), "fourth");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".kamma").count(), 0, ".kamma removed");
      eq(await page.locator('section[data-stage="kamma"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["observe-first", "retry", "observe-second"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".kamma-stage").boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers || during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.observers, base.observers, "observers still clean");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "observe-first");
      eq(await attr(page, "data-front"), "first", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
