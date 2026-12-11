// Browser end-to-end tests for behaviours of the salt stage view (runtime/stages/salt.view.mjs)
// that tests/v2/salt/e2e.mjs does not pin. Uses the TEST-ONLY harness in tests/v2/salt/harness.
// Chromium at 390x844, fresh page per check. Run: node tests/v2/salt-view/e2e.mjs
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import scene, { extras, text } from "../../../content/scenes/salt.scene.mjs";
import { WATER_UNITS, concentration } from "../../../runtime/stages/salt.mjs";
import { pick } from "../engine.mjs";

const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/salt/harness/index.html${q}`;

async function openPage(q = "") {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.__ready === true);
  const err = await page.evaluate(() => window.__mountError || null);
  if (err) { await ctx.close(); throw new Error("mount failed: " + err); }
  return { ctx, page };
}

const SEL = {
  cup: '[data-act="pour-cup"]',
  river: '[data-act="pour-river"]',
  retry: '[data-act="retry"]',
  reset: '[data-act="reset"]',
  again: '[data-act="again"]',
  caption: 'p[data-caption="1"]',
  closing: "section[data-closing]",
  puppet: ".salt [data-expression]",
};
const click = (page, sel) => page.locator(sel).click();
const hiddenOf = (page, sel) => page.evaluate((s) => { const n = document.querySelector(s); if (!n) throw new Error("missing " + s); return n.hidden; }, sel);
const textOf = (page, sel) => page.evaluate((s) => { const n = document.querySelector(s); if (!n) throw new Error("missing " + s); return n.textContent; }, sel);
const gameOf = (page) => page.evaluate(() => window.__h.store.getState().game);
const lastAnnounced = (page) => page.evaluate(() => { const a = window.__h.announced; return a.length ? a[a.length - 1] : null; });
const rowsOf = (page) => page.evaluate(() => [...document.querySelectorAll("ul[data-readout-list] li")].map((n) => ({ row: n.getAttribute("data-row"), text: n.textContent })));
const puppetAttr = (page, name) => page.evaluate((a) => { const n = document.querySelector(".salt [data-expression]"); return n ? n.getAttribute(a) : null; }, name);

try {
  R.group("salt-view");

  await R.T("a readout visibility on load", async () => {
    const { ctx, page } = await openPage();
    try {
      eq(await page.locator('section[data-stage="salt"] div.salt[data-salt="1"]').count(), 1, "salt root inside stage section");
      eq(await hiddenOf(page, "[data-readout-empty]"), false, "empty readout not hidden on load");
      eq(await hiddenOf(page, "[data-readout-salt]"), true, "salt readout hidden on load");
      eq(await hiddenOf(page, "ul[data-readout-list]"), true, "readout list hidden on load");
      eq(await hiddenOf(page, "[data-readout-compare]"), true, "compare hidden on load");
    } finally { await ctx.close(); }
  });

  await R.T("b readout after pour-cup", async () => {
    const { ctx, page } = await openPage();
    try {
      await click(page, SEL.cup);
      eq(await hiddenOf(page, "[data-readout-empty]"), true, "empty readout hidden after pour-cup");
      eq(await hiddenOf(page, "[data-readout-salt]"), false, "salt readout visible after pour-cup");
      eq(await textOf(page, "[data-readout-salt]"), text.readoutSalt, "salt readout text");
      eq(await hiddenOf(page, "ul[data-readout-list]"), false, "list visible after pour-cup");
      const rows = await rowsOf(page);
      eq(rows.length, 1, "exactly one readout row after pour-cup");
      eq(rows[0].row, "cup", "the row is the cup row");
      eq(rows[0].text, text.readoutRow("小杯", WATER_UNITS.cup, String(concentration("cup"))), "cup row text");
      eq(await hiddenOf(page, "[data-readout-compare]"), true, "compare still hidden after one pour");
    } finally { await ctx.close(); }
  });

  await R.T("c readout and compare after pour-cup then pour-river", async () => {
    const { ctx, page } = await openPage();
    try {
      await click(page, SEL.cup);
      await click(page, SEL.river);
      const rows = await rowsOf(page);
      eq(rows.length, 2, "two readout rows after both pours");
      eq(rows[0].row, "cup", "first row is cup");
      eq(rows[0].text, text.readoutRow("小杯", WATER_UNITS.cup, String(concentration("cup"))), "cup row text");
      eq(rows[1].row, "river", "second row is river");
      eq(rows[1].text, text.readoutRow("大河", WATER_UNITS.river, String(concentration("river"))), "river row text");
      eq(await hiddenOf(page, "[data-readout-compare]"), false, "compare visible after both pours");
      const compare = await textOf(page, "[data-readout-compare]");
      eq(compare, text.readoutCompare(String(concentration("cup") / concentration("river"))), "compare text");
      ok(compare !== text.readoutCompare(String(concentration("river") / concentration("cup"))), "compare ratio must not be inverted");
    } finally { await ctx.close(); }
  });

  await R.T("d readout returns to load state after pour-cup then reset", async () => {
    const { ctx, page } = await openPage();
    try {
      await click(page, SEL.cup);
      await click(page, SEL.reset);
      eq(await hiddenOf(page, "[data-readout-empty]"), false, "empty readout visible again after reset");
      eq(await hiddenOf(page, "[data-readout-salt]"), true, "salt readout hidden again after reset");
      eq(await hiddenOf(page, "ul[data-readout-list]"), true, "list hidden again after reset");
      eq(await hiddenOf(page, "[data-readout-compare]"), true, "compare hidden again after reset");
      eq((await rowsOf(page)).length, 0, "no readout rows after reset");
    } finally { await ctx.close(); }
  });

  await R.T("e svg aria-label on load and after pour-cup (audio off)", async () => {
    const { ctx, page } = await openPage();
    try {
      const svgLabel = () => page.evaluate(() => document.querySelector('.salt svg[role="img"]').getAttribute("aria-label"));
      eq(await svgLabel(), text.stageLabel + text.startCaption, "svg label on load");
      await click(page, SEL.cup);
      eq(await svgLabel(), text.stageLabel + text.cupCaption + text.tryOther, "svg label after pour-cup");
    } finally { await ctx.close(); }
  });

  await R.T("f captions with audio off and matching announcement", async () => {
    const { ctx, page } = await openPage();
    try {
      await click(page, SEL.cup);
      eq(await textOf(page, SEL.caption), text.cupCaption + text.tryOther, "cup caption with audio off");
      await click(page, SEL.river);
      const expected = text.riverCaption + text.bothCaption;
      eq(await textOf(page, SEL.caption), expected, "river caption after both pours");
      eq(await lastAnnounced(page), expected, "last announcement equals the caption");
    } finally { await ctx.close(); }
  });

  await R.T("g caption and exactly one sound with audio on", async () => {
    const { ctx, page } = await openPage("?audio=1");
    try {
      eq(await page.evaluate(() => window.__h.audio.enabled), true, "audio enabled by ?audio=1");
      const before = await page.evaluate(() => window.__h.audioLog.length);
      await click(page, SEL.cup);
      eq(await textOf(page, SEL.caption), text.cupCaption + text.sound.cup + text.tryOther, "cup caption with sound text");
      const log = await page.evaluate(() => window.__h.audioLog);
      eq(log.length, before + 1, "audioLog increased by exactly 1");
      eq(log[before].kind, "pour", "played tone kind");
      eq(log[before].container, "cup", "played tone container");
    } finally { await ctx.close(); }
  });

  await R.T("h view does not call audio.play while disabled (play forced to log)", async () => {
    const { ctx, page } = await openPage();
    try {
      await page.evaluate(() => { window.__h.audio.play = (s) => window.__h.audioLog.push(s); });
      await click(page, SEL.cup);
      await click(page, SEL.river);
      eq((await gameOf(page)).container, "river", "river pour took effect");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audioLog stays empty while audio.enabled is false");
    } finally { await ctx.close(); }
  });

  await R.T("i retry and reset captions, including fresh-load reset no-op", async () => {
    const first = await openPage();
    try {
      await click(first.page, SEL.cup);
      await click(first.page, SEL.retry);
      eq(await textOf(first.page, SEL.caption), text.retryCaption, "retry caption");
      await click(first.page, SEL.reset);
      eq(await textOf(first.page, SEL.caption), text.resetCaption, "reset caption after retry");
    } finally { await first.ctx.close(); }
    const second = await openPage();
    try {
      await click(second.page, SEL.reset);
      eq(await textOf(second.page, SEL.caption), text.resetCaption, "fresh-load reset caption (no-op path)");
      eq(await lastAnnounced(second.page), text.resetCaption, "fresh-load reset announcement (no-op path)");
      eq(await second.page.evaluate(() => window.__h.announced.length), 1, "exactly one announcement for fresh-load reset");
    } finally { await second.ctx.close(); }
  });

  await R.T("j no-op messages leave the game state unchanged", async () => {
    const first = await openPage();
    try {
      await click(first.page, SEL.cup);
      let before = JSON.stringify(await gameOf(first.page));
      await click(first.page, SEL.cup);
      eq(await lastAnnounced(first.page), text.alreadyCup, "alreadyCup announcement");
      eq(await textOf(first.page, SEL.caption), text.alreadyCup, "alreadyCup caption");
      eq(JSON.stringify(await gameOf(first.page)), before, "game unchanged by repeated pour-cup");
      await click(first.page, SEL.river);
      before = JSON.stringify(await gameOf(first.page));
      await click(first.page, SEL.river);
      eq(await lastAnnounced(first.page), text.alreadyRiver, "alreadyRiver announcement");
      eq(await textOf(first.page, SEL.caption), text.alreadyRiver, "alreadyRiver caption");
      eq(JSON.stringify(await gameOf(first.page)), before, "game unchanged by repeated pour-river");
    } finally { await first.ctx.close(); }
    const second = await openPage();
    try {
      const before = JSON.stringify(await gameOf(second.page));
      // retry is aria-disabled on load; Playwright refuses that as "not enabled", so force a real click
      await second.page.locator(SEL.retry).click({ force: true });
      eq(await lastAnnounced(second.page), text.nothingToRetry, "nothingToRetry announcement");
      eq(await textOf(second.page, SEL.caption), text.nothingToRetry, "nothingToRetry caption");
      eq(JSON.stringify(await gameOf(second.page)), before, "game unchanged by fresh-load retry");
    } finally { await second.ctx.close(); }
  });

  await R.T("k aria-pressed and aria-disabled across pours", async () => {
    const { ctx, page } = await openPage();
    try {
      eq(await page.locator(SEL.cup).getAttribute("aria-pressed"), "false", "pour-cup not pressed on load");
      eq(await page.locator(SEL.river).getAttribute("aria-pressed"), "false", "pour-river not pressed on load");
      eq(await page.locator(SEL.retry).getAttribute("aria-disabled"), "true", "retry disabled on load");
      await click(page, SEL.cup);
      eq(await page.locator(SEL.cup).getAttribute("aria-pressed"), "true", "pour-cup pressed after pour-cup");
      eq(await page.locator(SEL.river).getAttribute("aria-pressed"), "false", "pour-river not pressed after pour-cup");
      eq(await page.locator(SEL.retry).getAttribute("aria-disabled"), "false", "retry enabled after pour-cup");
      await click(page, SEL.river);
      eq(await page.locator(SEL.cup).getAttribute("aria-pressed"), "false", "pour-cup not pressed after pour-river");
      eq(await page.locator(SEL.river).getAttribute("aria-pressed"), "true", "pour-river pressed after pour-river");
      eq(await page.locator(SEL.retry).getAttribute("aria-disabled"), "false", "retry enabled after pour-river");
    } finally { await ctx.close(); }
  });

  await R.T("l puppet expression sequence and data-react", async () => {
    const first = await openPage();
    try {
      eq(await puppetAttr(first.page, "data-expression"), "neutral", "expression on load");
      eq(await puppetAttr(first.page, "data-react"), "", "data-react present and empty before any pour");
      await click(first.page, SEL.cup);
      await first.page.waitForFunction(() => { const n = document.querySelector(".salt [data-expression]"); return !!n && !!n.dataset.react; }, null, { timeout: 300 });
      eq(await puppetAttr(first.page, "data-expression"), "grimace", "expression after pour-cup");
      await click(first.page, SEL.river);
      eq(await puppetAttr(first.page, "data-expression"), "content", "expression after pour-river");
      await click(first.page, SEL.retry);
      eq(await puppetAttr(first.page, "data-expression"), "curious", "expression after retry with something tried");
      await click(first.page, SEL.reset);
      eq(await puppetAttr(first.page, "data-expression"), "neutral", "expression after reset");
    } finally { await first.ctx.close(); }
    const second = await openPage();
    try {
      eq(await puppetAttr(second.page, "data-react"), "", "data-react present and empty on a fresh page without any pour");
      eq(await puppetAttr(second.page, "data-expression"), "neutral", "expression neutral on a fresh page");
    } finally { await second.ctx.close(); }
  });

  await R.T("m cup water fill and grain opacity", async () => {
    const { ctx, page } = await openPage();
    try {
      const fill = () => page.evaluate(() => document.querySelector('.salt [data-part="cup-water"]').getAttribute("fill"));
      const grainOps = () => page.evaluate(() => [...document.querySelectorAll(".salt [data-grain]")].map((n) => { const gy = n.querySelector(".s-gy"); return gy ? gy.style.opacity : null; }));
      eq(await fill(), "#9cc3c0", "cup water clear on load");
      let ops = await grainOps();
      eq(ops.length, 14, "grain count on load");
      ok(ops.every((o) => o === "1"), "grain opacity 1 on load: " + JSON.stringify(ops));
      await click(page, SEL.cup);
      eq(await fill(), "#e7dcbf", "cup water cloudy after pour-cup");
      ops = await grainOps();
      eq(ops.length, 14, "grain count after pour-cup");
      ok(ops.every((o) => o === "1"), "grain opacity 1 after pour-cup: " + JSON.stringify(ops));
      await click(page, SEL.river);
      eq(await fill(), "#9cc3c0", "cup water clear again after pour-river");
      ops = await grainOps();
      eq(ops.length, 14, "grain count after pour-river");
      ok(ops.every((o) => o === "0.6"), "grain opacity 0.6 after pour-river: " + JSON.stringify(ops));
    } finally { await ctx.close(); }
  });

  await R.T("n closing labelling, focus and witness cites", async () => {
    const { ctx, page } = await openPage();
    try {
      await click(page, SEL.cup);
      await click(page, SEL.river);
      const info = await page.evaluate(() => {
        const closing = document.querySelector("section[data-closing]");
        const title = closing.querySelector("h2[data-closing-title]");
        return {
          hidden: closing.hidden,
          labelledby: closing.getAttribute("aria-labelledby"),
          id: title.getAttribute("id"),
          activeIsTitle: document.activeElement === title,
          quotes: [...closing.querySelectorAll("blockquote[data-quote]")].map((b) => ({ witness: b.getAttribute("data-quote"), cite: b.querySelector("cite") ? b.querySelector("cite").textContent : null })),
        };
      });
      eq(info.hidden, false, "closing not hidden after both pours");
      ok(info.id && info.id.length > 0, "closing title id non-empty: " + JSON.stringify(info.id));
      eq(info.labelledby, info.id, "aria-labelledby equals the h2 id");
      eq(info.activeIsTitle, true, "focus moved to the closing h2");
      eq(info.quotes.length, scene.quotes.length, "blockquote count equals scene.quotes length");
      const PREFIX = "登錄摘要，不是經文原句｜";
      scene.quotes.forEach((q, i) => {
        eq(info.quotes[i].witness, q.witness, "quote " + i + " witness order");
        ok(typeof info.quotes[i].cite === "string" && info.quotes[i].cite.startsWith(PREFIX), "quote " + i + " cite prefix: " + JSON.stringify(info.quotes[i].cite));
        eq(info.quotes[i].cite, PREFIX + text.witnessSource(extras.witnessLabels[q.witness]), "quote " + i + " cite text");
      });
    } finally { await ctx.close(); }
  });

  await R.T("o again hides closing, resets the game and refocuses pour-cup", async () => {
    const { ctx, page } = await openPage();
    try {
      await click(page, SEL.cup);
      await click(page, SEL.river);
      eq(await hiddenOf(page, SEL.closing), false, "closing visible before again");
      await click(page, SEL.again);
      eq(await hiddenOf(page, SEL.closing), true, "closing hidden after again");
      const g = await gameOf(page);
      eq(g.container, null, "container back to null after again");
      eq(g.tried.cup, false, "cup untried after again");
      eq(g.tried.river, false, "river untried after again");
      eq(await page.evaluate(() => { const a = document.activeElement; return a && a.dataset ? a.dataset.act : null; }), "pour-cup", "focus on pour-cup after again");
      eq(await page.evaluate(() => document.activeElement !== null && document.activeElement.matches('[data-act="pour-cup"]')), true, "active element is the pour-cup button");
    } finally { await ctx.close(); }
  });

  await R.T("p dispose removes listeners and the salt root", async () => {
    const { ctx, page } = await openPage();
    try {
      await page.evaluate(() => { window.__b = document.querySelector('[data-act="pour-cup"]'); });
      await page.evaluate(() => window.__h.disposeView());
      await page.evaluate(() => window.__b.click());
      const g = await gameOf(page);
      eq(g.container, null, "container still null after clicking the disposed button");
      eq(g.tried.cup, false, "cup still untried after clicking the disposed button");
      eq(g.tried.river, false, "river still untried after clicking the disposed button");
      eq(await page.evaluate(() => !!document.querySelector('section[data-stage="salt"] div.salt')), false, "stage section no longer contains div.salt");
      eq(await page.locator('div.salt[data-salt="1"]').count(), 0, "no salt root remains");
    } finally { await ctx.close(); }
  });

  await R.T("q cup grimace is the resting expression, not only the momentary reaction", async () => {
    const { ctx, page } = await openPage();
    try {
      await click(page, SEL.cup);
      await page.waitForFunction(() => { const n = document.querySelector(".salt [data-expression]"); return !!n && !!n.dataset.react; }, null, { timeout: 1000 });
      // the reaction is held about 1.1 s (2.2 s when reduced); wait for it to end
      await page.waitForFunction(() => { const n = document.querySelector(".salt [data-expression]"); return !!n && n.dataset.react === ""; }, null, { timeout: 5000 });
      eq(await puppetAttr(page, "data-base"), "grimace", "base expression after pour-cup");
      eq(await puppetAttr(page, "data-expression"), "grimace", "expression after the reaction ends");
      await click(page, SEL.river);
      await page.waitForFunction(() => { const n = document.querySelector(".salt [data-expression]"); return !!n && n.dataset.react === ""; }, null, { timeout: 5000 });
      eq(await puppetAttr(page, "data-base"), "content", "base expression after pour-river");
    } finally { await ctx.close(); }
  });

  await R.T("r salt grains are drawn above the person", async () => {
    const { ctx, page } = await openPage();
    try {
      const order = await page.evaluate(() => {
        const g = document.querySelector('.salt [data-part="grains"]');
        const p = document.querySelector(".salt [data-expression]");
        if (!g || !p) return null;
        // DOCUMENT_POSITION_FOLLOWING (4): grains come after the person, so they paint on top
        return (p.compareDocumentPosition(g) & 4) === 4 && g.parentNode === p.ownerSVGElement;
      });
      eq(order, true, "grains group follows the person in the same svg");
    } finally { await ctx.close(); }
  });

  await R.T("s dispose stops the parallax and returns the layers to rest", async () => {
    const { ctx, page } = await openPage();
    try {
      eq(await page.evaluate(() => document.querySelector("div.salt").getAttribute("data-calm")), "0", "motion allowed by default");
      const box = await page.locator('.salt svg').first().boundingBox();
      await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.2);
      await page.waitForFunction(() => { const f = document.querySelector('.salt [data-layer="far"]'); return !!f && !!f.getAttribute("transform"); }, null, { timeout: 2000 });
      await page.evaluate(() => { window.__far = document.querySelector('.salt [data-layer="far"]'); });
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.evaluate(() => window.__far.getAttribute("transform")), null, "far layer transform cleared by dispose");
    } finally { await ctx.close(); }
  });
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
