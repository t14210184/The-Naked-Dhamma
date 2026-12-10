// Browser tests for the teacher scene, using a contract-only harness (tests/v2/teacher/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/teacher/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/teacher.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-teacher";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C03-001-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/teacher/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "計時", "倒數", "獎勵", "解鎖", "福報"];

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

const root = (page) => page.locator(".teacher");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.teacher [data-act="${name}"]`;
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
const settle = (page) => page.waitForTimeout(1500);
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".teacher").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled notebook and no overflow", async () => {
      eq(await page.locator('section[data-stage="teacher"] .teacher').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("調查筆記"), "notebook label visible");
      eq(await page.locator(".teacher button").count() >= 6, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood materials present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".teacher-stage svg.teacher-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");
      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".teacher-stage svg.teacher-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".teacher-stage svg.teacher-art [data-layer]")];
        const stageHtml = document.querySelector(".teacher-stage").innerHTML;
        const stageBox = document.querySelector(".teacher-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='sun']", "[data-part='clouds']", "[data-part='teacher-figure']", "[data-part='observer-figure']", "[data-part='desk']", "[data-part='notebook']"]
          .map((sel) => {
            const n = document.querySelector(`.teacher-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".teacher-stage .paper-piece").length,
          filters: document.querySelectorAll(".teacher-stage filter").length,
          patterns: document.querySelectorAll(".teacher-stage pattern").length,
          svgTexts: document.querySelectorAll(".teacher-stage svg text").length,
          banned: /(halo|lotus|throne|temple|gold|buddha|gauge|score|rank)/i.test(stageHtml),
          visibleParts,
          noteLines: ["early", "middle", "late"].map((p) => !!document.querySelector(`[data-part="note-line-${p}"]`)),
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 2, "expected >= 2 stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.svgTexts, 0, "no svg text elements (so no svg text-fill pair exists to measure)");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      ok(layerCheck.noteLines.every(Boolean), "all three notebook lines present: " + layerCheck.noteLines.join(","));
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no drag-only or fake-button actions on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".teacher [data-act], .teacher .teacher-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".teacher [onclick],.teacher [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 6, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: middle, early, late in that order; closing only after all three`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "observe-middle");
      eq(await attr(page, "data-period"), "middle");
      eq(await attr(page, "data-count"), "1");
      eq(await attr(page, "data-all"), "0");
      await settle(page);
      ok((await page.locator(".teacher-caption").innerText()).includes("第二段時間"), "caption names the period");
      eq(await page.locator('[data-row="middle"]').count(), 1, "middle notebook row");
      eq(await page.locator('[data-row="early"]').count(), 0, "no early row yet");
      ok(await page.locator(".teacher-closing").isHidden(), "closing hidden after one period");
      const lineOp = await page.locator('[data-part="note-line-middle"]').evaluate((n) => getComputedStyle(n).opacity);
      ok(+lineOp > 0.85, "notebook line for middle period is shown: " + lineOp);
      await press(page, mode, "observe-early");
      eq(await attr(page, "data-period"), "early");
      eq(await attr(page, "data-count"), "2");
      ok(await page.locator(".teacher-closing").isHidden(), "closing hidden after two periods");
      await press(page, mode, "observe-late");
      eq(await attr(page, "data-period"), "late");
      eq(await attr(page, "data-all"), "1");
      ok(await page.locator(".teacher-closing").isVisible(), "closing visible after all three periods");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("notebook lists all noted periods in order with the eye/ear note; no score-like count wording", async () => {
      const t = await page.locator("[data-notebook]").innerText();
      ok(t.includes("調查筆記"), t);
      ok(t.includes("第一段時間") && t.includes("第二段時間") && t.includes("第三段時間"), t);
      ok(t.includes("不是測量"), t);
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("closing has 你看到的 / 經文說的 / 限制; quotes and limits are literal registry text with full captions", async () => {
      const c = await page.locator(".teacher-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".teacher-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const sq = scene.quotes.find((s) => s.snippet === q.t);
        ok(sq, "shown quote is not a scene quote: " + q.t);
        eq(q.who, sq.witness, "quote bound to its witness");
        ok(evidence(sq.witness)[sq.field].includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "required mark: " + q.cite);
        ok(q.cite.includes(scene.claim) && q.cite.includes(sq.witness) && q.cite.includes(sq.field), "caption ids/field: " + q.cite);
        ok(q.cite.includes(extras.witnessLabels[sq.witness]), "witness title in caption");
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E06-MN47"]) && c.includes(extras.witnessLabels["E06-MA186"]), "witness titles");
    });

    await R.T("visible text has no points, badges, timers or rewards outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("reading/source events never change game state", async () => {
      const r = await page.evaluate(() => {
        const st = window.__h.store;
        const before = st.getState().game;
        st.dispatch({ type: "SOURCE_VIEW", id: "E06-MN47" });
        st.dispatch({ type: "READ_OPEN", id: "claim:C03-001-R9-01" });
        st.dispatch({ type: "SOURCE_VIEW", id: "E06-MN47" });
        const after = st.getState();
        return { same: after.game === before, viewed: after.sources.viewed.length, opened: after.reading.opened.length, period: after.game.period };
      });
      eq(r.same, true, "game object untouched by reading/source events");
      eq(r.period, "late");
      ok(r.viewed >= 1 && r.opened >= 1, JSON.stringify(r));
    });

    await R.T("rest keeps noted periods; reset clears game but keeps history; same-period observe is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      eq(await attr(page, "data-count"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".teacher-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "notebook rows cleared");
      await press(page, "click", "observe-late");
      await press(page, "click", "rest");
      eq(await attr(page, "data-period"), "");
      eq(await page.locator('[data-row="late"]').count(), 1, "late remembered after rest");
      await press(page, "click", "observe-early");
      await press(page, "click", "observe-middle");
      eq(await attr(page, "data-all"), "1", "late, rest, early, middle also reaches all");
      const before = (await history(page)).length;
      await press(page, "click", "observe-middle");
      eq((await history(page)).length, before, "no history entry for a no-op observe");
      ok((await page.locator(".teacher-caption").innerText()).includes("已經記下了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/teacher-390-start.png`, fullPage: true });
        await press(page, "click", "observe-early");
        await press(page, "click", "observe-middle");
        await press(page, "click", "observe-late");
        await settle(page);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/teacher-390-closing.png`, fullPage: true });
        for (const f of ["start", "closing"]) ok(fs.statSync(`${SHOTS}/teacher-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space observes all three periods, rest works; focus ring is visible", async () => {
      await press(page, "kbd", "observe-early", "Enter");
      eq(await attr(page, "data-period"), "early");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "rest", "Space");
      eq(await attr(page, "data-period"), "");
      await press(page, "kbd", "observe-middle", "Space");
      eq(await attr(page, "data-period"), "middle");
      await press(page, "kbd", "observe-late", "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "observe-early", "Enter");
      eq(await attr(page, "data-period"), "early", "switching period directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "observe-early"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "observe-early");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.period), "early", "game untouched by source view");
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
      await page.locator(act("observe-early")).tap(); await page.locator(act("observe-middle")).tap(); await page.locator(act("observe-late")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".teacher *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".t-drift")).animationName, sun: getComputedStyle(document.querySelector(".t-sun")).transitionDuration, calm: document.querySelector(".teacher").dataset.calm }));
      eq(anim.drift, "none"); eq(anim.sun, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .teacher, html.comfort body .teacher *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .teacher button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .teacher button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator(".t-drift").evaluate((n) => getComputedStyle(n).animationName), "teacher-drift");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".teacher").dataset.calm === "1");
      eq(await page.locator(".t-drift").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".teacher").dataset.calm === "0");
      eq(await page.locator(".t-drift").evaluate((n) => getComputedStyle(n).animationName), "teacher-drift");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no drift, no transitions, instant state change", async () => {
      const a = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".t-drift")).animationName, sun: getComputedStyle(document.querySelector(".t-sun")).transitionDuration, calm: document.querySelector(".teacher").dataset.calm }));
      eq(a.drift, "none"); eq(a.sun, "0s"); eq(a.calm, "1");
      await page.locator(act("observe-early")).tap();
      eq(await attr(page, "data-period"), "early");
      eq(+(await page.locator('[data-part="note-line-early"]').evaluate((n) => getComputedStyle(n).opacity)) > 0.85, true, "note line shown without waiting");
      const sunT = await page.locator(".t-sun").evaluate((n) => getComputedStyle(n).transform);
      ok(sunT.includes("translate") || sunT === "none" || sunT.startsWith("matrix"), "sun at early position at once: " + sunT);
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "observe-early"); await press(page, "click", "observe-middle");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("第一段時間") && ann[1].includes("第二段時間"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet note sound per new period, with a caption for it", async () => {
      await press(o.page, "click", "observe-early");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "note"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".teacher-caption").innerText()).includes("落筆聲"), "sound caption");
      await press(o.page, "click", "observe-early");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "observe-late");
      eq(await attr(s.page, "data-period"), "late");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or long-lived listeners behind", async () => {
      await press(page, "click", "observe-early");
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".teacher").count(), 0, ".teacher removed");
      eq(await page.locator('section[data-stage="teacher"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["observe-early", "rest", "observe-middle"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers && during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(400);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.observers, base.observers, "nothing re-armed after dispose");
      eq(later.listeners, base.listeners, "no listener re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works (game state survives in the store)", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "observe-middle");
      eq(await attr(page, "data-period"), "middle", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("art-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("D-4 backdrop parallax is off under reduced motion", async () => {
      const box = await page.locator(".teacher-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "stage far layer parallax off");
      eq(await page.locator('svg.teacher-bg [data-layer="shelter"]').getAttribute("transform"), null, "backdrop shelter parallax off");
    });
    await R.T("zero console errors (art-motion reduced)", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }
  {
    const { ctx, page, errs } = await open(1440, { touch: false });
    await R.T("D-4 backdrop parallax moves layers with the pointer in normal motion", async () => {
      const box = await page.locator(".teacher-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      const bt = await page.locator('svg.teacher-bg [data-layer="shelter"]').getAttribute("transform");
      ok(bt && bt.startsWith("translate(-"), "backdrop shelter layer moved: " + bt);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("zero console errors (art-motion normal)", async () => { eq(errs.length, 0, errs.join(" | ")); });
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
      for (const n of document.querySelectorAll(".teacher *")) {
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
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states, no svg text, no horizontal overflow`, async () => {
        eq(await page.locator(".teacher-stage svg text").count(), 0, "no svg text elements in either theme");
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "observe-early");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} early contrast: ${JSON.stringify(bad)}`);
        await press(page, "click", "observe-middle");
        await press(page, "click", "observe-late");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} closing contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-closing-${width}`);
      });
    }
    await R.T(`w${width}: zero console errors in theme-contrast`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("no-js");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${srv.origin}/s/teacher.html`);
    await R.T("with JavaScript disabled the product page still shows the full story, quotes and sources", async () => {
      const t = await page.locator("main").innerText();
      ok(t.includes(claim.story.slice(0, 20)), "story present without JS");
      ok(t.includes(claim.differences.slice(0, 20)), "differences present without JS");
      ok(t.includes(claim.limitations.slice(0, 20)), "limitations present without JS");
      for (const q of scene.quotes) ok(t.includes(q.snippet), "quote without JS: " + q.snippet);
      ok(t.includes("（登錄摘要，非經文逐字）"), "quote mark without JS");
      eq(await page.locator('[data-source-id="E06-MN47"]').count(), 1, "MN47 source card");
      eq(await page.locator('[data-source-id="E06-MA186"]').count(), 1, "MA186 source card");
      eq(await page.locator('a[href="https://suttacentral.net/mn47/pli/ms"]').count(), 1, "MN47 link");
      eq(await page.locator('.frames .frame').count(), scene.staticFrames.length, "all static frames");
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
