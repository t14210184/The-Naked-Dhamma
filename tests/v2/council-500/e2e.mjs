// Browser tests for the council-500 scene, using a contract-only harness (tests/v2/council-500/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/council-500/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/council-500.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-council-500";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C10-003-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/council-500/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "星星", "徽章", "成就", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "欠款", "債"];
const LAY_ACTS = ["lay-first", "lay-second", "lay-third"];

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

const root = (page) => page.locator(".council");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.council [data-act="${name}"]`;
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
  // Wait until the card is sitting still (it may still be travelling back after a retry),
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".council").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="council-500"] .council').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      ok((await visibleText(page)).includes("拖"), "drag hint visible (tap alternative is named)");
      eq(await page.locator(".council button").count() >= 6, true, "buttons");
      eq(await page.locator(".council [aria-disabled]").count(), 0, "no aria-disabled on operable controls");
      eq(await page.locator(act("retry")).getAttribute("data-idle"), "true", "bRetry marks idle via data-idle");
      eq(await page.locator(act("turn-limit")).getAttribute("data-idle"), "false", "bTurn data-idle=false before turn");
      const idleStyles = await page.evaluate(() => {
        const parse = (c) => c.match(/[\d.]+/g).map(Number);
        const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const bgOf = (n) => { let e = n; while (e) { const bc = getComputedStyle(e).backgroundColor; if (bc && bc !== "rgba(0, 0, 0, 0)" && bc !== "transparent") return bc; e = e.parentElement; } return "rgb(255, 255, 255)"; };
        return ["retry", "turn-limit"].map((a) => {
          const b = document.querySelector(`.council [data-act="${a}"]`);
          const cs = getComputedStyle(b);
          const L1 = lum(parse(cs.color)), L2 = lum(parse(bgOf(b)));
          const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          return { act: a, opacity: cs.opacity, ratio };
        });
      });
      for (const s of idleStyles) {
        eq(s.opacity, "1", `${s.act} keeps full opacity`);
        ok(s.ratio >= 4.5, `${s.act} contrast >= 4.5:1 (got ${s.ratio.toFixed(2)})`);
      }
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".council-stage svg.council-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".council-stage svg.council-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".council-stage svg.council-art [data-layer]")];
        const stageHtml = document.querySelector(".council-stage").innerHTML;
        const stageBox = document.querySelector(".council-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='table']", "[data-part='limit-card']", "[data-part='tray']", "[data-part='clay-jar']", "[data-part='straw-mat']", "[data-token='0']", ".pp"]
          .map((sel) => {
            const n = document.querySelector(`.council-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".council-stage .paper-piece").length,
          filters: document.querySelectorAll(".council-stage filter").length,
          patterns: document.querySelectorAll(".council-stage pattern").length,
          banned: /(halo|lotus|throne|temple|gold|buddha)/i.test(stageHtml),
          svgText: document.querySelectorAll(".council-stage svg text").length,
          bookParts: document.querySelectorAll(".council-stage [data-part='book'], .council-stage [data-part='manuscript']").length,
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 2, "expected >= 2 stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      eq(layerCheck.svgText, 0, "no SVG text/writing glyphs in the art (oral recitation only)");
      eq(layerCheck.bookParts, 0, "no book or manuscript parts in the art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".council [data-act], .council .council-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".council [onclick],.council [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 6, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: lay three cards in order, then turn the limitation card: closing only after the turn`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "lay-first");
      eq(await attr(page, "data-laid-first"), "1");
      eq(await attr(page, "data-outcome"), "laid");
      const p = await puppet(page);
      eq(p.ex, "curious"); eq(p.pose, "rest");
      ok((await page.locator(".council-caption").innerText()).includes("放上桌了"), "caption mentions the card was laid");
      eq(await page.locator('[data-row="first"]').count(), 1, "first readout row");
      eq(await page.locator('[data-row="second"]').count(), 0, "no second row yet");
      ok(await page.locator(".council-closing").isHidden(), "closing hidden after one card");
      await press(page, mode, "lay-second");
      await press(page, mode, "lay-third");
      eq(await attr(page, "data-all"), "1");
      eq(await attr(page, "data-complete"), "0", "not complete before the limitation card turns");
      ok((await page.locator(".council-caption").innerText()).includes("現在可以翻開限制卡"), "caption: limitation card can turn now");
      ok(await page.locator(".council-closing").isHidden(), "closing still hidden before the turn");
      await press(page, mode, "turn-limit");
      eq(await attr(page, "data-limit"), "1");
      eq(await page.locator(".council [aria-disabled]").count(), 0, "no aria-disabled after turn-limit");
      eq(await page.locator(act("turn-limit")).getAttribute("data-idle"), "true", "bTurn uses data-idle when turned");
      eq(await page.locator(act("retry")).getAttribute("data-idle"), "false", "bRetry active when cards are laid");
      eq(await page.locator(act("turn-limit")).evaluate((n) => getComputedStyle(n).opacity), "1", "turned bTurn keeps full opacity");
      eq(await attr(page, "data-complete"), "1");
      eq(await attr(page, "data-outcome"), "turned");
      eq(await page.locator('[data-row="limit"]').count(), 1, "limitation readout row");
      ok(await page.locator(".council-closing").isVisible(), "closing visible after the turn");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout and closing carry literal registry text with claim/evidence id and field captions", async () => {
      const readout = await page.locator("[data-readout]").innerText();
      for (const q of scene.quotes) {
        ok(readout.includes(q.snippet), "readout shows the snippet for " + q.witness);
        ok(readout.includes(`證據 ${q.witness}`) && readout.includes(`登錄欄位：${q.field}`), "readout cites id and field for " + q.witness);
        ok(readout.includes("（登錄摘要，非經文逐字）"), "readout marks registry summaries");
        ok(evidence(q.witness)[q.field].includes(q.snippet), "snippet is literal registry text: " + q.witness);
      }
      ok(readout.includes(extras.limitCard.snippet), "readout shows the limitation snippet");
      ok(readout.includes("命題 C10-003-R9-01") && readout.includes("登錄欄位：statement"), "limitation row cites claim id and field");
      ok(claim.statement.includes(extras.limitCard.snippet), "limitation snippet is literal in claim.statement");
      const c = await page.locator(".council-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".council-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length + 1, "witness quotes plus the limitation quote, no story copy");
      for (const q of quotes) {
        const field = q.who === "claim" ? claim.statement : evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]) || c.includes(id), "witness title or id: " + id);
    });

    await R.T("visible text has no points, money or rewards wording outside registry quotes", async () => {
      let t = await visibleText(page);
      t = t.split(claim.limitations).join("");
      t = t.split(extras.limitCard.snippet).join("");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
      ok(!t.includes("異議消失"), "dissent-vanished wording only inside the registry limitation quote");
      ok(!t.includes("定稿"), "finalised wording only inside registry apparatus");
    });

    await R.T("turning early is a no-op with a message; re-laying is a no-op; retry lifts cards; reset keeps history", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-complete"), "0", "reset clears completion");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".council-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      const before = (await history(page)).length;
      await press(page, "click", "turn-limit");
      eq((await history(page)).length, before, "no history entry for an early turn");
      ok((await page.locator(".council-caption").innerText()).includes("先把三張卡都放上桌"), "early-turn message");
      // lay in reverse order: order does not matter
      await press(page, "click", "lay-third");
      await press(page, "click", "lay-first");
      eq(await attr(page, "data-all"), "0");
      await press(page, "click", "lay-second");
      eq(await attr(page, "data-all"), "1", "any order lays all three cards");
      const before2 = (await history(page)).length;
      await press(page, "click", "lay-second");
      eq((await history(page)).length, before2, "no history entry for a re-lay");
      ok((await page.locator(".council-caption").innerText()).includes("已經在桌上了"), "re-lay message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-all"), "0", "retry lifts the cards");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared by retry");
      await press(page, "click", "lay-first");
      eq(await attr(page, "data-laid-first"), "1", "laying again after retry works");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, laid, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/council-390-start.png`, fullPage: true });
        await press(page, "click", "lay-first"); await settle(page);
        await page.locator(".council-stage").screenshot({ path: `${SHOTS}/council-390-laid.png` });
        await press(page, "click", "lay-second"); await press(page, "click", "lay-third"); await press(page, "click", "turn-limit");
        await page.waitForTimeout(1200);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/council-390-closing.png`, fullPage: true });
        for (const f of ["start", "laid", "closing"]) ok(fs.statSync(`${SHOTS}/council-390-${f}.png`).size > 15000, f);
      });
    }

    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a card onto the visible table lays it; dropping elsewhere changes nothing; buttons finish the flow", async () => {
      await dragTo(page, '[data-token="0"]', '[data-part="table"]');
      eq(await attr(page, "data-laid-first"), "1", "drag to the table laid the first card");
      eq(await attr(page, "data-outcome"), "laid");
      await dragTo(page, '[data-token="1"]', '[data-part="table"]');
      eq(await attr(page, "data-laid-second"), "1", "drag to the table laid the second card");
      const before = (await history(page)).length;
      const box = await page.locator(".council-stage").boundingBox();
      await dragTo(page, '[data-token="2"]', `@[${box.x + 14},${box.y + 14}]`);
      eq((await history(page)).length, before, "drop on empty sky: no history entry");
      eq(await attr(page, "data-laid-third"), "0", "third card still off the table");
      ok((await page.locator(".council-caption").innerText()).includes("還沒有放到桌上"), "missed-drop message");
      await press(page, "click", "lay-third");
      eq(await attr(page, "data-all"), "1", "button alternative lays the third card");
      await press(page, "click", "turn-limit");
      eq(await attr(page, "data-complete"), "1", "full flow completes after drags plus buttons");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space lays cards, turns the limitation, retries and resets; focus ring is visible", async () => {
      await press(page, "kbd", "lay-first", "Enter");
      eq(await attr(page, "data-laid-first"), "1");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "turn-limit", "Space");
      eq(await attr(page, "data-limit"), "0", "early turn from the keyboard is a no-op");
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-laid-first"), "0", "retry from the keyboard lifts the card");
      await press(page, "kbd", "lay-third", "Space");
      await press(page, "kbd", "lay-second", "Enter");
      await press(page, "kbd", "lay-first", "Space");
      eq(await attr(page, "data-all"), "1");
      await press(page, "kbd", "turn-limit", "Enter");
      eq(await attr(page, "data-complete"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-complete"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "lay-first"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "lay-first");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.laid["E56-KD21"]), true, "game untouched by source view");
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
      await page.locator(act("lay-first")).tap(); await page.locator(act("lay-second")).tap();
      await page.locator(act("lay-third")).tap(); await page.locator(act("turn-limit")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".council *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".c-sway")).animationName, breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, tr: getComputedStyle(document.querySelector('[data-token="0"]')).transitionDuration, calm: document.querySelector(".council").dataset.calm, pr: document.querySelector(".pp").dataset.reduced }));
      eq(anim.sway, "none"); eq(anim.breath, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1"); eq(anim.pr, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .council, html.comfort body .council *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .council button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .council button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("lay-first")).tap();
        await page.screenshot({ path: `${SHOTS}/council-390-comfort.png`, fullPage: true });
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
      await page.waitForFunction(() => document.querySelector(".council").dataset.calm === "1");
      eq((await puppet(page)).reduced, "1");
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".council").dataset.calm === "0");
      eq((await puppet(page)).reduced, "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no breathing, no sway, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, sway: getComputedStyle(document.querySelector(".c-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-token="0"]')).transitionDuration, calm: document.querySelector(".council").dataset.calm }));
      eq(a.breath, "none"); eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".council-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      await page.locator(act("lay-first")).tap();
      eq(await attr(page, "data-laid-first"), "1", "card laid at once");
      eq(await page.locator(".pp").evaluate((n) => n.dataset.react), "", "no body animation");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/council-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".council-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("cards travel to the table in normal motion (transition runs) and settle", async () => {
      await page.locator(act("lay-first")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-token="0"]'); return g && /translate\(/.test(g.getAttribute("data-t") || ""); });
      await settle(page);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "lay-first"); await press(page, "click", "lay-second");
      await press(page, "click", "lay-third"); await press(page, "click", "turn-limit");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("放上桌了") && ann[ann.length - 1].includes("限制卡翻開了"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet card sound per new lay or turn, with a caption for it", async () => {
      await press(o.page, "click", "lay-first");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "lay"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".council-caption").innerText()).includes("輕放"), "sound caption");
      await press(o.page, "click", "lay-first");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "lay-second");
      eq(await attr(s.page, "data-laid-second"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".council").count(), 0, ".council removed");
      eq(await page.locator('section[data-stage="council-500"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["lay-first", "retry", "lay-second"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".council-stage").boundingBox();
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
      await press(page, "click", "lay-first");
      eq(await attr(page, "data-laid-first"), "1", "state survives in the store and the new view shows it");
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
      for (const n of document.querySelectorAll(".council *")) {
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
      // SVG carries no text at all (oral recitation only), so every rendered text fill
      // is the HTML text measured above; assert that invariant here too.
      const svgText = document.querySelectorAll(".council-stage svg text").length;
      return { bad, svgText };
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let checked = await checkContrast();
        eq(checked.bad.length, 0, `${theme} start contrast: ${JSON.stringify(checked.bad)}`);
        eq(checked.svgText, 0, "no SVG text fills to measure");
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "lay-first");
        checked = await checkContrast();
        eq(checked.bad.length, 0, `${theme} laid contrast: ${JSON.stringify(checked.bad)}`);
        await press(page, "click", "lay-second");
        await press(page, "click", "lay-third");
        await press(page, "click", "turn-limit");
        checked = await checkContrast();
        eq(checked.bad.length, 0, `${theme} closing contrast: ${JSON.stringify(checked.bad)}`);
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
