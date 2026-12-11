// 亡者布施 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the offering on the table can also be
// dragged beside a card, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut table (現代改編／示意): cards on a table, no figures anywhere.
import scene, { beneficiaryRows, extras, text } from "../../content/scenes/dead.scene.mjs";
import { DEAD_CSS } from "./dead.style.mjs";
import { BENEFICIARIES, allTried, outcome, toneFor } from "./dead.mjs";
import { HOME, SVG_H, SVG_W, buildBackdrop, buildStageArt, tokenSpotFor } from "./dead.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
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
  const uid = "dead" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const rootAttrs = { class: "dead", "data-dead": "1", "data-beside": "", "data-outcome": "", "data-all": "0", "data-calm": "0", "data-comfort": "0" };
  for (const b of BENEFICIARIES) rootAttrs[`data-placed-${b}`] = "0";
  const root = el_(doc, "div", rootAttrs);
  const style = el_(doc, "style", { "data-dead-style": "1" });
  style.textContent = DEAD_CSS;
  const tag = el_(doc, "p", { class: "dead-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "dead-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "dead-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "dead-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "dead-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "dead-act", "data-act": act }, label);
  const placeButtons = {
    hell: mk("place-hell", text.placeHell, "dead-place"),
    animal: mk("place-animal", text.placeAnimal, "dead-place"),
    human: mk("place-human", text.placeHuman, "dead-place"),
    hungry: mk("place-hungry", text.placeHungry, "dead-place"),
    heaven: mk("place-heaven", text.placeHeaven, "dead-place"),
  };
  for (const b of BENEFICIARIES) placeButtons[b].setAttribute("aria-pressed", "false");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "dead-actions", role: "group", "aria-label": `${scene.verbLabel}：${BENEFICIARIES.map((b) => text.beneficiaries[b]).join("、")}` },
    ...BENEFICIARIES.map((b) => placeButtons[b]), bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutAll = el_(doc, "p", { "data-readout-all": "1" }, text.readoutAll);
  const readout = el_(doc, "section", { class: "dead-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutAll,
    el_(doc, "p", { class: "dead-note" }, text.readoutNote));

  const quoteCite = (q) => (q.witness && q.witness !== "claim"
    ? `（登錄摘要，非經文逐字）證據 ${q.witness}｜登錄欄位：${q.field}｜${text.witnessSource(extras.witnessLabels[q.witness])}`
    : `（登錄摘要，非經文逐字）命題 ${scene.claim}｜登錄欄位：${q.field}`);
  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, quoteCite(q))));
  for (const q of scene.claimQuotes || []) said.push(el_(doc, "blockquote", { "data-quote": "claim" }, q.snippet, el_(doc, "cite", null, quoteCite(q))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "dead-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "dead-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "dead-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));

  const bgLayers = [
    { el: artBg.querySelector('[data-layer="paper-wall"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-edge"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-floor"]'), depth: 0.55 },
    { el: art.far, depth: 0.3 },
    { el: art.mid, depth: 0.6 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  let dragging = false;
  let currentSpot = { ...HOME };

  function spotFor(game) {
    return game.beside ? tokenSpotFor(game.beside) : HOME;
  }

  function placeToken(game) {
    if (dragging) return;
    const to = spotFor(game);
    currentSpot = { ...to };
    put(art.gx, `translate(${(to.x - HOME.x).toFixed(1)}px,0px)`);
    put(art.gy, `translate(0px,${(to.y - HOME.y).toFixed(1)}px)`);
  }

  function renderReadout(game) {
    const rows = [];
    for (const b of BENEFICIARIES) {
      if (!game.tried[b]) continue;
      const kids = [el_(doc, "span", { class: "dead-rowname" }, text.beneficiaries[b])];
      for (const q of beneficiaryRows[b] || []) {
        kids.push(el_(doc, "blockquote", { "data-quote-for": b }, q.snippet,
          el_(doc, "cite", null, `（登錄摘要，非經文逐字）命題 ${scene.claim}｜登錄欄位：${q.field}`)));
      }
      rows.push(el_(doc, "li", { "data-row": b }, kids));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutAll.hidden = !allTried(game);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function anyTried(game) {
    return BENEFICIARIES.some((b) => game.tried[b]);
  }

  function messageFor(prev, game) {
    if (game.beside) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.place : "";
      return text.placedCaption(text.beneficiaries[game.beside]) + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (!anyTried(game)) return prev && anyTried(prev) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-beside", game.beside || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allTried(game) ? "1" : "0");
    for (const b of BENEFICIARIES) {
      root.setAttribute(`data-placed-${b}`, game.tried[b] ? "1" : "0");
      placeButtons[b].setAttribute("aria-pressed", String(game.beside === b));
    }
    bRetry.setAttribute("aria-disabled", String(game.beside === null));
    placeToken(game);
    renderReadout(game);
    const all = allTried(game);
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
    if (game.beside && game.beside !== prev.beside) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const place = (b) => act({ type: "PLACE", to: b }, text.alreadyPlaced(text.beneficiaries[b]));
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [
    ...BENEFICIARIES.map((b) => on(placeButtons[b], "click", () => place(b))),
    on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); placeButtons.hell.focus(); }),
  ];

  // ---- drag the offering beside a card (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible mat / card itself: hit-test the pointer (client coords)
  // against each element's own bounding box, so letterboxing, scaling and parallax shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const b of BENEFICIARIES) if (inside(art.mats[b])) return b;
    for (const b of BENEFICIARIES) if (inside(art.cards[b])) return b;
    return null;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (!dragging) return;
    dragging = false;
    for (const n of [art.gx, art.gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone) place(zone);
    placeToken(ctx.getState().game);
  }
  function moveDrag(ev) {
    if (!dragging || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    put(art.gx, `translate(${(nx - HOME.x).toFixed(1)}px,0px)`);
    put(art.gy, `translate(0px,${(ny - HOME.y).toFixed(1)}px)`);
  }
  function beginDrag(ev) {
    if (disposed || dragging) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragging = true;
    dragStart = { p, spot: { ...currentSpot } };
    try { art.gx.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the svg-level handlers below still finish the drag */ }
    for (const n of [art.gx, art.gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  offs.push(on(art.gx, "pointerdown", (ev) => beginDrag(ev)));
  offs.push(on(art.gx, "pointermove", (ev) => moveDrag(ev)));
  offs.push(on(art.gx, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(on(art.gx, "pointercancel", (ev) => endDrag(ev, true)));
  offs.push(on(art.gx, "lostpointercapture", (ev) => endDrag(ev, true)));
  // Forgiving grab: a stage press that lands on no token (e.g. it is still travelling
  // back after a retry) grabs the token when the press is within reach of where it sits.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragging) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - currentSpot.x, p.y - currentSpot.y) < 30) beginDrag(ev);
  }));
  offs.push(on(art.svg, "pointermove", (ev) => { if (dragging) moveDrag(ev); }));
  offs.push(on(art.svg, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(on(art.svg, "pointercancel", (ev) => endDrag(ev, true)));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
