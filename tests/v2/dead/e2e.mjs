// Browser tests for the dead scene, using a contract-only harness (tests/v2/dead/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/dead/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { beneficiaryRows } from "../../../content/scenes/dead.scene.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-b";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-009-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/dead/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "付費"];
const ALL = ["hell", "animal", "human", "hungry", "heaven"];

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

const root = (page) => page.locator(".dead");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.dead [data-act="${name}"]`;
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
async function dragTo(page, fromSel, toSel) {
  const rectOf = async (sel) => {
    const r = await page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    if (r && r.width && r.height) return r;
    return page.locator(sel).boundingBox();
  };
  // A real drag needs both endpoints visible above the fixed source bar. A preceding
  // button click (retry) auto-scrolls the page, and Chromium/WebKit scroll minimally
  // in different ways: WebKit can leave the stage top offscreen, so a mouse-down aimed
  // at the offering's rect centre lands nowhere, no drag starts, and beside stays "".
  // Scroll the STAGE (stable geometry, unlike the still-travelling token) into the
  // usable viewport in one computed step — a real user scrolls until they can see the
  // offering and the mat/card before dragging. No assertion changes: below, both
  // centres are still required inside the viewport, above the bar, and hit-testable
  // (elementFromPoint), and the drag itself is the same real mouse down/move/up.
  const isCoord = toSel.startsWith("@");
  const coord = isCoord ? JSON.parse(toSel.slice(1)) : null;
  const stageBefore = isCoord ? await rectOf(".dead-stage") : null;
  await page.evaluate(() => {
    const stage = document.querySelector(".dead-stage");
    if (!stage) return;
    const bar = document.getElementById("source-bar");
    const cur = window.scrollY;
    const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    const r = stage.getBoundingClientRect();
    const topDoc = r.top + cur;
    const bottomDoc = r.bottom + cur;
    const lo = bottomDoc - (barTop - 12);
    const hi = topDoc - 12;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    let next = lo > hi ? hi : Math.min(Math.max(cur, lo), hi);
    next = Math.min(Math.max(0, next), maxScroll);
    if (Math.abs(next - cur) > 0.5) window.scrollTo(0, next);
  });
  let prev = null;
  for (let k = 0; k < 40; k++) {
    const cur = await rectOf(fromSel);
    if (prev && Math.abs(cur.x - prev.x) < 0.5 && Math.abs(cur.y - prev.y) < 0.5 && Math.abs(cur.width - prev.width) < 0.5 && Math.abs(cur.height - prev.height) < 0.5) break;
    prev = cur;
    await page.waitForTimeout(60);
  }
  const a = await rectOf(fromSel);
  let tx, ty;
  if (isCoord) {
    const stageAfter = await rectOf(".dead-stage");
    tx = stageAfter.x + (coord[0] - stageBefore.x);
    ty = stageAfter.y + (coord[1] - stageBefore.y);
  } else { const bb = await rectOf(toSel); tx = bb.x + bb.width / 2; ty = bb.y + bb.height / 2; }
  const guard = await page.evaluate(([fSel, tSel, tx0, ty0]) => {
    const centre = (sel) => {
      const elx = document.querySelector(sel);
      if (!elx) return null;
      const r = elx.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const at = document.elementFromPoint(cx, cy);
      const piece = (n) => (n && n.closest ? n.closest(".paper-piece") : null);
      const hit = !!at && (at === elx || elx.contains(at) || (!!piece(at) && piece(at) === piece(elx)));
      return { cx, cy, hit, hitName: at ? (at.dataset && at.dataset.part) || at.className || at.tagName : "none" };
    };
    const bar = document.getElementById("source-bar");
    return { from: centre(fSel), to: tSel ? centre(tSel) : null, tx: tx0, ty: ty0, w: window.innerWidth, h: window.innerHeight, barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight };
  }, [fromSel, isCoord ? null : toSel, tx, ty]);
  const inVp = (x, y) => x >= 0 && y >= 0 && x <= guard.w && y <= guard.h;
  ok(guard.from && inVp(guard.from.cx, guard.from.cy), `dragTo(${fromSel} -> ${toSel}): offering centre (${guard.from && guard.from.cx},${guard.from && guard.from.cy}) is outside the viewport (${guard.w}x${guard.h})`);
  ok(guard.from.cy < guard.barTop, `dragTo(${fromSel} -> ${toSel}): offering centre y=${guard.from.cy} is at/under the fixed source-bar top (${guard.barTop}); a real mouse-down there would hit the bar`);
  ok(guard.from.hit, `dragTo(${fromSel} -> ${toSel}): offering centre is covered by "${guard.from.hitName}", not the offering itself; a real mouse-down there would miss`);
  if (isCoord) {
    ok(inVp(tx, ty) && ty < guard.barTop, `dragTo(${fromSel} -> ${toSel}): elsewhere point (${tx},${ty}) is outside the viewport or at/under the fixed source-bar top (${guard.barTop})`);
  } else {
    ok(guard.to && inVp(guard.to.cx, guard.to.cy), `dragTo(${fromSel} -> ${toSel}): target centre (${guard.to && guard.to.cx},${guard.to && guard.to.cy}) is outside the viewport (${guard.w}x${guard.h})`);
    ok(guard.to.cy < guard.barTop, `dragTo(${fromSel} -> ${toSel}): target centre y=${guard.to.cy} is at/under the fixed source-bar top (${guard.barTop}); a real drop there would hit the bar`);
    ok(guard.to.hit, `dragTo(${fromSel} -> ${toSel}): target centre is covered by "${guard.to.hitName}", not the target itself; a real mouse-up there would miss`);
  }
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(tx, ty, { steps: 12 });
  await page.mouse.up();
}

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

const visibleText = (page) => page.evaluate(() => document.querySelector(".dead").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled comparison readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="dead"] .dead').count(), 1, "one view");
      const t = await visibleText(page);
      ok(t.includes("現代改編／示意"), "modern-adaptation label visible");
      ok(t.includes("示意模型"), "model label visible");
      ok(t.includes("拖") && t.includes("按下面的按鈕"), "drag hint names the tap alternative");
      eq(await page.locator(".dead button").count(), 8, "buttons");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood table present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".dead-stage svg.dead-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".dead-stage svg.dead-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".dead-stage svg.dead-art [data-layer]")];
        const stageHtml = document.querySelector(".dead-stage").innerHTML;
        const stageBox = document.querySelector(".dead-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='card-hell']", "[data-part='mat-hungry']", "[data-part='dish']", "[data-token='0']", "[data-layer='far']", "[data-layer='mid']"]
          .map((sel) => {
            const n = document.querySelector(`.dead-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".dead-stage .paper-piece").length,
          filters: document.querySelectorAll(".dead-stage filter").length,
          patterns: document.querySelectorAll(".dead-stage pattern").length,
          svgTexts: document.querySelectorAll(".dead-stage svg text").length,
          banned: /(halo|lotus|throne|temple|gold|buddha|ghost|flame)/i.test(stageHtml),
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 4, "expected >= 4 backdrop layers: " + layerCheck.bgNames.join(","));
      for (const name of ["paper-wall", "shelter", "far-edge", "earth-floor"]) ok(layerCheck.bgNames.includes(name), "backdrop layer present: " + name);
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 3, "expected >= 3 stage art layers: " + layerCheck.artNames.join(","));
      for (const name of ["far", "mid", "wood-table"]) ok(layerCheck.artNames.includes(name), "stage art layer present: " + name);
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 2, "paperDefs filters and grain patterns present");
      eq(layerCheck.svgTexts, 0, "no SVG text elements (no svg text fills to fall below 4.5:1)");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".dead [data-act], .dead .dead-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".dead [onclick],.dead [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 7, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: set beside cards in turn; closing only after every card`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "place-hell");
      eq(await attr(page, "data-beside"), "hell");
      eq(await attr(page, "data-placed-hell"), "1");
      eq(await page.locator('[data-row="hell"]').count(), 1, "hell readout row");
      eq(await page.locator('[data-row="hungry"]').count(), 0, "no hungry row yet");
      ok((await page.locator(".dead-caption").innerText()).includes("擺到地獄卡旁了"), "caption");
      ok(await page.locator(".dead-closing").isHidden(), "closing hidden after one card");
      await press(page, mode, "place-hungry");
      eq(await attr(page, "data-beside"), "hungry");
      eq(await page.locator('[data-row="hungry"] blockquote').count(), 2, "hungry row carries both wordings side by side");
      const hq = await page.locator('[data-row="hungry"] blockquote').evaluateAll((n) => n.map((b) => b.firstChild.textContent));
      ok(hq[0].includes("餓鬼境界可受用") && hq[1].includes("入處餓鬼"), "hungry snippets: " + JSON.stringify(hq));
      const hc = await page.locator('[data-row="hungry"] blockquote cite').evaluateAll((n) => n.map((b) => b.textContent));
      for (const c of hc) ok(c.includes("（登錄摘要，非經文逐字）") && c.includes(`命題 ${claim.id}`) && c.includes("登錄欄位：differences"), "hungry cite: " + c);
      for (const b of ["animal", "human"]) {
        await press(page, mode, `place-${b}`);
        eq(await attr(page, "data-beside"), b);
        ok(await page.locator(".dead-closing").isHidden(), "closing still hidden before heaven");
      }
      await press(page, mode, "place-heaven");
      eq(await attr(page, "data-all"), "1");
      ok(await page.locator(".dead-closing").isVisible(), "closing visible after every card");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      const heavenTexts = await page.locator('[data-row="heaven"] blockquote').evaluateAll((n) => n.map((b) => b.firstChild.textContent));
      ok(heavenTexts.some((t) => t.includes("未明列天界")), "heaven row names the SA non-listing");
      ok(heavenTexts.some((t) => t.includes("不把它列為已確定的共同答案")), "heaven row refuses a settled common answer");
      ok(!heavenTexts.some((t) => t.includes("餓鬼境界可受用")), "heaven row carries no settled wording");
      await noOverflow(page, "closing");
    });

    await R.T("closing quotes are literal registry text, each captioned with id and real field", async () => {
      const c = await page.locator(".dead-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".dead-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length + (scene.claimQuotes || []).length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "caption mark: " + q.cite);
        if (q.who === "claim") {
          const src = scene.claimQuotes.find((s) => s.snippet === q.t);
          ok(src && claim[src.field].includes(q.t), "claim quote not literal: " + q.t);
          ok(q.cite.includes(`命題 ${claim.id}`) && q.cite.includes(`登錄欄位：${src.field}`), "claim cite: " + q.cite);
        } else {
          const src = scene.quotes.find((s) => s.witness === q.who);
          ok(src && evidence(q.who)[src.field].includes(q.t), "witness quote not literal: " + q.t);
          ok(q.cite.includes(`證據 ${q.who}`) && q.cite.includes(`登錄欄位：${src.field}`), "witness cite: " + q.cite);
        }
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
    });

    await R.T("visible text has no points, money, cancel-wrongs or merit-transfer wording outside the verbatim limits", async () => {
      const t = (await visibleText(page)).replace(claim.limitations, "");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
      ok(!t.includes("功德"), "功德 only inside the verbatim limitation");
    });

    await R.T("readout rows are literal claim-field snippets bound to their own beneficiary", async () => {
      for (const b of ALL) {
        const texts = await page.locator(`[data-row="${b}"] blockquote`).evaluateAll((n) => n.map((x) => x.firstChild.textContent));
        eq(texts.length, beneficiaryRows[b].length, b + " row quote count");
        texts.forEach((t, i) => {
          const q = beneficiaryRows[b][i];
          ok(claim[q.field].includes(t), `${b}[${i}] not literal in claim.${q.field}: ${t}`);
        });
      }
    });

    await R.T("retry keeps what was tried; reset clears; same-card place is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-all"), "0", "reset clears all");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".dead-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "place-heaven");
      await press(page, "click", "retry");
      eq(await attr(page, "data-beside"), "");
      eq(await page.locator('[data-row="heaven"]').count(), 1, "heaven remembered after retry");
      await press(page, "click", "place-hell");
      eq(await attr(page, "data-placed-hell"), "1", "heaven then hell order works");
      const before = (await history(page)).length;
      await press(page, "click", "place-hell");
      eq((await history(page)).length, before, "no history entry for a no-op place");
      ok((await page.locator(".dead-caption").innerText()).includes("已經在地獄卡旁了"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, placed, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/dead-390-start.png`, fullPage: true });
        await press(page, "click", "place-hungry");
        await page.waitForTimeout(900);
        await page.locator(".dead-stage").screenshot({ path: `${SHOTS}/dead-390-hungry.png` });
        for (const b of ["hell", "animal", "human", "heaven"]) await press(page, "click", `place-${b}`);
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/dead-390-closing.png`, fullPage: true });
        for (const f of ["start", "hungry", "closing"]) ok(fs.statSync(`${SHOTS}/dead-390-${f}.png`).size > 5000, f);
      });
    }

    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space sets beside every card, retry and reset; focus ring is visible", async () => {
      await press(page, "kbd", "place-hell", "Enter");
      eq(await attr(page, "data-beside"), "hell");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "retry", "Space");
      eq(await attr(page, "data-beside"), "");
      await press(page, "kbd", "place-hungry", "Space");
      eq(await attr(page, "data-beside"), "hungry");
      for (const b of ["animal", "human", "heaven"]) await press(page, "kbd", `place-${b}`, "Enter");
      eq(await attr(page, "data-all"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "place-hell", "Enter");
      eq(await attr(page, "data-beside"), "hell", "switching card directly works from the keyboard");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-all"), "0");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "place-hell"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "place-hungry");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.beside), "hungry", "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging the offering to a mat sets it beside that card; to a card face too; elsewhere changes nothing", async () => {
      await dragTo(page, '[data-token="0"]', '[data-part="mat-heaven"]');
      eq(await attr(page, "data-beside"), "heaven", "drag to the heaven mat");
      eq(await page.locator('[data-row="heaven"]').count(), 1, "heaven row added by drag");
      await dragTo(page, '[data-token="0"]', '[data-part="card-hell"]');
      eq(await attr(page, "data-beside"), "hell", "drag to the hell card face itself");
      const box = await page.locator(".dead-stage").boundingBox();
      await dragTo(page, '[data-token="0"]', `@[${box.x + 14},${box.y + 14}]`);
      eq(await attr(page, "data-beside"), "hell", "dropping elsewhere is a no-op");
      await press(page, "click", "retry");
      await dragTo(page, '[data-token="0"]', '[data-part="mat-hungry"]');
      eq(await attr(page, "data-beside"), "hungry", "drag again after retry");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      for (const b of ALL) await page.locator(act(`place-${b}`)).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".dead *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".d-sway")).animationName, tr: getComputedStyle(document.querySelector(".d-tx")).transitionDuration, calm: document.querySelector(".dead").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .dead, html.comfort body .dead *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .dead button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 7 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .dead button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 7, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode (closing open)`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 8, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(act("place-hungry")).tap();
        await page.screenshot({ path: `${SHOTS}/dead-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".d-sway").evaluate((n) => getComputedStyle(n).animationName), "dead-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".dead").dataset.calm === "1");
      eq(await page.locator(".d-sway").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".dead").dataset.calm === "0");
      eq(await page.locator(".d-sway").evaluate((n) => getComputedStyle(n).animationName), "dead-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, no parallax, instant state change", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".d-sway")).animationName, tr: getComputedStyle(document.querySelector(".d-tx")).transitionDuration, calm: document.querySelector(".dead").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      const box = await page.locator(".dead-stage").boundingBox();
      await page.mouse.move(box.x + 5, box.y + box.height / 2);
      await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2);
      eq(await page.locator('[data-layer="far"]').getAttribute("transform"), null, "parallax off");
      eq(await page.locator('svg.dead-bg [data-layer="shelter"]').getAttribute("transform"), null, "backdrop parallax off");
      await page.locator(act("place-hell")).tap();
      const t = await page.locator('[data-token="0"]').getAttribute("data-t");
      ok(t && t.startsWith("translate(-"), "token moved at once: " + t);
      eq(await attr(page, "data-beside"), "hell");
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/dead-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("parallax moves background layers with the pointer; nothing is timed by the player", async () => {
      const box = await page.locator(".dead-stage").boundingBox();
      await page.mouse.move(box.x + 4, box.y + box.height / 2);
      await page.mouse.move(box.x + 6, box.y + box.height / 2);
      const t = await page.locator('[data-layer="mid"]').getAttribute("transform");
      ok(t && t.startsWith("translate(-"), "mid layer moved: " + t);
      const bt = await page.locator('svg.dead-bg [data-layer="shelter"]').getAttribute("transform");
      ok(bt && bt.startsWith("translate(-"), "backdrop shelter layer moved: " + bt);
      await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
      await page.waitForTimeout(50);
    });
    await R.T("the token travels beside the card in normal motion (transition runs) and settles", async () => {
      await page.locator(act("place-hungry")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-token="0"]'); return g && /translate\(50\.0px/.test(g.getAttribute("data-t") || ""); });
      await page.waitForTimeout(900);
      eq(await attr(page, "data-beside"), "hungry");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "place-hell"); await press(page, "click", "place-hungry");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 2 && ann[0].includes("擺到地獄卡旁了") && ann[1].includes("擺到餓鬼卡旁了"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet place sound per new placement, with a caption for it", async () => {
      await press(o.page, "click", "place-hell");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "place"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".dead-caption").innerText()).includes("放下的聲音"), "sound caption");
      await press(o.page, "click", "place-hell");
      eq(await o.page.evaluate(() => window.__h.audioLog.length), 1, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "place-heaven");
      eq(await attr(s.page, "data-beside"), "heaven");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".dead").count(), 0, ".dead removed");
      eq(await page.locator('section[data-stage="dead"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const name of ["place-hell", "retry", "place-hungry"]) await page.locator(act(name)).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
      const box = await page.locator(".dead-stage").boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      const during = await page.evaluate(() => window.__track.snapshot());
      ok(during.observers > base.observers && during.listeners > base.listeners, "tracker sees live resources while mounted: " + JSON.stringify({ base, during }));
      await page.evaluate(() => window.__h.disposeView());
      const after = await page.evaluate(() => window.__track.snapshot());
      eq(after.timers, base.timers, "timers " + JSON.stringify({ base, after }));
      eq(after.rafs, base.rafs, "rafs");
      eq(after.observers, base.observers, "observers");
      eq(after.listeners, base.listeners, "long-lived listeners " + JSON.stringify({ base, after }));
      await page.waitForTimeout(1200);
      const later = await page.evaluate(() => window.__track.snapshot());
      eq(later.observers, base.observers, "nothing re-armed after dispose");
      eq(later.listeners, base.listeners, "nothing re-armed after dispose");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "place-animal");
      eq(await attr(page, "data-beside"), "animal", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }

  R.group("theme-contrast");
  for (const width of [320, 1440]) {
    const { ctx, page, errs } = await open(width, { touch: width < 1000 });
    await page.evaluate(() => new Promise((res, rej) => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "/runtime/ui/v2.css";
      l.onload = res;
      l.onerror = () => rej(new Error("failed to load /runtime/ui/v2.css"));
      document.head.appendChild(l);
    }));
    const checkContrast = () => page.evaluate(() => {
      const parseRgb = (str) => {
        const m = String(str).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
      };
      const blend = (fg, bg) => [
        fg[0] * fg[3] + bg[0] * (1 - fg[3]),
        fg[1] * fg[3] + bg[1] * (1 - fg[3]),
        fg[2] * fg[3] + bg[2] * (1 - fg[3]),
        1,
      ];
      const effectiveBg = (el) => {
        const chain = [];
        for (let cur = el; cur; cur = cur.parentElement) chain.push(cur);
        let acc = [255, 255, 255, 1];
        for (let i = chain.length - 1; i >= 0; i--) {
          const c = parseRgb(getComputedStyle(chain[i]).backgroundColor);
          if (c && c[3] > 0) acc = c[3] >= 1 ? c : blend(c, acc);
        }
        return acc;
      };
      const lum = ([r, g, b]) => {
        const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ratio = (c1, c2) => {
        const l1 = lum(c1), l2 = lum(c2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };
      const bad = [];
      for (const n of document.querySelectorAll(".dead *")) {
        if (n.closest("svg, style, [hidden]")) continue;
        const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(n);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        const fg = parseRgb(cs.color);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) bad.push(`${n.tagName}.${n.className} ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      return bad;
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let bad = await checkContrast();
        eq(bad.length, 0, `${theme} start contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "place-hungry");
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} placed contrast: ${JSON.stringify(bad)}`);
        for (const b of ["hell", "animal", "human", "heaven"]) await press(page, "click", `place-${b}`);
        bad = await checkContrast();
        eq(bad.length, 0, `${theme} closing contrast: ${JSON.stringify(bad)}`);
        await noOverflow(page, `${theme}-closing-${width}`);
      });
    }
    await R.T(`w${width}: zero console errors in theme-contrast`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
