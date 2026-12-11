// Browser tests for the council-700 scene, using a contract-only harness (tests/v2/council-700/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/council-700/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/council-700.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-council-700";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C10-003-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/council-700/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "星星", "徽章", "成就", "排名", "金錢", "錢", "抵銷", "抵消", "計時", "倒數", "福報", "欠款", "債"];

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

const root = (page) => page.locator(".council700");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.council700 [data-act="${name}"]`;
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
const puppet = (page) => page.locator(".pp").evaluate((n) => ({ ex: n.dataset.expression, pose: n.dataset.pose, reduced: n.dataset.reduced }));
const settle = (page) => page.waitForTimeout(900);
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
async function dragTo(page, fromSel, toSel) {
  // Measure in viewport coordinates via getBoundingClientRect: Playwright's boundingBox()
  // (DOM.getContentQuads) returns null for SVG container elements such as <g>, while
  // getBoundingClientRect works for every SVG element. Same geometry, same mouse sequence.
  const rectOf = async (sel) => {
    const r = await page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    if (r && r.width && r.height) return r;
    return page.locator(sel).boundingBox();
  };
  // Wait until the token is sitting still (it may still be travelling back after a retry),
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
async function checkTimes(page, mode, n) {
  for (let i = 0; i < n; i++) await press(page, mode, "check-next");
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".council700").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="council-700"] .council700').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      ok((await visibleText(page)).includes("拖"), "drag hint visible (tap alternative is named)");
      eq(await page.locator(".council700 button").count() >= 4, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".council700-stage svg.council700-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".council700-stage svg.council700-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".council700-stage svg.council700-art [data-layer]")];
        const stageHtml = document.querySelector(".council700-stage").innerHTML;
        const stageBox = document.querySelector(".council700-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='table']", "[data-part='slot-0']", "[data-part='slot-9']", "[data-part='limit-card']", "[data-part='tray']", "[data-token='0']", ".pp"]
          .map((sel) => {
            const n = document.querySelector(`.council700-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".council700-stage .paper-piece").length,
          filters: document.querySelectorAll(".council700-stage filter").length,
          patterns: document.querySelectorAll(".council700-stage pattern").length,
          svgTexts: document.querySelectorAll(".council700-stage svg text").length,
          slots: document.querySelectorAll(".council700-stage [data-part^='slot-']").length,
          banned: /(halo|lotus|throne|temple|gold|buddha)/i.test(stageHtml),
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      for (const name of ["sky-hills", "shelter", "far-edge", "earth-ground"]) ok(layerCheck.bgNames.includes(name), "backdrop layer present: " + name);
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.includes("far") && layerCheck.artNames.includes("mid"), "expected far+mid stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.svgTexts, 0, "no svg text elements (no writing in the illustration)");
      eq(layerCheck.slots, 10, "ten table spaces present");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("restriction card and comparison warning are readable before anything is checked", async () => {
      const lim = page.locator('[data-always="limit"]');
      ok(await lim.isVisible(), "limitation card visible at step zero");
      const lt = await lim.innerText();
      ok(lt.includes(extras.limitCard.snippet), "limitation snippet shown");
      ok(lt.includes("命題 C10-003-R9-02") && lt.includes("登錄欄位：limitations"), "limitation cites claim id and field");
      ok(claim.limitations.includes(extras.limitCard.snippet), "limitation snippet is literal in claim.limitations");
      const diff = page.locator('[data-always="diff"]');
      ok(await diff.isVisible(), "comparison warning visible at step zero");
      const dt = await diff.innerText();
      ok(dt.includes(extras.diffNote.snippet), "warning snippet shown");
      ok(dt.includes("命題 C10-003-R9-02") && dt.includes("登錄欄位：differences"), "warning cites claim id and field");
      ok(claim.differences.includes(extras.diffNote.snippet), "warning snippet is literal in claim.differences");
      eq(await page.locator("[data-row]").count(), 0, "no point rows at the start");
      ok(await page.locator(".council700-closing").isHidden(), "closing hidden at the start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".council700 [data-act], .council700 .council700-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".council700 [onclick],.council700 [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 4, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: check the ten points one at a time, closing only after the tenth`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "check-next");
      eq(await attr(page, "data-step"), "1");
      eq(await attr(page, "data-outcome"), "checking");
      const p = await puppet(page);
      eq(p.ex, "curious"); eq(p.pose, "rest");
      ok((await page.locator(".council700-caption").innerText()).includes("查到第一項了"), "caption mentions the first point");
      eq(await page.locator('[data-row="point-1"]').count(), 1, "first readout row");
      eq(await page.locator('[data-row="point-2"]').count(), 0, "no second row yet");
      ok(await page.locator(".council700-closing").isHidden(), "closing hidden after one point");
      await checkTimes(page, mode, 8);
      eq(await attr(page, "data-step"), "9");
      eq(await attr(page, "data-complete"), "0", "not complete before the tenth point");
      ok(await page.locator(".council700-closing").isHidden(), "closing still hidden before the tenth point");
      await press(page, mode, "check-next");
      eq(await attr(page, "data-step"), "10");
      eq(await attr(page, "data-complete"), "1");
      eq(await attr(page, "data-outcome"), "checked");
      eq(await page.locator("[data-row]").count(), 10, "ten readout rows");
      ok(await page.locator(".council700-closing").isVisible(), "closing visible after the tenth point");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout and closing carry literal registry text with claim/evidence id and field captions", async () => {
      const readout = await page.locator("[data-readout]").innerText();
      ok(readout.replace(/\s+/g, "").includes(text.readoutNote.replace(/\s+/g, "")), "readout note clarifies the ten steps are a checking order, not ten one-to-one modern rules");
      const NUM_ZH = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
      for (let i = 0; i < extras.points.length; i++) {
        const rowText = await page.locator(`[data-row="point-${i + 1}"]`).innerText();
        ok(rowText.includes(text.pointHeading(NUM_ZH[i + 1])), `point ${i + 1} is labelled as a walkthrough step`);
        ok(!rowText.includes(`第${NUM_ZH[i + 1]}項`), `point ${i + 1} is not labelled as a numbered rule`);
        for (const id of scene.witnessesShown) {
          ok(rowText.includes(extras.points[i][id]), `point ${i + 1} shows the snippet for ${id}`);
          ok(rowText.includes(`證據 ${id}`) && rowText.includes("登錄欄位：support"), `point ${i + 1} cites id and field for ${id}`);
          ok(rowText.includes("（登錄摘要，非經文逐字）"), `point ${i + 1} marks registry summaries for ${id}`);
          ok(evidence(id).support.includes(extras.points[i][id]), `point ${i + 1} snippet is literal registry text: ${id}`);
        }
      }
      for (const q of scene.quotes) {
        ok(readout.includes(q.snippet) || (await page.locator(".council700-closing").innerText()).includes(q.snippet), "closing shows the quote for " + q.witness);
        ok(evidence(q.witness)[q.field].includes(q.snippet), "quote snippet is literal registry text: " + q.witness);
      }
      ok(readout.includes(extras.limitCard.snippet), "readout shows the limitation snippet from the start");
      ok(readout.includes(extras.diffNote.snippet), "readout shows the comparison warning snippet");
      const c = await page.locator(".council700-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".council700-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length + 2, "witness quotes plus warning and limitation quotes, no story copy");
      for (const q of quotes) {
        let field = null;
        if (q.who === "claim-diff") field = claim.differences;
        else if (q.who === "claim-limit") field = claim.limitations;
        else field = evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]) || c.includes(id), "witness title or id: " + id);
    });

    await R.T("visible text has no points, money or rewards wording outside registry quotes", async () => {
      let t = await visibleText(page);
      t = t.split(claim.limitations).join("");
      t = t.split(extras.limitCard.snippet).join("");
      t = t.split(extras.diffNote.snippet).join("");
      for (const q of scene.quotes) t = t.split(q.snippet).join("");
      for (const point of extras.points) for (const id of scene.witnessesShown) t = t.split(point[id]).join("");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
      ok(!t.includes("逐字對應"), "forced-correspondence wording only inside the registry warning quote");
      ok(!t.includes("強拼"), "forced-merging wording only inside the registry warning quote");
    });

    await R.T("checking an eleventh point is a no-op with a message; retry clears the rows; reset keeps history", async () => {
      await page.locator(act("check-next")).scrollIntoViewIfNeeded();
      const beforeAll = (await history(page)).length;
      await press(page, "click", "check-next");
      eq((await history(page)).length, beforeAll, "no history entry for an eleventh check");
      eq(await attr(page, "data-step"), "10");
      ok((await page.locator(".council700-caption").innerText()).includes("已經走到最後一個空格"), "already-complete message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-step"), "0", "retry returns to the start");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared by retry");
      ok(await page.locator('[data-always="limit"]').isVisible(), "limitation card still readable after retry");
      const beforeRetry = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, beforeRetry, "no history entry for an empty retry");
      ok((await page.locator(".council700-caption").innerText()).includes("不用收"), "empty-retry message");
      await press(page, "click", "check-next");
      eq(await attr(page, "data-step"), "1", "checking again after retry works");
      await press(page, "click", "reset");
      eq(await attr(page, "data-step"), "0", "reset clears the steps");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".council700-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, checked, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/council700-390-start.png`, fullPage: true });
        await press(page, "click", "check-next"); await press(page, "click", "check-next"); await settle(page);
        await page.locator(".council700-stage").screenshot({ path: `${SHOTS}/council700-390-checked.png` });
        await checkTimes(page, "click", 8);
        await page.waitForTimeout(1200);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/council700-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/council700-390-start.png`).size > 15000, "start shot");
        ok(fs.statSync(`${SHOTS}/council700-390-checked.png`).size > 5000, "checked shot");
        ok(fs.statSync(`${SHOTS}/council700-390-closing.png`).size > 15000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging the token onto the visible table checks a point; dropping elsewhere changes nothing; buttons finish the flow", async () => {
      await dragTo(page, '[data-token="0"]', '[data-part="table"]');
      eq(await attr(page, "data-step"), "1", "drag to the table checked the first point");
      eq(await attr(page, "data-outcome"), "checking");
      const before = (await history(page)).length;
      const box = await page.locator(".council700-stage").boundingBox();
      await dragTo(page, '[data-token="0"]', `@[${box.x + 14},${box.y + 14}]`);
      eq((await history(page)).length, before, "drop on empty sky: no history entry");
      eq(await attr(page, "data-step"), "1", "still one point checked");
      ok((await page.locator(".council700-caption").innerText()).includes("還沒有放到桌上"), "missed-drop message");
      await checkTimes(page, "click", 9);
      eq(await attr(page, "data-complete"), "1", "full flow completes after drags plus buttons");
    });
    await R.T("drag still ends when pointer capture is unavailable and the pointer is released outside the stage", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-step"), "0");
      await settle(page);
      await page.locator(".council700-stage").evaluate((n) => n.scrollIntoView());
      await page.evaluate(() => { document.querySelector('[data-token="0"]').setPointerCapture = () => { throw new Error("capture unavailable"); }; });
      const box = await page.locator(".council700-stage").boundingBox();
      await dragTo(page, '[data-token="0"]', `@[${Math.max(1, box.x - 24)},${Math.max(1, box.y - 24)}]`);
      eq(await attr(page, "data-step"), "0", "release outside the stage checks nothing");
      ok((await page.locator(".council700-caption").innerText()).includes("還沒有放到桌上"), "missed-drop message from the window pointerup");
      await page.evaluate(() => { delete document.querySelector('[data-token="0"]').setPointerCapture; });
      await dragTo(page, '[data-token="0"]', '[data-part="table"]');
      eq(await attr(page, "data-step"), "1", "a fresh drag works after the missed release (dragging was cleared)");
    });
    await R.T("a mid-press lostpointercapture does not cancel a live drag (buttons still pressed)", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-step"), "0");
      await settle(page);
      await page.evaluate(() => {
        document.querySelector('[data-token="0"]').addEventListener("pointerdown", (ev) => { window.__dragPid = ev.pointerId; }, { once: true });
      });
      const centreOf = async (sel) => page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
      const from = await centreOf('[data-token="0"]');
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.evaluate(() => {
        document.querySelector('[data-token="0"]').dispatchEvent(new PointerEvent("lostpointercapture", { pointerId: window.__dragPid, buttons: 1, bubbles: true }));
      });
      const to = await centreOf('[data-part="table"]');
      await page.mouse.move(to.x, to.y, { steps: 12 });
      await page.mouse.up();
      eq(await attr(page, "data-step"), "1", "drag survived the mid-press capture loss and checked on the table");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space checks the ten points, retries and resets; focus ring is visible", async () => {
      await press(page, "kbd", "check-next", "Enter");
      eq(await attr(page, "data-step"), "1");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-step"), "0", "retry from the keyboard returns to the start");
      for (let i = 0; i < 10; i++) await press(page, "kbd", "check-next", i % 2 ? "Space" : "Enter");
      eq(await attr(page, "data-complete"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "check-next", "Enter");
      eq(await attr(page, "data-step"), "10", "an eleventh check from the keyboard is a no-op");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-step"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "check-next"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "check-next");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.step), 1, "game untouched by source view");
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
      await checkTimes(page, "tap", 10);
      eq(await attr(page, "data-complete"), "1");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".council700 *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".c7-sway")).animationName, breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, tr: getComputedStyle(document.querySelector('[data-token="0"]')).transitionDuration, calm: document.querySelector(".council700").dataset.calm, pr: document.querySelector(".pp").dataset.reduced }));
      eq(anim.sway, "none"); eq(anim.breath, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1"); eq(anim.pr, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .council700, html.comfort body .council700 *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .council700 button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .council700 button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 5, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("check-next")).tap();
        await page.screenshot({ path: `${SHOTS}/council700-390-comfort.png`, fullPage: true });
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("harness-contract");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("harness passes comfort as a live object (getter on), not a bare boolean snapshot", async () => {
      const snap = () => page.evaluate(() => ({
        type: typeof window.__h.comfort,
        isObject: !!window.__h.comfort && typeof window.__h.comfort === "object",
        on: window.__h.comfort ? window.__h.comfort.on : null,
        cls: document.documentElement.classList.contains("comfort"),
      }));
      const before = await snap();
      eq(before.type, "object", "ctx.comfort is an object");
      eq(before.isObject, true, "ctx.comfort is a non-null object");
      eq(before.on, before.cls, "comfort.on reflects the live html.comfort class at mount");
      await page.locator("#comfort-toggle").tap();
      const during = await snap();
      eq(during.on, true, "comfort.on follows the class toggle without a remount");
      eq(during.cls, true, "html.comfort is set after the toggle");
      await page.locator("#comfort-toggle").tap();
      const after = await snap();
      eq(after.on, false, "comfort.on turns off again with the class");
      eq(after.cls, false, "html.comfort is cleared after the second toggle");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene and the puppet, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "pp-breathe");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".council700").dataset.calm === "1");
      eq((await puppet(page)).reduced, "1");
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".council700").dataset.calm === "0");
      eq((await puppet(page)).reduced, "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no breathing, no sway, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, sway: getComputedStyle(document.querySelector(".c7-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-token="0"]')).transitionDuration, calm: document.querySelector(".council700").dataset.calm }));
      eq(a.breath, "none"); eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".council700-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      eq(await page.locator('svg.council700-bg [data-layer="shelter"]').getAttribute("transform"), null, "backdrop parallax off");
      await page.locator(act("check-next")).tap();
      eq(await attr(page, "data-step"), "1", "point checked at once");
      eq(await page.locator(".pp").evaluate((n) => n.dataset.react), "", "no body animation");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/council700-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".council700-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      const bt = await page.locator('svg.council700-bg [data-layer="shelter"]').getAttribute("transform");
      ok(bt && bt.startsWith("translate(-"), "backdrop shelter layer moved: " + bt);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("the token travels to its space in normal motion (transition runs) and settles", async () => {
      await page.locator(act("check-next")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-token="0"]'); return g && /translate\(/.test(g.getAttribute("data-t") || ""); });
      await settle(page);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await checkTimes(page, "click", 10);
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("查到第一項了") && ann[ann.length - 1].includes("十項都查完了"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet token sound per new check, with a caption for it", async () => {
      await press(o.page, "click", "check-next");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "check"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".council700-caption").innerText()).includes("輕放"), "sound caption");
      await checkTimes(o.page, "click", 9);
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 10, "one sound per checked point");
      await press(o.page, "click", "check-next");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 10, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "check-next");
      eq(await attr(s.page, "data-step"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".council700").count(), 0, ".council700 removed");
      eq(await page.locator('section[data-stage="council-700"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["check-next", "retry", "check-next"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".council700-stage").boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.timers > base.timers && during.observers > base.observers, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(await page.locator(".pp").count(), 0, "puppet nodes removed");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "check-next");
      eq(await attr(page, "data-step"), "2", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("dark-theme");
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
      for (const n of document.querySelectorAll(".council700 *")) {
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
    const minRatioFor = (sel) => page.evaluate((s) => {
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
      let min = null, count = 0;
      for (const n of document.querySelectorAll(s)) {
        if (n.closest("svg, style, [hidden]")) continue;
        const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(n);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        const fg = parseRgb(cs.color);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = (Math.max(lum(fg[3] < 1 ? blend(fg, bg) : fg), lum(bg)) + 0.05) / (Math.min(lum(fg[3] < 1 ? blend(fg, bg) : fg), lum(bg)) + 0.05);
        count += 1;
        if (min === null || cr < min) min = cr;
      }
      return { count, min };
    }, sel);
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}-theme: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        const idleStart = await minRatioFor('.council700 button[data-idle="true"]');
        ok(idleStart.count >= 1 && idleStart.min >= 4.5, `${theme} button[data-idle="true"] at start: ${JSON.stringify(idleStart)}`);
        const alwaysStart = await minRatioFor(".council700-always p");
        ok(alwaysStart.count >= 6 && alwaysStart.min >= 4.5, `${theme} .council700-always text at start: ${JSON.stringify(alwaysStart)}`);
        await noOverflow(page, `${theme}-theme-start-${width}`);
        await press(page, "click", "check-next");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} one-step contrast: ${JSON.stringify(bad)}`);
        await checkTimes(page, "click", 9);
        eq(await attr(page, "data-complete"), "1", `${theme} flow completes in the theme group`);
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} closing contrast: ${JSON.stringify(bad)}`);
        const idleClosing = await minRatioFor('.council700 button[data-idle="true"]');
        ok(idleClosing.count >= 1 && idleClosing.min >= 4.5, `${theme} button[data-idle="true"] at closing: ${JSON.stringify(idleClosing)}`);
        const alwaysClosing = await minRatioFor(".council700-always p");
        ok(alwaysClosing.count >= 6 && alwaysClosing.min >= 4.5, `${theme} .council700-always text at closing: ${JSON.stringify(alwaysClosing)}`);
        await noOverflow(page, `${theme}-theme-closing-${width}`);
      });
    }
    await R.T(`w${width}: zero console errors in dark-theme`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
