// Browser tests for runtime/view3d (Playwright, preinstalled; never installs browsers). R11_BROWSER=webkit selects WebKit.
// Usage: node tests/v2/view3d/e2e.mjs      (SHOTS_DIR overrides the screenshot folder)
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { startServer } from "./server.mjs";
import { ENGINE, pick } from "../engine.mjs";

async function loadPlaywright() {
  try { return await import("playwright"); }
  catch { return createRequire(import.meta.url)("playwright"); } // global install reached through NODE_PATH
}
const browserType = pick(await loadPlaywright());
const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-view3d";
mkdirSync(SHOTS, { recursive: true });

const results = [];
const consoleErrors = [];
function check(name, ok, detail = "") {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  — " + detail : ""}`);
}

const server = await startServer();
const HARNESS = server.url + "/tests/v2/view3d/harness.html";
const browsers = [];
async function launch(args = []) { const b = await browserType.launch({ args }); browsers.push(b); return b; }
async function open(browser, query = "", viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.on("console", m => { if (m.type() === "error") consoleErrors.push(`[${query || "default"}] ${m.text()}`); });
  page.on("pageerror", e => consoleErrors.push(`[${query || "default"}] pageerror ${e.message}`));
  await page.goto(HARNESS + query);
  await page.waitForFunction(() => window.__ready === true);
  await page.evaluate(installHelpers);
  await idle(page);
  return page;
}

// In-page helpers: pixel statistics of a snapshot and image difference.
function installHelpers() {
  const load = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const pixels = async url => { const i = await load(url); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height); };
  window.T = {
    async stats(url) {
      const d = await pixels(url); let opaque = 0; const colors = new Set();
      for (let k = 0; k < d.data.length; k += 4) if (d.data[k + 3] > 200) { opaque++; if (colors.size < 5000) colors.add((d.data[k] >> 3) << 10 | (d.data[k + 1] >> 3) << 5 | (d.data[k + 2] >> 3)); }
      return { w: d.width, h: d.height, opaqueFrac: opaque / (d.width * d.height), colors: colors.size };
    },
    async diff(a, b) {
      const [p, q] = await Promise.all([pixels(a), pixels(b)]);
      if (p.width !== q.width || p.height !== q.height) return 1;
      let n = 0; for (let k = 0; k < p.data.length; k += 4) if (Math.abs(p.data[k] - q.data[k]) + Math.abs(p.data[k + 1] - q.data[k + 1]) + Math.abs(p.data[k + 2] - q.data[k + 2]) + Math.abs(p.data[k + 3] - q.data[k + 3]) > 24) n++;
      return n / (p.width * p.height);
    },
    // every control >= min x min CSS px; returns the offenders
    small(min) { return [...document.querySelectorAll(".v3d-controls button")].map(b => b.getBoundingClientRect()).filter(r => r.width < min || r.height < min).length; },
    // elementFromPoint at each control centre must hit that control
    overlaps() {
      const bad = [];
      for (const b of document.querySelectorAll(".v3d-controls button, .v3d-stage canvas:not([hidden])")) {
        b.scrollIntoView({ block: "center" });
        const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (!(e === b || b.contains(e))) bad.push((b.dataset.v3d || b.className) + "->" + (e && (e.dataset?.v3d || e.className || e.tagName)));
      }
      return bad;
    },
  };
}
const idle = page => page.waitForFunction(() => Object.values(window.viewers || {}).every(v => !v.animating) && window.__pending().raf === 0, null, { timeout: 5000 });
const snap = (page, id) => page.evaluate(id => window.viewers[id].snapshot(), id);
const stats = (page, url) => page.evaluate(u => window.T.stats(u), url);
const diff = (page, a, b) => page.evaluate(([a, b]) => window.T.diff(a, b), [a, b]);

