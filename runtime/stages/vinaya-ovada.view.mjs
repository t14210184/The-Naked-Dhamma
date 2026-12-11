// 半月教誡，請求與接受 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: separate. Pressing a card button separates that card onto its own slot;
// dragging a card onto a slot (the visible slot button itself, hit-tested by its own
// bounding box) dispatches exactly the same SEPARATE event, so the tap buttons are a
// full alternative to dragging. Request and acceptance are never merged: dropping a card
// on the other slot dispatches a SEPARATE the reducer rejects as a no-op.
// Below the strip, one block per card shows that card's registry wording, one row per
// witness, captioned with claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// The panel is a modern adaptation（現代改編／示意）with a themed paper background:
// not a reconstruction of any historical scene, and no person or face is drawn.
import scene, { extras, text } from "../../content/scenes/vinaya-ovada.scene.mjs";
import { VINAYA_OVADA_CSS } from "./vinaya-ovada.style.mjs";
import { CARDS, bothPlaced, outcome, toneFor } from "./vinaya-ovada.mjs";
import { paperBackground } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const cardOf = (id) => scene.cards.find((c) => c.id === id);
const labelOf = (id) => (cardOf(id) ? cardOf(id).label : id);
const slotLabelOf = (id) => (cardOf(id) ? cardOf(id).slotLabel : id);
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;
const HEADING = { request: text.headingRequest, acceptance: text.headingAcceptance };
const CARD_CAPTION = { request: text.requestCaption, acceptance: text.acceptanceCaption };
const ALREADY = { request: text.alreadyRequest, acceptance: text.alreadyAcceptance };
const CROSS = { request: text.crossRequest, acceptance: text.crossAcceptance };

