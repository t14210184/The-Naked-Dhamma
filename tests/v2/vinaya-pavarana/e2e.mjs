// Browser tests for the vinaya-pavarana scene, using a contract-only harness with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/vinaya-pavarana/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/vinaya-pavarana.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-pavarana";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-015-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/vinaya-pavarana/harness/index.html${q}`;
const PANELS = scene.witnessesShown;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "欠款", "成就"];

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

const root = (page) => page.locator(".pavarana");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => name.startsWith("open:") ? `.pavarana [data-act="open-panel"][data-panel="${name.slice(5)}"]` : `.pavarana [data-act="${name}"]`;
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
const settle = (page) => page.waitForTimeout(850);
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const gameOf = (page) => page.evaluate(() => window.__h.store.getState().game);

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".pavarana").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="vinaya-pavarana"] .pavarana').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("分格示意"), "model label visible");
      eq(await page.locator(".pavarana button").count() >= 9, true, "buttons");
      const stageStyle = await page.locator(".pavarana-stage").getAttribute("style");
      ok(stageStyle && stageStyle.includes("var(--note,#f1e6cc)"), "stage paper background uses the theme colour: " + stageStyle);
      await noOverflow(page, "start");
    });

    await R.T("paper-cut layers present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".pavarana-stage svg.pavarana-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");
      const artSvg = page.locator(".pavarana-stage svg.pavarana-art");
      eq(await artSvg.getAttribute("aria-hidden"), "true", "stage art svg aria-hidden (decorative; state is given as text)");
      eq(await artSvg.getAttribute("focusable"), "false", "stage art svg focusable=false");
      eq(await artSvg.getAttribute("role"), null, "stage art svg has no role=img wrapper around the interactive token");
      eq(await page.locator('[data-part="token"]').getAttribute("aria-hidden"), "true", "drag token aria-hidden (panel buttons are the operable alternative)");
      eq(await page.locator(`[data-part="slip-${PANELS[0]}"]`).getAttribute("aria-hidden"), "true", "panel slip aria-hidden");
      eq(await page.locator(`[data-part="shutter-${PANELS[0]}"]`).getAttribute("aria-hidden"), "true", "panel shutter aria-hidden");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".pavarana-stage svg.pavarana-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".pavarana-stage svg.pavarana-art [data-layer]")];
        const stageHtml = document.querySelector(".pavarana-stage").innerHTML;
        const stageBox = document.querySelector(".pavarana-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='panel-E50-PALI']", "[data-part='slip-E50-PALI']", "[data-part='shutter-E50-PALI']", "[data-part='token']"]
          .map((sel) => {
            const n = document.querySelector(`.pavarana-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".pavarana-stage .paper-piece").length,
          filters: document.querySelectorAll(".pavarana-stage filter").length,
          patterns: document.querySelectorAll(".pavarana-stage pattern").length,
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
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".pavarana [data-act], .pavarana .pavarana-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".pavarana [onclick],.pavarana [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 9, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: panels open one at a time, each with its own cited snippet; closing after all six`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, `open:${PANELS[0]}`);
      eq(await attr(page, "data-front"), PANELS[0]);
      eq(await attr(page, "data-outcome"), PANELS[0]);
      const shutterT = await page.locator(`[data-part="shutter-${PANELS[0]}"]`).getAttribute("data-t");
      ok(shutterT && shutterT.includes("-48px"), "shutter lifted: " + shutterT);
      ok((await page.locator(".pavarana-caption").innerText()).includes("這一格打開了"), "caption: panel opened");
      const block0 = page.locator(`[data-panel-block="${PANELS[0]}"]`);
      ok(await block0.isVisible(), "first panel block visible");
      const q0 = scene.quotes.find((q) => q.witness === PANELS[0]);
      const bt0 = await block0.locator("blockquote").evaluate((b) => ({ t: b.firstChild.textContent, cite: b.querySelector("cite").textContent }));
      eq(bt0.t, q0.snippet, "panel shows its own witness snippet verbatim");
      ok(bt0.cite.includes("（登錄摘要，非經文逐字）") && bt0.cite.includes("命題 C11-015-R9-01") && bt0.cite.includes(`證據 ${PANELS[0]}`) && bt0.cite.includes("欄位：support"), "cite carries claim/evidence/field: " + bt0.cite);
      ok(await page.locator(".pavarana-closing").isHidden(), "closing hidden after one panel");
      for (let i = 1; i < PANELS.length; i++) {
        await press(page, mode, `open:${PANELS[i]}`);
        eq(await attr(page, "data-front"), PANELS[i]);
        eq(await page.locator("[data-panel-block]:visible").count(), i + 1, `visible panel blocks after ${i + 1} opens`);
        if (i < PANELS.length - 1) ok(await page.locator(".pavarana-closing").isHidden(), "closing still hidden");
      }
      eq(await attr(page, "data-all"), "1");
      ok(await page.locator(".pavarana-closing").isVisible(), "closing visible after all six");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("closing has 你看到的 / 經文說的 / 傳本之間的差異 / 模型的限制; quotes, differences and limits are literal registry text", async () => {
      const c = await page.locator(".pavarana-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "傳本之間的差異", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".pavarana-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim.story : (scene.quotes.find((s) => s.witness === q.who) && evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field]);
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-differences]").innerText()).trim(), claim.differences, "differences verbatim from the registry in the interactive closing");
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of PANELS) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no points, badges, timers, rankings or reward wording outside registry apparatus", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry closes the front panel but keeps tried; same-panel open is a no-op with a message; source view never changes game", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".pavarana-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-panel-block]:visible").count(), 0, "panel blocks cleared");
      await press(page, "click", `open:${PANELS[1]}`);
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "");
      ok(await page.locator(`[data-panel-block="${PANELS[1]}"]`).isHidden(), "front panel block closed by retry");
      { const g = await gameOf(page); eq(g.tried[PANELS[1]], true, "tried kept after retry"); eq(g.opened[PANELS[1]], false); }
      await press(page, "click", `open:${PANELS[1]}`);
      eq(await attr(page, "data-front"), PANELS[1]);
      const before = (await history(page)).length;
      await press(page, "click", `open:${PANELS[1]}`);
      eq((await history(page)).length, before, "no history entry for a no-op open");
      ok((await page.locator(".pavarana-caption").innerText()).includes("已經打開了"), "no-op message");
      await page.locator("#source-stub").click();
      eq(await attr(page, "data-front"), PANELS[1], "game untouched by source view");
      eq((await history(page)).length, before, "no game history entry for a source view");
    });

    await R.T("retry idle state is data-idle, never aria-disabled, and stays operable", async () => {
      const retry = page.locator(act("retry"));
      eq(await retry.getAttribute("aria-disabled"), null, "retry carries no aria-disabled while a panel is in front");
      eq(await retry.getAttribute("data-idle"), "false", "retry data-idle=false with a panel in front");
      await press(page, "click", "reset");
      eq(await retry.getAttribute("data-idle"), "true", "retry data-idle=true with nothing in front");
      eq(await retry.getAttribute("aria-disabled"), null, "idle retry still carries no aria-disabled");
      await press(page, "click", "retry");
      ok((await page.locator(".pavarana-caption").innerText()).includes("不用收"), "idle retry still announces why nothing closed");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, one open, all open, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/pavarana-390-start.png`, fullPage: true });
        await press(page, "click", `open:${PANELS[0]}`); await settle(page);
        await page.locator(".pavarana-stage").screenshot({ path: `${SHOTS}/pavarana-390-one.png` });
        for (const id of PANELS.slice(1)) await press(page, "click", `open:${id}`);
        await settle(page);
        await page.locator(".pavarana-stage").screenshot({ path: `${SHOTS}/pavarana-390-all.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/pavarana-390-closing.png`, fullPage: true });
        for (const f of ["start", "closing"]) ok(fs.statSync(`${SHOTS}/pavarana-390-${f}.png`).size > 10000, f);
        for (const f of ["one", "all"]) ok(fs.statSync(`${SHOTS}/pavarana-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space opens every panel, retry works, focus ring is visible, again resets and refocuses", async () => {
      await press(page, "kbd", `open:${PANELS[0]}`, "Enter");
      eq(await attr(page, "data-front"), PANELS[0]);
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      await press(page, "kbd", `open:${PANELS[0]}`, "Space");
      eq(await attr(page, "data-front"), PANELS[0]);
      for (let i = 1; i < PANELS.length; i++) {
        await press(page, "kbd", `open:${PANELS[i]}`, i % 2 ? "Space" : "Enter");
        eq(await attr(page, "data-front"), PANELS[i]);
      }
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate((p) => document.activeElement.dataset.panel === p, PANELS[0]), "focus returns to the first panel button after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", `open:${PANELS[2]}`);
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), PANELS[2], "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging the paper token onto a visible panel opens it (drop target is the panel element itself)", async () => {
      const tdur = await page.locator('[data-part="token"]').evaluate((n) => getComputedStyle(n).transitionDuration);
      ok(tdur !== "0s", "token transition running in normal motion: " + tdur);
      await page.locator('[data-part="token"]').scrollIntoViewIfNeeded();
      const pts2 = await page.evaluate(() => {
        const tr = document.querySelector('[data-drag-token]').getBoundingClientRect();
        const sr = document.querySelector('[data-slot="E50-PALI"]').getBoundingClientRect();
        return { token: { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 }, slot: { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2 } };
      });
      await page.mouse.move(pts2.token.x, pts2.token.y);
      await page.mouse.down();
      await page.mouse.move(pts2.slot.x, pts2.slot.y, { steps: 12 });
      await page.mouse.up();
      eq(await attr(page, "data-front"), "E50-PALI", "drag onto the panel opened it");
      ok((await page.locator(".pavarana-caption").innerText()).includes("這一格打開了"), "caption after drag open");
    });
    await R.T("dropping the token away from any panel opens nothing and says so; dropping on an open panel is a no-op", async () => {
      const away = await page.evaluate(() => {
        const s = document.querySelector(".pavarana-stage").getBoundingClientRect();
        return { x: s.left + 14, y: s.bottom - 12 };
      });
      const t0 = await page.evaluate(() => { const r = document.querySelector('[data-drag-token]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await page.mouse.move(t0.x, t0.y);
      await page.mouse.down();
      await page.mouse.move(away.x, away.y, { steps: 12 });
      await page.mouse.up();
      eq(await attr(page, "data-front"), "E50-PALI", "front unchanged after a missed drop");
      ok((await page.locator(".pavarana-caption").innerText()).includes("還在桌上"), "missed-drop message");
      const before = (await history(page)).length;
      const slot = await page.evaluate(() => { const r = document.querySelector('[data-slot="E50-PALI"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      const t1 = await page.evaluate(() => { const r = document.querySelector('[data-drag-token]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await page.mouse.move(t1.x, t1.y);
      await page.mouse.down();
      await page.mouse.move(slot.x, slot.y, { steps: 12 });
      await page.mouse.up();
      eq((await history(page)).length, before, "no history entry for dropping on an open panel");
      { const cap = await page.locator(".pavarana-caption").innerText(); ok(cap.includes("已經打開了"), "already-open message after drag: " + cap); }
    });
    await R.T("zero console errors in drag group", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const id of PANELS) await page.locator(act(`open:${id}`)).tap();
      eq(await attr(page, "data-all"), "1");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".pavarana *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ far: getComputedStyle(document.querySelector('[data-layer="far"]')).animationName, shut: getComputedStyle(document.querySelector('[data-part="shutter-E50-PALI"]')).transitionDuration, tok: getComputedStyle(document.querySelector('[data-part="token"]')).transitionDuration, calm: document.querySelector(".pavarana").dataset.calm }));
      eq(anim.far, "none"); eq(anim.shut, "0s"); eq(anim.tok, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .pavarana, html.comfort body .pavarana *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .pavarana button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .pavarana button{min-height:0 !important;padding:0 !important}" });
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
      eq(await page.evaluate(() => typeof window.__h.comfort), "object", "harness comfort is an object {on}, not a boolean");
      eq(await page.evaluate(() => window.__h.comfort.on), false, "harness comfort.on is live and false at start");
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator('[data-layer="far"]').evaluate((n) => getComputedStyle(n).animationName), "pavarana-sway");
      await page.locator("#comfort-toggle").tap();
      eq(await page.evaluate(() => window.__h.comfort.on), true, "harness comfort.on follows the live comfort class");
      await page.waitForFunction(() => document.querySelector(".pavarana").dataset.calm === "1");
      eq(await page.locator('[data-layer="far"]').evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".pavarana").dataset.calm === "0");
      eq(await page.locator('[data-layer="far"]').evaluate((n) => getComputedStyle(n).animationName), "pavarana-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, instant shutter change", async () => {
      const a = await page.evaluate(() => ({ far: getComputedStyle(document.querySelector('[data-layer="far"]')).animationName, shut: getComputedStyle(document.querySelector('[data-part="shutter-E50-PALI"]')).transitionDuration, tok: getComputedStyle(document.querySelector('[data-part="token"]')).transitionDuration, calm: document.querySelector(".pavarana").dataset.calm }));
      eq(a.far, "none"); eq(a.shut, "0s"); eq(a.tok, "0s"); eq(a.calm, "1");
      await page.locator(act(`open:${PANELS[0]}`)).tap();
      const st = await page.locator(`[data-part="shutter-${PANELS[0]}"]`).evaluate((n) => ({ t: n.getAttribute("data-t"), style: n.style.transform, computed: getComputedStyle(n).transform }));
      ok(st.t && st.t.includes("-48px"), "shutter lifted at once: " + JSON.stringify(st));
      ok(st.computed !== "none", "lift applied without waiting for a transition");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/pavarana-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", `open:${PANELS[0]}`); await press(page, "click", `open:${PANELS[1]}`);
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("打開了") && ann[1].includes("打開了"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet open sound per new panel, with a caption for it", async () => {
      await press(o.page, "click", `open:${PANELS[0]}`);
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "open-panel"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".pavarana-caption").innerText()).includes("木板輕滑的聲音"), "sound caption");
      await press(o.page, "click", `open:${PANELS[0]}`);
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", `open:${PANELS[1]}`);
      eq(await attr(s.page, "data-front"), PANELS[1]);
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or long-lived listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".pavarana").count(), 0, ".pavarana removed");
      eq(await page.locator('section[data-stage="vinaya-pavarana"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await page.locator(act(`open:${PANELS[0]}`)).click();
      await page.locator(act("retry")).click();
      await page.locator(act(`open:${PANELS[1]}`)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers && during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(await page.locator("[data-drag-token]").count(), 0, "token nodes removed");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", `open:${PANELS[0]}`);
      eq(await attr(page, "data-front"), PANELS[0], "state survives in the store and the new view shows it");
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
      for (const n of document.querySelectorAll(".pavarana *")) {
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
        await press(page, "click", `open:${PANELS[0]}`);
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} one-open contrast: ${JSON.stringify(bad)}`);
        for (const id of PANELS.slice(1)) await press(page, "click", `open:${id}`);
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} all-open/closing contrast: ${JSON.stringify(bad)}`);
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