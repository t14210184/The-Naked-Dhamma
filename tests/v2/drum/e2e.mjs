// Browser tests for s/drum.html (Chromium: 320, 390, 1440). WebKit is NOT run locally.
//   node tests/v2/drum/e2e.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { startServer, playwright, loadAxe, recorder, eq, ok, openPage, ROOT } from "../e2e-lib.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-a";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = await startServer();
const URL_ = `${srv.base}/s/drum.html`;
const pw = playwright();
const browser = await pick(pw).launch();
const R = recorder();
const { T } = R;

const STAGE = "[data-stage]";
const SEL = { strike: '[data-role="strike"]', crack: '[data-role="crack"]:not([hidden])', tray: '[data-role="tray-wrap"]', reset: '[data-role="reset"]', closing: '[data-role="closing"]:not([hidden])', tryOther: '[data-role="try-other"]', again: '[data-role="again"]', invite: '[data-role="invite"]', source: "#nd-source-btn", sound: "#nd-sound", comfort: "#nd-comfort", theme: "#nd-theme" };
const tool = (v) => `.tool[data-variant="${v}"]`;
const game = async (page) => JSON.parse(await page.getAttribute(STAGE, "data-game"));
const hist = async (page) => +(await page.getAttribute(STAGE, "data-history"));
const caption = (page) => page.textContent("#nd-caption");
// Strike caption/sound and secondary fx run after the first painted frame (t57); wait for them
// with a hard deadline instead of reading in the same instant. A miss past the deadline FAILS.
const settled = (page, fn, ms = 500) => page.waitForFunction(fn, null, { timeout: ms, polling: "raf" }).then(() => true, () => false);
const PEG_BANNED = /悶|聲音變|鼓聲不見/;
const LIVE_RECORDER = () => {
  window.__live = [];
  const obs = new MutationObserver((ms) => {
    for (const m of ms) {
      const n = m.target.nodeType === 3 ? m.target.parentElement : m.target;
      const live = n && n.closest && n.closest("[aria-live],[role=status]");
      if (live) window.__live.push(live.textContent);
    }
  });
  obs.observe(document, { subtree: true, childList: true, characterData: true });
};
const liveTexts = (page) => page.evaluate(() => window.__live.slice());

// ---- in-page measurements -------------------------------------------------------------------
function inPage() {
  const visible = (e) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && r.right > 0 && r.left < innerWidth && !e.closest("[hidden]");
  };
  const controls = () => [...document.querySelectorAll("button, summary, a[href], input, select, [role=button]")].filter(visible);
  return {
    smallControls(min) {
      return controls().map((e) => { const r = e.getBoundingClientRect(); return { id: (e.dataset.role || e.id || e.className || e.tagName) + ":" + e.textContent.trim().slice(0, 10), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; })
        .filter((x) => x.w < min - 0.5 || x.h < min - 0.5);
    },
    smallText(min) {
      const bad = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (!n.nodeValue.trim()) continue;
        const p = n.parentElement;
        if (!p || p.closest("svg,script,style,[hidden]") || !visible(p)) continue;
        const r = p.getBoundingClientRect();
        if (r.width <= 2 && r.height <= 2) continue; // visually-hidden
        const fs = parseFloat(getComputedStyle(p).fontSize);
        if (fs < min - 0.01) bad.push(`${p.tagName.toLowerCase()}.${p.className}:${fs}px:${n.nodeValue.trim().slice(0, 8)}`);
      }
      return bad;
    },
    covered() {
      // every visible control's centre must hit that control (nothing else on top of it)
      const out = [];
      for (const e of controls()) {
        e.scrollIntoView({ block: "center", inline: "nearest" });
        const r = e.getBoundingClientRect();
        const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (!(t === e || e.contains(t))) out.push(`${e.dataset.role || e.id || e.className}→${t && (t.dataset.role || t.id || t.className || t.tagName)}`);
      }
      return out;
    },
    zone() {
      document.querySelector('[data-role="strike"]').scrollIntoView({ block: "center" });
      const svg = document.querySelector(".drum-ui svg.drum-art").getBoundingClientRect();
      const head = document.querySelector(".drum-ui svg.drum-art .head").getBoundingClientRect();
      const c = { x: svg.left + svg.width / 2, y: svg.top + svg.height / 2, r: 0.25 * Math.min(svg.width, svg.height) };
      const strike = document.querySelector('[data-role="strike"]');
      const gaps = [...document.querySelectorAll('[data-role="crack"]:not([hidden])')].map((b) => {
        const r = b.getBoundingClientRect();
        const dx = Math.max(Math.abs(c.x - (r.left + r.width / 2)) - r.width / 2, 0), dy = Math.max(Math.abs(c.y - (r.top + r.height / 2)) - r.height / 2, 0);
        const circle = Math.hypot(dx, dy) - c.r;
        const ecx = head.left + head.width / 2, ecy = head.top + head.height / 2;
        let ell = Infinity;
        for (let a = 0; a < 360; a += 2) {
          const px = ecx + (head.width / 2) * Math.cos((a * Math.PI) / 180), py = ecy + (head.height / 2) * Math.sin((a * Math.PI) / 180);
          ell = Math.min(ell, Math.hypot(Math.max(Math.abs(px - (r.left + r.width / 2)) - r.width / 2, 0), Math.max(Math.abs(py - (r.top + r.height / 2)) - r.height / 2, 0)));
        }
        return { circle: +circle.toFixed(1), ellipse: +ell.toFixed(1), cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
      });
      const r2 = strike.getBoundingClientRect();
      const hit = (x, y) => { const t = document.elementFromPoint(x, y); return t && (t.dataset.role || t.id || t.className); };
      return { gaps, centre: c, centreHit: hit(c.x, c.y), headHit: hit(head.left + head.width / 2, head.top + head.height / 2), strikeRect: [r2.width, r2.height] };
    },
  };
}
const M = (page, fn, ...args) => page.evaluate(`(${inPage.toString()})()["${fn}"](...${JSON.stringify(args)})`);

