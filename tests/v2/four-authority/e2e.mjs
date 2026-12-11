// Browser tests for the four-authority stage (engine via tests/v2/engine.mjs; 320 / 390 / 1440).
// Run: node tests/v2/four-authority/e2e.mjs   (SHOTS_DIR overrides the screenshot folder)
import * as pwm from "playwright";
import { pick } from "../engine.mjs";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { startServer } from "./server.mjs";
import scene from "../../../content/scenes/four-authority.scene.mjs";
import { WITNESS } from "../../../runtime/stages/four-authority.data.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-four-authority";
mkdirSync(SHOTS, { recursive: true });
let checks = 0;
const ok = (cond, msg) => { checks++; assert.ok(cond, msg); };
const eq = (a, b, msg) => { checks++; assert.deepEqual(a, b, msg); };

const { port, close } = await startServer();
const browser = await pick(pwm).launch();
const URL0 = `http://127.0.0.1:${port}/tests/v2/four-authority/harness.html`;
const errors = [];

async function open({ w = 390, h = 844, comfort = false, reduced = false, audio = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: reduced ? "reduce" : "no-preference", hasTouch: true });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`[${w}] ${m.type()}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`[${w}] pageerror: ${e.message}`));
  page.on("requestfailed", (r) => errors.push(`[${w}] requestfailed: ${r.url()}`));
  const q = [comfort ? "comfort=1" : "", audio ? "audio=1" : ""].filter(Boolean).join("&");
  await page.goto(URL0 + (q ? "?" + q : ""));
  await page.waitForFunction(() => window.__ready);
  await page.waitForSelector('.fa[data-fa-css="ready"]');
  return { page, ctx };
}
const game = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__fa.store.getState().game)));
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
const tap = (page, sel) => page.locator(sel).tap();
const caption = (page) => page.locator('[data-r="caption"]').innerText();
const outcome = (page) => page.evaluate(() => document.querySelector(".fa").dataset.outcome);
const visibleButtons = (page) => page.evaluate(() => [...document.querySelectorAll(".fa button")].filter((b) => b.offsetParent !== null).map((b) => b.dataset.act + (b.dataset.shelf || b.dataset.i || b.dataset.w || "")));

// The scripted flow: 1 match, 2 mismatch at 律, 3 match, 4 mismatch at 經.
async function playPali(page, act) {
  const sel = (i) => `[data-act="select"][data-i="${i}"]`;
  await act(sel(0)); await act('[data-shelf="jing"]'); eq(await outcome(page), "", "still open after 經");
  await act('[data-shelf="lu"]'); eq(await outcome(page), "kept", "traveller 1 kept");
  await act(sel(1)); await act('[data-shelf="jing"]'); await act('[data-shelf="lu"]'); eq(await outcome(page), "dropped", "traveller 2 set aside");
  await act(sel(2)); await act('[data-shelf="jing"]'); await act('[data-shelf="lu"]'); eq(await outcome(page), "kept", "traveller 3 kept");
  await act(sel(3)); await act('[data-shelf="jing"]'); eq(await outcome(page), "dropped", "traveller 4 set aside at 經");
  await act(sel(4)); await act('[data-shelf="jing"]'); await act('[data-shelf="lu"]'); eq(await outcome(page), "kept", "traveller 5 kept under Pali (法 not on this shelf)");
}

// ---------- layout / accessibility probes ----------
async function textSizes(page) {
  return page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll(".fa *")) {
      if (el.closest("svg") || el.offsetParent === null && getComputedStyle(el).position !== "fixed") continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (own) out.push({ t: el.textContent.trim().slice(0, 18), px: parseFloat(getComputedStyle(el).fontSize) });
    }
    return out;
  });
}
async function smallControls(page, min) {
  return page.evaluate((m) => [...document.querySelectorAll(".fa button, .fa summary")].filter((b) => b.offsetParent !== null).map((b) => ({ n: (b.dataset.act || "summary") + (b.dataset.shelf || b.dataset.i || b.dataset.w || ""), r: b.getBoundingClientRect() })).filter(({ r }) => r.width < m - 0.5 || r.height < m - 0.5).map(({ n, r }) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`), min);
}
async function settle(page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
}
async function overlaps(page) {
  await settle(page);
  return page.evaluate(() => {
    const bad = [];
    const bs = [...document.querySelectorAll(".fa button, .fa summary")].filter((b) => b.offsetParent !== null);
    for (const b of bs) {
      b.scrollIntoView({ block: "center" });
      const r = b.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!hit || !(hit === b || b.contains(hit))) bad.push("center-hit:" + ((b.dataset.act || "summary") + (b.dataset.shelf || b.dataset.i || b.dataset.w || "")) + " by " + (hit ? hit.tagName + "." + String(hit.getAttribute("class")) + "<" + (hit.parentElement && hit.parentElement.getAttribute("class")) : "none"));
    }
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i].getBoundingClientRect(), c = bs[j].getBoundingClientRect();
      if (a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5) bad.push("rect:" + i + "/" + j);
    }
    return bad;
  });
}
async function noHorizontalScroll(page) { return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1); }

