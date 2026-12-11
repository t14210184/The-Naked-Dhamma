// One shared polite live region that is ALSO the visible caption line, so every sound/event
// has a text alternative for everyone. Consecutive identical text is not re-announced.

export function createAnnouncer(host, doc = document) {
  const p = doc.createElement("p");
  p.className = "nd-caption";
  p.id = "nd-caption";
  p.setAttribute("role", "status");
  p.setAttribute("aria-live", "polite");
  p.setAttribute("aria-atomic", "true");
  host.appendChild(p);
  let last = "";
  let disposed = false;
  return {
    el: p,
    announce(text) {
      if (disposed) return;
      const t = String(text || "").trim();
      if (!t || t === last) return;
      last = t;
      p.textContent = t;
    },
    /** Forget the last text so the same sentence may be said again (used after reset). */
    forget() { if (!disposed) last = ""; },
    dispose() { disposed = true; p.remove(); },
  };
}