// ---- flows ----------------------------------------------------------------------------------
async function tabTo(page, sel) {
  const at = () => page.evaluate((s) => !!document.activeElement && document.activeElement.matches(s), sel);
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i < 60; i++) { if (await at()) return; await page.keyboard.press(key); }
  }
  throw new Error(`could not reach ${sel} with the keyboard`);
}
let flip = 0;
const press = (page) => page.keyboard.press(flip++ % 2 ? "Space" : "Enter");
async function act(page, mode, sel) {
  if (mode === "tap") await page.locator(sel).first().click();
  else { await tabTo(page, sel); await press(page); }
}

/** strike twice, patch with the given line to the end (tray + crack buttons), return when closing shows */
async function playLine(page, mode, variant, { checkR1 = null } = {}) {
  let g = await game(page);
  if (g.phase === "intact") { await act(page, mode, SEL.strike); await act(page, mode, SEL.strike); }
  for (let i = 0; i < 5; i++) {
    g = await game(page);
    if (g.phase === "ended") break;
    const useCrack = g.variant === variant && g.patches >= 1 && i % 2 === 1 && (await page.locator(SEL.crack).count()) === 1;
    if (checkR1 && g.variant === variant) await checkR1();
    if (useCrack) await act(page, mode, SEL.crack);
    else await act(page, mode, tool(variant));
  }
  await page.waitForSelector(SEL.closing);
}

const columns = async (page) => page.$$eval('[data-role="cols"] .col', (cs) => cs.map((c) => ({ h: c.querySelector("h3").textContent, t: c.textContent, links: [...c.querySelectorAll("a")].map((a) => a.href) })));

const PEG_SENTENCE = "木楔線的聲音沒有變——巴利本沒有說聲音，只說原來的木板全不見了。";
const evidence = (await import(`${ROOT}/scripts/data/evidence-registry.mjs`)).R9_CORE_EVIDENCE;
const SN = evidence.find((e) => e.id === "E05-SN20.7"), SA = evidence.find((e) => e.id === "E05-SA1258");

