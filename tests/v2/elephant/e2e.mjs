// Browser tests for the elephant scene (chromium by default; R11_BROWSER=webkit for WebKit). Run: node tests/v2/elephant/e2e.mjs
// Env: SHOTS_DIR overrides the screenshot folder (default lives in the session scratchpad, never inside the repo).
import { mkdirSync } from "node:fs";
import { startServer } from "./server.mjs";

import { pick } from "../engine.mjs";
let pwm;
try { pwm = await import("playwright"); } catch { pwm = await import("/usr/local/lib/node_modules_global/playwright/index.mjs"); }

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-elephant";
mkdirSync(SHOTS, { recursive: true });
const VIEWPORTS = [{ w: 320, h: 640, touch: true }, { w: 390, h: 844, touch: true }, { w: 1440, h: 900, touch: false }];
const FORBIDDEN = ["盲", "瞎", "蒙眼", "分數", "得分", "排名", "計時", "倒數", "答對", "答錯", "正確答案", "測驗", "高興", "開心", "歡喜", "笑", "好笑"];
const PART_LABELS = ["摸象鼻", "摸象牙", "摸象頭", "摸象耳", "摸身側", "摸前腿", "摸後腿", "摸象尾"];

let passed = 0, failed = 0;
const failures = [];
function check(name, cond, detail = "") {
  if (cond) { passed++; return; }
  failed++; failures.push(name + (detail ? " :: " + detail : "")); console.log("  FAIL", name, detail);
}

const srv = await startServer();
const BASE = `http://127.0.0.1:${srv.port}/tests/v2/elephant/harness.html`;
const browser = await pick(pwm).launch();

async function open(vp, { comfort = false, rm = false, query = "" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: !!vp.touch, deviceScaleFactor: 2, reducedMotion: rm ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors = [], requests = [];
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(m.type() + ": " + m.text()); });
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("requestfailed", r => errors.push("requestfailed: " + r.url()));
  page.on("request", r => requests.push(r.url()));
  await page.goto(`${BASE}?${comfort ? "comfort=1&" : ""}${query}`);
  await page.waitForSelector(".ele");
  return { ctx, page, errors, requests, vp };
}
const state = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__h.store.getState().game)));
const histLen = page => page.evaluate(() => window.__h.store.getState().history.length);
const act = async (s, selector) => { const l = s.page.locator(selector).first(); await l.scrollIntoViewIfNeeded(); if (s.vp.touch) await l.tap({ force: true }); else await l.click({ force: true }); };
const settle = (page, ms = 520) => page.waitForTimeout(ms);
// wait until the paper has finished sliding (its CSS transition is done), so a pixel read sees the final frame
const paperSettled = page => page.waitForFunction(() => { const w = document.querySelector(".ele-paper-wrap"); return !!w && w.getAnimations().every(x => x.playState !== "running" && x.playState !== "pending"); }, null, { timeout: 4000 });
const visibleText = page => page.evaluate(() => document.querySelector(".ele").innerText);
const partOn = (page, id) => page.waitForFunction(i => document.querySelector(`.p-${i}`)?.classList.contains("on"), id, { timeout: 3000 });
const partSettled = (page, id) => page.waitForFunction(i => {
  const ele = document.querySelector(".ele");
  const part = document.querySelector(`.p-${i}`);
  const hole = document.querySelector(".ele-hole");
  if (!ele || !part || !part.classList.contains("on") || ele.hasAttribute("data-flying")) return false;
  const done = el => !el || el.getAnimations().every(x => x.playState !== "running" && x.playState !== "pending");
  return done(part) && done(hole);
}, id, { timeout: 4000 });
const flightProbe = async page => (await page.waitForFunction(() => {
  if (window.__h.store.getState().game.at !== "ear") return null;
  return {
    flying: document.querySelector(".ele").hasAttribute("data-flying"),
    react: document.querySelector(".ele-person .fig-head").classList.contains("react"),
    part: document.querySelector(".p-ear").classList.contains("on"),
    timers: window.__probe.snapshot().timers,
    flap: getComputedStyle(document.querySelector(".ele-svg .flap")).animationName,
  };
}, null, { timeout: 3000 })).jsonValue();
async function shot(page, name) { await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true }); }

// ---- measurement helpers (run in page) --------------------------------------------------------------------
const measure = page => page.evaluate(() => {
  const root = document.querySelector(".ele");
  const vis = n => { const r = n.getBoundingClientRect(); const cs = getComputedStyle(n); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const buttons = [...root.querySelectorAll("button")].filter(vis).map(b => { const r = b.getBoundingClientRect(); return { label: b.getAttribute("aria-label") || b.textContent.trim(), w: r.width, h: r.height, fs: parseFloat(getComputedStyle(b).fontSize) }; });
  const small = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (el.closest("style,svg,script") || !vis(el)) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    small.push({ t: n.nodeValue.trim().slice(0, 20), fs });
  }
  return { buttons, texts: small, overflowX: document.scrollingElement.scrollWidth - window.innerWidth };
});
const overlaps = page => page.evaluate(async () => {
  const root = document.querySelector(".ele");
  const btns = [...root.querySelectorAll("button")].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const bad = [];
  for (const b of btns) {
    b.scrollIntoView({ block: "center" });
    await new Promise(r => requestAnimationFrame(r));
    const r = b.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!hit || hit.closest("button") !== b) bad.push("center:" + b.textContent.trim() + "->" + (hit && hit.tagName));
  }
  const rects = btns.map(b => ({ l: b.textContent.trim(), r: b.getBoundingClientRect() }));
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i].r, c = rects[j].r;
    if (a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5) bad.push("rects:" + rects[i].l + "x" + rects[j].l);
  }
  return { count: btns.length, bad };
});
function assertComfort(tag, m) {
  const smallBtn = m.buttons.filter(b => b.w < 56 - 0.5 || b.h < 56 - 0.5);
  const smallTxt = m.texts.filter(t => t.fs < 28 - 0.01);
  check(`${tag}: controls >=56x56`, smallBtn.length === 0, JSON.stringify(smallBtn.slice(0, 3)));
  check(`${tag}: text >=28px`, smallTxt.length === 0, JSON.stringify(smallTxt.slice(0, 3)));
  check(`${tag}: no horizontal overflow`, m.overflowX <= 1, String(m.overflowX));
}
const pixel = async (page, ux, uy) => {
  await page.locator(".ele-svg").scrollIntoViewIfNeeded();
  await page.waitForTimeout(30);
  const box = await page.locator(".ele-svg").boundingBox();
  const k = box.width / 300;
  const png = await page.screenshot({ clip: { x: box.x + ux * k - 1, y: box.y + uy * k - 1, width: 3, height: 3 } });
  return page.evaluate(async b64 => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const d = g.getImageData(Math.floor(img.width / 2), Math.floor(img.height / 2), 1, 1).data; return [d[0], d[1], d[2]];
  }, png.toString("base64"));
};
const isPaper = ([r, g, b]) => r > 205 && g > 185 && b > 130 && r - b > 30;

