// Browser tests for the leaks scene, using a contract-only harness (tests/v2/leaks/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/leaks/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras, text } from "../../../content/scenes/leaks.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-leaks";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-024-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/leaks/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "排行", "金錢", "抵銷", "計時", "倒數", "福報", "獎勵", "過關", "答對", "答錯", "正確答案"];
const METHODS = ["see", "guard", "use", "endure", "avoid", "remove", "develop"];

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

const root = (page) => page.locator(".leaks");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.leaks [data-act="${name}"]`;
async function tabTo(page, sel, max = 80) {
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
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok(o.doc <= o.win, `horizontal overflow at ${where}: ${JSON.stringify(o)}`);
};
const history = (page) => page.evaluate(() => window.__h.store.getState().history.map((h) => h.type));
const placeViaButtons = async (page, mode, tool, sit) => {
  await press(page, mode, `select-${tool}`);
  await press(page, mode, `put-${sit}`);
};
const visibleText = (page) => page.evaluate(() => document.querySelector(".leaks").innerText);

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

// Measure in viewport coordinates via getBoundingClientRect: Playwright's boundingBox()
// (DOM.getContentQuads) returns null for SVG container elements such as <g>, while
// getBoundingClientRect works for every SVG element (same helper as giving/kamma).
async function rectOf(page, sel) {
  const r = await page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
  if (r && r.width && r.height) return r;
  return page.locator(sel).boundingBox();
}
// Wait until the token is sitting still (it may still be travelling back after a reset),
// so the measured centre is where the pointer actually lands.
async function settleRect(page, sel) {
  let prev = null;
  for (let k = 0; k < 40; k++) {
    const cur = await rectOf(page, sel);
    if (prev && Math.abs(cur.x - prev.x) < 0.5 && Math.abs(cur.y - prev.y) < 0.5 && Math.abs(cur.width - prev.width) < 0.5 && Math.abs(cur.height - prev.height) < 0.5) return cur;
    prev = cur;
    await page.waitForTimeout(60);
  }
  return prev;
}
async function dragTokenToMat(page, tool, sit) {
  // Button clicks above may have scrolled the stage out of the viewport; mouse
  // coordinates are viewport coordinates, so bring the stage into view first.
  await page.locator(".leaks-stage").scrollIntoViewIfNeeded();
  const tok = await settleRect(page, `[data-part="token-${tool}"]`);
  const mat = await rectOf(page, `[data-part="mat-${sit}"]`);
  ok(!!tok && !!mat, `drag boxes for ${tool}->${sit}`);
  const sx = tok.x + tok.width / 2, sy = tok.y + tok.height / 2;
  const ex = mat.x + mat.width / 2, ey = mat.y + mat.height / 2;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.mouse.move(ex, ey, { steps: 12 });
  await page.mouse.up();
}

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled tool board and no overflow", async () => {
      eq(await page.locator('section[data-stage="leaks"] .leaks').count(), 1, "one view");
      const t = await visibleText(page);
      ok(t.includes("現代改編／示意"), "modern-adaptation label visible");
      ok(t.includes("工具板示意"), "board label visible");
      ok(t.includes(text.sitNote), "situations labelled as modern examples");
      eq(await page.locator(".leaks button").count() >= 16, true, "tool, situation and action buttons");
      eq(await page.locator("[data-part^=\"token-\"]").count(), 7, "seven tool tokens in the stage art");
      eq(await page.locator("[data-part^=\"mat-\"]").count(), 7, "seven situation mats in the stage art");
      await noOverflow(page, "start");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".leaks [data-act], .leaks .leaks-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV" && n.tagName !== "H3").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".leaks [onclick],.leaks [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 16, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: select a tool, put it on a situation; summary and caption follow, no verdict anywhere`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "select-see");
      eq(await attr(page, "data-selected"), "see");
      eq(await attr(page, "data-placed-see"), "");
      const info = await page.locator("[data-tool-info]").innerText();
      ok(info.includes(extras.toolCards.see.body), "selected tool body (verbatim) shown");
      ok(info.includes(extras.toolCards.see.diff), "selected tool diff (verbatim) shown");
      ok(info.includes("（登錄摘要，非經文逐字）") && info.includes("leaksMethods.body") && info.includes("leaksMethods.diff"), "tool citations carry the real field names");
      await press(page, mode, "put-s4");
      eq(await attr(page, "data-placed-see"), "s4");
      eq(await attr(page, "data-count"), "1");
      eq(await page.locator('[data-row="see"]').count(), 1, "placed row in the readout");
      ok((await page.locator(".leaks-caption").innerText()).includes("放好"), "caption says placed");
      ok(await page.locator(".leaks-closing").isHidden(), "closing hidden after one placement");
      // a different tool on the same situation is allowed too: the board does not grade pairings
      await placeViaButtons(page, mode, "guard", "s4");
      eq(await attr(page, "data-placed-guard"), "s4");
      eq(await attr(page, "data-count"), "2");
      const t = await visibleText(page);
      for (const w of ["答對", "答錯", "正確答案", "分數", "徽章", "排名"]) ok(!t.replace(claim.limitations, "").includes(w), `no verdict/score wording: ${w}`);
      await noOverflow(page, "placed");
    });

    await R.T("same-value re-select and re-place are no-ops with a message, and add no history", async () => {
      const before = (await history(page)).length;
      await press(page, "click", "select-see");
      eq((await history(page)).length, before + 1, "selecting another tool is a real event");
      const before2 = (await history(page)).length;
      await press(page, "click", "select-see");
      eq((await history(page)).length, before2, "re-selecting the same tool adds no history");
      ok((await page.locator(".leaks-caption").innerText()).includes("已經選好了"), "re-select message");
      await press(page, "click", "put-s4");
      eq(await attr(page, "data-placed-see"), "s4");
      const before3 = (await history(page)).length;
      await press(page, "click", "put-s4");
      eq((await history(page)).length, before3, "re-placing on the same situation adds no history");
      ok((await page.locator(".leaks-caption").innerText()).includes("已經放在這個情境"), "re-place message");
    });

    await R.T("dragging a token onto a mat places it (hit-test on the visible mat); dropping elsewhere snaps back", async () => {
      await press(page, "click", "reset");
      eq(await attr(page, "data-count"), "0");
      await dragTokenToMat(page, "remove", "s2");
      eq(await attr(page, "data-placed-remove"), "s2", "dragged token landed on the mat it was dropped on");
      eq(await attr(page, "data-selected"), "remove");
      // drop in empty stage space: no placement, token returns, caption explains
      await page.locator(".leaks-stage").scrollIntoViewIfNeeded();
      const tok = await settleRect(page, '[data-part="token-use"]');
      const stageBox = await rectOf(page, ".leaks-stage");
      await page.mouse.move(tok.x + tok.width / 2, tok.y + tok.height / 2);
      await page.mouse.down();
      await page.mouse.move(stageBox.x + 14, stageBox.y + stageBox.height - 12, { steps: 8 });
      await page.mouse.up();
      eq(await attr(page, "data-placed-use"), "", "dropped-elsewhere tool stayed unplaced");
      ok((await page.locator(".leaks-caption").innerText()).includes("沒有放到情境"), "dropped-elsewhere caption");
    });

    await R.T("placing all seven tools (any order) opens the closing; tried survives retry; quotes and limits are literal", async () => {
      await press(page, "click", "reset");
      const sits = ["s4", "s1", "s5", "s6", "s3", "s2", "s7"];
      for (let i = 0; i < METHODS.length; i++) await placeViaButtons(page, "click", METHODS[i], sits[i]);
      eq(await attr(page, "data-all-tried"), "1");
      eq(await attr(page, "data-count"), "7");
      ok(await page.locator(".leaks-closing").isVisible(), "closing visible after all tools tried");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      const c = await page.locator(".leaks-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".leaks-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown in the closing");
      for (const q of quotes) {
        const spec = scene.quotes.find((s) => s.witness === q.who);
        ok(spec && evidence(q.who)[spec.field].includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）") && q.cite.includes(q.who) && q.cite.includes(spec.field) && q.cite.includes("C00-024-R9-01"), "closing citation: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      ok(c.includes(extras.witnessLabels["E00-LEAKS-MN2"]) && c.includes(extras.witnessLabels["E00-LEAKS-MA10"]), "witness titles");
      await noOverflow(page, "closing");
    });

    await R.T("pickup and retry take tools back but keep what was tried; reset clears the board and keeps history", async () => {
      const sel = (await page.evaluate(() => window.__h.store.getState().game.selected));
      ok(sel, "a tool is selected after placing all seven");
      await press(page, "click", "retry");
      eq(await attr(page, "data-selected"), "", "retry clears the selection");
      eq(await attr(page, `data-placed-${sel}`), "", "retry took the selected tool back");
      eq(await attr(page, "data-all-tried"), "1", "tried survives retry");
      eq(await attr(page, "data-placed-see"), "s4", "other placements stay through retry");
      await press(page, "click", "select-see");
      await press(page, "click", "pickup-see");
      eq(await attr(page, "data-placed-see"), "", "pickup button took the tool back");
      const before = (await history(page)).length;
      await press(page, "click", "reset");
      eq(await attr(page, "data-all-tried"), "0", "reset clears tried");
      eq(await attr(page, "data-count"), "0");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > before, "reset keeps earlier history"); }
      ok(await page.locator(".leaks-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/leaks-390-start.png`, fullPage: true });
        await placeViaButtons(page, "click", "see", "s4");
        await page.waitForTimeout(900);
        await page.locator(".leaks-stage").screenshot({ path: `${SHOTS}/leaks-390-placed.png` });
        for (const m of METHODS.slice(1)) await placeViaButtons(page, "click", m, "s1");
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/leaks-390-closing.png`, fullPage: true });
        for (const f of ["start", "placed", "closing"]) ok(fs.statSync(`${SHOTS}/leaks-390-${f}.png`).size > 8000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space selects and places tools, retry and reset work; focus ring is visible", async () => {
      await press(page, "kbd", "select-use", "Enter");
      eq(await attr(page, "data-selected"), "use");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "put-s5", "Space");
      eq(await attr(page, "data-placed-use"), "s5");
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-selected"), "");
      eq(await attr(page, "data-placed-use"), "", "retry took the tool back from the keyboard");
      await press(page, "kbd", "select-endure", "Enter");
      eq(await attr(page, "data-selected"), "endure");
      await press(page, "kbd", "put-s6", "Enter");
      eq(await attr(page, "data-placed-endure"), "s6");
      await press(page, "kbd", "reset", "Enter");
      eq(await attr(page, "data-count"), "0");
      eq(errs.length, 0, errs.join(" | "));
    });
    await R.T("closing opens from the keyboard and 'again' resets with focus back on the first tool", async () => {
      for (const m of METHODS) await placeViaButtons(page, "click", m, "s1");
      eq(await attr(page, "data-all-tried"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all-tried"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "select-see"), "focus returns to the first tool after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "select-see");
      await press(page, "click", "put-s4");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.placed.see), "s4", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("reading events never change game state", async () => {
      const before = await page.evaluate(() => JSON.stringify(window.__h.store.getState().game));
      await page.evaluate(() => { window.__h.store.dispatch({ type: "READ_OPEN", id: "E00-LEAKS-MN2" }); window.__h.store.dispatch({ type: "SOURCE_VIEW", id: "E00-LEAKS-MA10" }); });
      eq(await page.evaluate(() => JSON.stringify(window.__h.store.getState().game)), before, "game identical after reading/source events");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      await page.locator(act("select-see")).tap();
      await page.locator(act("put-s4")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".leaks *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ tr: getComputedStyle(document.querySelector('[data-part="token-see"]')).transitionDuration, calm: document.querySelector(".leaks").dataset.calm }));
      eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .leaks, html.comfort body .leaks *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .leaks button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .leaks button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 16, "checked " + n); });
    await R.T(`w${width}: zero console errors`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort-live");
  {
    const { ctx, page, errs } = await open(390, { touch: true });
    await R.T("toggling comfort at runtime calms the scene, and toggling back restores it", async () => {
      eq(await attr(page, "data-calm"), "0");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".leaks").dataset.calm === "1");
      eq(await page.evaluate(() => getComputedStyle(document.querySelector('[data-part="token-see"]')).transitionDuration), "0s");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".leaks").dataset.calm === "0");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: calm on, no transitions, instant placement, drag still lands by bounding box", async () => {
      eq(await attr(page, "data-calm"), "1");
      eq(await page.evaluate(() => getComputedStyle(document.querySelector('[data-part="token-see"]')).transitionDuration), "0s");
      await page.locator(act("select-see")).tap();
      await page.locator(act("put-s4")).tap();
      eq(await attr(page, "data-placed-see"), "s4", "placed at once under reduced motion");
      await press(page, "click", "reset");
      await dragTokenToMat(page, "guard", "s1");
      eq(await attr(page, "data-placed-guard"), "s1", "drag still works under reduced motion");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await placeViaButtons(page, "click", "see", "s4");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("選好了") && ann[1].includes("放好"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new placement, with a caption for it", async () => {
      await placeViaButtons(o.page, "click", "see", "s4");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".leaks-caption").innerText()).includes("輕輕放下"), "sound caption");
      await press(o.page, "click", "put-s4");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op placement");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await placeViaButtons(s.page, "click", "use", "s5");
      eq(await attr(s.page, "data-placed-use"), "s5");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".leaks").count(), 0, ".leaks removed");
      eq(await page.locator('section[data-stage="leaks"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["select-see", "put-s4", "retry"]) await page.locator(act(name)).click();
      await dragTokenToMat(page, "guard", "s1");
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers && during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(600);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(later.observers, base.observers, "observers still gone");
    });
    await R.T("view can be mounted again after dispose and shows the surviving store state", async () => {
      await page.evaluate(() => window.__h.mountView());
      eq(await attr(page, "data-placed-guard"), "s1", "placements survive in the store and the new view shows them");
      await press(page, "click", "reset");
      eq(await attr(page, "data-count"), "0");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
