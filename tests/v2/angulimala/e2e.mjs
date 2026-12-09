// Browser tests for the angulimala scene, using a contract-only harness (tests/v2/angulimala/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/angulimala/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/angulimala.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-angulimala";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-015-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/angulimala/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];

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

const root = (page) => page.locator(".angulimala");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.angulimala [data-act="${name}"]`;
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
const settle = (page, station) => page.waitForFunction((s) => document.querySelector(".angulimala").dataset.station === s, station, { timeout: 4000 });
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".angulimala").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled timeline readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="angulimala"] .angulimala').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("時間軸示意"), "timeline label visible");
      eq(await page.locator(".angulimala button").count() >= 5, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".angulimala [data-act], .angulimala .angulimala-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".angulimala [onclick],.angulimala [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 5, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: walk first, then harm: feet stop, then harm ceases; closing after both`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "move-walk");
      eq(await attr(page, "data-station"), "walk");
      eq(await attr(page, "data-outcome"), "feet-stopped");
      await settle(page, "walk");
      const p = await puppet(page);
      eq(p.ex, "curious"); eq(p.pose, "rest");
      ok((await page.locator(".angulimala-caption").innerText()).includes("腳印停在路中"), "caption mentions feet stopped");
      eq(await page.locator('[data-row="walk"]').count(), 1, "walk readout row");
      eq(await page.locator('[data-row="harm"]').count(), 0, "no harm row yet");
      ok(await page.locator(".angulimala-closing").isHidden(), "closing hidden after one position");
      await press(page, mode, "move-harm");
      eq(await attr(page, "data-station"), "harm");
      eq(await attr(page, "data-outcome"), "harm-ceased");
      const q = await puppet(page);
      eq(q.ex, "content");
      ok((await page.locator(".angulimala-caption").innerText()).includes("雙手放下"), "caption: hands lowered");
      eq(await attr(page, "data-both"), "1");
      ok(await page.locator(".angulimala-closing").isVisible(), "closing visible after both");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("timeline readout lists both positions separately; no points or manuscript numbers", async () => {
      const t = await page.locator("[data-readout]").innerText();
      ok(t.includes("時間軸示意"), t);
      ok(t.includes("腳印停在路中，身體站住"), t);
      ok(t.includes("雙手放下，不再傷害"), t);
      ok(t.includes("不是經文的時間測量"), t);
    });

    await R.T("closing has 你看到的 / 登錄摘要 / 限制說明; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".angulimala-closing").innerText();
      for (const hd of ["你看到的", "登錄摘要", "限制說明"]) ok(c.includes(hd), "missing " + hd);
      ok(c.includes("（登錄摘要，非經文逐字）"), "quote caption marker");
      ok(c.includes("C00-015-R9-01"), "claim id in cite");
      const quotes = await page.locator(".angulimala-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim.story : (scene.quotes.find((s) => s.witness === q.who) && evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field]);
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E00-MN86"]) && c.includes(extras.witnessLabels["E00-SA1077"]), "witness titles");
    });

    await R.T("visible text has no merit points, money, cancel-wrongs wording outside registry quotes", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("back keeps what was seen; positions in the other order work; same-position move is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-both"), "0", "reset clears both");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".angulimala-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "move-harm");
      await press(page, "click", "back");
      eq(await attr(page, "data-station"), "");
      eq(await page.locator('[data-row="harm"]').count(), 1, "harm remembered after back");
      await press(page, "click", "move-walk");
      eq(await attr(page, "data-both"), "1", "harm then walk also reaches both");
      const before = (await history(page)).length;
      await press(page, "click", "move-walk");
      eq((await history(page)).length, before, "no history entry for a no-op move");
      ok((await page.locator(".angulimala-caption").innerText()).includes("已經在腳步停下的位置了"), "no-op message");
    });

    await R.T("timeline slider (drag) reaches the same positions as the tap buttons", async () => {
      await press(page, "click", "reset");
      await page.locator('[data-timeline]').evaluate((n) => { n.value = "2"; n.dispatchEvent(new Event("input", { bubbles: true })); });
      eq(await attr(page, "data-station"), "harm", "slider to harm");
      await page.locator('[data-timeline]').evaluate((n) => { n.value = "0"; n.dispatchEvent(new Event("input", { bubbles: true })); });
      eq(await attr(page, "data-station"), "", "slider back to start");
      eq(await page.locator('[data-row="harm"]').count(), 1, "harm remembered after slider back");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, walk, harm, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/angulimala-390-start.png`, fullPage: true });
        await press(page, "click", "move-walk"); await settle(page, "walk"); await page.waitForTimeout(700);
        await page.locator(".angulimala-stage").screenshot({ path: `${SHOTS}/angulimala-390-walk.png` });
        await press(page, "click", "move-harm"); await settle(page, "harm"); await page.waitForTimeout(700);
        await page.locator(".angulimala-stage").screenshot({ path: `${SHOTS}/angulimala-390-harm.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/angulimala-390-closing.png`, fullPage: true });
        for (const f of ["start", "walk", "harm", "closing"]) ok(fs.statSync(`${SHOTS}/angulimala-390-${f}.png`).size > 4000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space plays walk then harm, back and reset; focus ring is visible", async () => {
      await press(page, "kbd", "move-walk", "Enter");
      eq(await attr(page, "data-station"), "walk");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "back", "Space");
      eq(await attr(page, "data-station"), "");
      await press(page, "kbd", "move-harm", "Space");
      eq(await attr(page, "data-station"), "harm");
      eq(await attr(page, "data-both"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "move-walk", "Enter");
      eq(await attr(page, "data-station"), "walk", "switching position directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-both"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "move-walk"), "focus returns to the first action after 'again'");
    });
    await R.T("timeline slider is keyboard operable (arrow keys reach both positions)", async () => {
      await page.locator('[data-timeline]').focus();
      await page.keyboard.press("ArrowRight");
      eq(await attr(page, "data-station"), "walk", "slider arrow to walk");
      await page.keyboard.press("ArrowRight");
      eq(await attr(page, "data-station"), "harm", "slider arrow to harm");
      eq(await attr(page, "data-both"), "1");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "move-walk");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.station), "walk", "game untouched by source view");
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
      await page.locator(act("move-walk")).tap(); await page.locator(act("move-harm")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".angulimala *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".a-drift")).animationName, breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, tr: getComputedStyle(document.querySelector('[data-part="marker"]')).transitionDuration, calm: document.querySelector(".angulimala").dataset.calm, pr: document.querySelector(".pp").dataset.reduced }));
      eq(anim.drift, "none"); eq(anim.breath, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1"); eq(anim.pr, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .angulimala, html.comfort body .angulimala *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .angulimala button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .angulimala button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("move-walk")).tap();
        await page.screenshot({ path: `${SHOTS}/angulimala-390-comfort.png`, fullPage: true });
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene and the puppet, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "pp-breathe");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".angulimala").dataset.calm === "1");
      eq((await puppet(page)).reduced, "1");
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".angulimala").dataset.calm === "0");
      eq((await puppet(page)).reduced, "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no breathing, no drift, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, drift: getComputedStyle(document.querySelector(".a-drift")).animationName, tr: getComputedStyle(document.querySelector('[data-part="marker"]')).transitionDuration, calm: document.querySelector(".angulimala").dataset.calm }));
      eq(a.breath, "none"); eq(a.drift, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".angulimala-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      await page.locator(act("move-walk")).tap();
      const t = await page.locator('[data-part="marker"]').getAttribute("data-t");
      ok(t && t.includes("150"), "marker moved at once: " + t);
      eq(+(await page.locator(".a-print-walk").first().evaluate((n) => getComputedStyle(n).opacity)) > 0.85, true, "prints shown without waiting");
      eq(await page.locator(".pp").evaluate((n) => n.dataset.react), "", "no body animation");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/angulimala-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".angulimala-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("marker travels to the harm position in normal motion (transition runs) and settles", async () => {
      await page.locator(act("move-harm")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-part="marker"]'); return g && /translate\(250/.test(g.getAttribute("data-t") || ""); });
      await settle(page, "harm");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "move-walk"); await press(page, "click", "move-harm");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("腳印停在路中") && ann[1].includes("雙手放下"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet step sound per new move, with a caption for it", async () => {
      await press(o.page, "click", "move-walk");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "step"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".angulimala-caption").innerText()).includes("腳步聲"), "sound caption");
      await press(o.page, "click", "move-walk");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "move-harm");
      eq(await attr(s.page, "data-station"), "harm");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".angulimala").count(), 0, ".angulimala removed");
      eq(await page.locator('section[data-stage="angulimala"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["move-walk", "back", "move-harm"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".angulimala-stage").boundingBox();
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
      await press(page, "click", "move-walk");
      eq(await attr(page, "data-station"), "walk", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
