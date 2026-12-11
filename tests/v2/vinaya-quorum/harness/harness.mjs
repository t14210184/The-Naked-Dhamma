// Test harness page logic: a stand-in for boot.mjs + the shared UI, strictly following the R11 contract.
import * as stage from "/runtime/stages/vinaya-quorum.mjs";
import { createStore } from "./test-store.mjs";

const params = new URLSearchParams(location.search);
const html = document.documentElement;
if (params.get("comfort") === "1") html.classList.add("comfort");

const announced = [];
const audioLog = [];
const audio = { enabled: params.get("audio") === "1", play(spec) { if (audio.enabled) audioLog.push(spec); } };
const live = document.getElementById("live");

// Comfort object matching runtime/core/lifecycle.mjs (services.comfort, default { on: false })
// and runtime/core/comfort.mjs (get on, get reducedMotion, subscribe, setComfort): a live
// object, never a boolean snapshot taken when ctx() happens to be built.
const comfortSubs = new Set();
const comfort = {
  get on() { return html.classList.contains("comfort"); },
  get reducedMotion() { return comfort.on || matchMedia("(prefers-reduced-motion: reduce)").matches; },
  subscribe(fn) { comfortSubs.add(fn); return () => comfortSubs.delete(fn); },
  setComfort(v) {
    html.classList.toggle("comfort", !!v);
    for (const f of [...comfortSubs]) { try { f(comfort); } catch { /* ignore */ } }
  },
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
    get reducedMotion() { return comfort.reducedMotion; },
    announce(text) { announced.push(text); live.textContent = text; },
    t0: 0,
  };
}

async function mountView() {
  const mod = await import("/runtime/stages/vinaya-quorum.view.mjs");
  view = mod.mount(document.querySelector('section[data-stage="vinaya-quorum"]'), ctx());
  unsub = store.subscribe((s, p) => view.update(s, p));
  return view;
}
function disposeView() {
  if (unsub) unsub();
  if (view) view.dispose();
  unsub = null; view = null;
}

document.getElementById("comfort-toggle").addEventListener("click", () => comfort.setComfort(!comfort.on));
document.getElementById("source-stub").addEventListener("click", () => store.dispatch({ type: "SOURCE_VIEW", id: "E11-QUORUM-pali" }));

window.__h = { store, mountView, disposeView, announced, audioLog, audio, comfort, setComfort: (v) => comfort.setComfort(v), isMounted: () => !!view };
try { await mountView(); window.__ready = true; } catch (e) { window.__mountError = String(e && e.stack || e); window.__ready = true; }