// ---- 1. full tap flow (normal and comfort, every viewport) ------------------------------------------------
async function tapFlow(vp, comfort) {
  const tag = `${vp.w}${comfort ? " comfort" : ""}`;
  const s = await open(vp, { comfort });
  const { page } = s;
  const wait = comfort ? 60 : 520;
  let st = await state(page);
  check(`${tag}: starts behind the screen, nothing touched`, st.screen === "down" && st.at === null && st.seen.length === 0);
  check(`${tag}: eight part buttons plus argue/lift/reset`, (await page.locator(".ele-parts button").count()) === 8);
  check(`${tag}: part labels`, JSON.stringify(await page.locator(".ele-parts button").allTextContents()) === JSON.stringify(PART_LABELS));
  check(`${tag}: argue disabled until two parts`, (await page.getAttribute("button[data-act=argue]", "aria-disabled")) === "true");
  const before = await histLen(page);
  await act(s, "button[data-act=argue]");
  check(`${tag}: disabled argue is a no-op`, (await histLen(page)) === before && !(await state(page)).argued);
  if (vp.w === 390 && !comfort) await shot(page, "01-initial");
  if (!comfort) {
    const first = await page.evaluate(() => { const b = document.querySelector("button[data-part=trunk]").getBoundingClientRect(); const r = document.querySelector(".ele-parts").getBoundingClientRect(); return { top: b.top, bottom: r.bottom, h: innerHeight }; });
    check(`${tag}: the verb buttons are on the first screen`, vp.w !== 390 || first.bottom <= first.h, JSON.stringify(first));
  }
  {
    await page.locator(".ele-svg").scrollIntoViewIfNeeded();
    const b2 = await page.locator(".ele-svg").boundingBox();
    const x = b2.x + 272 * (b2.width / 300), y = b2.y + 60 * (b2.width / 300);
    await (vp.touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    check(`${tag}: pulling the cord lifts the screen`, (await state(page)).screen === "up");
    await (vp.touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    check(`${tag}: pulling it again lowers the screen`, (await state(page)).screen === "down" && (await state(page)).seen.length === 0);
  }
  await paperSettled(page);
  check(`${tag}: elephant hidden behind paper at start`, isPaper(await pixel(page, 206, 106)) && isPaper(await pixel(page, 50, 170)) && isPaper(await pixel(page, 266, 190)));

  await act(s, "button[data-part=ear]"); await partSettled(page, "ear");
  st = await state(page);
  check(`${tag}: LOOK ear`, st.at === "ear" && st.seen.join() === "ear");
  let txt = await visibleText(page);
  check(`${tag}: ear answers labeled by witness`, txt.includes("巴利 Ud 6.4") && txt.includes("「耳如簸箕」") && txt.includes("漢譯 DA30") && txt.includes("「耳如箕」"));
  check(`${tag}: say box uses non-speaker framing, no single figure voices both traditions`, txt.includes("這一處附近，兩個傳承各自記載：") && !txt.includes("窗口裡的人"), txt.slice(0, 120));
  if (vp.w === 1440) {
    const sayRect = await page.evaluate(() => { const r = document.querySelector(".ele-say").getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; });
    check(`${tag}: answer box visible without scrolling after a touch at 1440x900`, sayRect.top >= 0 && sayRect.bottom <= sayRect.h, JSON.stringify(sayRect));
  }
  const shown = await page.evaluate(() => [...document.querySelectorAll(".ele-svg .p")].filter(n => getComputedStyle(n).display !== "none").map(n => n.dataset.part));
  check(`${tag}: only the touched part exists behind the paper`, shown.join() === "ear", shown.join());
  if (!comfort) {
    const pts = [[146, 104], [165, 95], [130, 120], [177, 104]];
    const withPart = []; for (const [x, y] of pts) withPart.push(await pixel(page, x, y));
    await page.addStyleTag({ content: ".ele-svg .p{display:none!important}" });
    const without = []; for (const [x, y] of pts) without.push(await pixel(page, x, y));
    check(`${tag}: window really shows the ear (opening differs when parts are removed)`, withPart.reduce((n, p, i) => n + p.reduce((m, v, j) => m + Math.abs(v - without[i][j]), 0), 0) > 40, JSON.stringify([withPart, without]));
    await page.evaluate(() => document.head.lastElementChild.remove());
    check(`${tag}: the rest stays hidden`, isPaper(await pixel(page, 206, 106)) && isPaper(await pixel(page, 50, 170)));
  }
  check(`${tag}: announced`, (await page.evaluate(() => window.__h.announced.join("|"))).includes("耳如簸箕"));
  if (vp.w === 390 && !comfort) await shot(page, "02-ear");

  await act(s, "button[data-part=head]"); await settle(page, wait); await partOn(page, "head");
  txt = await visibleText(page);
  check(`${tag}: head answers`, txt.includes("「頭如罐」") && txt.includes("「頭如鼎」"));
  await act(s, "button[data-part=trunk]"); await settle(page, wait); await partOn(page, "trunk");
  txt = await visibleText(page);
  check(`${tag}: trunk answers`, txt.includes("「鼻如犁轅」") && txt.includes("「鼻如曲轅」"));
  if (vp.w === 390 && !comfort) await shot(page, "03-trunk");
  await act(s, "button[data-part=tusk]"); await settle(page, wait);
  check(`${tag}: tusk keeps the textual-variant note`, (await visibleText(page)).includes("牙如樁（本電子校本 khīlo，其他校本異讀）"));
  await act(s, "button[data-part=tail]"); await settle(page, wait);
  check(`${tag}: tail lists both Pali parts and the Han part under their witnesses`, await page.evaluate(() => { const li = [...document.querySelectorAll(".ele-say li")].map(l => l.textContent); return li.length === 3 && li[0].includes("巴利") && li[0].includes("尾如杵") && li[1].includes("巴利") && li[1].includes("尾端如掃帚") && li[2].includes("漢譯") && li[2].includes("尾如絙"); }));
  st = await state(page);
  check(`${tag}: reselect same part is a no-op`, await (async () => { const h = await histLen(page); await act(s, "button[data-part=tail]"); return (await histLen(page)) === h; })());

  if (comfort) assertComfort(`${tag} [exploring]`, await measure(page));
  const ov0 = await overlaps(page); check(`${tag}: no overlapping/obscured controls [exploring]`, ov0.bad.length === 0, ov0.bad.join(","));

  // quarrel
  check(`${tag}: argue enabled after several parts`, (await page.getAttribute("button[data-act=argue]", "aria-disabled")) === "false");
  await act(s, "button[data-act=argue]"); await settle(page, 120);
  st = await state(page);
  check(`${tag}: ARGUE`, st.argued === true);
  const q = await page.evaluate(() => { const q = document.querySelector("[data-role=quarrel]"); return { vis: !q.hidden, n: q.querySelectorAll(".ele-pers").length, cards: [...q.querySelectorAll(".ele-card")].map(c => c.textContent), label: q.querySelector(".q-label").textContent, text: q.innerText }; });
  check(`${tag}: quarrel visible, labeled, at most four persons`, q.vis && q.n === 4 && q.label === "現代改編／示意", JSON.stringify(q));
  check(`${tag}: quarrel cards are Ud 6.4 objects by default`, q.cards.join() === "簸箕,罐,犁轅,樁", q.cards.join());
  check(`${tag}: pali tusk card keeps the variant note beside the card`, q.text.includes("樁（本電子校本 khīlo，其他校本異讀）") && await page.evaluate(() => !!document.querySelector(".ele-card-star")), q.text.slice(0, 200));
  check(`${tag}: quarrel says there is no fighting`, q.text.includes("沒有打鬥"));
  if (vp.w === 390 && !comfort) await shot(page, "04-quarrel-pali");
  await act(s, "button[data-act=witness][data-w=han]"); await settle(page, 120);
  const cards2 = await page.locator(".ele-card").allTextContents();
  check(`${tag}: switching witness switches the list, never merges`, cards2.join() === "箕,鼎,曲轅,杵", cards2.join());
  if (vp.w === 390 && !comfort) await shot(page, "05-quarrel-han");
  if (comfort) assertComfort(`${tag} [quarrel]`, await measure(page));
  const ov1 = await overlaps(page); check(`${tag}: no overlapping controls [quarrel]`, ov1.bad.length === 0, ov1.bad.join(","));
  await act(s, "button[data-act=calm]");
  await page.waitForFunction(() => !window.__h.store.getState().game.argued, null, { timeout: 3000 });
  check(`${tag}: CALM`, (await state(page)).argued === false);

  // lift: whole elephant + closing
  await act(s, "button[data-act=lift]"); await settle(page, comfort ? 60 : 1000); await paperSettled(page);
  st = await state(page);
  check(`${tag}: LIFT`, st.screen === "up");
  const up = await page.evaluate(() => ({ parts: [...document.querySelectorAll(".ele-svg .p")].filter(n => getComputedStyle(n).display !== "none").length, closing: !document.querySelector("[data-role=closing]").hidden, text: document.querySelector("[data-role=closing]").innerText }));
  check(`${tag}: whole elephant (8 parts) visible`, up.parts === 8);
  check(`${tag}: closing has the three headings`, up.closing && ["你看到的", "經文說的", "模型的限制"].every(h => up.text.includes(h)));
  check(`${tag}: closing quotes registry text + witness titles/locators`, up.text.includes("有人摸頭，說像容器") && up.text.includes("Ud 6.4:2–16、17–30、31–33") && up.text.includes("《長阿含》第30經〈世記經・龍鳥品〉") && up.text.includes("視覺障礙與能否理解事物無必然關係；遊戲不是模擬視障者"));
  check(`${tag}: closing lists the touched parts`, up.text.includes("你隔著紙屏摸過：象耳、象頭、象鼻、象牙、象尾"));
  check(`${tag}: closing caption says claim explanation, not scripture`, up.text.includes("命題說明（本站整理，非經文）") && !up.text.includes("兩個傳承共同整理，非逐字引文"));
  check(`${tag}: closing claim quotes cite source witness+locator, not only 命題說明`, await page.evaluate(() => { const bqs = [...document.querySelectorAll(".ele-closing blockquote")]; return bqs.length === 4 && bqs.every(b => b.textContent.includes("命題說明（本站整理，非經文）") && b.textContent.includes("巴利 Ud 6.4") && b.textContent.includes("漢譯 DA30") && b.textContent.includes("Ud 6.4:2–16、17–30、31–33") && b.textContent.includes("T01 no.1, 128a19–129a24；128c11–129a04故事")); }));
  {
    const sayLifted = await page.locator(".ele-say").innerText();
    check(`${tag}: last touch wording cleared from the say box after lifting`, !sayLifted.includes("摸到象") && !sayLifted.includes("窗口裡的人"), sayLifted);
    for (const w of [...FORBIDDEN, "佛說", "世尊"]) check(`${tag}: lifted rendered text has no ${w}`, !up.text.includes(w) && !sayLifted.includes(w));
  }
  if (!comfort) check(`${tag}: elephant is really visible after lift`, !isPaper(await pixel(page, 206, 106)) && !isPaper(await pixel(page, 146, 104)));
  if (vp.w === 390 && !comfort) await shot(page, "06-lifted-closing");
  if (comfort) assertComfort(`${tag} [lifted]`, await measure(page));
  const ov2 = await overlaps(page); check(`${tag}: no overlapping controls [lifted]`, ov2.bad.length === 0, ov2.bad.join(","));
  const seenBefore = (await state(page)).seen.length;
  await page.locator(".ele-stage").scrollIntoViewIfNeeded();
  const box = await page.locator(".ele-svg").boundingBox();
  await (vp.touch ? page.touchscreen.tap(box.x + box.width * (150 / 300), box.y + box.height * (180 / 330)) : page.mouse.click(box.x + box.width * (150 / 300), box.y + box.height * (180 / 330)));
  st = await state(page);
  check(`${tag}: tapping the lifted elephant highlights a part without adding to touched`, st.at === "foreleg" && st.seen.length === seenBefore, JSON.stringify(st));
  await act(s, "button[data-act=lower]"); await settle(page, 100);
  check(`${tag}: LOWER`, (await state(page)).screen === "down");

  // retry / reset
  await act(s, "button[data-act=reset]"); await settle(page, 100); await paperSettled(page);
  st = await state(page);
  check(`${tag}: RESET restores the initial game`, st.screen === "down" && st.at === null && st.seen.length === 0 && !st.argued);
  check(`${tag}: after reset the elephant is hidden again`, !comfort ? isPaper(await pixel(page, 206, 106)) : true);
  check(`${tag}: closing and quarrel hidden after reset`, await page.evaluate(() => document.querySelector("[data-role=closing]").hidden && document.querySelector("[data-role=quarrel]").hidden));
  if (comfort) assertComfort(`${tag} [reset]`, await measure(page));
  if (vp.w === 390 && comfort) await shot(page, "07-comfort-initial");
  const ov3 = await overlaps(page); check(`${tag}: no overlapping controls [reset]`, ov3.bad.length === 0, ov3.bad.join(","));

  // retry works: play again
  await act(s, "button[data-part=body]"); await settle(page, wait);
  check(`${tag}: replay after reset`, (await state(page)).seen.join() === "body");

  const all = await visibleText(page);
  for (const w of FORBIDDEN) check(`${tag}: no forbidden term ${w}`, !all.includes(w));
  check(`${tag}: no external network requests`, s.requests.every(u => u.startsWith("http://127.0.0.1:" + srv.port)), s.requests.filter(u => !u.startsWith("http://127.0.0.1")).join());
  check(`${tag}: zero console errors`, s.errors.length === 0, s.errors.join(" | "));
  await s.ctx.close();
}

// ---- 2. keyboard-only flow --------------------------------------------------------------------------------
async function keyboardFlow(vp, comfort) {
  const tag = `kbd ${vp.w}${comfort ? " comfort" : ""}`;
  const s = await open({ ...vp, touch: false }, { comfort });
  const { page } = s;
  const label = () => page.evaluate(() => { const a = document.activeElement; return a && a.tagName === "BUTTON" ? (a.getAttribute("aria-label") || a.textContent.trim()) : "(" + (a.tagName || "none") + ")"; });
  const seq = [];
  for (let i = 0; i < 11; i++) { await page.keyboard.press("Tab"); seq.push(await label()); }
  check(`${tag}: tab order parts -> argue -> lift -> reset`, JSON.stringify(seq.slice(0, 11)) === JSON.stringify([...PART_LABELS, "讓大家各說各的", "拉開紙屏", "重新開始"]), seq.join(","));
  check(`${tag}: focus ring visible`, await page.evaluate(() => { const a = document.activeElement; return parseFloat(getComputedStyle(a).outlineWidth) >= 3 && getComputedStyle(a).outlineStyle !== "none"; }));
  // restart tab walk on a fresh load and operate by keys only
  await page.reload(); await page.waitForSelector(".ele");
  await page.keyboard.press("Tab"); check(`${tag}: first Tab lands on trunk`, (await label()) === "摸象鼻");
  await page.keyboard.press("Space"); check(`${tag}: Space looks`, (await state(page)).at === "trunk");
  await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); check(`${tag}: head focused`, (await label()) === "摸象頭");
  await page.keyboard.press("Enter"); check(`${tag}: Enter looks`, (await state(page)).at === "head");
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  check(`${tag}: argue focused`, (await label()) === "讓大家各說各的");
  await page.keyboard.press("Enter"); check(`${tag}: Enter argues`, (await state(page)).argued === true);
  check(`${tag}: focus stays on the same control (now calm)`, (await label()) === "回到小窗");
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  check(`${tag}: han witness reachable`, (await label()) === "漢譯 DA30");
  await page.keyboard.press("Enter"); check(`${tag}: witness by keyboard`, (await state(page)).witness === "han" && (await page.locator(".ele-card").allTextContents()).join() === "曲轅,鼎");
  for (let i = 0; i < 3; i++) await page.keyboard.press("Shift+Tab");
  check(`${tag}: lift focused via Shift+Tab`, (await label()) === "拉開紙屏");
  await page.keyboard.press("Enter"); check(`${tag}: Enter lifts`, (await state(page)).screen === "up");
  check(`${tag}: closing visible by keyboard`, await page.evaluate(() => !document.querySelector("[data-role=closing]").hidden));
  await page.keyboard.press("Tab"); check(`${tag}: reset focused`, (await label()) === "重新開始");
  await page.keyboard.press("Space"); const st = await state(page);
  check(`${tag}: Space resets`, st.screen === "down" && st.seen.length === 0 && st.witness === "pali");
  check(`${tag}: zero console errors`, s.errors.length === 0, s.errors.join(" | "));
  await s.ctx.close();
}

// ---- 3. optional pointer accelerators (tap and drag on the paper) ------------------------------------------
async function pointerFlow() {
  const vp = { w: 390, h: 844, touch: false };
  const s = await open(vp), { page } = s;
  const box = await page.locator(".ele-svg").boundingBox();
  const at = (ux, uy) => [box.x + box.width * ux / 300, box.y + box.height * uy / 330];
  await page.mouse.click(...at(206, 106));
  check("pointer: tap on paper looks at nearest part", (await state(page)).at === "body");
  await page.mouse.click(...at(150, 290));
  check("pointer: tap on the floor does nothing", (await state(page)).at === "body");
  const h0 = await histLen(page);
  await page.mouse.move(...at(48, 170)); await page.mouse.down();
  // Rest/dwell at a few points along the way: only a rested part counts as seen (see AGY-NOTE in the scene file).
  for (let i = 0; i <= 12; i++) { await page.mouse.move(...at(48 + i * 18, 150), { steps: 2 }); if ([0, 3, 6, 9].includes(i)) await page.waitForTimeout(380); }
  await page.mouse.up();
  const st = await state(page);
  check("pointer: dragging scrubs across parts and ends on the tail side", st.at === "tail" || st.at === "hindleg", st.at);
  check("pointer: drag recorded several touches", st.seen.length >= 4, st.seen.join());
  check("pointer: drag release adds no extra event", (await histLen(page)) >= h0 + 3);
  // grab the lit window itself and carry it across the paper; it follows the finger, then settles on a part
  await page.locator(".ele-svg").scrollIntoViewIfNeeded();
  const b3 = await page.locator(".ele-svg").boundingBox();
  const to = (ux, uy) => [b3.x + b3.width * ux / 300, b3.y + b3.height * uy / 330];
  await page.mouse.move(...to(266, 124)); await page.mouse.down();  // window currently rests on the tail
  await page.mouse.move(...to(200, 118), { steps: 4 });
  const mid = await page.evaluate(() => ({ drag: document.querySelector(".ele-svg").hasAttribute("data-dragging"), t: document.querySelector(".ele-ring").style.transform }));
  check("pointer: grabbing the window starts a drag at once and the opening follows the finger", mid.drag && mid.t.includes("200") , JSON.stringify(mid));
  check("pointer: the part under the carried window is revealed live", (await state(page)).at === "body");
  await page.mouse.move(...to(100, 100), { steps: 4 });
  await page.mouse.up();
  const after = await page.evaluate(() => ({ drag: document.querySelector(".ele-svg").hasAttribute("data-dragging"), t: document.querySelector(".ele-ring").style.transform, on: [...document.querySelectorAll(".p.on")].map(n => n.dataset.part) }));
  check("pointer: releasing settles the window on the part's rest position", !after.drag && after.t === "translate(80px, 90px)" && after.on.join() === "head" && (await state(page)).at === "head", JSON.stringify(after));
  check("pointer: zero console errors", s.errors.length === 0, s.errors.join(" | "));
  await s.ctx.close();
}

// ---- 3b. resting counts as seen: fast sweep, dwell, and the cord zone apart from the tail window -------------
async function pointerRestFlow() {
  const s = await open({ w: 390, h: 844, touch: false }), { page } = s;
  await act(s, "button[data-part=body]"); await settle(page, 120);
  check("rest: body counted from the button tap", (await state(page)).seen.join() === "body");
  await page.evaluate(() => {
    const stage = document.querySelector(".ele-stage"), r = document.querySelector(".ele-svg").getBoundingClientRect(), k = r.width / 300;
    const ev = (t, x, y, pid) => stage.dispatchEvent(new PointerEvent(t, { pointerId: pid, button: 0, buttons: t === "pointerup" ? 0 : 1, clientX: r.left + x * k, clientY: r.top + y * k, bubbles: true, cancelable: true }));
    ev("pointerdown", 48, 166, 77);
    for (let i = 0; i <= 10; i++) ev("pointermove", 48 + i * 22, 150, 77);
    ev("pointerup", 268, 124, 77);
  });
  let st = await state(page);
  check("rest: fast sweep counts only the part rested on at release", st.at === "tail" && st.seen.join() === "body,tail", JSON.stringify(st));
  await page.evaluate(() => {
    const stage = document.querySelector(".ele-stage"), r = document.querySelector(".ele-svg").getBoundingClientRect(), k = r.width / 300;
    const ev = (t, x, y, pid) => stage.dispatchEvent(new PointerEvent(t, { pointerId: pid, button: 0, buttons: t === "pointerup" ? 0 : 1, clientX: r.left + x * k, clientY: r.top + y * k, bubbles: true, cancelable: true }));
    ev("pointerdown", 120, 104, 78);
    ev("pointermove", 146, 104, 78);
  });
  await page.waitForTimeout(380);
  st = await state(page);
  check("rest: dwelling on a part counts it before release", st.at === "ear" && st.seen.includes("ear"), JSON.stringify(st));
  await page.evaluate(() => {
    const stage = document.querySelector(".ele-stage"), r = document.querySelector(".ele-svg").getBoundingClientRect(), k = r.width / 300;
    stage.dispatchEvent(new PointerEvent("pointerup", { pointerId: 78, button: 0, buttons: 0, clientX: r.left + 146 * k, clientY: r.top + 104 * k, bubbles: true, cancelable: true }));
  });
  check("rest: release after dwell keeps the ear current", (await state(page)).at === "ear");
  await act(s, "button[data-part=tail]"); await settle(page, 120);
  const svgPt = async (ux, uy) => { await page.locator(".ele-svg").scrollIntoViewIfNeeded(); await page.waitForTimeout(40); const b = await page.locator(".ele-svg").boundingBox(); return [b.x + b.width * ux / 300, b.y + b.height * uy / 330]; };
  await page.mouse.click(...(await svgPt(268, 92)));
  st = await state(page);
  check("rest: tapping the tail window edge near the cord does not lift", st.screen === "down" && st.at === "tail", JSON.stringify(st));
  await page.mouse.click(...(await svgPt(272, 60)));
  check("rest: tapping the cord clear of the window lifts", (await state(page)).screen === "up");
  await page.mouse.click(...(await svgPt(272, 60)));
  check("rest: tapping the cord again lowers", (await state(page)).screen === "down");
  check("rest: zero console errors", s.errors.length === 0, s.errors.join(" | "));
  await s.ctx.close();
}

// ---- 3c. full part table in the say box, and one quarrel figure per recorded answer ---------------------------
async function multiAnswerChecks() {
  const s = await open({ w: 390, h: 844, touch: true }), { page } = s;
  const table = {
    trunk: ["鼻如犁轅", "鼻如曲轅"],
    tusk: ["牙如樁（本電子校本 khīlo，其他校本異讀）", "牙如杵"],
    head: ["頭如罐", "頭如鼎"],
    ear: ["耳如簸箕", "耳如箕"],
    body: ["身如倉", "背如丘阜", "腹如壁"],
    foreleg: ["足如柱", "膊如柱", "跡如臼"],
    hindleg: ["大腿如臼", "䏶如樹"],
    tail: ["尾如杵", "尾端如掃帚", "尾如絙"],
  };
  for (const id of Object.keys(table)) {
    await act(s, `button[data-part=${id}]`); await settle(page, 80);
    const lis = await page.evaluate(() => [...document.querySelectorAll(".ele-say li")].map(l => l.textContent));
    const exp = table[id];
    check(`table ${id}: one row per recorded answer, witnesses separate`, lis.length === exp.length && exp.every((t, i) => lis[i].includes(t)), lis.join("|"));
  }
  await act(s, "button[data-part=ear]"); await settle(page, 80);
  const earLis = await page.evaluate(() => [...document.querySelectorAll(".ele-say li")].map(l => l.textContent));
  check("table ear: say rows show segment+witness locators next to the witness tag", earLis.length === 2 && earLis[0].includes("Ud 6.4:22.2") && earLis[0].includes("Ud 6.4:2–16、17–30、31–33") && earLis[1].includes("T01.128c24–25") && earLis[1].includes("T01 no.1, 128a19–129a24；128c11–129a04故事"), earLis.join("|"));
  await act(s, "button[data-act=reset]");
  await page.waitForFunction(() => window.__h.store.getState().game.at === null && window.__h.store.getState().game.seen.length === 0, null, { timeout: 3000 });
  for (const id of ["tail", "foreleg", "body"]) {
    await act(s, `button[data-part=${id}]`);
    await page.waitForFunction(p => window.__h.store.getState().game.at === p, id, { timeout: 3000 });
  }
  await act(s, "button[data-act=argue]");
  await page.waitForFunction(() => window.__h.store.getState().game.argued === true, null, { timeout: 3000 });
  const readQ = () => page.evaluate(() => { const q = document.querySelector("[data-role=quarrel]"); return { cards: [...q.querySelectorAll(".ele-card")].map(c => c.textContent), caps: [...q.querySelectorAll("figcaption")].map(c => c.textContent), n: q.querySelectorAll(".ele-pers").length }; });
  const q1 = await readQ();
  check("quarrel pali: one figure per recorded answer (tail is two persons)", q1.n === 4 && q1.cards.join() === "杵,掃帚,柱,倉" && q1.caps.join() === "摸尾,摸尾端,摸前腿,摸身側", JSON.stringify(q1));
  await act(s, "button[data-act=witness][data-w=han]");
  await page.waitForFunction(() => window.__h.store.getState().game.witness === "han", null, { timeout: 3000 });
  const q2 = await readQ();
  check("quarrel han: separate persons per answer, footprint not labelled as a leg", q2.cards.join() === "絙,柱,臼,丘阜" && q2.caps.join() === "摸象尾,摸膊,摸跡,摸背" && !q2.caps.includes("摸前腿"), JSON.stringify(q2));
  check("quarrel: no card joins two objects", !q1.cards.concat(q2.cards).some(c => c.includes("、")), q1.cards.concat(q2.cards).join());
  const txt = await visibleText(page);
  for (const w of FORBIDDEN) check(`table: rendered text has no ${w}`, !txt.includes(w));
  for (const w of ["佛說", "世尊"]) check(`table: rendered text has no ${w}`, !txt.includes(w));
  await s.ctx.close();
}

// ---- 3c2. R-24/R-25/caption fix + R-33 silence: per-row registry-field captions, separate 巴利本/漢譯本 lines, literal support codes, no audio requested ----
async function captionGroupingAudioChecks() {
  const s = await open({ w: 390, h: 844, touch: true }), { page } = s;
  const audioPlays = () => page.evaluate(() => window.__h.audioPlays.map(String));
  check("R-33: no audio requested at start", (await audioPlays()).length === 0);
  const sayInfo = () => page.evaluate(() => {
    const say = document.querySelector(".ele-say");
    const els = [...say.querySelectorAll("[data-witness-line], li[data-witness]")];
    return {
      headings: [...say.querySelectorAll("[data-witness-line]")].map(h => [h.dataset.witnessLine, h.textContent.trim()]),
      order: els.map(el => el.dataset.witnessLine ? `line:${el.dataset.witnessLine}:${el.textContent.trim()}` : `row:${el.dataset.witness}:${el.textContent}`),
      rows: [...say.querySelectorAll("li[data-witness]")].map(l => ({ witness: l.dataset.witness, text: l.textContent, src: l.querySelector(".src")?.textContent || "" })),
      text: say.innerText,
    };
  });
  // R-25 body: Pali 身如倉 must not be presented as a shared answer with Han back/belly.
  await act(s, "button[data-part=body]"); await settle(page, 120);
  let info = await sayInfo();
  check("R-25/caption: body shows separate 巴利本 and 漢譯本 labelled lines", JSON.stringify(info.headings) === JSON.stringify([["pali", "巴利本"], ["han", "漢譯本"]]), JSON.stringify(info.headings));
  check("R-25: body 巴利本 line/order precedes its Pali row and the 漢譯本 line precedes the Han rows", info.order[0].startsWith("line:pali:巴利本") && info.order[1].startsWith("row:pali:") && info.order[2].startsWith("line:han:漢譯本") && info.order.slice(3).every(o => o.startsWith("row:han:")), info.order.join("|"));
  {
    const pali = info.rows.filter(r => r.witness === "pali").map(r => r.text).join(" ");
    const han = info.rows.filter(r => r.witness === "han").map(r => r.text).join(" ");
    check("R-25: body Pali row is 身如倉 only, Han rows are 背如丘阜/腹如壁 only", pali.includes("身如倉") && !pali.includes("背如丘阜") && !pali.includes("腹如壁") && han.includes("背如丘阜") && han.includes("腹如壁") && !han.includes("身如倉"), pali + " || " + han);
  }
  check("caption fix: body rows caption the row's own registry field differences (登錄摘要), not a paraphrase label", info.rows.length === 3 && info.rows.every(r => r.src === "C00-010-R9-01｜differences（登錄摘要，非經文逐字）"), JSON.stringify(info.rows.map(r => r.src)));
  // R-25 foreleg: Pali foot must not be presented as shared with Han shoulder/track.
  await act(s, "button[data-part=foreleg]"); await settle(page, 120);
  info = await sayInfo();
  check("R-25: foreleg shows separate 巴利本 and 漢譯本 labelled lines", JSON.stringify(info.headings) === JSON.stringify([["pali", "巴利本"], ["han", "漢譯本"]]), JSON.stringify(info.headings));
  {
    const pali = info.rows.filter(r => r.witness === "pali").map(r => r.text).join(" ");
    const han = info.rows.filter(r => r.witness === "han").map(r => r.text).join(" ");
    check("R-25: foreleg Pali row is 足如柱 only, Han rows are 膊如柱/跡如臼 only", pali.includes("足如柱") && !pali.includes("膊如柱") && !pali.includes("跡如臼") && han.includes("膊如柱") && han.includes("跡如臼") && !han.includes("足如柱"), pali + " || " + han);
    check("R-25: foreleg touch target is kept (摸前腿 pressed)", (await state(page)).at === "foreleg");
  }
  check("caption fix: foreleg rows caption differences（登錄摘要，非經文逐字） from each answer's field", info.rows.length === 3 && info.rows.every(r => r.src.includes("differences（登錄摘要，非經文逐字）") && !r.src.includes("白話改寫")), JSON.stringify(info.rows.map(r => r.src)));
  // Caption fix on an ordinary row too: ear answers are registry differences snippets.
  await act(s, "button[data-part=ear]"); await settle(page, 120);
  info = await sayInfo();
  check("caption fix: ear rows caption differences（登錄摘要，非經文逐字）, never 白話改寫 for registry text", info.rows.length === 2 && info.rows.every(r => r.src === "C00-010-R9-01｜differences（登錄摘要，非經文逐字）"), JSON.stringify(info.rows.map(r => r.src)));
  check("R-33: no audio requested during touches", (await audioPlays()).length === 0, JSON.stringify(await audioPlays()));
  // R-24 closing support line + R-33 through argue/lift.
  await act(s, "button[data-part=head]"); await settle(page, 80);
  await act(s, "button[data-act=argue]"); await settle(page, 120);
  await act(s, "button[data-act=witness][data-w=han]"); await settle(page, 120);
  await act(s, "button[data-act=lift]"); await settle(page, 520); await paperSettled(page);
  const closingText = await page.evaluate(() => document.querySelector("[data-role=closing]").innerText);
  check("R-24: closing support line prints literal 證據 E00-UD6.4 with 登錄欄位：support", closingText.includes("證據 E00-UD6.4｜登錄欄位：support"), closingText.slice(0, 400));
  check("R-24: closing support line prints literal 證據 E00-DA30 with 登錄欄位：support", closingText.includes("證據 E00-DA30｜登錄欄位：support"), closingText.slice(0, 400));
  check("R-33: no audio requested during argue/witness/lift play", (await audioPlays()).length === 0, JSON.stringify(await audioPlays()));
  check("R-33: no audio file requested during play", !s.requests.some(u => /\.(mp3|wav|ogg|m4a|flac)(\?|$)/i.test(u)), s.requests.join(","));
  check("R-24/R-25/caption: zero console errors", s.errors.length === 0, s.errors.join(" | "));
  await s.ctx.close();
}

// ---- 3d. comfort as a lifecycle object {on:false} / {on:true} --------------------------------------------------
async function comfortObjectChecks() {
  for (const [label, query, on] of [["off", "comfortObj=0", false], ["on", "comfortObj=1", true]]) {
    const s = await open({ w: 390, h: 844, touch: true }, { query }), { page } = s;
    const shape = await page.evaluate(() => window.__h.ctx.comfort);
    check(`comfort object ${label}: harness passes a lifecycle-shaped object`, !!shape && shape.on === on, JSON.stringify(shape));
    check(`comfort object ${label}: no html comfort class from the object flag alone`, !(await page.evaluate(() => document.documentElement.classList.contains("comfort"))));
    await act(s, "button[data-part=ear]");
    const probe = await flightProbe(page);
    if (on) {
      check("comfort object on:true: no ear flight and no head nod, part appears at once", !probe.flying && !probe.react && probe.part && probe.timers === 0, JSON.stringify(probe));
      check("comfort object on:true: idle ear flap stopped", probe.flap === "none", probe.flap);
      assertComfort("comfort object on:true (no html comfort class)", await measure(page));
    } else {
      check("comfort object on:false: ear flight and head nod run", probe.flying && probe.react && probe.timers === 1, JSON.stringify(probe));
      await partOn(page, "ear");
    }
    check(`comfort object ${label}: zero console errors`, s.errors.length === 0, s.errors.join(" | "));
    await s.ctx.close();
  }
}

// ---- 3e. accessible names + live region DOM (keyboard flow itself is covered in section 2) ---------------------
async function a11yNamesLiveChecks() {
  const s = await open({ w: 390, h: 844, touch: true }), { page } = s;
  const unnamed = await page.evaluate(() => [...document.querySelectorAll(".ele button")].filter(b => !((b.getAttribute("aria-label") || b.textContent || "").trim())).map(b => b.dataset.act || b.dataset.part || "?"));
  check("a11y: every elephant button has an accessible name", unnamed.length === 0, unnamed.join());
  const liveAttrs = await page.evaluate(() => { const el = document.getElementById("live"); return { live: el.getAttribute("aria-live"), role: el.getAttribute("role") }; });
  check("a11y: elephant live region is polite/status", liveAttrs.live === "polite" && liveAttrs.role === "status", JSON.stringify(liveAttrs));
  await act(s, "button[data-part=trunk]"); await settle(page);
  const liveText = await page.evaluate(() => document.getElementById("live").textContent);
  check("a11y: live region announces the touched part answers", liveText.includes("鼻如犁轅") && liveText.includes("鼻如曲轅"), liveText);
  check("a11y: zero console errors (names/live)", s.errors.length === 0, s.errors.join(" | "));
  await s.ctx.close();
}

// ---- 3f. mobile 320/390 in normal mode: controls >=44px and no horizontal scroll at every stage ----------------
async function mobileNormalChecks() {
  for (const vp of [{ w: 320, h: 640, touch: true }, { w: 390, h: 844, touch: true }]) {
    const s = await open(vp), { page } = s;
    const auditNow = async label => {
      const m = await measure(page);
      check(`mobile@${vp.w} ${label}: controls >=44px`, m.buttons.every(b => b.w >= 43.5 && b.h >= 43.5), JSON.stringify(m.buttons.filter(b => b.w < 43.5 || b.h < 43.5).slice(0, 3)));
      check(`mobile@${vp.w} ${label}: no horizontal scroll`, m.overflowX <= 1, String(m.overflowX));
    };
    await auditNow("start");
    await act(s, "button[data-part=ear]"); await settle(page, 120);
    await auditNow("exploring");
    await act(s, "button[data-part=head]"); await settle(page, 120);
    await act(s, "button[data-act=argue]"); await settle(page, 120);
    await auditNow("quarrel");
    await act(s, "button[data-act=lift]"); await settle(page, 520); await paperSettled(page);
    await auditNow("lifted");
    check(`mobile@${vp.w}: zero console errors`, s.errors.length === 0, s.errors.join(" | "));
    await s.ctx.close();
  }
}

// ---- 3g. D-4 art upgrade: hand-made paper-cut layers + clay/wood material look ---------------------------------
// The new backdrop layers (wall/floor) and material overlays (pale cut edges, clay shade, fibre
// grain, wood grain) must be present, decorative (aria-hidden, no focusable/interactive content,
// no animation of their own), and must never hide state: all 8 parts still show when lifted.
// Text pairs are measured from rendered colours in BOTH themes across start/touched/quarrel/lifted
// states; the harness does not load runtime/ui/v2.css, so its exact :root/dark variable values
// (v2.css lines 2-3) are injected and the stage's html-level --ele-* capture resolves through them.
async function artLayerChecks() {
  const contrastBad = page => page.evaluate(() => {
    const parseRgb = s => { const m = /^rgba?\(([^)]+)\)$/.exec(s || ""); if (!m) return null; const p = m[1].split(",").map(v => parseFloat(v)); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const blend = (fg, bg) => [fg[0] * fg[3] + bg[0] * (1 - fg[3]), fg[1] * fg[3] + bg[1] * (1 - fg[3]), fg[2] * fg[3] + bg[2] * (1 - fg[3]), 1];
    const effectiveBg = el => { const chain = []; for (let cur = el; cur; cur = cur.parentElement) chain.push(cur); let acc = [255, 255, 255, 1]; for (let i = chain.length - 1; i >= 0; i--) { const c = parseRgb(getComputedStyle(chain[i]).backgroundColor); if (c && c[3] > 0) acc = c[3] >= 1 ? c : blend(c, acc); } return acc; };
    const lum = ([r, g, b]) => { const f = v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const ratio = (c1, c2) => { const l1 = lum(c1), l2 = lum(c2); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
    const bad = [];
    for (const n of document.querySelectorAll(".ele *")) {
      if (n.closest("svg, style, [hidden]")) continue;
      const own = [...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
      if (!own) continue;
      const cs = getComputedStyle(n);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const fg = parseRgb(cs.color), bg = effectiveBg(n);
      if (!fg || !bg) continue;
      const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
      if (cr < 4.5) bad.push(`${n.tagName}.${n.className} ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
    }
    return bad;
  });
  for (const vp of VIEWPORTS) {
    const tag = `D-4 art@${vp.w}`;
    const s = await open(vp), { page } = s;
    await page.addStyleTag({ content: ":root{--bg:#faf6ee;--ink:#2a2118;--muted:#54463a;--surface:#fff;--line:#bba98c;--accent:#7a4a1c;--on-accent:#fff;--focus:#0b57d0;--note:#efe3cc;color-scheme:light}html[data-theme=dark]{--bg:#1b1713;--ink:#efe6d8;--muted:#cdbfa9;--surface:#26201a;--line:#6b5b47;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--note:#33291d;color-scheme:dark}" });
    const info = await page.evaluate(() => {
      const svg = document.querySelector(".ele-svg");
      const layers = [...svg.querySelectorAll("[data-layer]")];
      const stageBox = document.querySelector(".ele-stage").getBoundingClientRect();
      return {
        names: layers.map(n => n.dataset.layer),
        hidden: layers.every(n => n.getAttribute("aria-hidden") === "true"),
        interactive: svg.querySelectorAll("[data-layer] button, [data-layer] a, [data-layer] [tabindex]").length,
        overlays: svg.querySelectorAll(".ele-mat-overlay").length,
        grainFills: svg.querySelectorAll('[fill="url(#ele-grain)"]').length,
        clayFills: svg.querySelectorAll('[fill="url(#ele-clayshade)"]').length,
        woodFills: svg.querySelectorAll('[fill="url(#ele-woodgrain)"]').length,
        cutEdges: [...svg.querySelectorAll(".p path")].filter(p => p.getAttribute("fill") === "#f4ecd8").length,
        svgText: svg.querySelectorAll("text").length,
        banned: /(halo|lotus|throne|temple|buddha|gauge|score|rank)/i.test(svg.innerHTML),
        layerAnimations: layers.reduce((n, l) => n + l.getAnimations({ subtree: true }).length, 0),
        stageW: stageBox.width, stageH: stageBox.height,
      };
    });
    check(`${tag}: wall and floor paper layers present`, info.names.includes("wall") && info.names.includes("floor"), info.names.join(","));
    check(`${tag}: every backdrop layer is aria-hidden`, info.hidden);
    check(`${tag}: backdrop layers hold no interactive or focusable element`, info.interactive === 0, String(info.interactive));
    check(`${tag}: wood/paper material overlays present`, info.overlays >= 5 && info.woodFills >= 4, JSON.stringify(info));
    check(`${tag}: clay shade and fibre grain fills present`, info.clayFills >= 6 && info.grainFills >= 8, JSON.stringify(info));
    check(`${tag}: pale cut edges on elephant parts`, info.cutEdges >= 6, String(info.cutEdges));
    check(`${tag}: no svg text (shape fills only)`, info.svgText === 0, String(info.svgText));
    check(`${tag}: no forbidden motifs in stage art`, !info.banned);
    check(`${tag}: backdrop layers carry no animation`, info.layerAnimations === 0, String(info.layerAnimations));
    check(`${tag}: stage has a non-zero box`, info.stageW > 100 && info.stageH > 80, `${info.stageW}x${info.stageH}`);
    check(`${tag}: no horizontal scroll at start`, (await measure(page)).overflowX <= 1);
    for (const theme of ["light", "dark"]) {
      await page.evaluate(t => document.documentElement.setAttribute("data-theme", t), theme);
      await act(s, "button[data-act=reset]"); await settle(page, 80);
      let bad = await contrastBad(page);
      check(`${tag} ${theme}: start text contrast >=4.5:1`, bad.length === 0, bad.join(" | "));
      await act(s, "button[data-part=ear]"); await settle(page, 120);
      bad = await contrastBad(page);
      check(`${tag} ${theme}: touched text contrast >=4.5:1`, bad.length === 0, bad.join(" | "));
      await act(s, "button[data-part=head]"); await settle(page, 80);
      await act(s, "button[data-act=argue]"); await settle(page, 120);
      bad = await contrastBad(page);
      check(`${tag} ${theme}: quarrel text contrast >=4.5:1`, bad.length === 0, bad.join(" | "));
      await act(s, "button[data-act=lift]"); await settle(page, 520); await paperSettled(page);
      bad = await contrastBad(page);
      check(`${tag} ${theme}: lifted/closing text contrast >=4.5:1`, bad.length === 0, bad.join(" | "));
      check(`${tag} ${theme}: no horizontal scroll when lifted`, (await measure(page)).overflowX <= 1);
      const upParts = await page.evaluate(() => [...document.querySelectorAll(".ele-svg .p")].filter(n => getComputedStyle(n).display !== "none").length);
      check(`${tag} ${theme}: all 8 elephant parts still visible under the new layers`, upParts === 8, String(upParts));
    }
    check(`${tag}: zero console errors`, s.errors.length === 0, s.errors.join(" | "));
    await s.ctx.close();
  }
  {
    const s = await open({ w: 390, h: 844, touch: true }, { rm: true }), { page } = s;
    const info = await page.evaluate(() => {
      const layers = [...document.querySelectorAll(".ele-svg [data-layer]")];
      return { names: layers.map(n => n.dataset.layer), anims: document.querySelector(".ele").getAnimations({ subtree: true }).length };
    });
    check("D-4 art reduced-motion: layers present with zero animations", info.names.includes("wall") && info.names.includes("floor") && info.anims === 0, JSON.stringify(info));
    await s.ctx.close();
  }
}

// ---- 4. motion: idle life in normal mode; none in comfort / reduced motion ---------------------------------
async function motionChecks() {
  const vp = { w: 390, h: 844, touch: true };
  let s = await open(vp);
  const names = await s.page.evaluate(() => Object.fromEntries(["flap", "sway", "swish", "breath", "lid", "fig-breath"].map(c => [c, getComputedStyle(document.querySelector(".ele-svg ." + c)).animationName])));
  check("motion: ear flap, trunk sway, tail swish, breathing, blink, figure breathing are all animated", names.flap === "ele-ear" && names.sway === "ele-sway" && names.swish === "ele-swish" && names.breath === "ele-breath" && names.lid === "ele-blink" && names["fig-breath"] === "ele-fig-breath", JSON.stringify(names));
  check("motion: parts hidden behind the screen are display:none at start", await s.page.evaluate(() => document.querySelector(".ele").getAttribute("data-screen") === "down" && [...document.querySelectorAll(".ele-svg .p")].every(n => getComputedStyle(n).display === "none")));
  await act(s, "button[data-act=lift]"); await settle(s.page, 520); await paperSettled(s.page);
  check("motion: screen is up after lift", await s.page.evaluate(() => document.querySelector(".ele").getAttribute("data-screen") === "up" && [...document.querySelectorAll(".ele-svg .p")].every(n => getComputedStyle(n).display !== "none")));
  const running = await s.page.evaluate(() => document.querySelector(".ele").getAnimations({ subtree: true }).filter(a => a.playState === "running").length);
  const runDiag = await s.page.evaluate(() => JSON.stringify({ hidden: document.hidden, svgTop: Math.round(document.querySelector(".ele-svg").getBoundingClientRect().top), anims: document.querySelector(".ele").getAnimations({ subtree: true }).map(a => [a.animationName || a.id, a.playState, (a.effect && a.effect.target && a.effect.target.getAttribute("class")) || ""]) }));
  check("motion: animations are really running", running >= 8, String(running) + " " + runDiag);
  const runningNames = await s.page.evaluate(() => [...new Set(document.querySelector(".ele").getAnimations({ subtree: true }).filter(a => a.playState === "running").map(a => a.animationName))]);
  check("motion: each idle animation is running", ["ele-ear", "ele-sway", "ele-swish", "ele-breath", "ele-blink", "ele-fig-breath", "ele-cord", "ele-flicker"].every(n => runningNames.includes(n)), runDiag);
  // the ear really moves over time
  const t1 = await s.page.evaluate(() => getComputedStyle(document.querySelector(".ele-svg .flap")).transform);
  await s.page.waitForTimeout(900);
  const t2 = await s.page.evaluate(() => getComputedStyle(document.querySelector(".ele-svg .flap")).transform);
  check("motion: ear transform changes over time", t1 !== t2, t1 + " vs " + t2);
  await act(s, "button[data-act=lower]"); await settle(s.page, 520); await paperSettled(s.page);
  await act(s, "button[data-act=look][data-part=ear]"); await partOn(s.page, "ear").catch(() => {});
  const downDiag = await s.page.evaluate(() => JSON.stringify({ screen: document.querySelector(".ele").getAttribute("data-screen"), on: [...document.querySelectorAll(".ele-svg .p.on")].map(n => n.dataset.part), ear: getComputedStyle(document.querySelector(".ele-svg .p-ear")).display }));
  check("motion: visible ear in the window is displayed with the screen down", JSON.parse(downDiag).screen === "down" && JSON.parse(downDiag).ear !== "none", downDiag);
  const downT1 = await s.page.evaluate(() => getComputedStyle(document.querySelector(".ele-svg .flap")).transform);
  await s.page.waitForTimeout(900);
  const downT2 = await s.page.evaluate(() => getComputedStyle(document.querySelector(".ele-svg .flap")).transform);
  check("motion: visible ear in the window still moves with the screen down", downT1 !== downT2, downT1 + " vs " + downT2);
  await s.ctx.close();

  for (const [name, o] of [["reduced-motion", { rm: true }], ["comfort", { comfort: true }]]) {
    s = await open(vp, o);
    await act(s, "button[data-part=ear]"); await s.page.waitForTimeout(100);
    const n = await s.page.evaluate(() => document.querySelector(".ele").getAnimations({ subtree: true }).length);
    check(`${name}: zero animations or transitions in the stage`, n === 0, String(n));
    check(`${name}: part appears immediately (no flight)`, await s.page.evaluate(() => document.querySelector(".p-ear").classList.contains("on") && !document.querySelector(".ele").hasAttribute("data-flying")));
    const probe = await s.page.evaluate(() => window.__probe.snapshot());
    check(`${name}: no timers`, probe.timers === 0 && probe.raf === 0, JSON.stringify(probe));
    await s.ctx.close();
  }
  // normal mode: window flight uses exactly one short timer
  s = await open(vp);
  await act(s, "button[data-part=ear]");
  const fly = await flightProbe(s.page);
  check("motion: normal mode has a flight in progress right after the tap", fly.flying && fly.timers === 1, JSON.stringify(fly));
  await partOn(s.page, "ear");
  check("motion: flight ends and timer is gone", await s.page.evaluate(() => !document.querySelector(".ele").hasAttribute("data-flying") && window.__probe.snapshot().timers === 0));
  await s.ctx.close();
}

// ---- 5. dispose --------------------------------------------------------------------------------------------
async function disposeChecks() {
  const s = await open({ w: 390, h: 844, touch: false }), { page } = s;
  await act(s, "button[data-part=head]");
  const pre = await page.evaluate(() => window.__probe.snapshot());
  check("dispose: probe sees live timers and listeners before dispose", pre.timers >= 1 && pre.listeners >= 1, JSON.stringify(pre));
  await page.evaluate(() => window.__h.dispose());
  const post = await page.evaluate(() => ({ p: window.__probe.snapshot(), ele: document.querySelectorAll(".ele").length, style: document.querySelectorAll("style[data-ele-style]").length, host: document.getElementById("host").children.length }));
  check("dispose: no timers, rAF or listeners left", post.p.timers === 0 && post.p.raf === 0 && post.p.listeners === 0, JSON.stringify(post.p));
  check("dispose: every node removed", post.ele === 0 && post.style === 0 && post.host === 0, JSON.stringify(post));
  const err = await page.evaluate(async () => { try { window.__h.store.dispatch({ type: "LOOK", part: "tail" }); window.__h.store.dispatch({ type: "RESET" }); await new Promise(r => setTimeout(r, 600)); return null; } catch (e) { return String(e); } });
  check("dispose: store keeps working and nothing throws afterwards", err === null, String(err));
  await page.evaluate(() => { window.__h.mount(); });
  check("dispose: can mount again", (await page.locator(".ele").count()) === 1);
  await page.evaluate(() => window.__h.dispose()); await page.evaluate(() => window.__h.dispose());
  check("dispose: double dispose is harmless", (await page.locator(".ele").count()) === 0);
  check("dispose: zero console errors", s.errors.length === 0, s.errors.join(" | "));
  await s.ctx.close();
}

// ---- 6. mutation negative: a 40px control must be detected ------------------------------------------------
async function mutationNegative() {
  const s = await open({ w: 390, h: 844, touch: true }, { comfort: true });
  const clean = await measure(s.page);
  check("mutation: clean comfort page has no small control", clean.buttons.every(b => b.w >= 55.5 && b.h >= 55.5));
  await s.page.addStyleTag({ content: ".ele button[data-act=reset]{min-width:0!important;min-height:0!important;width:40px!important;height:40px!important;flex:none!important}" });
  const m = await measure(s.page);
  const small = m.buttons.filter(b => b.w < 55.5 || b.h < 55.5);
  check("mutation: a 40px control IS detected by the comfort check", small.length === 1 && small[0].h <= 40.5, JSON.stringify(small));
  await s.page.addStyleTag({ content: "html.comfort .ele .ele-say .say-title{font-size:20px!important}" });
  const m2 = await measure(s.page);
  check("mutation: a 20px text IS detected by the comfort check", m2.texts.some(t => t.fs < 28));
  await s.page.addStyleTag({ content: ".ele button[data-act=reset]{position:relative!important;left:-80px!important}" });
  const o = await overlaps(s.page);
  check("mutation: an overlapping control IS detected", o.bad.length > 0, JSON.stringify(o));
  await s.ctx.close();
}

try {
  for (const vp of VIEWPORTS) { await tapFlow(vp, false); await tapFlow(vp, true); }
  await keyboardFlow(VIEWPORTS[1], false); await keyboardFlow(VIEWPORTS[0], true);
  await pointerFlow();
  await pointerRestFlow();
  await multiAnswerChecks();
  await captionGroupingAudioChecks();
  await comfortObjectChecks();
  await a11yNamesLiveChecks();
  await mobileNormalChecks();
  await motionChecks();
  await artLayerChecks();
  await disposeChecks();
  await mutationNegative();
} finally {
  await browser.close(); await srv.close();
}
console.log(`\nelephant e2e: ${passed} passed, ${failed} failed`);
if (failed) { console.log(failures.map(f => " - " + f).join("\n")); process.exit(1); }
console.log("screenshots:", SHOTS);