// ============================================================================================
for (const width of [320, 390, 1440]) {
  R.setLabel(`w${width}`);
  const touch = width < 800;
  let { page, ctx, errs } = await openPage(browser, URL_, { width, touch, init: LIVE_RECORDER });
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  const shot = async (name, o = {}) => { if (width === 390) await page.screenshot({ path: path.join(SHOTS, name + ".png"), ...o }); };

  await T("boots, drum is intact, invite does not say cracked (R-2), zero console errors", async () => {
    eq(await page.textContent(SEL.invite), "敲敲這面古鼓。");
    ok(!/裂/.test(await page.textContent(SEL.invite)), "invite mentions a crack");
    eq((await game(page)).phase, "intact");
    eq(await page.locator(SEL.crack).count(), 0, "no crack buttons before a crack");
    ok(!(await page.locator(SEL.tray).isVisible()), "tray hidden before the drum cracks");
    eq(await page.textContent(SEL.sound), "聲音：關");
    eq(await page.getAttribute(SEL.sound, "aria-pressed"), "false");
    // The view renders its own closing, so the static #after columns are hidden (no double closing).
    ok(await page.locator("#after[data-owned-by-view]").count() === 1 && !(await page.locator("#after").isVisible()), "static #after hidden while the view owns the closing");
    await shot("01-start", { fullPage: false });
  });

  await T("every control is a real <button>/<a>; no div/span buttons; sound is off by default", async () => {
    const bad = await page.$$eval(`${STAGE} [role=button], ${STAGE} [onclick], ${STAGE} [tabindex]:not([tabindex="-1"])`, (n) => n.map((x) => x.outerHTML.slice(0, 40)));
    eq(bad.length, 0, "fake buttons: " + bad.join(";"));
    const roles = await page.$$eval(`${STAGE} button`, (b) => b.length);
    ok(roles >= 8, "buttons present");
  });

  await T("R-1: strike zone and patch controls never overlap (elementFromPoint), every patch slot", async () => {
    // intact → cracked → peg patches 1..4 (slots 1..4); then hide line (slot 0)
    await act(page, "tap", SEL.strike); await act(page, "tap", SEL.strike);
    let z = await M(page, "zone");
    eq(z.centreHit, "strike", "drum centre at cracked state"); eq(z.headHit, "strike", "head at cracked state");
    const slots = [];
    const check = async () => {
      z = await M(page, "zone");
      eq(z.gaps.length, 1, "exactly one crack button");
      const g = await game(page);
      for (const gap of z.gaps) { ok(gap.circle >= 8, `circle gap ${gap.circle}px`); ok(gap.ellipse >= 8, `head gap ${gap.ellipse}px`); }
      eq(z.centreHit, "strike", `centre at patches=${g.patches}`);
      eq(z.headHit, "strike");
      // real clicks: the drum centre must STRIKE, the crack centre must PATCH
      const before = await game(page);
      await page.mouse.click(z.centre.x, z.centre.y);
      const afterStrike = await game(page);
      eq(afterStrike.strikes, before.strikes + 1, "centre click is STRIKE"); eq(afterStrike.patches, before.patches);
      const hitCrack = await page.evaluate(([x, y]) => { const t = document.elementFromPoint(x, y); return t && t.dataset.role; }, [z.gaps[0].cx, z.gaps[0].cy]);
      eq(hitCrack, "crack", "crack centre hits the crack button");
      slots.push(g.patches);
    };
    await act(page, "tap", tool("peg"));
    for (let i = 0; i < 4; i++) {
      await check();
      const g = await game(page);
      await page.locator(SEL.crack).click(); // real click on the crack button: PATCH
      eq((await game(page)).patches, g.patches + 1, "crack click is PATCH");
    }
    await page.waitForSelector(SEL.closing);
    await page.locator(SEL.tryOther).click(); // hide line, patches = 0 → slot 0
    eq((await game(page)).patches, 0);
    await check();
    ok(slots.length === 5, "all five slots measured");
    await page.locator(SEL.reset).click();
  });

  await T("R-2: invite follows the state, is a live region, and is not re-read for the same sentence", async () => {
    eq(await page.getAttribute(SEL.invite, "aria-live"), "polite");
    await page.evaluate(() => { window.__inviteMut = 0; new MutationObserver((m) => { window.__inviteMut += m.length; }).observe(document.querySelector('[data-role="invite"]'), { childList: true, characterData: true, subtree: true }); });
    await act(page, "tap", SEL.strike);
    eq(await page.textContent(SEL.invite), "敲敲這面古鼓。");
    eq(await page.evaluate(() => window.__inviteMut), 0, "no re-announcement for the same sentence");
    await act(page, "tap", SEL.strike);
    eq(await page.textContent(SEL.invite), "鼓裂了。修修看？");
    for (let i = 0; i < 3; i++) await act(page, "tap", SEL.strike);
    eq(await page.evaluate(() => window.__inviteMut), 1, "only one change while striking a cracked drum");
    await act(page, "tap", tool("peg"));
    eq(await page.textContent(SEL.invite), "再敲一下，看看有什麼不同。");
    for (let i = 0; i < 4; i++) await act(page, "tap", tool("peg"));
    await page.waitForSelector(SEL.closing);
    ok(!(await page.locator(SEL.invite).isVisible()), "closing replaces the invite");
    await page.locator(SEL.reset).first().evaluate(() => {}).catch(() => {});
    await page.locator(SEL.again).click();
    eq(await page.textContent(SEL.invite), "敲敲這面古鼓。");
  });

  await T("peg line by tap: crack, patch, end; closing has three columns and the exact R-5 sentence", async () => {
    await page.evaluate(() => { window.__live.length = 0; });
    await act(page, "tap", SEL.sound); // turn sound ON: captions must still be there
    eq(await page.getAttribute(SEL.sound, "aria-pressed"), "true");
    await act(page, "tap", SEL.strike); await act(page, "tap", SEL.strike); await act(page, "tap", tool("peg")); await act(page, "tap", SEL.strike);
    await playLine(page, "tap", "peg");
    shot("02-peg-closing", { fullPage: false });
    const g = await game(page);
    eq(g.phase, "ended"); eq(g.variant, "peg"); eq(g.patches, 5);
    const cols = await columns(page);
    eq(cols.map((c) => c.h).join("|"), "你看到的|經文說的|模型的限制");
    ok(cols[0].t.includes(PEG_SENTENCE), "R-5 closing sentence");
    ok(cols[1].t.includes(SN.locator) && cols[1].t.includes(SN.title), "witness + locator");
    ok(cols[1].links.includes(SN.url), "source link");
    const pegQuotes = await page.locator('[data-role="cols"] .col').nth(1).locator("blockquote.reg").evaluateAll((bs) => bs.map((b) => ({ p: b.querySelector("p")?.textContent || "", footer: b.querySelector("footer")?.textContent || "" })));
    ok(pegQuotes.length >= 2, "peg closing quotes rendered");
    const pegWitQ = pegQuotes.find((q) => q.p.includes("敘述鼓與木楔"));
    ok(pegWitQ && pegWitQ.footer.includes("證據 E05-SN20.7") && pegWitQ.footer.includes("登錄欄位：support") && pegWitQ.footer.includes(SN.title) && pegWitQ.footer.includes(SN.locator), "peg witness footer: " + JSON.stringify(pegWitQ));
    const pegClaimQs = pegQuotes.filter((q) => !q.p.includes("敘述鼓與木楔"));
    ok(pegClaimQs.length >= 2, "peg claim differences quotes present");
    for (const cq of pegClaimQs) {
      ok(cq.footer.includes("命題 C02-001-R9-01") && cq.footer.includes("登錄欄位：differences") && cq.footer.includes("出處：命題說明（登錄）"), "claim quote footer: " + JSON.stringify(cq));
      ok(!cq.footer.includes(SN.title) && !cq.footer.includes(SN.locator), "claim quote must not be attributed to witness: " + JSON.stringify(cq));
    }
    ok(!cols[1].t.includes("牛皮") && !cols[0].t.slice(0, 200).includes("牛皮線"), "peg closing does not mix in the hide line");
    ok(cols[2].t.includes("不表示它們記的是同一件事") && cols[2].t.includes("現代示意"), "limits column");
    eq(await page.evaluate(() => document.activeElement.id), "drum-closing-h", "focus moves to the closing heading");
    const live = await liveTexts(page);
    ok(live.length > 5, "live regions recorded");
    for (const t of live) ok(!PEG_BANNED.test(t), `peg-line live text mentions the sound changing: ${t}`);
    ok(live.some((t) => /聲音是現代示意/.test(t)), "sound captions shown when sound is on");
    await page.locator(SEL.again).click();
    await act(page, "tap", SEL.sound); // sound off again
    eq(await page.textContent(SEL.sound), "聲音：關");
  });

  await T("hide line by tap: sound decline appears ONLY here; closing differs; switch caption says another version", async () => {
    await page.evaluate(() => { window.__live.length = 0; });
    await act(page, "tap", SEL.strike); await act(page, "tap", SEL.strike);
    await act(page, "tap", tool("peg"));
    await act(page, "tap", tool("hide"));
    ok(/另一個版本的細節，不是同一次事件的下一步/.test(await caption(page)), "switch caption");
    eq((await game(page)).variant, "hide"); eq((await game(page)).patches, 1, "switching starts the other line afresh, then patches once");
    await act(page, "tap", tool("hide")); await act(page, "tap", tool("hide"));
    await act(page, "tap", SEL.strike);
    ok(await settled(page, () => /悶/.test(document.querySelector("#nd-caption").textContent)), "hide strike caption describes the duller sound (within 500ms)");
    shot("03-hide-mid", { fullPage: false });
    await act(page, "tap", tool("hide")); await act(page, "tap", tool("hide"));
    await page.waitForSelector(SEL.closing);
    shot("04-hide-closing", { fullPage: false });
    const cols = await columns(page);
    ok(cols[0].t.includes("鼓聲"), "hide closing mentions the sound");
    ok(!cols[0].t.includes(PEG_SENTENCE) && !cols[0].t.includes("木楔"), "hide closing does not contain the peg line");
    ok(cols[1].t.includes(SA.locator) && cols[1].links.includes(SA.url), "SA 1258 locator and link");
    const hideQuotes = await page.locator('[data-role="cols"] .col').nth(1).locator("blockquote.reg").evaluateAll((bs) => bs.map((b) => ({ p: b.querySelector("p")?.textContent || "", footer: b.querySelector("footer")?.textContent || "" })));
    ok(hideQuotes.length >= 2, "hide closing quotes rendered");
    const hideWitQ = hideQuotes.find((q) => q.p.includes("古鼓裂壞"));
    ok(hideWitQ && hideWitQ.footer.includes("證據 E05-SA1258") && hideWitQ.footer.includes("登錄欄位：support") && hideWitQ.footer.includes(SA.title) && hideWitQ.footer.includes(SA.locator), "hide witness footer: " + JSON.stringify(hideWitQ));
    const hideClaimQs = hideQuotes.filter((q) => !q.p.includes("古鼓裂壞"));
    ok(hideClaimQs.length >= 2, "hide claim differences quotes present");
    for (const cq of hideClaimQs) {
      ok(cq.footer.includes("命題 C02-001-R9-01") && cq.footer.includes("登錄欄位：differences") && cq.footer.includes("出處：命題說明（登錄）"), "claim quote footer: " + JSON.stringify(cq));
      ok(!cq.footer.includes(SA.title) && !cq.footer.includes(SA.locator), "claim quote must not be attributed to witness: " + JSON.stringify(cq));
    }
    ok(!cols[1].t.includes("木楔"), "hide closing does not mix in the peg line");
    ok((await liveTexts(page)).some((t) => /悶/.test(t)), "recorder sees the hide-line decline (so the peg check above is meaningful)");
    // retry both ways
    await page.locator(SEL.tryOther).click();
    eq((await game(page)).variant, "peg"); eq((await game(page)).patches, 0);
    await page.locator(SEL.reset).click();
    const g = await game(page);
    eq(g.phase, "intact"); eq(g.variant, null);
  });

  await T("source drawer is reachable at every moment and never changes the game", async () => {
    const states = [async () => {}, async () => { await act(page, "tap", SEL.strike); await act(page, "tap", SEL.strike); }, async () => { await act(page, "tap", tool("peg")); }];
    for (const s of states) {
      await s();
      ok(await page.locator(SEL.source).isVisible() && await page.locator(SEL.source).isEnabled(), "source button always visible");
    }
    const before = { g: await page.getAttribute(STAGE, "data-game"), h: await hist(page) };
    await page.locator(SEL.source).click();
    ok(await page.locator("#nd-source-dialog").evaluate((d) => d.open), "drawer open");
    const txt = await page.textContent("#nd-source-dialog");
    ok(txt.includes(SN.locator) && txt.includes(SA.locator), "drawer shows both locators");
    shot("05-drawer", { fullPage: false });
    eq(await page.getAttribute(STAGE, "data-game"), before.g, "game unchanged by opening sources");
    eq(await hist(page), before.h, "history unchanged by opening sources");
    ok((await page.getAttribute(STAGE, "data-sources")).split(",").includes("E05-SN20.7"), "SOURCE_VIEW recorded");
    await page.keyboard.press("Escape");
    ok(!(await page.locator("#nd-source-dialog").evaluate((d) => d.open)), "Escape closes");
    eq(await page.evaluate(() => document.activeElement.id), "nd-source-btn", "focus returns to the source button");
    await page.locator(SEL.reset).click();
  });

  await T("keyboard only: full peg line, then hide line, then sources (Tab / Enter / Space)", async () => {
    await page.reload(); await page.waitForSelector("[data-stage][data-ready='1']");
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await playLine(page, "key", "peg");
    eq((await game(page)).variant, "peg");
    await page.keyboard.press("Tab");
    eq(await page.evaluate(() => document.activeElement.dataset.role), "try-other", "closing buttons reachable by Tab");
    await press(page);
    await page.waitForSelector(SEL.crack.replace(":not([hidden])", ":not([hidden])"), { state: "attached" }).catch(() => {});
    await playLine(page, "key", "hide");
    eq((await game(page)).variant, "hide"); eq((await game(page)).phase, "ended");
    await tabTo(page, SEL.source); await press(page);
    ok(await page.locator("#nd-source-dialog").evaluate((d) => d.open), "drawer opened by keyboard");
    await page.keyboard.press("Escape");
    await tabTo(page, SEL.again); await press(page);
    eq((await game(page)).phase, "intact");
  });

  await T("strike feedback is immediate (<100ms), squashes, throws chips once cracked; patch snaps in", async () => {
    const r = await page.evaluate(async () => {
      const b = document.querySelector('[data-role="strike"]');
      const main = document.querySelector(".drum-ui .drum-main");
      const t0 = performance.now();
      b.click();
      const syncSquash = main.classList.contains("squash");
      await new Promise((ok) => requestAnimationFrame(() => ok()));
      return { syncSquash, ms: performance.now() - t0 };
    });
    ok(r.syncSquash, "squash class set synchronously"); ok(r.ms < 100, `first frame after ${r.ms}ms`);
    await page.waitForFunction(() => !document.querySelector(".fx .pfly") && !document.querySelector(".fx .chip"), null, { timeout: 3000 });
    await act(page, "tap", SEL.strike);
    ok(await settled(page, () => document.querySelectorAll(".fx .chip").length > 0), "chips on a cracked-drum strike (within 500ms)");
    await act(page, "tap", tool("peg"));
    const snaps = await page.locator(".mark.snap").count();
    ok(snaps >= 1, `patch snaps in (snap marks: ${snaps}, game ${JSON.stringify(await game(page))})`);
    { const n = await page.locator(".fx .pfly").count(); ok(n === 1, `exactly one flying patch piece, got ${n}`); }
    await page.waitForFunction(() => !document.querySelector(".fx .pfly") && !document.querySelector(".fx .chip"), null, { timeout: 3000 });
    await page.locator(SEL.reset).click();
  });

  await T("localStorage holds only comfort/theme preferences; game state is never stored", async () => {
    await act(page, "tap", SEL.theme); await act(page, "tap", SEL.theme);
    await act(page, "tap", SEL.comfort); await act(page, "tap", SEL.comfort);
    await playLine(page, "tap", "peg");
    const keys = await page.evaluate(() => Object.keys(localStorage).sort());
    ok(keys.every((k) => ["nd-comfort", "nd-theme"].includes(k)), `unexpected keys ${keys}`);
    ok(!(await page.evaluate(() => JSON.stringify({ ...localStorage }))).match(/strike|patch|phase|variant/), "no game data in storage");
    await page.locator(SEL.again).click();
    const external = requests.filter((u) => !u.startsWith(srv.base));
    eq(external.length, 0, "no external requests: " + external.join(","));
    ok(!requests.some((u) => /beacon|analytics|collect/.test(u)));
  });

  await T("zero console errors and zero page errors across the whole session", async () => {
    eq(errs.page.length, 0, errs.page.join(";")); eq(errs.console.length, 0, errs.console.join(";"));
  });
  await ctx.close();

  // ---- comfort mode ----
  ({ page, ctx, errs } = await openPage(browser, URL_, { width, touch, init: LIVE_RECORDER }));
  const states = {
    intact: async () => {},
    patching: async () => { await act(page, "tap", SEL.strike); await act(page, "tap", SEL.strike); await act(page, "tap", tool("peg")); },
    closing: async () => { await playLine(page, "tap", "peg"); },
  };
  await T("comfort mode: text >= 28px and controls >= 56x56, in every state, drawer included", async () => {
    await act(page, "tap", SEL.comfort);
    ok(await page.evaluate(() => document.documentElement.classList.contains("comfort")));
    for (const [name, to] of Object.entries(states)) {
      await to();
      const text = await M(page, "smallText", 28);
      eq(text.length, 0, `${name}: text under 28px: ${text.slice(0, 4).join(" | ")}`);
      const ctl = await M(page, "smallControls", 56);
      eq(ctl.length, 0, `${name}: controls under 56px: ${JSON.stringify(ctl.slice(0, 4))}`);
      if (name === "patching") await page.screenshot({ path: path.join(SHOTS, `comfort-${width}.png`) }).catch(() => {});
      const cov = await M(page, "covered");
      eq(cov.length, 0, `${name}: controls covered: ${cov.join(",")}`);
    }
    await page.locator(SEL.source).click();
    eq((await M(page, "smallControls", 56)).length, 0, "drawer controls");
    eq((await M(page, "smallText", 28)).length, 0, "drawer text: " + (await M(page, "smallText", 28)).slice(0, 3));
    await page.keyboard.press("Escape");
    if (width === 390) await page.screenshot({ path: path.join(SHOTS, "comfort-390-closing.png") });
  });

  await T("R-3: with a fixed 16px font, every visible control is still >= 56x56 in comfort mode", async () => {
    await page.addStyleTag({ content: "html.comfort, html.comfort * { font-size: 16px !important; }" });
    for (const [name, to] of Object.entries(states)) {
      await page.locator(SEL.again).click({ timeout: 500 }).catch(() => {});
      await page.locator(SEL.reset).click({ timeout: 500 }).catch(() => {});
      await to();
      const ctl = await M(page, "smallControls", 56);
      eq(ctl.length, 0, `${name}: ${JSON.stringify(ctl.slice(0, 4))}`);
    }
  });

  await T("R-3 negative: the same check FAILS when a comfort control is shrunk to 40px", async () => {
    await page.addStyleTag({ content: "html.comfort button.tool, html.comfort #nd-sound { min-height: 40px !important; height: 40px !important; }" });
    const ctl = await M(page, "smallControls", 56);
    ok(ctl.length > 0, "the 56px check did not notice a 40px control: the test is blind");
    ok(ctl.some((c) => c.h <= 41), JSON.stringify(ctl));
  });
  await ctx.close();

  await T("R-3 negative (N-08): deleting the 56px rule from the shipped CSS makes the 16px check FAIL", async () => {
    const o = await openPage(browser, URL_, { width, touch, init: LIVE_RECORDER, waitReady: false });
    await o.ctx.close();
    const ctx2 = await browser.newContext({ viewport: { width, height: 844 } });
    const p2 = await ctx2.newPage();
    await p2.route("**/runtime/ui/v2.css", async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/min-height:56px/g, "min-height:0").replace(/min-width:56px/g, "min-width:0");
      await route.fulfill({ response: res, body });
    });
    await p2.route("**/assets/v2/drum/drum.css", async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/min-height:56px/g, "min-height:0").replace(/min-width:56px/g, "min-width:0") });
    });
    await p2.goto(URL_); await p2.waitForSelector("[data-stage][data-ready='1']");
    await p2.click(SEL.comfort);
    await p2.addStyleTag({ content: "html.comfort, html.comfort * { font-size: 16px !important; }" });
    await p2.click(SEL.strike); await p2.click(SEL.strike);
    const ctl = await p2.evaluate(`(${inPage.toString()})().smallControls(56)`);
    ok(ctl.length > 0, "mutated CSS (no 56px rule) still passed: the R-3 test cannot detect the mutation");
    await ctx2.close();
  });

  // ---- reduced motion ----
  await T("reduced motion: no running animations, no chips; normal motion has them (test is sensitive)", async () => {
    const run = async (opts) => {
      const o = await openPage(browser, URL_, { width, touch, ...opts });
      await o.page.locator(SEL.strike).click(); await o.page.locator(SEL.strike).click();
      await o.page.locator(tool("peg")).click();
      const r = await o.page.evaluate(() => ({
        anims: document.getAnimations().filter((a) => a.playState === "running" && a.effect.getTiming().duration > 0 && !a.effect.target.closest(".p-body,.p-eye,.hint-ring")).length,
        chips: document.querySelectorAll(".fx .chip").length,
      }));
      await o.ctx.close();
      return r;
    };
    const normal = await run({}), reduced = await run({ reducedMotion: "reduce" });
    ok(normal.anims > 0 && normal.chips > 0, JSON.stringify(normal));
    eq(reduced.anims, 0, "running animations under reduced motion"); eq(reduced.chips, 0);
  });

  await T("comfort mode: no animations either", async () => {
    const o = await openPage(browser, URL_, { width, touch });
    await o.page.click(SEL.comfort);
    await o.page.locator(SEL.strike).click(); await o.page.locator(SEL.strike).click();
    await o.page.locator(tool("peg")).click();
    const n = await o.page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
    eq(n, 0); eq(await o.page.locator(".fx .chip").count(), 0);
    await o.ctx.close();
  });

  // ---- storage throws / audio missing ----
  await T("play works when localStorage throws and AudioContext is missing", async () => {
    const o = await openPage(browser, URL_, { width, touch, init: () => {
      Storage.prototype.getItem = () => { throw new Error("denied"); }; Storage.prototype.setItem = () => { throw new Error("denied"); };
      delete window.AudioContext; delete window.webkitAudioContext;
    } });
    await o.page.click(SEL.comfort); await o.page.click(SEL.theme);
    await o.page.click(SEL.sound);
    eq(await o.page.textContent(SEL.sound), "聲音：關", "sound stays off without AudioContext");
    ok(/無法播放聲音/.test(await caption(o.page)), "tells the user in text");
    await playLine(o.page, "tap", "hide");
    eq((await game(o.page)).phase, "ended");
    eq(o.errs.page.length, 0, o.errs.page.join()); eq(o.errs.console.length, 0, o.errs.console.join());
    await o.ctx.close();
  });
}