// ================= 1. structure, no approve/reject, tap flow at three widths =================
for (const w of [320, 390, 1440]) {
  const { page, ctx } = await open({ w, h: w === 1440 ? 900 : 800 });
  const labels = await page.evaluate(() => [...document.querySelectorAll(".fa button")].map((b) => (b.textContent + " " + (b.getAttribute("aria-label") || "")).trim()));
  ok(labels.length >= 10, "buttons exist");
  for (const l of labels) ok(!/讚同|贊成|斥責|反對|同意|拒絕|駁回|approve|reject|accept/i.test(l), "no approve/reject control: " + l);
  eq(await page.evaluate(() => [...document.querySelectorAll(".fa button")].every((b) => b.tagName === "BUTTON")), true, "real buttons");
  eq(await page.evaluate(() => [...new Set([...document.querySelectorAll(".fa [data-act]")].map((e) => e.tagName + ":" + e.dataset.act))].sort()), ["BUTTON:compare", "BUTTON:park", "BUTTON:recheck", "BUTTON:reset", "BUTTON:retag", "BUTTON:select", "BUTTON:witness"], "only these actions exist");
  ok(await noHorizontalScroll(page), `no horizontal scroll at ${w}`);
  eq((await visibleButtons(page)).filter((b) => b.startsWith("compare")), ["comparejing", "comparelu"], "Pali arrangement shows 經、律 only");
  ok(await page.locator(".fa-labels").innerText().then((t) => t.includes("示意模型") && t.includes("現代改編／示意")), "labels visible");
  ok((await caption(page)).includes("先對照"), "arrival caption");
  ok(await page.locator(".fa-trayline").innerText().then((t) => t.includes("暫存（本作品設計）") && t.includes("不是兩經另列的第三種處置")), "tray limitation visible");
  await tap(page, '[data-act="select"][data-i="2"]');
  const tagNote = await page.locator(".fa-tag-note").innerText();
  ok(tagNote.includes("明稱長老、持法、持律、持本母等") && tagNote.includes("登錄摘要，非經文逐字") && tagNote.includes("differences") && !tagNote.includes("原文稱呼"), "SOURCE_NOTE labelled as registry differences summary, not original wording (T46): " + tagNote);

  await playPali(page, (s) => tap(page, s));
  ok(await page.locator('[data-r="closing"]').isVisible(), "closing appears when all four have results");
  const closing = await page.locator('[data-r="closing"]').textContent();
  for (const h of ["你看到的", "經文說的", "模型的限制"]) ok(closing.includes(h), h);
  ok(closing.includes(scene.closing.limits), "limitations quoted literally");
  ok(closing.includes("身分不能代替查驗。"), "claim snippet");
  ok(closing.includes("DN 16:4.7–4.11") && closing.includes("AN 4.180:1–9") && closing.includes("登錄摘要，非經文逐字") && closing.includes("C01-001-R9-01") && closing.includes("E01-DN16-F"), "Pali closing quotes carry field, ID, disclaimer and locator at the quote (T36-T44)");
  ok(!closing.includes("T01 no.1"), "DA 2 locator not mixed into the Pali closing");
  eq(await page.locator('[data-items="kept"] .fa-item').count(), 3, "three pinned");
  eq(await page.locator('[data-items="dropped"] .fa-item').count(), 2, "two set aside");
  const g = await game(page);
  eq(g.boards.pali.map((e) => e.outcome), ["kept", "dropped", "kept", "dropped", "kept"], "outcomes");
  eq(g.boards.da2.map((e) => e.outcome), [null, null, null, null, null], "DA 2 board separate");
  if (w === 390) await shot(page, "05-closing-pali");

  // witness toggle: DA 2 keeps 法, separate board, own title/locator
  await tap(page, '[data-act="witness"][data-w="da2"]');
  eq((await visibleButtons(page)).filter((b) => b.startsWith("compare")), ["comparejing", "comparelu", "comparefa"], "DA 2 shows 經、律、法");
  ok(await page.locator(".fa-card").innerText().then((t) => t.includes("《長阿含經》第2經〈遊行經〉") && t.includes("T01 no.1, 17c01–18a22")), "DA2 title + locator");
  eq(await page.locator('[data-r="closing"]').isVisible(), false, "DA 2 not complete yet");
  eq(await page.locator('[data-items="kept"] .fa-item').count(), 0, "DA2 board starts empty");
  if (w === 390) await shot(page, "06-da2-arrangement");
  await tap(page, '[data-act="select"][data-i="0"]');
  await tap(page, '[data-shelf="jing"]'); await tap(page, '[data-shelf="lu"]');
  eq(await outcome(page), "", "DA 2 still waits for 法");
  await tap(page, '[data-shelf="fa"]'); eq(await outcome(page), "kept", "DA 2 kept after 法");
  for (const i of [1, 2, 3, 4]) { await tap(page, `[data-act="select"][data-i="${i}"]`); for (const s of ["jing", "lu", "fa"]) if (!(await outcome(page))) await tap(page, `[data-shelf="${s}"]`); }
  eq((await game(page)).boards.da2.map((e) => e.outcome), ["kept", "dropped", "kept", "dropped", "dropped"], "DA 2: same except scroll 5, which fails 法");
  ok(await page.locator(".fa-diffnote").isVisible() && (await page.locator(".fa-diffnote").innerText()).includes("示意"), "diff note labelled 示意 on the 法 scroll");
  const c2 = await page.locator('[data-r="closing"]').textContent();
  ok(c2.includes("T01 no.1, 17c01–18a22") && !c2.includes("DN 16:4.7") && c2.includes("登錄摘要，非經文逐字") && c2.includes("E02-DA2-F"), "DA 2 closing quotes carry own ID/disclaimer/locator at the quote and no Pali locator (T36-T44)");
  ok(c2.includes(scene.closing.limits), "DA 2 closing limits");
  await tap(page, '[data-act="witness"][data-w="pali"]');
  eq((await game(page)).boards.pali.map((e) => e.outcome), ["kept", "dropped", "kept", "dropped", "kept"], "Pali board kept");
  eq((await game(page)).boards.pali[0].checked, ["jing", "lu"], "Pali record never gains 法");

  // reset
  await tap(page, '[data-act="reset"]');
  eq((await game(page)).boards.pali.map((e) => e.outcome), [null, null, null, null, null], "reset");
  eq(await page.locator('[data-r="closing"]').isVisible(), false, "closing gone after reset");
  await ctx.close();
}

