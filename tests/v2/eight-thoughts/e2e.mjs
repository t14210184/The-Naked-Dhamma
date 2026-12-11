// Browser tests for the eight-thoughts scene, using a contract-only harness (tests/v2/eight-thoughts/harness) with a TEST-ONLY store.
// Chromium at 320 / 390 / 1440. Run: node tests/v2/eight-thoughts/e2e.mjs
import fs from "node:fs";
import { startServer, loadPlaywright, makeRunner, ok, eq, ROOT } from "../view2d/static-server.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only
import scene, { extras } from "../../../content/scenes/eight-thoughts.scene.mjs";
import { THOUGHTS } from "../../../runtime/stages/eight-thoughts.mjs";
import { pick } from "../engine.mjs";

const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-eight-thoughts";
fs.mkdirSync(SHOTS, { recursive: true });
const claim = R9_CORE_CLAIMS.find((c) => c.id === "C06-002-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const engine = pick(loadPlaywright());
const srv = await startServer(ROOT);
const R = makeRunner();
const browser = await engine.launch();
const URL_ = (q = "") => `${srv.origin}/tests/v2/eight-thoughts/harness/index.html${q}`;
const FORBIDDEN = ["功德點", "分數", "積分", "星等", "徽章", "排名", "金錢", "抵銷", "抵消", "計時", "倒數", "福報", "羊", "欠款", "債", "鎖定"];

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

const root = (page) => page.locator(".eight-thoughts");
const attr = (page, a) => root(page).getAttribute(a);
const act = (name) => `.eight-thoughts [data-act="${name}"]`;
const packAct = (k) => act(`pack-${k}`);
async function tabTo(page, sel, max = 90) {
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
async function dragTo(page, fromSel, toSel) {
  const rectOf = async (sel) => {
    const r = await page.locator(sel).evaluate((n) => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    if (r && r.width && r.height) return r;
    return page.locator(sel).boundingBox();
  };
  // Wait until the item is sitting still (it may still be travelling after unpack-all),
  // so the measured centre is where the pointer actually lands.
  let prev = null;
  for (let k = 0; k < 40; k++) {
    const cur = await rectOf(fromSel);
    if (prev && Math.abs(cur.x - prev.x) < 0.5 && Math.abs(cur.y - prev.y) < 0.5 && Math.abs(cur.width - prev.width) < 0.5 && Math.abs(cur.height - prev.height) < 0.5) break;
    prev = cur;
    await page.waitForTimeout(60);
  }
  const a = await rectOf(fromSel);
  const b = toSel.startsWith("@") ? toSel.slice(1) : null;
  let tx, ty;
  if (b) { const t = JSON.parse(b); tx = t[0]; ty = t[1]; }
  else { const bb = await rectOf(toSel); tx = bb.x + bb.width / 2; ty = bb.y + bb.height / 2; }
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(tx, ty, { steps: 12 });
  await page.mouse.up();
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

const visibleText = (page) => page.evaluate(() => document.querySelector(".eight-thoughts").innerText);

try {
  for (const width of [320, 390, 1440]) {
    R.group(`w${width}`);
    const touch = width < 1000;
    const { ctx, page, errs } = await open(width, { touch, track: true });

    await R.T("mounts into the stage host with the labelled readout and no overflow", async () => {
      eq(await page.locator('section[data-stage="eight-thoughts"] .eight-thoughts').count(), 1, "one view");
      ok((await visibleText(page)).includes("現代改編／示意"), "modern-adaptation label visible");
      ok((await visibleText(page)).includes("示意模型"), "model label visible");
      ok((await visibleText(page)).includes("拖"), "drag hint visible (tap alternative is named)");
      eq(await page.locator(".eight-thoughts button").count() >= 10, true, "one real button per thought plus unpack-all and reset");
      await noOverflow(page, "start");
    });

    await R.T("D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow", async () => {
      const bg = page.locator(".eight-thoughts-stage svg.eight-thoughts-bg");
      eq(await bg.count(), 1, "backdrop svg present");
      eq(await bg.getAttribute("aria-hidden"), "true", "backdrop svg aria-hidden");
      eq(await bg.getAttribute("focusable"), "false", "backdrop svg focusable=false");
      const bgBox = await bg.boundingBox();
      ok(bgBox && bgBox.width > 100 && bgBox.height > 80, "backdrop svg has non-zero box");

      const layerCheck = await page.evaluate(() => {
        const bgLayers = [...document.querySelectorAll(".eight-thoughts-stage svg.eight-thoughts-bg [data-layer]")];
        const artLayers = [...document.querySelectorAll(".eight-thoughts-stage svg.eight-thoughts-art [data-layer]")];
        const stageHtml = document.querySelector(".eight-thoughts-stage").innerHTML;
        const stageBox = document.querySelector(".eight-thoughts-stage").getBoundingClientRect();
        const visibleParts = ["[data-part='table']", "[data-part='bag']", "[data-part='tokens']", "[data-token='few']", "[data-token='wisdom']"]
          .map((sel) => {
            const n = document.querySelector(`.eight-thoughts-stage ${sel}`);
            const r = n ? n.getBoundingClientRect() : null;
            return { sel, ok: !!(r && r.width > 0 && r.height > 0 && r.right > stageBox.left && r.left < stageBox.right) };
          });
        return {
          bgNames: bgLayers.map((n) => n.dataset.layer),
          bgHidden: bgLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          artNames: artLayers.map((n) => n.dataset.layer),
          artHidden: artLayers.every((n) => n.getAttribute("aria-hidden") === "true"),
          paperPieces: document.querySelectorAll(".eight-thoughts-stage .paper-piece").length,
          filters: document.querySelectorAll(".eight-thoughts-stage filter").length,
          patterns: document.querySelectorAll(".eight-thoughts-stage pattern").length,
          tokens: document.querySelectorAll(".eight-thoughts-stage [data-token]").length,
          svgTextCount: document.querySelectorAll(".eight-thoughts-stage svg text").length,
          banned: /(halo|lotus|throne|temple|buddha|merit|karma|coin|score)/i.test(stageHtml),
          visibleParts,
        };
      });
      ok(layerCheck.bgNames.length >= 3, "expected >= 3 backdrop layers: " + layerCheck.bgNames.join(","));
      ok(layerCheck.bgHidden, "every backdrop layer carries aria-hidden=true");
      ok(layerCheck.artNames.length >= 2, "expected >= 2 stage art layers: " + layerCheck.artNames.join(","));
      ok(layerCheck.artHidden, "every decorative art layer carries aria-hidden=true");
      ok(layerCheck.paperPieces >= 12, "paper-piece elements present: " + layerCheck.paperPieces);
      ok(layerCheck.filters >= 2 && layerCheck.patterns >= 3, "paperDefs filters and grain patterns present");
      eq(layerCheck.tokens, 8, "eight clay tokens present");
      eq(layerCheck.svgTextCount, 0, "no svg text elements (no svg text fills to contrast-check)");
      eq(layerCheck.banned, false, "no forbidden motifs in stage art");
      for (const vp of layerCheck.visibleParts) ok(vp.ok, `state part visible: ${vp.sel}`);
      await noOverflow(page, "layers");
    });

    await R.T("every action is a real <button> (no div/span with click handlers on the stage)", async () => {
      const bad = await page.evaluate(() => [...document.querySelectorAll(".eight-thoughts [data-act], .eight-thoughts .eight-thoughts-actions *")].filter((n) => n.tagName !== "BUTTON" && n.tagName !== "DIV").length);
      eq(bad, 0, "non-button actions");
      const roleless = await page.evaluate(() => [...document.querySelectorAll(".eight-thoughts [onclick],.eight-thoughts [role=button]")].length);
      eq(roleless, 0, "fake buttons");
    });

    await R.T("no overlapping hit targets (elementFromPoint at each centre, pairwise rects)", async () => {
      const n = await hitTargetCheck(page, `w${width}`);
      ok(n >= 10, "checked " + n);
    });

    await R.T(`${touch ? "tap" : "click"} flow: pack one, then all eight in any order; closing after every item has been packed`, async () => {
      const mode = touch ? "tap" : "click";
      await press(page, mode, "pack-few");
      eq(await attr(page, "data-packed-few"), "1");
      eq(await attr(page, "data-count"), "1");
      eq(await attr(page, "data-outcome"), "some");
      const cap1 = await page.locator(".eight-thoughts-caption").innerText();
      ok(cap1.includes("放進背包了") && cap1.includes(extras.thoughtCards.few.snippet), "caption mentions the packed label: " + cap1);
      eq(await page.locator('[data-row="few"]').count(), 1, "few readout row");
      eq(await page.locator('[data-row="wisdom"]').count(), 0, "no wisdom row yet");
      ok(await page.locator(".eight-thoughts-closing").isHidden(), "closing hidden after one item");
      eq(await page.locator(packAct("few")).getAttribute("aria-pressed"), "true", "packed button is pressed");
      ok((await page.locator(packAct("few")).innerText()).includes("從背包取出"), "button now offers unpacking");
      for (const k of [...THOUGHTS].reverse()) {
        if (k === "few") continue;
        await press(page, mode, `pack-${k}`);
      }
      eq(await attr(page, "data-count"), "8");
      eq(await attr(page, "data-full"), "1");
      eq(await attr(page, "data-ever"), "1");
      eq(await attr(page, "data-outcome"), "full");
      ok((await page.locator(".eight-thoughts-caption").innerText()).includes("八件小物都在背包裡了"), "caption: full bag");
      ok(await page.locator(".eight-thoughts-closing").isVisible(), "closing visible when every item has been packed");
      ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.closingTitle === "1"), "focus moved to the closing heading");
      await noOverflow(page, "closing");
    });

    await R.T("readout rows carry each packed label with its claim ID and the real field name", async () => {
      const rows = await page.locator("[data-readout] [data-row]").evaluateAll((n) => n.map((li) => ({ k: li.dataset.row, t: li.innerText })));
      eq(rows.length, 8, "eight readout rows");
      for (const r of rows) {
        ok(r.t.includes(extras.thoughtCards[r.k].snippet), `${r.k} label in row`);
        ok(r.t.includes("（登錄摘要，非經文逐字）") && r.t.includes("C06-002-R9-01") && r.t.includes("欄位：eightThoughtsRows"), `${r.k} citation: ${r.t}`);
      }
      ok((await page.locator("[data-readout]").innerText()).includes("八件小物都在背包裡了"), "readout full line");
    });

    await R.T("closing has 你看到的 / 經文說的 / 差異 / 限制; quotes, differences and limits are literal registry text with ID+field captions", async () => {
      const c = await page.locator(".eight-thoughts-closing").innerText();
      for (const hd of ["你看到的", "經文說的", "傳本之間的差異", "模型的限制"]) ok(c.includes(hd), "missing " + hd);
      const quotes = await page.locator(".eight-thoughts-closing blockquote").evaluateAll((n) => n.map((b) => ({ who: b.dataset.quote, t: b.firstChild.textContent, cite: b.querySelector("cite").textContent })));
      eq(quotes.length, scene.quotes.length, "only the scene quotes are shown, no story copy");
      for (const q of quotes) {
        const spec = scene.quotes.find((s) => s.witness === q.who);
        ok(spec, "unknown quote witness " + q.who);
        ok(evidence(q.who)[spec.field].includes(q.t), "not literal: " + q.t);
        ok(q.cite.includes("（登錄摘要，非經文逐字）"), "cite carries the registry-summary mark: " + q.cite);
        ok(q.cite.includes(q.who), "cite carries the evidence ID: " + q.cite);
        ok(q.cite.includes("欄位：" + spec.field), "cite carries the field: " + q.cite);
      }
      eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim");
      eq((await page.locator("[data-differences]").innerText()).trim(), claim.differences, "differences verbatim");
      ok(c.includes(extras.witnessLabels["E06-THOUGHTS-AN830"]) && c.includes(extras.witnessLabels["E06-THOUGHTS-MA74"]), "witness titles");
    });

    await R.T("visible text has no merit points, money, scores, timers or locked wording outside registry text", async () => {
      const t = (await visibleText(page)).split(claim.limitations).join("").split(claim.differences).join("");
      for (const w of FORBIDDEN) ok(!t.includes(w), `forbidden "${w}"`);
    });

    await R.T("unpacking is free: one item back out, unpack-all, reverse order still works; empty unpack-all is a no-op with a message", async () => {
      await page.locator(act("reset")).scrollIntoViewIfNeeded();
      await press(page, "click", "reset");
      eq(await attr(page, "data-count"), "0", "reset empties the bag");
      eq(await attr(page, "data-ever"), "0", "reset clears packed-ever");
      { const h = await history(page); eq(h[h.length - 1], "RESET", "last history entry after reset is RESET"); ok(h.length > 1, "reset keeps earlier history"); }
      ok(await page.locator(".eight-thoughts-closing").isHidden(), "closing hidden after reset");
      eq(await page.locator("[data-row]").count(), 0, "readout rows cleared");
      await press(page, "click", "pack-wisdom");
      await press(page, "click", "pack-few");
      eq(await attr(page, "data-count"), "2", "reverse order packs fine");
      await press(page, "click", "pack-few"); // same button now unpacks
      eq(await attr(page, "data-packed-few"), "0", "toggled back out");
      eq(await attr(page, "data-count"), "1");
      ok((await page.locator(".eight-thoughts-caption").innerText()).includes("從背包取出來"), "unpack caption");
      await press(page, "click", "unpack-all");
      eq(await attr(page, "data-count"), "0", "unpack-all empties the bag");
      eq(await page.locator("[data-row]").count(), 0, "rows follow the current bag");
      const before = (await history(page)).length;
      await press(page, "click", "unpack-all");
      eq((await history(page)).length, before, "no history entry for an empty unpack-all");
      ok((await page.locator(".eight-thoughts-caption").innerText()).includes("不用取出"), "no-op message");
    });

    await R.T("zero console errors and page errors", async () => { eq(errs.length, 0, errs.join(" | ")); });

    if (width === 390) {
      await R.T("screenshots at 390 (start, one packed, full, closing)", async () => {
        await press(page, "click", "reset");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `${SHOTS}/eight-thoughts-390-start.png`, fullPage: true });
        await press(page, "click", "pack-few"); await page.waitForTimeout(1100);
        await page.locator(".eight-thoughts-stage").screenshot({ path: `${SHOTS}/eight-thoughts-390-one.png` });
        for (const k of THOUGHTS) if (k !== "few") await press(page, "click", `pack-${k}`);
        await page.waitForTimeout(900);
        await page.locator(".eight-thoughts-stage").screenshot({ path: `${SHOTS}/eight-thoughts-390-full.png` });
        await page.evaluate(() => { document.getElementById("source-bar").style.display = "none"; window.scrollTo(0, 0); });
        await page.screenshot({ path: `${SHOTS}/eight-thoughts-390-closing.png`, fullPage: true });
        for (const f of ["start", "one", "full", "closing"]) ok(fs.statSync(`${SHOTS}/eight-thoughts-390-${f}.png`).size > 4000, f);
      });
    }

    await ctx.close();
  }

  R.group("drag");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("dragging an item into the bag packs it; dragging it back to the table unpacks; dropping elsewhere changes nothing", async () => {
      await dragTo(page, '[data-token="few"]', '[data-part="bag"]');
      eq(await attr(page, "data-packed-few"), "1", "drag to the bag packed it");
      eq(await attr(page, "data-count"), "1");
      await dragTo(page, '[data-token="few"]', '[data-part="table"]');
      eq(await attr(page, "data-packed-few"), "0", "drag back to the table unpacked it");
      eq(await attr(page, "data-ever"), "0", "not every item has been packed yet");
      const before = (await history(page)).length;
      const box = await page.locator(".eight-thoughts-stage").boundingBox();
      await dragTo(page, '[data-token="content"]', `@[${box.x + 14},${box.y + 14}]`);
      eq((await history(page)).length, before, "drop on empty sky: no history entry");
      eq(await attr(page, "data-packed-content"), "0", "still unpacked after a stray drop");
      ok((await page.locator(".eight-thoughts-caption").innerText()).includes("小物還在原處"), "stray-drop message");
    });
    await R.T("dragging an already-packed item onto the bag is a no-op with a message", async () => {
      await press(page, "click", "pack-content");
      eq(await attr(page, "data-packed-content"), "1");
      const before = (await history(page)).length;
      await dragTo(page, '[data-token="content"]', '[data-part="bag"]');
      eq((await history(page)).length, before, "no history entry for re-packing");
      eq(await attr(page, "data-packed-content"), "1", "still packed");
      ok((await page.locator(".eight-thoughts-caption").innerText()).includes("已經在背包裡了"), "already-packed message");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("keyboard");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("keyboard-only: Tab/Enter/Space packs and unpacks every item, unpack-all, reset and again; focus ring is visible", async () => {
      await press(page, "kbd", "pack-few", "Enter");
      eq(await attr(page, "data-packed-few"), "1");
      const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle + "/" + cs.outlineWidth; });
      ok(!ring.startsWith("none"), "focus ring: " + ring);
      await press(page, "kbd", "pack-few", "Space");
      eq(await attr(page, "data-packed-few"), "0", "Space on the same button unpacks");
      for (const k of THOUGHTS) await press(page, "kbd", `pack-${k}`, "Enter");
      eq(await attr(page, "data-full"), "1");
      eq(await attr(page, "data-ever"), "1");
      ok(await page.evaluate(() => document.activeElement.dataset.closingTitle === "1"), "focus on closing heading");
      await press(page, "kbd", "unpack-all", "Enter");
      eq(await attr(page, "data-count"), "0", "keyboard unpack-all");
      await press(page, "kbd", "again", "Enter");
      eq(await attr(page, "data-ever"), "0", "again resets");
      ok(await page.evaluate(() => document.activeElement.dataset.act === "pack-few"), "focus returns to the first action after 'again'");
    });
    await R.T("source control stays reachable and operable at every moment (stand-in button works mid-game)", async () => {
      await press(page, "click", "pack-few");
      await page.locator("#source-stub").click();
      eq(await page.evaluate(() => window.__h.store.getState().sources.viewed.length), 1);
      eq(await page.evaluate(() => window.__h.store.getState().game.inBag.few), true, "game untouched by source view");
      const r = await page.locator("#source-stub").evaluate((n) => { const b = n.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return n === t; });
      ok(r, "source control not covered");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("comfort");
  for (const width of [320, 390]) {
    const { ctx, page, errs } = await open(width, { touch: true, query: "?comfort=1" });
    await R.T(`w${width}: all controls >= 56x56 and all text >= 28px, nothing animates`, async () => {
      await page.locator(packAct("few")).tap(); await page.locator(packAct("few")).tap(); await page.locator(act("unpack-all")).tap();
      eq((await small(page, 56)).length, 0, JSON.stringify(await small(page, 56)));
      const smallText = await page.evaluate(() => {
        const bad = [];
        for (const n of document.querySelectorAll(".eight-thoughts *")) {
          if (n.closest("svg") || n.closest("[hidden]") || n.tagName === "STYLE") continue;
          const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
          if (!own) continue;
          const fs = parseFloat(getComputedStyle(n).fontSize);
          if (fs < 28 - 0.01) bad.push(`${n.tagName}.${n.className} ${fs}px "${n.textContent.trim().slice(0, 10)}"`);
        }
        return bad;
      });
      eq(smallText.length, 0, smallText.join(" ; "));
      const anim = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".et-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-token="few"] .et-ty')).transitionDuration, calm: document.querySelector(".eight-thoughts").dataset.calm }));
      eq(anim.sway, "none"); eq(anim.tr, "0s"); eq(anim.calm, "1");
      await noOverflow(page, "comfort " + width);
    });
    await R.T(`w${width}: min-height rule is what gives 56px (text forced to 16px)`, async () => {
      await page.addStyleTag({ content: "html.comfort body .eight-thoughts, html.comfort body .eight-thoughts *{font-size:16px !important}" });
      eq((await small(page, 56)).length, 0, "controls must still be >= 56 with 16px text: " + JSON.stringify(await small(page, 56)));
    });
    await R.T(`w${width}: mutation - a 40px control and a removed min-height are both detected`, async () => {
      const m1 = await page.addStyleTag({ content: "html.comfort body .eight-thoughts button{min-height:0 !important;height:40px !important}" });
      const bad = await small(page, 56);
      ok(bad.length >= 4 && bad.every((t) => Math.abs(t.h - 40) < 0.6 || t.h < 56), "detector found " + JSON.stringify(bad));
      ok(bad.some((t) => Math.abs(t.h - 40) < 0.6), "a 40px control is reported");
      await m1.evaluate((n) => n.remove());
      await page.addStyleTag({ content: "html.comfort body .eight-thoughts button{min-height:0 !important;padding:0 !important}" });
      ok((await small(page, 56)).length >= 4, "removing the 56px rule is detected with 16px text");
    });
    await R.T(`w${width}: no overlapping hit targets in comfort mode`, async () => { const n = await hitTargetCheck(page, "comfort " + width); ok(n >= 10, "checked " + n); });
    if (width === 390) {
      await R.T("screenshot: comfort 390", async () => {
        await page.reload(); await page.waitForFunction(() => window.__ready);
        await page.locator(packAct("few")).tap();
        await page.screenshot({ path: `${SHOTS}/eight-thoughts-390-comfort.png`, fullPage: true });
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
      eq(await page.locator(".et-sway").evaluate((n) => getComputedStyle(n).animationName), "eight-thoughts-sway");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".eight-thoughts").dataset.calm === "1");
      eq(await page.locator(".et-sway").evaluate((n) => getComputedStyle(n).animationName), "none");
      await page.locator("#comfort-toggle").tap();
      await page.waitForFunction(() => document.querySelector(".eight-thoughts").dataset.calm === "0");
      eq(await page.locator(".et-sway").evaluate((n) => getComputedStyle(n).animationName), "eight-thoughts-sway");
    });
    await R.T("zero console errors", async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("reduced-motion");
  {
    const { ctx, page, errs } = await open(390, { touch: true, reducedMotion: "reduce" });
    await R.T("prefers-reduced-motion: no sway, no transitions, instant state change", async () => {
      const a = await page.evaluate(() => ({ sway: getComputedStyle(document.querySelector(".et-sway")).animationName, tr: getComputedStyle(document.querySelector('[data-token="few"] .et-ty')).transitionDuration, calm: document.querySelector(".eight-thoughts").dataset.calm }));
      eq(a.sway, "none"); eq(a.tr, "0s"); eq(a.calm, "1");
      await page.locator(packAct("few")).tap();
      eq(await attr(page, "data-packed-few"), "1", "packed at once");
      eq(await page.locator('[data-row="few"]').count(), 1, "readout row at once");
      const g = await page.locator('[data-token="few"]').evaluate((n) => n.getAttribute("data-t") || "");
      ok(/translate\(1\d\d/.test(g) || /translate\(18\d/.test(g), "item already at the bag: " + g);
    });
    await R.T("parallax layers stay put under reduced motion (no layer transform)", async () => {
      const box = await page.locator(".eight-thoughts-stage").boundingBox();
      await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.3);
      const transforms = await page.evaluate(() => [...document.querySelectorAll(".eight-thoughts-stage [data-layer]")].map((n) => n.getAttribute("transform")));
      ok(transforms.length >= 5 && transforms.every((t) => t === null), "no parallax transform under reduced motion: " + JSON.stringify(transforms));
    });
    await R.T("screenshot: reduced motion at 390", async () => { await page.screenshot({ path: `${SHOTS}/eight-thoughts-390-reduced.png`, fullPage: true }); });
    await R.T("zero console errors", async () => { eq(errs.join(" | "), ""); });
    await ctx.close();
  }

  R.group("normal-motion");
  {
    const { ctx, page } = await open(1440, { touch: false });
    await R.T("items travel to the bag in normal motion (transition runs), nothing is timed by the player", async () => {
      await page.locator(packAct("few")).click();
      await page.waitForFunction(() => { const g = document.querySelector('[data-token="few"]'); return g && /translate\(1\d\d/.test(g.getAttribute("data-t") || ""); });
      eq(await attr(page, "data-packed-few"), "1");
    });
    await ctx.close();
  }

  R.group("sound");
  {
    const { ctx, page, errs } = await open(390, { touch: false });
    await R.T("sound is off by default: nothing played, every action still announced in words", async () => {
      await press(page, "click", "pack-few"); await press(page, "click", "pack-few"); await press(page, "click", "pack-content");
      eq(await page.evaluate(() => window.__h.audioLog.length), 0, "audio.play not called");
      const ann = await page.evaluate(() => window.__h.announced);
      ok(ann.length >= 3 && ann[0].includes("放進背包了") && ann[1].includes("從背包取出來"), JSON.stringify(ann));
    });
    await ctx.close();
    const o = await open(390, { touch: false, query: "?audio=1" });
    await R.T("sound on: one quiet sound per action, with a caption for it; no sound for a no-op", async () => {
      await press(o.page, "click", "pack-few");
      const log = await o.page.evaluate(() => window.__h.audioLog);
      eq(log.length, 1);
      eq(log[0].kind, "pack"); eq(log[0].thought, "few"); ok(log[0].gain <= 0.2, "quiet");
      ok((await o.page.locator(".eight-thoughts-caption").innerText()).includes("輕放的聲音"), "sound caption");
      await press(o.page, "click", "unpack-all");
      eq((await o.page.evaluate(() => window.__h.audioLog)).length, 2, "unpack-all plays once");
      await press(o.page, "click", "unpack-all");
      eq((await o.page.evaluate(() => window.__h.audioLog)).length, 2, "no sound for a no-op");
      eq(o.errs.length, 0, o.errs.join(" | "));
    });
    await o.ctx.close();
    const s = await open(390, { touch: false, throwStorage: true });
    await R.T("play works if localStorage throws", async () => {
      await press(s.page, "click", "pack-few");
      eq(await attr(s.page, "data-packed-few"), "1");
      eq(s.errs.length, 0, s.errs.join(" | "));
    });
    await s.ctx.close();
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
      for (const n of document.querySelectorAll(".eight-thoughts *")) {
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
      // svg text fills, if any ever appear, are measured the same way (fill vs effective background)
      const svgBad = [];
      for (const n of document.querySelectorAll(".eight-thoughts-stage svg text")) {
        const fg = parseRgb(getComputedStyle(n).fill);
        const bg = effectiveBg(n);
        if (!fg || !bg) continue;
        const cr = ratio(fg[3] < 1 ? blend(fg, bg) : fg, bg);
        if (cr < 4.5) svgBad.push(`svg text ${cr.toFixed(2)}:1 "${n.textContent.trim().slice(0, 12)}"`);
      }
      return { bad, svgBad, svgTextCount: document.querySelectorAll(".eight-thoughts-stage svg text").length };
    });
    for (const theme of ["light", "dark"]) {
      await R.T(`w${width} ${theme}: all text pairs >= 4.5:1 across states and no horizontal overflow`, async () => {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await press(page, "click", "reset");
        let res = await checkContrast();
        eq(res.bad.length, 0, `${theme} start contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgBad.length, 0, `${theme} start svg text contrast: ${JSON.stringify(res.svgBad)}`);
        eq(res.svgTextCount, 0, "no svg text elements in either theme");
        await noOverflow(page, `${theme}-start-${width}`);
        await press(page, "click", "pack-few");
        res = await checkContrast();
        eq(res.bad.length, 0, `${theme} one-packed contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgBad.length, 0, `${theme} one-packed svg text contrast: ${JSON.stringify(res.svgBad)}`);
        for (const k of THOUGHTS) if (k !== "few") await press(page, "click", `pack-${k}`);
        res = await checkContrast();
        eq(res.bad.length, 0, `${theme} full/closing contrast: ${JSON.stringify(res.bad)}`);
        eq(res.svgBad.length, 0, `${theme} closing svg text contrast: ${JSON.stringify(res.svgBad)}`);
        await noOverflow(page, `${theme}-closing-${width}`);
      });
    }
    await R.T(`w${width}: zero console errors in theme-contrast`, async () => { eq(errs.length, 0, errs.join(" | ")); });
    await ctx.close();
  }

  R.group("dispose");
  {
    const { ctx, page, errs } = await open(390, { touch: false, track: true });
    await R.T("dispose removes the view and leaves no timers, rAFs, observers or document/window/media listeners", async () => {
      await page.evaluate(() => window.__h.disposeView());
      eq(await page.locator(".eight-thoughts").count(), 0, ".eight-thoughts removed");
      eq(await page.locator('section[data-stage="eight-thoughts"]').evaluate((n) => n.children.length), 0, "host empty");
      const base = await page.evaluate(() => window.__track.snapshot());
      await page.evaluate(() => window.__h.mountView());
      for (const k of ["few", "content"]) await page.locator(packAct(k)).click();
      await page.locator(act("unpack-all")).click();
      await page.locator("#comfort-toggle").click(); await page.locator("#comfort-toggle").click();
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
      eq(later.timers, base.timers, "nothing re-armed after dispose");
      eq(await page.locator('[data-token="few"]').count(), 0, "token nodes removed");
    });
    await R.T("view can be mounted again after dispose and works", async () => {
      await page.evaluate(() => window.__h.mountView());
      await press(page, "click", "pack-few");
      eq(await attr(page, "data-packed-few"), "1", "state survives in the store and the new view shows it");
      eq(errs.length, 0, errs.join(" | "));
    });
    await ctx.close();
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
