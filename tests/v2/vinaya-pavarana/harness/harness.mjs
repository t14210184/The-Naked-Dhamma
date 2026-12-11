// Test harness page logic: a stand-in for boot.mjs + the shared UI, strictly following the R11 contract.
import * as stage from "/runtime/stages/vinaya-pavarana.mjs";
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

// Contract shape (runtime/core/comfort.mjs): comfort is an object with a live
// `on` getter, never a boolean snapshot taken at mount time.
const comfort = { get on() { return html.classList.contains("comfort"); } };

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
  const mod = await import("/runtime/stages/vinaya-pavarana.view.mjs");
  view = mod.mount(document.querySelector('section[data-stage="vinaya-pavarana"]'), ctx());
  unsub = store.subscribe((s, p) => view.update(s, p));
  return view;
}
function disposeView() {
  if (unsub) unsub();
  if (view) view.dispose();
  unsub = null; view = null;
}

document.getElementById("comfort-toggle").addEventListener("click", () => html.classList.toggle("comfort"));
document.getElementById("source-stub").addEventListener("click", () => store.dispatch({ type: "SOURCE_VIEW", id: "E50-PALI" }));

window.__h = { store, mountView, disposeView, announced, audioLog, audio, comfort, isMounted: () => !!view };
try { await mountView(); window.__ready = true; } catch (e) { window.__mountError = String(e && e.stack || e); window.__ready = true; }
