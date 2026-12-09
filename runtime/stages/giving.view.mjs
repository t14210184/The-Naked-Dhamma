// 分給大家 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); tray portions can also be dragged to a
// person or to the own bowl, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/giving.scene.mjs";
import { GIVING_CSS } from "./giving.style.mjs";
import { RECIPIENTS, allGiven, bothTried, givenCount, outcome, toneFor } from "./giving.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const PEOPLE_X = { first: 44, second: 160, third: 276 };
const MAT_Y = 176;
const tokenSpots = RECIPIENTS.map((r, i) => ({
  home: { x: 176 + i * 18, y: 204 - (i === 1 ? 4 : 0) },
  given: { x: PEOPLE_X[r], y: 170 },
  hoard: { x: 260 + i * 11, y: 204 - (i === 1 ? 4 : 0) },
}));
const TRAY = { x: 194, y: 210 };
const OWN_BOWL = { x: 272, y: 208 };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 7 });
  defs.appendChild(grainPattern(doc, uid + "-grain", 21));
  svg.appendChild(defs);
  const grainId = uid + "-grain";
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky, sun, hills and two small pennants that sway gently
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 292, cy: 40, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 122 Q60 84 120 114 Q170 90 230 116 L230 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M150 124 Q220 88 290 112 Q320 100 332 116 L332 136 L150 136 Z"), shade(palette.moss, 0.1), { shadow: false }));
  for (const [x, flip] of [[96, 1], [224, -1]]) {
    far.appendChild(h(doc, "line", { x1: x, y1: 138, x2: x, y2: 104, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
    const flag = h(doc, "g", { class: "g-sway" });
    flag.appendChild(h(doc, "path", { d: `M${x} 104 q${20 * flip} 3 ${28 * flip} 10 q${-12 * flip} 3 ${-28 * flip} 8 Z`, fill: palette.terracotta }));
    far.appendChild(flag);
  }
  svg.appendChild(far);

  // ground
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 156 L0 156 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  // three people in a row, each with a mat in front; gentle sway on the inner group
  const mid = h(doc, "g", { "data-layer": "mid" });
  const robeColors = [palette.terracotta, palette.moss, shade(palette.terracotta, -0.18)];
  const mats = {};
  RECIPIENTS.forEach((r, i) => {
    const x = PEOPLE_X[r];
    const matEl = h(doc, "ellipse", { class: `g-mat g-mat-${r}`, "data-part": `mat-${r}`, cx: x, cy: MAT_Y, rx: 21, ry: 5.5 });
    mats[r] = matEl;
    mid.appendChild(matEl);
    const fig = h(doc, "g", { transform: `translate(${x} 158)` });
    const sway = h(doc, "g", { class: "g-sway" });
    sway.appendChild(piece(() => h(doc, "path", { d: "M-11 0 L-8 -30 Q0 -37 8 -30 L11 0 Z" }), robeColors[i]));
    sway.appendChild(h(doc, "path", { d: "M-7 -26 Q0 -20 7 -26", stroke: shade(robeColors[i], -0.35), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
    sway.appendChild(h(doc, "circle", { cx: 0, cy: -43, r: 8, fill: "#eac9a3" }));
    sway.appendChild(h(doc, "path", { d: "M-8 -46 Q0 -54 8 -46 Q4 -50 0 -50 Q-4 -50 -8 -46 Z", fill: "#4a3421" }));
    fig.appendChild(sway);
    mid.appendChild(fig);
  });
  svg.appendChild(mid);

  // tray (centre-front) and the own bowl (right)
  const tray = h(doc, "g", { "data-part": "tray" });
  tray.appendChild(piece(() => h(doc, "path", { d: "M158 212 L230 212 Q224 226 194 226 Q164 226 158 212 Z" }), shade(palette.terracotta, -0.08)));
  svg.appendChild(tray);
  const bowl = h(doc, "g", { "data-part": "own-bowl" });
  bowl.appendChild(piece(() => h(doc, "path", { d: "M252 206 L292 206 L286 222 Q272 228 258 222 Z" }), palette.moss));
  svg.appendChild(bowl);

  // the three portions on the tray; token i flies to recipient i when that person is given a portion
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  for (let i = 0; i < RECIPIENTS.length; i++) {
    const home = tokenSpots[i].home; // shapes are baked at the tray home, like salt's pile; put() moves them by (target-home)
    const gx = h(doc, "g", { class: "g-tx giving-token", "data-token": i });
    const gy = h(doc, "g", { class: "g-ty" });
    // invisible hit area: the whole token grabs reliably, wherever inside its box the pointer lands
    gy.appendChild(h(doc, "rect", { x: home.x - 16, y: home.y - 12, width: 32, height: 26, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 9} ${home.y + 2} L${home.x + 9} ${home.y + 2} Q${home.x + 7} ${home.y + 8} ${home.x} ${home.y + 8} Q${home.x - 7} ${home.y + 8} ${home.x - 9} ${home.y + 2} Z`, fill: palette.terracotta }));
    gy.appendChild(h(doc, "ellipse", { cx: home.x, cy: home.y - 1, rx: 8, ry: 4, fill: "#f7ead0" }));
    gy.appendChild(h(doc, "circle", { cx: home.x - 3, cy: home.y - 3, r: 1.4, fill: "#a97a3f" }));
    gy.appendChild(h(doc, "circle", { cx: home.x + 3, cy: home.y - 2, r: 1.4, fill: "#a97a3f" }));
    gx.appendChild(gy);
    tokens.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(tokens);
  return { svg, far, mid, tokens, parts, mats, bowl };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "giving" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "giving", "data-giving": "1", "data-mode": "", "data-outcome": "", "data-both": "0", "data-all": "0", "data-given-first": "0", "data-given-second": "0", "data-given-third": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-giving-style": "1" });
  style.textContent = GIVING_CSS;
  const tag = el_(doc, "p", { class: "giving-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "giving-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "giving-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "giving-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "giving-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "giving-act", "data-act": act }, label);
  const bFirst = mk("give-first", text.giveFirst, "giving-give");
  const bSecond = mk("give-second", text.giveSecond, "giving-give");
  const bThird = mk("give-third", text.giveThird, "giving-give");
  const bHoard = mk("hoard", text.hoard, "giving-give");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const giveButtons = { first: bFirst, second: bSecond, third: bThird };
  for (const b of [bFirst, bSecond, bThird, bHoard]) b.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "giving-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.giveFirst}、${text.giveSecond}、${text.giveThird}、${text.hoard}` }, bFirst, bSecond, bThird, bHoard, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutAll = el_(doc, "p", { "data-readout-all": "1" }, text.readoutAll);
  const readoutBoth = el_(doc, "p", { "data-readout-both": "1" }, text.readoutBoth);
  const readout = el_(doc, "section", { class: "giving-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutAll, readoutBoth,
    el_(doc, "p", { class: "giving-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, `（登錄摘要，非經文逐字）證據 ${q.witness}｜登錄欄位：${q.field}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "giving-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "giving-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "giving-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.05, x: 100, y: 210, seed: hashSeed("giving"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.tokens); // portions in flight are drawn above the person
  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.3 }, { el: art.mid, depth: 0.6 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    puppet.setReducedMotion(c);
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  let dragIdx = -1;
  const currentSpots = tokenSpots.map((s) => ({ ...s.home }));

  function targetSpot(i, game) {
    if (game.gifted[RECIPIENTS[i]]) return tokenSpots[i].given;
    if (game.mode === "hoarding") return tokenSpots[i].hoard;
    return tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < RECIPIENTS.length; i++) {
      if (i === dragIdx) continue;
      const from = tokenSpots[i].home;
      const to = targetSpot(i, game);
      currentSpots[i] = { ...to };
      const delay = `${i * 140}ms`;
      for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].gx, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    }
  }

  function renderReadout(game) {
    const rows = [];
    for (const r of RECIPIENTS) {
      if (!game.gifted[r]) continue;
      rows.push(el_(doc, "li", { "data-row": r }, text.readoutRow(text.people[r])));
    }
    if (game.mode === "hoarding") rows.push(el_(doc, "li", { "data-row": "own" }, text.readoutOwn));
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutAll.hidden = !allGiven(game);
    readoutBoth.hidden = !bothTried(game);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function newlyGifted(prev, game) {
    if (!prev) return null;
    for (const r of RECIPIENTS) if (game.gifted[r] && !prev.gifted[r]) return r;
    return null;
  }

  function messageFor(prev, game) {
    if (game.mode === "sharing") {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.give : "";
      const name = newlyGifted(prev, game);
      const base = name ? text.givenCaption(text.people[name]) : text.givenCaption(text.people[RECIPIENTS.find((r) => game.gifted[r])]);
      return base + sound + (allGiven(game) ? text.allGivenCaption : bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (game.mode === "hoarding") {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.hoard : "";
      return text.hoardCaption + sound + (bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.tried.sharing && !game.tried.hoarding) return prev && (prev.tried.sharing || prev.tried.hoarding) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-mode", game.mode || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothTried(game) ? "1" : "0");
    root.setAttribute("data-all", allGiven(game) ? "1" : "0");
    for (const r of RECIPIENTS) {
      root.setAttribute(`data-given-${r}`, game.gifted[r] ? "1" : "0");
      giveButtons[r].setAttribute("aria-pressed", String(game.gifted[r]));
    }
    bHoard.setAttribute("aria-pressed", String(game.mode === "hoarding"));
    bRetry.setAttribute("aria-disabled", String(game.mode === null));
    placeTokens(game);
    // the person: looks at who just received, at the own bowl when hoarding, else at the tray
    let target = TRAY;
    if (game.mode === "hoarding") target = OWN_BOWL;
    else if (game.mode === "sharing") {
      const r = RECIPIENTS.find((x) => game.gifted[x]);
      if (r) target = tokenSpots[RECIPIENTS.indexOf(r)].given;
    }
    puppet.lookAt(target.x, target.y - 6);
    puppet.setPose("rest");
    puppet.setExpression(game.mode === "sharing" ? "content" : game.mode === "hoarding" ? "curious" : game.tried.sharing || game.tried.hoarding ? "curious" : "neutral");
    renderReadout(game);
    const both = bothTried(game);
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
    if (game.mode && game.mode !== prev.mode) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (newlyGifted(prev, game)) puppet.react("content");
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const give = (r) => act({ type: "HAND_OUT", to: r }, text.alreadyGiven(text.people[r]));
  const hoardNoop = () => (givenCount(ctx.getState().game) > 0 ? text.hoardAfterGiven : text.alreadyHoard);
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [
    on(bFirst, "click", () => give("first")),
    on(bSecond, "click", () => give("second")),
    on(bThird, "click", () => give("third")),
    on(bHoard, "click", () => act({ type: "HOARD" }, hoardNoop())),
    on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); bFirst.focus(); }),
  ];

  // ---- drag a portion (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible mat / own bowl itself: hit-test the pointer (client coords)
  // against each element's own bounding box, so letterboxing, scaling and parallax shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const r of RECIPIENTS) if (inside(art.mats[r])) return { kind: "give", to: r };
    if (inside(art.bowl)) return { kind: "hoard" };
    return null;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    dragIdx = -1;
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    void dragStart; dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone && zone.kind === "give") give(zone.to);
    else if (zone && zone.kind === "hoard") act({ type: "HOARD" }, hoardNoop());
    // snap back (also after a successful dispatch the store update re-places every token)
    placeTokens(ctx.getState().game);
  }
  function moveDrag(i, ev) {
    if (dragIdx !== i || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    const from = tokenSpots[i].home;
    put(art.parts[i].gx, `translate(${(nx - from.x).toFixed(1)}px,0px)`);
    put(art.parts[i].gy, `translate(0px,${(ny - from.y).toFixed(1)}px)`);
  }
  function beginDrag(i, ev) {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragIdx = i;
    dragStart = { p, spot: { ...currentSpots[i] } };
    try { art.parts[i].gx.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the svg-level handlers below still finish the drag */ }
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  art.parts.forEach(({ gx }, i) => {
    offs.push(on(gx, "pointerdown", (ev) => beginDrag(i, ev)));
    offs.push(on(gx, "pointermove", (ev) => moveDrag(i, ev)));
    offs.push(on(gx, "pointerup", (ev) => endDrag(ev, false)));
    offs.push(on(gx, "pointercancel", (ev) => endDrag(ev, true)));
    offs.push(on(gx, "lostpointercapture", (ev) => endDrag(ev, true)));
  });
  // Forgiving grab: a stage press that lands on no token (e.g. the portion is still travelling
  // back after a retry) grabs the nearest portion within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < RECIPIENTS.length; i++) {
      const d = Math.hypot(p.x - currentSpots[i].x, p.y - currentSpots[i].y);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best >= 0) beginDrag(best, ev);
  }));
  // The drag also finishes when pointerup lands anywhere on the stage (not only with capture):
  // endDrag is guarded by dragIdx, so whichever handler runs first ends it, the rest no-op.
  offs.push(on(art.svg, "pointermove", (ev) => { if (dragIdx >= 0) moveDrag(dragIdx, ev); }));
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
      puppet.dispose();
      root.remove();
    },
  };
}
