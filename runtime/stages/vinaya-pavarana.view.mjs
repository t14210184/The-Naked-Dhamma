// 安居後的邀請 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// The paper token can also be dragged onto a panel; dropping dispatches the same OPEN_PANEL
// event as the buttons, so the tap buttons are a full alternative to dragging. The drop
// target is the visible panel element itself (its bounding box is hit-tested).
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/vinaya-pavarana.scene.mjs";
import { PAVARANA_CSS } from "./vinaya-pavarana.style.mjs";
import { PANEL_IDS, allOpened, isOpen, outcome, toneFor } from "./vinaya-pavarana.mjs";
import { SHUTTER_OPEN_DY, buildBackdrop, buildStageArt } from "./vinaya-pavarana.art.mjs";
import { paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-pavarana" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const quoteOf = (id) => scene.quotes.find((q) => q.witness === id);

  // ---- DOM ----
  const root = el_(doc, "div", { class: "pavarana", "data-pavarana": "1", "data-front": "", "data-outcome": "", "data-all": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-pavarana-style": "1" });
  style.textContent = PAVARANA_CSS;
  const tag = el_(doc, "p", { class: "pavarana-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "pavarana-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "pavarana-stage", style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "pavarana-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "pavarana-note" }, text.dragHint);
  const mk = (act, label, cls, extra) => el_(doc, "button", { type: "button", class: cls || "pavarana-act", "data-act": act, ...(extra || {}) }, label);
  const panelButtons = {};
  for (const id of PANEL_IDS) {
    panelButtons[id] = mk("open-panel", text.openPanel(extras.witnessLabels[id]), "pavarana-open", { "data-panel": id });
    panelButtons[id].setAttribute("aria-pressed", "false");
  }
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "pavarana-actions", role: "group", "aria-label": `${scene.verbLabel}：${PANEL_IDS.map((id) => extras.witnessLabels[id]).join("、")}` },
    ...PANEL_IDS.map((id) => panelButtons[id]), bRetry, bReset);

  const panelBlocks = {};
  for (const id of PANEL_IDS) {
    const q = quoteOf(id);
    panelBlocks[id] = el_(doc, "div", { class: "pavarana-panel", "data-panel-block": id, hidden: "" },
      el_(doc, "h4", null, text.panelHeading(extras.witnessLabels[id])),
      el_(doc, "blockquote", { "data-panel-quote": id }, q.snippet, el_(doc, "cite", null, text.citeQuote(scene.claim, q.witness, q.field))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "pavarana-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, ...PANEL_IDS.map((id) => panelBlocks[id]),
    el_(doc, "p", { class: "pavarana-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(scene.claim, q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "pavarana-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "pavarana-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading),
    el_(doc, "p", { "data-differences": "1" }, scene.closing.differences),
    el_(doc, "p", { class: "pavarana-note" }, text.citeClaim(scene.claim, "differences")),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, dragHint, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;

  function placePanels(game) {
    for (const id of PANEL_IDS) {
      put(art.shutters[id], `translate(0px,${isOpen(game, id) ? SHUTTER_OPEN_DY : 0}px)`);
    }
  }

  function placeToken(dx, dy) {
    put(art.token, `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`);
  }

  function setCaption(msg) {
    // The stage SVG is aria-hidden decorative art; the caption text (also sent to
    // ctx.announce) is the single accessible source for state changes.
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    const f = game.front;
    if (f) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.open : "";
      return text.openedCaption(extras.witnessLabels[f]) + sound + (allOpened(game) ? text.allCaption : text.tryOther);
    }
    if (!PANEL_IDS.some((id) => game.opened[id])) {
      return prev && PANEL_IDS.some((id) => prev.tried[id]) ? text.resetCaption : text.startCaption;
    }
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allOpened(game) ? "1" : "0");
    for (const id of PANEL_IDS) {
      panelButtons[id].setAttribute("aria-pressed", String(game.front === id));
      panelBlocks[id].hidden = !isOpen(game, id);
    }
    // Retry stays operable in every state (with nothing in front it only announces why
    // there is nothing to close), so it must not carry aria-disabled: dim it with data-idle.
    bRetry.setAttribute("data-idle", String(game.front === null));
    placePanels(game);
    readoutEmpty.hidden = PANEL_IDS.some((id) => isOpen(game, id));
    const all = allOpened(game);
    const wasHidden = closing.hidden;
    closing.hidden = !all;
    return { closingJustShown: all && wasHidden };
  }

  function update(state) {
    if (disposed) return;
    const game = state.game;
    if (game === lastGame) return;
    const prev = lastGame;
    lastGame = game;
    const { closingJustShown } = render(game);
    if (prev === null) { setCaption(messageFor(null, game)); return; } // first paint: no announcement, no sound
    const msg = messageFor(prev, game);
    setCaption(msg);
    ctx.announce(msg);
    if (game.front && game.front !== prev.front) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatch is identical) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) {
      placePanels(before);
      placeToken(0, 0);
      setCaption(noop);
      ctx.announce(noop);
    }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [];
  for (const id of PANEL_IDS) {
    offs.push(onNode(panelButtons[id], "click", () => act({ type: "OPEN_PANEL", panel: id }, text.alreadyOpened)));
  }
  offs.push(
    onNode(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    onNode(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); panelButtons[PANEL_IDS[0]].focus(); }),
  );

  // ---- drag the paper token onto a panel (the buttons above are the tap/keyboard alternative) ----
  // The drop target is the visible panel element itself: the token centre must land inside
  // that panel element's own bounding box.
  let drag = null;
  function endDrag(dispatchDrop) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (win) { win.removeEventListener("pointermove", onDragMove); win.removeEventListener("pointerup", onDragUp); win.removeEventListener("pointercancel", onDragCancel); }
    root.setAttribute("data-dragging", "0");
    const game = lastGame || ctx.getState().game;
    if (!dispatchDrop || !d.moved) { placeToken(0, 0); return; }
    const rect = art.token.getBoundingClientRect();
    const centreX = rect.left + rect.width / 2;
    const centreY = rect.top + rect.height / 2;
    let target = null;
    for (const id of PANEL_IDS) {
      const slotRect = art.slots[id].getBoundingClientRect();
      if (centreX >= slotRect.left && centreX <= slotRect.right && centreY >= slotRect.top && centreY <= slotRect.bottom) { target = id; break; }
    }
    if (target) {
      act({ type: "OPEN_PANEL", panel: target }, text.alreadyOpened);
      placeToken(0, 0);
    } else {
      placeToken(0, 0);
      setCaption(text.droppedMiddle);
      ctx.announce(text.droppedMiddle);
    }
    void game;
  }
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    if (Math.abs(e.clientX - drag.startX) > 2 || Math.abs(e.clientY - drag.startY) > 2) drag.moved = true;
    // viewBox uses "slice": the user-unit scale comes from the screen CTM, not width alone.
    const ctm = art.svg.getScreenCTM ? art.svg.getScreenCTM() : null;
    const rect = art.svg.getBoundingClientRect();
    const scale = ctm && ctm.a > 0 ? 1 / ctm.a : (rect && rect.width > 0 ? 320 / rect.width : 1);
    placeToken(drag.baseX + (e.clientX - drag.startX) * scale, drag.baseY + (e.clientY - drag.startY) * scale);
  }
  function onDragUp(e) { if (drag && e.pointerId === drag.id) { drag.lastX = e.clientX; drag.lastY = e.clientY; endDrag(true); } }
  function onDragCancel() { endDrag(false); }
  offs.push(onNode(art.token, "pointerdown", (e) => {
    if (disposed || drag) return;
    if (e.preventDefault) e.preventDefault();
    // Re-grabbing mid return-transition: start from where the token is drawn now, not from its home.
    let baseX = 0, baseY = 0;
    try {
      const m = win && win.getComputedStyle ? win.getComputedStyle(art.token).transform : "none";
      const mm = m && m !== "none" ? m.match(/matrix\(([^)]+)\)/) : null;
      if (mm) { const v = mm[1].split(",").map(Number); if (Number.isFinite(v[4]) && Number.isFinite(v[5])) { baseX = v[4]; baseY = v[5]; } }
    } catch (_) { /* keep 0,0 */ }
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false, baseX, baseY };
    root.setAttribute("data-dragging", "1");
    placeToken(baseX, baseY);
    if (win) {
      win.addEventListener("pointermove", onDragMove);
      win.addEventListener("pointerup", onDragUp);
      win.addEventListener("pointercancel", onDragCancel);
    }
  }));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDrag(false);
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