let renderer = "unknown";
try {
  const browser = await launch();

  // 1. WebGL render of drum, pot and raft
  const page = await open(browser);
  renderer = await page.evaluate(() => {
    const c = document.createElement("canvas"); const g = c.getContext("webgl2") || c.getContext("webgl"); if (!g) return "no webgl";
    const e = g.getExtension("WEBGL_debug_renderer_info");
    const r = g.getParameter(g.VERSION) + " | " + (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
    g.getExtension("WEBGL_lose_context")?.loseContext(); return r;
  });
  console.log("renderer: " + renderer);
  for (const id of ["drum", "pot", "raft"]) {
    const info = await page.evaluate(id => ({ fb: window.viewers[id].isFallback, ct: window.viewers[id].contextType, dpr: window.viewers[id].canvas.width / window.viewers[id].canvas.getBoundingClientRect().width }), id);
    const s = await stats(page, await snap(page, id));
    check(`${id}: WebGL path active`, !info.fb && /webgl/.test(info.ct), info.ct);
    check(`${id}: snapshot non-empty`, s.opaqueFrac > 0.08 && s.colors > 40, `opaque ${(s.opaqueFrac * 100).toFixed(1)}%, ${s.colors} colours, ${s.w}x${s.h}`);
    check(`${id}: DPR capped at 1.5`, info.dpr <= 1.5001, info.dpr.toFixed(3));
  }
  check("render on demand: no rAF pending when idle", (await page.evaluate(() => window.__pending().raf)) === 0);

  // 2. accessibility structure
  const a11y = await page.evaluate(() => {
    const v = window.viewers.drum, c = v.canvas, g = v.element.querySelector(".v3d-controls");
    const btns = [...g.querySelectorAll("button")];
    return { role: c.getAttribute("role"), label: c.getAttribute("aria-label"), tab: c.tabIndex, group: g.getAttribute("role"), glabel: g.getAttribute("aria-label"),
      buttons: btns.map(b => b.tagName + ":" + b.type + ":" + b.textContent.replace(/[◀▶▲▼⟲]/g, "").trim()) };
  });
  check("canvas role=img with aria-label from label", a11y.role === "img" && /舊鼓/.test(a11y.label), a11y.label);
  // R11 T69/T71: split drum traditions + visible schematic captions (aria-label alone is not visible marking).
  const fidelity = await page.evaluate(() => {
    const grab = id => {
      const sec = document.querySelector(`section:has(#${id})`);
      return { aria: window.viewers[id]?.canvas.getAttribute("aria-label") || "", visible: sec ? sec.innerText : "" };
    };
    return { drum: grab("drum"), drumHan: grab("drumHan"), raft: grab("raft") };
  });
  check("T69 Pali drum: aria+visible 現代改編／示意（巴利本）木楔五裂縫三木楔 locator, no 牛皮", /現代改編／示意（巴利本）/.test(fidelity.drum.aria) && /五處裂縫/.test(fidelity.drum.aria) && /三根木楔/.test(fidelity.drum.aria) && /SN 20\.7/.test(fidelity.drum.aria) && !/牛皮/.test(fidelity.drum.aria) && /現代改編／示意（巴利本）/.test(fidelity.drum.visible) && /登錄摘要，非經文逐字/.test(fidelity.drum.visible), fidelity.drum.aria);
  check("T69 Han drum: separate viewer, aria+visible 現代改編／示意（漢譯本）兩道牛皮纏縛 locator, no 木楔", !!fidelity.drumHan.aria && /現代改編／示意（漢譯本）/.test(fidelity.drumHan.aria) && /兩道牛皮纏縛/.test(fidelity.drumHan.aria) && /T02 no\. 99/.test(fidelity.drumHan.aria) && !/木楔/.test(fidelity.drumHan.aria) && /現代改編／示意（漢譯本）/.test(fidelity.drumHan.visible) && /登錄摘要，非經文逐字/.test(fidelity.drumHan.visible), fidelity.drumHan.aria);
  check("T71 raft: aria+visible 草木筏, 五束為示意幾何參數非經文數字, story 欄登錄摘要非經文逐字 + locators", /草木筏/.test(fidelity.raft.aria) && /五束草以繩捆紮/.test(fidelity.raft.aria) && /非經文數字/.test(fidelity.raft.aria) && /現代改編／示意/.test(fidelity.raft.visible) && /草木筏/.test(fidelity.raft.visible) && /非經文逐字/.test(fidelity.raft.visible) && /收集草木紮成筏，渡到對岸/.test(fidelity.raft.visible) && /MN 22:/.test(fidelity.raft.visible) && /T01 no\.26/.test(fidelity.raft.visible), fidelity.raft.aria);
  check("canvas focusable", a11y.tab === 0);
  check("rotation controls are labelled real buttons", a11y.group === "group" && !!a11y.glabel && a11y.buttons.length === 5 && a11y.buttons.every(b => /^BUTTON:button:\S+/.test(b)), a11y.buttons.join(", "));

  // 3. rotate buttons change the snapshot (eased rotation path), reset returns to start
  const s0 = await snap(page, "drum");
  const moved = {};
  for (const key of ["right", "left", "up", "down"]) {
    const before = await snap(page, "drum");
    await page.click(`#drum [data-v3d="${key}"]`);
    await idle(page);
    moved[key] = await diff(page, before, await snap(page, "drum"));
  }
  check("each rotate button changes the picture", Object.values(moved).every(d => d > 0.005), JSON.stringify(Object.fromEntries(Object.entries(moved).map(([k, v]) => [k, +v.toFixed(3)]))));
  await page.click('#drum [data-v3d="right"]'); await idle(page);
  await page.click('#drum [data-v3d="reset"]'); await idle(page);
  const dReset = await diff(page, s0, await snap(page, "drum"));
  check("reset returns to the starting view", dReset < 0.002, dReset.toFixed(4));

  // 4. keyboard rotate when focused (Tab reaches the canvas first)
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await page.mouse.click(4, 4); // resets the sequential focus starting point to the page top
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement === window.viewers.drum.canvas);
  check("Tab focuses the drum canvas first", focused);
  const r0 = await page.evaluate(() => window.viewers.drum.getRotation());
  const k0 = await snap(page, "drum");
  await page.keyboard.press("ArrowLeft"); await idle(page);
  await page.keyboard.press("ArrowUp"); await idle(page);
  const r1 = await page.evaluate(() => window.viewers.drum.getRotation());
  const dKey = await diff(page, k0, await snap(page, "drum"));
  check("arrow keys rotate the focused viewer", r1.yaw < r0.yaw && r1.pitch > r0.pitch && dKey > 0.005, `yaw ${r0.yaw.toFixed(2)}→${r1.yaw.toFixed(2)}, pitch ${r0.pitch.toFixed(2)}→${r1.pitch.toFixed(2)}, diff ${dKey.toFixed(3)}`);
  await page.keyboard.press("Home"); await idle(page);

  // 5. optional drag accelerator
  const box = await page.evaluate(() => { const r = window.viewers.pot.canvas.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const y0 = await page.evaluate(() => window.viewers.pot.getRotation().yaw);
  await page.mouse.move(box.x, box.y); await page.mouse.down(); await page.mouse.move(box.x + 80, box.y, { steps: 5 }); await page.mouse.up();
  const y1 = await page.evaluate(() => window.viewers.pot.getRotation().yaw);
  check("mouse drag rotates (optional accelerator)", Math.abs(y1 - y0) > 0.3, `${y0.toFixed(2)}→${y1.toFixed(2)}`);

  // 6. strike: squash + flash animation that ends by itself
  const sStart = await page.evaluate(() => { const ok = window.viewers.drum.strike(); return { ok, anim: window.viewers.drum.animating }; });
  await page.waitForTimeout(90);
  const mid = await snap(page, "drum");
  await idle(page);
  const after = await snap(page, "drum");
  const dStrike = await diff(page, mid, after);
  check("strike animates then stops (no rAF left)", sStart.ok && sStart.anim && dStrike > 0.003 && (await page.evaluate(() => window.__pending().raf)) === 0, `mid-vs-rest diff ${dStrike.toFixed(3)}`);

  // 7. simulated context loss → 2D fallback → restore
  const lostInfo = await page.evaluate(async () => {
    const v = window.viewers.drum; const ct = v.contextType;
    const ext = v.canvas.getContext(ct).getExtension("WEBGL_lose_context");
    window.__lose = ext; ext.loseContext();
    for (let i = 0; i < 100 && !v.isFallback; i++) await new Promise(r => requestAnimationFrame(r));
    return { ct, fb: v.isFallback, glHidden: v.element.querySelector(".v3d-gl").hidden, flatHidden: v.element.querySelector(".v3d-2d").hidden, renderer: v.element.dataset.renderer };
  });
  await idle(page);
  const lostStats = await stats(page, await snap(page, "drum"));
  check("context loss swaps to 2D fallback", lostInfo.fb && lostInfo.glHidden && !lostInfo.flatHidden && lostInfo.renderer === "2d", JSON.stringify(lostInfo));
  check("fallback silhouette is drawn after loss", lostStats.opaqueFrac > 0.08, `opaque ${(lostStats.opaqueFrac * 100).toFixed(1)}%`);
  const lostBtn = await snap(page, "drum");
  await page.click('#drum [data-v3d="left"]'); await idle(page);
  check("controls still work while in fallback", (await diff(page, lostBtn, await snap(page, "drum"))) > 0.005);
  const restored = await page.evaluate(async () => {
    const v = window.viewers.drum; window.__lose.restoreContext();
    for (let i = 0; i < 200 && v.isFallback; i++) await new Promise(r => requestAnimationFrame(r));
    return { fb: v.isFallback, ct: v.contextType, glHidden: v.element.querySelector(".v3d-gl").hidden };
  });
  await idle(page);
  const restStats = await stats(page, await snap(page, "drum"));
  check("context restore rebuilds WebGL", !restored.fb && !restored.glHidden && /webgl/.test(restored.ct) && restStats.opaqueFrac > 0.08, JSON.stringify(restored) + ` opaque ${(restStats.opaqueFrac * 100).toFixed(1)}%`);

  // 8. screenshots and layout at 1440 and 390
  await page.click('#drum [data-v3d="reset"]'); await idle(page);
  await page.screenshot({ path: join(SHOTS, "view3d-1440.png"), fullPage: true });
  check("no overlapping hit targets at 1440", (await page.evaluate(() => window.T.overlaps())).length === 0);
  const phone = await open(browser, "", { width: 390, height: 844 });
  await phone.screenshot({ path: join(SHOTS, "view3d-390.png"), fullPage: true });
  const ov390 = await phone.evaluate(() => window.T.overlaps());
  check("no overlapping hit targets at 390", ov390.length === 0, ov390.join(" "));
  const s390 = await stats(phone, await snap(phone, "drum"));
  check("390: drum renders", s390.opaqueFrac > 0.08, `opaque ${(s390.opaqueFrac * 100).toFixed(1)}%, ${s390.w}x${s390.h}`);
  check("390: no horizontal overflow", await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  check("normal: every control ≥48×48", (await page.evaluate(() => window.T.small(48))) === 0 && (await phone.evaluate(() => window.T.small(48))) === 0);

  // 9. comfort mode ≥ 56px controls (html.comfort) + mutation negative
  await phone.evaluate(() => document.documentElement.classList.add("comfort"));
  await phone.waitForTimeout(50);
  check("comfort: every control ≥56×56", (await phone.evaluate(() => window.T.small(56))) === 0);
  const ovc = await phone.evaluate(() => window.T.overlaps());
  check("comfort: no overlapping hit targets", ovc.length === 0, ovc.join(" "));
  await phone.screenshot({ path: join(SHOTS, "view3d-390-comfort.png"), fullPage: true });
  const neg = await phone.evaluate(() => { const b = document.querySelector(".v3d-controls button"); b.style.cssText = "min-height:0!important;min-width:0!important;height:40px!important;width:40px!important;padding:0!important"; const n = window.T.small(56); b.style.cssText = ""; return n; });
  check("comfort negative: a 40px control is detected", neg === 1, `offenders ${neg}`);
  const instant = await phone.evaluate(() => { const v = window.viewers.pot; v.element.querySelector('[data-v3d="right"]').click(); return v.snapshot(); });
  await idle(phone);
  const dInstant = await diff(phone, instant, await snap(phone, "pot"));
  const eased = await page.evaluate(() => { const v = window.viewers.pot; v.element.querySelector('[data-v3d="right"]').click(); return v.snapshot(); });
  await idle(page);
  const dEased = await diff(page, eased, await snap(page, "pot"));
  check("comfort: button rotation is instant (no eased camera motion)", dInstant < 0.002 && dEased > 0.005, `comfort frame-vs-final ${dInstant.toFixed(4)}, normal ${dEased.toFixed(4)}`);
  const optComfort = await phone.evaluate(() => { const el = document.createElement("div"); document.body.append(el); const v = window.H.createObjectViewer(el, { label: "x", comfort: true }); v.setMesh(window.H.potGeometry({ shape: "cup" })); const r = v.element.classList.contains("v3d-comfort"); v.dispose(); el.remove(); return r; });
  check("comfort option sets v3d-comfort class", optComfort);

  // 10. reduced motion: strike is skipped
  const rm = await open(browser, "?rm&only=drum", { width: 390, height: 844 });
  const rmStrike = await rm.evaluate(() => ({ r: window.viewers.drum.strike(), raf: window.__pending().raf, anim: window.viewers.drum.animating }));
  check("reducedMotion: strike() is a no-op", rmStrike.r === false && rmStrike.raf === 0 && !rmStrike.anim, JSON.stringify(rmStrike));
  // 10b. comfort mode also skips the strike squash/flash (comfort = calm motion, same as reduced motion)
  const cmf = await open(browser, "?comfort&only=drum", { width: 390, height: 844 });
  const cmfStrike = await cmf.evaluate(() => ({ r: window.viewers.drum.strike(), raf: window.__pending().raf, anim: window.viewers.drum.animating }));
  check("comfort option: strike() is a no-op", cmfStrike.r === false && cmfStrike.raf === 0 && !cmfStrike.anim, JSON.stringify(cmfStrike));
  const htmlCmf = await page.evaluate(() => { document.documentElement.classList.add("comfort"); const r = window.viewers.drum.strike(); const a = window.viewers.drum.animating; document.documentElement.classList.remove("comfort"); return { r, a }; });
  check("html.comfort: strike() is a no-op", htmlCmf.r === false && !htmlCmf.a, JSON.stringify(htmlCmf));

  // 10c. comfort as lifecycle object { on: false } vs { on: true }
  const cObjOff = await open(browser, "?comfortObj=0&only=drum", { width: 390, height: 844 });
  const offState = await cObjOff.evaluate(() => {
    const v = window.viewers.drum;
    const btn = v.element.querySelector(".v3d-controls button");
    return {
      hasClass: v.element.classList.contains("v3d-comfort"),
      small48: window.T.small(48),
      fontSize: getComputedStyle(btn).fontSize,
    };
  });
  check("comfort {on:false}: does not set v3d-comfort or 28px font, ≥48×48", !offState.hasClass && offState.small48 === 0 && offState.fontSize !== "28px", JSON.stringify(offState));
  const offStrike = await cObjOff.evaluate(() => ({ ok: window.viewers.drum.strike(), anim: window.viewers.drum.animating }));
  await idle(cObjOff);
  check("comfort {on:false}: strike() still animates", offStrike.ok === true && offStrike.anim === true && (await cObjOff.evaluate(() => window.__pending().raf)) === 0, JSON.stringify(offStrike));
  const offEased = await cObjOff.evaluate(() => { const v = window.viewers.drum; v.element.querySelector('[data-v3d="right"]').click(); return v.snapshot(); });
  await idle(cObjOff);
  const dOffEased = await diff(cObjOff, offEased, await snap(cObjOff, "drum"));
  check("comfort {on:false}: button rotation stays eased", dOffEased > 0.005, `diff ${dOffEased.toFixed(4)}`);
  const liveOn = await cObjOff.evaluate(() => {
    window.__comfortObj.on = true;
    const v = window.viewers.drum;
    const r = v.strike();
    return { r, anim: v.animating, hasClass: v.element.classList.contains("v3d-comfort"), small56: window.T.small(56) };
  });
  check("comfort {on:false}→{on:true} live: enables v3d-comfort, ≥56×56, skips strike", liveOn.r === false && !liveOn.anim && liveOn.hasClass && liveOn.small56 === 0, JSON.stringify(liveOn));
  await cObjOff.close();

  const cObjOn = await open(browser, "?comfortObj=1&only=drum", { width: 390, height: 844 });
  const onState = await cObjOn.evaluate(() => {
    const v = window.viewers.drum;
    const r = v.strike();
    return {
      hasClass: v.element.classList.contains("v3d-comfort"),
      small56: window.T.small(56),
      r,
      anim: v.animating,
      raf: window.__pending().raf,
    };
  });
  check("comfort {on:true}: sets v3d-comfort, ≥56×56, strike() is a no-op", onState.hasClass && onState.small56 === 0 && onState.r === false && !onState.anim && onState.raf === 0, JSON.stringify(onState));
  const onInstant = await cObjOn.evaluate(() => { const v = window.viewers.drum; v.element.querySelector('[data-v3d="right"]').click(); return v.snapshot(); });
  await idle(cObjOn);
  const dOnInstant = await diff(cObjOn, onInstant, await snap(cObjOn, "drum"));
  check("comfort {on:true}: button rotation is instant", dOnInstant < 0.002, `diff ${dOnInstant.toFixed(4)}`);
  await cObjOn.close();

  // 11. dispose leaves nothing behind
  const disp = await page.evaluate(async () => {
    const before = window.__pending().listeners;
    // a fresh viewer through a full lifecycle must return listener count to the baseline
    const el = document.createElement("div"); document.body.append(el);
    const v = window.H.createObjectViewer(el, { label: "lifecycle" }).setMesh(window.H.raftGeometry(4));
    v.rotateBy(0.3, 0.1); v.strike(); el.querySelector('[data-v3d="up"]').click();
    await new Promise(r => requestAnimationFrame(r));
    v.dispose(); el.remove();
    for (const w of Object.values(window.viewers)) w.dispose();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const p = window.__pending();
    return { canvases: document.querySelectorAll("canvas").length, roots: document.querySelectorAll(".v3d").length, style: !!document.querySelector("style[data-v3d]"), raf: p.raf, timers: p.timers, listenerDelta: p.listeners - before };
  });
  check("dispose removes canvases, roots and stylesheet", disp.canvases === 0 && disp.roots === 0 && !disp.style, JSON.stringify(disp));
  check("dispose leaves no rAF, timers or window/document listeners", disp.raf === 0 && disp.timers === 0 && disp.listenerDelta <= 0, JSON.stringify(disp));
  const reuse = await page.evaluate(() => { const v = window.viewers.drum; v.dispose(); try { v.setMesh(window.H.drumGeometry()); v.rotateBy(0.1, 0); return "ok"; } catch (e) { return e.message; } });
  check("calls after dispose are harmless", reuse === "ok", reuse);

  // 12. forced fallback: getContext stub returns null
  const nogl = await open(browser, "?nogl", { width: 390, height: 844 });
  const nf = await nogl.evaluate(() => Object.fromEntries(Object.entries(window.viewers).map(([k, v]) => [k, v.isFallback])));
  check("getContext → null: every viewer in fallback", Object.values(nf).every(Boolean), JSON.stringify(nf));
  const nfStats = await stats(nogl, await snap(nogl, "pot"));
  check("getContext → null: silhouette drawn", nfStats.opaqueFrac > 0.08, `opaque ${(nfStats.opaqueFrac * 100).toFixed(1)}%`);
  const nfBefore = await snap(nogl, "pot");
  await nogl.click('#pot [data-v3d="up"]'); await idle(nogl);
  check("getContext → null: controls present and working", (await nogl.locator("#pot .v3d-controls button").count()) === 5 && (await diff(nogl, nfBefore, await snap(nogl, "pot"))) > 0.005);
  await nogl.screenshot({ path: join(SHOTS, "view3d-390-fallback.png"), fullPage: true });

  // 13. forced fallback: chromium launched with --disable-webgl (chromium-only flag)
  if (ENGINE !== "chromium") console.log(`NOT_RUN --disable-webgl fallback checks: chromium-only launch flag (engine ${ENGINE}); getContext→null fallback above still ran`);
  else {
  const noWebgl = await launch(["--disable-webgl"]);
  const dw = await open(noWebgl, "?only=drum", { width: 1440, height: 900 });
  const dwInfo = await dw.evaluate(() => ({ fb: window.viewers.drum.isFallback, role: window.viewers.drum.canvas.getAttribute("role"), label: window.viewers.drum.canvas.getAttribute("aria-label") }));
  const dwStats = await stats(dw, await snap(dw, "drum"));
  check("--disable-webgl: fallback with role=img + label", dwInfo.fb && dwInfo.role === "img" && !!dwInfo.label, JSON.stringify(dwInfo));
  check("--disable-webgl: silhouette drawn", dwStats.opaqueFrac > 0.08, `opaque ${(dwStats.opaqueFrac * 100).toFixed(1)}%`);
  const dwB = await snap(dw, "drum");
  await dw.focus("#drum canvas:not([hidden])"); await dw.keyboard.press("ArrowRight"); await idle(dw);
  check("--disable-webgl: keyboard rotate works", (await diff(dw, dwB, await snap(dw, "drum"))) > 0.005);
  await dw.screenshot({ path: join(SHOTS, "view3d-1440-disable-webgl.png"), fullPage: true });
  }
} catch (err) {
  check("e2e run completed without exceptions", false, err.stack || String(err));
} finally {
  for (const b of browsers) await b.close();
  await server.close();
}

check("zero console errors", consoleErrors.length === 0, consoleErrors.slice(0, 5).join(" | "));
const failed = results.filter(r => !r.ok);
console.log(`\nview3d e2e: ${results.length - failed.length}/${results.length} passed; renderer: ${renderer}; screenshots: ${SHOTS}`);
process.exit(failed.length ? 1 : 0);
