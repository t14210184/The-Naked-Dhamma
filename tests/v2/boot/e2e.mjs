// Browser tests for runtime/boot.mjs itself: service wiring, the host data mirror, closing
// ownership, dispose and the failure path. The scene pages only exercise boot through real stages,
// so here TEST-ONLY stages are served by Playwright route interception (nothing is added to
// runtime/stages/): zz-plain (no sound), zz-stage-audio (usesAudio on the stage module only),
// zz-view-audio (usesAudio on the view module only), zz-closing (view renders [data-role="closing"]),
// zz-dclosing (view renders [data-closing]) and zz-throw (view mount throws).
// The fake view hands its mount ctx to window.__ctx so the services boot passes can be inspected.
// Chromium 390x844, fresh page per check. Run: node tests/v2/boot/e2e.mjs
import { startServer, playwright, recorder, ok, eq } from "../e2e-lib.mjs";
import { pick } from "../engine.mjs";

const STAGE = (audio) => `export const GAME_EVENTS = ["TAP"];
export const initialGame = () => Object.freeze({ n: 0 });
export const reduceGame = (g, e) => (e.type === "TAP" ? Object.freeze({ n: g.n + 1 }) : g);
${audio ? "export const usesAudio = true;" : ""}`;
const VIEW = (kind) => `${kind === "audio" ? "export const usesAudio = true;\n" : ""}export function mount(el, ctx) {
  window.__ctx = ctx;
  ${kind === "throw" ? 'throw new Error("zz mount refused");' : ""}
  const box = document.createElement("div");
  box.setAttribute("data-zz-view", "");
  ${kind === "closing" ? 'const c = document.createElement("section"); c.setAttribute("data-role", "closing"); box.append(c);' : ""}
  ${kind === "dclosing" ? 'const c = document.createElement("section"); c.setAttribute("data-closing", ""); box.append(c);' : ""}
  el.append(box);
  return { dispose() { window.__viewDisposed = (window.__viewDisposed || 0) + 1; } };
}`;
const MODS = {
  "zz-plain.mjs": STAGE(false), "zz-plain.view.mjs": VIEW("plain"),
  "zz-stage-audio.mjs": STAGE(true), "zz-stage-audio.view.mjs": VIEW("plain"),
  "zz-closing.mjs": STAGE(false), "zz-closing.view.mjs": VIEW("closing"),
  "zz-throw.mjs": STAGE(false), "zz-throw.view.mjs": VIEW("throw"),
  "zz-dclosing.mjs": STAGE(false), "zz-dclosing.view.mjs": VIEW("dclosing"),
  "zz-view-audio.mjs": STAGE(false), "zz-view-audio.view.mjs": VIEW("audio"),
};
const PAGE = "<!doctype html><html lang=\"zh-Hant\"><head><meta charset=\"utf-8\"><title>boot harness</title></head><body></body></html>";

const srv = await startServer();
const browser = await pick(playwright()).launch();
const R = recorder();