// Decorative paper-cut calendar stand on a wood stand: a blank paper strip with cell lines
// and two clay-coloured markers. No text, no people, no faces. Modern adaptation only.
function buildStripArt(doc) {
  const svg = h(doc, "svg", { class: "vinaya-ovada-art", viewBox: "0 0 320 76", "aria-hidden": "true", focusable: "false", preserveAspectRatio: "xMidYMid meet" });
  svg.appendChild(h(doc, "rect", { x: 16, y: 20, width: 288, height: 34, rx: 4, fill: "#f7ecd2", stroke: "#8a5a2b", "stroke-width": "2" }));
  for (let x = 40; x < 304; x += 24) {
    svg.appendChild(h(doc, "path", { d: `M${x} 22 V52`, stroke: "#bba98c", "stroke-width": "1.4", fill: "none" }));
  }
  svg.appendChild(h(doc, "rect", { x: 72, y: 11, width: 44, height: 10, rx: 3, fill: "#7a4a1c" }));
  svg.appendChild(h(doc, "rect", { x: 204, y: 11, width: 44, height: 10, rx: 3, fill: "#54463a" }));
  svg.appendChild(h(doc, "rect", { x: 24, y: 56, width: 272, height: 10, rx: 3, fill: "#8a5a2b" }));
  svg.appendChild(h(doc, "rect", { x: 40, y: 66, width: 10, height: 10, fill: "#6e4520" }));
  svg.appendChild(h(doc, "rect", { x: 270, y: 66, width: 10, height: 10, fill: "#6e4520" }));
  return svg;
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-ovada" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-ovada", "data-vinaya-ovada": "1", "data-front": "", "data-outcome": "", "data-both": "0", "data-placed-request": "0", "data-placed-acceptance": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-ovada-style": "1" });
  style.textContent = VINAYA_OVADA_CSS;
  const tag = el_(doc, "p", { class: "vinaya-ovada-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-ovada-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "vinaya-ovada-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "vinaya-ovada-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "vinaya-ovada-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const cardsHost = el_(doc, "div", { class: "vinaya-ovada-cards", role: "group", "aria-label": text.cardsLabel });
  const stripHost = el_(doc, "div", { class: "vinaya-ovada-strip", role: "group", "aria-label": text.stripLabel });
  const units = new Map();
  const slots = new Map();
  for (const card of scene.cards) {
    const stateSpan = el_(doc, "span", { class: "vinaya-ovada-cardstate", "data-cardstate": card.id }, text.cardInMiddle);
    const cardBtn = el_(doc, "button", { type: "button", class: "vinaya-ovada-card", "data-act": "separate", "data-card": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "vinaya-ovada-cardlabel" }, card.label), stateSpan);
    const unit = el_(doc, "div", { class: "vinaya-ovada-cardunit", "data-cardunit": card.id, "data-onboard": "" }, cardBtn);
    units.set(card.id, { unit, cardBtn, stateSpan });
    cardsHost.appendChild(unit);
    const slotState = el_(doc, "span", { class: "vinaya-ovada-slotstate", "data-slotstate": card.id }, text.slotEmpty);
    const slotBtn = el_(doc, "button", { type: "button", class: "vinaya-ovada-slot", "data-act": "slot", "data-slot": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "vinaya-ovada-slotlabel" }, card.slotLabel), slotState,
      el_(doc, "span", { class: "vinaya-ovada-note" }, text.slotHint));
    slots.set(card.id, { slotBtn, slotState });
    stripHost.appendChild(slotBtn);
  }
  panel.append(panelTitle, el_(doc, "p", { class: "vinaya-ovada-note", "data-drag-hint": "1" }, text.dragHint), buildStripArt(doc), cardsHost, stripHost);
  const caption = el_(doc, "p", { class: "vinaya-ovada-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "vinaya-ovada-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const cardBlocks = {};
  for (const card of scene.cards) {
    const rows = card.witnesses.map((row) =>
      el_(doc, "blockquote", { "data-cardquote": card.id, "data-quote": row.witness, "data-field": row.field }, row.snippet,
        el_(doc, "cite", null, sourceCaption(row))));
    const kids = [el_(doc, "h4", null, HEADING[card.id]), ...rows];
    if (card.id === "acceptance") kids.push(el_(doc, "p", { class: "vinaya-ovada-note" }, text.acceptanceNote));
    cardBlocks[card.id] = el_(doc, "div", { class: "vinaya-ovada-cardblock", "data-cardblock": card.id, hidden: "" }, ...kids);
  }
  const readout = el_(doc, "section", { class: "vinaya-ovada-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, cardBlocks.request, cardBlocks.acceptance,
    el_(doc, "p", { class: "vinaya-ovada-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-ovada-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-ovada-note" }, text.saidNote), ...said,
    el_(doc, "h4", null, text.differencesHeading),
    el_(doc, "blockquote", { "data-apparatus": "differences", "data-field": "differences" }, extras.apparatus.differences,
      el_(doc, "cite", null, text.citeClaim(scene.claim, "differences"))),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-ovada-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, panel, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  let disposed = false;
  const applyCalm = () => {
    root.setAttribute("data-calm", calm() ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[game.front] : "";
      return CARD_CAPTION[game.front] + sound + (bothPlaced(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.placed.request && !game.placed.acceptance) return prev && (prev.placed.request || prev.placed.acceptance) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothPlaced(game) ? "1" : "0");
    root.setAttribute("data-placed-request", game.placed.request ? "1" : "0");
    root.setAttribute("data-placed-acceptance", game.placed.acceptance ? "1" : "0");
    for (const id of CARDS) {
      const u = units.get(id);
      const s = slots.get(id);
      const placed = game.placed[id] === true;
      if (u) {
        u.unit.setAttribute("data-onboard", placed ? "1" : "");
        u.cardBtn.setAttribute("aria-pressed", String(placed));
        u.stateSpan.textContent = placed ? text.cardOnStrip : text.cardInMiddle;
      }
      if (s) {
        s.slotBtn.setAttribute("aria-pressed", String(placed));
        s.slotState.textContent = placed ? text.slotFilled : text.slotEmpty;
      }
      cardBlocks[id].hidden = !placed;
    }
    readoutEmpty.hidden = game.placed.request || game.placed.acceptance;
    // Retry stays operable in every state (with nothing in front it only announces why there is
    // nothing to take back), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    const both = bothPlaced(game);
    const wasHidden = closing.hidden;
    closing.hidden = !both;
    return { closingJustShown: both && wasHidden };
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

  // ---- actions (one tap / Enter / Space on a real button; drag dispatches the same event) ----
  function act(ev, noopFor) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopFor) {
      const msg = typeof noopFor === "function" ? noopFor(before, ev) : noopFor;
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  function separateCard(card, into) {
    const target = into || card;
    act({ type: "SEPARATE", card, into: target }, (before, ev) =>
      ev.card === ev.into ? ALREADY[ev.card] : CROSS[ev.card]);
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop targets are the visible slot buttons themselves: hit-test their own bounding boxes.
  const slotAt = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    for (const id of CARDS) {
      const s = slots.get(id);
      if (!s) continue;
      const r = s.slotBtn.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return id;
    }
    return null;
  };
  const setOver = (slotId) => {
    for (const id of CARDS) {
      const s = slots.get(id);
      if (s) s.slotBtn.classList.toggle("is-over", slotId === id);
    }
    root.setAttribute("data-drag-over", slotId || "");
  };
  const clearDragVisual = (d) => {
    // Clear transform while .is-dragging (transition: none) is still active so the card
    // snaps straight back instead of animating back across the strip after the drop.
    d.btn.style.transform = "";
    void d.btn.offsetWidth;
    d.btn.classList.remove("is-dragging");
    setOver(null);
    root.setAttribute("data-dragging", "0");
  };
  function endDragListeners() {
    for (const off of dragOffs) off();
    dragOffs = [];
  }
  function endDrag(ev, cancelled) {
    if (!drag) return;
    const d = drag;
    drag = null;
    endDragListeners();
    clearDragVisual(d);
    if (!d.active) return; // a plain tap: the click handler separates the card
    swallowClick = true;
    if (cancelled) return;
    const into = slotAt(ev.clientX, ev.clientY);
    if (into) separateCard(d.card, into);
    else { setCaption(text.droppedMiddle); ctx.announce(text.droppedMiddle); }
  }
  function moveDrag(ev) {
    if (!drag) return;
    if (drag.kind === "pointer" && ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      drag.btn.classList.add("is-dragging");
      root.setAttribute("data-dragging", "1");
    }
    drag.btn.style.transform = `translate(${dx}px, ${dy}px)`;
    setOver(slotAt(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the card's (lagging) rect mid-drag.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (drag && drag.kind === "pointer") moveDrag(ev); });
    add("pointerup", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
    add("mousemove", (ev) => { if (drag && drag.kind === "mouse") moveDrag(ev); });
    add("mouseup", (ev) => { if (drag && drag.kind === "mouse") endDrag(ev, false); });
  }
  function startDrag(cardId, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, card: cardId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of CARDS) {
    const u = units.get(id);
    on(u.cardBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      separateCard(id);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => {
      if (!drag || drag.kind !== "pointer" || ev.pointerId !== drag.id) return;
      // Capture loss alone is not a release: while a button is still pressed the window
      // move/up tracking above still owns the drag, so a mid-press lostpointercapture
      // (WebKit can fire one without an up) must not cancel a live lift and reset
      // data-dragging to "0". With no button pressed the up was missed; cancel then.
      if (ev.buttons) return;
      endDrag(ev, true);
    });
    const s = slots.get(id);
    on(s.slotBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      setCaption(text.slotHint);
      ctx.announce(text.slotHint);
    });
  }
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    const first = units.get(CARDS[0]);
    if (first) first.cardBtn.focus();
  });

  applyCalm();
  update(ctx.getState());

  return {
    update(state) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDragListeners();
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
