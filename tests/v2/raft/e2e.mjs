// Chromium end-to-end for the raft stage. Run: node tests/v2/raft/e2e.mjs   (SHOTS_DIR overrides screenshot dir)
import * as pwm from "playwright";
import { mkdirSync } from "node:fs";
import { startServer } from "./server.mjs";
import scene from "../../../content/scenes/raft.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-raft";
mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0;
const check = (name, cond, extra = "") => { if (cond) pass++; else { fail++; console.log("FAIL:", name, extra); } };
const srv = await startServer();
const browser = await pick(pwm).launch();
const SIZES = [[320, 640], [390, 844], [1440, 900]];

async function open(size, { comfort = false, reduced = false, sound = false, comfortObj = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, reducedMotion: reduced ? "reduce" : "no-preference", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.errors = [];
  page.on("console", m => { if (m.type() === "error") page.errors.push(m.text()); });
  page.on("pageerror", e => page.errors.push(e.message));
  const q = [comfort && "comfort", reduced && "reduced", sound && "sound", comfortObj === null ? false : "comfortObj=" + (comfortObj ? "1" : "0")].filter(Boolean).join("&");
  await page.goto(srv.url + "/tests/v2/raft/harness.html" + (q ? "?" + q : ""));
  await page.waitForFunction(() => window.__ready && document.querySelector(".raft-root.is-styled"));
  return { ctx, page };
}
const game = page => page.evaluate(() => window.__raft.store.getState().game);
const vis = page => page.evaluate(() => [...document.querySelectorAll(".raft-root button, .raft-root a")].filter(n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !n.closest("[hidden]"); }).map(n => n.dataset.act || n.dataset.hit || n.textContent.trim()));
const click = (page, sel) => page.locator(sel).first().click();
const caption = page => page.locator(".raft-caption").innerText();

// In-page audit: sizes, text, overlap. Returns violation strings.
const AUDIT = comfort => {
  const bad = [];
  const els = [...document.querySelectorAll(".raft-root button, .raft-root a")].filter(n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !n.closest("[hidden]"); });
  const min = comfort ? 56 : 44;
  const name = n => n.dataset.act || n.dataset.hit || n.textContent.trim().slice(0, 8);
  const rects = els.map(n => {
    n.scrollIntoView({ block: "center", inline: "center" });
    const r = n.getBoundingClientRect();
    if (r.width < min - 0.5 || r.height < min - 0.5) bad.push("small " + name(n) + " " + r.width.toFixed(1) + "x" + r.height.toFixed(1));
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!top || !(top === n || n.contains(top))) bad.push("covered " + name(n));
    return { l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY };
  });
  rects.forEach((r, i) => rects.forEach((s, j) => { if (j > i && r.l < s.r - 0.5 && s.l < r.r - 0.5 && r.t < s.b - 0.5 && s.t < r.b - 0.5) bad.push("overlap " + name(els[i]) + "/" + name(els[j])); }));
  if (comfort) {
    const walker = document.createTreeWalker(document.querySelector(".raft-root"), NodeFilter.SHOW_TEXT);
    let t;
    while ((t = walker.nextNode())) {
      if (!t.textContent.trim() || t.parentElement.closest("svg") || t.parentElement.closest("[hidden]")) continue;
      const fs = parseFloat(getComputedStyle(t.parentElement).fontSize);
      if (fs < 27.99) bad.push("text " + fs + " " + t.textContent.trim().slice(0, 12));
    }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push("horizontal scroll");
  return bad;
};
const audit = (page, comfort) => page.evaluate(AUDIT, comfort);

const PIECES = ["grass-1", "wood-1", "grass-2", "wood-2", "grass-3", "wood-3"];

