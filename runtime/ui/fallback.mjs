// Static content is never removed until mount succeeds. The static children of the host are
// moved into a wrapper that stays visible; commit() hides it, rollback() restores it exactly.

export function holdFallback(host, doc = document) {
  const wrap = doc.createElement("div");
  wrap.setAttribute("data-fallback", "");
  const kept = [...host.childNodes];
  for (const n of kept) wrap.appendChild(n);
  host.appendChild(wrap);
  return {
    commit() { wrap.hidden = true; host.setAttribute("data-mounted", "1"); },
    rollback() {
      host.replaceChildren(...kept);
      host.removeAttribute("data-mounted");
    },
  };
}
