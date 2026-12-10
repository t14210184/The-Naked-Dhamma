// 伽藍面板 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: select a card and place it on a tray. Dragging a card onto a tray is an optional
// shortcut that dispatches exactly the same PLACE event as the tray buttons.
// The panel and cut-paper village gathering stage are modern adaptations（現代改編／示意）:
// not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/kalama.scene.mjs";
import { KALAMA_CSS } from "./kalama.style.mjs";
import { CARD_IDS, TRAYS, allTried, outcomeFor, placedCount, toneFor, triedCount } from "./kalama.mjs";
import { RACK_SPOTS, TRAY_CARD_SPOTS, TRAY_SPOTS, buildBackdrop, buildStageArt, updateTokens } from "./kalama.art.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const cardOf = (id) => scene.cards.find((c) => c.id === id);
const labelOf = (id) => (cardOf(id) ? cardOf(id).label : id);
const trayLabelOf = (tray) => (tray === "harm" ? text.trayHarm : tray === "ease" ? text.trayEase : tray || "");
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? `${text.summaryMark}｜${text.claimSource} ${scene.claim}｜欄位：${q.field}`
    : `${text.summaryMark}｜證據 ${q.witness}｜欄位：${q.field}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "kalama" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "kalama", "data-kalama": "1", "data-selected": "", "data-placed-count": "0", "data-tried-count": "0", "data-all-tried": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-kalama-style": "1" });
  style.textContent = KALAMA_CSS;
  const tag = el_(doc, "p", { class: "kalama-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "kalama-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "kalama-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "kalama-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "kalama-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#efe3cc)")}` });
  const stage = el_(doc, "div", { class: "kalama-stage", "aria-hidden": "true", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette);
  stage.append(artBg, art.svg);

  const cardsHost = el_(doc, "div", { class: "kalama-cards", role: "group", "aria-label": text.cardsLabel });
  // Source notes live below the trays (still inside the panel, one <p> per card), so the
  // vertical span from any card to a tray stays one compact block at narrow widths,
  // independent of how many lines the source captions wrap to in any font.
  const srcsHost = el_(doc, "div", { class: "kalama-srcs" });
  const units = new Map();
  for (const card of scene.cards) {
    const stateSpan = el_(doc, "span", { class: "kalama-cardstate", "data-cardstate": card.id }, text.unplacedState);
    const cardBtn = el_(doc, "button", { type: "button", class: "kalama-card", "data-act": "select", "data-card": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "kalama-cardlabel" }, card.label), stateSpan);
    const src = el_(doc, "p", { class: "kalama-cardsrc", "data-cardsrc": card.id }, card.snippet,
      el_(doc, "cite", null, sourceCaption(card)));
    const returnBtn = el_(doc, "button", { type: "button", class: "kalama-return", "data-act": "return", "data-card": card.id, "aria-disabled": "true" }, text.returnCard);
    const unit = el_(doc, "div", { class: "kalama-cardunit", "data-cardunit": card.id, "data-tray": "" }, cardBtn, returnBtn);
    units.set(card.id, { unit, cardBtn, stateSpan, returnBtn });
    cardsHost.appendChild(unit);
    srcsHost.appendChild(src);
  }
  const trayBtns = TRAYS.map((tray) => {
    const b = el_(doc, "button", { type: "button", class: "kalama-tray", "data-act": tray === "harm" ? "place-harm" : "place-ease", "data-tray": tray },
      el_(doc, "span", { class: "kalama-traylabel" }, trayLabelOf(tray)),
      el_(doc, "span", { class: "kalama-traysub" }, tray === "harm" ? text.trayHarmSub : text.trayEaseSub));
    return b;
  });
  const traysHost = el_(doc, "div", { class: "kalama-trays", role: "group", "aria-label": text.traysLabel }, ...trayBtns);
  panel.append(panelTitle, stage, cardsHost, traysHost, srcsHost);
  const caption = el_(doc, "p", { class: "kalama-caption", "data-caption": "1" }, text.startCaption);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "kalama-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.reset}` }, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "kalama-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "kalama-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "kalama-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "kalama-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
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

  const elder = createPuppet(art.villagersHost, {
    kind: "elder",
    palette: { cloth: "#5d7a3a", wrap: "#c58f2f" },
    scale: 0.72,
    x: 38,
    y: 192,
    seed: hashSeed("kalama-elder"),
    reducedMotion: calm(),
    doc,
  });
  const adult = createPuppet(art.villagersHost, {
    kind: "adult",
    palette: { cloth: "#2e3b73", wrap: "#e2c96b" },
    scale: 0.74,
    x: 282,
    y: 192,
    seed: hashSeed("kalama-adult"),
    reducedMotion: calm(),
    doc,
  });

  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="village-shelters"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.4 },
    { el: artBg.querySelector('[data-layer="gathering-mats"]'), depth: 0.52 },
    { el: art.gathering, depth: 0.34 },
    { el: art.villagersHost, depth: 0.54 },
    { el: art.bench, depth: 0.58 },
    { el: art.tokensLayer, depth: 0.58 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });

  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
    elder.setReducedMotion(c);
    adult.setReducedMotion(c);
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function renderReadout(game) {
    const rows = [];
    for (const id of CARD_IDS) {
      if (!game.tried[id]) continue;
      const tray = game.placed[id];
      const state = tray ? text.placedState(trayLabelOf(tray)) : text.unplacedState;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), state)));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function messageFor(prev, game) {
    if (game.last && prev && game.last !== prev.last) {
      const lbl = labelOf(game.last.card);
      if (!game.last.tray) return text.returnedCaption(lbl) + (allTried(game) ? text.allTriedCaption : text.tryOther);
      const out = outcomeFor(game, game.last.card);
      const base = out && out.matches
        ? (game.last.tray === "harm" ? text.placedMatchHarm(lbl) : text.placedMatchEase(lbl))
        : text.placedMismatch(lbl);
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[game.last.tray] : "";
      return base + sound + (allTried(game) ? text.allTriedCaption : text.tryOther);
    }
    if (!game.last && triedCount(game) === 0 && prev && (prev.last || triedCount(prev) > 0)) return text.resetCaption;
    if (game.selected) return text.selectedCaption(labelOf(game.selected));
    if (prev) return text.startCaption;
    return game.last ? text.selectedCaption(labelOf(game.last.card)) : text.startCaption;
  }
  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function renderVillagers(game) {
    if (game.last && game.last.tray) {
      const spot = TRAY_SPOTS[game.last.tray];
      elder.lookAt(spot.x, spot.y - 6);
      adult.lookAt(spot.x, spot.y - 6);
      const out = outcomeFor(game, game.last.card);
      const expr = out && out.matches && game.last.tray === "ease" ? "content" : "curious";
      elder.setExpression(expr);
      adult.setExpression(expr);
    } else if (game.selected) {
      const placedTray = game.placed[game.selected];
      const spot = placedTray && TRAY_CARD_SPOTS[placedTray]
        ? TRAY_CARD_SPOTS[placedTray][game.selected]
        : (RACK_SPOTS[game.selected] || { x: 160, y: 155 });
      elder.lookAt(spot.x, spot.y - 4);
      adult.lookAt(spot.x, spot.y - 4);
      elder.setExpression("curious");
      adult.setExpression("curious");
    } else {
      elder.lookAt(160, 124);
      adult.lookAt(160, 124);
      const expr = allTried(game) ? "content" : "neutral";
      elder.setExpression(expr);
      adult.setExpression(expr);
    }
  }

  function render(game) {
    root.setAttribute("data-selected", game.selected || "");
    root.setAttribute("data-placed-count", String(placedCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    root.setAttribute("data-last-card", game.last ? game.last.card : "");
    root.setAttribute("data-last-tray", game.last && game.last.tray ? game.last.tray : "");
    for (const id of CARD_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const tray = game.placed[id];
      u.unit.setAttribute("data-tray", tray || "");
      u.cardBtn.setAttribute("aria-pressed", String(game.selected === id));
      u.stateSpan.textContent = tray ? text.placedState(trayLabelOf(tray)) : text.unplacedState;
      u.returnBtn.setAttribute("aria-disabled", String(!tray));
    }
    updateTokens(art.tokens, game);
    renderVillagers(game);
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
    if (prev === null) { setCaption(messageFor(null, game)); return; } // first paint: no announcement, no sound
    const msg = messageFor(prev, game);
    setCaption(msg);
    ctx.announce(msg);
    if (game.last && game.last !== prev.last && game.last.tray) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
      const out = outcomeFor(game, game.last.card);
      const reactName = out && out.matches && game.last.tray === "ease" ? "content" : "curious";
      elder.react(reactName);
      adult.react(reactName);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatches the same events) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function placeCard(card, tray) {
    const g = ctx.getState().game;
    const noop = g.placed[card] === tray ? text.alreadyPlaced(labelOf(card), trayLabelOf(tray)) : text.noSelected;
    act({ type: "PLACE", card, tray }, noop);
  }

  let drag = null, overTray = null, swallowClick = false;
  let dragOffs = [];
  const trayAt = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    for (const b of trayBtns) {
      const r = b.getBoundingClientRect();
      if (r.width > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return b;
    }
    return null;
  };
  const setOver = (b) => {
    if (b === overTray) return;
    if (overTray) overTray.classList.remove("is-over");
    overTray = b;
    if (b) b.classList.add("is-over");
    root.setAttribute("data-drag-over", b ? b.dataset.tray : "");
  };
  const clearDragVisual = (d) => {
    d.btn.classList.remove("is-dragging");
    d.btn.style.transform = "";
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
    if (!d.active) return; // a plain tap: the click handler selects the card
    swallowClick = true;
    if (cancelled) return;
    const b = trayAt(ev.clientX, ev.clientY);
    if (b) placeCard(d.card, b.dataset.tray);
    else act({ type: "SELECT", card: d.card }, text.alreadySelected(labelOf(d.card)));
  }
  function moveDrag(ev, fromMouse) {
    if (!drag) return;
    if (!fromMouse && drag.kind === "pointer" && ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      drag.btn.classList.add("is-dragging");
      root.setAttribute("data-dragging", "1");
    }
    drag.btn.style.transform = `translate(${dx}px, ${dy}px)`;
    setOver(trayAt(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the card's (lagging) rect mid-drag.
  // Both event families are accepted while a drag is live, whichever won the press: engines
  // differ in whether a mouse drag arrives as pointer events, mouse events, or both (and in
  // their order), so locking the drag to the press's family could ignore every move and leave
  // data-dragging at "0" while lifted. A second family event for the same physical move just
  // recomputes the same transform/drop; the first up ends the drag and removes these listeners.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (drag) moveDrag(ev, false); });
    add("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
    add("mousemove", (ev) => { if (drag) moveDrag(ev, true); });
    add("mouseup", (ev) => { if (drag) endDrag(ev, false); });
  }
  function startDrag(cardId, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, card: cardId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of CARD_IDS) {
    const u = units.get(id);
    on(u.cardBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      act({ type: "SELECT", card: id }, text.alreadySelected(labelOf(id)));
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
    on(u.returnBtn, "click", () => act({ type: "RETURN", card: id }, text.nothingToReturn(labelOf(id))));
  }
  for (const b of trayBtns) {
    on(b, "click", () => {
      const g = ctx.getState().game;
      const tray = b.dataset.tray;
      const noop = !g.selected ? text.noSelected : text.alreadyPlaced(labelOf(g.selected), trayLabelOf(tray));
      act({ type: "PLACE", tray }, noop);
    });
  }
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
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
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      elder.dispose();
      adult.dispose();
      root.remove();
    },
  };
}
