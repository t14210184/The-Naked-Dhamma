// Browser tests for the fruit scene, using a contract-only harness (tests/v2/fruit/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/fruit/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/fruit.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-fruit";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-018-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/fruit/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];
const ORDER = ["servant", "dependent", "deeper", "confession"];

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

const root = (page) => page.locator(".fruit");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.fruit [data-act="${name}"]`;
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
async function dragCardTo(page, step, slotStep) {
  // a person can only drag what is on screen: bring the whole stage into view first
  // (a preceding button click may have scrolled it away on a narrow phone)
  await page.locator(".fruit-stage").scrollIntoViewIfNeeded();
  const card = await page.locator(`[data-part="card-${step}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  const slot = await page.locator(`[data-part="slot-${slotStep}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  await page.mouse.move(card.x, card.y);
  await page.mouse.down();
  await page.mouse.move(slot.x, slot.y, { steps: 12 });
  await page.mouse.up();
}
async function dragCardOutside(page, step) {
  await page.locator(".fruit-stage").scrollIntoViewIfNeeded();
  const card = await page.locator(`[data-part="card-${step}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  const stage = await page.locator(".fruit-stage").evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y }; });
  await page.mouse.move(card.x, card.y);
  await page.mouse.down();
  await page.mouse.move(stage.x + 8, stage.y + 8, { steps: 12 });
  await page.mouse.up();
}
async function svgClientPoint(page, sx, sy) {
  return page.locator(".fruit-stage svg").evaluate((svg, [x, y]) => {
    const r = svg.getBoundingClientRect();
    return { x: r.left + (x / 320) * r.width, y: r.top + (y / 240) * r.height };
  }, [sx, sy]);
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".fruit").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled steps and no overflow; art has no faces", async () => {
      eq(await page.locator('section[data-stage="fruit"] .fruit').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("問答示意"), "model label visible");
      eq(await page.locator(".fruit button").count() >= 7, true, "buttons");
      const faces = await page.evaluate(() => document.querySelectorAll(".fruit svg .pp, .fruit svg image, .fruit svg text").length);
      eq(faces, 0, "no faces, images or text figures in the art");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".fruit [data-act], .fruit .fruit-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".fruit [onclick],.fruit [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 7, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: out-of-order ask is rejected, then servant, dependent, deeper, confession in sequence; closing after the fourth`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "ask-dependent");
      eq(await attr(page, "data-front"), "", "dependent first is rejected");
      eq((await history(page)).length, 0, "no history entry for an out-of-order ask");
      ok((await page.locator(".fruit-caption").innerText()).includes("還沒輪到那一步"), "out-of-order message");
      for (const step of ORDER) {
        await press(page, mode, `ask-${step}`);
        eq(await attr(page, "data-front"), step, `${step} in front`);
        eq(await attr(page, "data-outcome"), step);
        eq(await attr(page, `data-revealed-${step}`), "1");
        const t = await page.locator(`[data-part="card-${step}"]`).getAttribute("data-t");
        ok(t && t.includes("92"), `${step} card slid to its position: ` + t);
        ok(await page.locator(`[data-step-block="${step}"]`).isVisible(), `${step} block visible`);
        const bt = await page.locator(`[data-step-block="${step}"]`).innerText();
        ok(bt.includes(extras.stepCards[step].snippet), `${step} block shows its registry summary`);
        ok(bt.includes("（登錄摘要，非經文逐字）") && bt.includes("C00-018-R9-01") && bt.includes("欄位：story"), `${step} cite captioned`);
        if (step !== "confession") ok(await page.locator(".fruit-closing").isHidden(), `closing hidden after ${step}`);
      }
      eq(await attr(page, "data-complete"), "1");
      ok(await page.locator(".fruit-closing").isVisible(), "closing visible after all four steps");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      const conf = await page.locator('[data-step-block="confession"]').innerText();
      ok(conf.includes("但不等於已造成的傷害及障礙從未發生"), "confession keeps regret from erasing consequences");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".fruit-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".fruit-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim.story : (scene.quotes.find((s) => s.witness === q.who) && evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field]);
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E00-FRUIT-DN2"]) && c.includes(extras.witnessLabels["E00-FRUIT-DA27"]), "witness titles");
      ok(c.includes("（登錄摘要，非經文逐字）｜命題 C00-018-R9-01｜證據 E00-FRUIT-DN2｜欄位：support"), "quote caption carries claim, evidence, field and mark");
    });

    await R.T("visible text has no merit numbers, rankings or money wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry keeps what was revealed; skipping is rejected; same-step re-ask is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-complete"), "0", "reset clears completion");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".fruit-closing").isHidden(), "closing hidden after reset");
      ok(await page.locator('[data-step-block="servant"]').isHidden(), "servant block hidden after reset");
      await press(page, "click", "ask-deeper");
      eq(await attr(page, "data-front"), "", "skipping to deeper is rejected");
      await press(page, "click", "ask-servant");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-revealed-servant"), "1", "servant remembered after retry");
      await press(page, "click", "ask-dependent");
      const before = (await history(page)).length;
      await press(page, "click", "ask-servant");
      eq((await history(page)).length, before, "no history entry for a same-step re-ask");
      ok((await page.locator(".fruit-caption").innerText()).includes("第一步已經問出來了"), "no-op message");
      await press(page, "click", "ask-deeper");
      await press(page, "click", "ask-confession");
      eq(await attr(page, "data-complete"), "1", "in-order asks after retry also complete");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, servant, confession, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/fruit-390-start.png`, fullPage: true });
        await press(page, "click", "ask-servant"); await page.waitForTimeout(900);
        await page.locator(".fruit-stage").screenshot({ path: `${SHOTS}/fruit-390-servant.png` });
        await press(page, "click", "ask-dependent"); await press(page, "click", "ask-deeper"); await press(page, "click", "ask-confession");
        await page.waitForTimeout(900);
        await page.locator(".fruit-stage").screenshot({ path: `${SHOTS}/fruit-390-confession.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/fruit-390-closing.png`, fullPage: true });
        for (const f of ["start", "servant", "confession", "closing"]) ok(fs.statSync(`${SHOTS}/fruit-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space asks all four steps in sequence; focus ring is visible", async () => {
      await press(page, "kbd", "ask-servant", "Enter");
      eq(await attr(page, "data-front"), "servant");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-revealed-servant"), "1");
      await press(page, "kbd", "ask-dependent", "Space");
      eq(await attr(page, "data-front"), "dependent");
      await press(page, "kbd", "ask-deeper", "Enter");
      await press(page, "kbd", "ask-confession", "Space");
      eq(await attr(page, "data-complete"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-complete"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "ask-servant"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "ask-servant");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "servant", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a future card onto its own position is rejected out of order", async () => {
      await dragCardTo(page, "confession", "confession");
      eq((await history(page)).length, 0, "no history entry for an out-of-order drop");
      eq(await attr(page, "data-front"), "", "nothing in front after out-of-order drop");
      eq(await attr(page, "data-revealed-confession"), "0", "confession card never landed");
      ok((await page.locator(".fruit-caption").innerText()).includes("還沒輪到那一步"), "out-of-order message");
    });
    await R.T("dragging a card onto another step's visible position is rejected: the drop target is the position element itself", async () => {
      await dragCardTo(page, "servant", "dependent");
      eq((await history(page)).length, 0, "no history entry for a cross-position drop");
      eq(await attr(page, "data-revealed-servant"), "0", "servant card never landed on the wrong position");
      ok((await page.locator(".fruit-caption").innerText()).includes("卡要放到自己的位置"), "cross-position message");
    });
    await R.T("dropping a card outside every position snaps it back with a message", async () => {
      await dragCardOutside(page, "servant");
      eq((await history(page)).length, 0, "no history entry for an outside drop");
      ok((await page.locator(".fruit-caption").innerText()).includes("卡還沒放到桌上的位置"), "outside-drop message");
    });
    await R.T("dragging the next card onto its own position asks it, exactly like the buttons", async () => {
      await dragCardTo(page, "servant", "servant");
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.front === "servant");
      await dragCardTo(page, "dependent", "deeper");
      eq(await attr(page, "data-front"), "servant", "cross-position drop leaves the front unchanged");
      await dragCardTo(page, "dependent", "dependent");
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.front === "dependent");
      await press(page, "click", "ask-deeper");
      await dragCardTo(page, "confession", "confession");
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.complete === "1");
      ok(await page.locator(".fruit-closing").isVisible(), "closing visible after drag completes the sequence");
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-complete"), "0", "buttons still work after dragging");
    });
    await R.T("repeated outside/rejected drags do not hijack adjacent forgiving-grab cards", async () => {
      for (let i = 0; i < 4; i++) {
        await dragCardOutside(page, "servant");
        await dragCardTo(page, "servant", "dependent");
      }
      await dragCardTo(page, "servant", "servant");
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.front === "servant");
      await dragCardTo(page, "dependent", "dependent");
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.front === "dependent");
      // Cross-slot drop of confession onto dependent slot previously left a phantom snap-back
      // hit line passing beneath card-deeper and hijacking grabs just below card-deeper.
      await dragCardTo(page, "confession", "dependent");
      eq(await attr(page, "data-revealed-deeper"), "0");
      const grabBelowDeeper = await svgClientPoint(page, 197, 138);
      const deeperSlot = await svgClientPoint(page, 197, 191);
      await page.mouse.move(grabBelowDeeper.x, grabBelowDeeper.y);
      await page.mouse.down();
      await page.mouse.move(deeperSlot.x, deeperSlot.y, { steps: 12 });
      await page.mouse.up();
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.front === "deeper");
      eq(await attr(page, "data-revealed-deeper"), "1", "forgiving grab picks deeper, not old confession snap path");
    });
    await R.T("stray pointerId and scroll during drag do not abort or mis-hit an active drag", async () => {
      await page.locator(".fruit-stage").scrollIntoViewIfNeeded();
      const from = await svgClientPoint(page, 271, 99);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x, from.y + 30, { steps: 4 });
      await page.evaluate(() => {
        window.dispatchEvent(new PointerEvent("pointermove", { pointerId: 99, clientX: 10, clientY: 10, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 99, clientX: 10, clientY: 10, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 99, clientX: 10, clientY: 10, bubbles: true }));
        window.scrollBy(0, 24);
      });
      const to = await svgClientPoint(page, 271, 191);
      await page.mouse.move(to.x, to.y, { steps: 8 });
      await page.mouse.up();
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.complete === "1");
    });
    await R.T("stage partly off-screen still allows dragging visible card onto visible slot", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      await page.evaluate(() => {
        const r = document.querySelector(".fruit-stage").getBoundingClientRect();
        window.scrollTo(0, window.scrollY + r.top + r.height * 0.3);
      });
      const visibleCardLower = await svgClientPoint(page, 49, 108);
      const slot = await svgClientPoint(page, 49, 191);
      await page.mouse.move(visibleCardLower.x, visibleCardLower.y);
      await page.mouse.down();
      await page.mouse.move(slot.x, slot.y, { steps: 10 });
      await page.mouse.up();
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.front === "servant");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag-touch");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("touch context: stage svg has touch-action:none and touch pointer drag + tap buttons work", async () => {
      const ta = await page.evaluate(() => ({
        svg: getComputedStyle(document.querySelector(".fruit-stage svg")).touchAction,
        card: getComputedStyle(document.querySelector('[data-part="card-servant"]')).touchAction,
      }));
      eq(ta.svg, "none", "stage svg touch-action must be none");
      eq(ta.card, "none", "card touch-action must be none");
      await page.locator(".fruit-stage").scrollIntoViewIfNeeded();
      const from = await svgClientPoint(page, 49, 99);
      const to = await svgClientPoint(page, 49, 191);
      await page.evaluate(([f, t]) => {
        const card = document.querySelector('[data-part="card-servant"]');
        card.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 2, pointerType: "touch", clientX: f.x, clientY: f.y, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointermove", { pointerId: 2, pointerType: "touch", clientX: (f.x + t.x) / 2, clientY: (f.y + t.y) / 2, bubbles: true }));
        window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 2, pointerType: "touch", clientX: t.x, clientY: t.y, bubbles: true }));
      }, [from, to]);
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.front === "servant");
      await press(page, "tap", "ask-dependent");
      eq(await attr(page, "data-front"), "dependent");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const step of ORDER) await page.locator(act(`ask-${step}`)).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".fruit *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".f-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-servant"]')).transitionDuration, calm: document.querySelector(".fruit").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .fruit, html.comfort body .fruit *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .fruit button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 7 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .fruit button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 7, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 8, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("ask-servant")).tap();
        await page.screenshot({ path: `${SHOTS}/fruit-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".f-sway").evaluate((n) => getComputedStyle(n).animationName), "fruit-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.calm === "1");
      eq(await page.locator(".f-sway").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".fruit").dataset.calm === "0");
      eq(await page.locator(".f-sway").evaluate((n) => getComputedStyle(n).animationName), "fruit-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway animation, no transitions, calm flagged, instant state change", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".f-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-servant"]')).transitionDuration, calm: document.querySelector(".fruit").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(act("ask-servant")).tap();
      eq(await attr(page, "data-front"), "servant", "asked instantly under reduced motion");
      const t = await page.locator('[data-part="card-servant"]').getAttribute("data-t");
      ok(t && t.includes("92"), "card transform set at once: " + t);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/fruit-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("tree foliage sways in normal motion; nothing is timed by the player", async () => {
      eq(await page.locator(".f-sway").evaluate((n) => getComputedStyle(n).animationName), "fruit-sway");
    });
    await R.T("the card travels to its position in normal motion (transition runs) and settles", async () => {
      await page.locator(act("ask-servant")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-part="card-servant"]'); return g && /92/.test(g.getAttribute("data-t") || ""); });
      await page.waitForTimeout(850);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "ask-servant"); await press(page, "click", "ask-dependent");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("第一步") && ann[1].includes("第二步"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet ask sound per new ask, with a caption for it", async () => {
      await press(o.page, "click", "ask-servant");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "ask"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".fruit-caption").innerText()).includes("卡片輕放"), "sound caption");
      await press(o.page, "click", "ask-servant");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "ask-dependent");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2);
      eq(log2[1].kind, "ask");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "ask-servant");
      eq(await attr(s.page, "data-front"), "servant");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".fruit").count(), 0, ".fruit removed");
      eq(await page.locator('section[data-stage="fruit"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["ask-servant", "retry", "ask-dependent"]) await page.locator(act(name)).click();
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
      await press(page, "click", "ask-deeper");
      eq(await attr(page, "data-front"), "deeper", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
