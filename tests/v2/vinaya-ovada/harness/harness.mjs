// Test harness page logic: a stand-in for boot.mjs + the shared UI, strictly following the R11 contract.
import * as stage from "/runtime/stages/vinaya-ovada.mjs";
import { createStore } from "./test-store.mjs";

const params = new URLSearchParams(location.search);
const html = document.documentElement;
if (params.get("comfort") === "1") html.classList.add("comfort");

const announced = [];
const audioLog = [];
const audio = { enabled: params.get("audio") === "1", play(spec) { if (audio.enabled) audioLog.push(spec); } };
const live = document.getElementById("live");

// Matches the runtime comfort service (runtime/core/comfort.mjs, passed through
// runtime/core/lifecycle.mjs as ctx.comfort): an object whose `on` reads the
// live html.comfort class, not a bare boolean snapshot taken at mount time.
const comfort = {
  get on() { return html.classList.contains("comfort"); },
};

const store = createStore(stage);
let view = null;
let unsub = null;

function ctx() {
  return {
    dispatch: (ev) => store.dispatch(ev),
    getState: () => store.getState(),
    audio,
    comfort,
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    announce(text) { announced.push(text); live.textContent = text; },
    t0: 0,
  };
}

async function mountView() {
  const mod = await import("/runtime/stages/vinaya-ovada.view.mjs");
  view = mod.mount(document.querySelector('section[data-stage="vinaya-ovada"]'), ctx());
  unsub = store.subscribe((s, p) => view.update(s, p));
  return view;
}
function disposeView() {
  if (unsub) unsub();
  if (view) view.dispose();
  unsub = null; view = null;
}

document.getElementById("comfort-toggle").addEventListener("click", () => html.classList.toggle("comfort"));
document.getElementById("source-stub").addEventListener("click", () => store.dispatch({ type: "SOURCE_VIEW", id: "E51-DHARM" }));

window.__h = { store, mountView, disposeView, announced, audioLog, audio, isMounted: () => !!view };
try { await mountView(); window.__ready = true; } catch (e) { window.__mountError = String(e && e.stack || e); window.__ready = true; }
