// Test harness page logic: a stand-in for boot.mjs + the shared UI, strictly following the R11 contract.
import * as stage from "/runtime/stages/council-700.mjs";
import { createStore } from "./test-store.mjs";

const params = new URLSearchParams(location.search);
const html = document.documentElement;
if (params.get("comfort") === "1") html.classList.add("comfort");

const announced = [];
const audioLog = [];
const audio = { enabled: params.get("audio") === "1", play(spec) { if (audio.enabled) audioLog.push(spec); } };
const live = document.getElementById("live");

const store = createStore(stage);
let view = null;
let unsub = null;

// Matches the runtime comfort service (runtime/core/comfort.mjs, passed through
// runtime/core/lifecycle.mjs as ctx.comfort): an object whose `on` reads the
// live html.comfort class, not a bare boolean snapshot taken at mount time.
const comfort = {
  get on() { return html.classList.contains("comfort"); },
};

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
  const mod = await import("/runtime/stages/council-700.view.mjs");
  view = mod.mount(document.querySelector('section[data-stage="council-700"]'), ctx());
  unsub = store.subscribe((s, p) => view.update(s, p));
  return view;
}
function disposeView() {
  if (unsub) unsub();
  if (view) view.dispose();
  unsub = null; view = null;
}

document.getElementById("comfort-toggle").addEventListener("click", () => html.classList.toggle("comfort"));
document.getElementById("source-stub").addEventListener("click", () => store.dispatch({ type: "SOURCE_VIEW", id: "E56-KD22" }));

window.__h = { store, mountView, disposeView, announced, audioLog, audio, comfort, isMounted: () => !!view };
try { await mountView(); window.__ready = true; } catch (e) { window.__mountError = String(e && e.stack || e); window.__ready = true; }
