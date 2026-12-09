// Browser tests for the rahula scene (chromium only; real phones / WebKit / screen readers are NOT run here).
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { startServer } from "./server.mjs";
import { pick } from "../engine.mjs";

let pwm;
try { pwm = await import("playwright"); } catch {
  const req = createRequire("/usr/local/lib/node_modules_global/");
  pwm = req("playwright");
}
const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-rahula";
mkdirSync(SHOTS, { recursive: true });
const { srv, port } = await startServer(0);
const base = `http://127.0.0.1:${port}/tests/v2/rahula/harness.html`;
const browser = await pick(pwm).launch();
let checks = 0;
const ok = (c, m) => { assert.ok(c, m); checks++; };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); checks++; };
const errors = [];

async function open(vp, qs = "", opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: opts.reduce ? "reduce" : "no-preference", hasTouch: !!opts.touch, isMobile: !!opts.touch, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on("console", m => { if (m.type() === "error") errors.push(`${vp.width}${qs}: ${m.text()}`); });
  page.on("pageerror", e => errors.push(`${vp.width}${qs}: ${e}`));
  await page.goto(base + qs);
  await page.waitForFunction(() => window.__ready);
  return { page, ctx };
}
const game = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__h.store.getState().game)));
const tap = async (page, sel) => { const l = page.locator(sel + ":visible").first(); await l.scrollIntoViewIfNeeded(); await l.click(); };

// keyboard-only: reach the element by Tab, activate with Enter or Space
async function tabTo(page, sel) {
  for (let i = 0; i < 90; i++) {
    const hit = await page.evaluate(s => { const a = document.activeElement; return !!(a && a.matches && a.matches(s)); }, sel);
    if (hit) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached " + sel);
}
let flip = 0;
async function key(page, sel) { await tabTo(page, sel); await page.keyboard.press(flip++ % 2 ? "Enter" : "Space"); }

// ---- comfort / overlap checkers (run inside the page)
const audit = (page, comfort) => page.evaluate(comfort => {
  const root = document.querySelector(".rh");
  const vis = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[hidden]");
  const out = { small: [], text: [], overlap: [], buttons: 0 };
  const btns = [...root.querySelectorAll("button")].filter(vis);
  out.buttons = btns.length;
  for (const b of btns) {
    const r = b.getBoundingClientRect();
    if (comfort && (r.width < 56 - 0.5 || r.height < 56 - 0.5)) out.small.push((b.getAttribute("data-act") || b.className) + ":" + Math.round(r.width) + "x" + Math.round(r.height));
    if (!comfort && (r.width < 44 - 0.5 || r.height < 44 - 0.5)) out.small.push((b.getAttribute("data-act") || b.className) + ":" + Math.round(r.width) + "x" + Math.round(r.height));
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) { b.scrollIntoView({ block: "center" }); }
    const r2 = b.getBoundingClientRect(), x = r2.left + r2.width / 2, y = r2.top + r2.height / 2;
    const top = document.elementFromPoint(x, y);
    if (!top || !(top === b || b.contains(top))) out.overlap.push((b.getAttribute("data-act") || b.className) + " covered by " + (top && (top.className.baseVal ?? top.className) || top && top.tagName));
  }
  if (comfort) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      if (!n.nodeValue.trim()) continue;
      const e = n.parentElement;
      if (!e || e.closest("svg") || e.closest("style") || !vis(e)) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs < 28 - 0.01) out.text.push(e.tagName + ":" + fs + ":" + n.nodeValue.trim().slice(0, 10));
    }
  }
  return out;
}, comfort);
async function expectClean(page, comfort, label) {
  const a = await audit(page, comfort);
  eq(a.small, [], `${label}: small controls`); eq(a.text, [], `${label}: small text`); eq(a.overlap, [], `${label}: overlapping targets`);
  ok(a.buttons >= 3, label + ": has controls");
}