async function fullTapFlow(page, label, comfort, finish) {
  let bad;
  bad = await audit(page, comfort); check(label + " audit start " + bad, bad.length === 0, bad);
  check(label + " first screen has invite and stage", (await page.locator(".raft-invite").isVisible()) && (await page.locator(".raft-stage").isVisible()));
  // sources reachable at start
  await click(page, '[data-act="sources"]');
  check(label + " sources open at start", await page.locator(".raft-sources").isVisible());
  bad = await audit(page, comfort); check(label + " audit sources open " + bad, bad.length === 0, bad);
  await click(page, '[data-act="sources"]');
  // early push: gentle, no progress
  await click(page, '[data-act="push"]');
  check(label + " early push stays in build", (await game(page)).phase === "build");
  check(label + " early push caption mentions gaps", (await caption(page)).includes("縫隙"));
  check(label + " no set-down/carry buttons before shore", !(await vis(page)).some(a => /carry|setdown/.test(a)), JSON.stringify(await vis(page)));
  // gather via direct taps on pieces (every piece is a button on the stage)
  for (const p of PIECES.slice(0, 5)) await click(page, `[data-hit="${p}"]`);
  check(label + " five gathered", (await game(page)).gathered.length === 5);
  bad = await audit(page, comfort); check(label + " audit mid-gather " + bad, bad.length === 0, bad);
  check(label + " bind not offered before all gathered", !(await vis(page)).includes("bind"));
  await click(page, '[data-act="gather"]');
  check(label + " all six gathered", (await game(page)).gathered.length === 6);
  check(label + " loose hits hidden after gather", (await page.locator(".raft-hit:visible").count()) === 0);
  await click(page, '[data-act="push"]');
  check(label + " push with gaps still in build", (await game(page)).phase === "build");
  for (let i = 0; i < 3; i++) { await click(page, '[data-act="bind"]'); }
  check(label + " lashed three", (await game(page)).lashed === 3);
  bad = await audit(page, comfort); check(label + " audit bound " + bad, bad.length === 0, bad);
  await click(page, '[data-act="push"]');
  check(label + " crossing begins", (await game(page)).phase === "cross");
  const labels = [];
  for (let i = 0; i < 6; i++) { labels.push(await page.locator('[data-act="paddle"]').innerText()); if (i === 2) { bad = await audit(page, comfort); check(label + " audit crossing " + bad, bad.length === 0, bad); } await click(page, '[data-act="paddle"]'); }
  check(label + " paddle labels alternate hands/feet", labels.join() === ["用手划水", "用腳蹬水", "用手划水", "用腳蹬水", "用手划水", "用腳蹬水"].join(), labels.join());
  check(label + " arrived at shore", (await game(page)).phase === "shore");
  check(label + " four choices visible", (await vis(page)).filter(a => /carry|setdown/.test(a)).length === 4);
  check(label + " literal question shown", (await page.locator(".raft-quote").innerText()).includes("他想念筏的幫助，是否該從此頂在頭上或扛在肩上？"));
  bad = await audit(page, comfort); check(label + " audit shore " + bad, bad.length === 0, bad);
  await finish();
  bad = await audit(page, comfort); check(label + " audit closing " + bad, bad.length === 0, bad);
  const cl = await page.locator(".raft-closing").innerText();
  check(label + " closing has three columns", ["你看到的", "經文說的", "模型的限制"].every(h => cl.includes(h)));
  check(label + " closing quotes literal limitation", cl.includes("虛構渡河模型不是水域安全指南") && cl.includes("連法尚須放下，何況非法"));
  check(label + " no console errors", page.errors.length === 0, page.errors.join("|"));
}

for (const size of SIZES) for (const comfort of [false, true]) {
  const tag = `${size[0]}${comfort ? "c" : "n"}`;
  const { ctx, page } = await open(size, { comfort });
  await fullTapFlow(page, tag + " tap/carry-head", comfort, async () => {
    await click(page, '[data-act="carry-head"]');
    const g = await game(page);
    check(tag + " carry head state", g.phase === "walk" && g.choice === "carry" && g.how === "head");
    check(tag + " burden posture on figure", (await page.locator(".fig").getAttribute("data-burden")) === "head");
    if (size[0] === 390 && !comfort) { await page.waitForTimeout(600); await page.screenshot({ path: SHOTS + "/e2e-carry-walking-390.png" }); }
    await page.locator(".raft-closing").scrollIntoViewIfNeeded();
  });
  if (size[0] === 390) await page.screenshot({ path: SHOTS + `/e2e-closing-${comfort ? "comfort" : "normal"}-390.png`, fullPage: true });
  // retry: back to shore, other choice, then reset
  await click(page, '[data-act="repick"]');
  check(tag + " repick returns to shore keeping crossing", (await game(page)).phase === "shore");
  await click(page, '[data-act="setdown-water"]');
  const g2 = await game(page);
  check(tag + " set down in water", g2.choice === "setdown" && g2.how === "water");
  check(tag + " light posture after set-down", (await page.locator(".fig").getAttribute("data-burden")) === "none");
  const hist = await page.evaluate(() => JSON.stringify(window.__raft.replay(window.__raft.stage, window.__raft.store.getState().history)) === JSON.stringify(window.__raft.store.getState().game));
  check(tag + " replay reproduces state", hist);
  await click(page, '[data-act="reset"]');
  const g3 = await game(page);
  check(tag + " reset restores initial", g3.phase === "build" && g3.gathered.length === 0 && g3.lashed === 0);
  check(tag + " reset shows loose pieces again", (await page.locator(".raft-hit:visible").count()) === 6);
  check(tag + " sources viewed recorded", (await page.evaluate(() => window.__raft.store.getState().sources.viewed.length)) === 2);
  await ctx.close();
}