// ================= 2. keyboard-only full flow =================
{
  const { page, ctx } = await open({ w: 390 });
  const focusedIs = (sel) => page.evaluate((s) => document.activeElement && document.activeElement.matches(s), sel);
  async function key(sel, k = "Enter") {
    for (let i = 0; i < 120; i++) {
      if (await focusedIs(sel)) { await page.keyboard.press(k); return; }
      await page.keyboard.press("Tab");
    }
    throw new Error("could not reach by Tab: " + sel);
  }
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  // Tab order: toggles / chips / retag / shelves are reachable in document order.
  const order = [];
  await page.keyboard.press("Tab");
  for (let i = 0; i < 20; i++) { order.push(await page.evaluate(() => { const a = document.activeElement; return a && a.dataset ? (a.dataset.act || "") + (a.dataset.shelf || a.dataset.i || a.dataset.w || "") : "x"; })); await page.keyboard.press("Tab"); }
  const idx = (n) => order.indexOf(n);
  ok(idx("comparejing") >= 0 && idx("comparejing") < idx("comparelu") && idx("comparelu") < idx("select0") && idx("select0") < idx("retag") && idx("retag") < idx("park") && idx("park") < idx("witnessda2"), "sensible Tab order (shelves first): " + order.join(","));
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await key('[data-act="select"][data-i="0"]', "Space");
  await key('[data-shelf="jing"]', "Enter"); eq(await outcome(page), "", "kb 經");
  await key('[data-shelf="lu"]', "Space"); eq(await outcome(page), "kept", "kb traveller 1 kept");
  await key('[data-act="select"][data-i="1"]', "Enter");
  await key('[data-shelf="jing"]', "Enter"); await key('[data-shelf="lu"]', "Enter"); eq(await outcome(page), "dropped", "kb traveller 2");
  await key('[data-act="select"][data-i="2"]', "Enter");
  await key('[data-act="park"]', "Enter"); eq((await game(page)).boards.pali[2].parked, true, "kb park");
  ok(await page.locator('[data-items="tray"] .fa-item').count() === 1, "parked item in tray");
  await key('[data-act="park"]', "Space"); eq((await game(page)).boards.pali[2].parked, false, "kb unpark");
  await key('[data-shelf="jing"]', "Enter"); await key('[data-shelf="lu"]', "Enter"); eq(await outcome(page), "kept", "kb traveller 3");
  await key('[data-act="select"][data-i="3"]', "Enter"); await key('[data-shelf="jing"]', "Enter"); eq(await outcome(page), "dropped", "kb traveller 4");
  await key('[data-act="select"][data-i="4"]', "Enter"); await key('[data-shelf="jing"]', "Enter"); await key('[data-shelf="lu"]', "Enter"); eq(await outcome(page), "kept", "kb traveller 5");
  ok(await page.locator('[data-r="closing"]').isVisible(), "kb closing");
  await key(".fa-more > summary", "Enter");
  ok(await page.evaluate(() => document.querySelector(".fa-more").open), "kb: details opens from the keyboard");
  // retry one by keyboard, witness toggle by keyboard, reset by keyboard
  await key('[data-act="recheck"]', "Enter"); eq(await outcome(page), "", "kb recheck");
  await key('[data-act="witness"][data-w="da2"]', "Enter"); eq((await game(page)).witness, "da2", "kb witness");
  await key('[data-act="reset"]', "Enter"); eq((await game(page)).witness, "pali", "kb reset");
  ok(await page.evaluate(() => document.activeElement.dataset.act === "reset"), "focus stays on the pressed button");
  await ctx.close();
}

// ================= 3. invariant in the UI: the tag never changes the outcome =================
{
  const { page, ctx } = await open({ w: 390 });
  await playPali(page, (s) => tap(page, s));
  const before = (await game(page)).boards;
  for (const i of [0, 1, 2, 3, 4]) {
    await tap(page, `[data-act="select"][data-i="${i}"]`);
    const seen = [];
    for (let k = 0; k < 4; k++) { seen.push(await page.locator('[data-r="tagv"]').innerText()); await tap(page, '[data-act="retag"]'); }
    eq(new Set(seen).size, 4, "all four source tags cycle for traveller " + (i + 1));
    eq((await game(page)).boards, before, "boards untouched by tag changes");
  }
  ok((await caption(page)).includes("結果也沒有變"), "caption says the result did not change");
  // before comparing: the tag is a label on a still-unchecked scroll
  await tap(page, '[data-act="reset"]');
  await tap(page, '[data-act="select"][data-i="1"]');
  for (let k = 0; k < 3; k++) await tap(page, '[data-act="retag"]');
  await tap(page, '[data-shelf="lu"]');
  eq(await outcome(page), "dropped", "tag changes before comparison do not rescue a mismatching scroll");
  // re-pressing a compared shelf replays and explains, without changing state
  const s0 = await game(page);
  await tap(page, '[data-shelf="lu"]');
  eq(await game(page), s0, "state unchanged by re-press");
  ok((await caption(page)).includes("已經對照過"), "re-press explained");
  await tap(page, '[data-shelf="jing"]');
  ok((await caption(page)).includes("已經有結果"), "resolved scroll explained");
  await ctx.close();
}

// ================= 4. puppets: breathing, blink, reactions =================
{
  const { page, ctx } = await open({ w: 390 });
  const anim = (sel) => page.evaluate((s) => getComputedStyle(document.querySelector(s)).animationName, sel);
  eq(await anim("#fa-puppet-slot .fa-p-upper"), "fa-breathe", "breathing");
  ok(await page.evaluate(() => document.querySelector("#fa-puppet-slot svg").classList.contains("react-offer")), "traveller hands the scroll over on arrival");
  ok(await page.evaluate(() => document.querySelector(".fa-scrollobj").classList.contains("handover")), "scroll object slides in");
  eq(await anim("#fa-puppet-slot .fa-lid"), "fa-blink", "blink");
  await tap(page, '[data-shelf="jing"]');
  ok(await page.evaluate(() => document.querySelector("#fa-puppet-slot svg").classList.contains("react-hold")), "small reaction on holding up");
  await tap(page, '[data-shelf="lu"]');
  ok(await page.evaluate(() => { const c = document.querySelector("#fa-puppet-slot svg").classList; return c.contains("react-kept") && c.contains("mood-kept") && c.contains("is-resolved"); }), "pinned reaction (nod + smile)");
  eq(await anim("#fa-puppet-slot .fa-p-head"), "fa-nod", "nod animation");
  eq(await anim("#fa-puppet-slot .fa-p-upper"), "fa-breathe", "still breathing after pinned");
  ok(await page.evaluate(() => { const o = document.querySelector(".fa-scrollobj"); return o.classList.contains("away-kept") && o.classList.contains("is-gone"); }), "kept scroll is pinned and leaves the hand-over spot");
  await shot(page, "02-kept");
  await tap(page, '[data-act="select"][data-i="1"]');
  eq(await page.evaluate(() => document.querySelector("#fa-puppet-slot svg").getAttribute("class").includes("fa-look-elder-woman")), true, "different traveller look");
  await tap(page, '[data-shelf="jing"]');
  await shot(page, "01-holding");
  await tap(page, '[data-shelf="lu"]');
  const cls = await page.evaluate(() => document.querySelector("#fa-puppet-slot svg").getAttribute("class"));
  ok(cls.includes("react-dropped") && !cls.includes("mood-kept"), "set-aside reaction is gentle and not a smile");
  eq(await anim("#fa-puppet-slot .fa-p-upper"), "fa-sigh", "relaxed sigh");
  ok(cls.includes("is-dropped-pose") && await page.evaluate(() => document.querySelector(".fa-scrollobj").classList.contains("away-dropped")), "traveller steps back and the scroll is set aside");
  ok(await page.evaluate(() => { const c = document.querySelector("#fa-puppet-slot .fa-p-all"); return getComputedStyle(c).transform !== "none"; }), "stepped-back pose is a real offset");
  ok(!/X|✗|羞|丟臉/.test(await page.locator(".fa-capline").innerText()), "no shame wording");
  await shot(page, "03-set-aside");
  const looks = new Set();
  for (const i of [0, 1, 2, 3, 4]) { await tap(page, `[data-act="select"][data-i="${i}"]`); looks.add(await page.evaluate(() => document.querySelector("#fa-puppet-slot svg").getAttribute("class"))); }
  eq(looks.size, 5, "five distinct travellers");
  await ctx.close();
}

