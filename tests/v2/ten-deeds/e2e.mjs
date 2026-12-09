// Browser tests for the ten-deeds scene, using a contract-only harness (tests/v2/ten-deeds/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/ten-deeds/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/ten-deeds.scene.mjs";
import { COURSE_KEYS, GROUP_OF } from "../../../runtime/stages/ten-deeds.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-ten-deeds";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-016-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const courseOf = (key) => extras.courses.find((c) => c.key === key);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/ten-deeds/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "抵消", "計時", "倒數", "福報"];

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

const root = (page) => page.locator(".ten-deeds");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.ten-deeds [data-act="${name}"]`;
const placeAct = (key) => act(`place-${key}`);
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
async function dragTo(page, fromSel, toSel) {
  // Same geometry as the giving drag helper: getBoundingClientRect works for SVG <g> elements.
  const rectOf = async (sel) => {
    const r = await page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    if (r && r.width && r.height) return r;
    return page.locator(sel).boundingBox();
  };
  // Wait until the card is sitting still (it may still be travelling after a retry).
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".ten-deeds").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled trays and no overflow", async () => {
      eq(await page.locator('section[data-stage="ten-deeds"] .ten-deeds').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("分側示意"), "model label visible");
      ok((await visibleText(page)).includes("拖"), "drag hint visible (tap alternative is named)");
      eq(await page.locator(".ten-deeds button").count() >= 12, true, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".ten-deeds [data-act], .ten-deeds .ten-deeds-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".ten-deeds [onclick],.ten-deeds [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 12, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: placing cards one by one; closing only after every card is placed`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "place-kill");
      eq(await attr(page, "data-front"), "kill");
      eq(await attr(page, "data-outcome"), "kill");
      eq(await attr(page, "data-placed-kill"), "1");
      eq(await attr(page, "data-placed-steal"), "0");
      const kt = await page.locator('[data-course="kill"]').getAttribute("data-t");
      ok(kt && kt.includes("translate("), "kill card moved toward its tray: " + kt);
      ok((await page.locator(".ten-deeds-caption").innerText()).includes("不殺生"), "caption names the placed course");
      ok(await page.locator('[data-row="kill"]').isVisible(), "kill readout block visible");
      eq(await page.locator('[data-row="steal"]').count(), 0, "no steal block yet");
      const kb = await page.locator('[data-row="kill"]').innerText();
      const krow = courseOf("kill");
      ok(kb.includes(krow.label) && kb.includes(krow.group), "kill block names label and group");
      ok(kb.includes(krow.unwholesome), "kill block shows the registry unwholesome text");
      ok(kb.includes(krow.wholesome), "kill block shows the registry wholesome text");
      ok(kb.includes("（登錄摘要，非經文逐字）") && kb.includes("C00-016-R9-01") && kb.includes("tenCourseRows.unwholesome") && kb.includes("tenCourseRows.wholesome"), "kill cites captioned with claim and real fields");
      ok(await page.locator(".ten-deeds-closing").isHidden(), "closing hidden after one card");
      for (const key of COURSE_KEYS.slice(1, 9)) await press(page, mode, `place-${key}`);
      eq(await attr(page, "data-all"), "0", "not all placed before the last card");
      ok(await page.locator(".ten-deeds-closing").isHidden(), "closing still hidden");
      await press(page, mode, "place-view");
      eq(await attr(page, "data-all"), "1");
      eq(await attr(page, "data-front"), "view");
      ok(await page.locator(".ten-deeds-closing").isVisible(), "closing visible after every card");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout shows every card with its registry text and real field cites, and no tally anywhere", async () => {
      for (const key of COURSE_KEYS) {
        const row = courseOf(key);
        const t = await page.locator(`[data-row="${key}"]`).innerText();
        ok(t.includes(row.unwholesome) && t.includes(row.wholesome), `${key} row shows both registry texts`);
        ok(t.includes("tenCourseRows.unwholesome") && t.includes("tenCourseRows.wholesome") && t.includes("tenCourseRows.label"), `${key} row cites carry real fields`);
        ok(t.includes("（登錄摘要，非經文逐字）") && t.includes("C00-016-R9-01"), `${key} row cites carry claim and mark`);
      }
      const all = await visibleText(page);
      ok(!/\d+\s*\/\s*10/.test(all), "no count tally is shown");
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".ten-deeds-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".ten-deeds-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = scene.quotes.find((s) => s.witness === q.who);
        ok(spec, "unknown quote witness " + q.who);
        ok(evidence(q.who)[spec.field].includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "cite carries the registry-summary mark: " + q.cite);
        ok(q.cite.includes(q.who) && q.cite.includes("C00-016-R9-01") && q.cite.includes("欄位：" + spec.field), "cite carries evidence ID, claim ID and field: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      for (const id of scene.witnessesShown) ok(c.includes(extras.witnessLabels[id]), "witness title " + id);
    });

    await R.T("visible text has no merit numbers, rankings or money wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("retry keeps what was placed; reverse order works; same-card re-select is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all placed");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".ten-deeds-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout blocks cleared");
      await press(page, "click", "place-view");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-placed-view"), "1", "view remembered after retry");
      await press(page, "click", "place-kill");
      eq(await attr(page, "data-front"), "kill", "switching the card in front works");
      eq(await attr(page, "data-placed-kill"), "1");
      const before = (await history(page)).length;
      await press(page, "click", "place-kill");
      eq((await history(page)).length, before, "no history entry for a no-op re-select");
      ok((await page.locator(".ten-deeds-caption").innerText()).includes("已經在托盤裡了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, one placed, all placed, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/ten-deeds-390-start.png`, fullPage: true });
        await press(page, "click", "place-kill"); await page.waitForTimeout(900);
        await page.locator(".ten-deeds-stage").screenshot({ path: `${SHOTS}/ten-deeds-390-one.png` });
        for (const key of COURSE_KEYS.slice(1)) await press(page, "click", `place-${key}`);
        await page.waitForTimeout(900);
        await page.locator(".ten-deeds-stage").screenshot({ path: `${SHOTS}/ten-deeds-390-all.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/ten-deeds-390-closing.png`, fullPage: true });
        for (const f of ["start", "one", "all", "closing"]) ok(fs.statSync(`${SHOTS}/ten-deeds-390-${f}.png`).size > 4000, f);
      });
    }

    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a card onto its own tray places it, exactly like the buttons", async () => {
      await dragTo(page, '[data-course="kill"]', '[data-part="tray-body"]');
      eq(await attr(page, "data-placed-kill"), "1", "drag to the body tray placed the kill card");
      eq(await attr(page, "data-front"), "kill");
      eq(await attr(page, "data-placed-steal"), "0");
    });
    await R.T("dragging a card onto another tray is rejected and only shows the registry text for that card", async () => {
      const before = (await history(page)).length;
      await dragTo(page, '[data-course="steal"]', '[data-part="tray-speech"]');
      eq((await history(page)).length, before, "no history entry for a cross-tray drop");
      eq(await attr(page, "data-front"), "kill", "front unchanged after cross-tray drop");
      eq(await attr(page, "data-placed-steal"), "0", "steal card never landed on the speech tray");
      ok((await page.locator(".ten-deeds-caption").innerText()).includes("不能放到別的托盤"), "cross-tray message");
      ok(await page.locator("[data-feedback]").isVisible(), "feedback panel visible after a cross-tray drop");
      const fb = await page.locator("[data-feedback]").innerText();
      const srow = courseOf("steal");
      ok(fb.includes(srow.unwholesome) && fb.includes(srow.wholesome), "feedback shows the steal card registry texts");
      ok(fb.includes("tenCourseRows.unwholesome") && fb.includes("C00-016-R9-01") && fb.includes("（登錄摘要，非經文逐字）"), "feedback cites carry claim, mark and real field");
    });
    await R.T("dragging the same card onto its own tray then places it and clears the feedback", async () => {
      await dragTo(page, '[data-course="steal"]', '[data-part="tray-body"]');
      eq(await attr(page, "data-placed-steal"), "1");
      eq(await attr(page, "data-front"), "steal");
      ok(await page.locator("[data-feedback]").isHidden(), "feedback hidden after a correct placement");
    });
    await R.T("dropping a card on empty space changes nothing", async () => {
      const before = (await history(page)).length;
      const box = await page.locator(".ten-deeds-stage").boundingBox();
      await dragTo(page, '[data-course="lie"]', `@[${box.x + 14},${box.y + 14}]`);
      eq((await history(page)).length, before, "drop on empty sky: no history entry");
      eq(await attr(page, "data-placed-lie"), "0", "lie card still unplaced");
      ok((await page.locator(".ten-deeds-caption").innerText()).includes("沒有放到托盤"), "dropped-in-the-middle message");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space places cards, retry and again; focus ring is visible", async () => {
      await press(page, "kbd", "place-kill", "Enter");
      eq(await attr(page, "data-front"), "kill");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-placed-kill"), "1", "placed card remembered after retry");
      await press(page, "kbd", "place-steal", "Space");
      eq(await attr(page, "data-front"), "steal");
      eq(await attr(page, "data-placed-steal"), "1");
      for (const key of COURSE_KEYS.slice(2)) await press(page, "kbd", `place-${key}`, "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "place-kill", "Enter");
      eq(await attr(page, "data-front"), "kill", "switching the card in front directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "place-kill"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "place-kill");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "kill", "game untouched by source view");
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
      await page.locator(placeAct("kill")).tap(); await page.locator(act("retry")).tap(); await page.locator(placeAct("steal")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".ten-deeds *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".td-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-course="kill"] .td-ty')).transitionDuration, calm: document.querySelector(".ten-deeds").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .ten-deeds, html.comfort body .ten-deeds *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .ten-deeds button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 10 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .ten-deeds button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 10, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => {
      for (const key of COURSE_KEYS) await page.locator(placeAct(key)).tap();
      const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 13, "checked " + n);
    });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(placeAct("kill")).tap();
        await page.screenshot({ path: `${SHOTS}/ten-deeds-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".td-sway").first().evaluate((n) => getComputedStyle(n).animationName), "ten-deeds-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".ten-deeds").dataset.calm === "1");
      eq(await page.locator(".td-sway").first().evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".ten-deeds").dataset.calm === "0");
      eq(await page.locator(".td-sway").first().evaluate((n) => getComputedStyle(n).animationName), "ten-deeds-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway animation, no transitions, calm flagged, instant state change", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".td-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-course="kill"] .td-ty')).transitionDuration, calm: document.querySelector(".ten-deeds").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(placeAct("kill")).tap();
      eq(await attr(page, "data-placed-kill"), "1", "placed instantly under reduced motion");
      const kt = await page.locator('[data-course="kill"]').getAttribute("data-t");
      ok(kt && kt.includes("translate("), "card transform set at once: " + kt);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/ten-deeds-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("pennants sway in normal motion; nothing is timed by the player", async () => {
      eq(await page.locator(".td-sway").first().evaluate((n) => getComputedStyle(n).animationName), "ten-deeds-sway");
    });
    await R.T("the card travels to its tray in normal motion (transition runs) and settles", async () => {
      await page.locator(placeAct("kill")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-course="kill"]'); return g && /translate\(/.test(g.getAttribute("data-t") || ""); });
      await page.waitForTimeout(850);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "place-kill"); await press(page, "click", "place-steal");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("不殺生") && ann[1].includes("不偷盜"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new card in front, with a caption for it", async () => {
      await press(o.page, "click", "place-kill");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".ten-deeds-caption").innerText()).includes("卡片輕放"), "sound caption");
      await press(o.page, "click", "place-kill");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "place-steal");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2);
      eq(log2[1].kind, "place");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "place-view");
      eq(await attr(s.page, "data-front"), "view");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".ten-deeds").count(), 0, ".ten-deeds removed");
      eq(await page.locator('section[data-stage="ten-deeds"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["place-kill", "retry", "place-steal"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers || during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.observers, base.observers, "observers still clean");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "place-kill");
      eq(await attr(page, "data-front"), "kill", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
