// Browser end-to-end tests for behaviours of runtime/stages/drum.view.mjs
// that tests/v2/drum/e2e.mjs does not pin.
//   node tests/v2/drum-view/e2e.mjs
import { startServer, playwright, recorder, eq, ok, openPage } from "../e2e-lib.mjs";
import {
  NEED_CRACK, RESET_CAPTION, START_CAPTION, NAME, SWITCH_NOTE,
  statusFor, origLabel, origPercent,
} from "../../../runtime/stages/drum.text.mjs";
import { initialGame, reduceGame } from "../../../runtime/stages/drum.mjs";
import { pick } from "../engine.mjs";

const srv = await startServer();
const URL_ = `${srv.base}/s/drum.html`;
const pw = playwright();
const browser = await pick(pw).launch();
const R = recorder();
R.setLabel("drum-view");
const { T } = R;

const STAGE = "[data-stage]";
const SEL = {
  strike: '[data-role="strike"]',
  crackVisible: '[data-role="crack"]:not([hidden])',
  tray: '[data-role="tray-wrap"]',
  reset: '[data-role="reset"]',
  closing: '[data-role="closing"]',
  closingVisible: '[data-role="closing"]:not([hidden])',
  tryOther: '[data-role="try-other"]',
  again: '[data-role="again"]',
  invite: '[data-role="invite"]',
  source: "#nd-source-btn",
  sound: "#nd-sound",
};
const tool = (v) => `.tool[data-variant="${v}"]`;
const game = async (page) => JSON.parse(await page.getAttribute(STAGE, "data-game"));
const caption = (page) => page.textContent("#nd-caption");
// Strike caption/sound and secondary fx run after the first painted frame; wait for them
// with a hard deadline instead of reading in the same instant. A miss past the deadline FAILS.
const settled = (page, fn, ms = 500) => page.waitForFunction(fn, null, { timeout: ms, polling: "raf" }).then(() => true, () => false);
const sceneOf = async (page) => page.evaluate(() => JSON.parse(document.getElementById("nd-scene").textContent));
const rootData = async (page) => page.evaluate(() => {
  const r = document.querySelector("[data-stage] .drum-ui");
  if (!r) return null;
  return {
    phase: r.getAttribute("data-phase"),
    variant: r.getAttribute("data-variant"),
    patches: r.getAttribute("data-patches"),
    strikes: r.getAttribute("data-strikes"),
  };
});
const activeMatches = async (page, sel) => page.evaluate((s) => {
  const a = document.activeElement;
  return !!a && typeof a.matches === "function" && a.matches(s);
}, sel);
const waitGame = (page, exp) => page.waitForFunction((e) => {
  const el = document.querySelector("[data-stage]");
  if (!el) return false;
  try {
    const g = JSON.parse(el.getAttribute("data-game") || "{}");
    return Object.entries(e).every(([k, v]) => g[k] === v);
  } catch { return false; }
}, exp, { timeout: 5000 });
const waitCaption = (page, text) => page.waitForFunction((t) => {
  const el = document.getElementById("nd-caption");
  return !!el && el.textContent === t;
}, text, { timeout: 5000 });
const waitCaptionPrefix = (page, prefix) => page.waitForFunction((t) => {
  const el = document.getElementById("nd-caption");
  return !!el && el.textContent.indexOf(t) === 0;
}, prefix, { timeout: 5000 });
function simGame(events) {
  let g = initialGame();
  for (const ev of events) g = reduceGame(g, ev);
  return g;
}
function eqGame(actual, expected, label) {
  for (const k of ["variant", "strikes", "patches", "hits", "phase"]) {
    eq(actual[k], expected[k], `${label || "game"} ${k}`);
  }
}
async function playToEnd(page, variant) {
  await page.locator(SEL.strike).click();
  await page.locator(SEL.strike).click();
  for (let i = 0; i < 5; i++) await page.locator(tool(variant)).click();
  await page.waitForSelector(SEL.closingVisible, { timeout: 5000 });
}

