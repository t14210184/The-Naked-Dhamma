// Comfort mode (28px text, 56px controls, no motion), light/dark theme, reduced motion.
// Preferences live in localStorage only for comfort and theme, always inside try/catch:
// play works when storage throws. Game state is never stored.

export const KEYS = Object.freeze({ comfort: "nd-comfort", theme: "nd-theme" });

function safeStorage(win) {
  return {
    get(k) { try { return win.localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { win.localStorage.setItem(k, v); } catch { /* storage unavailable: ignore */ } },
  };
}

export function createComfort({ doc = document, win = window, storage = null } = {}) {
  const store = storage || safeStorage(win);
  const root = doc.documentElement;
  const subs = new Set();
  const mq = typeof win.matchMedia === "function" ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const dark = typeof win.matchMedia === "function" ? win.matchMedia("(prefers-color-scheme: dark)") : null;
  const notify = () => { for (const f of [...subs]) { try { f(api); } catch { /* ignore */ } } };

  function apply() {
    const th = store.get(KEYS.theme);
    if (th === "light" || th === "dark") root.setAttribute("data-theme", th);
    if (store.get(KEYS.comfort) === "1") root.classList.add("comfort");
  }

  const api = {
    get on() { return root.classList.contains("comfort"); },
    get theme() {
      const t = root.getAttribute("data-theme");
      if (t === "light" || t === "dark") return t;
      return dark && dark.matches ? "dark" : "light";
    },
    /** Live value: comfort mode also means no non-essential motion. */
    get reducedMotion() { return api.on || !!(mq && mq.matches); },
    setComfort(v) {
      root.classList.toggle("comfort", !!v);
      store.set(KEYS.comfort, v ? "1" : "0");
      notify();
    },
    setTheme(t) {
      if (t !== "light" && t !== "dark") return;
      root.setAttribute("data-theme", t);
      store.set(KEYS.theme, t);
      notify();
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    load: apply,
  };
  apply();
  return api;
}
