// 四禪 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: set a card onto its own shelf. Pressing a card button sets it on its shelf;
// dragging a card onto a shelf (the visible shelf button itself, hit-tested by its own
// bounding box) dispatches exactly the same SET_ON event. Dropping on the other shelf
// dispatches the same event with that shelf and the reducer refuses it.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/jhana.scene.mjs";
import { JHANA_CSS } from "./jhana.style.mjs";
import { CARD_IDS, SHELVES, allTried, isPlaced, outcome, placedCount, placedOnShelf, shelfOf, toneFor, triedCount } from "./jhana.mjs";
import { paperBackground } from "../view2d/paper.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const cardOf = (id) => scene.cards.find((c) => c.id === id);
const labelOf = (id) => (cardOf(id) ? cardOf(id).label : id);
const shelfLabelOf = (shelf) => (shelf === "formula" ? text.formulaShelfLabel : text.simileShelfLabel);
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "jhana" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "jhana", "data-jhana": "1", "data-front": "", "data-outcome": "", "data-placed-count": "0", "data-tried-count": "0", "data-all-tried": "0", "data-formula-count": "0", "data-simile-count": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-jhana-style": "1" });
  style.textContent = JHANA_CSS;
  const tag = el_(doc, "p", { class: "jhana-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "jhana-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "jhana-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "jhana-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "jhana-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const cardsHost = el_(doc, "div", { class: "jhana-cardgroup", role: "group", "aria-label": text.cardsLabel });
  // Source notes live below the shelves (still inside the panel, one <p> per card), grouped
  // under 公式層 / 譬喻層 headings that mirror the two data layers, so the vertical span from
  // any card to its shelf stays one compact block at narrow widths and the layers stay separate.
  const srcsHost = el_(doc, "div", { class: "jhana-srcs" });
  const units = new Map();
  const groupHeads = { formula: text.formulaCardsLabel, simile: text.simileCardsLabel };
  const srcsHeads = { formula: text.srcsFormulaHeading, simile: text.srcsSimileHeading };
  let lastShelf = null;
  let srcsGrid = null;
  for (const card of scene.cards) {
    if (card.shelf !== lastShelf) {
      lastShelf = card.shelf;
      cardsHost.appendChild(el_(doc, "p", { class: "jhana-grouphead", "data-grouphead": card.shelf }, groupHeads[card.shelf]));
      const srcsGroup = el_(doc, "div", { class: "jhana-srcsgroup", "data-srcsgroup": card.shelf },
        el_(doc, "p", { class: "jhana-srcshead", "data-srcshead": card.shelf }, srcsHeads[card.shelf]));
      srcsGrid = el_(doc, "div", { class: "jhana-srcsgrid" });
      srcsGroup.appendChild(srcsGrid);
      srcsHost.appendChild(srcsGroup);
    }
    const stateSpan = el_(doc, "span", { class: "jhana-cardstate", "data-cardstate": card.id }, text.cardOnTable);
    const cardBtn = el_(doc, "button", { type: "button", class: "jhana-card", "data-act": "set-on", "data-card": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "jhana-cardlabel" }, card.label), stateSpan);
    const src = el_(doc, "p", { class: "jhana-cardsrc", "data-cardsrc": card.id }, card.snippet,
      el_(doc, "cite", null, sourceCaption(card)));
    const unit = el_(doc, "div", { class: "jhana-cardunit", "data-cardunit": card.id, "data-onshelf": "" }, cardBtn);
    units.set(card.id, { unit, cardBtn, stateSpan });
    cardsHost.appendChild(unit);
    srcsGrid.appendChild(src);
  }
  const shelfBtns = new Map();
  const shelfCountSpans = {};
  const shelvesHost = el_(doc, "div", { class: "jhana-shelves", role: "group", "aria-label": `${text.formulaShelfLabel}、${text.simileShelfLabel}` });
  for (const shelf of SHELVES) {
    const countSpan = el_(doc, "span", { class: "jhana-shelfcount", "data-shelfcount": shelf }, shelf === "formula" ? text.shelfFormulaCount(0) : text.shelfSimileCount(0));
    const shelfBtn = el_(doc, "button", { type: "button", class: `jhana-shelf jhana-shelf-${shelf}`, "data-act": "shelf", "data-shelf": shelf },
      el_(doc, "span", { class: "jhana-shelflabel" }, shelfLabelOf(shelf)),
      el_(doc, "span", { class: "jhana-shelfsub" }, shelf === "formula" ? text.formulaShelfSub : text.simileShelfSub),
      countSpan);
    shelfBtns.set(shelf, shelfBtn);
    shelfCountSpans[shelf] = countSpan;
    shelvesHost.appendChild(shelfBtn);
  }
  panel.append(panelTitle, el_(doc, "p", { class: "jhana-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, shelvesHost, srcsHost);
  const caption = el_(doc, "p", { class: "jhana-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  // Shown only once every card has been tried. Completion itself never moves focus; the
  // user reaches the closing heading by activating this control (or focus lands here when
  // it would otherwise be lost).
  const bToClosing = el_(doc, "button", { type: "button", "data-act": "to-closing", hidden: "" }, text.toClosing);
  const actions = el_(doc, "div", { class: "jhana-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}、${text.toClosing}` }, bRetry, bReset, bToClosing);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "jhana-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "jhana-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "jhana-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "jhana-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, panel, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  let disposed = false;
  const applyCalm = () => { root.setAttribute("data-calm", calm() ? "1" : "0"); };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function renderReadout(game) {
    const rows = [];
    for (const id of CARD_IDS) {
      if (!game.tried[id]) continue;
      const state = game.placed[id] ? text.cardOnShelf : text.cardOnTable;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), shelfLabelOf(shelfOf(id)), state)));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    if (game.front) {
      const base = text.placedCaption(labelOf(game.front));
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.setOn : "";
      return base + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-placed-count", String(placedCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    root.setAttribute("data-formula-count", String(placedOnShelf(game, "formula")));
    root.setAttribute("data-simile-count", String(placedOnShelf(game, "simile")));
    for (const id of CARD_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const onShelf = isPlaced(game, id);
      u.unit.setAttribute("data-onshelf", onShelf ? "1" : "");
      u.cardBtn.setAttribute("aria-pressed", String(onShelf));
      u.stateSpan.textContent = onShelf ? text.cardOnShelf : text.cardOnTable;
    }
    shelfCountSpans.formula.textContent = text.shelfFormulaCount(placedOnShelf(game, "formula"));
    shelfCountSpans.simile.textContent = text.shelfSimileCount(placedOnShelf(game, "simile"));
    // Retry stays operable in every state (with nothing in front it only announces why there is
    // nothing to take back), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allTried(game);
    const wasHidden = closing.hidden;
    closing.hidden = !done;
    bToClosing.hidden = !done;
    return { closingJustShown: done && wasHidden };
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
    // Completion is announced above (caption + ctx.announce); focus stays on the control
    // the user activated. Only if focus would otherwise be lost (nowhere inside this
    // view) does it land on the visible 「看收束」 control, never straight on the heading.
    if (closingJustShown) {
      const ae = doc.activeElement;
      if (!ae || ae === doc.body || ae === html || !root.contains(ae)) bToClosing.focus();
    }
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatches the same event) ----
  function act(ev, noopFor) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopFor) {
      const msg = noopFor(before, ev);
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  function setOnCard(card, shelf) {
    const into = shelf || shelfOf(card);
    act({ type: "SET_ON", card, shelf: into }, (before, ev) => {
      if (shelfOf(ev.card) !== ev.shelf) return shelfOf(ev.card) === "formula" ? text.wrongShelfFormula(labelOf(ev.card)) : text.wrongShelfSimile(labelOf(ev.card));
      return text.alreadyPlaced(labelOf(ev.card));
    });
  }

  let drag = null, dragOffs = [], swallowClick = false, swallowBtn = null, keyboardArmed = false;
  // The post-drag click swallow is bound to the dragged button and is cleared on any
  // keydown, on any focus change inside the view, and on any new press, so it can never
  // eat a later activation. A keyboard Enter/Space activation never consults it at all:
  // keydown clears it and arms the bypass checked in shouldSwallow().
  const clearSwallow = () => { swallowClick = false; swallowBtn = null; };
  const shouldSwallow = (btn) => {
    if (keyboardArmed) { keyboardArmed = false; clearSwallow(); return false; }
    if (swallowClick && swallowBtn === btn) { clearSwallow(); return true; }
    clearSwallow();
    return false;
  };
  const isActivationKey = (ev) => ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar";
  on(root, "keydown", (ev) => {
    if (!isActivationKey(ev)) return;
    clearSwallow();
    keyboardArmed = true;
  });
  on(root, "keyup", (ev) => { if (isActivationKey(ev)) keyboardArmed = false; });
  on(root, "focusin", () => { clearSwallow(); keyboardArmed = false; });
  // The drop target is the visible shelf button itself: hit-test its own bounding box.
  const shelfAt = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    for (const shelf of SHELVES) {
      const r = shelfBtns.get(shelf).getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return shelf;
    }
    return null;
  };
  const setOver = (shelf) => {
    for (const s of SHELVES) shelfBtns.get(s).classList.toggle("is-over", s === shelf);
    root.setAttribute("data-drag-over", shelf || "");
  };
  const clearDragVisual = (d) => {
    // Clear the transform while .is-dragging (transition: none) is still active, then
    // commit it with a forced reflow before removing the class -- the retreat/ovada
    // pattern. Removing the class first would let the .35s snap-back transition run
    // from the drop point: while it runs, the gliding card can sit over a shelf centre
    // the next drag must hit-test (at w320 the shelves stack, so the card dropped on
    // the simile shelf glides back across the formula shelf centre).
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
    if (!d.active) return; // a plain tap: the click handler sets the card on its shelf
    if (cancelled) { clearSwallow(); return; } // a cancelled press dispatches no click: arm nothing
    swallowClick = true;
    swallowBtn = d.btn;
    const shelf = shelfAt(ev.clientX, ev.clientY);
    if (shelf) setOnCard(d.card, shelf);
    else { setCaption(text.droppedAway); ctx.announce(text.droppedAway); }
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
    setOver(shelfAt(ev.clientX, ev.clientY));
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
    clearSwallow(); // any new press supersedes any stale drag-up swallow
    keyboardArmed = false;
    if (disposed || drag) return;
    drag = { kind, card: cardId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of CARD_IDS) {
    const u = units.get(id);
    on(u.cardBtn, "click", () => {
      if (shouldSwallow(u.cardBtn)) return;
      setOnCard(id);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  }
  for (const shelf of SHELVES) {
    on(shelfBtns.get(shelf), "click", () => {
      if (shouldSwallow(shelfBtns.get(shelf))) return;
      const msg = shelf === "formula" ? text.shelfHintFormula : text.shelfHintSimile;
      setCaption(msg);
      ctx.announce(msg);
    });
  }
  on(bToClosing, "click", () => {
    clearSwallow();
    closeHead.focus();
  });
  on(bRetry, "click", () => act({ type: "RETRY" }, () => text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, () => text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, () => text.resetCaption);
    const first = units.get(CARD_IDS[0]);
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
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