/** Open the blank harness, import boot.mjs (its auto-boot finds no stage), build the fixture DOM, boot. */
async function bootWith(id, { scene = "valid" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.route("**/__boot.html", (r) => r.fulfill({ status: 200, contentType: "text/html;charset=utf-8", body: PAGE }));
  await page.route("**/runtime/stages/zz-*", (r) => {
    const name = new URL(r.request().url()).pathname.split("/").pop();
    if (!MODS[name]) return r.fulfill({ status: 404, body: "" });
    return r.fulfill({ status: 200, contentType: "text/javascript", body: MODS[name] });
  });
  await page.goto(`${srv.base}/__boot.html`);
  await page.evaluate(async ({ id, scene }) => {
    const m = await import("/runtime/boot.mjs");
    const sceneTag = scene === "none" ? "" : `<script type="application/json" id="nd-scene">${scene === "bad" ? "{not json" : JSON.stringify({ invite: "zz" })}</script>`;
    document.body.innerHTML = `<div id="zz-shell" data-shell></div><div id="zz-cap" data-caption-host></div>
      <main id="zz-main"><section data-stage="${id}"><p id="zz-static">靜態</p><p id="zz-static2">第二段</p></section></main>
      <section id="after"><h2>看完之後</h2></section>${sceneTag}`;
    window.__staticHtml = document.querySelector("[data-stage]").innerHTML;
    window.__r = await m.boot(document, window);
  }, { id, scene });
  return { ctx, page };
}
const host = (page, fn) => page.evaluate(fn);

async function check(name, id, opts, fn) {
  await R.T(name, async () => {
    const { ctx, page } = await bootWith(id, opts);
    try { await fn(page); } finally { await ctx.close(); }
  });
}

R.setLabel("boot");

await check("toolbar goes into [data-shell] and the caption line into [data-caption-host]", "zz-plain", {}, async (page) => {
  const r = await host(page, () => ({
    bar: !!document.querySelector("#zz-shell > .nd-toolbar"), barMain: !!document.querySelector("#zz-main .nd-toolbar"),
    cap: !!document.querySelector("#zz-cap > #nd-caption"), capMain: !!document.querySelector("#zz-main #nd-caption"),
    retBar: window.__r && window.__r.shell && window.__r.shell.bar === document.querySelector(".nd-toolbar"),
    retStore: !!(window.__r && window.__r.store && typeof window.__r.store.dispatch === "function" && window.__r.store.getState().game.n === 0),
  }));
  ok(r.bar && !r.barMain, "toolbar not in [data-shell]");
  ok(r.cap && !r.capMain, "caption not in [data-caption-host]");
  ok(r.retBar, "boot() must return the shell whose bar is on the page");
  ok(r.retStore, "boot() must return the store");
});

await check("a stage module that exports usesAudio gets the sound toggle", "zz-stage-audio", {}, async (page) => {
  ok(await host(page, () => !!document.querySelector("#nd-sound")), "stage-level usesAudio ignored");
});
await check("a view module that exports usesAudio gets the sound toggle", "zz-view-audio", {}, async (page) => {
  ok(await host(page, () => !!document.querySelector("#nd-sound")), "view-level usesAudio ignored");
});
await check("silent scene has no sound toggle", "zz-plain", {}, async (page) => {
  ok(await host(page, () => !document.querySelector("#nd-sound")), "silent scene shows a sound toggle");
});

await check("scene data: parsed #nd-scene reaches the view", "zz-plain", {}, async (page) => {
  eq(await host(page, () => window.__ctx.scene && window.__ctx.scene.invite), "zz", "scene");
});
await check("scene data: no #nd-scene gives the view null", "zz-plain", { scene: "none" }, async (page) => {
  eq(await host(page, () => window.__ctx.scene), null, "scene without #nd-scene");
});
await check("scene data: unparsable #nd-scene gives the view null", "zz-plain", { scene: "bad" }, async (page) => {
  eq(await host(page, () => window.__ctx.scene), null, "scene with bad JSON");
});

await check("view openSources opens the shared source drawer", "zz-plain", {}, async (page) => {
  await host(page, () => window.__ctx.openSources());
  ok(await host(page, () => !!document.querySelector("dialog[open]")), "openSources did not open the drawer");
  eq(await host(page, () => document.querySelector("[data-open-sources]").getAttribute("aria-expanded")), "true", "aria-expanded");
});

await check("host mirrors history count, game, reading and sources exactly", "zz-plain", {}, async (page) => {
  eq(await host(page, () => document.querySelector("[data-stage]").dataset.history), "0", "initial history");
  const d = await host(page, () => {
    const s = window.__r.store;
    s.dispatch({ type: "TAP" }); s.dispatch({ type: "READ_OPEN", id: "a" }); s.dispatch({ type: "READ_OPEN", id: "b" });
    s.dispatch({ type: "SOURCE_VIEW", id: "x" }); s.dispatch({ type: "SOURCE_VIEW", id: "y" });
    return { ...document.querySelector("[data-stage]").dataset };
  });
  eq(d.history, "1", "history"); eq(d.game, JSON.stringify({ n: 1 }), "game");
  eq(d.reading, "a,b", "reading"); eq(d.sources, "x,y", "sources");
});

await check("mount commits the fallback, marks the host enhanced and ready", "zz-plain", {}, async (page) => {
  const r = await host(page, () => {
    const h = document.querySelector("[data-stage]");
    const fb = h.querySelector("[data-fallback]");
    return { mounted: h.getAttribute("data-mounted"), fbHidden: !!fb && fb.hidden, enhanced: h.hasAttribute("data-enhanced"), ready: h.dataset.ready, err: h.hasAttribute("data-boot-error") };
  });
  eq(r.mounted, "1", "data-mounted"); ok(r.fbHidden, "static fallback still visible after mount");
  ok(r.enhanced, "data-enhanced missing"); eq(r.ready, "1", "data-ready"); ok(!r.err, "data-boot-error on success");
});

await check("closing ownership: a view without a closing leaves #after visible", "zz-plain", {}, async (page) => {
  const r = await host(page, () => { const a = document.getElementById("after"); return { hidden: a.hidden, owned: a.hasAttribute("data-owned-by-view") }; });
  ok(!r.hidden && !r.owned, "#after hidden although the view renders no closing");
});
await check("closing ownership: [data-role=closing] hides #after, dispose restores it", "zz-closing", {}, async (page) => {
  const r = await host(page, () => { const a = document.getElementById("after"); return { hidden: a.hidden, owned: a.hasAttribute("data-owned-by-view") }; });
  ok(r.hidden && r.owned, "[data-role=closing] did not take ownership of #after");
  const r2 = await host(page, () => { window.__r.dispose(); const a = document.getElementById("after"); return { hidden: a.hidden, owned: a.hasAttribute("data-owned-by-view") }; });
  ok(!r2.hidden && !r2.owned, "dispose did not restore #after");
});

await check("closing ownership: [data-closing] also hides #after", "zz-dclosing", {}, async (page) => {
  const r = await host(page, () => { const a = document.getElementById("after"); return { hidden: a.hidden, owned: a.hasAttribute("data-owned-by-view") }; });
  ok(r.hidden && r.owned, "[data-closing] did not take ownership of #after");
});

await check("dispose: view disposed, toolbar/caption/drawer gone, audio off, store detached, static page back", "zz-plain", {}, async (page) => {
  // silent scene has no toggle: enable audio through the service the view was given
  const on = await host(page, () => window.__ctx.audio.setEnabled(true));
  const r = await host(page, () => {
    window.__r.dispose();
    const h = document.querySelector("[data-stage]");
    const before = h.dataset.history;
    window.__r.store.dispatch({ type: "TAP" });
    return {
      viewDisposed: window.__viewDisposed || 0, bar: !!document.querySelector(".nd-toolbar"),
      cap: !!document.querySelector("#nd-caption"), dlg: !!document.querySelector("dialog"),
      audio: window.__ctx.audio.enabled, histBefore: before, histAfter: h.dataset.history,
      html: h.innerHTML, staticHtml: window.__staticHtml, mounted: h.hasAttribute("data-mounted"),
    };
  });
  eq(r.viewDisposed, 1, "view dispose calls");
  ok(!r.bar, "toolbar left after dispose"); ok(!r.cap, "caption line left after dispose"); ok(!r.dlg, "drawer left after dispose");
  if (on) eq(r.audio, false, "audio still enabled after dispose");
  eq(r.histAfter, r.histBefore, "host still mirrors the store after dispose");
  eq(r.html, r.staticHtml, "static host content not restored exactly"); ok(!r.mounted, "data-mounted left after dispose");
  ok(on, "audio could not be enabled in this browser (check is vacuous)");
});

await check("failure: mount throws -> null, static page exact, error message recorded, nothing left", "zz-throw", {}, async (page) => {
  const r = await host(page, () => {
    const h = document.querySelector("[data-stage]");
    return {
      ret: window.__r, html: h.innerHTML, staticHtml: window.__staticHtml, err: h.getAttribute("data-boot-error"),
      bar: !!document.querySelector(".nd-toolbar"), cap: !!document.querySelector("#nd-caption"), dlg: !!document.querySelector("dialog"),
      mounted: h.hasAttribute("data-mounted"), ready: h.dataset.ready, enhanced: h.hasAttribute("data-enhanced"),
    };
  });
  eq(r.ret, null, "boot() result on failure");
  eq(r.html, r.staticHtml, "static host content changed by a failed boot");
  eq(r.err, "zz mount refused", "data-boot-error");
  ok(!r.bar && !r.cap && !r.dlg, "toolbar/caption/drawer left by a failed boot");
  ok(!r.mounted && r.ready === undefined && !r.enhanced, "host marked mounted/ready/enhanced after a failed boot");
});

const bad = R.summary();
await browser.close();
await srv.close();
process.exit(bad ? 1 : 0);
