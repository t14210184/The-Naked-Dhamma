// Browser tests for the quest scene, using a contract-only harness (tests/v2/quest/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/quest/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/quest.scene.mjs";
import { STOPS } from "../../../runtime/stages/quest.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-003-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/quest/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "點數", "獎勵"];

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

const root = (page) => page.locator(".quest");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.quest [data-act="${name}"]`;
const walkAct = (key) => act(`walk-${key}`);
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
// the traveller token settles next to the stop marker it walked to
const settleToken = (page, key) => page.waitForFunction(([stopSel, tokenSel]) => {
  const s = document.querySelector(stopSel), t = document.querySelector(tokenSel);
  if (!s || !t) return false;
  const a = s.getBoundingClientRect(), b = t.getBoundingClientRect();
  return Math.hypot(a.left + a.width / 2 - (b.left + b.width / 2), a.top + a.height / 2 - (b.top + b.height / 2)) < 70;
}, [`[data-part="stop-${key}"]`, '[data-part="token"]'], { timeout: 5000 });

async function dragTo(page, fromSel, toSel) {
  // Measure in viewport coordinates via getBoundingClientRect: Playwright's boundingBox()
  // (DOM.getContentQuads) returns null for SVG container elements such as <g>, while
  // getBoundingClientRect works for every SVG element. Same geometry, same mouse sequence.
  const rectOf = async (sel) => {
    const r = await page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    if (r && r.width && r.height) return r;
    return page.locator(sel).boundingBox();
  };
  // Wait until the traveller is sitting still (it may still be travelling after a walk),
  // so the measured centre is where the pointer actually lands.
  let prev = null;
  for (let k = 0; k < 40; k++) {
    const cur = await rectOf(fromSel);
    if (prev && Math.abs(cur.x - prev.x) < 0.5 && Math.abs(cur.y - prev.y) < 0.5 && Math.abs(cur.width - prev.width) < 0.5 && Math.abs(cur.height - prev.height) < 0.5) break;
    prev = cur;
    await page.waitForTimeout(60);
  }
  const a = await rectOf(fromSel);
  const b = toSel.startsWith("@") ? toSel.slice(1) : null;
  let tx, ty;
  if (b) { const t = JSON.parse(b); tx = t[0]; ty = t[1]; }
  else { const bb = await rectOf(toSel); tx = bb.x + bb.width / 2; ty = bb.y + bb.height / 2; }
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(tx, ty, { steps: 12 });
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".quest").innerText);

// Four trees carry .q-sway, so a single-element locator evaluate() trips
// strict mode and querySelector() would only check the first. Assert every one.
const swayNames = (page) => page.locator(".q-sway").evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).animationName));
const expectSway = async (page, name) => {
  const names = await swayNames(page);
  eq(names.length, 4, `.q-sway element count: ${JSON.stringify(names)}`);
  for (const n of names) eq(n, name, `every .q-sway animationName: ${JSON.stringify(names)}`);
};

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled road view and no overflow", async () => {
      eq(await page.locator('section[data-stage="quest"] .quest').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("路徑示意"), "road label visible");
      ok((await page.locator(".quest button").count()) >= 8, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".quest-stage svg.quest-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".quest-stage svg.quest-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".quest-stage svg.quest-art [data-layer]")];
        const stageHtml = document.querySelector(".quest-stage").innerHTML;
        const stageBox = document.querySelector(".quest-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='token']", "[data-part='stop-door']", "[data-part='stop-first']", "[data-part='stop-second']", "[data-part='stop-forest']", "[data-part='stop-five']", "[data-part='stop-deer']", "[data-part='river']", "[data-part='start-pad']"]
          .map((sel) => {
            const n = document.querySelector(`.quest-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".quest-stage .paper-piece").length,
          filters: document.querySelectorAll(".quest-stage filter").length,
          patterns: document.querySelectorAll(".quest-stage pattern").length,
          svgText: document.querySelectorAll(".quest-stage svg text").length,
          banned: /(halo|lotus|throne|temple|gold|buddha|gauge|score|rank)/i.test(stageHtml),
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 2, "expected >= 2 stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.svgText, 0, "no SVG text elements (no SVG text-fill contrast pair exists)");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("return-start button has no aria-disabled, uses data-idle, and announces when already at start", async () => {
      const mode = touch ? "tap" : "click";
      const ret = page.locator(act("return-start"));
      eq(await ret.getAttribute("aria-disabled"), null, "no aria-disabled at start");
      eq(await ret.getAttribute("data-idle"), "true", "data-idle=true at start");
      await press(page, mode, "return-start");
      ok((await page.locator(".quest-caption").innerText()).includes("還在路起點"), "operable return-start announces start state");
      eq(await ret.getAttribute("aria-disabled"), null, "still no aria-disabled after start press");
      await press(page, mode, "walk-door");
      eq(await ret.getAttribute("data-idle"), "false", "data-idle=false away from start");
      eq(await ret.getAttribute("aria-disabled"), null, "no aria-disabled away from start");
      await press(page, mode, "return-start");
      eq(await ret.getAttribute("data-idle"), "true", "data-idle=true after returning");
      await press(page, mode, "reset");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".quest [data-act], .quest .quest-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".quest [onclick],.quest [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 8, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: walking the road in story order views each stop; closing after the last`, async () => {
      const mode = touch ? "tap" : "click";
      for (let i = 0; i < STOPS.length; i++) {
        const key = STOPS[i];
        await press(page, mode, `walk-${key}`);
        eq(await attr(page, "data-at"), key, `standing at ${key}`);
        eq(await attr(page, `data-viewed-${key}`), "1", `${key} viewed`);
        await settleToken(page, key);
        eq(await page.locator("[data-row]").count(), i + 1, `readout rows after ${key}`);
        const card = extras.stageCards[key];
        eq((await page.locator("[data-stage-snippet]").innerText()).trim(), card.snippet, `${key} snippet is the registry summary`);
        const cite = await page.locator("[data-stage-cite]").innerText();
        ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes(claim.id) && cite.includes(card.field), `${key} cite: ${cite}`);
        ok((await page.locator(".quest-caption").innerText()).includes(text.stopNames[key]), `caption names ${key}`);
        if (i < STOPS.length - 1) ok(await page.locator(".quest-closing").isHidden(), `closing hidden before ${key} completes the road`);
      }
      eq(await attr(page, "data-all"), "1");
      ok(await page.locator(".quest-closing").isVisible(), "closing visible after every stop viewed");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".quest-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".quest-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = scene.quotes.find((s) => s.witness === q.who) && evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        const cite = await page.locator(`.quest-closing blockquote[data-quote="${q.who}"] cite`).innerText();
        ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes(q.who) && cite.includes("support"), "cite captioned: " + cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E74-MN26"]) && c.includes(extras.witnessLabels["E74-MA204"]), "witness titles");
    });

    await R.T("visible text has no points, badges, scores, rankings or timers outside the verbatim limitation", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("replay only views: walking back keeps the record; re-selecting is a no-op; return-start and reset keep history", async () => {
      await page.locator(walkAct("first")).scrollIntoViewIfNeeded();
      await press(page, "click", "walk-first");
      eq(await attr(page, "data-at"), "first");
      eq(await page.locator("[data-row]").count(), STOPS.length, "replay adds no row");
      ok((await page.locator(".quest-caption").innerText()).includes("又回到"), "replay caption");
      const before = (await history(page)).length;
      await press(page, "click", "walk-first");
      eq((await history(page)).length, before, "no history entry for a no-op re-select");
      ok((await page.locator(".quest-caption").innerText()).includes("已經在"), "no-op message");
      await press(page, "click", "return-start");
      eq(await attr(page, "data-at"), "");
      eq(await page.locator("[data-row]").count(), STOPS.length, "return-start keeps what was viewed");
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears the road");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".quest-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "walk-deer");
      eq(await page.locator('[data-row="deer"]').count(), 1, "walking in reverse order works too");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, first stop, deer stop, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/quest-390-start.png`, fullPage: true });
        await press(page, "click", "walk-first"); await settleToken(page, "first"); await page.waitForTimeout(300);
        await page.locator(".quest-stage").screenshot({ path: `${SHOTS}/quest-390-first.png` });
        for (const key of ["second", "forest", "five", "deer"]) await press(page, "click", `walk-${key}`);
        await settleToken(page, "deer"); await page.waitForTimeout(400);
        await page.locator(".quest-stage").screenshot({ path: `${SHOTS}/quest-390-deer.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/quest-390-closing.png`, fullPage: true });
        for (const f of ["start", "first", "deer", "closing"]) ok(fs.statSync(`${SHOTS}/quest-390-${f}.png`).size > 15000, f);
      });
    }

    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging the traveller to a stop marker views that stop; dropping elsewhere changes nothing", async () => {
      await dragTo(page, '[data-part="token"]', '[data-part="stop-first"]');
      eq(await attr(page, "data-at"), "first", "drag to the first stop marker views it");
      eq(await attr(page, "data-viewed-first"), "1");
      await page.waitForTimeout(900);
      await dragTo(page, '[data-part="token"]', '[data-part="stop-deer"]');
      eq(await attr(page, "data-at"), "deer", "drag to the deer marker views it");
      const before = (await history(page)).length;
      const box = await page.locator(".quest-stage").boundingBox();
      await dragTo(page, '[data-part="token"]', `@[${box.x + 14},${box.y + 14}]`);
      eq((await history(page)).length, before, "drop on empty sky: no history entry");
      eq(await attr(page, "data-at"), "deer", "still standing at the deer marker");
      ok((await page.locator(".quest-caption").innerText()).includes("沒有停靠"), "dropped-elsewhere message");
    });
    await R.T("drag without pointer capture still tracks outside the stage and ends cleanly on release", async () => {
      await press(page, "click", "reset");
      await page.locator(".quest-stage").evaluate((n) => n.scrollIntoView({ block: "center" }));
      let prevTok = null;
      for (let k = 0; k < 40; k++) {
        const cur = await page.locator('[data-part="token"]').evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
        if (prevTok && Math.abs(cur.x - prevTok.x) < 0.5 && Math.abs(cur.y - prevTok.y) < 0.5) break;
        prevTok = cur;
        await page.waitForTimeout(60);
      }
      await page.evaluate(() => {
        const tok = document.querySelector('[data-part="token"]');
        window.__origSetCapture = tok.setPointerCapture;
        tok.setPointerCapture = () => { throw new DOMException("unsupported", "NotSupportedError"); };
      });
      try {
        const tokBox = await page.locator('[data-part="token"]').evaluate((n) => {
          const b = n.getBoundingClientRect();
          return { x: b.x, y: b.y, width: b.width, height: b.height };
        });
        const stageBox = await page.locator(".quest-stage").boundingBox();
        const pressX = tokBox.x + tokBox.width / 2;
        const pressY = tokBox.y + tokBox.height / 2;
        await page.mouse.move(tokBox.x + tokBox.width / 2, tokBox.y + tokBox.height / 2);
        // QUEST-DRAG-TRACE diagnostics (additions only; no assertion or mouse sequence changes):
        // capture-phase window recorder installed before mouse.down so a press that never
        // starts the drag, or is cancelled at once, is visible in the CI log either way.
        await page.evaluate(() => {
          window.__questDragTrace = [];
          window.__questDragTraceOffs = [];
          const rec = (ev) => {
            try {
              const t = ev.target;
              const partEl = t && typeof t.closest === "function" ? t.closest("[data-part]") : null;
              window.__questDragTrace.push({
                type: ev.type,
                target: t ? t.tagName || t.nodeName || null : null,
                part: partEl ? partEl.getAttribute("data-part") : null,
                pointerId: ev.pointerId != null ? ev.pointerId : null,
                pointerType: ev.pointerType != null ? ev.pointerType : null,
                clientX: ev.clientX != null ? ev.clientX : null,
                clientY: ev.clientY != null ? ev.clientY : null,
                defaultPrevented: !!ev.defaultPrevented,
              });
            } catch (_) { /* recorder must never perturb the drag under test */ }
          };
          for (const ty of ["pointerdown", "pointermove", "pointerup", "pointercancel", "mousedown", "mousemove", "mouseup", "dragstart", "selectstart", "lostpointercapture"]) {
            window.addEventListener(ty, rec, { capture: true });
            window.__questDragTraceOffs.push(() => window.removeEventListener(ty, rec, { capture: true }));
          }
        });
        await page.mouse.down();
        await page.mouse.move(stageBox.x + stageBox.width / 2, stageBox.y + stageBox.height + 40, { steps: 8 });
        const movedT = await page.locator('[data-part="token"]').getAttribute("data-t");
        try {
          const dragTrace = await page.evaluate((press) => {
            const tok = document.querySelector('[data-part="token"]');
            const tb = tok ? tok.getBoundingClientRect() : null;
            const hit = document.elementFromPoint(press.x, press.y);
            const hitPart = hit && typeof hit.closest === "function" ? hit.closest("[data-part]") : null;
            const rootEl = document.querySelector(".quest");
            return {
              events: (window.__questDragTrace || []).slice(0, 40),
              tokenRect: tb ? { x: tb.x, y: tb.y, width: tb.width, height: tb.height } : null,
              pressFromPoint: hit ? { tag: hit.tagName || hit.nodeName || null, part: hitPart ? hitPart.getAttribute("data-part") : null } : null,
              dragState: rootEl ? rootEl.getAttribute("data-drag") : null,
            };
          }, { x: pressX, y: pressY });
          console.log("QUEST-DRAG-TRACE " + JSON.stringify({ ...dragTrace, press: { x: pressX, y: pressY }, movedT }));
        } catch (traceErr) {
          console.log("QUEST-DRAG-TRACE " + JSON.stringify({ error: String((traceErr && traceErr.message) || traceErr), press: { x: pressX, y: pressY }, movedT }));
        }
        ok(movedT && movedT !== "translate(0.0px,0px)", `token moved while outside stage without pointer capture: ${movedT}`);
        await page.mouse.up();
        ok((await page.locator(".quest-caption").innerText()).includes("沒有停靠"), "release outside stage ended drag and announced dropped-elsewhere");
        eq(await page.locator('[data-part="token"]').getAttribute("data-t"), "translate(0.0px,0px)", "token snapped back after release outside stage");
        await dragTo(page, '[data-part="token"]', '[data-part="stop-first"]');
        eq(await attr(page, "data-at"), "first", "drag without pointer capture to stop-first still views it");
      } finally {
        await page.evaluate(() => {
          if (window.__questDragTraceOffs) for (const off of window.__questDragTraceOffs) { try { off(); } catch (_) { /* already gone */ } }
          delete window.__questDragTraceOffs;
          delete window.__questDragTrace;
        });
        await page.evaluate(() => {
          const tok = document.querySelector('[data-part="token"]');
          if (tok && window.__origSetCapture) tok.setPointerCapture = window.__origSetCapture;
          delete window.__origSetCapture;
        });
      }
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space walks the whole road, returns, replays and resets; focus ring is visible", async () => {
      await press(page, "kbd", "walk-first", "Enter");
      eq(await attr(page, "data-at"), "first");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "return-start", "Space");
      eq(await attr(page, "data-at"), "");
      eq(await attr(page, "data-viewed-first"), "1", "return keeps the viewed record");
      await press(page, "kbd", "walk-deer", "Space");
      eq(await attr(page, "data-at"), "deer");
      for (const key of ["door", "second", "forest", "five"]) await press(page, "kbd", `walk-${key}`, "Enter");
      eq(await attr(page, "data-all"), "1", "keyboard walk completes the road");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "walk-first", "Enter");
      eq(await attr(page, "data-at"), "first", "replaying from the keyboard works");
      eq(await page.locator("[data-row]").count(), STOPS.length, "record untouched by replay");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "walk-door"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "walk-door");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.at), "door", "game untouched by source view");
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
      await page.locator(walkAct("door")).tap(); await page.locator(walkAct("deer")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".quest *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ tr: getComputedStyle(document.querySelector('[data-part="token"]')).transitionDuration, calm: document.querySelector(".quest").dataset.calm }));
      await expectSway(page, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .quest, html.comfort body .quest *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .quest button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .quest button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 8, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(walkAct("door")).tap();
        await page.screenshot({ path: `${SHOTS}/quest-390-comfort.png`, fullPage: true });
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene, and toggling back restores the sway", async () => {
      eq(await attr(page, "data-calm"), "0");
      await expectSway(page, "quest-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".quest").dataset.calm === "1");
      await expectSway(page, "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".quest").dataset.calm === "0");
      await expectSway(page, "quest-sway");
    });
    await R.T("calm() reads ctx.comfort.on when comfort is passed as { on: true } without html.comfort", async () => {
      const res = await page.evaluate(async () => {
        const { mount } = await import("/runtime/stages/quest.view.mjs");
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
        const rootEl = host.querySelector(".quest");
        const calm = rootEl ? rootEl.dataset.calm : null;
        const sways = rootEl ? [...rootEl.querySelectorAll(".q-sway")].map((n) => getComputedStyle(n).animationName) : [];
        const svg = rootEl ? rootEl.querySelector("svg") : null;
        if (svg) svg.dispatchEvent(new PointerEvent("pointermove", { clientX: 200, clientY: 100, bubbles: true }));
        const farTransform = rootEl ? rootEl.querySelector('[data-layer="far"]').getAttribute("transform") : "missing";
        v.dispose();
        host.remove();
        return { calm, sways, farTransform };
      });
      eq(res.calm, "1", "ctx.comfort.on sets data-calm=1");
      eq(res.sways.length, 4, "four sway trees");
      for (const s of res.sways) eq(s, "none", "ctx.comfort.on stops sway");
      eq(res.farTransform, null, "ctx.comfort.on disables parallax");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ tr: getComputedStyle(document.querySelector('[data-part="token"]')).transitionDuration, calm: document.querySelector(".quest").dataset.calm }));
      await expectSway(page, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".quest-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      eq(await page.locator('svg.quest-bg [data-layer="tree-line"]').getAttribute("transform"), null, "backdrop parallax off");
      await page.locator(walkAct("door")).tap();
      eq(await attr(page, "data-viewed-door"), "1");
      const fill = await page.evaluate(() => getComputedStyle(document.querySelector('[data-part="stop-door"] .q-stop-disc')).fill);
      eq(fill, "rgb(233, 217, 174)", "viewed disc fill changed at once, no transition wait");
      await settleToken(page, "door");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/quest-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".quest-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      const bt = await page.locator('svg.quest-bg [data-layer="tree-line"]').getAttribute("transform");
      ok(bt && bt.startsWith("translate(-"), "backdrop tree-line layer moved: " + bt);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("the traveller travels to the stop in normal motion (transition runs) and settles", async () => {
      await page.locator(walkAct("second")).click();
      eq(await attr(page, "data-at"), "second");
      await page.waitForFunction(() => { const g = document.querySelector('[data-part="token"]'); return g && /translate\(126/.test(g.getAttribute("data-t") || ""); });
      await settleToken(page, "second");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "walk-first"); await press(page, "click", "walk-door");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("第一位老師") && ann[1].includes("門外"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet step sound per new stop, with a caption for it", async () => {
      await press(o.page, "click", "walk-door");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "step"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".quest-caption").innerText()).includes("腳步聲"), "sound caption");
      await press(o.page, "click", "walk-door");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "walk-deer");
      eq(await attr(s.page, "data-at"), "deer");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".quest").count(), 0, ".quest removed");
      eq(await page.locator('section[data-stage="quest"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["walk-door", "return-start", "walk-deer"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".quest-stage").boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.listeners > base.listeners && during.observers > base.observers, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.listeners, base.listeners, "no listener re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "walk-door");
      eq(await attr(page, "data-at"), "door", "state survives in the store and the new view shows it");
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
      for (const n of document.querySelectorAll(".quest *")) {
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
        eq(await page.evaluate(() => document.querySelectorAll(".quest-stage svg text").length), 0, "no SVG text elements to measure (no SVG text fills)");
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "walk-door");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} door contrast: ${JSON.stringify(bad)}`);
        for (const key of ["first", "second", "forest", "five", "deer"]) await press(page, "click", `walk-${key}`);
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