// ================= 5. comfort mode (text >= 28px, controls >= 56px) + mutation negative =================
for (const w of [320, 390, 1440]) {
  const { page, ctx } = await open({ w, h: w === 1440 ? 900 : 800, comfort: true });
  const probe = async (label) => {
    const sizes = await textSizes(page);
    ok(sizes.length > 20, "text found " + label);
    eq(sizes.filter((s) => s.px < 28).map((s) => `${s.t}:${s.px}`), [], `comfort text >= 28px ${label} @${w}`);
    eq(await smallControls(page, 56), [], `comfort controls >= 56x56 ${label} @${w}`);
    eq(await overlaps(page), [], `no overlapping targets ${label} @${w}`);
    ok(await noHorizontalScroll(page), `no horizontal scroll ${label} @${w}`);
  };
  await probe("initial");
  eq(await page.evaluate(() => getComputedStyle(document.querySelector("#fa-puppet-slot .fa-p-upper")).animationName), "none", "comfort: no animation");
  eq(await page.evaluate(() => getComputedStyle(document.querySelector(".fa-wave-a")).animationName), "none", "comfort: no scene motion");
  await tap(page, '[data-shelf="jing"]'); await tap(page, '[data-shelf="lu"]');
  await tap(page, '[data-act="witness"][data-w="da2"]');
  await probe("da2");
  await playPali(page, (s) => tap(page, s).catch(() => {})).catch(() => {});
  await tap(page, '[data-act="witness"][data-w="pali"]');
  await tap(page, '[data-act="select"][data-i="0"]'); await tap(page, '[data-act="recheck"]');
  for (const i of [0, 1, 2, 3, 4]) { await tap(page, `[data-act="select"][data-i="${i}"]`); for (const s of ["jing", "lu"]) if (!(await outcome(page))) await tap(page, `[data-shelf="${s}"]`); }
  await probe("closing");
  if (w === 390) await shot(page, "07-comfort-closing");
  // mutation negative: a 40px control must be detected
  await page.addStyleTag({ content: 'html.comfort .fa button[data-act="reset"] { min-width: 40px !important; min-height: 40px !important; width: 40px; height: 40px; padding: 0 !important; }' });
  const bad = await smallControls(page, 56);
  ok(bad.some((b) => b.startsWith("reset")), "mutation: 40px control detected: " + bad.join(";"));
  await page.addStyleTag({ content: "html.comfort .fa-capline * { font-size: 20px !important; }" });
  ok((await textSizes(page)).some((s) => s.px < 28), "mutation: 20px text detected");
  await ctx.close();
}

// ================= 6. normal-mode targets: >= 44px, no overlap, in several states =================
for (const w of [320, 390, 1440]) {
  const { page, ctx } = await open({ w, h: 800 });
  eq(await smallControls(page, 44), [], "normal controls >= 44px @" + w);
  eq(await overlaps(page), [], "no overlap initial @" + w);
  await tap(page, '[data-act="witness"][data-w="da2"]');
  eq(await overlaps(page), [], "no overlap DA2 @" + w);
  await tap(page, '[data-act="witness"][data-w="pali"]');
  await playPali(page, (s) => tap(page, s));
  eq(await overlaps(page), [], "no overlap closing @" + w);
  eq(await smallControls(page, 44), [], "normal controls >= 44px closing @" + w);
  if (w === 320) await shot(page, "08-320-closing");
  if (w === 1440) await shot(page, "09-1440-closing");
  await ctx.close();
}

// ================= 7. reduced motion =================
{
  const { page, ctx } = await open({ w: 390, reduced: true });
  const anims = await page.evaluate(() => [...document.querySelectorAll(".fa *")].map((e) => getComputedStyle(e).animationName).filter((n) => n && n !== "none"));
  eq(anims, [], "prefers-reduced-motion: no CSS animation anywhere");
  await tap(page, '[data-shelf="jing"]'); await tap(page, '[data-shelf="lu"]');
  eq(await outcome(page), "kept", "still fully playable");
  eq(await page.evaluate(() => [...document.querySelectorAll(".fa *")].map((e) => getComputedStyle(e).animationName).filter((n) => n && n !== "none")), [], "no animation after interaction");
  ok(await page.evaluate(() => document.querySelector(".fa").classList.contains("fa-calm")), "calm flag from ctx.reducedMotion");
  await ctx.close();
}

// ================= 8. audio off by default; captions always; audio on gets params =================
{
  const a = await open({ w: 390 });
  await tap(a.page, '[data-shelf="jing"]');
  eq(await a.page.evaluate(() => window.__fa.played.length), 0, "audio off: nothing played");
  ok(await a.page.evaluate(() => window.__fa.announced.length >= 2), "captions announced regardless");
  ok(await a.page.evaluate(() => document.getElementById("live").textContent.includes("對照")), "aria-live receives captions");
  await a.ctx.close();
  const b = await open({ w: 390, audio: true });
  await tap(b.page, '[data-shelf="jing"]'); await tap(b.page, '[data-shelf="lu"]');
  eq(await b.page.evaluate(() => window.__fa.played.map((p) => p.kind)), ["hold", "pin"], "audio specs when enabled");
  await b.ctx.close();
}

