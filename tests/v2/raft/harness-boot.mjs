import * as stage from "../../../runtime/stages/raft.mjs";
import * as view from "../../../runtime/stages/raft.view.mjs";
import { createStore, replay } from "./harness-store.mjs";

const params = new URLSearchParams(location.search);
if (params.has("comfort")) document.documentElement.classList.add("comfort");
const host = document.getElementById("host");
const live = document.getElementById("live");
const store = createStore(stage);
const log = { announces: [], audio: [], dispatched: [] };
const ctx = {
  dispatch: e => { log.dispatched.push(e); store.dispatch(e); },
  getState: store.getState,
  audio: { enabled: params.has("sound"), play: spec => { if (ctx.audio.enabled) log.audio.push(spec); } },
  comfort: params.has("comfortObj") ? { on: params.get("comfortObj") !== "0" } : params.has("comfort"),
  reducedMotion: params.has("reduced"),
  announce: t => { live.textContent = t; log.announces.push(t); },
  t0: 0
};
window.__baselineAtLoad = window.__spy.baseline();
let mounted = null, unsub = null;
window.__raft = {
  store, log, stage, replay,
  mount() { mounted = view.mount(host, ctx); unsub = store.subscribe((s, p) => mounted.update(s, p)); },
  dispose() { if (unsub) unsub(); unsub = null; if (mounted) mounted.dispose(); mounted = null; },
  get ctx() { return ctx; }
};
window.__raft.mount();
window.__ready = true;
