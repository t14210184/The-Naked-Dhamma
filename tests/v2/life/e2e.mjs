// Browser tests for the life scene, using a contract-only harness (tests/v2/life/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/life/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/life.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-life";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-014-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/life/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "活該", "咎由自取"];
const ALL_KEYS = ["life", "illness", "appearance", "influence", "wealth", "family", "wisdom"];
const cardOf = (key) => extras.cards.find((c) => c.key === key);
const pairedBody = (key) => claim.pairedReadingRows.find((r) => r.key === key).body;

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
  const oCI = window.clearInterval; window.clearInterval = function (id) { timers.delete(id); return oCI.call(this, id); };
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

const root = (page) => page.locator(".life");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.life [data-act="${name}"]`;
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
async function dragCardTo(page, key, dest) {
  const card = await page.locator(`[data-part="card-${key}"]`).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  await page.mouse.move(card.x, card.y);
  await page.mouse.down();
  await page.mouse.move(dest.x, dest.y, { steps: 12 });
  await page.mouse.up();
}
async function trayCentre(page) {
  return page.locator('[data-part="tray"]').evaluate((n) => {
    const b = n.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, left: b.left, right: b.right, top: b.top, bottom: b.bottom };
  });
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".life").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled observation cards and no overflow", async () => {
      eq(await page.locator('section[data-stage="life"] .life').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("觀察卡示意"), "model label visible");
      eq(await page.locator(".life button").count() >= 10, true, "buttons for seven cards plus retry/reset/again");
      eq(await page.locator("[data-drag-card]").count(), 7, "seven draggable cards in the art");
      eq(await page.locator('[data-part="card-life"]').count(), 1, "life card present");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".life [data-act], .life .life-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".life [onclick],.life [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 9, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: life first, then the rest one by one; closing only after all seven`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "open-life");
      eq(await attr(page, "data-front"), "life");
      eq(await attr(page, "data-outcome"), "life");
      eq(await attr(page, "data-seen-life"), "1");
      eq(await attr(page, "data-seen-illness"), "0");
      eq(await attr(page, "data-all"), "0");
      const lt = await page.locator('[data-part="card-life"]').getAttribute("data-t");
      ok(lt && lt.includes("translate(71"), "life card slid to its tray slot: " + lt);
      ok((await page.locator(".life-caption").innerText()).includes("壽命長短"), "caption mentions the life card label");
      ok(await page.locator('[data-card-block="life"]').isVisible(), "life block visible");
      ok(await page.locator('[data-card-block="illness"]').isHidden(), "illness block still hidden");
      const lb = await page.locator('[data-card-block="life"]').innerText();
      for (const entry of cardOf("life").snippets) ok(lb.includes(entry.snippet), `life block shows: ${entry.snippet}`);
      ok(lb.includes("（登錄摘要，非經文逐字）") && lb.includes("C00-014-R9-01") && lb.includes("story") && lb.includes("pairedReadingRows"), "life cites captioned with id and real fields");
      ok(!lb.includes("以手、石、木杖"), "life block must not carry the illness conduct");
      ok(await page.locator(".life-closing").isHidden(), "closing hidden after one card");
      for (const key of ["illness", "appearance", "influence", "wealth", "family"]) {
        await press(page, mode, `open-${key}`);
        eq(await attr(page, `data-seen-${key}`), "1", key + " seen");
        eq(await attr(page, "data-all"), "0", "closing still hidden before the seventh card");
        ok(await page.locator(".life-closing").isHidden(), "closing hidden after " + key);
      }
      await press(page, mode, "open-wisdom");
      eq(await attr(page, "data-all"), "1");
      eq(await attr(page, "data-front"), "wisdom");
      ok(await page.locator(".life-closing").isVisible(), "closing visible after all seven");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("each card block shows only its own registry snippets, captioned with the real field name", async () => {
      for (const key of ALL_KEYS) {
        const t = await page.locator(`[data-card-block="${key}"]`).innerText();
        for (const entry of cardOf(key).snippets) {
          ok(t.includes(entry.snippet), `${key} block shows: ${entry.snippet}`);
          ok(t.includes(entry.field), `${key} block captions field ${entry.field}`);
          ok(pairedBody(key) || claim.story, "registry source exists");
          if (entry.field === "pairedReadingRows") ok(pairedBody(entry.rowKey).includes(entry.snippet), `${key} snippet literal in its row body`);
          else ok(claim.story.includes(entry.snippet), `${key} snippet literal in claim.story`);
        }
        ok(t.includes("（登錄摘要，非經文逐字）") && t.includes("C00-014-R9-01"), key + " cite carries mark and claim id");
        for (const other of ALL_KEYS.filter((k) => k !== key)) {
          for (const entry of cardOf(other).snippets) {
            if (entry.snippet.length >= 12 && !cardOf(key).snippets.some((s) => s.snippet === entry.snippet)) {
              ok(!t.includes(entry.snippet), `${key} block must not carry the ${other} snippet: ${entry.snippet}`);
            }
          }
        }
      }
    });

    await R.T("closing has 你看到的 / 經文說的 / 模型的限制; quotes and limits are literal registry text", async () => {
      const c = await page.locator(".life-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".life-closing blockquote[data-quote]").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene witness quotes are shown in the closing");
      for (const q of quotes) {
        const fieldVal = evidence(q.who)[scene.quotes.find((s) => s.witness === q.who).field];
        ok(fieldVal && fieldVal.includes(q.t), "not literal: " + q.t);
      }
      const claimQuotes = await page.locator('.life-closing blockquote[data-quote-claim="statement"]').evaluateAll((n) => n.map((b) => b.firstChild.textContent));
      eq(claimQuotes.length, scene.claimQuotes.length, "claim statement quote shown");
      for (const t of claimQuotes) ok(claim.statement.includes(t), "statement quote literal: " + t);
      ok(c.includes("（登錄摘要，非經文逐字）｜命題 C00-014-R9-01｜欄位：statement"), "statement caption carries claim id, field and mark");
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E00-MN135"]) && c.includes(extras.witnessLabels["E00-MA170"]), "witness titles");
      ok(c.includes("（登錄摘要，非經文逐字）｜命題 C00-014-R9-01｜證據 E00-MN135｜欄位：support"), "quote caption carries claim, evidence, field and mark");
    });

    await R.T("visible text has no points, rankings, money or blame wording outside verbatim registry text", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) {
        // registry card snippets never contain these either; the scan covers everything shown
        ok(!t.includes(w), `forbidden "${w}"`);
      }
      ok(!/活該|咎由自取/.test(t), "no blame wording");
    });

    await R.T("retry keeps what was seen; reverse order completes; same-card re-select is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".life-closing").isHidden(), "closing hidden after reset");
      ok(await page.locator('[data-card-block="life"]').isHidden(), "life block hidden after reset");
      await press(page, "click", "open-wisdom");
      await press(page, "click", "retry");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-seen-wisdom"), "1", "wisdom remembered after retry");
      for (const key of ["family", "wealth", "influence", "appearance", "illness", "life"]) await press(page, "click", `open-${key}`);
      eq(await attr(page, "data-all"), "1", "reverse order also reaches all seen");
      const before = (await history(page)).length;
      await press(page, "click", "open-life");
      eq((await history(page)).length, before, "no history entry for a no-op re-select");
      ok((await page.locator(".life-caption").innerText()).includes("已經在看了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, life, wisdom, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/life-390-start.png`, fullPage: true });
        await press(page, "click", "open-life"); await page.waitForTimeout(900);
        await page.locator(".life-stage").screenshot({ path: `${SHOTS}/life-390-life.png` });
        await press(page, "click", "open-wisdom"); await page.waitForTimeout(900);
        await page.locator(".life-stage").screenshot({ path: `${SHOTS}/life-390-wisdom.png` });
        for (const key of ["illness", "appearance", "influence", "wealth", "family"]) await press(page, "click", `open-${key}`);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/life-390-closing.png`, fullPage: true });
        for (const f of ["start", "life", "wisdom", "closing"]) ok(fs.statSync(`${SHOTS}/life-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space opens all seven cards, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "open-life", "Enter");
      eq(await attr(page, "data-front"), "life");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-front"), "");
      eq(await attr(page, "data-seen-life"), "1", "life remembered after keyboard retry");
      await press(page, "kbd", "open-wisdom", "Space");
      eq(await attr(page, "data-front"), "wisdom");
      for (const key of ["illness", "appearance", "influence", "wealth", "family"]) await press(page, "kbd", `open-${key}`, "Enter");
      eq(await attr(page, "data-all"), "1", "keyboard-only flow opens every card");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "open-life", "Enter");
      eq(await attr(page, "data-front"), "life", "switching the card in front directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "open-life"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "open-life");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.front), "life", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging a card onto the visible tray opens it, exactly like the buttons (tray hit by its own bounding box)", async () => {
      const tray = await trayCentre(page);
      ok(tray.left < tray.x && tray.x < tray.right && tray.top < tray.y && tray.y < tray.bottom, "tray centre point lies inside the tray bounding box");
      await dragCardTo(page, "life", tray);
      await page.waitForFunction(() => document.querySelector(".life").dataset.front === "life");
      eq(await attr(page, "data-seen-life"), "1");
      eq(await attr(page, "data-seen-illness"), "0");
      ok(await page.locator('[data-card-block="life"]').isVisible(), "life block visible after drag");
    });
    await R.T("dropping a card outside the tray changes nothing and says so", async () => {
      const before = (await history(page)).length;
      const stageBox = await page.locator(".life-stage").evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x + 14, y: b.y + 14 }; });
      await dragCardTo(page, "illness", stageBox);
      eq((await history(page)).length, before, "no history entry for a drop outside the tray");
      eq(await attr(page, "data-front"), "life", "front unchanged after outside drop");
      eq(await attr(page, "data-seen-illness"), "0", "illness card never opened by the outside drop");
      ok((await page.locator(".life-caption").innerText()).includes("沒有放到觀察區"), "outside-drop message");
    });
    await R.T("dragging another card onto the tray opens that card; buttons still work afterwards", async () => {
      const tray = await trayCentre(page);
      await dragCardTo(page, "wisdom", tray);
      await page.waitForFunction(() => document.querySelector(".life").dataset.front === "wisdom");
      eq(await attr(page, "data-seen-wisdom"), "1");
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "buttons still work after dragging");
      eq(await attr(page, "data-seen-life"), "0", "reset clears drag-opened cards");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      await page.locator(act("open-life")).tap(); await page.locator(act("open-wisdom")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".life *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".l-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-life"]')).transitionDuration, calm: document.querySelector(".life").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .life, html.comfort body .life *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .life button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .life button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .life button{min-height:56px !important;padding:.4em .9em !important}" });
      for (const key of ["illness", "appearance", "influence", "wealth", "family"]) await page.locator(act(`open-${key}`)).tap();
      eq(await attr(page, "data-all"), "1");
      const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 9, "checked " + n);
    });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("open-life")).tap();
        await page.screenshot({ path: `${SHOTS}/life-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".l-sway").evaluate((n) => getComputedStyle(n).animationName), "life-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".life").dataset.calm === "1");
      eq(await page.locator(".l-sway").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".life").dataset.calm === "0");
      eq(await page.locator(".l-sway").evaluate((n) => getComputedStyle(n).animationName), "life-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway animation, no transitions, calm flagged, instant state change", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".l-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-part="card-life"]')).transitionDuration, calm: document.querySelector(".life").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".life-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      await page.locator(act("open-life")).tap();
      eq(await attr(page, "data-front"), "life", "opened instantly under reduced motion");
      const lt = await page.locator('[data-part="card-life"]').getAttribute("data-t");
      ok(lt && lt.includes("translate(71"), "card transform set at once: " + lt);
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/life-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".life-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("the card travels to its tray slot in normal motion (transition runs) and settles", async () => {
      eq(await page.locator(".l-sway").evaluate((n) => getComputedStyle(n).animationName), "life-sway");
      await page.locator(act("open-life")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-part="card-life"]'); return g && /translate\(71/.test(g.getAttribute("data-t") || ""); });
      await page.waitForTimeout(900);
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "open-life"); await press(page, "click", "open-wisdom");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("壽命長短") && ann[1].includes("智慧差異"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet open sound per new card, with a caption for it", async () => {
      await press(o.page, "click", "open-life");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "open"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".life-caption").innerText()).includes("卡片輕放"), "sound caption");
      await press(o.page, "click", "open-life");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      await press(o.page, "click", "open-wisdom");
      const log2 = await o.page.evaluate(() => window.__h.audioLog);
      eq(log2.length, 2);
      eq(log2[1].kind, "open");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "open-wisdom");
      eq(await attr(s.page, "data-front"), "wisdom");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".life").count(), 0, ".life removed");
      eq(await page.locator('section[data-stage="life"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["open-life", "retry", "open-wisdom"]) await page.locator(act(name)).click();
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
      await press(page, "click", "open-life");
      eq(await attr(page, "data-front"), "life", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
