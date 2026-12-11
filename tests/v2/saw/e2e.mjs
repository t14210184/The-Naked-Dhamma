// Browser tests for the saw scene, using a contract-only harness (tests/v2/saw/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/saw/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/saw.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-saw";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-005-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/saw/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];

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

const root = (page) => page.locator(".saw");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.saw [data-act="${name}"]`;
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
// Drag a card onto a slot, aiming at the slot element's own bounding-box centre.
// A real drag can only start where the card is on screen, so bring the stage into
// view before measuring (closing the last panel moves focus below the stage).
async function dragCardToSlot(page, card, slot) {
  await page.locator(".saw-stage").scrollIntoViewIfNeeded();
  const from = await page.locator(`[data-part="card-${card}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  const to = await page.locator(`[data-part="slot-${slot}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
}
async function dragCardToPoint(page, card, point) {
  await page.locator(".saw-stage").scrollIntoViewIfNeeded();
  const from = await page.locator(`[data-part="card-${card}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(point.x, point.y, { steps: 12 });
  await page.mouse.up();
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".saw").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panels and no overflow", async () => {
      eq(await page.locator('section[data-stage="saw"] .saw').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("面板示意"), "model label visible");
      eq(await page.locator(".saw button").count() >= 6, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".saw-stage svg.saw-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");
      eq(await page.locator(".saw-stage svg.saw-art").count(), 1, "foreground svg present");
      eq(await page.locator(".saw-stage svg.saw-art").getAttribute("role"), "img", "foreground svg keeps role=img");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".saw-stage svg.saw-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".saw-stage svg.saw-art [data-layer]")];
        const stageHtml = document.querySelector(".saw-stage").innerHTML;
        const stageBox = document.querySelector(".saw-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='slot-vede']", "[data-part='card-vede']", "[data-part='card-saw']", "[data-part='tray']", ".w-drift"]
          .map((sel) => {
            const n = document.querySelector(`.saw-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".saw-stage .paper-piece").length,
          filters: document.querySelectorAll(".saw-stage filter").length,
          patterns: document.querySelectorAll(".saw-stage pattern").length,
          svgTexts: document.querySelectorAll(".saw-stage svg text").length,
          banned: /(halo|lotus|throne|temple|gold|buddha)/i.test(stageHtml),
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 3, "expected >= 3 stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.svgTexts, 0, "no SVG text elements; all text is HTML themed text");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".saw [data-act], .saw .saw-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".saw [onclick],.saw [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 6, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: panels reveal in story order; out-of-order tap is rejected; closing after all three`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "show-third");
      eq(await attr(page, "data-front"), "", "saw panel cannot be revealed first");
      ok((await page.locator(".saw-caption").innerText()).includes("要先翻開第一格"), "out-of-order message");
      await press(page, mode, "show-first");
      eq(await attr(page, "data-front"), "vede");
      eq(await attr(page, "data-outcome"), "vede");
      eq(await attr(page, "data-shown-vede"), "1");
      eq(await attr(page, "data-shown-turn"), "0");
      eq(await attr(page, "data-shown-saw"), "0");
      const vt = await page.locator('[data-part="card-vede"]').getAttribute("data-t");
      ok(vt && vt.includes("-104"), "vede card slid up to its slot: " + vt);
      ok((await page.locator(".saw-caption").innerText()).includes("第一格"), "caption mentions the first panel");
      ok(await page.locator('[data-panel-block="vede"]').isVisible(), "vede block visible");
      ok(await page.locator('[data-panel-block="turn"]').isHidden(), "turn block still hidden");
      ok(await page.locator('[data-panel-block="saw"]').isHidden(), "saw block still hidden");
      const vb = await page.locator('[data-panel-block="vede"]').innerText();
      ok(vb.includes(extras.panelCards.vede.snippet), "vede block shows the opening summary");
      ok(vb.includes("（登錄摘要，非經文逐字）") && vb.includes("C13-005-R9-01") && vb.includes("story"), "vede cite captioned with claim and field");
      ok(!vb.includes(extras.panelCards.turn.snippet) && !vb.includes(extras.panelCards.saw.snippet), "vede block carries no later summary");
      ok(await page.locator(".saw-closing").isHidden(), "closing hidden after one panel");
      await press(page, mode, "show-third");
      eq(await attr(page, "data-front"), "vede", "saw panel still cannot skip the turn panel");
      ok((await page.locator(".saw-caption").innerText()).includes("要先翻開第二格"), "skip message names the missing panel");
      await press(page, mode, "show-second");
      eq(await attr(page, "data-front"), "turn");
      eq(await attr(page, "data-shown-turn"), "1");
      const tb = await page.locator('[data-panel-block="turn"]').innerText();
      ok(tb.includes(extras.panelCards.turn.snippet), "turn block shows its summary");
      ok(!tb.includes(extras.panelCards.saw.snippet), "turn block carries no saw wording");
      ok(await page.locator('[data-panel-block="saw"]').isHidden(), "saw block still hidden, with its limitations beside it");
      await press(page, mode, "show-third");
      eq(await attr(page, "data-front"), "saw");
      eq(await attr(page, "data-all"), "1");
      const sb = await page.locator('[data-panel-block="saw"]').innerText();
      ok(sb.includes(extras.panelCards.saw.snippet), "saw block shows the saw summary");
      ok(sb.includes(extras.sawLimit.snippet), "saw block shows the limitations summary beside it");
      ok(sb.includes("（登錄摘要，非經文逐字）") && sb.includes("limitations"), "limitations cite captioned with its real field");
      ok(await page.locator(".saw-closing").isVisible(), "closing visible after all three panels");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".saw-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".saw-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim.story : (scene.quotes.find((s) => s.witness === q.who) && evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field]);
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E81-MN21"]) && c.includes(extras.witnessLabels["E81-MA193"]), "witness titles");
      ok(c.includes("（登錄摘要，非經文逐字）｜命題 C13-005-R9-01｜證據 E81-MN21｜欄位：support"), "quote caption carries claim, evidence, field and mark");
    });

    await R.T("visible text has no merit numbers, rankings or money wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry keeps what was shown; out-of-order taps add no history; same-panel re-select is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".saw-closing").isHidden(), "closing hidden after reset");
      ok(await page.locator('[data-panel-block="vede"]').isHidden(), "vede block hidden after reset");
      const before0 = (await history(page)).length;
      await press(page, "click", "show-second");
      eq((await history(page)).length, before0, "no history entry for an out-of-order tap");
      eq(await attr(page, "data-front"), "", "nothing revealed out of order");
      await press(page, "click", "show-first");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-shown-vede"), "1", "vede remembered after retry");
      await press(page, "click", "show-third");
      eq(await attr(page, "data-front"), "", "saw still cannot skip after a retry");
      await press(page, "click", "show-second");
      const before = (await history(page)).length;
      await press(page, "click", "show-second");
      eq((await history(page)).length, before, "no history entry for a no-op re-select");
      ok((await page.locator(".saw-caption").innerText()).includes("第二格已經翻開了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, vede, saw, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/saw-390-start.png`, fullPage: true });
        await press(page, "click", "show-first"); await page.waitForTimeout(900);
        await page.locator(".saw-stage").screenshot({ path: `${SHOTS}/saw-390-vede.png` });
        await press(page, "click", "show-second"); await press(page, "click", "show-third"); await page.waitForTimeout(900);
        await page.locator(".saw-stage").screenshot({ path: `${SHOTS}/saw-390-saw.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/saw-390-closing.png`, fullPage: true });
        for (const f of ["start", "vede", "saw", "closing"]) ok(fs.statSync(`${SHOTS}/saw-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space reveals all three panels in order, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "show-first", "Enter");
      eq(await attr(page, "data-front"), "vede");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-shown-vede"), "1", "vede remembered after retry");
      await press(page, "kbd", "show-second", "Space");
      eq(await attr(page, "data-front"), "turn");
      await press(page, "kbd", "show-third", "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "show-first"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "show-first");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "vede", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a card onto another panel's slot is rejected: panels never merge", async () => {
      const before = (await history(page)).length;
      await dragCardToSlot(page, "vede", "turn");
      eq((await history(page)).length, before, "no history entry for a wrong-slot drop");
      eq(await attr(page, "data-front"), "", "front unchanged after wrong-slot drop");
      eq(await attr(page, "data-shown-vede"), "0", "vede card never landed on the turn slot");
      ok((await page.locator(".saw-caption").innerText()).includes("這張卡片不能放到這一格"), "wrong-slot message");
    });
    await R.T("dragging the saw card onto its own slot first is rejected out of order", async () => {
      const before = (await history(page)).length;
      await dragCardToSlot(page, "saw", "saw");
      eq((await history(page)).length, before, "no history entry for an out-of-order drop");
      eq(await attr(page, "data-shown-saw"), "0", "saw panel not revealed out of order");
      ok((await page.locator(".saw-caption").innerText()).includes("要先翻開第一格"), "out-of-order drag message");
    });
    await R.T("dragging each card onto its own visible slot reveals the panels in order, like the buttons", async () => {
      await dragCardToSlot(page, "vede", "vede");
      await page.waitForFunction(() => document.querySelector(".saw").dataset.front === "vede");
      eq(await attr(page, "data-shown-vede"), "1");
      const before = (await history(page)).length;
      await dragCardToSlot(page, "turn", "vede");
      eq((await history(page)).length, before, "no history entry for turn card onto vede slot");
      eq(await attr(page, "data-shown-turn"), "0", "turn card never landed on the vede slot");
      await dragCardToSlot(page, "turn", "turn");
      await page.waitForFunction(() => document.querySelector(".saw").dataset.front === "turn");
      await dragCardToSlot(page, "saw", "saw");
      await page.waitForFunction(() => document.querySelector(".saw").dataset.all === "1");
      ok(await page.locator(".saw-closing").isVisible(), "closing visible after drag completes all panels");
    });
    await R.T("dropping a card outside every slot snaps back with a message and no history entry", async () => {
      await page.locator(".saw-stage").scrollIntoViewIfNeeded();
      const stage = await page.locator(".saw-stage").evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height * 0.96 }; });
      const before = (await history(page)).length;
      await dragCardToPoint(page, "saw", stage);
      eq((await history(page)).length, before, "no history entry for a drop outside the slots");
      eq(await attr(page, "data-all"), "1", "shown panels unchanged after a middle drop");
      ok((await page.locator(".saw-caption").innerText()).includes("卡片還沒有放到格子上"), "middle-drop message");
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
      await page.locator(act("show-first")).tap(); await page.locator(act("show-second")).tap(); await page.locator(act("show-third")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".saw *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".w-drift")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-vede"]')).transitionDuration, calm: document.querySelector(".saw").dataset.calm }));
      eq(anim.drift, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .saw, html.comfort body .saw *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .saw button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .saw button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("show-first")).tap();
        await page.screenshot({ path: `${SHOTS}/saw-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".w-drift").evaluate((n) => getComputedStyle(n).animationName), "saw-drift");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".saw").dataset.calm === "1");
      eq(await page.locator(".w-drift").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".saw").dataset.calm === "0");
      eq(await page.locator(".w-drift").evaluate((n) => getComputedStyle(n).animationName), "saw-drift");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no drift animation, no transitions, calm flagged, instant state change", async () => {
      const a = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".w-drift")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-vede"]')).transitionDuration, calm: document.querySelector(".saw").dataset.calm }));
      eq(a.drift, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(act("show-first")).tap();
      eq(await attr(page, "data-front"), "vede", "revealed instantly under reduced motion");
      const vt = await page.locator('[data-part="card-vede"]').getAttribute("data-t");
      ok(vt && vt.includes("-104"), "card transform set at once: " + vt);
    });
    await R.T("backdrop parallax is off under reduced motion", async () => {
      const box = await page.locator(".saw-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="mid"]').getAttribute("transform"), null, "foreground mid parallax off");
      eq(await page.locator('svg.saw-bg [data-layer="shelter"]').getAttribute("transform"), null, "backdrop shelter parallax off");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/saw-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("clouds drift in normal motion; nothing is timed by the player", async () => {
      eq(await page.locator(".w-drift").evaluate((n) => getComputedStyle(n).animationName), "saw-drift");
    });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".saw-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      const bt = await page.locator('svg.saw-bg [data-layer="shelter"]').getAttribute("transform");
      ok(bt && bt.startsWith("translate(-"), "backdrop shelter layer moved: " + bt);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("the card travels to its slot in normal motion (transition runs) and settles", async () => {
      await page.locator(act("show-first")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-part="card-vede"]'); return g && /-104/.test(g.getAttribute("data-t") || ""); });
      await page.waitForTimeout(850);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "show-first"); await press(page, "click", "show-second");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("第一格") && ann[1].includes("第二格"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet step sound per new panel, with a caption for it", async () => {
      await press(o.page, "click", "show-first");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "step"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".saw-caption").innerText()).includes("卡片輕放"), "sound caption");
      await press(o.page, "click", "show-first");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "show-second");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2);
      eq(log2[1].kind, "step");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "show-first");
      eq(await attr(s.page, "data-front"), "vede");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".saw").count(), 0, ".saw removed");
      eq(await page.locator('section[data-stage="saw"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["show-first", "retry", "show-second"]) await page.locator(act(name)).click();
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
      eq(await attr(page, "data-shown-vede"), "1", "state survives in the store and the new view shows it");
      eq(await attr(page, "data-front"), "turn");
      await press(page, "click", "show-third");
      eq(await attr(page, "data-all"), "1", "the new view can finish the panels");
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
      for (const n of document.querySelectorAll(".saw *")) {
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
        await press(page, "click", "show-first");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} vede contrast: ${JSON.stringify(bad)}`);
        await press(page, "click", "show-second");
        await press(page, "click", "show-third");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} saw/closing contrast: ${JSON.stringify(bad)}`);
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