// ---- keyboard-only full flow (390 normal), real Tab order, Enter and Space ----
{
  const { ctx, page } = await open([390, 844]);
  const focusSel = async sel => {
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      if (await page.evaluate(s => document.activeElement && document.activeElement.matches(s), sel)) return true;
    }
    return false;
  };
  const kb = async (sel, key = "Enter") => { const ok = await focusSel(sel); check("kb can reach " + sel, ok); if (ok) await page.keyboard.press(key); };
  await kb('[data-hit="grass-1"]');
  check("kb gather via Enter", (await game(page)).gathered.length === 1);
  // after the activated button vanished focus must stay inside the stage controls (not on body)
  check("kb focus kept after hit hidden", await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body && !!document.activeElement.closest(".raft-root")));
  for (let i = 0; i < 5; i++) await kb('[data-act="gather"]', i % 2 ? "Space" : "Enter");
  check("kb all gathered", (await game(page)).gathered.length === 6);
  for (let i = 0; i < 3; i++) await kb('[data-act="bind"]', "Space");
  await kb('[data-act="push"]');
  for (let i = 0; i < 6; i++) await kb('[data-act="paddle"]', i % 2 ? "Space" : "Enter");
  check("kb reached shore", (await game(page)).phase === "shore");
  await kb('[data-act="setdown-shore"]');
  const g = await game(page);
  check("kb set down on shore", g.phase === "walk" && g.how === "shore");
  await kb('[data-act="repick"]');
  await kb('[data-act="carry-shoulder"]', "Space");
  check("kb carry shoulder", (await game(page)).how === "shoulder");
  await kb('[data-act="sources"]');
  check("kb sources panel", await page.locator(".raft-sources").isVisible());
  check("kb no console errors", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}

// ---- abandoning before crossing is impossible, even by forging events ----
{
  const { ctx, page } = await open([390, 844]);
  const same = await page.evaluate(() => {
    const r = window.__raft, s0 = r.store.getState();
    for (const e of [{ type: "CARRY", how: "head" }, { type: "SETDOWN", where: "shore" }, { type: "SETDOWN", where: "water" }, { type: "REPICK" }]) r.store.dispatch(e);
    return r.store.getState() === s0;
  });
  check("forged abandon events leave store state identical (build)", same);
  await ctx.close();
}

// ---- comfort mutation negative: a 40px control must be detected ----
{
  const { ctx, page } = await open([390, 844], { comfort: true });
  let bad = await audit(page, true);
  check("comfort baseline clean", bad.length === 0, bad);
  await page.addStyleTag({ content: 'html.comfort .raft-btn[data-act="reset"]{min-height:40px!important;height:40px!important;min-width:40px!important;width:40px!important;padding:0!important}' });
  bad = await audit(page, true);
  check("mutation: 40px control is detected", bad.some(b => b.startsWith("small reset")), JSON.stringify(bad));
  await page.reload(); await page.waitForFunction(() => window.__ready);
  await page.addStyleTag({ content: 'html.comfort body .raft-root, html.comfort body .raft-root *{font-size:16px!important}' });
  bad = await audit(page, true);
  check("mutation: 16px text is detected in comfort", bad.some(b => b.startsWith("text 16")), JSON.stringify(bad.slice(0, 3)));
  await ctx.close();
}

