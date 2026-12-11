// Mount / dispose and scene loading. A scope owns every listener, timer and frame callback a
// view (or core service) registers, so dispose() leaves nothing behind.
import { createStore } from "./store.mjs";

export function createScope() {
  const undo = [];
  let disposed = false;
  const counts = { listeners: 0, timers: 0, frames: 0 };
  const scope = {
    get disposed() { return disposed; },
    on(target, type, fn, opts) {
      if (disposed) return () => {};
      target.addEventListener(type, fn, opts);
      counts.listeners++;
      let live = true;
      const off = () => {
        if (!live) return;
        live = false; counts.listeners--;
        target.removeEventListener(type, fn, opts);
      };
      undo.push(off);
      return off;
    },
    timeout(fn, ms) {
      if (disposed) return 0;
      counts.timers++;
      let id = 0;
      id = setTimeout(() => { counts.timers--; fn(); }, ms);
      undo.push(() => { if (id) { clearTimeout(id); } });
      return id;
    },
    interval(fn, ms) {
      if (disposed) return 0;
      counts.timers++;
      const id = setInterval(fn, ms);
      undo.push(() => { clearInterval(id); });
      return id;
    },
    frame(fn) {
      if (disposed || typeof requestAnimationFrame !== "function") return 0;
      counts.frames++;
      const id = requestAnimationFrame((t) => { counts.frames--; fn(t); });
      undo.push(() => cancelAnimationFrame(id));
      return id;
    },
    add(fn) { if (disposed) { fn(); return; } undo.push(fn); },
    counts: () => ({ ...counts }),
    dispose() {
      if (disposed) return;
      disposed = true;
      while (undo.length) { try { undo.pop()(); } catch { /* keep disposing */ } }
      counts.listeners = counts.timers = counts.frames = 0;
    },
  };
  return scope;
}

/** Dynamic-import a stage (pure) and its view (DOM). base is the URL directory of runtime/stages/. */
export async function loadScene(id, { importer = (u) => import(u), base } = {}) {
  if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error(`bad scene id: ${id}`);
  const dir = base || new URL("../stages/", import.meta.url).href;
  const [stage, view] = await Promise.all([importer(`${dir}${id}.mjs`), importer(`${dir}${id}.view.mjs`)]);
  if (typeof stage.initialGame !== "function" || typeof stage.reduceGame !== "function" || !Array.isArray(stage.GAME_EVENTS)) {
    throw new Error(`stage ${id} does not follow the stage contract`);
  }
  if (typeof view.mount !== "function") throw new Error(`view ${id} has no mount()`);
  return { stage, view };
}

/**
 * Mount a loaded scene into el. services = { audio, comfort, announce, scene?, store? }.
 * Returns { store, dispose }. If mount throws, everything created so far is disposed first.
 */
export function mountScene({ el, stage, view, services = {}, now = () => (typeof performance !== "undefined" ? performance.now() : 0) }) {
  const store = services.store || createStore(stage);
  const scope = createScope();
  let instance = null;
  let unsub = null;
  let done = false;
  const dispose = () => {
    if (done) return;
    done = true;
    if (unsub) unsub();
    try { if (instance && typeof instance.dispose === "function") instance.dispose(); } catch { /* view cleanup must not block */ }
    scope.dispose();
  };
  const reducedNow = () => !!(services.comfort && services.comfort.reducedMotion);
  const ctx = {
    dispatch: (event) => store.dispatch(event),
    getState: () => store.getState(),
    audio: services.audio || { enabled: false, play() {} },
    comfort: services.comfort || { on: false },
    get reducedMotion() { return reducedNow(); },
    announce: services.announce || (() => {}),
    t0: now(),
    scope,
    scene: services.scene || null,
    openSources: services.openSources || (() => {}),
  };
  try {
    instance = view.mount(el, ctx) || {};
    unsub = store.subscribe((s, _e, p) => { if (typeof instance.update === "function") instance.update(s, p); });
    if (typeof instance.update === "function") instance.update(store.getState(), store.getState());
  } catch (e) {
    dispose();
    throw e;
  }
  return { store, ctx, dispose };
}