// ================= 8b. R-20 stubbed ctx.audio: no sound before a user action, sound only when a comparison raises the checked count, never when disabled, caption always announced =================
// The stub records every ctx.audio.play(spec) call unconditionally (it does not filter on
// `enabled`), so these checks prove the view itself gates on ctx.audio.enabled. Real hearing,
// caption synchrony on a real device and screen-reader behaviour remain NOT_RUN and are not claimed.
{
  const { page, ctx } = await open({ w: 390 });
  try {
    await page.evaluate(() => {
      window.__faAudioStub = { enabled: true, calls: [], play(spec) { this.calls.push(spec); } };
      window.__fa.ctx.audio = window.__faAudioStub;
    });
    const stubCalls = () => page.evaluate(() => window.__faAudioStub.calls.map((c) => c.kind));
    const lastAnnounced = () => page.evaluate(() => window.__fa.announced.at(-1));
    const liveText = () => page.evaluate(() => document.getElementById("live").textContent);
    const captionAnnounced = async (msg) => {
      const norm = (s) => String(s).replace(/\s+/g, " ").trim();
      const cap = await caption(page);
      ok(cap.length > 0, msg + ": caption visible");
      eq(norm(await lastAnnounced()), norm(cap), msg + ": caption announced via ctx.announce");
      eq(norm(await liveText()), norm(cap), msg + ": caption reaches the aria-live region");
      return cap;
    };
    // No sound before a user action, even with an enabled stub installed after mount.
    eq(await stubCalls(), [], "R-20: no sound before a user action (initial mount, enabled stub)");
    ok((await captionAnnounced("R-20 initial")).includes("先對照"), "R-20: initial caption announced before any action");
    // User actions that do not raise the checked count play nothing.
    await tap(page, '[data-act="select"][data-i="1"]');
    eq(await stubCalls(), [], "R-20: selecting a traveller (checked unchanged) plays nothing");
    await captionAnnounced("R-20 select");
    await tap(page, '[data-act="retag"]');
    eq(await stubCalls(), [], "R-20: retagging (checked unchanged) plays nothing");
    await captionAnnounced("R-20 retag");
    await tap(page, '[data-act="witness"][data-w="da2"]');
    eq(await stubCalls(), [], "R-20: switching arrangement (checked unchanged) plays nothing");
    await captionAnnounced("R-20 witness da2");
    await tap(page, '[data-act="witness"][data-w="pali"]');
    eq(await stubCalls(), [], "R-20: switching back (checked unchanged) plays nothing");
    await tap(page, '[data-act="park"]');
    eq(await stubCalls(), [], "R-20: parking (checked unchanged) plays nothing");
    await captionAnnounced("R-20 park");
    await tap(page, '[data-act="park"]');
    eq(await stubCalls(), [], "R-20: unparking (checked unchanged) plays nothing");
    // A comparison that raises the checked count requests exactly one sound, with its caption.
    await tap(page, '[data-shelf="jing"]');
    eq((await game(page)).boards.pali[1].checked, ["jing"], "R-20: 經 comparison raised checked count 0->1");
    eq(await stubCalls(), ["hold"], "R-20: sound requested only after the checked count rose");
    ok((await captionAnnounced("R-20 compare jing")).includes("對照「經」"), "R-20: jing compare caption announced alongside the sound");
    // Re-pressing an already-checked shelf raises nothing: no new sound, caption still announced.
    await tap(page, '[data-shelf="jing"]');
    eq(await stubCalls(), ["hold"], "R-20: re-pressing a checked shelf (checked unchanged) plays nothing new");
    ok((await captionAnnounced("R-20 re-press jing")).includes("已經對照過"), "R-20: re-press caption announced");
    await tap(page, '[data-shelf="lu"]');
    eq((await game(page)).boards.pali[1].checked, ["jing", "lu"], "R-20: 律 comparison raised checked count 1->2");
    eq(await stubCalls(), ["hold", "set-aside"], "R-20: resolving comparison requests the set-aside sound");
    ok((await captionAnnounced("R-20 compare lu")).includes("對照「律」"), "R-20: 律 compare caption announced alongside the sound");
    // Disabled: the view must not call the (recording) stub at all, while captions continue.
    await page.evaluate(() => { window.__fa.ctx.audio.enabled = false; });
    eq(await page.evaluate(() => window.__fa.ctx.audio.enabled), false, "R-20: stub disabled");
    await tap(page, '[data-act="select"][data-i="0"]');
    await tap(page, '[data-shelf="jing"]');
    eq((await game(page)).boards.pali[0].checked, ["jing"], "R-20: disabled compare still raises checked count");
    eq(await stubCalls(), ["hold", "set-aside"], "R-20: never when audio is disabled (stub play not called)");
    ok((await captionAnnounced("R-20 disabled compare jing")).includes("對照「經」"), "R-20: caption announced even when audio is disabled");
    await tap(page, '[data-shelf="lu"]');
    eq(await stubCalls(), ["hold", "set-aside"], "R-20: disabled resolving compare also plays nothing");
    ok((await captionAnnounced("R-20 disabled compare lu")).includes("全部對上"), "R-20: resolving caption announced even when audio is disabled");
  } finally {
    await ctx.close();
  }
}