// ---- burdened vs light motion (normal mode) ----
{
  const { ctx, page } = await open([390, 844]);
  await page.evaluate(() => { const d = window.__raft.ctx.dispatch; for (let i = 0; i < 6; i++) d({ type: "GATHER" }); for (let i = 0; i < 3; i++) d({ type: "BIND" }); d({ type: "PUSH_OFF" }); for (let i = 0; i < 6; i++) d({ type: "PADDLE" }); });
  const bodyDur = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".a-body")).animationDuration));
  await click(page, '[data-act="carry-head"]');
  await page.waitForTimeout(250);
  const walkB = await page.locator(".fig").getAttribute("data-pose"), durB = await bodyDur();
  const torsoB = await page.evaluate(() => getComputedStyle(document.querySelector(".j-torso")).transform);
  await click(page, '[data-act="repick"]'); await click(page, '[data-act="setdown-shore"]');
  await page.waitForTimeout(250);
  const durL = await bodyDur();
  const torsoL = await page.evaluate(() => getComputedStyle(document.querySelector(".j-torso")).transform);
  check("figure walks while moving", walkB === "walk");
  check("burdened bob is slower than light bob", durB > durL * 1.5, durB + " vs " + durL);
  check("burdened torso is bent, light torso upright", torsoB !== torsoL, torsoB + " vs " + torsoL);
  await page.waitForFunction(() => document.querySelector(".fig").dataset.pose === "stand", null, { timeout: 12000 });
  check("figure settles to stand after walking (transitionend)", true);
  await page.screenshot({ path: SHOTS + "/e2e-setdown-390.png" });
  check("no console errors (motion)", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}