// ============================================================================================
R.setLabel("misc");
await T("no JS: invite, labeled storyboard, full story, both witnesses with locators, model limits, legacy anchors", async () => {
  const o = await openPage(browser, URL_, { width: 390, js: false });
  const p = o.page;
  ok(await p.locator("section[data-stage] .invite").isVisible());
  eq(await p.textContent("section[data-stage] .invite"), "敲敲這面古鼓。");
  eq(await p.locator(".frame").count(), 4);
  for (const f of await p.locator(".frame").all()) ok(await f.isVisible());
  ok((await p.textContent(".modern-label")).includes("現代改編／示意"));
  const body = await p.textContent("main");
  for (const s of ["古時有人有一面鼓", "巴利《相應部》以木楔修補", "漢譯《雜阿含》以牛皮包鼓", "不證明哪一版最早", SN.locator, SA.locator, "木楔線的聲音沒有變", "你看到的", "經文說的", "模型的限制"]) ok(body.includes(s), `missing: ${s}`);
  for (const w of [SN, SA]) ok(await p.locator(`a[href="${w.url}"]`).isVisible(), "source link " + w.id);
  ok(await p.locator('a[href="../history.html#drum"]').isVisible() && await p.locator('a[href="../history-research.html#drum-parallels"]').isVisible(), "legacy anchors");
  ok(!(await p.locator("#nd-source-btn").count()), "no JS-only controls");
  ok(await p.locator("#after").isVisible() && !(await p.locator("#after[data-owned-by-view]").count()), "no JS: static closing #after visible");
  if (!fs.existsSync(path.join(SHOTS, "06-nojs.png")) || true) await p.screenshot({ path: path.join(SHOTS, "06-nojs.png"), fullPage: true });
  await o.ctx.close();
});