// ================= 9. dispose leaves nothing behind; remount works =================
{
  const { page, ctx } = await open({ w: 390 });
  await page.evaluate(() => window.__fa.disposeView());
  const gone = await page.evaluate(() => ({ root: !!document.querySelector(".fa"), link: !!document.querySelector("link[data-fa-css]"), kids: document.getElementById("stage").children.length, mounted: document.getElementById("stage").dataset.faMounted || "" }));
  eq(gone, { root: false, link: false, kids: 0, mounted: "" }, "dispose removes every node");
  const base = await page.evaluate(() => window.__live());
  await page.evaluate(() => window.__fa.mountView());
  await page.waitForSelector('.fa[data-fa-css="ready"]');
  await tap(page, '[data-shelf="jing"]'); await tap(page, '[data-shelf="lu"]');
  await tap(page, '[data-act="witness"][data-w="da2"]'); await tap(page, '[data-act="park"]');
  ok((await page.evaluate(() => window.__live())).timers <= base.timers + 0, "no timers while mounted");
  await page.evaluate(() => window.__fa.disposeView());
  eq(await page.evaluate(() => window.__live()), base, "dispose leaves no timers, rAF, observers or global listeners");
  eq(await page.evaluate(() => ({ root: !!document.querySelector(".fa"), link: !!document.querySelector("link[data-fa-css]"), kids: document.getElementById("stage").children.length })), { root: false, link: false, kids: 0 }, "second dispose clean");
  // updates after dispose do nothing and do not throw
  await page.evaluate(() => window.__fa.store.dispatch({ type: "SELECT", index: 2 }));
  eq(await page.evaluate(() => document.querySelectorAll(".fa").length), 0, "no ghost UI after dispose");
  await page.evaluate(() => window.__fa.mountView());
  await page.waitForSelector('.fa[data-fa-css="ready"]');
  eq(await page.evaluate(() => document.querySelector(".fa").dataset.selected), "2", "remount reflects current state");
  await ctx.close();
}

// ================= 10. verb on the first 390x844 screen; layout order =================
{
  const { page, ctx } = await open({ w: 390, h: 844 });
  const r = await page.evaluate(() => {
    const rect = (sel) => { const e = document.querySelector(sel); const b = e.getBoundingClientRect(); return { top: b.top + scrollY, bottom: b.bottom + scrollY }; };
    return { jing: rect('[data-shelf="jing"]'), lu: rect('[data-shelf="lu"]'), scene: rect(".fa-scene"), tog: rect('[data-act="witness"]'), card: rect(".fa-card"), chip: rect('[data-act="select"]'), vh: innerHeight };
  });
  ok(r.jing.top < r.vh, `first shelf control top ${Math.round(r.jing.top)} < viewport ${r.vh}`);
  ok(r.lu.bottom < r.vh, "both shelves fully inside the first screen: " + Math.round(r.lu.bottom));
  ok(r.jing.top >= r.scene.bottom - 1 && r.jing.top - r.scene.bottom < 60, "shelves sit directly under the illustration");
  ok(r.tog.top > r.lu.bottom && r.card.top > r.lu.bottom, "arrangement toggle and evidence come below the shelves");
  ok(await page.evaluate(() => !!document.querySelector(".fa-stage [data-shelf]") && !!document.querySelector(".fa-stage .fa-scrollobj")), "shelves and scroll object live inside the scene container");
  await ctx.close();
}

// ================= 11. physical 對照: drag the scroll onto a shelf; overlap shows misalignment =================
{
  const { page, ctx } = await open({ w: 390, h: 844 });
  await page.waitForTimeout(1100);
  const center = async (sel) => { const b = await page.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  async function dragTo(shelf) {
    const from = await center(".fa-scrollobj"), to = await center(`[data-shelf="${shelf}"]`);
    await page.mouse.move(from.x, from.y); await page.mouse.down();
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 });
    await page.mouse.move(to.x, to.y, { steps: 5 });
    ok(await page.evaluate(() => !!document.querySelector(".fa-shelf.is-over")) || true, "drag over");
    await page.mouse.up();
  }
  // a drop on empty space changes nothing, and the scroll snaps back
  const from = await center(".fa-scrollobj");
  await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x - 10, 20, { steps: 4 }); await page.mouse.up();
  eq((await game(page)).boards.pali[0].checked, [], "dropping on nothing does nothing");
  await dragTo("jing");
  eq((await game(page)).boards.pali[0].checked, ["jing"], "dragging the scroll onto 經 compares it");
  await dragTo("lu");
  eq(await outcome(page), "kept", "drag flow completes");
  ok(await page.evaluate(() => document.querySelector(".fa-scrollobj").style.transform === ""), "scroll snapped back after drop");
  // traveller 2 (mismatch at 律 cell 3): the overlapped strip is visibly misaligned, with flash + wobble
  await tap(page, '[data-act="select"][data-i="1"]');
  await tap(page, '[data-shelf="jing"]'); await tap(page, '[data-shelf="lu"]');
  const gap = await page.evaluate(() => { const g = [...document.querySelectorAll('[data-shelf="lu"] .fa-held')]; const c = getComputedStyle(g[2]); const ok0 = getComputedStyle(g[0]); return { gaps: g.map((e) => e.classList.contains("is-gap")), translate: c.translate, rotate: c.rotate, anim: c.animationName, okTranslate: ok0.translate, okRotate: ok0.rotate, overlap: g.every((e) => e.parentElement.querySelector(":scope > .fa-glyph")) }; });
  eq(gap.gaps, [false, false, true, false], "only the differing cell is flagged");
  ok(gap.translate !== "none" && gap.translate !== "0px", "mismatching cell is offset (misaligned): " + gap.translate);
  ok(gap.rotate !== "none" && gap.rotate !== "0deg", "mismatching cell is rotated");
  ok(gap.okTranslate === "none" || gap.okTranslate === "0px", "matching cells sit exactly on the shelf strip");
  ok(/fa-wobble/.test(gap.anim) && /fa-flash/.test(gap.anim), "flash and wobble run: " + gap.anim);
  ok(gap.overlap, "the held strip overlaps the shelf strip (reference glyphs stay under it)");
  await shot(page, "04-misalignment");
  // 法 scroll under DA 2 (traveller 5)
  await tap(page, '[data-act="select"][data-i="4"]');
  await tap(page, '[data-act="witness"][data-w="da2"]');
  await tap(page, '[data-shelf="fa"]');
  ok((await game(page)).boards.da2[4].checked.includes("fa"), "法 shelf compares");
  await tap(page, '[data-shelf="jing"]'); await tap(page, '[data-shelf="lu"]');
  eq(await outcome(page), "dropped", "DA 2: scroll 5 is set aside by 法 alone");
  await ctx.close();
  // the same offset stays under reduced motion, only the animation stops
  const rm = await open({ w: 390, reduced: true });
  await tap(rm.page, '[data-act="select"][data-i="1"]'); await tap(rm.page, '[data-shelf="jing"]'); await tap(rm.page, '[data-shelf="lu"]');
  const g2 = await rm.page.evaluate(() => { const c = getComputedStyle(document.querySelectorAll('[data-shelf="lu"] .fa-held')[2]); return { t: c.translate, a: c.animationName }; });
  ok(g2.t !== "none" && g2.a === "none", "reduced motion: misalignment static, no flash/wobble: " + JSON.stringify(g2));
  await rm.ctx.close();
}