// ---- reduced motion ----
{
  const { ctx, page } = await open([390, 844], { reduced: true });
  const anim = await page.evaluate(() => [".a-torso", ".eye", ".wv1", ".boat-bob"].map(s => getComputedStyle(document.querySelector(s)).animationName));
  check("reduced motion: loops disabled", anim.every(a => a === "none"), anim.join());
  await page.evaluate(() => { const d = window.__raft.ctx.dispatch; for (let i = 0; i < 6; i++) d({ type: "GATHER" }); for (let i = 0; i < 3; i++) d({ type: "BIND" }); d({ type: "PUSH_OFF" }); for (let i = 0; i < 6; i++) d({ type: "PADDLE" }); d({ type: "CARRY", how: "head" }); });
  check("reduced motion: figure never stuck walking", (await page.locator(".fig").getAttribute("data-pose")) === "stand");
  check("reduced motion: posture still shows burden", (await page.locator(".fig").getAttribute("data-burden")) === "head");
  const tr = await page.evaluate(() => getComputedStyle(document.querySelector(".fig-outer")).transitionDuration);
  check("reduced motion: no gliding", parseFloat(tr) === 0, tr);
  check("reduced motion: no console errors", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}
{ // comfort has no loops either
  const { ctx, page } = await open([390, 844], { comfort: true });
  const anim = await page.evaluate(() => [".a-torso", ".eye", ".wv1", ".cloud"].map(s => getComputedStyle(document.querySelector(s)).animationName));
  check("comfort: no loops (no camera/parallax motion)", anim.every(a => a === "none"), anim.join());
  await ctx.close();
}

// ---- comfort as a lifecycle object {on}: boolean/object normalisation without html.comfort ----
{
  const on = await open([390, 844], { comfortObj: true });
  const shapeOn = await on.page.evaluate(() => ({ comfort: window.__raft.ctx.comfort, htmlClass: document.documentElement.classList.contains("comfort"), raftComfort: document.querySelector(".raft-root").classList.contains("raft-comfort") }));
  check("comfortObj on: ctx is {on:true} with no html comfort class, root is raft-comfort", shapeOn.comfort && shapeOn.comfort.on === true && !shapeOn.htmlClass && shapeOn.raftComfort, JSON.stringify(shapeOn));
  let bad = await audit(on.page, true);
  check("comfortObj on: controls >=56px and text >=28px without html class " + bad, bad.length === 0, bad);
  const animOn = await on.page.evaluate(() => [".a-torso", ".eye", ".wv1", ".cloud"].map(s => getComputedStyle(document.querySelector(s)).animationName));
  check("comfortObj on: loops stopped without html class", animOn.every(a => a === "none"), animOn.join());
  await on.page.evaluate(() => { const d = window.__raft.ctx.dispatch; for (let i = 0; i < 6; i++) d({ type: "GATHER" }); for (let i = 0; i < 3; i++) d({ type: "BIND" }); d({ type: "PUSH_OFF" }); for (let i = 0; i < 6; i++) d({ type: "PADDLE" }); d({ type: "CARRY", how: "head" }); });
  check("comfortObj on: figure never stuck walking", (await on.page.locator(".fig").getAttribute("data-pose")) === "stand");
  check("comfortObj on: no console errors", on.page.errors.length === 0, on.page.errors.join("|"));
  await on.ctx.close();
  const off = await open([390, 844], { comfortObj: false });
  const shapeOff = await off.page.evaluate(() => ({ comfort: window.__raft.ctx.comfort, htmlClass: document.documentElement.classList.contains("comfort"), raftComfort: document.querySelector(".raft-root").classList.contains("raft-comfort") }));
  check("comfortObj off: ctx is {on:false} with no html/raft comfort class", shapeOff.comfort && shapeOff.comfort.on === false && !shapeOff.htmlClass && !shapeOff.raftComfort, JSON.stringify(shapeOff));
  bad = await audit(off.page, false);
  check("comfortObj off: baseline audit clean " + bad, bad.length === 0, bad);
  const animOff = await off.page.evaluate(() => [".a-torso", ".eye", ".wv1", ".cloud"].map(s => getComputedStyle(document.querySelector(s)).animationName));
  check("comfortObj off: loops still run", animOff.some(a => a !== "none"), animOff.join());
  await off.ctx.close();
}

// ---- citations: snake/shore/differs/limit cites show both precise witness locators ----
{
  const { ctx, page } = await open([390, 844]);
  const locs = scene.witnessCards.map(c => c.locator);
  const cites = await page.evaluate(lc => [...document.querySelectorAll(".raft-root blockquote cite")].map(c => c.textContent), locs);
  check("cites: every blockquote cite shows both witness locators", cites.length >= 12 && cites.every(t => locs.every(l => t.includes(l))), cites.join("|"));
  await page.evaluate(() => { const d = window.__raft.ctx.dispatch; for (let i = 0; i < 6; i++) d({ type: "GATHER" }); for (let i = 0; i < 3; i++) d({ type: "BIND" }); d({ type: "PUSH_OFF" }); for (let i = 0; i < 6; i++) d({ type: "PADDLE" }); });
  check("cites: shore reached via dispatch", (await game(page)).phase === "shore");
  const shoreCite = await page.locator('[data-role="shore-quote"] cite').innerText();
  check("cites: shore cite shows both witness locators", locs.every(l => shoreCite.includes(l)), shoreCite);
  await click(page, '[data-act="carry-head"]');
  const closingCites = await page.evaluate(() => [...document.querySelectorAll(".raft-closing blockquote cite")].map(c => c.textContent));
  check("cites: closing differs/limit cites show both witness locators", closingCites.length >= 5 && closingCites.every(t => locs.every(l => t.includes(l))), closingCites.join("|"));
  check("cites: no console errors", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}

// ---- R-03: at the paddling step the stage itself separates the MN22 hands/feet detail from MA200 ----
{
  const { ctx, page } = await open([390, 844]);
  await page.evaluate(() => { const d = window.__raft.ctx.dispatch; for (let i = 0; i < 6; i++) d({ type: "GATHER" }); for (let i = 0; i < 3; i++) d({ type: "BIND" }); d({ type: "PUSH_OFF" }); });
  check("R-03 paddle step: modern note plus differs blockquote (MN22 hands/feet only, MA200 told differently, prefix-first cite)", (await game(page)).phase === "cross" && (await page.locator('[data-role="paddle-note"]').innerText()).includes("手腳划水取自中部本的說法，漢譯本的渡水描述不同") && (await page.locator('[data-role="paddle-differs"]').innerText()).includes("MN 22:13–14稱此岸危險、彼岸安全並明說以手腳努力，MA 200 T01.764b18–c14稱急流深廣且對岸有事，並不逐字相同") && (await page.locator('[data-role="paddle-differs"] cite').innerText()).startsWith("登錄摘要，不是經文原句｜") && (await page.locator('[data-role="paddle-differs"] cite').innerText()).includes("｜C00-004-R9-01｜differences"));
  await ctx.close();
}

// ---- rapid taps, sound off/on with captions ----
{
  const { ctx, page } = await open([390, 844]);
  await page.evaluate(() => { for (let i = 0; i < 30; i++) document.querySelector('[data-act="gather"]') && document.querySelector('[data-act="gather"]').click(); });
  check("rapid gather taps are safe", (await game(page)).gathered.length === 6 && page.errors.length === 0, page.errors.join("|"));
  await page.evaluate(() => { for (let i = 0; i < 20; i++) { const b = document.querySelector('[data-act="bind"]:not([hidden])'); b && b.click(); } });
  check("rapid bind taps capped", (await game(page)).lashed === 3);
  check("sound off: nothing played, no sound line", (await page.evaluate(() => window.__raft.log.audio.length)) === 0 && (await page.locator(".raft-sound").innerText()) === "");
  await ctx.close();
  const s = await open([390, 844], { sound: true });
  await click(s.page, '[data-act="gather"]');
  check("sound on: audio played with visible caption", (await s.page.evaluate(() => window.__raft.log.audio.length)) === 1 && (await s.page.locator(".raft-sound").innerText()).includes("聲音"));
  const ann = await s.page.evaluate(() => window.__raft.log.announces.length);
  check("captions announced through ctx.announce", ann >= 2);
  await s.ctx.close();
}

// ---- dispose leaves nothing behind; static content restored; remount works ----
{
  const { ctx, page } = await open([390, 844]);
  await page.evaluate(() => { const d = window.__raft.ctx.dispatch; d({ type: "GATHER" }); d({ type: "PUSH_OFF" }); });
  const res = await page.evaluate(() => {
    const r = window.__raft, host = document.getElementById("host"), spy = window.__spy;
    const before = { timers: spy.timers.size, rafs: spy.rafs.size };
    r.dispose();
    const keys1 = new Set(spy.listeners.keys());
    const after = { timers: spy.timers.size, rafs: spy.rafs.size };
    const kids = [...host.children].map(n => n.id || n.tagName), links = document.querySelectorAll("[data-raft-css]").length, rootNodes = document.querySelectorAll(".raft-root").length;
    r.mount();
    const added = [...spy.listeners.keys()].filter(k => !keys1.has(k));
    r.dispose();
    const left = [...spy.listeners.keys()].filter(k => !keys1.has(k));
    return { before, after, kids, links, rootNodes, added, left, timersAfterRemount: spy.timers.size + spy.rafs.size };
  });
  check("dispose: no outstanding timers/rAF", res.after.timers === 0 && res.after.rafs === 0, JSON.stringify(res));
  check("view adds no global listeners and leaves none", res.added.length === 0 && res.left.length === 0 && res.timersAfterRemount === 0, JSON.stringify(res));
  check("dispose: view never used timers or rAF at all", res.before.timers === 0 && res.before.rafs === 0, JSON.stringify(res));
  check("dispose: host restored to static content only", res.kids.length === 1 && res.kids[0] === "static-fallback" && res.rootNodes === 0 && res.links === 0, JSON.stringify(res));
  await page.evaluate(() => window.__raft.mount());
  check("remount works after dispose", (await page.locator(".raft-root .raft-stage").count()) === 1);
  check("dispose: no console errors", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}

// ---- two similes as separate segments: snake (observational) before raft (game) ----
{
  const { ctx, page } = await open([390, 844]);
  const roles = ["snake", "snakePoint", "snakeAsk", "snakeDiffers", "snakeLimit"];
  const expected = roles.map(role => { const found = scene.quotes.find(q => q.role === role); return found ? found.snippet : ""; });
  const seg = await page.evaluate(exp => {
    const snakeSec = document.querySelector('section[data-segment="snake"]');
    const raftSec = document.querySelector('section[data-segment="raft"]');
    const bqs = snakeSec ? [...snakeSec.querySelectorAll("blockquote")] : [];
    const all = [...document.querySelectorAll(".raft-root blockquote")];
    const rootEl = document.querySelector(".raft-root");
    const snakeH2 = snakeSec ? snakeSec.querySelector("h2") : null;
    const raftH2 = raftSec ? raftSec.querySelector("h2") : null;
    return {
      order: !!(snakeSec && raftSec && (snakeSec.compareDocumentPosition(raftSec) & Node.DOCUMENT_POSITION_FOLLOWING)),
      snakeControls: snakeSec ? snakeSec.querySelectorAll("button, input").length : -1,
      count: bqs.length,
      roles: bqs.map(b => b.dataset.role || ""),
      textsOk: exp.every((s, i) => !!bqs[i] && bqs[i].textContent.includes(s)),
      snakeBy: snakeSec ? snakeSec.getAttribute("aria-labelledby") : null,
      snakeH2: snakeH2 ? snakeH2.id : null,
      raftBy: raftSec ? raftSec.getAttribute("aria-labelledby") : null,
      raftH2: raftH2 ? raftH2.id : null,
      allKind: all.length > 0 && all.every(b => b.dataset.kind === "summary"),
      citesOk: all.length > 0 && all.every(b => { const c = b.querySelector("cite"); return !!c && c.textContent.trimStart().startsWith("登錄摘要，不是經文原句｜"); }),
      noPhrase: !!rootEl && !rootEl.textContent.includes("經文摘錄") && !document.body.textContent.includes("經文摘錄"),
      scrollWidth: document.documentElement.scrollWidth
    };
  }, expected);
  check("segments: snake section precedes raft section in DOM order", seg.order);
  check("segments: snake section contains zero button/input elements", seg.snakeControls === 0, String(seg.snakeControls));
  check("segments: snake section has exactly five blockquotes with roles in order", seg.count === 5 && seg.roles.join() === roles.join(), seg.roles.join());
  check("segments: snake blockquote texts include the scene snippets", seg.textsOk && expected.every(s => s.length > 0));
  check("segments: each h2 id matches its section aria-labelledby", seg.snakeBy === "raft-snake-h" && seg.snakeH2 === "raft-snake-h" && seg.raftBy === "raft-raft-h" && seg.raftH2 === "raft-raft-h", JSON.stringify(seg));
  check("segments: every blockquote has data-kind summary and a summary cite", seg.allKind && seg.citesOk, JSON.stringify(seg));
  check("segments: the old excerpt phrase appears nowhere in the mounted view", seg.noPhrase);
  check("segments: no horizontal scroll at 390px", seg.scrollWidth <= 390, String(seg.scrollWidth));
  await ctx.close();
}

// ---- variant separation: each witness tagged separately (sources cards, snake locator line, closing support line) ----
{
  const { ctx, page } = await open([390, 844]);
  const cards = scene.witnessCards;
  await click(page, '[data-act="sources"]');
  const src = await page.evaluate(() => [...document.querySelectorAll(".raft-source")].map(dl => ({ text: dl.innerText, href: (dl.querySelector("a") || {}).getAttribute ? dl.querySelector("a").getAttribute("href") : null })));
  check("variants: sources panel has one separate card per witness, each with only its own title+locator", src.length === 2 && src[0].text.includes(cards[0].title) && src[0].text.includes(cards[0].locator) && !src[0].text.includes(cards[1].title) && src[1].text.includes(cards[1].title) && src[1].text.includes(cards[1].locator) && !src[1].text.includes(cards[0].title), JSON.stringify(src));
  check("variants: each source card links to its own witness url", src[0].href === cards[0].url && src[1].href === cards[1].url, JSON.stringify(src));
  await click(page, '[data-act="sources"]');
  const snakeLoc = await page.locator(".raft-snake-loc").innerText();
  check("variants: snake locator line names each witness with its own locator", snakeLoc.includes(cards[0].title) && snakeLoc.includes(cards[0].locator) && snakeLoc.includes(cards[1].title) && snakeLoc.includes(cards[1].locator), snakeLoc);
  await page.evaluate(() => { const d = window.__raft.ctx.dispatch; for (let i = 0; i < 6; i++) d({ type: "GATHER" }); for (let i = 0; i < 3; i++) d({ type: "BIND" }); d({ type: "PUSH_OFF" }); for (let i = 0; i < 6; i++) d({ type: "PADDLE" }); d({ type: "SETDOWN", where: "shore" }); });
  const cite = await page.locator('[data-col="said"] .raft-cite').innerText();
  const supMN = scene.quotes.find(q => q.witness === "E00-MN22").snippet;
  const supMA = scene.quotes.find(q => q.witness === "E00-MA200").snippet;
  check("variants: closing support line tags each witness snippet separately", cite.includes(cards[0].title + "：" + supMN) && cite.includes(cards[1].title + "：" + supMA), cite);
  check("variants: no console errors", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}

// ---- accessibility names + live region (keyboard flow itself is covered above) ----
{
  const { ctx, page } = await open([390, 844]);
  const unnamed = await page.evaluate(() => [...document.querySelectorAll(".raft-root button, .raft-root a")].filter(n => !((n.getAttribute("aria-label") || n.textContent || "").trim())).map(n => n.dataset.act || n.dataset.hit || n.textContent.trim().slice(0, 8) || n.tagName));
  check("a11y: every button/link in the raft view has an accessible name", unnamed.length === 0, unnamed.join());
  await click(page, '[data-act="gather"]');
  const live = await page.evaluate(() => { const el = document.getElementById("live"); return { live: el.getAttribute("aria-live"), role: el.getAttribute("role"), text: el.textContent, caption: document.querySelector(".raft-caption").textContent }; });
  check("a11y: live region (polite/status) announces the current caption", live.live === "polite" && live.role === "status" && live.text.length > 0 && live.text === live.caption, JSON.stringify(live));
  check("a11y: no console errors (names/live)", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}

// ---- R11 triage T03/T14/T15/T16/T18: visible labels in the closing and sound blocks ----
{
  const { ctx, page } = await open([390, 844], { sound: true });
  await page.evaluate(() => { const d = window.__raft.ctx.dispatch; for (let i = 0; i < 6; i++) d({ type: "GATHER" }); for (let i = 0; i < 3; i++) d({ type: "BIND" }); d({ type: "PUSH_OFF" }); for (let i = 0; i < 6; i++) d({ type: "PADDLE" }); });
  check("triage: reached shore via dispatch", (await game(page)).phase === "shore");
  await click(page, '[data-act="carry-head"]');
  const sawText = await page.locator('[data-col="saw"]').innerText();
  check("triage T03/T18: closing saw block visibly labels modern adaptation (carry)", sawText.includes("現代改編／示意") && sawText.includes("這是模型裡的樣子，不是處罰。") && sawText.includes("頂在頭上"), sawText);
  const soundText = await page.locator(".raft-sound").innerText();
  check("triage T16: sound block visibly labels modern adaptation", soundText.includes("（聲音：") && soundText.includes("現代改編／示意：") && soundText.includes("筏壓上來"), soundText);
  const cite = await page.locator('[data-col="said"] .raft-cite').innerText();
  const supMN = scene.quotes.find(q => q.witness === "E00-MN22").snippet;
  const supMA = scene.quotes.find(q => q.witness === "E00-MA200").snippet;
  check("triage T14/T15: support block labels field, summary-not-scripture, snippets and both locators", cite.includes("登錄摘要，不是經文原句") && cite.includes("登錄摘要，非經文逐字") && cite.includes("證據欄 support") && cite.includes(scene.witnessCards[0].title + "：" + supMN) && cite.includes(scene.witnessCards[1].title + "：" + supMA) && cite.includes(scene.witnessCards[0].locator) && cite.includes(scene.witnessCards[1].locator), cite);
  await click(page, '[data-act="repick"]');
  await click(page, '[data-act="setdown-water"]');
  const saw2 = await page.locator('[data-col="saw"]').innerText();
  check("triage T18: closing saw block visibly labels modern adaptation (setdown)", saw2.includes("現代改編／示意") && saw2.includes("肩上空了") && saw2.includes("這是模型裡的樣子，不是處罰。"), saw2);
  const sound2 = await page.locator(".raft-sound").innerText();
  check("triage T16: setdown sound block visibly labels modern adaptation", sound2.includes("現代改編／示意：") && sound2.includes("輕輕放下的一聲"), sound2);
  check("triage: no console errors", page.errors.length === 0, page.errors.join("|"));
  await ctx.close();
}

// ---- a few extra screenshots at 390 (start, gathering, crossing, shore) ----
{
  const { ctx, page } = await open([390, 844]);
  await page.screenshot({ path: SHOTS + "/e2e-1-start-390.png" });
  for (const p of PIECES) await click(page, `[data-hit="${p}"]`);
  await page.waitForTimeout(1500); await page.screenshot({ path: SHOTS + "/e2e-2-gathered-390.png" });
  await click(page, '[data-act="bind"]'); await page.waitForTimeout(1200); await page.screenshot({ path: SHOTS + "/e2e-3-lashing-390.png" });
  await click(page, '[data-act="bind"]'); await click(page, '[data-act="bind"]'); await click(page, '[data-act="push"]');
  await click(page, '[data-act="paddle"]'); await page.waitForTimeout(350); await page.screenshot({ path: SHOTS + "/e2e-4-stroke-390.png" });
  await ctx.close();
}

await browser.close(); await srv.close();
console.log(`raft e2e: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
