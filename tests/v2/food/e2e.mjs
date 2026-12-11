// Browser tests for the food scene, using a contract-only harness (tests/v2/food/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/food/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/food.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C15-002-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/food/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "羊", "欠款", "債"];
const QUESTIONS = ["seen", "heard", "suspected"];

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

const root = (page) => page.locator(".food");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.food [data-act="${name}"]`;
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
const settleCard = (page, q) => page.waitForFunction((qq) => { const c = document.querySelector(`[data-part="card-${qq}"]`); return c && c.dataset.checked === "1"; }, q, { timeout: 4000 });
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const bowlCentre = (page) => page.evaluate(() => {
  const b = document.querySelector('[data-drop="bowl"]');
  b.scrollIntoView({ block: "center" });
  const r = b.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, left: r.left, right: r.right, bottom: r.bottom };
});
async function dragCardTo(page, q, to) {
  const from = await page.locator(`[data-part="card-${q}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  ok(from.x > 0 && from.y > 0, `card ${q} has a box`);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
  return from;
}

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".food").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled model and no overflow; no face is drawn", async () => {
      eq(await page.locator('section[data-stage="food"] .food').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("三查示意"), "model label visible");
      eq(await page.locator(".food button").count() >= 5, true, "buttons");
      eq(await page.locator(".food .pp").count(), 0, "no puppet/person face in the art");
      eq(await page.locator('[data-drop="bowl"]').count(), 1, "visible bowl drop target present");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".food-stage svg.food-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");
      const art = page.locator(".food-stage svg.food-art");
      eq(await art.count(), 1, "stage art svg present");
      eq((await art.getAttribute("aria-label") || "").includes("畫面是現代改編的示意圖"), true, "stage art labelled with the modern-adaptation stage label");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".food-stage svg.food-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".food-stage svg.food-art [data-layer]")];
        const stageHtml = document.querySelector(".food-stage").innerHTML;
        const stageBox = document.querySelector(".food-stage").getBoundingClientRect();
        const visibleParts = ["[data-drop='bowl']", "[data-part='bowl-food']", "[data-part='card-seen']", "[data-part='card-heard']", "[data-part='card-suspected']", "[data-part='steam']", "[data-layer='wood-table']"]
          .map((sel) => {
            const n = document.querySelector(`.food-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right && r.bottom > stageBox.top && r.top < stageBox.bottom) };
          });
        const hiddenLayers = [...bgLayers, ...artLayers];
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          interactiveInHidden: hiddenLayers.filter((n) => n.querySelector("button, a[href], [tabindex], [data-drag-card], [data-drop]")).length,
          paperPieces: document.querySelectorAll(".food-stage .paper-piece").length,
          filters: document.querySelectorAll(".food-stage filter").length,
          patterns: document.querySelectorAll(".food-stage pattern").length,
          banned: /(halo|lotus|throne|temple|gold|buddha)/i.test(stageHtml),
          svgTexts: document.querySelectorAll(".food-stage svg text").length,
          puppets: document.querySelectorAll(".food-stage .pp").length,
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      for (const name of ["sky-hills", "shelter", "far-field", "earth-ground"]) ok(layerCheck.bgNames.includes(name), "backdrop layer present: " + name);
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 3, "expected >= 3 stage art layers: " + layerCheck.artNames.join(","));
      for (const name of ["far", "mid", "wood-table"]) ok(layerCheck.artNames.includes(name), "stage art layer present: " + name);
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      eq(layerCheck.interactiveInHidden, 0, "aria-hidden layers contain no interactive elements");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      eq(layerCheck.svgTexts, 0, "no svg text elements in the picture (icon-only art)");
      eq(layerCheck.puppets, 0, "no puppet/person figure in the art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".food [data-act], .food .food-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".food [onclick],.food [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 5, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: seen, heard, suspected in turn; bowl never changes; closing after all three`, async () => {
      const mode = touch ? "tap" : "click";
      const bowlBefore = await page.locator('[data-part="bowl-food"]').evaluate((n) => n.innerHTML);
      await press(page, mode, "check-seen");
      eq(await attr(page, "data-focus"), "seen");
      eq(await attr(page, "data-checked-seen"), "1");
      eq(await attr(page, "data-checked-heard"), "0");
      await settleCard(page, "seen");
      ok((await page.locator(".food-caption").innerText()).includes("沒有變"), "caption: bowl contents unchanged");
      eq(await page.locator('[data-part="bowl-food"]').evaluate((n) => n.innerHTML), bowlBefore, "bowl contents identical after checking");
      ok(await page.locator('[data-card-block="seen"]').isVisible(), "seen card block visible");
      ok(await page.locator('[data-card-block="heard"]').isHidden(), "heard card block still hidden");
      ok(await page.locator(".food-closing").isHidden(), "closing hidden after one check");
      await press(page, mode, "check-heard");
      eq(await attr(page, "data-focus"), "heard");
      await press(page, mode, "check-suspected");
      eq(await attr(page, "data-focus"), "suspected");
      eq(await attr(page, "data-all"), "1");
      eq(await page.locator('[data-part="bowl-food"]').evaluate((n) => n.innerHTML), bowlBefore, "bowl contents identical after all checks");
      ok(await page.locator(".food-closing").isVisible(), "closing visible after all three");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout and closing quotes are literal registry text captioned with claim/evidence ID and the real field", async () => {
      for (const q of QUESTIONS) {
        const entry = extras.checkCards[q];
        const block = await page.locator(`[data-card-block="${q}"]`).innerText();
        ok(block.includes(entry.snippet), `${q} snippet shown`);
        ok(block.includes("（登錄摘要，非經文逐字）"), `${q} summary mark`);
        ok(block.includes("C15-002-R9-01") && block.includes(entry.sourceId) && block.includes(entry.field), `${q} caption ids/field`);
        ok(evidence(entry.sourceId)[entry.field].includes(entry.snippet), `${q} literal in cited field`);
      }
      const c = await page.locator(".food-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "版本差異", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".food-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown in the closing");
      for (const q of quotes) {
        const spec = scene.quotes.find((s) => s.witness === q.who && s.snippet === q.t);
        ok(spec, "closing quote matches a scene quote: " + q.t);
        ok(evidence(q.who)[spec.field].includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）") && q.cite.includes(q.who) && q.cite.includes(spec.field) && q.cite.includes("C15-002-R9-01"), "cite captioned: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      eq((await page.locator("[data-differences]").innerText()).trim(), claim.differences, "differences verbatim");
      ok(c.includes(text.differencesNote) && c.includes("differences"), "differences labelled with its real field name");
    });

    await R.T("visible text has no points, money, rankings, timers or cancel-wrongs wording outside verbatim apparatus", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "").replace(claim.differences, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry keeps what was checked; another order works; same-card check is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all-checked");
      eq(await attr(page, "data-checked-seen"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".food-closing").isHidden(), "closing hidden after reset");
      await press(page, "click", "check-suspected");
      await press(page, "click", "retry");
      eq(await attr(page, "data-focus"), "");
      eq(await attr(page, "data-checked-suspected"), "1", "suspected remembered after retry");
      await press(page, "click", "check-seen");
      await press(page, "click", "check-heard");
      eq(await attr(page, "data-all"), "1", "suspected, seen, heard also reaches all");
      const before = (await history(page)).length;
      await press(page, "click", "check-heard");
      eq((await history(page)).length, before, "no history entry for a no-op check");
      ok((await page.locator(".food-caption").innerText()).includes("已經翻開了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, seen, all, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/food-390-start.png`, fullPage: true });
        await press(page, "click", "check-seen"); await settleCard(page, "seen"); await page.waitForTimeout(300);
        await page.locator(".food-stage").screenshot({ path: `${SHOTS}/food-390-seen.png` });
        await press(page, "click", "check-heard"); await press(page, "click", "check-suspected"); await page.waitForTimeout(1200);
        await page.locator(".food-stage").screenshot({ path: `${SHOTS}/food-390-all.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/food-390-closing.png`, fullPage: true });
        for (const f of ["start", "seen", "all", "closing"]) ok(fs.statSync(`${SHOTS}/food-390-${f}.png`).size > 10000, f);
      });
    }

    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a card onto the bowl's own bounding box checks it; dropping outside does not", async () => {
      const bowl = await bowlCentre(page);
      await dragCardTo(page, "seen", { x: bowl.x, y: bowl.y });
      eq(await attr(page, "data-checked-seen"), "1", "drop inside the bowl bbox checks seen");
      eq(await attr(page, "data-focus"), "seen");
      const h1 = (await history(page)).length;
      ok(h1 >= 1, "drag wrote history");
      const b2 = await bowlCentre(page);
      await dragCardTo(page, "heard", { x: b2.x, y: b2.top - 90 });
      eq(await attr(page, "data-checked-heard"), "0", "drop outside the bowl bbox does not check");
      eq((await history(page)).length, h1, "no history entry for a missed drop");
      ok((await page.locator(".food-caption").innerText()).includes("還沒有拖到碗上"), "missed-drop message");
      const b3 = await bowlCentre(page);
      await dragCardTo(page, "heard", { x: b3.x, y: b3.y });
      eq(await attr(page, "data-checked-heard"), "1", "second drag onto the bowl checks heard");
      ok((await page.locator("[data-drag-hint]").innerText()).includes("按下面的按鈕"), "tap alternative is labelled");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space checks all three, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "check-seen", "Enter");
      eq(await attr(page, "data-checked-seen"), "1");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-focus"), "");
      eq(await attr(page, "data-checked-seen"), "1", "retry keeps checked");
      await press(page, "kbd", "check-heard", "Space");
      await press(page, "kbd", "check-suspected", "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "check-seen", "Enter");
      eq(await attr(page, "data-focus"), "seen", "switching card directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "check-seen"), "focus returns to the first action after 'again'");
    });
    await R.T("source/reading events stay reachable and never change game state", async () => {
      await press(page, "click", "check-seen");
      const before = await page.evaluate(() => JSON.stringify(window.__h.store.getState().game));
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      await page.evaluate(() => window.__h.store.dispatch({ type: "READ_OPEN", id: "E23-KD6" }));
      eq(await page.evaluate(() => window.__h.store.getState().reading.opened.length), 1);
      eq(await page.evaluate(() => JSON.stringify(window.__h.store.getState().game)), before, "game untouched by source/reading views");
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
      await page.locator(act("check-seen")).tap(); await page.locator(act("check-heard")).tap(); await page.locator(act("check-suspected")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".food *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ steam: getComputedStyle(document.querySelector(".f-steam")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-seen"]')).transitionDuration, calm: document.querySelector(".food").dataset.calm }));
      eq(anim.steam, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .food, html.comfort body .food *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .food button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .food button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("check-seen")).tap();
        await page.screenshot({ path: `${SHOTS}/food-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".f-steam").evaluate((n) => getComputedStyle(n).animationName), "food-steam");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".food").dataset.calm === "1");
      eq(await page.locator(".f-steam").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".food").dataset.calm === "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no steam, no transitions, calm, instant state change", async () => {
      const a = await page.evaluate(() => ({ steam: getComputedStyle(document.querySelector(".f-steam")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-seen"]')).transitionDuration, calm: document.querySelector(".food").dataset.calm }));
      eq(a.steam, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(act("check-seen")).tap();
      eq(await attr(page, "data-checked-seen"), "1", "checked at once with no waiting");
      eq(await page.locator('[data-part="card-seen"]').evaluate((n) => n.dataset.checked), "1");
    });
    await R.T("reduced-motion: D-4 layers present and parallax layers do not move", async () => {
      eq(await page.locator(".food-stage svg.food-bg").count(), 1, "backdrop svg present under reduced motion");
      eq(await page.locator(".food-stage svg.food-art").count(), 1, "stage art svg present under reduced motion");
      const box = await page.locator(".food-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "far parallax off");
      eq(await page.locator('[data-layer="mid"]').getAttribute("transform"), null, "mid parallax off");
      eq(await page.locator('svg.food-bg [data-layer="shelter"]').getAttribute("transform"), null, "backdrop parallax off");
      await noOverflow(page, "reduced-motion layers");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/food-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("cards travel toward the bowl in normal motion (transition runs) and settle", async () => {
      await page.locator(act("check-seen")).click();
      await page.waitForFunction(() => { const c = document.querySelector('[data-part="card-seen"]'); return c && /translate\(0px,28/.test(c.getAttribute("data-t") || ""); });
      await settleCard(page, "seen");
    });
    await R.T("parallax moves the decorative layers with the pointer in normal motion", async () => {
      await page.locator(".food-stage").scrollIntoViewIfNeeded();
      const box = await page.locator(".food-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      const bt = await page.locator('svg.food-bg [data-layer="shelter"]').getAttribute("transform");
      ok(bt && bt.startsWith("translate(-"), "backdrop shelter layer moved: " + bt);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "check-seen"); await press(page, "click", "check-heard");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("沒有變") && ann[1].includes("沒有變"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet check sound per new check, with a caption for it", async () => {
      await press(o.page, "click", "check-seen");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "check"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".food-caption").innerText()).includes("卡片輕翻的聲音"), "sound caption");
      await press(o.page, "click", "check-seen");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "check-heard");
      eq(await attr(s.page, "data-checked-heard"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".food").count(), 0, ".food removed");
      eq(await page.locator('section[data-stage="food"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["check-seen", "retry", "check-heard"]) await page.locator(act(name)).click();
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
      eq(await page.locator('[data-part="card-seen"]').count(), 0, "card nodes removed");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "check-suspected");
      eq(await attr(page, "data-checked-suspected"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("theme-contrast");
  for (const width of [320, 1440]) {
    const { ctx, page, errs } = await open(width, { touch: false });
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
      for (const n of document.querySelectorAll(".food *")) {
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
      // SVG text (there is none in the icon-only art): measure its rendered fill against the same backdrop.
      for (const n of document.querySelectorAll(".food svg text")) {
        const cs = getComputedStyle(n);
        const fg = parseRgb(cs.fill) || parseRgb(cs.color);
        const bg = effectiveBg(n);
        if (!fg || !bg || !n.textContent.trim()) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) bad.push(`SVGTEXT ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      return bad;
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        eq(await page.evaluate(() => document.querySelectorAll(".food svg text").length), 0, "no svg text elements (icon-only art, so no svg text fills to contrast)");
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "check-seen");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} seen contrast: ${JSON.stringify(bad)}`);
        await press(page, "click", "check-heard");
        await press(page, "click", "check-suspected");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} all/closing contrast: ${JSON.stringify(bad)}`);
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