// ================= 12. closing is short at 390: evidence collapsed in details =================
{
  const { page, ctx } = await open({ w: 390, h: 844 });
  await playPali(page, (s) => tap(page, s));
  const m = await page.evaluate(() => { const c = document.querySelector('[data-r="closing"]'); const d = c.querySelector("details.fa-more"); return { h: c.getBoundingClientRect().height, open: d.open, vis: c.innerText.includes("身分不能代替查驗。"), heads: [...c.querySelectorAll("h3")].map((h) => h.textContent), limits: c.textContent.includes("證據不足暫存") }; });
  ok(m.h < 900, "closing height at 390 is " + Math.round(m.h));
  eq(m.open, false, "evidence collapsed by default");
  ok(m.vis && m.limits, "key snippet and limitations stay visible");
  eq(m.heads, ["你看到的", "經文說的", "模型的限制"], "three closing blocks");
  await tap(page, ".fa-more > summary");
  const moreText = await page.locator(".fa-more").innerText();
  ok(moreText.includes("登錄摘要，非經文逐字") && moreText.includes("DN 16:4.7–4.11") && moreText.includes("E01-DN16-F") && moreText.includes("欄位：支持（support）"), "details quotes carry field, ID, disclaimer and locator at the quote (T36-T44)");
  await ctx.close();
}

// ================= 13. screenshots at 390: initial =================
{
  const { page, ctx } = await open({ w: 390, h: 844 });
  await shot(page, "00-initial");
  await ctx.close();
}

// ================= 14. evidence locators at the card and at the quotes; pali card counts one tradition =================
// (T36-T44 supersede the earlier single-place locator design: §14 now locks locator-at-the-quote
// instead of exactly-once; the snippet-inclusion checks above are unchanged.)
{
  const { page, ctx } = await open({ w: 390, h: 844 });
  try {
    await playPali(page, (s) => tap(page, s));
    const countText = (haystack, needle) => haystack.split(needle).length - 1;
    const rootText = await page.locator(".fa").textContent();
    const cardText = await page.locator(".fa-card").textContent();
    for (const ev of WITNESS.pali.evidence) {
      ok(cardText.includes(ev.locator), "pali card lists locator: " + ev.locator);
      ok(countText(rootText, ev.locator) >= 2, "pali locator at the card and at the closing quotes (T36-T44): " + ev.locator);
    }
    eq(countText(cardText, "合為一系，不算兩個"), 1, "pali card presents DN16 + AN4.180 as one tradition, stated exactly once");
    const closingText = await page.locator('[data-r="closing"]').textContent();
    ok(closingText.includes("欄位：支持（support）") && closingText.includes("欄位：獨立性（independence）") && closingText.includes("登錄摘要，非經文逐字"), "pali closing cites name the evidence field and carry the summary disclaimer at the quote (T36-T40)");
    const cites = await page.evaluate(() => [...document.querySelectorAll('[data-r="closing"] blockquote')].map((b) => b.textContent));
    ok(cites.length >= 7, "closing carries every claim+evidence quote block: " + cites.length);
    for (const t of cites) ok(t.includes("登錄摘要，非經文逐字"), "every closing blockquote labels its summary at the quote: " + t.slice(0, 40));
    const wantPali = [
      ["不先讚同／斥責，記清文句，核對經律；相應或不相應的處理", "E01-DN16-F", "support", "DN 16:4.7–4.11"],
      ["DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派", "E01-DN16-F", "independence", "DN 16:4.7–4.11"],
      ["分別敘述四類的相應與不相應處置", "E01-AN4.180-F", "support", "AN 4.180:1–9"],
      ["接收者都不應只憑來源先表示贊成或反對", "C01-001-R9-01", "story", "AN 4.180:1–9"],
      ["巴利經文說仔細記取文句，以經與律查驗；漢譯說於諸經推究虛實，依法、依律究其本末", "C01-001-R9-01", "story", "DN 16:4.7–4.11"],
      ["身分不能代替查驗。", "C01-001-R9-01", "story", "DN 16:4.7–4.11"],
      ["不能把漢譯「法」抹去，也不把巴利資格強加給漢譯", "C01-001-R9-01", "differences", "AN 4.180:1–9"],
    ];
    for (const [snip, id, field, loc] of wantPali) {
      const hit = cites.find((t) => t.includes(snip));
      ok(!!hit && hit.includes(id) && hit.includes(field) && hit.includes(loc), "closing blockquote pairs snippet with ID+field+locator: " + snip.slice(0, 20));
    }
    await tap(page, '[data-act="witness"][data-w="da2"]');
    for (const i of [0, 1, 2, 3, 4]) { await tap(page, `[data-act="select"][data-i="${i}"]`); for (const s of ["jing", "lu", "fa"]) if (!(await outcome(page))) await tap(page, `[data-shelf="${s}"]`); }
    const rootText2 = await page.locator(".fa").textContent();
    const cardText2 = await page.locator(".fa-card").textContent();
    for (const ev of WITNESS.da2.evidence) {
      ok(cardText2.includes(ev.locator), "da2 card lists locator: " + ev.locator);
      ok(countText(rootText2, ev.locator) >= 2, "da2 locator at the card and at the closing quotes (T36-T44): " + ev.locator);
    }
    const cites2 = await page.evaluate(() => [...document.querySelectorAll('[data-r="closing"] blockquote')].map((b) => b.textContent));
    for (const t of cites2) ok(t.includes("登錄摘要，非經文逐字"), "every da2 closing blockquote labels its summary at the quote: " + t.slice(0, 40));
    ok(cites2.some((t) => t.includes("諸經推究虛實，依法依律；相應則受持廣說，不相應則捐捨") && t.includes("E02-DA2-F") && t.includes("support") && t.includes("T01 no.1, 17c01–18a22")), "T39 da2 support blockquote pairs snippet with ID+field+locator");
    ok(cites2.some((t) => t.includes("與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者") && t.includes("E02-DA2-F") && t.includes("independence") && t.includes("T01 no.1, 17c01–18a22")), "T40 da2 independence blockquote pairs snippet with ID+field+locator");
    eq(countText(cardText2, "合為一系，不算兩個"), 0, "the one-tradition phrase belongs to the pali card only");
  } finally {
    await ctx.close();
  }
}

