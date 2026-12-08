// Page boot. Reads <section data-stage="<id>">, imports ../runtime/stages/<id>.mjs and
// <id>.view.mjs, creates services + store, mounts. If the import or the mount throws, the
// static page (already complete without JS) is left exactly as it was.
import { createScope, loadScene, mountScene } from "./core/lifecycle.mjs";
import { createAudio } from "./core/audio.mjs";
import { createComfort } from "./core/comfort.mjs";
import { createAnnouncer } from "./ui/announce.mjs";
import { createSourceDrawer } from "./ui/sourceDrawer.mjs";
import { createShell } from "./ui/shell.mjs";
import { holdFallback } from "./ui/fallback.mjs";
import { createStore } from "./core/store.mjs";

function readScene(doc) {
  const n = doc.getElementById("nd-scene");
  if (!n) return null;
  try { return JSON.parse(n.textContent); } catch { return null; }
}

export async function boot(doc = document, win = window) {
  const host = doc.querySelector("[data-stage]");
  if (!host) return null;
  const id = host.getAttribute("data-stage");
  const hold = holdFallback(host, doc);
  const scope = createScope();
  try {
    const { stage, view } = await loadScene(id);
    const store = createStore(stage);
    const comfort = createComfort({ doc, win });
    const audio = createAudio({ win });
    const shellHost = doc.querySelector("[data-shell]") || host.parentElement;
    const capHost = doc.querySelector("[data-caption-host]") || host.parentElement;
    const announcer = createAnnouncer(capHost, doc);
    scope.add(() => announcer.dispose());
    const drawer = createSourceDrawer({ scope, dispatch: store.dispatch, doc });
    const shell = createShell({ scope, host: shellHost, comfort, audio, announce: announcer.announce, drawer, doc, hasAudio: view.usesAudio === true || stage.usesAudio === true });
    scope.add(() => audio.dispose());
    const mounted = mountScene({
      el: host, stage, view,
      services: { store, audio, comfort, announce: announcer.announce, scene: readScene(doc), openSources: drawer.open },
    });
    scope.add(mounted.dispose);
    const sync = (s) => {
      host.dataset.history = String(s.history.length);
      host.dataset.game = JSON.stringify(s.game);
      host.dataset.reading = s.reading.opened.join(",");
      host.dataset.sources = s.sources.viewed.join(",");
    };
    scope.add(store.subscribe(sync));
    sync(store.getState());
    hold.commit();
    // Closing ownership: a view that renders its own "看完之後" closing owns it; the static
    // #after copy is then hidden so the closing and its evidence cards never appear twice.
    // #story and #sources stay: they are the full no-JS story and the source list.
    const after = doc.getElementById("after");
    const ownsClosing = !!host.querySelector("[data-closing], [data-role=\"closing\"]");
    if (after && ownsClosing) { after.hidden = true; after.setAttribute("data-owned-by-view", ""); scope.add(() => { after.hidden = false; after.removeAttribute("data-owned-by-view"); }); }
    host.setAttribute("data-enhanced", "");
    host.dataset.ready = "1";
    return { store, shell, dispose: () => { scope.dispose(); hold.rollback(); } };
  } catch (e) {
    scope.dispose();
    hold.rollback();
    host.setAttribute("data-boot-error", String((e && e.message) || e));
    if (win.console && win.console.warn) win.console.warn("[boot] static page kept:", e);
    return null;
  }
}

if (typeof document !== "undefined" && typeof window !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { boot(); }, { once: true });
  else boot();
}