await T("fail-safe: if the view module fails to load or throws in mount, the static page stays complete", async () => {
  for (const mode of ["abort", "throw"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await page.route("**/runtime/stages/drum.view.mjs", (route) => mode === "abort"
      ? route.abort()
      : route.fulfill({ contentType: "text/javascript", body: "export function mount(el){ el.append(document.createElement('i')); throw new Error('boom'); }" }));
    await page.goto(URL_);
    await page.waitForFunction(() => document.querySelector("[data-stage]").hasAttribute("data-boot-error"));
    ok(await page.locator(".frame").first().isVisible(), `${mode}: storyboard still visible`);
    ok(await page.locator("section[data-stage] .invite").isVisible(), `${mode}: invite still visible`);
    ok(!(await page.locator('[data-role="strike"]').count()), `${mode}: no half-mounted UI`);
    eq(await page.locator("#nd-source-btn").count(), 0, `${mode}: no leftover controls`);
    eq(pageErrors.length, 0, pageErrors.join());
    await ctx.close();
  }
});

await T("lifecycle: mount/dispose x3 leaves no listeners on document/window and no timers; store unsubscribed", async () => {
  const o = await openPage(browser, URL_, { width: 390 });
  const r = await o.page.evaluate(async () => {
    const base = location.origin;
    const [lc, stage, view] = await Promise.all([import(`${base}/runtime/core/lifecycle.mjs`), import(`${base}/runtime/stages/drum.mjs`), import(`${base}/runtime/stages/drum.view.mjs`)]);
    const scene = JSON.parse(document.getElementById("nd-scene").textContent);
    const live = new Map(); let timers = 0;
    const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener = function (t, f, o) { if (this === document || this === window) live.set(t + String(f), (live.get(t + String(f)) || 0) + 1); return add.call(this, t, f, o); };
    EventTarget.prototype.removeEventListener = function (t, f, o) { if (this === document || this === window) live.set(t + String(f), (live.get(t + String(f)) || 0) - 1); return rem.call(this, t, f, o); };
    const st = window.setTimeout, ct = window.clearTimeout;
    window.setTimeout = (...a) => { timers++; const id = st(...a); return id; }; window.clearTimeout = (id) => { timers--; ct(id); };
    const out = [];
    for (let i = 0; i < 3; i++) {
      const host = document.createElement("section"); document.body.append(host);
      const m = lc.mountScene({ el: host, stage, view, services: { scene, announce() {}, audio: { enabled: false, play() {} }, comfort: { on: false, reducedMotion: false } } });
      m.ctx.dispatch({ type: "STRIKE" }); m.ctx.dispatch({ type: "STRIKE" }); m.ctx.dispatch({ type: "SWITCH_VARIANT", variant: "peg" }); m.ctx.dispatch({ type: "PATCH" });
      const during = m.ctx.scope.counts();
      m.dispose();
      out.push({ during: during.listeners, after: m.ctx.scope.counts().listeners, subs: m.store.subscriberCount, children: host.childElementCount });
      host.remove();
    }
    EventTarget.prototype.addEventListener = add; EventTarget.prototype.removeEventListener = rem; window.setTimeout = st; window.clearTimeout = ct;
    return { out, docLeaks: [...live.values()].filter((n) => n !== 0).length, timers };
  });
  for (const x of r.out) { ok(x.during > 5, "view registered listeners through the scope"); eq(x.after, 0); eq(x.subs, 0); eq(x.children, 0, "view DOM removed"); }
  eq(r.docLeaks, 0, "document/window listeners balanced"); eq(r.timers, 0, "no timers left");
  await o.ctx.close();
});

await T("dark theme and comfort screenshots (390), theme toggle persists", async () => {
  const o = await openPage(browser, URL_, { width: 390, touch: true, dsf: 2, colorScheme: "light" });
  await o.page.click(SEL.theme);
  eq(await o.page.evaluate(() => document.documentElement.dataset.theme), "dark");
  await o.page.locator(SEL.strike).click(); await o.page.locator(SEL.strike).click(); await o.page.locator(tool("hide")).click();
  await o.page.screenshot({ path: path.join(SHOTS, "07-dark-hide.png") });
  await o.page.reload(); await o.page.waitForSelector("[data-stage][data-ready='1']");
  eq(await o.page.evaluate(() => document.documentElement.dataset.theme), "dark", "theme persisted");
  await o.page.screenshot({ path: path.join(SHOTS, "08-dark-start.png"), fullPage: true });
  await o.ctx.close();
});

await T("1440 desktop screenshot", async () => {
  const o = await openPage(browser, URL_, { width: 1440, height: 900 });
  await o.page.locator(SEL.strike).click(); await o.page.locator(SEL.strike).click(); await o.page.locator(tool("peg")).click();
  await o.page.screenshot({ path: path.join(SHOTS, "09-desktop.png") });
  await o.ctx.close();
});

// ---- performance: first load, gzip ----
await T("first load <= 150 KB gzip (all requests); sizes reported", async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const sizes = [];
  page.on("response", async (res) => { try { const b = await res.body(); sizes.push({ url: res.url().replace(srv.base, ""), raw: b.length, gz: zlib.gzipSync(b, { level: 9 }).length }); } catch { /* ignore */ } });
  await page.goto(URL_); await page.waitForSelector("[data-stage][data-ready='1']"); await page.waitForTimeout(200);
  const raw = sizes.reduce((a, s) => a + s.raw, 0), gz = sizes.reduce((a, s) => a + s.gz, 0);
  for (const s of sizes) console.log(`  size ${s.url.padEnd(44)} raw ${String(s.raw).padStart(6)}  gzip ${String(s.gz).padStart(6)}`);
  console.log(`  TOTAL first load: raw ${raw} B, gzip ${gz} B (${(gz / 1024).toFixed(1)} KB)`);
  ok(gz <= 150 * 1024, `first load ${gz} B gzip`);
  await ctx.close();
});

