// Browser e2e for the "tracks" stage (chromium only). Self-contained harness; no network.
// Run: node tests/v2/tracks/e2e.mjs   (SHOTS_DIR overrides the screenshot folder)
import * as pwm from "playwright";
import { mkdirSync } from "node:fs";
import { startServer } from "./server.mjs";
import { FORBIDDEN } from "./forbidden.mjs";
import scene from "../../../content/scenes/tracks.scene.mjs";
import { CLUE_AT, VB } from "../../../runtime/stages/tracks.art.mjs";
import { CLAIMS, R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-tracks";
mkdirSync(SHOTS, { recursive: true });
const claim = [...R9_CORE_CLAIMS, ...CLAIMS].find(c => c.id === "C00-007-R9-01");

let passed = 0, failed = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) { passed++; return; }
  failed++; failures.push(name + (detail ? " :: " + detail : ""));
  console.log("FAIL", name, detail);
}

const { port, close } = await startServer();
const URL_ = (q = "") => `http://127.0.0.1:${port}/tests/v2/tracks/harness.html${q}`;
const browser = await pick(pwm).launch();
const VIEWPORTS = [[320, 640], [390, 844], [1440, 900]];

async function open(vp, { q = "", reduced = false, errors } = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, reducedMotion: reduced ? "reduce" : "no-preference", hasTouch: vp[0] < 900, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("requestfailed", r => errors.push("requestfailed: " + r.url()));
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.__tkReady);
  return { ctx, page };
}
const settle = async page => { await page.waitForFunction(() => !document.querySelector(".tk-root[data-walking]"), null, { timeout: 4000 }); };
const st = page => page.evaluate(() => window.__tk.store.getState().game);
const root = page => page.locator(".tk-root");
const sel = { back: '[data-act="back"]', ahead: '[data-act="ahead"]', conclude: '[data-act="conclude"]', reset: '[data-act="reset"]', clue: "[data-clue-btn]" };
async function tap(page, k) { await page.locator(sel[k]).tap ? await page.locator(sel[k]).click() : 0; }

async function visibleText(page) {
  return page.evaluate(() => {
    const r = document.querySelector(".tk-root"); if (!r) return "";
    const c = r.cloneNode(true);
    c.querySelectorAll("[data-literal],svg,[hidden]").forEach(n => n.remove());
    return c.textContent.replace(/\s+/g, " ");
  });
}
async function auditText(page, label) {
  const t = await visibleText(page);
  for (const re of FORBIDDEN) check(`${label}: forbidden term absent ${re}`, !re.test(t), t.match(re)?.[0]);
}

// ---------------------------------------------------------------- measuring helpers
async function controlRects(page) {
  return page.evaluate(() => [...document.querySelectorAll(".tk-root button")].filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden").map(b => {
    const r = b.getBoundingClientRect();
    return { name: b.getAttribute("data-act") || (b.hasAttribute("data-clue-btn") ? "clue" : "?"), x: r.x, y: r.y, w: r.width, h: r.height, disabled: b.disabled };
  }));
}
async function auditComfort(page, label) {
  const small = await page.evaluate(() => {
    const out = [];
    const r = document.querySelector(".tk-root");
    const walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (el.closest("svg") || el.closest("[hidden]") || !el.getClientRects().length) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 28) out.push(el.className + ":" + fs + ":" + n.textContent.trim().slice(0, 12));
    }
    return out;
  });
  check(`${label}: comfort text >= 28px`, small.length === 0, small.slice(0, 4).join("|"));
  const rects = await controlRects(page);
  const bad = rects.filter(r => r.w < 55.5 || r.h < 55.5);
  check(`${label}: comfort controls >= 56x56`, bad.length === 0, JSON.stringify(bad.slice(0, 3)));
  return { small, bad };
}
async function auditOverlap(page, label) {
  // centre the stage in the viewport first so a sticky comfort bar is not (legitimately) on top of it
  await page.evaluate(() => document.querySelector("[data-window]").scrollIntoView({ block: "center" }));
  const rects = await controlRects(page);
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    const hit = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    check(`${label}: boxes of ${a.name} and ${b.name} do not overlap`, !hit);
  }
  for (const key of Object.keys(sel)) {
    const loc = page.locator(sel[key]);
    if (!(await loc.count()) || !(await loc.isVisible())) continue;
    if (key === "clue") await loc.evaluate(el => el.scrollIntoView({ block: "center" })); else await loc.scrollIntoViewIfNeeded();
    const ok = await loc.evaluate((el, k) => {
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return !!top && (top === el || el.contains(top));
    }, key);
    check(`${label}: elementFromPoint at centre of ${key} is that control`, ok);
  }
}

