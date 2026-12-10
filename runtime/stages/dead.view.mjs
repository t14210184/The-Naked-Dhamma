// 亡者布施 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the offering on the table can also be
// dragged beside a card, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut table (現代改編／示意): cards on a table, no figures anywhere.
import scene, { beneficiaryRows, extras, text } from "../../content/scenes/dead.scene.mjs";
import { DEAD_CSS } from "./dead.style.mjs";
import { BENEFICIARIES, allTried, outcome, toneFor } from "./dead.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CARD_X = { hell: 36, animal: 94, human: 152, hungry: 210, heaven: 268 };
const MAT_Y = 194;
const HOME = { x: 160, y: 216 };
const tokenSpotFor = (b) => ({ x: CARD_X[b], y: 188 });

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 9 });
  defs.appendChild(grainPattern(doc, uid + "-grain", 21));
  svg.appendChild(defs);
  const grainId = uid + "-grain";
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and sun (a flat disk, no glow), hills, and a small sprig swaying on the table edge
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 292, cy: 40, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 122 Q60 84 120 114 Q170 90 230 116 L230 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M150 124 Q220 88 290 112 Q320 100 332 116 L332 136 L150 136 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // the table the cards stand on
  svg.appendChild(h(doc, "path", { d: "M0 176 L332 176 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 176 L332 176 L332 188 L0 188 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  const mid = h(doc, "g", { "data-layer": "mid" });
  const sprigWrap = h(doc, "g", { transform: "translate(306 176)" });
  const sprig = h(doc, "g", { class: "d-sway" });
  sprig.appendChild(h(doc, "path", { d: "M0 0 Q-2 -14 -8 -20", stroke: palette.moss, "stroke-width": "2.4", fill: "none", "stroke-linecap": "round" }));
  sprig.appendChild(h(doc, "ellipse", { cx: -9, cy: -21, rx: 5, ry: 3, fill: palette.moss, transform: "rotate(30 -9 -21)" }));
  sprig.appendChild(h(doc, "ellipse", { cx: -2, cy: -15, rx: 4.4, ry: 2.6, fill: shade(palette.moss, 0.2), transform: "rotate(60 -2 -15)" }));
  sprigWrap.appendChild(sprig);
  mid.appendChild(sprigWrap);

  // five plain cards on the table, each with one abstract mark; a mat lies in front of each card
  const cards = {}, mats = {};
  const marks = {
    hell: (x, y) => h(doc, "path", { d: `M${x - 10} ${y - 7} L${x + 10} ${y - 7} L${x} ${y + 10} Z`, fill: palette.terracotta }),
    animal: (x, y) => h(doc, "circle", { cx: x, cy: y, r: 9, fill: palette.moss }),
    human: (x, y) => h(doc, "rect", { x: x - 9, y: y - 9, width: 18, height: 18, rx: 2, fill: shade(palette.terracotta, -0.15) }),
    hungry: (x, y) => h(doc, "path", { d: `M${x - 9} ${y + 10} L${x - 9} ${y - 3} Q${x} ${y - 12} ${x + 9} ${y - 3} L${x + 9} ${y + 10} Z`, fill: "none", stroke: palette.moss, "stroke-width": "2.4" }),
    heaven: (x, y) => {
      const t = h(doc, "text", { x, y: y + 8, "text-anchor": "middle", "font-size": "20", fill: shade(palette.terracotta, -0.25), "font-family": "inherit" });
      t.appendChild(doc.createTextNode("?"));
      return t;
    },
  };
  for (const b of BENEFICIARIES) {
    const x = CARD_X[b];
    const matEl = h(doc, "ellipse", { class: `d-mat d-mat-${b}`, "data-part": `mat-${b}`, cx: x, cy: MAT_Y, rx: 21, ry: 6 });
    mats[b] = matEl;
    mid.appendChild(matEl);
    const card = h(doc, "g", { "data-part": `card-${b}` });
    card.appendChild(h(doc, "rect", { class: `d-card d-card-${b}`, "data-part": `card-face-${b}`, x: x - 22, y: 112, width: 44, height: 64, rx: 5 }));
    card.appendChild(marks[b](x, 138));
    card.appendChild(h(doc, "rect", { x: x - 22, y: 164, width: 44, height: 5, fill: shade(palette.ochre, -0.1), opacity: "0.6" }));
    cards[b] = card;
    mid.appendChild(card);
  }
  svg.appendChild(mid);

  // shallow dish at the front of the table, holding the one offering
  const dish = h(doc, "g", { "data-part": "dish" });
  dish.appendChild(piece(() => h(doc, "path", { d: `M${HOME.x - 24} ${HOME.y + 2} L${HOME.x + 24} ${HOME.y + 2} Q${HOME.x + 18} ${HOME.y + 13} ${HOME.x} ${HOME.y + 13} Q${HOME.x - 18} ${HOME.y + 13} ${HOME.x - 24} ${HOME.y + 2} Z` }), shade(palette.terracotta, -0.08)));
  svg.appendChild(dish);

  // the one offering: a small tied parcel, baked at its home spot like the grains in the salt scene
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const gx = h(doc, "g", { class: "d-tx dead-token", "data-token": "0" });
  const gy = h(doc, "g", { class: "d-ty" });
  gy.appendChild(h(doc, "rect", { x: HOME.x - 17, y: HOME.y - 13, width: 34, height: 28, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  gy.appendChild(h(doc, "rect", { x: HOME.x - 11, y: HOME.y - 6, width: 22, height: 15, rx: 3, fill: palette.terracotta }));
  gy.appendChild(h(doc, "ellipse", { cx: HOME.x, cy: HOME.y - 6, rx: 10, ry: 3.4, fill: "#f7ead0" }));
  gy.appendChild(h(doc, "path", { d: `M${HOME.x} ${HOME.y - 9} L${HOME.x} ${HOME.y + 9}`, stroke: "#f7ead0", "stroke-width": "2" }));
  gy.appendChild(h(doc, "path", { d: `M${HOME.x - 11} ${HOME.y + 2} L${HOME.x + 11} ${HOME.y + 2}`, stroke: "#f7ead0", "stroke-width": "1.4" }));
  gx.appendChild(gy);
  tokens.appendChild(gx);
  svg.appendChild(tokens);
  return { svg, far, mid, tokens, gx, gy, mats, cards };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "dead" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const rootAttrs = { class: "dead", "data-dead": "1", "data-beside": "", "data-outcome": "", "data-all": "0", "data-calm": "0" };
  for (const b of BENEFICIARIES) rootAttrs[`data-placed-${b}`] = "0";
  const root = el_(doc, "div", rootAttrs);
  const style = el_(doc, "style", { "data-dead-style": "1" });
  style.textContent = DEAD_CSS;
  const tag = el_(doc, "p", { class: "dead-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "dead-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "dead-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "dead-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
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

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.3 }, { el: art.mid, depth: 0.6 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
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
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
