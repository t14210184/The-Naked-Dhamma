// Browser tests for the brahma scene, using a contract-only harness (tests/v2/brahma/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/brahma/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/brahma.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-brahma";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-017-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const STEPS = ["first", "wish", "creator", "followers", "memory", "net", "release"];
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/brahma/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];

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

const root = (page) => page.locator(".brahma");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.brahma [data-act="${name}"]`;
async function tabTo(page, sel, max = 120) {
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
async function dragMarkerTo(page, step, corner = false) {
  const box = await page.locator('[data-part="marker"]').evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  const target = await page.locator(`[data-part="node-${step}"]`).evaluate((n, c) => {
    const b = n.getBoundingClientRect();
    return c ? { x: b.left + 3, y: b.top + 3 } : { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  }, corner);
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(target.x, target.y, { steps: 12 });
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".brahma").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled timeline and no overflow", async () => {
      eq(await page.locator('section[data-stage="brahma"] .brahma').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("時間軸示意"), "model label visible");
      eq(await page.locator(".brahma button").count() >= 10, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".brahma-stage svg.brahma-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");
      const layerCheck = await page.evaluate(() => {
        document.querySelector(".brahma-stage").scrollIntoView({ block: "center" });
        const bgLayers = [...document.querySelectorAll(".brahma-stage svg.brahma-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".brahma-stage svg.brahma-art [data-layer]")];
        const stageHtml = document.querySelector(".brahma-stage").innerHTML;
        const stageBox = document.querySelector(".brahma-stage").getBoundingClientRect();
        const inside = (sel) => {
          const n = document.querySelector(`.brahma-stage ${sel}`);
          const r = n ? n.getBoundingClientRect() : null;
          return !!(r && r.width > 0 && r.height > 0 && r.left >= stageBox.left - 1 && r.right <= stageBox.right + 1 && r.top >= stageBox.top - 1 && r.bottom <= stageBox.bottom + 1);
        };
        const nodeHits = [...document.querySelectorAll('.brahma-stage [data-part^="node-dot-"]')].map((dot) => {
          const r = dot.getBoundingClientRect();
          const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          const node = dot.closest("[data-step-node]");
          return !!(top && (top === dot || (node && node.contains(top))));
        });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".brahma-stage .paper-piece").length,
          filters: document.querySelectorAll(".brahma-stage filter").length,
          patterns: document.querySelectorAll(".brahma-stage pattern").length,
          svgText: document.querySelectorAll(".brahma-stage svg text").length,
          banned: /(halo|lotus|throne|temple|buddha)/i.test(stageHtml),
          bgPointerEvents: getComputedStyle(document.querySelector(".brahma-stage svg.brahma-bg")).pointerEvents,
          markerInside: inside('[data-part="marker"]'),
          netInside: inside('[data-part="net"]'),
          nodesInside: ["first", "wish", "creator", "followers", "memory", "net", "release"].every((s) => inside(`[data-part="node-${s}"]`)),
          nodeHits,
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 2, "expected >= 2 stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.svgText, 0, "no svg text elements (no svg text-fill pairs to measure)");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      eq(layerCheck.bgPointerEvents, "none", "backdrop never intercepts pointer input");
      ok(layerCheck.markerInside, "marker inside the stage");
      ok(layerCheck.netInside, "net motif inside the stage");
      ok(layerCheck.nodesInside, "every step node inside the stage");
      eq(layerCheck.nodeHits.length, 7, "seven node dots measured");
      ok(layerCheck.nodeHits.every(Boolean), "every node dot centre is hittable (art does not cover state)");
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".brahma [data-act], .brahma .brahma-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".brahma [onclick],.brahma [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 9, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: replaying every step in arrival order lights each node; closing after all seen`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "view-first");
      eq(await attr(page, "data-viewing"), "first");
      eq(await attr(page, "data-outcome"), "first");
      eq(await page.locator('[data-part="node-dot-first"]').getAttribute("fill"), "#7a4a1c");
      const mt = await page.locator('[data-part="marker"]').getAttribute("data-t");
      ok(mt && mt.includes("translate(0.0px"), "marker moved to the first node: " + mt);
      ok((await page.locator(".brahma-caption").innerText()).includes("最前面的節點"), "caption mentions the first node");
      ok(await page.locator('[data-step-block="first"]').isVisible(), "first step block visible");
      ok(await page.locator('[data-step-block="wish"]').isHidden(), "wish step block still hidden");
      const fb = await page.locator('[data-step-block="first"]').innerText();
      ok(fb.includes(extras.stepCards.first.snippet), "first block shows the first summary");
      ok(fb.includes("（登錄摘要，非經文逐字）") && fb.includes("C00-017-R9-01") && fb.includes("story"), "first cite captioned");
      ok(!fb.includes(extras.stepCards.creator.snippet), "first block must not carry the creator thought");
      ok(await page.locator(".brahma-closing").isHidden(), "closing hidden after one step");
      for (const step of STEPS.slice(1)) {
        await press(page, mode, `view-${step}`);
        eq(await attr(page, "data-viewing"), step);
        ok(await page.locator(`[data-step-block="${step}"]`).isVisible(), `${step} block visible`);
        const blk = await page.locator(`[data-step-block="${step}"]`).innerText();
        ok(blk.includes(extras.stepCards[step].snippet), `${step} block shows its summary`);
        ok(blk.includes("（登錄摘要，非經文逐字）") && blk.includes("story"), `${step} cite captioned`);
      }
      eq(await attr(page, "data-all"), "1");
      eq(await page.locator('[data-part="node-dot-first"]').getAttribute("fill"), "#e8d9b0", "seen nodes stay lit after replay moves on");
      ok(await page.locator(".brahma-closing").isVisible(), "closing visible after all steps seen");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      ok((await page.locator(".brahma-caption").innerText()).includes("都看過了"), "caption announces all steps seen");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".brahma-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".brahma-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim.story : (scene.quotes.find((s) => s.witness === q.who) && evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field]);
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E00-BRAHMA-DN1"]) && c.includes(extras.witnessLabels["E00-BRAHMA-DA21"]), "witness titles");
      ok(c.includes("（登錄摘要，非經文逐字）｜命題 C00-017-R9-01｜證據 E00-BRAHMA-DN1｜欄位：support"), "quote caption carries claim, evidence, field and mark");
    });

    await R.T("visible text has no merit numbers, rankings or money wording outside registry text", async () => {
      let t = await visibleText(page);
      t = t.replace(claim.limitations, "");
      for (const step of STEPS) t = t.replace(extras.stepCards[step].snippet, "");
      for (const q of scene.quotes) t = t.replace(q.snippet, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry keeps what was seen; reverse replay works; same-step re-select is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".brahma-closing").isHidden(), "closing hidden after reset");
      ok(await page.locator('[data-step-block="first"]').isHidden(), "first block hidden after reset");
      await press(page, "click", "view-release");
      await press(page, "click", "retry");
      eq(await attr(page, "data-viewing"), "");
      ok(await page.locator('[data-step-block="release"]').isVisible(), "release remembered after retry");
      await press(page, "click", "view-first");
      eq(await attr(page, "data-viewing"), "first", "reverse order replay works");
      const before = (await history(page)).length;
      await press(page, "click", "view-first");
      eq((await history(page)).length, before, "no history entry for a no-op re-select");
      ok((await page.locator(".brahma-caption").innerText()).includes("已經停在"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, first, release, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/brahma-390-start.png`, fullPage: true });
        await press(page, "click", "view-first"); await page.waitForTimeout(900);
        await page.locator(".brahma-stage").screenshot({ path: `${SHOTS}/brahma-390-first.png` });
        await press(page, "click", "view-release"); await page.waitForTimeout(900);
        await page.locator(".brahma-stage").screenshot({ path: `${SHOTS}/brahma-390-release.png` });
        for (const step of ["wish", "creator", "followers", "memory", "net"]) await press(page, "click", `view-${step}`);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/brahma-390-closing.png`, fullPage: true });
        for (const f of ["start", "first", "release", "closing"]) ok(fs.statSync(`${SHOTS}/brahma-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space replays every step, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "view-first", "Enter");
      eq(await attr(page, "data-viewing"), "first");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-viewing"), "");
      for (const step of STEPS.slice(1)) {
        await press(page, "kbd", `view-${step}`, "Enter");
        eq(await attr(page, "data-viewing"), step);
      }
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "view-first", "Enter");
      eq(await attr(page, "data-viewing"), "first", "switching the viewpoint directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "view-first"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "view-wish");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.viewing), "wish", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging the marker onto the first node views it, exactly like the buttons", async () => {
      await dragMarkerTo(page, "first");
      await page.waitForFunction(() => document.querySelector(".brahma").dataset.viewing === "first");
      ok(await page.locator('[data-step-block="first"]').isVisible(), "first block visible after drag");
    });
    await R.T("dropping the marker outside every node views nothing and snaps it back", async () => {
      const before = (await history(page)).length;
      const stage = await page.locator(".brahma-stage").evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width }; });
      const box = await page.locator('[data-part="marker"]').evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
      await page.mouse.move(box.x, box.y);
      await page.mouse.down();
      await page.mouse.move(stage.x + stage.w * 0.5, stage.y + 30, { steps: 12 });
      await page.mouse.up();
      eq((await history(page)).length, before, "no history entry for a drop outside the nodes");
      eq(await attr(page, "data-viewing"), "first", "viewpoint unchanged after an outside drop");
      ok((await page.locator(".brahma-caption").innerText()).includes("沒有停到節點上"), "outside-drop message");
    });
    await R.T("dropping inside a node's own bounding box (near its corner) views that node", async () => {
      await dragMarkerTo(page, "wish", true);
      await page.waitForFunction(() => document.querySelector(".brahma").dataset.viewing === "wish");
      await dragMarkerTo(page, "creator");
      await page.waitForFunction(() => document.querySelector(".brahma").dataset.viewing === "creator");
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
      for (const step of STEPS) await page.locator(act(`view-${step}`)).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".brahma *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ net: getComputedStyle(document.querySelector(".b-net")).animationName, tr: getComputedStyle(document.querySelector('[data-part="marker"]')).transitionDuration, calm: document.querySelector(".brahma").dataset.calm }));
      eq(anim.net, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .brahma, html.comfort body .brahma *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .brahma button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 10 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .brahma button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 10, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 10, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("view-first")).tap();
        await page.screenshot({ path: `${SHOTS}/brahma-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".b-net").evaluate((n) => getComputedStyle(n).animationName), "brahma-net");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".brahma").dataset.calm === "1");
      eq(await page.locator(".b-net").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".brahma").dataset.calm === "0");
      eq(await page.locator(".b-net").evaluate((n) => getComputedStyle(n).animationName), "brahma-net");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no net animation, no transitions, calm flagged, instant state change", async () => {
      const a = await page.evaluate(() => ({ net: getComputedStyle(document.querySelector(".b-net")).animationName, tr: getComputedStyle(document.querySelector('[data-part="marker"]')).transitionDuration, calm: document.querySelector(".brahma").dataset.calm }));
      eq(a.net, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(act("view-first")).tap();
      eq(await attr(page, "data-viewing"), "first", "viewed instantly under reduced motion");
      const mt = await page.locator('[data-part="marker"]').getAttribute("data-t");
      ok(mt && mt.includes("translate(0.0px,94.0px)"), "marker transform set at once: " + mt);
      eq(await page.locator('[data-part="node-dot-first"]').getAttribute("fill"), "#7a4a1c");
      const bgT = await page.evaluate(() => document.querySelector('.brahma-stage svg.brahma-bg [data-layer="shelter"]').getAttribute("transform"));
      eq(bgT, null, "backdrop parallax off under reduced motion");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/brahma-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("the net motif animates in normal motion; nothing is timed by the player", async () => {
      eq(await page.locator(".b-net").evaluate((n) => getComputedStyle(n).animationName), "brahma-net");
    });
    await R.T("backdrop scenery parallaxes under normal motion; the fixed model layer never moves", async () => {
      const box = await page.locator(".brahma-stage").boundingBox();
      await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.3);
      await page.waitForFunction(() => {
        const n = document.querySelector('.brahma-stage svg.brahma-bg [data-layer="shelter"]');
        return !!n && (n.getAttribute("transform") || "").includes("translate(");
      });
      eq(await page.locator('[data-layer="mid"]').getAttribute("transform"), null, "model plank layer never parallaxes (state geometry fixed)");
    });
    await R.T("the marker travels to its node in normal motion (transition runs) and settles", async () => {
      await page.locator(act("view-wish")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-part="marker"]'); return g && /translate\(40\.0px,94\.0px\)/.test(g.getAttribute("data-t") || ""); });
      await page.waitForTimeout(850);
    });
    await ctx.close();
  }

  R.group("theme-contrast");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("every rendered text pair >= 4.5:1 in light and dark themes (v2.css vars; no svg text)", async () => {
      await page.addStyleTag({ url: `${srv.origin}/runtime/ui/v2.css` });
      await press(page, "click", "view-first");
      const measure = () => page.evaluate(() => {
        const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return null; const p = m[1].split(",").map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
        const lum = ({ r, g, b }) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const bgOf = (n) => { for (let e = n; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
        const out = [];
        for (const n of document.querySelectorAll(".brahma *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          if (![...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
          const cs = getComputedStyle(n);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          const fg = parse(cs.color); if (!fg) continue;
          const L1 = lum(fg), L2 = lum(bgOf(n));
          out.push({ sel: n.tagName + "." + n.className, ratio: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100 });
        }
        return out;
      });
      const light = await measure();
      ok(light.length >= 10, "measured text pairs in light: " + light.length);
      for (const p of light) ok(p.ratio >= 4.5, `light ${p.sel} ${p.ratio}:1`);
      await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
      await page.waitForTimeout(150);
      const dark = await measure();
      ok(dark.length >= 10, "measured text pairs in dark: " + dark.length);
      for (const p of dark) ok(p.ratio >= 4.5, `dark ${p.sel} ${p.ratio}:1`);
      eq(await page.locator(".brahma svg text").count(), 0, "no svg text elements");
      await noOverflow(page, "theme-contrast");
    });
    await R.T("zero console errors (theme-contrast)", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "view-first"); await press(page, "click", "view-wish");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("最前面的節點") && ann[1].includes("後來者到達"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet view sound per new viewpoint, with a caption for it", async () => {
      await press(o.page, "click", "view-first");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "view"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".brahma-caption").innerText()).includes("輕輕停下"), "sound caption");
      await press(o.page, "click", "view-first");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "view-wish");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2);
      eq(log2[1].kind, "view");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "view-release");
      eq(await attr(s.page, "data-viewing"), "release");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".brahma").count(), 0, ".brahma removed");
      eq(await page.locator('section[data-stage="brahma"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["view-first", "retry", "view-wish"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".brahma-stage").boundingBox();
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
      eq(later.observers, base.observers, "observers still clean");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "view-first");
      eq(await attr(page, "data-viewing"), "first", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
