// Browser tests for the two-arrows scene, using a contract-only harness (tests/v2/two-arrows/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/two-arrows/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/two-arrows.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-023-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/two-arrows/harness/index.html${q}`;
const FORBIDDEN = ["分數", "積分", "點數", "星等", "徽章", "排名", "計時", "倒數", "功德", "金錢", "歸咎", "責怪", "忍痛", "治好", "療效"];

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

const root = (page) => page.locator(".two-arrows");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.two-arrows [data-act="${name}"]`;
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".two-arrows").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled adaptation tag and no overflow", async () => {
      eq(await page.locator('section[data-stage="two-arrows"] .two-arrows').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      eq(await page.locator(".two-arrows button").count() >= 7, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 art: layered backdrop + foreground props present, decorative layers aria-hidden, state parts inside the stage, no overflow", async () => {
      const d4 = await page.evaluate(() => {
        const stage = document.querySelector(".two-arrows-stage");
        const sr = stage.getBoundingClientRect();
        const bg = stage.querySelector(".two-arrows-bg");
        const fg = stage.querySelector(".two-arrows-art");
        const inside = (n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.left >= sr.left - 1 && r.right <= sr.right + 1 && r.top >= sr.top - 1 && r.bottom <= sr.bottom + 1; };
        const layers = (root) => [...root.querySelectorAll("[data-layer]")].map((n) => ({ layer: n.dataset.layer, hidden: n.getAttribute("aria-hidden") === "true" }));
        const pp = document.querySelector(".pp");
        return {
          bgCount: stage.querySelectorAll(".two-arrows-bg").length,
          bgHidden: bg ? bg.getAttribute("aria-hidden") : null,
          bgFocusable: bg ? bg.getAttribute("focusable") : null,
          bgInside: bg ? inside(bg) : false,
          fgRole: fg ? fg.getAttribute("role") : null,
          fgLabel: fg ? fg.getAttribute("aria-label") : null,
          bgLayers: bg ? layers(bg) : [],
          fgLayers: fg ? layers(fg) : [],
          paperPieces: stage.querySelectorAll(".paper-piece").length,
          filters: stage.querySelectorAll("filter").length,
          patterns: stage.querySelectorAll("pattern").length,
          bgTexts: bg ? bg.querySelectorAll("text").length : -1,
          cards: stage.querySelectorAll('[data-part="table-card"]').length,
          arrows: [...stage.querySelectorAll(".t-arrow")].map((n) => n.dataset.part),
          arrowLabels: [...stage.querySelectorAll(".t-arrow text")].map((n) => n.dataset.part),
          sway: !!stage.querySelector(".t-sway"),
          puppetInside: pp ? inside(pp) : false,
          propsHidden: fg ? (fg.querySelector('[data-layer="props"]') || {}).getAttribute?.("aria-hidden") : null,
          markup: stage.innerHTML.slice(0, 400000),
        };
      });
      eq(d4.bgCount, 1, "one backdrop svg");
      eq(d4.bgHidden, "true", "backdrop aria-hidden");
      eq(d4.bgFocusable, "false", "backdrop focusable false");
      ok(d4.bgInside, "backdrop fills the stage box");
      eq(d4.fgRole, "img", "foreground svg role img");
      ok(!!d4.fgLabel && d4.fgLabel.includes("現代改編"), "foreground label: " + d4.fgLabel);
      ok(d4.bgLayers.length >= 4 && d4.bgLayers.every((l) => l.hidden), "backdrop layers aria-hidden: " + JSON.stringify(d4.bgLayers));
      ok(d4.fgLayers.length >= 3 && d4.fgLayers.every((l) => l.hidden), "foreground layers aria-hidden: " + JSON.stringify(d4.fgLayers));
      ok(d4.paperPieces >= 12, "paper pieces: " + d4.paperPieces);
      ok(d4.filters >= 2 && d4.patterns >= 2, "filters/patterns: " + d4.filters + "/" + d4.patterns);
      eq(d4.bgTexts, 0, "no backdrop svg text");
      eq(d4.cards, 2, "two table cards");
      eq(d4.arrows.join(","), "arrow-first,arrow-second", "both arrow groups present");
      ok(d4.arrowLabels.includes("arrow-first-label") && d4.arrowLabels.includes("arrow-second-label"), "arrow labels: " + d4.arrowLabels.join(","));
      ok(d4.sway, "sway reeds wrapper present");
      ok(d4.puppetInside, "puppet inside stage (art hides no state)");
      eq(d4.propsHidden, "true", "props layer aria-hidden");
      ok(!/halo|lotus|throne|temple|buddha|blood|wound/i.test(d4.markup), "no halo/lotus/throne/temple/buddha/blood/wound motifs in stage markup");
      await noOverflow(page, "d4-art");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".two-arrows [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".two-arrows [onclick],.two-arrows [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 6, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: body card first, then the added-pain card: first arrow only, then sorted; closing after both tried`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "place-body-first");
      eq(await attr(page, "data-placed-body"), "first");
      eq(await attr(page, "data-first"), "1");
      eq(await attr(page, "data-second"), "0");
      const p = await puppet(page);
      eq(p.ex, "content"); eq(p.pose, "rest");
      eq(await page.locator('[data-row="body"]').count(), 1, "body readout row");
      eq(await page.locator('[data-row="mind"]').count(), 0, "no mind row yet");
      ok(await page.locator(".two-arrows-closing").isHidden(), "closing hidden after one card");
      await press(page, mode, "place-mind-second");
      eq(await attr(page, "data-placed-mind"), "second");
      eq(await attr(page, "data-second"), "1");
      eq(await attr(page, "data-sorted"), "1");
      eq(await attr(page, "data-outcome"), "sorted");
      const q = await puppet(page);
      eq(q.ex, "grimace");
      ok((await page.locator(".two-arrows-caption").innerText()).includes("分好了"), "caption: sorted as described");
      eq(await attr(page, "data-both-tried"), "1");
      ok(await page.locator(".two-arrows-closing").isVisible(), "closing visible after both cards tried");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout shows both layers with the registry-summary marker", async () => {
      const t = await page.locator("[data-readout]").innerText();
      ok(t.includes("分好的兩層"), t);
      ok(t.includes("身體苦受 → 第一箭"), t);
      ok(t.includes("隨之增加憂愁、怨歎、哭泣及困亂的心苦 → 第二箭"), t);
      ok(t.includes("登錄摘要，非經文逐字"), t);
      ok(t.includes("不是測量"), t);
    });

    await R.T("closing has 你看到的 / 經文說的 / 限制; quotes and limits are literal registry text, captioned with ids", async () => {
      const c = await page.locator(".two-arrows-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".two-arrows-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const fieldVal = evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field];
        ok(fieldVal && fieldVal.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）") && q.cite.includes(scene.claim) && q.cite.includes(q.who) && q.cite.includes("登錄欄位：support"), "quote caption carries ids/field/marker: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E00-ARROWS-SN366"]) && c.includes(extras.witnessLabels["E00-ARROWS-SA470"]), "witness titles");
    });

    await R.T("visible text has no points, badges, timers, blame or cure wording outside registry quotes", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry keeps what was tried; either order works; same-position place is a no-op with a message; swap exchanges cards", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-both-tried"), "0", "reset clears both-tried");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".two-arrows-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "place-mind-first");
      await press(page, "click", "retry");
      eq(await attr(page, "data-placed-mind"), "");
      eq(await page.locator('[data-row="mind"]').count(), 0, "rows follow current placement");
      await press(page, "click", "place-body-first");
      eq(await attr(page, "data-both-tried"), "1", "mind then body also reaches both-tried");
      ok(await page.locator(".two-arrows-closing").isVisible(), "closing stays once both cards have been tried");
      await press(page, "click", "place-mind-second");
      eq(await attr(page, "data-sorted"), "1");
      const before = (await history(page)).length;
      await press(page, "click", "place-mind-second");
      eq((await history(page)).length, before, "no history entry for a no-op place");
      ok((await page.locator(".two-arrows-caption").innerText()).includes("已經在第二箭了"), "no-op message");
      // swap: putting the body card into the second position exchanges the two cards
      await press(page, "click", "place-body-second");
      eq(await attr(page, "data-placed-body"), "second");
      eq(await attr(page, "data-placed-mind"), "first");
      eq(await attr(page, "data-sorted"), "0");
      eq(await attr(page, "data-outcome"), "mixed");
      ok((await page.locator(".two-arrows-caption").innerText()).includes("換一換位置比一比"), "unsorted caption");
      await press(page, "click", "place-mind-second");
      eq(await attr(page, "data-sorted"), "1", "swapping back restores the described sort");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, first arrow, sorted, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/two-arrows-390-start.png`, fullPage: true });
        await press(page, "click", "place-body-first"); await page.waitForTimeout(1100);
        await page.locator(".two-arrows-stage").screenshot({ path: `${SHOTS}/two-arrows-390-first.png` });
        await press(page, "click", "place-mind-second"); await page.waitForTimeout(1100);
        await page.locator(".two-arrows-stage").screenshot({ path: `${SHOTS}/two-arrows-390-sorted.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/two-arrows-390-closing.png`, fullPage: true });
        for (const f of ["start", "first", "sorted", "closing"]) ok(fs.statSync(`${SHOTS}/two-arrows-390-${f}.png`).size > 15000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space sorts both cards, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "place-body-first", "Enter");
      eq(await attr(page, "data-placed-body"), "first");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-placed-body"), "");
      await press(page, "kbd", "place-mind-second", "Space");
      eq(await attr(page, "data-placed-mind"), "second");
      await press(page, "kbd", "place-body-first", "Enter");
      eq(await attr(page, "data-both-tried"), "1");
      eq(await attr(page, "data-sorted"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-both-tried"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "place-body-first"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "place-body-first");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.placed.body), "first", "game untouched by source view");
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
      await page.locator(act("place-body-first")).tap(); await page.locator(act("place-mind-second")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".two-arrows *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".t-sway")).animationName, breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, tr: getComputedStyle(document.querySelector(".t-arrow")).transitionDuration, calm: document.querySelector(".two-arrows").dataset.calm, pr: document.querySelector(".pp").dataset.reduced }));
      eq(anim.sway, "none"); eq(anim.breath, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1"); eq(anim.pr, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .two-arrows, html.comfort body .two-arrows *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .two-arrows button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 6 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .two-arrows button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 6, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 7, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("place-body-first")).tap();
        await page.screenshot({ path: `${SHOTS}/two-arrows-390-comfort.png`, fullPage: true });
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
      await page.waitForFunction(() => document.querySelector(".two-arrows").dataset.calm === "1");
      eq((await puppet(page)).reduced, "1");
      eq(await page.locator(".pp-breath").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".two-arrows").dataset.calm === "0");
      eq((await puppet(page)).reduced, "0");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no breathing, no sway, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ breath: getComputedStyle(document.querySelector(".pp-breath")).animationName, sway: getComputedStyle(document.querySelector(".t-sway")).animationName, tr: getComputedStyle(document.querySelector(".t-arrow")).transitionDuration, calm: document.querySelector(".two-arrows").dataset.calm }));
      eq(a.breath, "none"); eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".two-arrows-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      await page.locator(act("place-body-first")).tap();
      eq(await attr(page, "data-first"), "1", "first arrow shown at once");
      eq(+(await page.locator(".t-arrow-first").evaluate((n) => getComputedStyle(n).opacity)) > 0.9, true, "arrow shown without waiting");
      eq(await page.locator(".pp").evaluate((n) => n.dataset.react), "", "no body animation");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/two-arrows-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".two-arrows-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("the first arrow fades in over its transition in normal motion and settles", async () => {
      await page.locator(act("place-body-first")).click();
      await page.waitForFunction(() => +getComputedStyle(document.querySelector(".t-arrow-first")).opacity > 0.9, null, { timeout: 4000 });
    });
    await ctx.close();
  }

  R.group("d4-parallax");
  {
    const { ctx, page, errs } = await open(1440, { touch: false });
    await R.T("D-4: pointer parallax moves backdrop and foreground layers (never the arrows, cards or puppet)", async () => {
      const box = await page.locator(".two-arrows-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      for (const sel of ['.two-arrows-bg [data-layer="sky-hills"]', '.two-arrows-bg [data-layer="earth-ground"]', '[data-layer="far"]', '[data-layer="mid"]']) {
        const t = await page.locator(sel).first().getAttribute("transform");
        ok(!!t && t.startsWith("translate(-"), sel + " moved: " + t);
      }
      eq(await page.locator(".t-arrow-first").getAttribute("transform"), null, "arrows are not parallax layers");
      eq(await page.locator('[data-part="table-card"]').first().getAttribute("transform"), null, "table cards are not parallax layers");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
    const r = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("D-4: reduced motion leaves every backdrop/foreground layer untransformed", async () => {
      const box = await r.page.locator(".two-arrows-stage").boundingBox();
      await r.page.mouse.move(box.x + 5, box.y + box.height / 2);
      await r.page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      for (const sel of ['.two-arrows-bg [data-layer="sky-hills"]', '.two-arrows-bg [data-layer="earth-ground"]', '[data-layer="mid"]']) {
        eq(await r.page.locator(sel).first().getAttribute("transform"), null, sel + " still");
      }
      eq(r.errs.length, 0, r.errs.join(" | "));
    });
    await r.ctx.close();
  }

  R.group("theme-contrast");
  for (const width of [320, 1440]) {
    const { ctx, page, errs } = await open(width, { touch: width < 1000 });
    await R.T(`w${width}: every HTML text pair >= 4.5:1 and every svg text pair >= 4.5:1 in light and dark themes (v2.css vars)`, async () => {
      const mode = width < 1000 ? "tap" : "click";
      await press(page, mode, "place-body-first");
      await press(page, mode, "place-mind-second");
      await page.waitForTimeout(1100); // arrows settled at full opacity
      await page.evaluate(() => new Promise((res, rej) => {
        const l = document.createElement("link");
        l.rel = "stylesheet"; l.href = "/runtime/ui/v2.css";
        l.onload = () => res(null); l.onerror = () => rej(new Error("v2.css load failed"));
        document.head.appendChild(l);
      }));
      const measure = () => page.evaluate(() => {
        const lum = (rgb) => {
          const m = /rgba?\(([^)]+)\)/.exec(rgb); if (!m) return null;
          const p = m[1].split(",").map((s) => parseFloat(s));
          const lin = p.slice(0, 3).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
          return { L: 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2], a: p[3] === undefined ? 1 : p[3] };
        };
        const ratio = (f, b) => (Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05);
        const bgOf = (n) => {
          for (let e = n; e && e !== document.documentElement; e = e.parentElement) {
            const c = lum(getComputedStyle(e).backgroundColor);
            if (c && c.a > 0) return c.L;
          }
          return lum(getComputedStyle(document.body).backgroundColor).L;
        };
        const bad = [];
        let checked = 0;
        for (const n of document.querySelectorAll(".two-arrows *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          if (![...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
          const cs = getComputedStyle(n);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          const r = n.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          const fg = lum(cs.color); if (!fg) continue;
          const cr = ratio(fg.L, bgOf(n));
          checked++;
          if (cr < 4.5) bad.push(`${n.tagName}.${String(n.className)} "${n.textContent.trim().slice(0, 12)}" ${cr.toFixed(2)}:1 fg=${cs.color}`);
        }
        const hexLum = (hex) => {
          const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
          return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
        };
        const svgBad = [];
        let svgChecked = 0;
        for (const t of document.querySelectorAll(".two-arrows-stage svg text")) {
          if (!t.textContent.trim()) continue;
          const g = t.closest("g");
          const backing = g ? [...g.querySelectorAll("rect")].find((x) => x.getAttribute("fill") === "#fffaf0") : null;
          if (!backing) { svgBad.push("no #fffaf0 backing for " + (t.getAttribute("data-part") || t.textContent)); continue; }
          const cr = ratio(hexLum(t.getAttribute("fill")), hexLum("#fffaf0"));
          svgChecked++;
          if (cr < 4.5) svgBad.push(`${t.textContent} ${cr.toFixed(2)}:1`);
        }
        return { bad, checked, svgBad, svgChecked };
      });
      await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
      await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === "rgb(250, 246, 238)");
      let m = await measure();
      eq(m.bad.length, 0, "light HTML pairs: " + m.bad.join(" ; "));
      ok(m.checked >= 10, "light HTML pairs checked: " + m.checked);
      eq(m.svgBad.length, 0, "light svg pairs: " + m.svgBad.join(" ; "));
      ok(m.svgChecked >= 2, "svg texts checked: " + m.svgChecked);
      await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
      await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === "rgb(27, 23, 19)");
      m = await measure();
      eq(m.bad.length, 0, "dark HTML pairs: " + m.bad.join(" ; "));
      ok(m.checked >= 10, "dark HTML pairs checked: " + m.checked);
      eq(m.svgBad.length, 0, "dark svg pairs: " + m.svgBad.join(" ; "));
      ok(m.svgChecked >= 2, "dark svg texts checked: " + m.svgChecked);
      await noOverflow(page, "theme-contrast dark " + width);
      await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "place-body-first"); await press(page, "click", "place-mind-second");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("身體苦受") && ann[1].includes("分好了"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new placement, with a caption for it", async () => {
      await press(o.page, "click", "place-body-first");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".two-arrows-caption").innerText()).includes("輕輕的一聲"), "sound caption");
      await press(o.page, "click", "place-body-first");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "place-mind-second");
      eq(await attr(s.page, "data-placed-mind"), "second");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".two-arrows").count(), 0, ".two-arrows removed");
      eq(await page.locator('section[data-stage="two-arrows"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["place-body-first", "retry", "place-mind-second"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".two-arrows-stage").boundingBox();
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
      await press(page, "click", "place-body-first");
      eq(await attr(page, "data-placed-body"), "first", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("no-js");
  {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(`${srv.origin}/s/two-arrows.html`);
    await R.T("with JS off the page still shows the frames, the full story and the sources", async () => {
      eq(await page.locator(".two-arrows").count(), 0, "no enhanced view without JS");
      const t = await page.locator("main").innerText();
      ok(t.includes("第一箭是身體苦受") || t.includes("身體苦受的紙卡放進第一箭"), "frames visible without JS");
      ok(t.includes("佛陀問比丘") && t.includes("多聞聖弟子"), "full story visible without JS");
      ok(t.includes("原典出處") && t.includes("E00-ARROWS-SN366") && t.includes("E00-ARROWS-SA470"), "sources visible without JS");
      ok(t.includes("（登錄摘要，非經文逐字）"), "registry-summary marker visible without JS");
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