// Stub AudioContext for checks n/o. Implements every method/property that
// runtime/core/audio.mjs uses and counts one per oscillator/buffer-source start().
function audioStubInit() {
  window.__plays = 0;
  const param = (v) => ({
    value: v === undefined ? 0 : v,
    setValueAtTime(x) { this.value = x; },
    exponentialRampToValueAtTime(x) { this.value = x; },
    linearRampToValueAtTime(x) { this.value = x; },
  });
  const gainNode = () => ({ gain: param(0), connect() {}, disconnect() {} });
  class StubAudioContext {
    constructor() {
      this.state = "running";
      this.currentTime = 0;
      this.sampleRate = 48000;
      this.destination = {};
    }
    createGain() { return gainNode(); }
    createBiquadFilter() { return { type: "", frequency: param(0), connect() {}, disconnect() {} }; }
    createDynamicsCompressor() {
      return {
        threshold: param(0), knee: param(0), ratio: param(0),
        attack: param(0), release: param(0), connect() {}, disconnect() {},
      };
    }
    createBuffer(channels, length, sampleRate) {
      return { getChannelData() { return new Float32Array(length); } };
    }
    createBufferSource() {
      return {
        buffer: null,
        connect() {}, disconnect() {}, stop() {},
        start() { window.__plays += 1; },
      };
    }
    createOscillator() {
      return {
        type: "", frequency: param(0), detune: param(0),
        connect() {}, disconnect() {}, stop() {},
        start() { window.__plays += 1; },
      };
    }
    resume() { return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
  }
  try {
    Object.defineProperty(window, "AudioContext", { value: StubAudioContext, configurable: true, writable: true });
  } catch { window.AudioContext = StubAudioContext; }
  try {
    Object.defineProperty(window, "webkitAudioContext", { value: StubAudioContext, configurable: true, writable: true });
  } catch { window.webkitAudioContext = StubAudioContext; }
}

async function assertClosing(page, scene, variant) {
  const other = variant === "peg" ? "hide" : "peg";
  const line = scene.lines.find((l) => l.id === variant);
  ok(!!line, `scene line ${variant} exists`);
  await page.waitForSelector(SEL.closingVisible, { timeout: 5000 });
  eq(await page.locator(SEL.closing).isVisible(), true, "closing is visible");
  eq(await page.evaluate(() => {
    const a = document.activeElement;
    return a ? a.id : null;
  }), "drum-closing-h", "closing heading is document.activeElement");
  eq(await page.evaluate(() => {
    const a = document.activeElement;
    return a ? a.tagName : null;
  }), "H2", "active element tag is H2");
  eq(await activeMatches(page, "h2#drum-closing-h"), true, "activeElement matches h2#drum-closing-h");
  eq(await page.evaluate(() => document.querySelector('[data-role="tray-wrap"]').hidden), true, "tray hidden while ended");
  eq(await page.locator(SEL.tray).isVisible(), false, "tray not visible while ended");

  const data = await page.evaluate(() => {
    const colsEl = document.querySelector('[data-role="cols"]');
    const cols = colsEl ? Array.from(colsEl.querySelectorAll(":scope > div.col")) : [];
    const directPs = (col) => Array.from(col.querySelectorAll(":scope > p")).map((p) => p.textContent);
    const c1 = cols.length > 0 ? cols[0] : null;
    const c2 = cols.length > 1 ? cols[1] : null;
    const c3 = cols.length > 2 ? cols[2] : null;
    return {
      closingHidden: document.querySelector('[data-role="closing"]').hidden,
      colCount: cols.length,
      headings: cols.map((c) => {
        const h3 = c.querySelector(":scope > h3");
        return h3 ? h3.textContent : null;
      }),
      col1Ps: c1 ? directPs(c1) : [],
      col2Ps: c2 ? directPs(c2) : [],
      blockquotes: c2 ? Array.from(c2.querySelectorAll("blockquote.reg")).map((bq) => ({
        snippet: bq.querySelector("p") ? bq.querySelector("p").textContent : null,
        footer: bq.querySelector("footer") ? bq.querySelector("footer").textContent : null,
      })) : [],
      btns: c2 ? Array.from(c2.querySelectorAll("a.btn")).map((a) => ({
        text: a.textContent,
        href: a.href,
        hrefAttr: a.getAttribute("href"),
        rel: a.getAttribute("rel"),
        lang: a.getAttribute("lang"),
      })) : [],
      col3Ps: c3 ? directPs(c3) : [],
      tryOther: document.querySelector('[data-role="try-other"]').textContent,
    };
  });

  eq(data.closingHidden, false, "closing hidden flag is false");
  eq(data.colCount, 3, "exactly 3 div.col in closing cols");
  eq(JSON.stringify(data.headings), JSON.stringify(["你看到的", "經文說的", "模型的限制"]), "closing h3 texts");

  const expectedSaw = (scene.closing.sawByLine && scene.closing.sawByLine[variant]) || scene.closing.saw;
  ok(data.col1Ps.length >= 1, "column 1 has at least one p");
  eq(data.col1Ps[data.col1Ps.length - 1], expectedSaw, "column 1 last p is saw text for the line");
  eq(JSON.stringify(data.col1Ps), JSON.stringify(["現代改編／示意", expectedSaw]), "column 1 p texts exactly");

  eq(JSON.stringify(data.col2Ps), JSON.stringify([scene.claim.statement]), "column 2 statement p exactly");

  const expectedQuotes = scene.quotes.filter((q) => q.line === variant || q.line === "both");
  eq(data.blockquotes.length, expectedQuotes.length, "blockquote.reg count equals quotes for this line plus both");
  ok(expectedQuotes.length >= 1, "at least one expected closing quote");
  const bothQuotes = scene.quotes.filter((q) => q.line === "both");
  if (bothQuotes.length > 0) {
    ok(expectedQuotes.some((q) => q.line === "both"), "expected quotes include a both quote");
    for (const bq of bothQuotes) {
      ok(data.blockquotes.some((b) => b.snippet === bq.snippet), "rendered closing includes the both quote snippet");
    }
  }
  for (let i = 0; i < expectedQuotes.length; i++) {
    const q = expectedQuotes[i];
    eq(data.blockquotes[i].snippet, q.snippet, `blockquote ${i} snippet`);
    const claimId = typeof scene.claim === "string" ? scene.claim : scene.claim && scene.claim.id;
    const isClaim = q.witness === "claim";
    const src = isClaim ? null : scene.witnesses[q.witness];
    const identity = isClaim ? (claimId ? `｜命題 ${claimId}` : "") : `｜證據 ${q.witness}`;
    const fieldSeg = q.field ? `｜登錄欄位：${q.field}` : "";
    const from = src ? `${src.title}｜${src.locator}` : "命題說明（登錄）";
    const expectedFooter = `登錄摘要，不是經文原句${identity}${fieldSeg}｜出處：${from}`;
    eq(data.blockquotes[i].footer, expectedFooter, `blockquote ${i} footer`);
  }

  const wit = scene.witnesses[line.witness];
  ok(!!wit, "line witness exists in scene.witnesses");
  eq(data.btns.length, 1, "column 2 has exactly one a.btn");
  eq(data.btns[0].text, "開啟原典（外部網站）", "source link text");
  eq(data.btns[0].href, wit.url, "source link href property");
  eq(data.btns[0].hrefAttr, wit.url, "source link href attribute");
  eq(data.btns[0].rel, "noopener", "source link rel");
  eq(data.btns[0].lang, "en", "source link lang");

  eq(JSON.stringify(data.col3Ps), JSON.stringify([scene.closing.limits, scene.claim.limitations]), "column 3 p texts exactly");
  eq(data.tryOther, `試${NAME[other]}線`, "try-other text from NAME");
  eq(data.tryOther, variant === "peg" ? "試牛皮線" : "試木楔線", "try-other text literal");
}

try {
  await T("a start caption equals START_CAPTION exactly", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      await waitCaption(page, START_CAPTION);
      eq(await caption(page), START_CAPTION, "start caption");
      eq(await caption(page), "這是示意模型：先敲幾下，看鼓會怎樣。", "start caption literal");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("b root dataset mirrors state on load and after crack plus peg patch", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      const initial = await rootData(page);
      eq(initial.phase, "intact", "initial data-phase");
      eq(initial.variant, "", "initial data-variant");
      eq(initial.patches, "0", "initial data-patches");
      eq(initial.strikes, "0", "initial data-strikes");
      eqGame(await game(page), initialGame(), "initial game");
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { phase: "patching", variant: "peg", patches: 1, strikes: 2 });
      const after = await rootData(page);
      eq(after.phase, "patching", "data-phase after peg patch");
      eq(after.variant, "peg", "data-variant after peg patch");
      eq(after.patches, "1", "data-patches after peg patch");
      eq(after.strikes, "2", "data-strikes after peg patch");
      eqGame(await game(page), simGame([
        { type: "STRIKE" }, { type: "STRIKE" },
        { type: "SWITCH_VARIANT", variant: "peg" }, { type: "PATCH" },
      ]), "game after peg patch");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("c patching before a crack announces NEED_CRACK and does not patch", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      eq(await page.evaluate(() => document.querySelector('[data-role="tray-wrap"]').hidden), true, "tray hidden on fresh load");
      eq(await page.locator(SEL.tray).isVisible(), false, "tray not visible on fresh load");
      await page.$eval('.tool[data-variant="peg"]', (b) => b.click());
      await waitCaption(page, NEED_CRACK);
      eq(await caption(page), NEED_CRACK, "NEED_CRACK caption");
      eq(await caption(page), "鼓還沒有裂。先敲兩下。", "NEED_CRACK literal");
      eq((await rootData(page)).patches, "0", "data-patches stays 0");
      eq((await rootData(page)).phase, "intact", "data-phase stays intact");
      eq((await game(page)).patches, 0, "game patches stays 0");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("d crack buttons hidden until a variant is chosen, then exactly one shows", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      const crackStates = async () => page.$$eval('[data-role="crack"]', (els) => els.map((e) => ({
        slot: e.getAttribute("data-slot"), hidden: e.hidden,
      })));
      let cracks = await crackStates();
      eq(cracks.length, 5, "five crack buttons total");
      ok(cracks.every((c) => c.hidden === true), "all crack buttons hidden on load");
      eq(await page.locator(SEL.crackVisible).count(), 0, "no visible crack button on load");
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await waitGame(page, { phase: "cracked", variant: null, patches: 0, strikes: 2 });
      cracks = await crackStates();
      ok(cracks.every((c) => c.hidden === true), "all crack buttons still hidden after crack with no variant");
      eq(await page.locator(SEL.crackVisible).count(), 0, "no visible crack button before variant chosen");
      await page.locator(tool("peg")).click();
      await waitGame(page, { phase: "patching", variant: "peg", patches: 1 });
      cracks = await crackStates();
      const visible = cracks.filter((c) => !c.hidden);
      eq(visible.length, 1, "exactly one crack button not hidden after peg patch");
      eq(visible[0].slot, "1", "visible crack slot is slot 1 after one patch");
      eq(await page.locator(SEL.crackVisible).count(), 1, "exactly one visible crack button after peg patch");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("e tool selection marks peg selected and hide unselected", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      eq(await page.getAttribute(tool("peg"), "data-selected"), "false", "peg data-selected initially");
      eq(await page.getAttribute(tool("hide"), "data-selected"), "false", "hide data-selected initially");
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { phase: "patching", variant: "peg", patches: 1 });
      eq(await page.getAttribute(tool("peg"), "data-selected"), "true", "peg data-selected after peg patch");
      eq(await page.getAttribute(tool("hide"), "data-selected"), "false", "hide data-selected after peg patch");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("f invite follows intact cracked patched and hides when ended", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      const scene = await sceneOf(page);
      const inviteHidden = () => page.evaluate(() => document.querySelector('[data-role="invite"]').hidden);
      eq(await inviteHidden(), false, "invite not hidden on load");
      eq(await page.locator(SEL.invite).isVisible(), true, "invite visible on load");
      eq(await page.textContent(SEL.invite), scene.invite.intact, "invite intact text");
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await waitGame(page, { phase: "cracked", strikes: 2 });
      eq(await inviteHidden(), false, "invite not hidden after crack");
      eq(await page.textContent(SEL.invite), scene.invite.cracked, "invite cracked text");
      await page.locator(tool("peg")).click();
      await waitGame(page, { phase: "patching", variant: "peg", patches: 1 });
      eq(await inviteHidden(), false, "invite not hidden after patch");
      eq(await page.textContent(SEL.invite), scene.invite.patched, "invite patched text");
      for (let i = 0; i < 4; i++) await page.locator(tool("peg")).click();
      await page.waitForSelector(SEL.closingVisible, { timeout: 5000 });
      eq((await game(page)).phase, "ended", "game ended for invite check");
      eq(await inviteHidden(), true, "invite hidden when ended");
      eq(await page.locator(SEL.invite).isVisible(), false, "invite not visible when ended");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("g meter and status match origPercent origLabel and statusFor after two peg patches", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { phase: "patching", variant: "peg", patches: 2, strikes: 2 });
      const g = await game(page);
      eqGame(g, simGame([
        { type: "STRIKE" }, { type: "STRIKE" },
        { type: "SWITCH_VARIANT", variant: "peg" }, { type: "PATCH" }, { type: "PATCH" },
      ]), "game after two peg patches");
      const width = await page.evaluate(() => document.querySelector('[data-role="orig-fill"]').style.width);
      eq(width, `${origPercent(g)}%`, "orig-fill width from origPercent(g)");
      eq(width, "60%", "orig-fill width literal for two patches");
      const percent = parseInt(width, 10);
      ok(percent > 0 && percent < 100, "orig percent strictly between 0 and 100");
      eq(width, `${percent}%`, "orig-fill width is exactly the percent");
      const aria = await page.getAttribute('[data-role="orig-bar"]', "aria-label");
      eq(aria, origLabel(g), "orig-bar aria-label from origLabel(g)");
      eq(aria, "原來的木頭：超過一半", "orig-bar aria-label literal");
      const labelText = await page.textContent('[data-role="orig-label"]');
      eq(labelText, origLabel(g), "orig-label text from origLabel(g)");
      eq(labelText, aria, "orig-label text equals orig-bar aria-label");
      const status = await page.textContent('[data-role="status"]');
      eq(status, statusFor(g), "status text from statusFor(g)");
      eq(status, "材料：木楔。已補 2 處。", "status text literal");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("h switching lines announces the switch prefix once, then clears it", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      const prefix = `換成${NAME.hide}線，重新從裂開的鼓開始。${SWITCH_NOTE}`;
      eq(prefix, "換成牛皮線，重新從裂開的鼓開始。這是另一個版本的細節，不是同一次事件的下一步。", "switch prefix literal");
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { variant: "peg", patches: 1 });
      await page.locator(tool("hide")).click();
      await waitGame(page, { variant: "hide", patches: 1, phase: "patching" });
      await waitCaptionPrefix(page, prefix);
      const cap1 = await caption(page);
      ok(cap1.startsWith(`換成${NAME.hide}線，重新從裂開的鼓開始。`), "switch caption starts with switch sentence");
      ok(cap1.startsWith(prefix), "switch caption starts with full switch prefix including SWITCH_NOTE");
      eq(cap1, prefix + "纏上牛皮（已補 1 處）。原有的美聲不再（示意）。", "switch caption exact full text");
      eq((await rootData(page)).variant, "hide", "data-variant is hide after switch");
      await page.locator(tool("hide")).click();
      await waitGame(page, { variant: "hide", patches: 2 });
      const cap2 = await caption(page);
      ok(!cap2.includes(SWITCH_NOTE), "second hide caption does not contain SWITCH_NOTE");
      eq(cap2, "纏上牛皮（已補 2 處）。原有的美聲不再（示意）。", "second hide caption exact text");
      eq((await rootData(page)).variant, "hide", "data-variant stays hide");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("i closing contents for the peg line", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      const scene = await sceneOf(page);
      await playToEnd(page, "peg");
      eq((await game(page)).phase, "ended", "peg game ended");
      eq((await game(page)).variant, "peg", "peg game variant");
      eq((await game(page)).patches, 5, "peg game patches");
      await assertClosing(page, scene, "peg");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("j closing contents for the hide line", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      const scene = await sceneOf(page);
      await playToEnd(page, "hide");
      eq((await game(page)).phase, "ended", "hide game ended");
      eq((await game(page)).variant, "hide", "hide game variant");
      eq((await game(page)).patches, 5, "hide game patches");
      await assertClosing(page, scene, "hide");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("k try-other while ended switches to hide, hides closing and focuses hide tool", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      await playToEnd(page, "peg");
      const prefix = `換成${NAME.hide}線，重新從裂開的鼓開始。`;
      await page.locator(SEL.tryOther).click();
      await waitGame(page, { variant: "hide", phase: "cracked", patches: 0 });
      await page.waitForFunction(() => document.querySelector('[data-role="closing"]').hidden === true, null, { timeout: 5000 });
      await waitCaptionPrefix(page, prefix);
      eq(await page.evaluate(() => document.querySelector('[data-role="closing"]').hidden), true, "closing hidden after try-other");
      eq(await page.locator(SEL.closing).isVisible(), false, "closing not visible after try-other");
      eq((await rootData(page)).variant, "hide", "data-variant is hide after try-other");
      const cap = await caption(page);
      ok(cap.startsWith(prefix), "try-other caption starts with switch sentence");
      eq(cap, prefix + SWITCH_NOTE, "try-other caption exact switch prefix");
      eq(await activeMatches(page, '.tool[data-variant="hide"]'), true, "activeElement is hide tool after try-other");
      eq(await page.evaluate(() => {
        const a = document.activeElement;
        return a ? a.getAttribute("data-variant") : null;
      }), "hide", "focused tool variant is hide");
      eq(await page.evaluate(() => document.querySelector('[data-role="tray-wrap"]').hidden), false, "tray visible again after try-other");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("l reset caption and focus to strike on closing exit", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { variant: "peg", patches: 1, strikes: 2 });
      await page.locator(SEL.reset).click();
      await waitGame(page, { phase: "intact", variant: null, patches: 0, strikes: 0 });
      await waitCaption(page, RESET_CAPTION);
      eq(await caption(page), RESET_CAPTION, "reset caption from patching");
      eq(await caption(page), "已重來：鼓回到完好。", "reset caption literal");
      eq((await rootData(page)).phase, "intact", "data-phase intact after reset from patching");
      // drum.view render moves focus to the strike only on the closing-hidden
      // transition, so pin reset -> strike focus via reset from the ending.
      await playToEnd(page, "peg");
      await page.locator(SEL.reset).click();
      await waitGame(page, { phase: "intact", variant: null, patches: 0, strikes: 0 });
      await page.waitForFunction(() => document.querySelector('[data-role="closing"]').hidden === true, null, { timeout: 5000 });
      eq(await caption(page), RESET_CAPTION, "reset caption from ending");
      eq((await rootData(page)).phase, "intact", "data-phase intact after reset from ending");
      eq(await activeMatches(page, '[data-role="strike"]'), true, "reset from ending focuses strike");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("m again from the ending hides closing and focuses strike", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      await playToEnd(page, "hide");
      await page.locator(SEL.again).click();
      await waitGame(page, { phase: "intact", variant: null, patches: 0, strikes: 0 });
      await page.waitForFunction(() => document.querySelector('[data-role="closing"]').hidden === true, null, { timeout: 5000 });
      eq(await page.evaluate(() => document.querySelector('[data-role="closing"]').hidden), true, "closing hidden after again");
      eq(await page.locator(SEL.closing).isVisible(), false, "closing not visible after again");
      eq(await caption(page), RESET_CAPTION, "again caption is reset caption");
      eq((await rootData(page)).phase, "intact", "data-phase intact after again");
      eq(await page.evaluate(() => document.querySelector('[data-role="tray-wrap"]').hidden), true, "tray hidden while intact after again");
      eq(await activeMatches(page, '[data-role="strike"]'), true, "again focuses strike because tray is hidden");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("n audio is played when sound is on and never when sound is off", async () => {
    let on; let off;
    try {
      on = await openPage(browser, URL_, { width: 390, init: audioStubInit });
      const page = on.page;
      eq(await page.evaluate(() => window.__plays), 0, "no audio starts after load with stub");
      eq(await page.textContent(SEL.sound), "聲音：關", "sound off initially");
      await page.locator(SEL.sound).click();
      eq(await page.textContent(SEL.sound), "聲音：開", "sound on text after toggle");
      eq(await page.getAttribute(SEL.sound, "aria-pressed"), "true", "sound aria-pressed true after toggle");
      const c0 = await page.evaluate(() => window.__plays);
      await page.evaluate((v) => { window.__playsBefore = v; }, c0);
      await page.locator(SEL.strike).click();
      await waitGame(page, { strikes: 1 });
      ok(await settled(page, () => window.__plays > window.__playsBefore), "first strike increases audio starts when sound on (within 500ms)");
      const c1 = await page.evaluate(() => window.__plays);
      ok(c1 > c0, "first strike increases audio starts when sound on");
      eq(c1, c0 + 2, "first strike starts oscillator plus noise source");
      await page.evaluate((v) => { window.__playsBefore = v; }, c1);
      await page.locator(SEL.strike).click();
      await waitGame(page, { strikes: 2, phase: "cracked" });
      ok(await settled(page, () => window.__plays > window.__playsBefore), "cracking strike increases audio starts (within 500ms)");
      const c2 = await page.evaluate(() => window.__plays);
      ok(c2 > c1, "cracking strike increases audio starts");
      eq(c2, c1 + 2, "cracking strike starts oscillator plus noise source");
      await page.locator(tool("peg")).click();
      await waitGame(page, { variant: "peg", patches: 1 });
      const c3 = await page.evaluate(() => window.__plays);
      ok(c3 > c2, "peg patch increases audio starts");
      eq(c3, c2 + 2, "peg patch starts oscillator plus noise source");
    } finally { if (on) await on.ctx.close(); }
    try {
      off = await openPage(browser, URL_, { width: 390, init: audioStubInit });
      const page = off.page;
      eq(await page.textContent(SEL.sound), "聲音：關", "sound left off on fresh page");
      const d0 = await page.evaluate(() => window.__plays);
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { variant: "peg", patches: 1, strikes: 2 });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const d1 = await page.evaluate(() => window.__plays);
      eq(d1, d0, "audio starts unchanged while sound is off");
    } finally { if (off) await off.ctx.close(); }
  });

  await T("o strike caption depends on the sound switch on the hide line", async () => {
    let on; let off;
    try {
      on = await openPage(browser, URL_, { width: 390, init: audioStubInit });
      const page = on.page;
      await page.locator(SEL.sound).click();
      eq(await page.textContent(SEL.sound), "聲音：開", "sound on for strike caption check");
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("hide")).click();
      await waitGame(page, { variant: "hide", patches: 1, strikes: 2 });
      await page.locator(SEL.strike).click();
      await waitGame(page, { variant: "hide", patches: 1, strikes: 3 });
      ok(await settled(page, () => document.getElementById("nd-caption").textContent === "敲了一下。鼓聲：略悶（現代示意，非古代鼓聲重建）。"), "sound-on hide strike caption exact (within 500ms)");
      const capOn = await caption(page);
      ok(!capOn.includes("聲音關閉中"), "sound-on hide strike caption has no sound-off note");
      eq(capOn, "敲了一下。鼓聲：略悶（現代示意，非古代鼓聲重建）。", "sound-on hide strike caption exact");
    } finally { if (on) await on.ctx.close(); }
    try {
      off = await openPage(browser, URL_, { width: 390, init: audioStubInit });
      const page = off.page;
      eq(await page.textContent(SEL.sound), "聲音：關", "sound off for strike caption check");
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("hide")).click();
      await waitGame(page, { variant: "hide", patches: 1, strikes: 2 });
      await page.locator(SEL.strike).click();
      await waitGame(page, { variant: "hide", patches: 1, strikes: 3 });
      ok(await settled(page, () => document.getElementById("nd-caption").textContent === "敲了一下。鼓聲：略悶（現代示意，非古代鼓聲重建；聲音關閉中，只顯示文字）。"), "sound-off hide strike caption exact (within 500ms)");
      const capOff = await caption(page);
      ok(capOff.includes("聲音關閉中"), "sound-off hide strike caption contains sound-off note");
      eq(capOff, "敲了一下。鼓聲：略悶（現代示意，非古代鼓聲重建；聲音關閉中，只顯示文字）。", "sound-off hide strike caption exact");
    } finally { if (off) await off.ctx.close(); }
  });

  await T("p a reading source event does not re-announce the caption", async () => {
    let ctx; let page;
    try {
      ({ page, ctx } = await openPage(browser, URL_, { width: 390 }));
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { variant: "peg", patches: 1 });
      const patchCaptionText = "補上木楔（已補 1 處）。原來的木頭少了一些。";
      await waitCaption(page, patchCaptionText);
      eq(await caption(page), patchCaptionText, "patch caption before source event");
      await page.evaluate(() => { document.getElementById("nd-caption").textContent = "X"; });
      eq(await caption(page), "X", "caption manually set to X");
      await page.locator(SEL.source).click();
      await page.waitForFunction(() => {
        const d = document.getElementById("nd-source-dialog");
        return !!d && d.open === true;
      }, null, { timeout: 5000 });
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => {
        const d = document.getElementById("nd-source-dialog");
        return !!d && d.open === false;
      }, null, { timeout: 5000 });
      eq(await caption(page), "X", "caption still X after source drawer open and Escape");
      ok((await caption(page)) !== patchCaptionText, "caption was not reset to the last patch caption");
      eq((await game(page)).patches, 1, "game patches unchanged by source event");
      eq((await game(page)).variant, "peg", "game variant unchanged by source event");
    } finally { if (ctx) await ctx.close(); }
  });

  // ---- motion feedback (default motion: no reduced-motion preference, no comfort) ----
  const FX_SPY = () => {
    window.__fxAdds = [];
    const arm = () => {
      const fx = document.querySelector('[data-role="fx"]');
      if (!fx) { requestAnimationFrame(arm); return; }
      new MutationObserver((ms) => {
        for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) window.__fxAdds.push(n.className);
      }).observe(fx, { childList: true });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm); else arm();
  };
  const fxAdds = (page) => page.evaluate(() => window.__fxAdds.slice());
  const chipCount = (list) => list.filter((c) => c === "chip").length;
  const hasClass = (page, sel, cls) => page.evaluate(([s, c]) => {
    const n = document.querySelector(s);
    if (!n) throw new Error("missing " + s);
    return n.classList.contains(c);
  }, [sel, cls]);

  await T("q strike feedback: shake and chips only once cracked; 6 chips on the cracking strike, 4 after", async () => {
    let ctx;
    try {
      const o = await openPage(browser, URL_, { init: FX_SPY, reducedMotion: "no-preference" });
      ctx = o.ctx; const page = o.page;
      await page.locator(SEL.strike).click();
      await waitGame(page, { strikes: 1, phase: "intact" });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      eq(await hasClass(page, ".drum-ui .stage", "shake"), false, "no shake on an intact strike");
      eq(chipCount(await fxAdds(page)), 0, "no chips on an intact strike");
      eq(await hasClass(page, ".drum-ui .drum-main", "squash"), true, "squash on any strike");
      await page.locator(SEL.strike).click();
      await waitGame(page, { strikes: 2, phase: "cracked", hits: 0 });
      ok(await settled(page, () => document.querySelector(".drum-ui .stage").classList.contains("shake")), "shake on the cracking strike (within 500ms)");
      eq(await hasClass(page, ".drum-ui .stage", "shake"), true, "shake on the cracking strike");
      ok(await settled(page, () => window.__fxAdds.filter((c) => c === "chip").length === 6), "6 chips on the cracking strike (hits 0) (within 500ms)");
      eq(chipCount(await fxAdds(page)), 6, "6 chips on the cracking strike (hits 0)");
      await page.locator(SEL.strike).click();
      await waitGame(page, { strikes: 3, hits: 1 });
      ok(await settled(page, () => window.__fxAdds.filter((c) => c === "chip").length === 10), "4 more chips on a strike after the crack (hits 1) (within 500ms)");
      eq(chipCount(await fxAdds(page)), 10, "4 more chips on a strike after the crack (hits 1)");
      eq(o.errs.page.length, 0, "no page errors: " + o.errs.page.join(" | "));
    } finally { if (ctx) await ctx.close(); }
  });

  await T("r each patch snaps the mark of its own slot and flies one piece in", async () => {
    let ctx;
    try {
      const o = await openPage(browser, URL_, { init: FX_SPY, reducedMotion: "no-preference" });
      ctx = o.ctx; const page = o.page;
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await waitGame(page, { phase: "cracked" });
      for (let k = 1; k <= 5; k++) {
        await page.locator(tool("hide")).click();
        await waitGame(page, { patches: k });
        const snapped = await page.evaluate(() => [...document.querySelectorAll(".drum-ui svg.drum-art .mark")]
          .filter((n) => n.classList.contains("snap")).map((n) => +n.dataset.slot));
        eq(JSON.stringify(snapped), JSON.stringify([...Array(k).keys()]), `slots 0..${k - 1} snapped after patch ${k}`);
        const flies = (await fxAdds(page)).filter((c) => c.indexOf("pfly") >= 0);
        eq(flies.length, k, `one flying piece per patch after patch ${k}`);
        eq(flies[k - 1], "chip pfly hide", "flying piece carries the variant class");
      }
      eq(o.errs.page.length, 0, "no page errors: " + o.errs.page.join(" | "));
    } finally { if (ctx) await ctx.close(); }
  });

  await T("s patcher strike reaction is cleared when its CSS animation ends", async () => {
    let ctx;
    try {
      const o = await openPage(browser, URL_, { reducedMotion: "no-preference" });
      ctx = o.ctx; const page = o.page;
      await page.locator(SEL.strike).click();
      await waitGame(page, { strikes: 1 });
      ok(await settled(page, () => document.querySelector(".drum-ui svg.patcher").classList.contains("react-strike")), "react-strike set by the strike (within 500ms)");
      eq(await hasClass(page, ".drum-ui svg.patcher", "react-strike"), true, "react-strike set by the strike");
      await page.waitForFunction(() => !document.querySelector(".drum-ui svg.patcher").classList.contains("react-strike"), null, { timeout: 3000 });
      eq(await hasClass(page, ".drum-ui svg.patcher", "react-strike"), false, "react-strike removed after animationend");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("t pointer press feedback on the strike button toggles is-pressed on the drum root", async () => {
    let ctx;
    try {
      const o = await openPage(browser, URL_);
      ctx = o.ctx; const page = o.page;
      const box = await page.locator(SEL.strike).boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      eq(await hasClass(page, ".drum-ui", "is-pressed"), true, "is-pressed while the pointer is down");
      await page.mouse.up();
      eq(await hasClass(page, ".drum-ui", "is-pressed"), false, "is-pressed cleared on pointer up");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("u without Element.animate the drum still plays and leaves no stray pieces", async () => {
    let ctx;
    try {
      const o = await openPage(browser, URL_, { reducedMotion: "no-preference", init: () => { Element.prototype.animate = undefined; } });
      ctx = o.ctx; const page = o.page;
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { strikes: 3, patches: 1, variant: "peg" });
      eq(await page.evaluate(() => document.querySelector('[data-role="fx"]').children.length), 0, "pieces removed at once without animate");
      eq(o.errs.page.length, 0, "no page errors: " + o.errs.page.join(" | "));
    } finally { if (ctx) await ctx.close(); }
  });

  await T("v the ended closing is re-rendered from state on any re-render", async () => {
    let ctx;
    try {
      const o = await openPage(browser, URL_);
      ctx = o.ctx; const page = o.page;
      await playToEnd(page, "peg");
      await page.waitForSelector(SEL.closingVisible, { timeout: 5000 });
      const cols = () => page.evaluate(() => document.querySelector('[data-role="cols"]').textContent);
      const good = await cols();
      ok(good.length > 20, "closing columns filled");
      await page.evaluate(() => { document.querySelector('[data-role="cols"]').textContent = "X"; });
      await page.locator(SEL.source).click();
      await page.waitForFunction(() => document.getElementById("nd-source-dialog").open === true, null, { timeout: 5000 });
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.querySelector('[data-role="cols"]').textContent !== "X", null, { timeout: 3000 });
      eq(await cols(), good, "closing columns rebuilt from state");
    } finally { if (ctx) await ctx.close(); }
  });

  await T("w opening the source drawer after a patch replays no sound or piece", async () => {
    let ctx;
    try {
      const o = await openPage(browser, URL_, { reducedMotion: "no-preference", init: `(${audioStubInit})();(${FX_SPY})();` });
      ctx = o.ctx; const page = o.page;
      await page.locator(SEL.sound).click();
      await page.locator(SEL.strike).click();
      await page.locator(SEL.strike).click();
      await page.locator(tool("peg")).click();
      await waitGame(page, { variant: "peg", patches: 1, strikes: 2 });
      const plays0 = await page.evaluate(() => window.__plays);
      const adds0 = (await fxAdds(page)).length;
      ok(plays0 > 0, "sound played before the source event");
      ok(adds0 > 0, "pieces flew before the source event");
      const hist0 = await page.getAttribute(STAGE, "data-history");
      await page.locator(SEL.source).click();
      await page.waitForFunction(() => document.getElementById("nd-source-dialog").open === true, null, { timeout: 5000 });
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.getElementById("nd-source-dialog").open === false, null, { timeout: 5000 });
      ok((await page.getAttribute(STAGE, "data-sources")).length > 0, "the source view was recorded");
      eq(await page.getAttribute(STAGE, "data-history"), hist0, "history length unchanged by the source event");
      eq(await page.evaluate(() => window.__plays), plays0, "no sound replayed by the source event");
      eq((await fxAdds(page)).length, adds0, "no piece or chip replayed by the source event");
      eq(o.errs.page.length, 0, "no page errors: " + o.errs.page.join(" | "));
    } finally { if (ctx) await ctx.close(); }
  });

  await T("x scene data without a closing keeps the static page and reports the view guard", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try {
      const page = await ctx.newPage();
      await page.route("**/s/drum.html", async (r) => {
        const res = await r.fetch();
        const html = (await res.text()).replace(/(<script type="application\/json" id="nd-scene">)([\s\S]*?)(<\/script>)/, (m, a, json, c) => {
          const d = JSON.parse(json); delete d.closing; return a + JSON.stringify(d) + c;
        });
        await r.fulfill({ response: res, body: html, headers: { ...res.headers(), "content-type": "text/html;charset=utf-8" } });
      });
      await page.goto(URL_);
      await page.waitForSelector("[data-stage][data-boot-error]", { timeout: 8000 });
      const st = await page.evaluate(() => {
        const h = document.querySelector("[data-stage]");
        return { err: h.getAttribute("data-boot-error"), enhanced: h.hasAttribute("data-enhanced"), ready: h.dataset.ready || "", ui: !!h.querySelector(".drum-ui") };
      });
      eq(st.err, "drum view needs the scene data (nd-scene)", "boot error is the view's scene guard");
      eq(st.enhanced, false, "page not enhanced");
      eq(st.ready, "", "page not marked ready");
      eq(st.ui, false, "no drum UI left behind");
    } finally { await ctx.close(); }
  });

  await T("y dispose cancels every animation still running and removes the drum UI", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "no-preference" });
    try {
      const page = await ctx.newPage();
      await page.addInitScript(() => {
        window.__anims = [];
        const orig = Element.prototype.animate;
        Element.prototype.animate = function (...a) { const x = orig.apply(this, a); window.__anims.push(x); return x; };
      });
      await page.route("**/s/drum.html", async (r) => {
        const res = await r.fetch();
        const html = (await res.text()).replace('<script type="module" src="../runtime/boot.mjs"></script>', "")
          .replace('data-stage="drum"', 'data-held-stage="drum"');
        await r.fulfill({ response: res, body: html, headers: { ...res.headers(), "content-type": "text/html;charset=utf-8" } });
      });
      await page.goto(URL_);
      const out = await page.evaluate(async () => {
        const m = await import("/runtime/boot.mjs");
        const h = document.querySelector("[data-held-stage]");
        h.setAttribute("data-stage", h.getAttribute("data-held-stage"));
        window.__r = await m.boot(document, window);
        const s = window.__r.store;
        s.dispatch({ type: "STRIKE" }); s.dispatch({ type: "STRIKE" });
        s.dispatch({ type: "SWITCH_VARIANT", variant: "hide" }); s.dispatch({ type: "PATCH" });
        const waitStart = performance.now();
        while (performance.now() - waitStart < 500) {
          // WebKit may already have finished the short strike animations; what matters is that
          // a burst is still live when dispose runs.
          if (window.__anims.filter((a) => a.playState === "running").length >= 7) break;
          await new Promise((r) => requestAnimationFrame(r));
        }
        const before = window.__anims.map((a) => a.playState);
        window.__r.dispose();
        return { before, after: window.__anims.map((a) => a.playState), ui: !!document.querySelector(".drum-ui") };
      });
      const liveBefore = out.before.filter((p) => p === "running").length;
      ok(liveBefore >= 7, "chips and a flying piece still running before dispose: " + out.before.join(","));
      eq(out.after.filter((p) => p === "running").length, 0, "no animation left running after dispose: " + out.after.join(","));
      eq(out.ui, false, "drum UI removed by dispose");
    } finally { await ctx.close(); }
  });
} finally {
  await browser.close().catch(() => {});
  await srv.close().catch(() => {});
}
process.exit(R.summary() ? 1 : 0);