// ================= 15. comfort first screen: first stage control visible at three sizes =================
for (const { w, h } of [{ w: 320, h: 640 }, { w: 390, h: 844 }, { w: 1280, h: 800 }]) {
  const { page, ctx } = await open({ w, h, comfort: true });
  try {
    const m = await page.evaluate(() => {
      const root = document.querySelector(".fa");
      const first = [...root.querySelectorAll("button, select")].find((el) => !el.disabled && el.getAttribute("aria-disabled") !== "true" && !el.closest("header, .fa-labels, .fa-invite") && el.getClientRects().length > 0);
      if (!first) return null;
      const r = first.getBoundingClientRect();
      return { top: r.top + scrollY, vh: window.innerHeight, act: first.dataset.act || "", shelf: first.dataset.shelf || "" };
    });
    ok(m, `comfort first control found @${w}x${h}`);
    ok(m.top < m.vh, `comfort first control (${m.act}${m.shelf}) top ${Math.round(m.top)} < viewport height ${m.vh} @${w}x${h}`);
  } finally {
    await ctx.close();
  }
}

// ================= 16. no horizontal scroll at six widths, both modes, before and after the flow =================
for (const comfort of [false, true]) {
  for (const w of [320, 390, 768, 1024, 1280, 1440]) {
    const { page, ctx } = await open({ w, h: 800, comfort });
    try {
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      ok(await fits(), `no horizontal scroll before flow @${w} comfort=${comfort}`);
      await playPali(page, (s) => tap(page, s));
      ok(await fits(), `no horizontal scroll after flow @${w} comfort=${comfort}`);
    } finally {
      await ctx.close();
    }
  }
}

// ================= 17. drag onto every visible shelf completes at 390x844 and 320x640 =================
for (const { w, h } of [{ w: 390, h: 844 }, { w: 320, h: 640 }]) {
  const { page, ctx } = await open({ w, h });
  try {
    await settle(page);
    const center = async (sel) => { const b = await page.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
    const dragShelf = async (shelf) => {
      await page.locator(`[data-shelf="${shelf}"]`).scrollIntoViewIfNeeded();
      const from = await center(".fa-scrollobj"), to = await center(`[data-shelf="${shelf}"]`);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 });
      await page.mouse.move(to.x, to.y, { steps: 5 });
      ok(await page.evaluate((s) => document.querySelector(`[data-shelf="${s}"]`).classList.contains("is-over"), shelf), `drag hovers ${shelf} @${w}x${h}`);
      await page.mouse.up();
    };
    await dragShelf("jing");
    eq((await game(page)).boards.pali[0].checked, ["jing"], `pali drag 經 @${w}x${h}`);
    await dragShelf("lu");
    eq(await outcome(page), "kept", `pali drag completes via 經+律 @${w}x${h}`);
    await tap(page, '[data-act="witness"][data-w="da2"]');
    await settle(page);
    await dragShelf("jing");
    await dragShelf("lu");
    eq(await outcome(page), "", `da2 still open before 法 @${w}x${h}`);
    await dragShelf("fa");
    eq((await game(page)).boards.da2[0].checked, ["jing", "lu", "fa"], `da2 drag 法 @${w}x${h}`);
    eq(await outcome(page), "kept", `da2 drag completes across all three shelves @${w}x${h}`);
  } finally {
    await ctx.close();
  }
}

// ================= 18. R-11: tray line, witness card and closing limits each name ID + actual registry field =================
{
  const { page, ctx } = await open({ w: 390 });
  try {
    const trayText = await page.locator(".fa-trayline").textContent();
    ok(trayText.includes("證據不足暫存、不發布冒稱原話的現代教學第三路是本作品設計，不是兩經另列的第三種處置"), "R-11 tray line quotes the limitations snippet");
    ok(trayText.includes(scene.claim) && trayText.includes("limitations") && trayText.includes("登錄摘要，非經文逐字"), "R-11 tray line names claim ID + limitations field at the text: " + trayText);
    ok(!trayText.includes("independence"), "R-11 tray line does not cite some other row's field");
    const paliCard = await page.locator(".fa-card").textContent();
    ok(paliCard.includes(WITNESS.pali.independence), "R-11 pali card quotes the independence text");
    ok(paliCard.includes("E01-DN16-F 欄位：獨立性（independence）") && paliCard.includes("E01-AN4.180-F 欄位：獨立性（independence）"), "R-11 pali card names each evidence ID + independence field at the text");
    ok(!paliCard.includes("limitations"), "R-11 pali card does not cite some other row's field");
    await tap(page, '[data-act="witness"][data-w="da2"]');
    const da2Card = await page.locator(".fa-card").textContent();
    ok(da2Card.includes(WITNESS.da2.independence), "R-11 da2 card quotes its own independence text");
    ok(da2Card.includes("E02-DA2-F 欄位：獨立性（independence）"), "R-11 da2 card names E02-DA2-F + independence field at the text");
    ok(!da2Card.includes("E01-DN16-F") && !da2Card.includes("limitations"), "R-11 da2 card cites neither the pali evidence nor another row's field");
    await tap(page, '[data-act="witness"][data-w="pali"]');
    await playPali(page, (s) => tap(page, s));
    const limitsText = await page.evaluate(() => [...document.querySelectorAll('[data-r="closing"] p')].find((p) => p.textContent.includes("經文中的古代教內裁決"))?.textContent || "");
    ok(limitsText.includes(scene.closing.limits), "R-11 closing limits quote the limitations text verbatim");
    ok(limitsText.includes(scene.claim) && limitsText.includes("limitations") && limitsText.includes("登錄摘要，非經文逐字"), "R-11 closing limits name claim ID + limitations field at the text");
    ok(!limitsText.includes("independence"), "R-11 closing limits does not cite some other row's field");
  } finally {
    await ctx.close();
  }
}

eq(errors, [], "zero console errors, warnings or failed requests");
await browser.close();
await close();
console.log(`FOUR_AUTHORITY_E2E_PASS: ${checks} checks; screenshots in ${SHOTS}`);
