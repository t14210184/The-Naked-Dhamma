// Browser tests for the sigala scene, using a contract-only harness (tests/v2/sigala/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/sigala/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { duties, extras } from "../../../content/scenes/sigala.scene.mjs";
import { KEYS } from "../../../runtime/stages/sigala.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-sigala";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C15-001-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const dutyOf = (w, k) => duties.find((d) => d.witness === w && d.key === k);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/sigala/harness/index.html${q}`;
const GAMIFY = ["分數", "積分", "點數", "星等", "徽章", "排名", "計時", "倒數", "獎勵", "答對", "功德"];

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

const root = (page) => page.locator(".sigala");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.sigala [data-act="${name}"]`;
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
const puppet = (page) => page.locator(".pp").evaluate((n) => ({ ex: n.dataset.expression, pose: n.dataset.pose, reduced: n.dataset.reduced }));
const settle = (page, word) => page.waitForFunction((w) => { const m = document.querySelector(`[data-marker="${w}"]`); return m && m.dataset.active === "1"; }, word, { timeout: 4000 });
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const markerAttr = (page, word, a) => page.locator(`[data-marker="${word}"]`).getAttribute(a);
const dutySideText = (page, i) => page.locator(`[data-duty-side="${i}"]`).innerText();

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".sigala").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const mode = touch ? "tap" : "click";
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel and no overflow", async () => {
      eq(await page.locator('section[data-stage="sigala"] .sigala').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      eq(await page.locator(".sigala button").count() >= 11, true, "buttons");
      eq(await attr(page, "data-witness"), "E22-DN31", "first witness shown by default");
      eq(await attr(page, "data-direction"), "", "resting at the centre");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".sigala [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".sigala [onclick],.sigala [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 10, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: bow parent then friend under DN31; switching to MA135 swaps texts and the friend direction word, wrong-witness text absent`, async () => {
      await press(page, mode, "bow-parent");
      eq(await attr(page, "data-witness"), "E22-DN31");
      eq(await attr(page, "data-direction"), "parent");
      eq(await attr(page, "data-outcome"), "parent");
      await settle(page, "東方");
      eq(await markerAttr(page, "東方", "data-active"), "1");
      eq(await markerAttr(page, "東方", "data-seen"), "1");
      const p = await puppet(page);
      eq(p.ex, "curious");
      ok((await dutySideText(page, 0)).includes(dutyOf("E22-DN31", "parent").texts[0]), "DN31 parent side A shown");
      ok((await dutySideText(page, 1)).includes(dutyOf("E22-DN31", "parent").texts[1]), "DN31 parent side B shown");
      const cite = await page.locator('[data-duty-caption="0"]').innerText();
      for (const s of ["（登錄摘要，非經文逐字）", "C15-001-R9-01", "E22-DN31", "sixDirections", "DN31:28.1–6"]) ok(cite.includes(s), "duty caption missing " + s + ": " + cite);
      ok((await page.locator(".sigala-caption").innerText()).includes("東方"), "caption faces east");
      eq(await page.locator('[data-row="parent"]').count(), 1, "parent in the seen list");
      ok(await page.locator(".sigala-closing").isHidden(), "closing hidden after one bow");
      await press(page, mode, "bow-friend");
      eq(await attr(page, "data-direction"), "friend");
      ok((await page.locator(act("bow-friend")).innerText()).includes("北方"), "DN31 friend button labelled 北方");
      await settle(page, "北方");
      ok((await dutySideText(page, 0)).includes(dutyOf("E22-DN31", "friend").texts[0]), "DN31 friend side A");
      await press(page, mode, "witness-E22-MA135");
      eq(await attr(page, "data-witness"), "E22-MA135");
      eq(await attr(page, "data-direction"), "friend", "the bowed relationship is kept across the switch");
      const friendBtn = await page.locator(act("bow-friend")).innerText();
      ok(friendBtn.includes("下方") && !friendBtn.includes("北方"), "MA135 friend button labelled 下方, not 北方: " + friendBtn);
      ok((await dutySideText(page, 0)).includes(dutyOf("E22-MA135", "friend").texts[0]), "MA135 friend side A now shown");
      ok((await dutySideText(page, 1)).includes(dutyOf("E22-MA135", "friend").texts[1]), "MA135 friend side B now shown");
      const panel = await page.locator("[data-duties]").innerText();
      ok(!panel.includes(dutyOf("E22-DN31", "friend").texts[0]), "DN31 friend text must not be shown under MA135");
      ok((await page.locator(".sigala-caption").innerText()).includes("換到這一本了"), "switch announced in the caption");
      eq(await page.locator("[data-row]").count(), 0, "MA135 seen list is its own (empty), not DN31's");
      ok(await page.locator("[data-seen-empty]").isVisible(), "seen-empty message for MA135");
      await settle(page, "下方");
      eq(await markerAttr(page, "下方", "data-active"), "1", "the active marker follows the word downstairs in MA135");
      await press(page, mode, "witness-E22-DN31");
      ok((await dutySideText(page, 0)).includes(dutyOf("E22-DN31", "friend").texts[0]), "back on DN31, its own friend text returns");
      eq(await page.locator("[data-row]").count(), 2, "DN31 seen list kept parent and friend separately");
      await noOverflow(page, "after switch");
    });

    await R.T("bowing to all six under one witness opens the closing and moves focus to its heading", async () => {
      for (const k of ["teacher", "spouse", "worker", "practitioner"]) await press(page, mode, `bow-${k}`);
      eq(await attr(page, "data-all"), "1");
      ok(await page.locator(".sigala-closing").isVisible(), "closing visible after all six");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      eq((await puppet(page)).ex, "content");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 限制; quotes and limits are literal registry text, each captioned", async () => {
      const c = await page.locator(".sigala-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".sigala-closing blockquote[data-quote]").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = scene.quotes.find((s) => s.witness === q.who);
        ok(spec && evidence(q.who)[spec.field].includes(q.t), "not literal: " + q.t);
        for (const other of scene.witnessesShown) {
          if (other !== q.who) ok(!evidence(other)[spec.field].includes(q.t), "quote text leaked across witnesses: " + q.t);
        }
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const s of ["（登錄摘要，非經文逐字）", "C15-001-R9-01", "登錄欄位 support"]) ok(c.includes(s), "closing caption missing " + s);
      ok(c.includes(extras.witnessLabels["E22-DN31"]) && c.includes(extras.witnessLabels["E22-MA135"]), "witness titles");
    });

    await R.T("visible text has no points, badges, timers or reward wording outside the verbatim limitation", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of GAMIFY) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("rest keeps what was seen; same-relationship and same-witness re-selects are no-ops with a message; reset keeps history", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears the seen lists");
      eq(await attr(page, "data-witness"), "E22-DN31", "reset returns to the first witness");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".sigala-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "seen rows cleared");
      await press(page, "click", "bow-worker");
      await press(page, "click", "rest");
      eq(await attr(page, "data-direction"), "");
      eq(await page.locator('[data-row="worker"]').count(), 1, "worker remembered after rest");
      await press(page, "click", "bow-worker");
      const before = (await history(page)).length;
      await press(page, "click", "bow-worker");
      eq((await history(page)).length, before, "no history entry for a same-relationship no-op");
      ok((await page.locator(".sigala-caption").innerText()).includes("已經在向這一方行禮了"), "no-op message for re-bow");
      await press(page, "click", "witness-E22-DN31");
      eq((await history(page)).length, before, "no history entry for a same-witness no-op");
      ok((await page.locator(".sigala-caption").innerText()).includes("現在顯示的就是這一本"), "no-op message for re-switch");
      await press(page, "click", "rest");
      await press(page, "click", "rest");
      ok((await page.locator(".sigala-caption").innerText()).includes("不用回到中心"), "rest at the centre is a no-op with a message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, bowed, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/sigala-390-start.png`, fullPage: true });
        await press(page, "click", "bow-parent"); await settle(page, "東方"); await page.waitForTimeout(300);
        await page.locator(".sigala-stage").screenshot({ path: `${SHOTS}/sigala-390-bowed.png` });
        for (const k of ["teacher", "spouse", "friend", "worker", "practitioner"]) await press(page, "click", `bow-${k}`);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/sigala-390-closing.png`, fullPage: true });
        for (const f of ["start", "bowed", "closing"]) ok(fs.statSync(`${SHOTS}/sigala-390-${f}.png`).size > 8000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space bows, rests, switches witness and completes; focus ring is visible", async () => {
      await press(page, "kbd", "bow-parent", "Enter");
      eq(await attr(page, "data-direction"), "parent");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "rest", "Space");
      eq(await attr(page, "data-direction"), "");
      await press(page, "kbd", "bow-teacher", "Space");
      eq(await attr(page, "data-direction"), "teacher");
      await press(page, "kbd", "witness-E22-DA16", "Enter");
      eq(await attr(page, "data-witness"), "E22-DA16");
      eq(await attr(page, "data-direction"), "teacher", "the bowed relationship survives the witness switch");
      ok((await dutySideText(page, 0)).includes(dutyOf("E22-DA16", "teacher").texts[0]), "DA16 teacher text after switch");
      await press(page, "kbd", "rest", "Space");
      for (const k of KEYS) await press(page, "kbd", `bow-${k}`, "Enter");
      eq(await attr(page, "data-all"), "1", "all six completed under DA16 from the keyboard");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "bow-parent", "Enter");
      eq(await attr(page, "data-direction"), "parent", "switching direction directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "bow-parent"), "focus returns to the first direction button after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game, game untouched)", async () => {
      await press(page, "click", "bow-parent");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      const g = await page.evaluate(() => window.__h.store.getState().game);
      eq(g.directionKey, "parent", "game untouched by source view");
      eq(g.witness, "E22-DN31", "witness untouched by source view");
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
      for (const k of KEYS) await page.locator(act(`bow-${k}`)).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".sigala *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".s-drift")).animationName, breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, tr: getComputedStyle(document.querySelector(".s-marker-dot")).transitionDuration, calm: document.querySelector(".sigala").dataset.calm, pr: document.querySelector(".pp").dataset.reduced }));
      eq(anim.drift, "none"); eq(anim.breath, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1"); eq(anim.pr, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .sigala, html.comfort body .sigala *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .sigala button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .sigala button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 11, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("bow-parent")).tap();
        await page.screenshot({ path: `${SHOTS}/sigala-390-comfort.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/sigala-390-comfort.png`).size > 8000, "comfort screenshot");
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
      await page.waitForFunction(() => document.querySelector(".sigala").dataset.calm === "1");
      eq((await puppet(page)).reduced, "1");
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".sigala").dataset.calm === "0");
      eq((await puppet(page)).reduced, "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no breathing, no drift, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, drift: getComputedStyle(document.querySelector(".s-drift")).animationName, tr: getComputedStyle(document.querySelector(".s-marker-dot")).transitionDuration, calm: document.querySelector(".sigala").dataset.calm }));
      eq(a.breath, "none"); eq(a.drift, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".sigala-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      await page.locator(act("bow-parent")).tap();
      eq(await attr(page, "data-direction"), "parent", "state changed at once");
      eq(await markerAttr(page, "東方", "data-active"), "1", "marker shown without waiting");
      ok((await dutySideText(page, 0)).includes(dutyOf("E22-DN31", "parent").texts[0]), "duties shown at once");
      eq(await page.locator(".pp").evaluate((n) => n.dataset.react), "", "no body animation");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".sigala-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("the puppet breathes in normal motion and turns its gaze to the bowed direction", async () => {
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "pp-breathe");
      await page.locator(act("bow-worker")).click();
      await settle(page, "下方");
      eq((await puppet(page)).pose, "rest");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "bow-parent"); await press(page, "click", "bow-teacher");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("東方") && ann[1].includes("南方"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet bow sound per new bow, with a caption for it", async () => {
      await press(o.page, "click", "bow-parent");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "bow"); eq(log[0].key, "parent"); eq(log[0].witness, "E22-DN31"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".sigala-caption").innerText()).includes("衣料聲"), "sound caption");
      await press(o.page, "click", "bow-parent");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "bow-teacher");
      eq(await attr(s.page, "data-direction"), "teacher");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".sigala").count(), 0, ".sigala removed");
      eq(await page.locator('section[data-stage="sigala"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["bow-parent", "witness-E22-DA16", "rest"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".sigala-stage").boundingBox();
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
    await R.T("view can be mounted again after dispose and works; state survives in the store", async () => {
      await page.evaluate(() => window.__h.mountView());
      eq(await attr(page, "data-witness"), "E22-DA16", "the store's game survived; the new view shows it");
      await press(page, "click", "bow-parent");
      eq(await attr(page, "data-direction"), "parent", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("paper-cut-art");
  for (const width of [320, 390, 1440]) {
    const { ctx, page, errs } = await open(width, { touch: width < 1000 });
    await R.T(`w${width}: hand-made paper-cut layers are present, decorative layers are aria-hidden, marker labels sit on opaque dots, no horizontal overflow`, async () => {
      const res = await page.evaluate(() => {
        const hidden = (n) => n.getAttribute("aria-hidden") === "true" || !!n.closest('[aria-hidden="true"]');
        const layers = [...document.querySelectorAll(".sigala svg [data-layer]")].map((n) => ({ layer: n.dataset.layer, hidden: hidden(n) }));
        const parts = [...document.querySelectorAll(".sigala svg [data-part]")].map((n) => ({ part: n.dataset.part, hidden: hidden(n) }));
        const markerTexts = [...document.querySelectorAll(".sigala svg text.s-marker-text")].map((n) => n.textContent.trim());
        const dots = [...document.querySelectorAll(".sigala svg .s-marker-dot")].map((n) => {
          const cs = getComputedStyle(n);
          return { fillOpacity: cs.fillOpacity, opacity: cs.opacity };
        });
        return {
          svgClass: document.querySelector(".sigala svg")?.getAttribute("class") || "",
          svgCount: document.querySelectorAll(".sigala svg").length,
          layers, parts, markerTexts, dots,
          embedded: document.querySelectorAll(".sigala svg image, .sigala svg a, .sigala svg use").length,
        };
      });
      eq(res.svgCount, 1, "one stage svg");
      for (const layer of ["far", "mid", "ground"]) {
        const found = res.layers.filter((l) => l.layer === layer);
        eq(found.length, 1, `layer ${layer} present once: ${JSON.stringify(res.layers)}`);
        ok(found[0].hidden, `layer ${layer} is aria-hidden`);
      }
      for (const part of ["clouds", "thatch-shelter", "trees-fence", "earth-ground", "ring"]) {
        const found = res.parts.filter((p) => p.part === part);
        ok(found.length >= 1, `part ${part} present: ${JSON.stringify(res.parts)}`);
        if (part !== "ring") ok(found.every((p) => p.hidden), `part ${part} is aria-hidden`);
      }
      eq(res.markerTexts.length, 6, "six marker labels: " + JSON.stringify(res.markerTexts));
      for (const w of ["上方", "東方", "南方", "下方", "西方", "北方"]) ok(res.markerTexts.includes(w), "marker label present: " + w);
      eq(res.dots.length, 6, "six marker dots");
      for (const d of res.dots) { eq(d.fillOpacity, "1", "marker dot fill is opaque"); eq(d.opacity, "1", "marker dot opacity is 1"); }
      eq(res.embedded, 0, "no embedded raster/link/use art in the stage svg");
      await noOverflow(page, `paper-cut-art w${width}`);
    });
    await R.T(`w${width}: zero console errors in paper-cut-art`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("theme-contrast");
  for (const width of [390, 1440]) {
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
      // Rendered SVG <text> is measured against what is actually painted under sampled
      // points of the text: the hit-tested layers below the text in paint order (the
      // opaque marker dot first), composited over the HTML ancestor background. Layers
      // painted over the text are occluders, not its background, and are excluded.
      const paintOf = (el) => {
        const cs = getComputedStyle(el);
        const isSvgShape = el instanceof SVGElement && /^(rect|circle|ellipse|path|polygon|polyline|line)$/i.test(el.tagName);
        if (isSvgShape) {
          const fill = parseRgb(cs.fill);
          const col = fill && fill[3] > 0 ? fill : parseRgb(cs.stroke);
          if (!col || col[3] <= 0) return null;
          const op = parseFloat(cs.opacity) * parseFloat(cs.fillOpacity || "1");
          return [col[0], col[1], col[2], col[3] * (Number.isFinite(op) ? op : 1)];
        }
        if (el instanceof SVGElement) return null;
        const bgc = parseRgb(cs.backgroundColor);
        return bgc && bgc[3] > 0 ? bgc : null;
      };
      const svgBgAt = (textEl, x, y) => {
        const layers = [];
        let covered = 0;
        for (const cand of document.elementsFromPoint(x, y)) {
          if (cand === textEl) continue;
          if (!(textEl.compareDocumentPosition(cand) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
          const p = paintOf(cand);
          if (!p) continue;
          layers.push(p);
          covered = covered + p[3] * (1 - covered);
          if (covered >= 1) break;
        }
        let bg = effectiveBg(textEl);
        for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg);
        return bg;
      };
      const bad = [];
      let svgTextChecked = 0;
      for (const n of document.querySelectorAll(".sigala *")) {
        if (n.closest("style") || n.closest("[hidden]")) continue;
        const inSvg = !!n.closest("svg");
        const isSvgText = inSvg && String(n.tagName).toLowerCase() === "text";
        if (inSvg && !isSvgText) continue;
        const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(n);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        if (isSvgText) {
          svgTextChecked++;
          const fg = parseRgb(cs.fill);
          if (!fg || fg[3] <= 0) { bad.push(`svg text unmeasurable fill "${cs.fill}" "${n.textContent.trim().slice(0, 12)}"`); continue; }
          try { n.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); } catch { /* sampling below still uses the live box */ }
          const r = n.getBoundingClientRect();
          if (!r.width || !r.height) { bad.push(`svg text has no rendered box "${n.textContent.trim().slice(0, 12)}"`); continue; }
          for (const frac of [0.3, 0.5, 0.7]) {
            const bg = svgBgAt(n, r.left + r.width * frac, r.top + r.height / 2);
            const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
            if (cr < 4.5) bad.push(`svg text ${cr.toFixed(2)}:1 fill=rgb(${fg.slice(0, 3).join(",")}) bg=rgb(${bg.slice(0, 3).map((v) => Math.round(v)).join(",")}) @${frac} "${n.textContent.trim().slice(0, 12)}"`);
          }
          continue;
        }
        const fg = parseRgb(cs.color);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) bad.push(`${n.tagName}.${n.className} ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      if (svgTextChecked === 0) bad.push("no rendered svg text was contrast-checked");
      return { bad, svgTextChecked };
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs (HTML and SVG marker labels, inactive and active) >= 4.5:1 across states, no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let res = await checkContrast();
        eq(res.bad.length, 0, `${theme} start contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgTextChecked, 6, `${theme} start: six marker labels measured`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "bow-parent");
        await settle(page, "東方");
        await page.waitForTimeout(650);
        res = await checkContrast();
        eq(res.bad.length, 0, `${theme} bowed-parent (active 東方) contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgTextChecked, 6, `${theme} bowed: six marker labels measured`);
        await press(page, "click", "bow-practitioner");
        await settle(page, "上方");
        await page.waitForTimeout(650);
        res = await checkContrast();
        eq(res.bad.length, 0, `${theme} bowed-practitioner (active 上方) contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgTextChecked, 6, `${theme} bowed-practitioner: six marker labels measured`);
        for (const k of ["teacher", "spouse", "friend", "worker"]) await press(page, "click", `bow-${k}`);
        eq(await attr(page, "data-all"), "1", `${theme} closing state reached`);
        await page.waitForTimeout(650);
        res = await checkContrast();
        eq(res.bad.length, 0, `${theme} closing contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgTextChecked, 6, `${theme} closing: six marker labels measured`);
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
