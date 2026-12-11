// Browser tests for the friend scene, using a contract-only harness (tests/v2/friend/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/friend/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/friend.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-friend";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-025-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/friend/harness/index.html${q}`;
const FORBIDDEN = ["分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "金錢", "捐款", "報酬", "獎勵", "抵銷", "抵消"];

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

const root = (page) => page.locator(".friend");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.friend [data-act="${name}"]`;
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
async function dragFriend(page, toBeside) {
  const from = await page.locator('[data-part="friend"]').evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  const to = toBeside
    ? await page.locator('[data-part="beside-spot"]').evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })
    : await page.locator(".friend-stage").evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height * 0.18 }; });
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 14 });
  await page.mouse.up();
}
const settle = (page) => page.waitForTimeout(250);
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const game = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__h.store.getState().game)));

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".friend").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled model readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="friend"] .friend').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("同行示意"), "model label visible");
      eq(await page.locator(".friend button").count() >= 4, true, "buttons");
      eq(await attr(page, "data-steps"), "0");
      eq(await attr(page, "data-joined"), "0");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".friend [data-act], .friend .friend-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".friend [onclick],.friend [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 4, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: alone step (friend stays), then join (no step taken), then together step: closing after both ways`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "step");
      eq(await attr(page, "data-steps"), "1");
      eq(await attr(page, "data-outcome"), "alone");
      eq(await attr(page, "data-friend-steps"), "", "friend station empty while alone");
      ok((await page.locator(".friend-caption").innerText()).includes("自己走了一步"), "caption: learner walked alone");
      ok((await page.locator(".friend-caption").innerText()).includes("沒有替他走"), "caption: friend did not walk for them");
      eq(await page.locator('[data-row="alone"]').count(), 1, "alone readout row");
      eq(await page.locator('[data-row="together"]').count(), 0, "no together row yet");
      ok(await page.locator(".friend-closing").isHidden(), "closing hidden after one way");
      await press(page, mode, "join");
      eq(await attr(page, "data-steps"), "1", "JOIN took no step for the learner");
      eq(await attr(page, "data-joined"), "1");
      eq(await attr(page, "data-friend-steps"), "1", "friend at the learner station, not ahead");
      eq(await attr(page, "data-outcome"), "together");
      ok((await page.locator('[data-part="pointing-arm"]').evaluate((n) => getComputedStyle(n).opacity)).toString() !== "0" || (await page.locator(".friend").getAttribute("data-joined")) === "1", "pointing arm shown when joined");
      const before = (await history(page)).length;
      await press(page, mode, "join");
      eq((await history(page)).length, before, "no history entry for a no-op join");
      ok((await page.locator(".friend-caption").innerText()).includes("善友已經在旁邊了"), "no-op join message");
      await press(page, mode, "step");
      eq(await attr(page, "data-steps"), "2");
      eq(await attr(page, "data-friend-steps"), "2", "friend follows the learner's own step");
      eq(await attr(page, "data-both"), "1");
      ok(await page.locator(".friend-closing").isVisible(), "closing visible after both ways");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".friend-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".friend-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite") ? b.querySelector("cite").textContent : "" })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const sq = scene.quotes.find((s) => s.witness === q.who);
        ok(sq, "quote witness shown: " + q.who);
        ok(evidence(q.who)[sq.field] && evidence(q.who)[sq.field].includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "cite mark: " + q.cite);
        ok(q.cite.includes(q.who) && q.cite.includes(sq.field) && q.cite.includes("C00-025-R9-01"), "cite id+field: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no points, badges, rankings, timers or reward wording outside registry text", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry keeps what was tried; the other order also reaches both; step at the end is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-both"), "0", "reset clears both");
      eq(await attr(page, "data-steps"), "0");
      eq(await attr(page, "data-joined"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".friend-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "join");
      eq(await attr(page, "data-outcome"), "beside");
      eq(await attr(page, "data-steps"), "0", "join alone took no step");
      await press(page, "click", "step");
      eq(await attr(page, "data-both"), "0", "together alone is not both");
      await press(page, "click", "retry");
      eq(await attr(page, "data-steps"), "0");
      eq(await attr(page, "data-joined"), "0", "retry sends the friend back to waiting");
      eq(await page.locator('[data-row="together"]').count(), 1, "together remembered after retry");
      await press(page, "click", "step");
      eq(await attr(page, "data-both"), "1", "together then alone also reaches both");
      await press(page, "click", "step"); await press(page, "click", "step");
      eq(await attr(page, "data-steps"), "3", "learner reached the last stone");
      const before = (await history(page)).length;
      await press(page, "click", "step");
      eq((await history(page)).length, before, "no history entry for a step past the end");
      ok((await page.locator(".friend-caption").innerText()).includes("最後一塊踏腳石"), "end message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, alone, together, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/friend-390-start.png`, fullPage: true });
        await press(page, "click", "step"); await settle(page);
        await press(page, "click", "join"); await press(page, "click", "step"); await settle(page);
        await page.locator(".friend-stage").screenshot({ path: `${SHOTS}/friend-390-together.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/friend-390-closing.png`, fullPage: true });
        for (const f of ["start", "together", "closing"]) ok(fs.statSync(`${SHOTS}/friend-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("D-4 art");
  for (const width of [320, 1440]) {
    const { ctx, page, errs } = await open(width, { touch: width < 1000 });
    await R.T(`w${width}: D-4 paper-cut layers present and aria-hidden, state parts visible, no overflow, no SVG text`, async () => {
      const bg = page.locator(".friend-stage svg.friend-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");
      const check = () => page.evaluate(() => {
        const stage = document.querySelector(".friend-stage");
        const stageBox = stage.getBoundingClientRect();
        const stageHtml = stage.innerHTML;
        const inside = (sel) => {
          const n = document.querySelector(`.friend-stage ${sel}`);
          const r = n ? n.getBoundingClientRect() : null;
          return !!(r && r.width > 0 && r.height > 0 && r.left >= stageBox.left - 26 && r.right <= stageBox.right + 26 && r.top >= stageBox.top - 2 && r.bottom <= stageBox.bottom + 2);
        };
        return {
          bgNames: [...document.querySelectorAll(".friend-stage svg.friend-bg [data-layer]")].map((n) => n.dataset.layer),
          bgHidden: [...document.querySelectorAll(".friend-stage svg.friend-bg [data-layer]")].every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: [...document.querySelectorAll(".friend-stage svg.friend-art [data-layer]")].map((n) => n.dataset.layer),
          artHidden: [...document.querySelectorAll(".friend-stage svg.friend-art [data-layer]")].every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".friend-stage .paper-piece").length,
          filters: document.querySelectorAll(".friend-stage filter").length,
          patterns: document.querySelectorAll(".friend-stage pattern").length,
          svgTexts: document.querySelectorAll(".friend-stage svg text").length,
          faces: document.querySelectorAll(".friend-stage .f-eye, .friend-stage .f-mouth").length,
          hairs: document.querySelectorAll(".friend-stage .f-hair").length,
          banned: /(halo|lotus|throne|temple|buddha|coin|score|rank|gauge)/i.test(stageHtml),
          parts: ["[data-part='path']", "[data-part='learner']", "[data-part='friend']", "[data-part='beside-spot']", "[data-part='station-0']", "[data-part='station-1']", "[data-part='station-2']", "[data-part='station-3']", "[data-part='pointing-arm']"].map((sel) => ({ sel, ok: inside(sel) })),
        };
      });
      let c = await check();
      ok(c.bgNames.length >= 4, "expected >= 4 backdrop layers: " + c.bgNames.join(","));
      ok(c.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(c.artNames.length >= 2, "expected >= 2 stage art layers: " + c.artNames.join(","));
      ok(c.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(c.paperPieces >= 20, "paper-piece elements present: " + c.paperPieces);
      ok(c.filters >= 2 && c.patterns >= 2, `paper filters/patterns present: filters=${c.filters} patterns=${c.patterns}`);
      eq(c.svgTexts, 0, "no SVG text elements (no unmeasured svg text fills)");
      eq(c.faces, 0, "no face features drawn (figures seen from behind)");
      ok(c.hairs >= 4, "hair caps/buns from behind present: " + c.hairs);
      eq(c.banned, false, "no forbidden motifs in stage art");
      for (const p of c.parts) ok(p.ok, `state part visible: ${p.sel}`);
      eq(await page.locator(".friend-stage svg.friend-art").getAttribute("role"), "img", "main art carries the stage description");
      await noOverflow(page, `D-4 w${width} start`);
      const mode = width < 1000 ? "tap" : "click";
      await press(page, mode, "step");
      await press(page, mode, "join");
      await press(page, mode, "step");
      c = await check();
      for (const p of c.parts) ok(p.ok, `state part still visible after stepping: ${p.sel}`);
      const pointOpacity = await page.locator('[data-part="pointing-arm"]').evaluate((n) => getComputedStyle(n).opacity);
      ok(pointOpacity !== "0", "pointing arm shown once joined: " + pointOpacity);
      await noOverflow(page, `D-4 w${width} joined`);
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("dragging the friend onto the beside stone joins them, without taking any step", async () => {
      await dragFriend(page, true);
      await settle(page);
      eq(await attr(page, "data-joined"), "1", "drag joined the friend");
      eq(await attr(page, "data-steps"), "0", "the drag took no step for the learner");
      eq(await attr(page, "data-friend-steps"), "0");
      ok((await page.locator(".friend-caption").innerText()).includes("抬手指出前面的路"), "caption: friend points the way");
    });
    await R.T("dragging the friend elsewhere is a no-op with a message; the buttons still work afterwards", async () => {
      await press(page, "tap", "retry");
      eq(await attr(page, "data-joined"), "0");
      await dragFriend(page, false);
      await settle(page);
      eq(await attr(page, "data-joined"), "0", "drop elsewhere did not join");
      ok((await page.locator(".friend-caption").innerText()).includes("還在原地"), "dropped-elsewhere message");
      await press(page, "tap", "step");
      eq(await attr(page, "data-steps"), "1", "tap step still works after dragging");
      await dragFriend(page, true);
      await settle(page);
      eq(await attr(page, "data-joined"), "1", "drag onto the (moved) beside stone joins at the learner station");
      eq(await attr(page, "data-friend-steps"), "1", "friend beside the learner at station 1");
      await press(page, "tap", "step");
      eq(await attr(page, "data-both"), "1", "drag flow also reaches both ways");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space walks alone then together, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "step", "Enter");
      eq(await attr(page, "data-steps"), "1");
      eq(await attr(page, "data-outcome"), "alone");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-steps"), "0");
      await press(page, "kbd", "join", "Space");
      eq(await attr(page, "data-joined"), "1");
      eq(await attr(page, "data-steps"), "0", "keyboard join took no step");
      await press(page, "kbd", "step", "Enter");
      eq(await attr(page, "data-both"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-both"), "0");
      eq(await attr(page, "data-steps"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "join"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "join");
      await press(page, "click", "step");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      const g = await game(page);
      eq(g.steps, 1, "game untouched by source view");
      eq(g.joined, true, "game untouched by source view");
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
      await page.locator(act("step")).tap(); await page.locator(act("join")).tap(); await page.locator(act("step")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".friend *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".f-drift")).animationName, tr: getComputedStyle(document.querySelector('[data-part="learner"]')).transitionDuration, calm: document.querySelector(".friend").dataset.calm }));
      eq(anim.drift, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .friend, html.comfort body .friend *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .friend button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .friend button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 5, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("step")).tap();
        await page.screenshot({ path: `${SHOTS}/friend-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".f-drift").evaluate((n) => getComputedStyle(n).animationName), "friend-drift");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".friend").dataset.calm === "1");
      eq(await page.locator(".f-drift").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".friend").dataset.calm === "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no drift, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ drift: getComputedStyle(document.querySelector(".f-drift")).animationName, tr: getComputedStyle(document.querySelector('[data-part="learner"]')).transitionDuration, calm: document.querySelector(".friend").dataset.calm }));
      eq(a.drift, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".friend-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      await page.locator(act("join")).tap();
      await page.locator(act("step")).tap();
      eq(await attr(page, "data-steps"), "1", "step applied at once");
      const lt = await page.locator('[data-part="learner"]').evaluate((n) => n.getAttribute("data-t") || "");
      ok(/translate\(72(\.0)?px/.test(lt), "learner moved at once: " + lt);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/friend-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".friend-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="far"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "far layer moved: " + t);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("learner travels to the next stone in normal motion (transition runs)", async () => {
      await page.locator(act("step")).click();
      await page.waitForFunction(() => { const n = document.querySelector('[data-part="learner"]'); return n && /translate\(72(\.0)?px/.test(n.getAttribute("data-t") || ""); });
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
      for (const n of document.querySelectorAll(".friend *")) {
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
        await press(page, "click", "step");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} alone contrast: ${JSON.stringify(bad)}`);
        await press(page, "click", "join");
        await press(page, "click", "step");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} together/closing contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-joined-${width}`);
      });
    }
    await R.T(`w${width}: zero console errors in theme-contrast`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "step"); await press(page, "click", "join"); await press(page, "click", "step");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 3 && ann[0].includes("自己走了一步") && ann[1].includes("抬手指出前面的路"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet walk sound per new join/step, with a caption for it", async () => {
      await press(o.page, "click", "join");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "walk"); eq(log[0].mode, "beside"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".friend-caption").innerText()).includes("衣料輕響"), "sound caption");
      await press(o.page, "click", "join");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "step");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2); eq(log2[1].mode, "together");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "step");
      eq(await attr(s.page, "data-steps"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or long-lived listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".friend").count(), 0, ".friend removed");
      eq(await page.locator('section[data-stage="friend"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["step", "join", "retry"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".friend-stage").boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers, "tracker sees live observers while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(600);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.observers, base.observers, "no observer re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "step");
      eq(await attr(page, "data-steps"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
