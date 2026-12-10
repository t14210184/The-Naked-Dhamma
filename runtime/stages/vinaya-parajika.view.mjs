// 四重戒的對讀桌 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: lay one witness card on the reading table, one at a time.
// Pressing a card button lays that card; dragging a card onto the reading table (the visible
// table button itself, hit-tested by its own bounding box) dispatches exactly the same LAY event.
// Below the table, shared claim rows and this book's own rows stay in separate lists, captioned
// with claim/evidence ID and field, marked （登錄摘要，非經文逐字）; rows are never merged.
// The card art is a modern paper-cut illustration（現代改編／示意）with blank ruled lines only:
// not a reconstruction of any historical scene, and no face is drawn.
import scene, { extras, text } from "../../content/scenes/vinaya-parajika.scene.mjs";
import { VINAYA_PARAJIKA_CSS } from "./vinaya-parajika.style.mjs";
import { WITNESSES, allTried, outcome, toneFor, triedCount } from "./vinaya-parajika.mjs";
import { h } from "../view2d/svg.mjs";
import { paperBackground } from "../view2d/paper.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const cardOf = (id) => scene.cards.find((c) => c.id === id);
const labelOf = (id) => (cardOf(id) ? cardOf(id).label : id);
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

// One blank paper-cut card with four ruled lines and no lettering or face of any kind.
function cardSvg(doc) {
  const svg = h(doc, "svg", { viewBox: "0 0 26 36", role: "img", "aria-hidden": "true", focusable: "false" });
  svg.appendChild(h(doc, "rect", { class: "vp-cardface", x: 2, y: 2, width: 22, height: 32, rx: 3 }));
  for (const y of [10, 16, 22, 28]) {
    svg.appendChild(h(doc, "path", { class: "vp-cardline", d: `M6 ${y} H20`, fill: "none" }));
  }
  return svg;
}
function cardFigure(doc) {
  const span = el_(doc, "span", { class: "vinaya-parajika-tokenfigures", "aria-hidden": "true" });
  span.appendChild(cardSvg(doc));
  return span;
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-parajika" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-parajika", "data-vinaya-parajika": "1", "data-front": "", "data-outcome": "", "data-tried-count": "0", "data-all-tried": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-parajika-style": "1" });
  style.textContent = VINAYA_PARAJIKA_CSS;
  const tag = el_(doc, "p", { class: "vinaya-parajika-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-parajika-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "vinaya-parajika-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "vinaya-parajika-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "vinaya-parajika-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const tokensHost = el_(doc, "div", { class: "vinaya-parajika-tokens", role: "group", "aria-label": text.tokensLabel });
  const units = new Map();
  for (const card of scene.cards) {
    const stateSpan = el_(doc, "span", { class: "vinaya-parajika-tokenstate", "data-tokenstate": card.id }, text.tokenWaiting);
    const tokenBtn = el_(doc, "button", { type: "button", class: "vinaya-parajika-token", "data-act": "lay", "data-witness": card.id, "aria-pressed": "false" },
      cardFigure(doc),
      el_(doc, "span", { class: "vinaya-parajika-tokenlabel" }, card.label), stateSpan);
    const unit = el_(doc, "div", { class: "vinaya-parajika-tokenunit", "data-cardunit": card.id, "data-onboard": "" }, tokenBtn);
    units.set(card.id, { unit, tokenBtn, stateSpan });
    tokensHost.appendChild(unit);
  }
  const boardCard = el_(doc, "span", { class: "vinaya-parajika-boardcard", "data-boardcard": "1", "data-filled": "0", "aria-hidden": "true" });
  boardCard.appendChild(cardSvg(doc));
  const boardCurrent = el_(doc, "span", { class: "vinaya-parajika-boardcurrent", "data-boardcurrent": "1" });
  const boardBtn = el_(doc, "button", { type: "button", class: "vinaya-parajika-board", "data-act": "board", "data-board": "1" },
    el_(doc, "span", { class: "vinaya-parajika-boardlabel" }, text.boardLabel),
    boardCard,
    boardCurrent,
    el_(doc, "span", { class: "vinaya-parajika-boardsub" }, text.boardSub));
  const boardHost = el_(doc, "div", { class: "vinaya-parajika-boardhost", role: "group", "aria-label": text.boardLabel }, boardBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "vinaya-parajika-note", "data-drag-hint": "1" }, text.dragHint), tokensHost, boardHost);
  const caption = el_(doc, "p", { class: "vinaya-parajika-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "vinaya-parajika-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutCurrent = el_(doc, "p", { "data-readout-current": "1", hidden: "" });
  const triedList = el_(doc, "ul", { "data-tried-list": "1", hidden: "" });
  const sharedTitle = el_(doc, "h4", { "data-shared-title": "1", hidden: "" }, text.sharedTitle);
  const sharedList = el_(doc, "ul", { "data-shared-list": "1", hidden: "" });
  const rulesTitle = el_(doc, "h4", { "data-rules-title": "1", hidden: "" }, text.rulesTitle);
  const ruleList = el_(doc, "ul", { "data-rule-list": "1", hidden: "" });
  const readout = el_(doc, "section", { class: "vinaya-parajika-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutCurrent, triedList, sharedTitle, sharedList, rulesTitle, ruleList,
    el_(doc, "p", { class: "vinaya-parajika-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-parajika-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-parajika-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-parajika-note" }, text.soundNote),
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

  function renderReadout(game) {
    const triedRows = [];
    for (const id of WITNESSES) {
      if (!game.tried[id]) continue;
      triedRows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), text.readoutTried)));
    }
    triedList.replaceChildren(...triedRows);
    readoutEmpty.hidden = triedRows.length > 0;
    triedList.hidden = triedRows.length === 0;
    const front = game.front;
    readoutCurrent.hidden = !front;
    readoutCurrent.textContent = front ? text.readoutCurrent(labelOf(front)) : "";
    sharedTitle.hidden = !front;
    sharedList.hidden = !front;
    rulesTitle.hidden = !front;
    ruleList.hidden = !front;
    const sharedRows = [];
    const ruleRows = [];
    if (front) {
      for (const row of scene.sharedRows) {
        sharedRows.push(el_(doc, "li", { "data-shared": "claim", "data-field": row.field }, row.snippet,
          el_(doc, "cite", { class: "vinaya-parajika-rowcite" }, text.citeClaim(scene.claim, row.field))));
      }
      const card = cardOf(front);
      if (card) {
        for (const row of card.rules) {
          ruleRows.push(el_(doc, "li", { "data-rule": front, "data-witness": front, "data-field": row.field }, row.snippet,
            el_(doc, "cite", { class: "vinaya-parajika-rowcite" }, sourceCaption({ witness: front, field: row.field }))));
        }
      }
    }
    sharedList.replaceChildren(...sharedRows);
    ruleList.replaceChildren(...ruleRows);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    if (game.front) {
      const lbl = labelOf(game.front);
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.lay : "";
      return text.placedCaption(lbl) + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    for (const id of WITNESSES) {
      const u = units.get(id);
      if (!u) continue;
      const onBoard = game.front === id;
      u.unit.setAttribute("data-onboard", onBoard ? "1" : "");
      u.tokenBtn.setAttribute("aria-pressed", String(onBoard));
      u.stateSpan.textContent = onBoard ? text.tokenOnBoard : text.tokenWaiting;
    }
    boardCard.setAttribute("data-filled", game.front ? "1" : "0");
    boardCurrent.textContent = game.front ? labelOf(game.front) : "";
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allTried(game);
    const wasHidden = closing.hidden;
    closing.hidden = !done;
    return { closingJustShown: done && wasHidden };
  }

  function update(state) {
    if (disposed) return;
    const game = state.game;
    if (game === lastGame) return;
    const prev = lastGame;
    lastGame = game;
    const { closingJustShown } = render(game);
    if (prev === null) { setCaption(messageFor(null, game)); return; }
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
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function layCard(witness) {
    act({ type: "LAY", witness }, text.alreadyLaid(labelOf(witness)));
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop target is the visible table button itself: hit-test its own bounding box.
  const overBoard = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = boardBtn.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (o) => {
    boardBtn.classList.toggle("is-over", o);
    root.setAttribute("data-drag-over", o ? "1" : "");
  };
  const clearDragVisual = (d) => {
    d.btn.style.transform = "";
    void d.btn.offsetWidth;
    d.btn.classList.remove("is-dragging");
    setOver(false);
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
    if (!d.active) return;
    swallowClick = true;
    if (cancelled) return;
    if (overBoard(ev.clientX, ev.clientY)) layCard(d.witness);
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
    setOver(overBoard(ev.clientX, ev.clientY));
  }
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
  function startDrag(witnessId, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false;
    drag = { kind, witness: witnessId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of WITNESSES) {
    const u = units.get(id);
    on(u.tokenBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      layCard(id);
    });
    on(u.tokenBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.tokenBtn, ev, "pointer"); });
    on(u.tokenBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.tokenBtn, ev, "mouse"); });
    on(u.tokenBtn, "lostpointercapture", (ev) => {
      if (!drag || drag.kind !== "pointer" || ev.pointerId !== drag.id) return;
      // Capture loss alone is not a release: while a button is still pressed the window
      // move/up tracking above still owns the drag, so a mid-press lostpointercapture
      // (WebKit can fire one without an up) must not cancel a live lift and reset
      // data-dragging to "0". With no button pressed the up was missed; cancel then.
      if (ev.buttons) return;
      endDrag(ev, true);
    });
  }
  on(boardBtn, "click", () => {
    if (swallowClick) { swallowClick = false; return; }
    setCaption(text.boardHint);
    ctx.announce(text.boardHint);
  });
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    const first = units.get(WITNESSES[0]);
    if (first) first.tokenBtn.focus();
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