// ================================================================ 1. tap flow at three widths
for (const vp of VIEWPORTS) {
  const errors = [];
  const { ctx, page } = await open(vp, { errors });
  const L = `tap@${vp[0]}`;
  check(`${L}: static fallback removed after mount, stage mounted`, (await page.locator("[data-static]").count()) === 0 && (await root(page).count()) === 1);
  check(`${L}: starts at the beginning, nothing concluded`, (await st(page)).pos === 0);
  check(`${L}: the scene invite is shown (labeled) as the first caption`, (await page.locator("[data-caption]").innerText()).includes(scene.invite));
  check(`${L}: bubble has a role`, (await page.locator("[data-bubble]").getAttribute("role")) === "note");
  check(`${L}: invite thought visible`, /大象/.test(await page.locator("[data-thought]").innerText()));
  check(`${L}: modern labels visible`, (await page.locator(".tk-label").allInnerTexts()).join("|") === scene.labels.join("|"));
  check(`${L}: no horizontal scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  check(`${L}: clue button hidden at the start`, !(await page.locator(sel.clue).isVisible()));
  check(`${L}: back disabled at the start`, await page.locator(sel.back).isDisabled());

  // premature conclusion at the start
  await page.locator(sel.conclude).click();
  check(`${L}: early conclusion held`, (await st(page)).verdict === "held" && await page.locator("[data-chip]").isVisible());
  check(`${L}: closing hidden while held`, await page.locator("[data-closing]").isHidden());

  let g;
  const names = ["大足跡", "高處摩擦", "牙痕", "折枝"];
  const poses = ["crouch", "lookup", "lookup", "lookup"];
  for (let i = 0; i < 4; i++) {
    await page.locator(sel.ahead).click();
    await settle(page);
    check(`${L}: arrived at clue ${names[i]}`, (await st(page)).pos === i + 1);
    check(`${L}: clue button visible`, await page.locator(sel.clue).isVisible());
    if (i > 0) check(`${L}: mark clue button aria-label tags the Pali list (${names[i]})`, ((await page.locator(sel.clue).getAttribute("aria-label")) || "").includes("巴利本列舉"));
    const before = await page.locator("[data-chip]").isVisible();
    check(`${L}: no chip before looking closely (${names[i]})`, !before);
    await page.locator(sel.clue).click();
    g = await st(page);
    {
      const geo = await page.evaluate(() => { const w = document.querySelector("[data-window]").getBoundingClientRect(), b = document.querySelector(".tk-clue").getBoundingClientRect(); return { w: { x: w.x, y: w.y, width: w.width, height: w.height }, b: { x: b.x, y: b.y, width: b.width, height: b.height } }; });
      const at = CLUE_AT[["prints", "scrape", "tusk", "branch"][i]];
      const cx = geo.w.x + at.x / VB.w * geo.w.width, cy = geo.w.y + at.y / VB.h * geo.w.height;
      const covered = cx > geo.b.x && cx < geo.b.x + geo.b.width && cy > geo.b.y && cy < geo.b.y + geo.b.height;
      check(`${L}: inspect button does not cover the clue (${names[i]})`, !covered, JSON.stringify({ cx, cy, b: geo.b }));
      if (i > 0) check(`${L}: mark ${names[i]} is above the tracker's head`, at.y < 230);
    }
    check(`${L}: inspect ${names[i]} -> stance inspect`, g.stance === "inspect" && g.inspected.includes(["prints", "scrape", "tusk", "branch"][i]));
    check(`${L}: pose ${poses[i]}`, (await page.locator(".tk-person").getAttribute("data-pose")) === poses[i]);
    check(`${L}: lens open`, (await page.locator("[data-lens]").getAttribute("data-open")) === "1");
    check(`${L}: thought stays 還不能確定 at ${names[i]}`, await page.locator("[data-chip]").isVisible() && (await page.locator("[data-chip]").innerText()) === "還不能確定");
    check(`${L}: other-elephants art only at the footprints`, (await page.locator("[data-other]").isVisible()) === (i === 0));
    const cap = await page.locator("[data-caption]").innerText();
    check(`${L}: caption names the clue and is labeled`, cap.startsWith("現代改編／示意") && cap.includes("細看"), cap);
    if (i > 0) check(`${L}: mark caption tags the Pali list (${names[i]})`, cap.includes("巴利本列舉"), cap);
    if (i > 0) check(`${L}: separate-witnesses note shown at the marks (${names[i]})`, (await page.locator("[data-lit]").innerText()).includes(scene.ui.separateNote));
    else check(`${L}: no separate-witnesses note at the shared footprint`, !(await page.locator("[data-lit]").innerText()).includes(scene.ui.separateNote));
    const lit = await page.locator("[data-lit-body] [data-literal]").allInnerTexts();
    check(`${L}: literal reason shown (${names[i]})`, i === 0 ? lit.some(t => t.includes("其他母象也可能留下這些痕跡")) : lit.some(t => t.includes("MN27:10.1–23明列高處摩擦、牙痕、折枝與三類母象")) && lit.some(t => t.includes("MA146 T01.656c12–26")), lit.join("|"));
    check(`${L}: notebook tag pinned with 暫`, await page.locator(`[data-note="${["prints", "scrape", "tusk", "branch"][i]}"] .stamp`).isVisible());
    await auditText(page, `${L} inspect ${i}`);
    // try to conclude here
    await page.locator(sel.conclude).click();
    g = await st(page);
    check(`${L}: conclusion at ${names[i]} is held, tracker still inspecting`, g.verdict === "held" && g.stance === "inspect");
    check(`${L}: closing still hidden at ${names[i]}`, await page.locator("[data-closing]").isHidden());
    if (vp[0] === 390) await page.screenshot({ path: `${SHOTS}/tap-${i + 1}-${["prints", "scrape", "tusk", "branch"][i]}.png`, fullPage: false });
    // stand up via the same control
    await page.locator(sel.clue).click();
    check(`${L}: stand again`, (await st(page)).stance === "stand");
  }

  // going back to re-look is harmless
  await page.locator(sel.back).click(); await settle(page);
  g = await st(page);
  check(`${L}: back re-looks, notebook intact`, g.pos === 3 && g.inspected.length === 4 && g.verdict === null);
  check(`${L}: caption says back is harmless`, (await page.locator("[data-caption]").innerText()).includes("不會改變任何事"));
  await page.locator(sel.ahead).click(); await settle(page);

  // the elephant
  await page.locator(sel.ahead).click(); await settle(page);
  g = await st(page);
  check(`${L}: elephant reached, seen`, g.pos === 5 && g.seen === true);
  check(`${L}: clue button hidden at the clearing`, !(await page.locator(sel.clue).isVisible()));
  check(`${L}: elephant caption is labeled modern adaptation`, (await page.locator("[data-caption]").innerText()).startsWith("現代改編／示意"));
  check(`${L}: ahead disabled and focus not lost`, await page.locator(sel.ahead).isDisabled());
  check(`${L}: elephant note on, no 暫 stamp on it`, await page.locator('[data-note="seen"] .name').isVisible() && (await page.locator('[data-note="seen"] .stamp').count()) === 0);
  if (vp[0] === 390) await page.screenshot({ path: `${SHOTS}/tap-5-elephant.png` });
  await page.locator(sel.conclude).click();
  g = await st(page);
  check(`${L}: conclusion settles only with the elephant in view`, g.verdict === "settled");
  await page.locator("[data-closing]").waitFor({ state: "visible" });
  const closingText = await page.locator("[data-closing]").innerText();
  for (const h of ["你看到的", "經文說的", "模型的限制"]) check(`${L}: closing heading ${h}`, closingText.includes(h));
  check(`${L}: limits are the registry limitations literally`, (await page.locator('[data-closing] [data-literal="limitations"]').innerText()) === claim.limitations);
  check(`${L}: closing cites both witnesses with title/locator`, closingText.includes("《中部》第27經〈象跡喻小經〉") && closingText.includes("MN27:2–27") && closingText.includes("《中阿含》第146經〈象跡喻經〉") && closingText.includes("T01 no.26, 656a14–658a28"));
  check(`${L}: closing says the early try was held`, closingText.includes("還不能確定"));
  check(`${L}: closing quotes carry the summary-not-scripture label`, closingText.includes("登錄摘要，不是經文原句"));
  check(`${L}: closing statement quote includes the not-the-endpoint clause`, closingText.includes("四禪也不是修行終點"));
  const supItems = await page.evaluate(() => [...document.querySelectorAll('[data-closing] [data-literal="support"]')].map(el => el.closest("li") ? el.closest("li").textContent : ""));
  check(`${L}: closing support list has one item per witness`, supItems.length === scene.witnessesShown.length, JSON.stringify(supItems));
  for (const wId of scene.witnessesShown) {
    const supQuote = scene.quotes.find(x => x.witness === wId && x.field === "support");
    const supItem = supItems.find(t => t.includes(supQuote.snippet));
    check(`${L}: closing support item prints literal evidence code + support field (${wId})`, !!supItem && supItem.includes(`證據 ${wId}`) && supItem.includes(`（${supQuote.field}）`) && supItem.includes(scene.ui.summaryLabel), supItem || "");
  }
  const limitsText = await page.locator('[data-col="limits"]').innerText();
  check(`${L}: limits column cites a witness with its locator`, limitsText.includes("《中部》第27經〈象跡喻小經〉") && limitsText.includes("MN27:2–27") && limitsText.includes("《中阿含》第146經〈象跡喻經〉"), limitsText.slice(0, 160));
  await auditText(page, `${L} closing`);
  if (vp[0] === 390) await page.screenshot({ path: `${SHOTS}/tap-6-closing.png`, fullPage: true });
  await auditOverlap(page, `${L} closing`);

  // reset
  await page.locator(sel.reset).click();
  check(`${L}: reset does not animate a walk back`, await page.evaluate(() => !document.querySelector(".tk-root").hasAttribute("data-walking") && document.querySelector(".tk-person").getAttribute("data-walk") === "0"));
  check(`${L}: reset has its own caption, announced`, (await page.locator("[data-caption]").innerText()) === scene.ui.captions.reset && (await page.evaluate(() => window.__tk.announced.at(-1))) === scene.ui.captions.reset);
  await settle(page);
  g = await st(page);
  check(`${L}: reset returns to the start with an empty notebook`, g.pos === 0 && g.inspected.length === 0 && g.verdict === null && (await page.locator('[data-note][data-on="1"]').count()) === 0);
  check(`${L}: closing hidden after reset`, await page.locator("[data-closing]").isHidden());
  const hist = await page.evaluate(() => window.__tk.store.getState().history);
  check(`${L}: history kept across reset`, hist.length > 10 && hist.some(h => h.type === "RESET"));
  check(`${L}: announcements were made`, (await page.evaluate(() => window.__tk.announced.length)) > 8);
  check(`${L}: zero console errors`, errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 2. keyboard-only full flow
{
  const errors = [];
  const { ctx, page } = await open([390, 844], { errors });
  const focusTo = async key => {
    for (let i = 0; i < 20; i++) {
      const hit = await page.evaluate(s => document.activeElement && document.activeElement.matches(s), sel[key]);
      if (hit) return true;
      await page.keyboard.press("Tab");
    }
    return false;
  };
  const kb = async (key, how = "Enter") => { const ok = await focusTo(key); check(`kbd: can reach ${key}`, ok); await page.keyboard.press(how); };
  await kb("ahead"); await settle(page);
  check("kbd: Enter on ahead walks", (await st(page)).pos === 1);
  await kb("clue", "Space");
  check("kbd: Space on clue inspects", (await st(page)).stance === "inspect");
  await kb("conclude", "Enter");
  check("kbd: conclude held", (await st(page)).verdict === "held");
  await kb("clue", "Enter");
  check("kbd: stand", (await st(page)).stance === "stand");
  for (let i = 0; i < 4; i++) { await kb("ahead", i % 2 ? "Space" : "Enter"); await settle(page); }
  check("kbd: reached the elephant", (await st(page)).pos === 5);
  const active = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-act"));
  const onCaption = await page.evaluate(() => document.activeElement && document.activeElement.hasAttribute("data-caption"));
  check("kbd: focus moved to the caption (not to another action) when ahead became disabled", onCaption, String(active));
  await page.keyboard.press("Enter"); await page.keyboard.press("Enter"); await page.keyboard.press("Space");
  check("kbd: six Enters in a row do NOT settle the conclusion", (await st(page)).verdict === null && (await st(page)).pos === 5);
  await kb("conclude", "Enter");
  check("kbd: conclusion settled only by deliberately reaching the conclude button", (await st(page)).verdict === "settled");
  await kb("back", "Enter"); await settle(page);
  check("kbd: back works with keyboard", (await st(page)).pos === 4);
  await kb("reset", "Enter"); await settle(page);
  check("kbd: reset works", (await st(page)).pos === 0);
  const tabOrder = await page.evaluate(() => [...document.querySelectorAll(".tk-root button")].filter(b => !b.disabled && b.getClientRects().length).map(b => b.getAttribute("data-act") || "clue"));
  check("kbd: tab order is back, ahead, conclude, reset", tabOrder.join(",") === "ahead,conclude,reset" || tabOrder.join(",") === "back,ahead,conclude,reset", tabOrder.join(","));
  check("kbd: every control is a real button with an accessible name", await page.evaluate(() => [...document.querySelectorAll(".tk-root button")].every(b => b.tagName === "BUTTON" && (b.innerText.trim() || b.getAttribute("aria-label")))));
  check("kbd: zero console errors", errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 3. comfort mode (+ mutation negative)
for (const vp of VIEWPORTS) {
  const errors = [];
  const { ctx, page } = await open(vp, { q: "?comfort=1", errors });
  const L = `comfort@${vp[0]}`;
  check(`${L}: html.comfort active`, await page.evaluate(() => document.documentElement.classList.contains("comfort")));
  const steps = ["ahead", "clue", "conclude", "clue", "ahead", "clue", "ahead", "clue", "ahead", "clue", "ahead", "conclude"];
  let idx = 0;
  for (const s of steps) {
    await page.locator(sel[s]).click();
    await settle(page);
    idx++;
    await auditComfort(page, `${L} step${idx}`);
    await auditOverlap(page, `${L} step${idx}`);
    if (vp[0] === 390 && (idx === 3 || idx === 12)) await page.screenshot({ path: `${SHOTS}/comfort-${idx}.png`, fullPage: true });
  }
  // camera does not move in comfort: no transition, no animation
  const motion = await page.evaluate(() => {
    const layer = document.querySelector(".tk-layer");
    const walk = document.querySelector(".tk-person");
    return { dur: getComputedStyle(layer).transitionDuration, anim: getComputedStyle(document.querySelector(".p-chest")).animationName, walking: walk.getAttribute("data-walk"), elAnim: getComputedStyle(document.querySelector(".el-ear")).animationName };
  });
  check(`${L}: no camera transition`, /^0s(, 0s)*$/.test(motion.dur), motion.dur);
  check(`${L}: no idle animation`, motion.anim === "none" && motion.elAnim === "none", JSON.stringify(motion));
  check(`${L}: never walking`, motion.walking === "0");
  await auditText(page, `${L}`);
  check(`${L}: zero console errors`, errors.length === 0, errors.join("|"));

  if (vp[0] === 390) {
    // mutation negative 1: a 40px control must be detected
    await page.addStyleTag({ content: "html.comfort .tk-btn{min-height:40px!important;height:40px!important} html.comfort .tk-clue{width:40px!important;height:40px!important}" });
    const r = await auditComfortQuiet(page);
    check("mutation: a 40px control is detected by the comfort audit", r.bad.length > 0, JSON.stringify(r.bad.slice(0, 2)));
    await ctx.close();
    // R-3 style check: tiny fixed font must not shrink the controls (min sizes hold on their own)
    const c2 = await open(vp, { q: "?comfort=1", errors: [] });
    await c2.page.addStyleTag({ content: "html.comfort .tk-btn{font-size:12px!important;padding:0!important}" });
    await c2.page.locator(sel.ahead).click(); await settle(c2.page);
    const rects = await controlRects(c2.page);
    check("comfort: controls keep >= 56px even with a tiny font and no padding", rects.every(x => x.h >= 55.5 && x.w >= 55.5), JSON.stringify(rects.filter(x => x.h < 55.5)));
    // mutation negative 2: remove the min-height rule itself (tiny font, no padding) -> must be detected
    await c2.page.addStyleTag({ content: "html.comfort .tk-btn{min-height:0!important;min-width:0!important}" });
    const r2 = await auditComfortQuiet(c2.page);
    check("mutation: removing the 56px rule is detected", r2.bad.length > 0, JSON.stringify(r2.bad.slice(0, 2)));
    await c2.ctx.close();
  } else await ctx.close();
}
async function auditComfortQuiet(page) {
  const rects = await controlRects(page);
  return { bad: rects.filter(r => r.w < 55.5 || r.h < 55.5) };
}

// ================================================================ 3b. comfort as lifecycle object {on} (no html class), like elephant e2e
for (const on of [false, true]) {
  const errors = [];
  const { ctx, page } = await open([390, 844], { q: on ? "?comfortObj=1" : "?comfortObj=0", errors });
  const L = `comfortObj-${on ? "on" : "off"}`;
  check(`${L}: harness passes a lifecycle-shaped comfort object`, await page.evaluate(o => { const c = window.__tk.ctx.comfort; return !!c && typeof c === "object" && c.on === o; }, on));
  check(`${L}: no html comfort class from the object flag alone`, !(await page.evaluate(() => document.documentElement.classList.contains("comfort"))));
  await page.locator(sel.ahead).click();
  if (on) {
    check(`${L}: ahead does not start walking (no walk timer)`, !(await page.evaluate(() => document.querySelector(".tk-root").hasAttribute("data-walking"))) && (await page.locator(".tk-person").getAttribute("data-walk")) === "0");
    await auditComfort(page, L);
    await page.locator(sel.clue).click();
    await page.locator(sel.conclude).click();
    check(`${L}: conclusion held with no reaction animation`, (await st(page)).verdict === "held" && (await page.locator(".tk-person").getAttribute("data-react")) === "");
    const dur = await page.evaluate(() => getComputedStyle(document.querySelector(".tk-layer")).transitionDuration);
    check(`${L}: no camera transition`, /^0s(, 0s)*$/.test(dur), dur);
  } else {
    check(`${L}: ahead really walks when comfort is off`, await page.evaluate(() => document.querySelector(".tk-root").hasAttribute("data-walking") && document.querySelector(".tk-person").getAttribute("data-walk") === "1"));
    await settle(page);
    await page.locator(sel.clue).click();
    await page.locator(sel.conclude).click();
    check(`${L}: held reaction runs when comfort is off`, (await page.locator(".tk-person").getAttribute("data-react")) === "shake");
    await page.waitForTimeout(1000);
  }
  check(`${L}: zero console errors`, errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 4. normal mode: overlap + sizes at every station
for (const vp of VIEWPORTS) {
  const errors = [];
  const { ctx, page } = await open(vp, { errors });
  const L = `normal@${vp[0]}`;
  for (let pos = 0; pos <= 5; pos++) {
    if (pos > 0) { await page.locator(sel.ahead).click(); await settle(page); }
    await auditOverlap(page, `${L} pos${pos}`);
    const rects = await controlRects(page);
    check(`${L} pos${pos}: controls >= 44px`, rects.every(r => r.h >= 43.5 && r.w >= 43.5), JSON.stringify(rects.filter(r => r.h < 43.5 || r.w < 43.5)));
    if (pos >= 1 && pos <= 4) { await page.locator(sel.clue).click(); await auditOverlap(page, `${L} pos${pos} inspecting`); await page.locator(sel.clue).click(); }
  }
  check(`${L}: zero console errors`, errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 5. reduced motion
{
  const errors = [];
  const { ctx, page } = await open([390, 844], { reduced: true, errors });
  await page.locator(sel.ahead).click();
  const walking = await page.evaluate(() => document.querySelector(".tk-root").hasAttribute("data-walking"));
  const m = await page.evaluate(() => ({ dur: getComputedStyle(document.querySelector(".tk-layer")).transitionDuration, chest: getComputedStyle(document.querySelector(".p-chest")).animationName, blink: getComputedStyle(document.querySelector(".p-eye")).animationName, tf: document.querySelector(".tk-layer.fg").style.transform }));
  check("reduced: no walking state or camera tween", !walking && /^0s(, 0s)*$/.test(m.dur), JSON.stringify(m));
  check("reduced: idle animations off", m.chest === "none" && m.blink === "none", JSON.stringify(m));
  check("reduced: camera still moved (instantly)", /translate\(-560px/.test(m.tf), m.tf);
  await page.locator(sel.clue).click();
  check("reduced: poses still change", (await page.locator(".tk-person").getAttribute("data-pose")) === "crouch");
  await page.locator(sel.conclude).click();
  check("reduced: no reaction animation attribute", (await page.locator(".tk-person").getAttribute("data-react")) === "");
  check("reduced: zero console errors", errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 6. motion mode really animates (positive control)
{
  const errors = [];
  const { ctx, page } = await open([390, 844], { errors });
  const idle = await page.evaluate(() => ({ chest: getComputedStyle(document.querySelector(".p-chest")).animationName, blink: getComputedStyle(document.querySelector(".p-eye")).animationName, ear: getComputedStyle(document.querySelector(".el-ear")).animationName }));
  check("motion: idle breathing, blink and ear animation run", idle.chest !== "none" && idle.blink !== "none" && idle.ear !== "none", JSON.stringify(idle));
  await page.locator(sel.ahead).click();
  check("motion: walking state set while the camera travels", await page.evaluate(() => document.querySelector(".tk-root").hasAttribute("data-walking") && document.querySelector(".tk-person").getAttribute("data-walk") === "1"));
  await page.locator(sel.ahead).click();
  await page.waitForTimeout(100);
  await settle(page);
  check("motion: walking ends", await page.evaluate(() => document.querySelector(".tk-person").getAttribute("data-walk") === "0"));
  await page.locator(sel.conclude).click();
  check("motion: head shake reaction on held conclusion", (await page.locator(".tk-person").getAttribute("data-react")) === "shake");
  await page.waitForTimeout(1000);
  check("motion: reaction clears", (await page.locator(".tk-person").getAttribute("data-react")) === "");
  check("motion: zero console errors", errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 7. audio: off by default, captions when on
{
  const errors = [];
  let { ctx, page } = await open([390, 844], { errors });
  await page.locator(sel.ahead).click(); await settle(page); await page.locator(sel.clue).click(); await page.locator(sel.conclude).click();
  check("audio off: nothing played, no sound captions", (await page.evaluate(() => window.__tk.audioPlayed.length)) === 0 && !/（.+聲.*）/.test(await page.locator("[data-caption]").innerText()));
  await ctx.close();
  ({ ctx, page } = await open([390, 844], { q: "?audio=1", errors }));
  await page.locator(sel.ahead).click(); await settle(page);
  const stepSpec = await page.evaluate(() => window.__tk.audioPlayed.at(-1));
  check("audio on: step sound played", stepSpec && stepSpec.kind === "step");
  await page.locator(sel.clue).click();
  const cap = await page.locator("[data-caption]").innerText();
  check("audio on: sound has a visible caption", /（.+）$/.test(cap), cap);
  check("audio on: caption announced", (await page.evaluate(() => window.__tk.announced.at(-1))) === cap);
  await page.locator(sel.conclude).click();
  check("audio on: held sound played with caption", (await page.evaluate(() => window.__tk.audioPlayed.at(-1).kind)) === "held" && /（.+）$/.test(await page.locator("[data-caption]").innerText()));
  check("audio: zero console errors", errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 8. dispose leaves no nodes, timers or listeners
{
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => {
    const timers = new Set(), rafs = new Set(), listeners = new Map();
    const st = window.setTimeout, ct = window.clearTimeout, si = window.setInterval, ci = window.clearInterval, raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame;
    window.setTimeout = (fn, ms, ...a) => { const id = st(() => { timers.delete(id); fn(...a); }, ms); timers.add(id); return id; };
    window.clearTimeout = id => { timers.delete(id); return ct(id); };
    window.setInterval = (fn, ms, ...a) => { const id = si(fn, ms, ...a); timers.add(id); return id; };
    window.clearInterval = id => { timers.delete(id); return ci(id); };
    window.requestAnimationFrame = fn => { const id = raf(t => { rafs.delete(id); fn(t); }); rafs.add(id); return id; };
    window.cancelAnimationFrame = id => { rafs.delete(id); return caf(id); };
    const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
    const key = (t, type, fn, o) => { let m = listeners.get(t); if (!m) listeners.set(t, m = new Map()); return [m, type + "|" + (typeof o === "object" ? !!o.capture : !!o) , fn]; };
    EventTarget.prototype.addEventListener = function (type, fn, o) {
      if (fn) { let m = listeners.get(this); if (!m) listeners.set(this, m = new Set()); m.add(type + "|" + (typeof o === "object" ? !!o?.capture : !!o) + "|" + (fn.__id ||= Math.random())); }
      return add.call(this, type, fn, o);
    };
    EventTarget.prototype.removeEventListener = function (type, fn, o) {
      const m = listeners.get(this); if (m && fn) m.delete(type + "|" + (typeof o === "object" ? !!o?.capture : !!o) + "|" + fn.__id);
      return rem.call(this, type, fn, o);
    };
    window.__leak = () => {
      let live = 0;
      for (const [t, m] of listeners) { if (t instanceof Node && !t.isConnected) continue; live += m.size; }
      return { timers: timers.size, rafs: rafs.size, listeners: live };
    };
  });
  const page = await ctx.newPage();
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(URL_("?auto=0"));
  await page.waitForFunction(() => window.__tkReady);
  check("dispose: static content intact before mount (no JS storyboard stays readable)", (await page.locator("[data-static]").count()) === 1 && (await page.locator(".tk-root").count()) === 0);
  const base = await page.evaluate(() => window.__leak());
  await page.evaluate(() => window.__tk.mountView());
  const mounted = await page.evaluate(() => window.__leak());
  await page.locator(sel.ahead).click(); // walking timer pending
  await page.locator(sel.conclude).click(); // reaction timer pending
  const busy = await page.evaluate(() => window.__leak());
  check("dispose: view really starts timers while walking (positive control)", busy.timers > base.timers, JSON.stringify({ base, busy }));
  await page.evaluate(() => window.__tk.unmountView());
  const after = await page.evaluate(() => window.__leak());
  check("dispose: no timers left", after.timers === base.timers, JSON.stringify({ base, after }));
  check("dispose: no rAF left", after.rafs === base.rafs);
  check("dispose: no document/window/connected listeners left", after.listeners === base.listeners, JSON.stringify({ base, mounted, after }));
  check("dispose: no nodes left", (await page.locator(".tk-root").count()) === 0 && (await page.locator("style[data-tracks-style]").count()) === 0);
  await page.waitForTimeout(1200);
  check("dispose: nothing throws afterwards", errors.length === 0, errors.join("|"));
  await page.evaluate(() => window.__tk.store.dispatch({ type: "LOOK_AHEAD" }));
  check("dispose: store events after dispose touch nothing", (await page.locator(".tk-root").count()) === 0 && errors.length === 0);
  await page.evaluate(() => window.__tk.mountView());
  check("dispose: can mount again", (await page.locator(".tk-root").count()) === 1 && (await page.locator(sel.clue).count()) === 1);
  check("dispose: remount reflects the store state", (await page.locator(".tk-root").getAttribute("data-pos")) === String((await st(page)).pos) && (await st(page)).pos === 2);
  await page.evaluate(() => window.__tk.unmountView());
  const after2 = await page.evaluate(() => window.__leak());
  check("dispose: second cycle also clean", after2.timers === base.timers && after2.listeners === base.listeners, JSON.stringify(after2));
  await ctx.close();
}

// ================================================================ 8b. above the fold: verb control and stage visible together
for (const comfort of [false, true]) {
  const errors = [];
  const { ctx, page } = await open([390, 844], { q: comfort ? "?comfort=1" : "", errors });
  const L = `fold${comfort ? "-comfort" : ""}@390x844`;
  const measure = async label => {
    const r = await page.evaluate(() => {
      const q = s => document.querySelector(s).getBoundingClientRect();
      const a = q('[data-act="ahead"]'), w = q("[data-window]"), c = document.querySelector(".tk-clue"), cr = c && c.getClientRects().length ? c.getBoundingClientRect() : null;
      return { ahead: { top: a.top, bottom: a.bottom }, win: { top: w.top, bottom: w.bottom }, clue: cr && { top: cr.top, bottom: cr.bottom }, ih: innerHeight, sy: scrollY };
    });
    check(`${L} ${label}: 再往前看 fully inside the first screen (bottom ${Math.round(r.ahead.bottom)} <= ${r.ih})`, r.ahead.top >= 0 && r.ahead.bottom <= r.ih, JSON.stringify(r));
    check(`${L} ${label}: stage fully visible with the verb control`, r.win.top >= 0 && r.win.bottom <= r.ih, JSON.stringify(r));
    if (comfort) check(`${L} ${label}: stage does not run under the control bar`, r.win.bottom <= r.ahead.top + 1, JSON.stringify(r));
    if (r.clue) check(`${L} ${label}: clue button visible in the first screen`, r.clue.top >= 0 && r.clue.bottom <= r.ih, JSON.stringify(r));
    check(`${L} ${label}: page did not need scrolling`, r.sy === 0, String(r.sy));
  };
  await measure("start");
  for (let pos = 1; pos <= 5; pos++) {
    await page.locator(sel.ahead).click(); await settle(page);
    await measure(`pos${pos}`);
    if (pos <= 4) { await page.locator(sel.clue).click(); await measure(`pos${pos} inspecting`); await page.locator(sel.conclude).click(); await measure(`pos${pos} held`); await page.locator(sel.clue).click(); }
  }
  await page.locator(sel.conclude).click(); await measure("settled");
  const gap = await page.evaluate(() => { const l = document.querySelector(".tk-labels").getBoundingClientRect(), b = document.querySelector("[data-bubble]").getBoundingClientRect(); return b.top - l.bottom; });
  check(`${L}: no big empty gap between the label chips and the bubble (${Math.round(gap)}px)`, gap < 40, String(gap));
  check(`${L}: zero console errors`, errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 8c. closing 你看到的 is conditional
{
  const errors = [];
  const { ctx, page } = await open([390, 844], { errors });
  await page.locator(sel.ahead).click(); await settle(page);
  await page.locator(sel.clue).click(); await page.locator(sel.clue).click();
  for (let i = 0; i < 4; i++) { await page.locator(sel.ahead).click(); await settle(page); }
  await page.locator(sel.conclude).click();
  const t = await page.locator("[data-closing]").innerText();
  check("closing: no early try -> no head-shake sentence", !t.includes("搖") && t.includes(scene.ui.sawTriedNot), t.slice(0, 120));
  check("closing: lists only the clue that was looked at", t.includes("你細看過的痕跡：大足跡。"));
  await page.locator(sel.reset).click();
  await page.locator(sel.conclude).click();
  await page.locator(sel.ahead).click(); await settle(page);
  for (let i = 0; i < 4; i++) { await page.locator(sel.ahead).click(); await settle(page); }
  await page.locator(sel.conclude).click();
  const t2 = await page.locator("[data-closing]").innerText();
  check("closing: early try -> head-shake sentence, nothing inspected", t2.includes(scene.ui.sawTried) && t2.includes(scene.ui.sawNone), t2.slice(0, 200));
  check("closing: zero console errors", errors.length === 0, errors.join("|"));
  await ctx.close();
}

// ================================================================ 9. stage visuals present (no empty art)
{
  const errors = [];
  const { ctx, page } = await open([390, 844], { errors });
  const parts = await page.evaluate(() => ({ elephant: !!document.querySelector(".el-ear") && !!document.querySelector(".el-trunk"), person: ["p-head", "p-torso", "p-leg-f", "p-leg-b", "p-arm-f", "p-eye"].every(c => !!document.querySelector("." + c)), layers: document.querySelectorAll(".tk-layer").length, svgLabel: document.querySelector(".tk-svg").getAttribute("aria-label") }));
  check("art: elephant, tracker, 4 layers present", parts.elephant && parts.person && parts.layers === 4, JSON.stringify(parts));
  check("art: stage svg is labeled as modern adaptation", /現代改編／示意/.test(parts.svgLabel));
  await page.screenshot({ path: `${SHOTS}/start-390.png`, fullPage: true });
  await ctx.close();
}

await browser.close();
await close();
console.log(`\ntracks e2e: ${passed} passed, ${failed} failed`);
if (failed) { console.log(failures.join("\n")); process.exit(1); }