const WORDS = { MN61: "ṭhapetvā、chaḍḍetvā、nikkujjitvā、ukkujjitvā", MA14: "瀉留少水、盡瀉棄、覆著地、發令仰", T1442: "留少水、瀉盡、傾側、覆地" };
async function vesselByTap(page) {
  for (const w of ["MN61", "MA14", "T1442"]) {
    await tap(page, `[data-act="witness"][data-v="${w}"]`);
    let g = await game(page); eq([g.witness, g.step], [w, 0], "witness resets step");
    const words = [];
    for (let i = 1; i <= 4; i++) {
      await tap(page, '[data-act="tilt"]');
      g = await game(page); eq(g.step, i);
      words.push(await page.locator('.rh-order li[data-state="now"]').innerText());
      ok((await page.locator('[data-el="caption"]').innerText()).includes("現代改編／示意"));
    }
    eq(words.join("、"), WORDS[w], w + " order shown");
    ok(await page.locator('[data-act="tilt"]').isHidden(), "vessel button gone at the end");
    ok(await page.locator('[data-act="next-part"]').isVisible());
    ok((await page.locator('[data-el="quote"]').innerText()).includes(info(w)), w + " quote names its witness");
    await tap(page, '[data-act="reset-vessel"]'); eq((await game(page)).step, 0);
  }
}
// X-1 (content/reviews/x1-ma14-water-vessel.md): the T1442 water-vessel passage is in 卷25; the frozen registry says 卷24.
const T1442_ERRATUM = "《根本說一切有部毘奈耶》卷25（登錄書目作卷24，依X-1勘誤）";
const info = w => ({ MN61: "MN 61", MA14: "第14經", T1442: "卷25（登錄書目作卷24" }[w]);

async function mirrorByTap(page) {
  await tap(page, '[data-act="part"][data-v="mirror"]');
  for (const f of ["body", "speech", "mind"]) {
    for (const branch of ["avoid", "stop", "continue"]) {
      await tap(page, '[data-act="reset-mirror"]');
      await tap(page, `[data-act="faculty"][data-v="${f}"]`);
      await tap(page, '[data-el="pick"]');
      ok(await page.locator('[data-el="mirror"]').getAttribute("data-up") === "1");
      await tap(page, '[data-el="mirror"]');
      if (branch === "avoid") await tap(page, '[data-act="choose"][data-v="avoid"]');
      else { await tap(page, '[data-act="choose"][data-v="go"]'); await tap(page, `[data-act="choose"][data-v="${branch}"]`); }
      let g = await game(page); eq(g.mTime, "after");
      const frozen = JSON.stringify([g.choices, g.mTime]);
      const roomBefore = await page.locator(".rh-room").evaluate(e => [...e.attributes].map(a => a.name + "=" + a.value).sort().join("|"));
      // look back: the mirror shows an earlier moment, the room (the present) and the record stay
      await tap(page, '[data-act="time"][data-v="before"]');
      g = await game(page);
      eq(JSON.stringify([g.choices, g.mTime]), frozen, "looking back leaves the record alone");
      eq(g.viewTime, "before");
      eq(await page.locator(".rh-room").evaluate(e => [...e.attributes].map(a => a.name + "=" + a.value).sort().join("|")), roomBefore, "the present room is unchanged while looking back");
      ok(await page.locator('[data-el="caption"]').innerText().then(t => t.includes("不會改")), "looking-back caption");
      await tap(page, '[data-el="mirror"]');
      while (await page.locator('[data-act="after"]').count()) await tap(page, '[data-act="after"]');
      g = await game(page); ok(g.after.cultivated, f + " " + branch + " complete");
    }
  }
  await tap(page, '[data-act="closing"]');
  const c = await page.locator('[data-el="closing"]').innerText();
  for (const s of ["你看到的", "經文說的", "模型的限制", "出家規範的發露程序與現代人際道歉須分開", "不是逐字歷史實錄"]) ok(c.includes(s), "closing has " + s);
  eq((await game(page)).ran.length, 3);
}

async function keyboardFlow(page) {
  await key(page, '[data-act="witness"][data-v="T1442"]');
  for (let i = 0; i < 4; i++) await key(page, '[data-act="tilt"]');
  let g = await game(page); eq([g.witness, g.step], ["T1442", 4]);
  await key(page, '[data-act="next-part"]');
  await key(page, '[data-act="faculty"][data-v="mind"]');
  await key(page, '[data-act="mirror"]:not([hidden])');
  g = await game(page); ok(g.mirrorUp, "mirror raised by keyboard");
  await key(page, '[data-act="time"][data-v="before"]');
  await key(page, '[data-act="mirror"]:not([hidden])');
  g = await game(page); ok(!g.mirrorUp, "mirror lowered by keyboard");
  await key(page, '[data-act="choose"][data-v="go"]');
  await key(page, '[data-act="choose"][data-v="stop"]');
  for (let i = 0; i < 3; i++) await key(page, '[data-act="after"]');
  g = await game(page); ok(g.after.cultivated && g.ran.includes("mind"), "run finished by keyboard alone");
  await key(page, '[data-act="closing"]');
  eq((await game(page)).part, "closing");
}

