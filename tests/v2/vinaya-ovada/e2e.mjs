// Browser tests for the vinaya-ovada scene, using a contract-only harness (tests/v2/vinaya-ovada/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/vinaya-ovada/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/vinaya-ovada.scene.mjs";
import { CARDS } from "../../../runtime/stages/vinaya-ovada.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-vinaya-ovada";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-016-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/vinaya-ovada/harness/index.html${q}`;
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

const root = (page) => page.locator(".vinaya-ovada");
const attr = (page, a) => root(page).getAttribute(a);
const selCard = (card) => `.vinaya-ovada [data-act="separate"][data-card="${card}"]`;
const selSlot = (slot) => `.vinaya-ovada [data-act="slot"][data-slot="${slot}"]`;
const selAct = (name) => `.vinaya-ovada [data-act="${name}"]`;
async function tabTo(page, sel, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate((s) => !!document.activeElement && document.activeElement.matches(s), sel)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached " + sel);
}
async function pressSel(page, mode, sel, key = "Enter") {
  if (mode === "kbd") { await tabTo(page, sel); await page.keyboard.press(key); }
  else if (mode === "tap") await page.locator(sel).tap();
  else await page.locator(sel).click();
}
const pressCard = (page, mode, card, key) => pressSel(page, mode, selCard(card), key);
const pressSlot = (page, mode, slot, key) => pressSel(page, mode, selSlot(slot), key);
const press = (page, mode, name, key) => pressSel(page, mode, selAct(name), key);
const unitOnStrip = (page, card) => page.locator(`[data-cardunit="${card}"]`).getAttribute("data-onboard");
const cardRows = (page, card) => page.locator(`.vinaya-ovada [data-cardquote="${card}"]`).evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite") ? b.querySelector("cite").textContent : "" })));
async function dragCardTo(page, card, slot) {
  const cardLoc = page.locator(selCard(card));
  const slotLoc = page.locator(selSlot(slot));
  const before = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}:${h.into || ""}`));
  await cardLoc.scrollIntoViewIfNeeded();
  await slotLoc.scrollIntoViewIfNeeded();
  // Both centres must be inside the viewport and hit-testable at once, otherwise a real drag has nowhere to go.
  const pts = await page.evaluate(
    ([cardSel, slotSel]) => {
      const centre = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const at = document.elementFromPoint(cx, cy);
        const bar = document.getElementById("source-bar");
        const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
        return { x: cx, y: cy, left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: window.innerWidth, h: window.innerHeight, barTop, hit: at === el || el.contains(at), hitName: at ? (at.dataset.act || at.className || at.tagName) : "none" };
      };
      return { card: centre(cardSel), slot: centre(slotSel) };
    },
    [selCard(card), selSlot(slot)],
  );
  for (const [name, p] of [["card", pts.card], ["slot", pts.slot]]) {
    ok(p, `dragCardTo(${card}->${slot}): ${name} not found`);
    ok(
      p.x >= 0 && p.y >= 0 && p.x <= p.w && p.y <= p.h,
      `dragCardTo(${card}->${slot}): ${name} centre (${p.x.toFixed(1)},${p.y.toFixed(1)}) is outside the viewport (${p.w}x${p.h}); ` +
        `card rect ${JSON.stringify(pts.card)} slot rect ${JSON.stringify(pts.slot)}`,
    );
    ok(p.y < p.barTop, `dragCardTo(${card}->${slot}): ${name} centre y=${p.y.toFixed(1)} is at/under the fixed source bar top (${p.barTop.toFixed(1)}); a real drag could not land there`);
    ok(p.hit, `dragCardTo(${card}->${slot}): ${name} centre is covered by "${p.hitName}", not the ${name} itself; a real mouse-down there would miss`);
  }
  const c = await cardLoc.boundingBox();
  const t = await slotLoc.boundingBox();
  ok(c && t, `dragCardTo(${card}->${slot}): boundingBox missing`);
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 });
  eq(await attr(page, "data-dragging"), "1", `dragCardTo(${card}->${slot}): drag did not lift the card (data-dragging)`);
  eq(await attr(page, "data-drag-over"), slot, `dragCardTo(${card}->${slot}): the slot button itself is not the highlighted drop target`);
  ok(await slotLoc.evaluate((n) => n.classList.contains("is-over")), `dragCardTo(${card}->${slot}): slot button missing is-over highlight`);
  ok(await page.evaluate(([x, y, s]) => { const b = document.querySelector(s); const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, [t.x + t.width / 2, t.y + t.height / 2, selSlot(slot)]), `dragCardTo(${card}->${slot}): drop point is inside the slot bounding box`);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__h.store.getState().history.map((h) => `${h.type}:${h.card || ""}:${h.into || ""}`));
  return { before, after };
}
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const contrastRatios = (page, sels) => page.evaluate((list) => {
  const parse = (s) => s.match(/[\d.]+/g).map(Number).slice(0, 3);
  const lum = (rgb) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };
  const bgOf = (n) => { let e = n; while (e) { const bc = getComputedStyle(e).backgroundColor; if (bc && bc !== "rgba(0, 0, 0, 0)" && bc !== "transparent") return bc; e = e.parentElement; } return "rgb(255, 255, 255)"; };
  return list.map((sel) => {
    const n = document.querySelector(sel);
    if (!n) return { sel, ratio: 0 };
    const fg = parse(getComputedStyle(n).color), bg = parse(bgOf(n));
    const a = lum(fg), b = lum(bg);
    return { sel, ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 };
  });
}, sels);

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".vinaya-ovada").innerText);
async function placeBoth(page, mode) {
  await pressCard(page, mode, "request");
  await pressCard(page, mode, "acceptance");
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled panel on a themed paper background and no overflow", async () => {
      eq(await page.locator('section[data-stage="vinaya-ovada"] .vinaya-ovada').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("雙格示意"), "model label visible");
      eq(await page.locator(".vinaya-ovada button").count() >= 7, true, "buttons");
      const panelStyle = await page.locator(".vinaya-ovada-panel").getAttribute("style");
      ok(panelStyle && panelStyle.includes("var(--note,#f1e6cc)"), "panel paper background passes the theme colour: " + panelStyle);
      for (const card of scene.cards) {
        const rows = await cardRows(page, card.id);
        eq(rows.length, card.witnesses.length, `${card.id} card rows in the panel readout`);
        for (const r of rows) {
          ok(r.cite.includes("（登錄摘要，非經文逐字）"), `${card.id} summary mark: ` + r.cite);
          ok(r.cite.includes("C11-016-R9-01") && r.cite.includes(r.who) && r.cite.includes(r.field), `${card.id} source id and field: ` + r.cite);
        }
      }
      const svgInfo = await page.evaluate(() => ({
        svgs: document.querySelectorAll(".vinaya-ovada svg").length,
        texts: [...document.querySelectorAll(".vinaya-ovada svg")].some((s) => s.querySelector("text")),
        banned: /(halo|lotus|throne|temple|buddha)/i.test(document.querySelector(".vinaya-ovada-panel").innerHTML),
      }));
      ok(svgInfo.svgs >= 1, "paper-cut strip art drawn: " + svgInfo.svgs);
      eq(svgInfo.texts, false, "strip art carries no text");
      eq(svgInfo.banned, false, "no forbidden motifs in panel art");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the panel)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".vinaya-ovada [data-act]")].filter((n) => n.tagName !== "BUTTON").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".vinaya-ovada [onclick],.vinaya-ovada [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 6, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: request separates, cross drag is rejected, acceptance drags to its own slot`, async () => {
      const mode = touch ? "tap" : "click";
      await pressCard(page, mode, "request");
      eq(await attr(page, "data-front"), "request");
      eq(await attr(page, "data-placed-request"), "1");
      eq(await attr(page, "data-placed-acceptance"), "0");
      eq(await unitOnStrip(page, "request"), "1");
      eq(await page.locator(selCard("request")).getAttribute("aria-pressed"), "true");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("請求卡分到請求格了"), "caption: request separated");
      eq((await cardRows(page, "request")).length, 6, "six witness rows on the request card");
      ok(await page.locator('[data-cardblock="request"]').isVisible(), "request block visible");
      ok(await page.locator('[data-cardblock="acceptance"]').isHidden(), "acceptance block still hidden");
      ok(await page.locator(".vinaya-ovada-closing").isHidden(), "closing hidden after one card");
      const histBeforeSlot = (await history(page)).length;
      await pressSlot(page, mode, "acceptance");
      eq((await history(page)).length, histBeforeSlot, "pressing a slot alone dispatches nothing");
      eq(await attr(page, "data-front"), "request", "slot press leaves the strip unchanged");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("拖到這裡放開"), "slot hint caption");
      const cross = await dragCardTo(page, "request", "acceptance");
      eq(cross.after.length, cross.before.length, "cross drag adds no history entry (request never merges onto the acceptance slot)");
      eq(await unitOnStrip(page, "acceptance"), "", "acceptance slot still empty after the cross drag");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("請求卡不能放到接受格"), "cross-drag caption");
      const good = await dragCardTo(page, "acceptance", "acceptance");
      ok(good.after.length > good.before.length, "correct drag changes state");
      eq(await attr(page, "data-front"), "acceptance");
      eq(await attr(page, "data-both"), "1");
      eq(await unitOnStrip(page, "acceptance"), "1");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("兩格都分好了"), "both caption");
      ok(await page.locator(".vinaya-ovada-closing").isVisible(), "closing visible after both cards");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("card rows are per witness, literal, captioned, and request/acceptance wording is never merged", async () => {
      const req = await cardRows(page, "request");
      eq(req.length, 6, "six request rows");
      eq(new Set(req.map((r) => r.who)).size, 6, "each request row bound to a distinct witness");
      const requestSpec = scene.cards.find((c) => c.id === "request");
      for (const r of req) {
        ok(r.cite.includes("（登錄摘要，非經文逐字）"), "summary mark: " + r.cite);
        ok(r.cite.includes("C11-016-R9-01"), "claim id: " + r.cite);
        const spec = requestSpec.witnesses.find((w) => w.witness === r.who);
        ok(spec, "unknown request witness row " + r.who);
        eq(r.t, spec.snippet, "row text is exactly that witness snippet");
        ok(evidence(r.who).support.includes(r.t), "literal in support: " + r.t);
        ok(r.cite.includes(r.who) && r.cite.includes("support"), "evidence id and field: " + r.cite);
        ok(r.cite.includes(extras.witnessLabels[r.who]), "witness title: " + r.cite);
        ok(/詢問|求|乞|請/.test(r.t) && !r.t.includes("受"), "request row carries only seeking wording: " + r.t);
      }
      const acc = await cardRows(page, "acceptance");
      eq(acc.length, 2, "two acceptance rows (only transmissions whose wording carries 受)");
      eq(acc.map((r) => r.who).join(","), "E51-DHARM,E51-SARVA", "acceptance rows in registry order");
      for (const r of acc) {
        ok(evidence(r.who).support.includes(r.t), "acceptance literal in support: " + r.t);
        ok(r.t.includes("受") && !r.t.includes("求"), "acceptance row carries only 受 wording: " + r.t);
        ok(r.cite.includes("（登錄摘要，非經文逐字）") && r.cite.includes(r.who) && r.cite.includes("support"), "acceptance cite: " + r.cite);
      }
      ok(!acc.some((r) => r.t.includes("第151事")), "the request rule never appears on the acceptance card");
      ok(!req.some((r) => r.t.includes("第152事")), "the acceptance rule never appears on the request card");
      const ratios = await contrastRatios(page, [".vinaya-ovada-tag", ".vinaya-ovada-invite", ".vinaya-ovada-caption", ".vinaya-ovada-paneltitle", '[data-cardblock="request"] blockquote', '[data-cardblock="request"] blockquote cite', ".vinaya-ovada-cardlabel", ".vinaya-ovada-slotlabel", '.vinaya-ovada-slot[aria-pressed="true"]', '.vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note']);
      for (const c of ratios) ok(c.ratio >= 4.5, `light-theme contrast ${c.sel}: ${c.ratio}`);
    });

    await R.T("readout lists both slots and their headings", async () => {
      const t = await page.locator("[data-readout]").innerText();
      ok(t.includes("請求格的字句") && t.includes("接受格的字句"), "both slot headings in readout");
      ok(t.includes("第151事制半月不求教誡為波夜提") && t.includes("第152事另制無病不往受教誡為波夜提"), "both numbered rules in readout, kept apart");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes, differences and limits are literal registry text", async () => {
      const c = await page.locator(".vinaya-ovada-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".vinaya-ovada-closing blockquote[data-quote]").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, field: b.dataset.field, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      const all = [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
      eq(quotes.length, all.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = all.find((s) => (s.witness || "claim") === q.who && s.field === q.field && s.snippet === q.t);
        ok(spec, "unknown quote: " + q.t);
        const field = q.who === "claim" ? claim[q.field] : evidence(q.who)[q.field];
        ok(field && field.includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "summary mark in cite: " + q.cite);
        ok(q.cite.includes("C11-016-R9-01"), "claim id in cite: " + q.cite);
        ok(q.who === "claim" || q.cite.includes(q.who), "evidence id in cite: " + q.cite);
        ok(q.cite.includes(q.field), "field in cite: " + q.cite);
      }
      const diff = await page.locator('[data-apparatus="differences"]').evaluate((n) => n.firstChild.textContent);
      eq(diff.trim(), claim.differences, "differences shown verbatim");
      ok(diff.includes("四分及十誦另分求與受的戒條"), "differences keep the request/acceptance separation");
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no points, money or reward wording outside the verbatim apparatus", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "").replace(claim.differences, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("same-card re-select and empty retry are no-ops with messages; reset keeps history", async () => {
      const before = (await history(page)).length;
      await pressCard(page, "click", "acceptance");
      eq((await history(page)).length, before, "no history entry for an already-front card");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("接受卡已經在接受格了"), "no-op message");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "", "retry took the front card back");
      eq(await attr(page, "data-both"), "1", "placed cards stay placed after retry");
      eq(await unitOnStrip(page, "acceptance"), "1", "acceptance still on its slot after retry");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("這一格先收起來了"), "retry caption");
      const before2 = (await history(page)).length;
      await press(page, "click", "retry");
      eq((await history(page)).length, before2, "no history entry for a retry with nothing in front");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("現在沒有分起來的這一格"), "retry no-op message");
      await page.locator(selAct("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-placed-request"), "0", "reset clears placed slots");
      eq(await attr(page, "data-both"), "0");
      const h = await history(page);
      eq(h[h.length - 1], "RESET", "last history entry after reset is RESET");
      ok(h.length > 1, "reset keeps earlier history");
      ok(await page.locator(".vinaya-ovada-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator('[data-cardblock="request"]').isHidden(), true, "readout blocks hidden after reset");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("全部重來"), "reset caption");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/vinaya-ovada-390-start.png`, fullPage: true });
        await pressCard(page, "click", "request");
        await page.locator(".vinaya-ovada-panel").screenshot({ path: `${SHOTS}/vinaya-ovada-390-placed.png` });
        await pressCard(page, "click", "acceptance");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/vinaya-ovada-390-closing.png`, fullPage: true });
        ok(fs.statSync(`${SHOTS}/vinaya-ovada-390-start.png`).size > 8000, "start shot");
        ok(fs.statSync(`${SHOTS}/vinaya-ovada-390-placed.png`).size > 3000, "placed shot");
        ok(fs.statSync(`${SHOTS}/vinaya-ovada-390-closing.png`).size > 8000, "closing shot");
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space separates both cards, slot hint, retry and reset work; focus ring is visible", async () => {
      await pressCard(page, "kbd", "request", "Enter");
      eq(await attr(page, "data-front"), "request");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await pressSlot(page, "kbd", "acceptance", "Space");
      eq(await attr(page, "data-front"), "request", "slot press by keyboard leaves the strip unchanged");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("拖到這裡放開"), "slot hint by keyboard");
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      await pressCard(page, "kbd", "acceptance", "Space");
      eq(await attr(page, "data-both"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-both"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "separate" && document.activeElement.dataset.card === "request"), "focus returns to the first card after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await pressCard(page, "click", "request");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await unitOnStrip(page, "request"), "1", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("dark-theme");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dark theme variables with the themed paper panel: text contrast stays at least 4.5:1", async () => {
      await page.addStyleTag({ content: ":root{--bg:#1b1713;--ink:#efe6d8;--muted:#cdbfa9;--surface:#26201a;--line:#6b5b47;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--note:#33291d}" });
      await placeBoth(page, "click");
      const ratios = await contrastRatios(page, [".vinaya-ovada-tag", ".vinaya-ovada-invite", ".vinaya-ovada-caption", ".vinaya-ovada-paneltitle", '[data-cardblock="request"] blockquote', '[data-cardblock="request"] blockquote cite', ".vinaya-ovada-cardlabel", ".vinaya-ovada-slotlabel", '.vinaya-ovada-slot[aria-pressed="true"]', '.vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note']);
      for (const c of ratios) ok(c.ratio >= 4.5, `dark-theme contrast ${c.sel}: ${c.ratio}`);
      await noOverflow(page, "dark theme");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      await placeBoth(page, "tap");
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".vinaya-ovada *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".vinaya-ovada-card")).transitionDuration, calm: document.querySelector(".vinaya-ovada").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .vinaya-ovada, html.comfort body .vinaya-ovada *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .vinaya-ovada button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .vinaya-ovada button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 2, "removing the 56px rule is detected with 16px text (text-only buttons shrink below 56)");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 6, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await pressCard(page, "tap", "request");
        await page.screenshot({ path: `${SHOTS}/vinaya-ovada-390-comfort.png`, fullPage: true });
      });
    }
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the panel, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vo-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-ovada").dataset.calm === "1");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".vinaya-ovada").dataset.calm === "0");
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vo-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, tap and drag still separate instantly", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector("[data-sway]")).animationName, tr: getComputedStyle(document.querySelector(".vinaya-ovada-card")).transitionDuration, calm: document.querySelector(".vinaya-ovada").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(selCard("request")).tap();
      eq(await unitOnStrip(page, "request"), "1", "tap separated at once under reduced motion");
      await dragCardTo(page, "acceptance", "acceptance");
      eq(await unitOnStrip(page, "acceptance"), "1", "drag separated at once under reduced motion");
      eq(await attr(page, "data-both"), "1");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/vinaya-ovada-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("sway animation runs and nothing is timed by the player; releasing a card away from its slot separates nothing", async () => {
      eq(await page.locator("[data-sway]").evaluate((n) => getComputedStyle(n).animationName), "vo-sway");
      const cardLoc = page.locator(selCard("request"));
      await cardLoc.scrollIntoViewIfNeeded();
      const c = await cardLoc.boundingBox();
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await page.mouse.down();
      await page.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2 + 40, { steps: 6 });
      eq(await attr(page, "data-dragging"), "1", "dragging state while lifted");
      ok(await cardLoc.evaluate((n) => n.classList.contains("is-dragging")), "card lifted");
      await page.mouse.up();
      eq(await attr(page, "data-dragging"), "0", "drag ended on release");
      eq(await unitOnStrip(page, "request"), "", "release away from the slot separated nothing");
      ok((await page.locator(".vinaya-ovada-caption").innerText()).includes("卡還在中間"), "dropped-away caption");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await pressCard(page, "click", "request");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 1 && ann.some((x) => x.includes("請求卡分到請求格了")), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet separate sound per new separation, with a caption for it", async () => {
      await pressCard(o.page, "click", "request");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "separate"); eq(log[0].card, "request"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".vinaya-ovada-caption").innerText()).includes("卡片輕放的聲音"), "sound caption");
      await pressCard(o.page, "click", "request");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await pressCard(s.page, "click", "acceptance");
      eq(await unitOnStrip(s.page, "acceptance"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".vinaya-ovada").count(), 0, ".vinaya-ovada removed");
      eq(await page.locator('section[data-stage="vinaya-ovada"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      await pressCard(page, "click", "request");
      await press(page, "click", "retry");
      await press(page, "click", "reset");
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
      eq(later.listeners, base.listeners, "nothing re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await pressCard(page, "click", "request");
      eq(await unitOnStrip(page, "request"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