// ---- axe (optional locally) ----
const axeMod = loadAxe();
if (!axeMod) {
  console.log("NOT_RUN axe: @axe-core/playwright is not installed locally (CI installs it); not installing into the repo");
} else {
  const AxeBuilder = axeMod.default || axeMod.AxeBuilder;
  for (const width of [320, 390, 1440]) for (const scheme of ["light", "dark"]) {
    R.setLabel(`axe w${width} ${scheme}`);
    await T("0 critical / 0 serious violations in intact, patching and closing states", async () => {
      const o = await openPage(browser, URL_, { width, colorScheme: scheme });
      const bad = [];
      const scan = async (label) => { const r = await new AxeBuilder({ page: o.page }).analyze(); for (const v of r.violations) if (["critical", "serious"].includes(v.impact)) bad.push(`${label}:${v.id}`); };
      await scan("intact");
      await o.page.locator(SEL.strike).click(); await o.page.locator(SEL.strike).click(); await o.page.locator(tool("peg")).click();
      await scan("patching");
      await playLine(o.page, "tap", "peg");
      await scan("closing");
      await o.ctx.close();
      eq(bad.length, 0, bad.join(","));
    });
  }
}

await browser.close();
await srv.close();
const failed = R.summary();
console.log(`screenshots: ${SHOTS}`);
process.exit(failed ? 1 : 0);