try {
  // ---- viewports: tap flows, layout, overflow, first-screen verb
  for (const vp of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const { page, ctx } = await open(vp, "", { touch: vp.width < 600 });
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${vp.width}: no horizontal overflow`);
    const vb = await page.locator('[data-act="tilt"]').boundingBox();
    ok(vb && vb.y >= 0 && vb.y + vb.height <= vp.height, `${vp.width}: the verb sits on the vessel inside the first screen`);
    await expectClean(page, false, `${vp.width} vessel`);
    await vesselByTap(page);
    await tap(page, '[data-act="tilt"]');
    await expectClean(page, false, `${vp.width} vessel mid`);
    await mirrorByTap(page);
    await ctx.close();
  }
  // ---- keyboard only
  {
    const { page, ctx } = await open({ width: 390, height: 844 });
    await keyboardFlow(page);
    await ctx.close();
  }
  // ---- comfort: sizes, no overlap, no animation; plus a negative mutation proving detection
  {
    const { page, ctx } = await open({ width: 390, height: 844 }, "?comfort");
    ok(await page.evaluate(() => document.documentElement.classList.contains("comfort")));
    ok(await page.locator(".rh").evaluate(e => e.classList.contains("rh-calm")), "comfort => calm");
    await expectClean(page, true, "comfort vessel start");
    await tap(page, '[data-act="tilt"]'); await tap(page, '[data-act="tilt"]');
    await expectClean(page, true, "comfort vessel mid");
    for (let i = 0; i < 2; i++) await tap(page, '[data-act="tilt"]');
    await expectClean(page, true, "comfort vessel done");
    await tap(page, '[data-act="part"][data-v="mirror"]');
    await expectClean(page, true, "comfort mirror before");
    await tap(page, '[data-el="pick"]');
    await expectClean(page, true, "comfort mirror raised");
    await tap(page, '[data-el="mirror"]');
    await tap(page, '[data-act="choose"][data-v="go"]');
    await expectClean(page, true, "comfort mirror during");
    await tap(page, '[data-act="choose"][data-v="stop"]'); await tap(page, '[data-act="after"]');
    await expectClean(page, true, "comfort mirror after");
    await tap(page, '[data-act="part"][data-v="closing"]');
    await expectClean(page, true, "comfort closing");
    const anim = await page.evaluate(() => [getComputedStyle(document.querySelector(".pp-body")).animationName, getComputedStyle(document.querySelector(".v-rot")).transitionDuration]);
    eq(anim, ["none", "0s"], "comfort disables animation");
    // mutation negative: a 40px control and a 20px text must be flagged
    await tap(page, '[data-act="part"][data-v="vessel"]');
    await page.evaluate(() => { const b = document.querySelector('[data-act="reset-vessel"]:not([hidden])') || document.querySelector('[data-act="part"]'); b.style.cssText = "min-height:0!important;min-width:0!important;width:40px;height:40px;padding:0"; const p = document.querySelector(".rh-caption"); p.style.setProperty("font-size", "20px", "important"); p.querySelectorAll("*").forEach(x => x.style.setProperty("font-size", "20px", "important")); });
    const bad = await audit(page, true);
    ok(bad.small.length >= 1, "mutation: 40px control detected");
    ok(bad.text.length >= 1, "mutation: 20px text detected");
    await ctx.close();
  }
  // ---- reduced motion (media query) in normal mode
  {
    const { page, ctx } = await open({ width: 390, height: 844 }, "", { reduce: true });
    const s = await page.evaluate(() => [getComputedStyle(document.querySelector(".pp-body")).animationName, getComputedStyle(document.querySelector(".v-rot")).transitionDuration, document.querySelector(".rh").classList.contains("rh-calm")]);
    eq(s, ["none", "0s", true], "reduced motion");
    await tap(page, '[data-act="tilt"]'); await tap(page, '[data-act="tilt"]');
    ok(await page.locator(".rh-vessel").getAttribute("data-stream") === "1", "state still visible without animation: stream drawn");
    await ctx.close();
  }
  // ---- normal motion: life (breathing, blink) is running
  {
    const { page, ctx } = await open({ width: 390, height: 844 });
    const a = await page.evaluate(() => [getComputedStyle(document.querySelector(".pp-body")).animationName, getComputedStyle(document.querySelector(".pp-lid")).animationName]);
    eq(a, ["rh-breathe", "rh-blink"], "breathing and blink animate");
    const hands = await page.evaluate(() => ({ circles: document.querySelectorAll(".v-hands circle").length, face: document.querySelectorAll(".v-hands [class*=face], .v-hands [class*=pupil]").length }));
    eq(hands, { circles: 0, face: 0 }, "the Buddha is drawn as sleeve and hands only, no face");
    // announce + sound default off
    await tap(page, '[data-act="tilt"]');
    ok((await page.evaluate(() => window.__h.announcements.length)) >= 1);
    eq(await page.evaluate(() => window.__h.plays.length), 0, "sound is off by default");
    // pose changes visibly: vessel rotation / water level / hands
    const p1 = await page.locator(".v-rot").evaluate(e => e.style.transform);
    await tap(page, '[data-act="tilt"]');
    ok((await page.locator(".v-rot").evaluate(e => e.style.transform)) !== p1);
    await page.screenshot({ path: `${SHOTS}/vessel-pour-390.png` });
    // witness difference is visible: T1442 side pose vs MN invert pose
    await tap(page, '[data-act="reset-vessel"]');
    await tap(page, '[data-act="witness"][data-v="MN61"]');
    for (let i = 0; i < 3; i++) await tap(page, '[data-act="tilt"]');
    const mn3 = await page.locator(".v-pos").evaluate(e => e.style.transform + "|" + document.querySelector(".v-rot").style.transform);
    await tap(page, '[data-act="witness"][data-v="T1442"]');
    for (let i = 0; i < 3; i++) await tap(page, '[data-act="tilt"]');
    const t3 = await page.locator(".v-pos").evaluate(e => e.style.transform + "|" + document.querySelector(".v-rot").style.transform);
    ok(mn3 !== t3, "step 3 looks different per witness");
    // drag accelerator: horizontal drag on the vessel tilts exactly one step and does not double fire
    await tap(page, '[data-act="reset-vessel"]');
    const box = await page.locator('[data-act="tilt"]').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 70, box.y + box.height / 2, { steps: 6 }); await page.mouse.up();
    eq((await game(page)).step, 1, "drag = one step, click swallowed");
    await page.screenshot({ path: `${SHOTS}/vessel-after-drag-390.png` });
    await ctx.close();
  }
  // ---- sound opt-in plays sounds; captions still shown
  {
    const { page, ctx } = await open({ width: 390, height: 844 }, "?sound");
    await tap(page, '[data-act="tilt"]'); await tap(page, '[data-act="tilt"]');
    ok((await page.evaluate(() => window.__h.plays.length)) >= 2, "sound plays when enabled");
    ok((await page.locator('[data-el="caption"]').innerText()).length > 5);
    await ctx.close();
  }
  // ---- R-39: stubbed ctx.audio gate — audio requested only after a user action and only when
  // enabled; a caption is always rendered and announced. Real hearing / real-device synchrony: NOT_RUN.
  {
    const { page, ctx } = await open({ width: 390, height: 844 });
    // The stub records EVERY play() call unconditionally (it does not check `enabled` itself),
    // so a zero count can only come from the view's own gate in audioFor (!ctx.audio.enabled).
    await page.evaluate(() => { window.__audioCalls = []; window.__h.ctx.audio = { enabled: true, play(spec) { window.__audioCalls.push(spec); } }; });
    const audioCalls = () => page.evaluate(() => window.__audioCalls.map(s => s.kind));
    const announceCount = () => page.evaluate(() => window.__h.announcements.length);
    const captionText = () => page.locator('[data-el="caption"]').innerText();
    eq(await audioCalls(), [], "R-39: no audio requested before any user action");
    await tap(page, '[data-act="witness"][data-v="T1442"]');
    eq(await audioCalls(), [], "R-39: enabled but no step increase (witness select alone) requests no audio");
    let ann = await announceCount();
    await tap(page, '[data-act="tilt"]');
    eq(await audioCalls(), ["water"], "R-39: enabled audio requested once, only after the tilt user action");
    ok((await announceCount()) > ann, "R-39: caption announced after tilt (enabled)");
    ok((await captionText()).includes("現代改編／示意") && (await captionText()).length > 5, "R-39: caption rendered after tilt (enabled)");
    await page.evaluate(() => { window.__h.ctx.audio.enabled = false; });
    ann = await announceCount();
    await tap(page, '[data-act="tilt"]');
    eq(await audioCalls(), ["water"], "R-39: disabled audio is never requested, even after a user action");
    ok((await announceCount()) > ann, "R-39: caption announced even when audio is disabled");
    ok((await captionText()).includes("現代改編／示意") && (await captionText()).length > 5, "R-39: caption rendered even when audio is disabled");
    await page.evaluate(() => { window.__h.ctx.audio.enabled = true; });
    eq(await audioCalls(), ["water"], "R-39: merely re-enabling audio (no user action) requests nothing");
    await tap(page, '[data-act="tilt"]');
    eq(await audioCalls(), ["water", "water"], "R-39: re-enabled audio requested again only after the next user action");
    await tap(page, '[data-act="part"][data-v="mirror"]');
    eq(await audioCalls(), ["water", "water"], "R-39: entering the mirror part alone requests no audio");
    ann = await announceCount();
    await tap(page, '[data-el="pick"]');
    eq(await audioCalls(), ["water", "water", "glass"], "R-39: enabled glass audio requested only when the mirror is raised by a user action");
    ok((await announceCount()) > ann, "R-39: caption announced when the mirror is raised (enabled)");
    await page.evaluate(() => { window.__h.ctx.audio.enabled = false; });
    ann = await announceCount();
    await tap(page, '[data-el="mirror"]');
    await tap(page, '[data-el="pick"]');
    eq(await audioCalls(), ["water", "water", "glass"], "R-39: disabled audio is never requested for mirror raise either");
    ok((await announceCount()) > ann, "R-39: caption announced for mirror raise even when audio is disabled");
    await ctx.close();
  }
  // ---- screenshots at 390 + dispose leaves nothing behind
  {
    const { page, ctx } = await open({ width: 390, height: 844 });
    await page.screenshot({ path: `${SHOTS}/vessel-start-390.png` });
    for (const w of ["MN61", "T1442"]) { await tap(page, `[data-act="witness"][data-v="${w}"]`); for (let i = 0; i < 4; i++) await tap(page, '[data-act="tilt"]'); await page.waitForTimeout(1100); await page.screenshot({ path: `${SHOTS}/vessel-${w}-end-390.png` }); }
    await tap(page, '[data-act="part"][data-v="mirror"]'); await page.screenshot({ path: `${SHOTS}/mirror-before-390.png` });
    await tap(page, '[data-el="pick"]'); await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/mirror-raised-390.png` });
    await tap(page, '[data-el="mirror"]');
    await tap(page, '[data-act="choose"][data-v="go"]'); await tap(page, '[data-act="choose"][data-v="continue"]'); await page.waitForTimeout(700);
    await page.screenshot({ path: `${SHOTS}/mirror-after-390.png` });
    await tap(page, '[data-act="time"][data-v="before"]'); await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/mirror-look-back-390.png` });
    await tap(page, '[data-act="part"][data-v="closing"]'); await page.screenshot({ path: `${SHOTS}/closing-390.png`, fullPage: true });
    const before = await page.evaluate(() => ({ t: window.__track.timeouts.size, i: window.__track.intervals.size, r: window.__track.raf.size, l: window.__track.listeners }));
    eq([before.t, before.i, before.r], [0, 0, 0], "no live timers/rAF while running");
    // Playwright injects its own window listeners; the view must add and keep none of its own.
    await page.evaluate(() => window.__h.dispose());
    const l0 = await page.evaluate(() => window.__track.listeners);
    await page.evaluate(() => window.__h.remount());
    eq(await page.evaluate(() => window.__track.listeners), l0, "mounting adds no window/document listeners");
    eq(l0, before.l, "listener count unchanged by mount+dispose");
    await page.evaluate(() => window.__h.dispose());
    const after = await page.evaluate(() => ({ nodes: document.querySelectorAll(".rh, [data-rahula-style], [data-rahula]").length, host: document.getElementById("host").children.length, t: window.__track.timeouts.size, i: window.__track.intervals.size, r: window.__track.raf.size, l: window.__track.listeners - 0 }));
    eq(after, { nodes: 0, host: 0, t: 0, i: 0, r: 0, l: l0 }, "dispose leaves nothing");
    await page.evaluate(() => window.__h.remount());
    ok(await page.locator(".rh").count() === 1, "remount after dispose works");
    await ctx.close();
  }
  // ---- GAP 5: comfort as lifecycle object {on} (comfortObj=0 / comfortObj=1, no html.comfort class)
  for (const on of [false, true]) {
    for (const vp of (on ? [{ width: 320, height: 640 }, { width: 390, height: 844 }] : [{ width: 390, height: 844 }])) {
      const { page, ctx } = await open(vp, `?comfortObj=${on ? 1 : 0}`);
      ok(await page.evaluate(o => { const c = window.__h.ctx.comfort; return !!c && typeof c === "object" && c.on === o; }, on), `comfortObj=${on ? 1 : 0}: comfort is {on} object`);
      ok(!(await page.evaluate(() => document.documentElement.classList.contains("comfort"))), `comfortObj=${on ? 1 : 0}: no html.comfort class`);
      ok((await page.locator(".rh").evaluate(e => e.classList.contains("rh-comfort"))) === on, `comfortObj=${on ? 1 : 0}: .rh-comfort toggled`);
      ok((await page.locator(".rh").evaluate(e => e.classList.contains("rh-calm"))) === on, `comfortObj=${on ? 1 : 0}: .rh-calm toggled`);
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `comfortObj=${on ? 1 : 0}@${vp.width}: no horizontal overflow`);
      const anim = await page.evaluate(() => [getComputedStyle(document.querySelector(".pp-body")).animationName, getComputedStyle(document.querySelector(".pp-lid")).animationName]);
      if (on) {
        eq(anim, ["none", "none"], `comfortObj=1@${vp.width}: animations stopped`);
        await expectClean(page, true, `comfortObj=1@${vp.width} vessel`);
        await tap(page, '[data-act="part"][data-v="mirror"]');
        await expectClean(page, true, `comfortObj=1@${vp.width} mirror`);
        ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `comfortObj=1@${vp.width} mirror: no horizontal overflow`);
        await tap(page, '[data-act="part"][data-v="closing"]');
        await expectClean(page, true, `comfortObj=1@${vp.width} closing`);
        ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `comfortObj=1@${vp.width} closing: no horizontal overflow`);
      } else {
        eq(anim, ["rh-breathe", "rh-blink"], "comfortObj=0: normal motion runs");
      }
      await ctx.close();
    }
  }
  // ---- GAP 4: comfort at 320px + >=48px controls in normal mode across 320/390/1440
  {
    const { page, ctx } = await open({ width: 320, height: 640 }, "?comfort", { touch: true });
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "comfort@320 vessel: no horizontal overflow");
    await expectClean(page, true, "comfort@320 vessel");
    await tap(page, '[data-act="part"][data-v="mirror"]');
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "comfort@320 mirror: no horizontal overflow");
    await expectClean(page, true, "comfort@320 mirror");
    await tap(page, '[data-act="part"][data-v="closing"]');
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "comfort@320 closing: no horizontal overflow");
    await expectClean(page, true, "comfort@320 closing");
    await ctx.close();
  }
  for (const vp of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const { page, ctx } = await open(vp, "", { touch: vp.width < 600 });
    const small48 = await page.evaluate(() => [...document.querySelectorAll(".rh button")].filter(b => b.getClientRects().length > 0 && getComputedStyle(b).visibility !== "hidden" && !b.closest("[hidden]")).map(b => ({ act: b.getAttribute("data-act"), r: b.getBoundingClientRect() })).filter(x => x.r.width < 47.5 || x.r.height < 47.5));
    eq(small48, [], `${vp.width}: every visible control >= 48px`);
    await ctx.close();
  }
  // ---- GAP 2, 3, 7: variant separation, citations, non-color step marker, focus hand-off, nothing locked
  {
    const { page, ctx } = await open({ width: 390, height: 844 });
    // nothing locked: jump straight to closing and mirror from start
    await tap(page, '[data-act="part"][data-v="closing"]');
    ok(await page.locator('[data-el="closing"][data-closing]').isVisible(), "nothing locked: closing reachable immediately");
    await tap(page, '[data-act="part"][data-v="vessel"]');
    for (const w of ["MN61", "MA14", "T1442"]) {
      await tap(page, `[data-act="witness"][data-v="${w}"]`);
      for (let i = 0; i < 4; i++) await tap(page, '[data-act="tilt"]');
      const qtxt = await page.locator('[data-el="quote"]').innerText();
      ok(qtxt.includes("登錄摘要，不是經文原句"), w + " quote has summary label");
      ok(qtxt.includes("登錄摘要，非經文逐字"), w + " quote has non-verbatim label");
      ok(qtxt.includes("登錄摘要，非經文逐字；措辭以原文為準"), w + " differences summary labelled, wording follows the original");
      ok(!qtxt.includes("傾去多水餘留少許") && !qtxt.includes("總瀉于地") && !qtxt.includes("傾側至地") && !qtxt.includes("覆之于地"), w + " no invented T1442 original wording");
      ok(qtxt.includes("MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地") && qtxt.includes("提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質"), w + " shows both vessel-diff (real registry summary) and story vessel quotes");
      const oc = await page.locator('[data-el="ordercite"]').innerText();
      const oh = await page.locator('[data-el="orderhead"]').innerText();
      if (w === "MN61") {
        ok(oc.includes("mn61:3.1–6.4") && oc.includes("原文") && oc.includes("字面示意：置留、棄去、倒覆、翻起"), "MN61 order cite shows original locator + gloss label");
        ok(oh.includes("原文（巴利，mn61:3.1–6.4；字面示意：置留、棄去、倒覆、翻起）"), "MN61 order labelled original with gloss");
        ok(qtxt.includes("登錄摘要（巴利原詞示意），非經文逐字"), "MN61 Chinese support summary labelled Pali-indicated summary");
      } else if (w === "MA14") {
        ok(oc.includes("T01, no. 26, 436a19–436b12") && oc.includes("原文"), "MA14 order cite shows original locator");
        ok(oh.includes("原文（T01, no. 26, 436a19–436b12）"), "MA14 order labelled original");
      } else {
        ok(oc.includes("登錄摘要，非經文逐字") && oc.includes(T1442_ERRATUM) && !oc.includes("《根本說一切有部毘奈耶》卷24"), "T1442 order cite has non-verbatim label + X-1 erratum title vol25 with registry vol24 noted");
        ok(oh.includes("證據 E08B-T1442 support 欄登錄摘要，非經文逐字"), "T1442 order labelled registry summary");
      }
      if (w === "T1442") ok(qtxt.includes(T1442_ERRATUM) && !qtxt.includes("《根本說一切有部毘奈耶》卷24"), "T1442 shows vol25 per X-1 with the registry vol24 noted, never the uncorrected vol24 title alone");
      ok(qtxt.includes("MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。"), w + " shows verses difference");
      ok(await page.locator('[data-el="quote"] [data-separate-note]').isVisible(), w + " shows separateNote");
      if (w === "T1442") ok(qtxt.includes("僅見於 T1442") && qtxt.includes("指錯"), "T1442 extra origin tagged only to T1442");
      else {
        const selId = { MN61: "E08-MN61", MA14: "E08-MA14" }[w];
        const badOrigin = await page.locator('[data-el="quote"]').evaluate((panel, selId) => {
          const bad = [];
          for (const el of [panel, ...panel.querySelectorAll("*")]) {
            if (!(el.textContent || "").includes("指錯")) continue;
            const dw = el.getAttribute("data-witness");
            if (dw === selId) bad.push(`selected-witness element ${el.tagName}[data-witness=${dw}] contains 指錯`);
            if (!(dw === "E08B-T1442" || (el.textContent || "").includes("T1442"))) bad.push(`untagged element ${el.tagName}.${el.className || ""} contains 指錯 without T1442`);
          }
          const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
          for (let n; (n = walker.nextNode());) {
            if (!(n.nodeValue || "").includes("指錯")) continue;
            const holder = n.parentElement;
            const wrapped = holder.closest('[data-witness="E08B-T1442"]');
            const tagHost = holder.closest("figure, p");
            const visibleTag = tagHost ? [...tagHost.querySelectorAll(".rh-wtag")].some(t => (t.textContent || "").includes("T1442")) : false;
            if (!wrapped && !visibleTag) bad.push(`指錯 text node not in E08B-T1442 wrapper: ${holder.tagName}.${holder.className || ""}`);
            if (holder.closest(`[data-witness="${selId}"]`)) bad.push(`指錯 text node inside selected witness ${selId}`);
          }
          return bad;
        }, selId);
        eq(badOrigin, [], w + " does not merge T1442 origin: 指錯 only in E08B-T1442/T1442-tagged elements, never in " + selId);
      }
      await tap(page, '[data-act="reset-vessel"]');
    }
    // focus hand-off + non-color step marker
    await tap(page, '[data-act="tilt"]');
    const nowStep = page.locator('.rh-order li[data-state="now"]');
    eq(await nowStep.getAttribute("aria-current"), "step", "step marker has aria-current=step");
    ok(((await nowStep.getAttribute("aria-label")) || "").startsWith("目前："), "step marker has non-color aria-label");
    for (let i = 1; i < 4; i++) await key(page, '[data-act="tilt"]');
    ok(await page.evaluate(() => document.activeElement && document.activeElement.matches('[data-el="caption"]')), "focus moves to caption when 4th tilt hides vbtn");
    await tap(page, '[data-act="part"][data-v="mirror"]');
    const mq = await page.locator('[data-el="quote"]').innerText();
    const mn = await page.locator('[data-el="note"]').innerText();
    ok(mq.includes("登錄摘要，不是經文原句") && mq.includes("MN 61:2.1") && mq.includes("436a19") && mq.includes("760b16"), "mirror quote cites all 3 witnesses + locators");
    ok(mn.includes("登錄摘要，不是經文原句") && mn.includes("出家規範的發露程序與現代人際道歉須分開"), "mirror note cites limitations + summary label");
    await tap(page, '[data-act="part"][data-v="closing"]');
    const badFigs = await page.evaluate(() => [...document.querySelectorAll('[data-el="closing"] figure.rh-quote')].filter(f => { const c = f.querySelector("figcaption")?.innerText || ""; return !c.includes("登錄摘要，不是經文原句") || !(c.includes("MN 61:") || c.includes("T01") || c.includes("T23")); }).length);
    eq(badFigs, 0, "every closing quote cites witness + locator + summary label");
    const ctext = await page.locator('[data-el="closing"]').innerText();
    ok(ctext.includes(T1442_ERRATUM) && !ctext.includes("《根本說一切有部毘奈耶》卷24"), "closing shows vol25 per X-1 erratum with registry vol24 noted");
    ok(ctext.includes("登錄摘要，非經文逐字；措辭以原文為準") && !ctext.includes("傾去多水餘留少許"), "closing differences summary labelled, no invented T1442 original wording");
    ok(ctext.includes("ṭhapetvā、chaḍḍetvā、nikkujjitvā、ukkujjitvā") && ctext.includes("瀉留少水、盡瀉棄、覆著地、發令仰") && ctext.includes("留少水、瀉盡、傾側、覆地"), "closing shows MN61/MA14 originals and the T1442 registry summary, each in its place");
    ok(ctext.includes("提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質"), "closing shows story vessel quote");
    await ctx.close();
  }
  // ---- GAP 3: >= 4.5:1 text contrast in BOTH light and dark themes
  for (const theme of ["light", "dark"]) {
    const { page, ctx } = await open({ width: 390, height: 844 }, `?theme=${theme}`);
    const checkContrast = label => page.evaluate(() => {
      const parse = s => { const m = s && s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
      const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const blend = (top, bot) => { const a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1]; };
      const bgOf = el => {
        const layers = [];
        for (let cur = el; cur; cur = cur.parentElement) {
          const c = parse(getComputedStyle(cur).backgroundColor);
          if (c && c[3] > 0) layers.push(c);
          if (c && c[3] >= 0.999) break;
        }
        let acc = [255, 255, 255, 1];
        for (let i = layers.length - 1; i >= 0; i--) acc = blend(layers[i], acc);
        return acc;
      };
      const root = document.querySelector(".rh");
      const vis = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[hidden]");
      const bad = [];
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        if (!n.nodeValue.trim()) continue;
        const e = n.parentElement;
        if (!e || e.closest("svg") || e.closest("style") || !vis(e)) continue;
        const fg = parse(getComputedStyle(e).color);
        const bg = bgOf(e);
        if (!fg) continue;
        const l1 = lum(fg), l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 4.5) bad.push(`${e.tagName}.${e.className}:${ratio.toFixed(2)}:${n.nodeValue.trim().slice(0, 10)}`);
      }
      return bad;
    });
    eq(await checkContrast(`${theme} vessel start`), [], `${theme} vessel start: contrast >= 4.5:1`);
    for (let i = 0; i < 4; i++) await tap(page, '[data-act="tilt"]');
    eq(await checkContrast(`${theme} vessel end`), [], `${theme} vessel end: contrast >= 4.5:1`);
    await tap(page, '[data-act="part"][data-v="mirror"]');
    eq(await checkContrast(`${theme} mirror`), [], `${theme} mirror: contrast >= 4.5:1`);
    await tap(page, '[data-act="part"][data-v="closing"]');
    eq(await checkContrast(`${theme} closing`), [], `${theme} closing: contrast >= 4.5:1`);
    await ctx.close();
  }
  eq(errors, [], "zero console / page errors");
  console.log(`RAHULA_E2E_PASS checks=${checks} shots=${SHOTS}`);
} catch (e) {
  console.error("RAHULA_E2E_FAIL", e.message, errors.slice(0, 5));
  process.exitCode = 1;
} finally { await browser.close(); srv.close(); }
