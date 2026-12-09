// 「這段出自哪裡」: reachable at every moment, never locked. Opening it dispatches SOURCE_VIEW
// (reading/sources only) and never changes the game. Content is cloned from the static
// #sources section of the page, so it is the same registry text a no-JS reader sees.
import { bindAction } from "../core/input.mjs";

export function createSourceDrawer({ scope, dispatch, doc = document, label = "這段出自哪裡" }) {
  const source = doc.getElementById("sources");
  const button = doc.createElement("button");
  button.type = "button";
  button.id = "nd-source-btn";
  button.setAttribute("data-open-sources", "");
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  button.textContent = label;

  const dlg = doc.createElement("dialog");
  dlg.id = "nd-source-dialog";
  dlg.className = "nd-drawer";
  dlg.setAttribute("aria-labelledby", "nd-source-title");
  const head = doc.createElement("div");
  head.className = "nd-drawer-head";
  const h = doc.createElement("h2");
  h.id = "nd-source-title";
  h.textContent = label;
  const close = doc.createElement("button");
  close.type = "button";
  close.textContent = "關閉";
  close.setAttribute("data-close-sources", "");
  head.append(h, close);
  const body = doc.createElement("div");
  body.className = "nd-drawer-body";
  dlg.append(head, body);
  doc.body.appendChild(dlg);

  const ids = [];
  function open() {
    body.replaceChildren();
    ids.length = 0;
    if (source) {
      const copy = source.cloneNode(true);
      copy.removeAttribute("id");
      for (const n of copy.querySelectorAll("[id]")) n.removeAttribute("id");
      copy.querySelectorAll("h2").forEach((x) => x.remove());
      body.appendChild(copy);
      for (const n of source.querySelectorAll("[data-source-id]")) ids.push(n.getAttribute("data-source-id"));
    } else {
      const p = doc.createElement("p");
      p.textContent = "原典出處列在本頁下方。";
      body.appendChild(p);
    }
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); }
    else dlg.setAttribute("open", "");
    button.setAttribute("aria-expanded", "true");
    for (const id of ids) dispatch({ type: "SOURCE_VIEW", id });
    close.focus();
  }
  function shut() {
    if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open");
    button.setAttribute("aria-expanded", "false");
    if (doc.activeElement !== button) button.focus();
  }
  bindAction(scope, button, open);
  bindAction(scope, close, shut);
  scope.on(dlg, "close", () => { button.setAttribute("aria-expanded", "false"); });
  scope.on(dlg, "click", (e) => { if (e.target === dlg) shut(); });
  scope.add(() => { try { if (dlg.open) dlg.close(); } catch { /* ignore */ } dlg.remove(); });
  return { button, open, close: shut, dialog: dlg };
}
