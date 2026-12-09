// 真正的停下 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (plus one range slider with the same actions); the view never touches
// state, it only calls ctx.dispatch. The scene is a modern paper-cut illustration (現代改編／示意):
// not a reconstruction of any historical scene. Two timeline positions separate stopping the walk
// from stopping harm; past harm is shown as never going back.
import scene, { extras, text } from "../../content/scenes/angulimala.scene.mjs";
import { ANGULIMALA_CSS } from "./angulimala.style.mjs";
import { STATIONS, bothSeen, outcome, toneFor } from "./angulimala.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const SPOTS = { start: { x: 44, y: 196 }, walk: { x: 150, y: 196 }, harm: { x: 250, y: 196 } };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and sun (a flat disk, no glow)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 262, cy: 46, r: 16, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 128 Q40 76 92 112 Q130 84 176 118 L176 140 L-10 140 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M110 130 Q180 86 250 114 Q290 96 332 124 L332 142 L110 142 Z"), shade(palette.moss, 0.1), { shadow: false }));
  const drift = h(doc, "g", { class: "a-drift" });
  drift.appendChild(h(doc, "ellipse", { cx: 70, cy: 52, rx: 26, ry: 8, fill: "#fffaf0", opacity: "0.85" }));
  drift.appendChild(h(doc, "ellipse", { cx: 184, cy: 38, rx: 20, ry: 6.5, fill: "#fffaf0", opacity: "0.8" }));
  far.appendChild(drift);
  svg.appendChild(far);
  const mid = h(doc, "g", { "data-layer": "mid" });
  for (const [x, s] of [[20, 1], [58, 0.8], [96, 1.1], [222, 0.9], [296, 1.1]]) {
    for (let k = -1; k <= 1; k++) mid.appendChild(h(doc, "path", { d: `M${x + k * 4} 142 Q${x + k * 6 + 3} ${142 - 20 * s} ${x + k * 9} ${142 - 28 * s}`, stroke: palette.moss, "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  svg.appendChild(mid);

  // ground and the timeline path (a wide dirt band the figure walks along)
  svg.appendChild(h(doc, "path", { d: "M0 150 L320 150 L320 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 178 Q160 168 320 178 L320 216 Q160 206 0 216 Z", fill: shade(palette.ochre, 0.18), opacity: "0.6" }));
  svg.appendChild(h(doc, "path", { d: "M0 178 Q160 168 320 178", fill: "none", stroke: shade(palette.ochre, -0.25), "stroke-width": "2" }));

  // footprints: left part leads to the walk position; the rest appears only at the harm position
  const printsWalk = h(doc, "g", { "data-part": "prints-walk" });
  for (let i = 0; i < 7; i++) {
    const x = 30 + i * 17, y = i % 2 ? 200 : 191;
    printsWalk.appendChild(h(doc, "ellipse", { class: "a-print a-print-walk", cx: x, cy: y, rx: 5, ry: 2.8, fill: "#8a6d3b", opacity: "0.35", transform: `rotate(-12 ${x} ${y})` }));
  }
  const printsHarm = h(doc, "g", { "data-part": "prints-harm" });
  for (let i = 0; i < 5; i++) {
    const x = 172 + i * 17, y = i % 2 ? 200 : 191;
    printsHarm.appendChild(h(doc, "ellipse", { class: "a-print a-print-harm", cx: x, cy: y, rx: 5, ry: 2.8, fill: "#8a6d3b", transform: `rotate(-12 ${x} ${y})` }));
  }
  svg.appendChild(printsWalk);
  svg.appendChild(printsHarm);

  // start dot
  const startDot = h(doc, "g", { "data-part": "start" });
  startDot.appendChild(h(doc, "circle", { cx: SPOTS.start.x, cy: SPOTS.start.y, r: 8, fill: "#f1e6cc", stroke: shade(palette.ochre, -0.3), "stroke-width": "1.4" }));
  startDot.appendChild(h(doc, "circle", { cx: SPOTS.start.x, cy: SPOTS.start.y, r: 2.6, fill: shade(palette.ochre, -0.2) }));
  svg.appendChild(startDot);

  // walk position: two still bars (feet stopped)
  const walkMark = h(doc, "g", { "data-part": "marker-walk", class: "a-st a-st-walk", opacity: "0.55" });
  walkMark.appendChild(h(doc, "circle", { class: "a-disc", cx: SPOTS.walk.x, cy: SPOTS.walk.y, r: 13, fill: "#f1e6cc", stroke: shade(palette.terracotta, -0.1), "stroke-width": "1.6" }));
  walkMark.appendChild(h(doc, "rect", { x: SPOTS.walk.x - 6, y: SPOTS.walk.y - 6, width: 3.6, height: 12, rx: 1.4, fill: shade(palette.terracotta, -0.15) }));
  walkMark.appendChild(h(doc, "rect", { x: SPOTS.walk.x + 2.4, y: SPOTS.walk.y - 6, width: 3.6, height: 12, rx: 1.4, fill: shade(palette.terracotta, -0.15) }));
  svg.appendChild(walkMark);

  // harm position: two lowered hands (simple rounded shapes, hands down and empty)
  const harmMark = h(doc, "g", { "data-part": "marker-harm", class: "a-st a-st-harm", opacity: "0.55" });
  harmMark.appendChild(h(doc, "circle", { class: "a-disc", cx: SPOTS.harm.x, cy: SPOTS.harm.y, r: 13, fill: "#f1e6cc", stroke: shade(palette.moss, -0.05), "stroke-width": "1.6" }));
  for (const s of [-1, 1]) {
    harmMark.appendChild(h(doc, "path", { d: `M${SPOTS.harm.x + s * 7} ${SPOTS.harm.y - 5} q${-s * 3} 6 0 10`, fill: "none", stroke: shade(palette.moss, -0.2), "stroke-width": "2.4", "stroke-linecap": "round" }));
    harmMark.appendChild(h(doc, "ellipse", { cx: SPOTS.harm.x + s * 7, cy: SPOTS.harm.y + 5, rx: 3.4, ry: 2.6, fill: shade(palette.moss, -0.05) }));
  }
  svg.appendChild(harmMark);

  // moving position dot (drawn around x=0, y=196; the view translates it along the path)
  const marker = h(doc, "g", { class: "a-marker", "data-part": "marker" });
  marker.appendChild(h(doc, "circle", { cx: 0, cy: SPOTS.start.y, r: 6, fill: palette.terracotta, stroke: "#f4ecd8", "stroke-width": "1.6" }));
  svg.appendChild(marker);

  return { svg, far, mid, marker };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "angulimala" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "angulimala", "data-angulimala": "1", "data-station": "", "data-outcome": "", "data-both": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-angulimala-style": "1" });
  style.textContent = ANGULIMALA_CSS;
  const tag = el_(doc, "p", { class: "angulimala-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "angulimala-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "angulimala-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "angulimala-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "angulimala-act", "data-act": act }, label);
  const bWalk = mk("move-walk", text.moveWalk, "angulimala-move");
  const bHarm = mk("move-harm", text.moveHarm, "angulimala-move");
  const bBack = mk("back", text.back);
  const bReset = mk("reset", text.reset);
  bWalk.setAttribute("aria-pressed", "false");
  bHarm.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "angulimala-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.moveWalk}、${text.moveHarm}` }, bWalk, bHarm, bBack, bReset);

  const sliderId = uid + "-timeline";
  const slider = el_(doc, "input", { id: sliderId, type: "range", min: "0", max: "2", step: "1", value: "0", "data-timeline": "1", "aria-label": `${text.timelineLabel}：${text.startLabel}、${text.walkLabel}、${text.harmLabel}` });
  const timeline = el_(doc, "div", { class: "angulimala-timeline" },
    el_(doc, "label", { for: sliderId }, text.timelineLabel), slider,
    el_(doc, "p", { class: "angulimala-note" }, text.timelineHint));

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutCompare = el_(doc, "p", { "data-readout-compare": "1" });
  const readout = el_(doc, "section", { class: "angulimala-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutCompare,
    el_(doc, "p", { class: "angulimala-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness },
    q.snippet,
    el_(doc, "cite", null, `（登錄摘要，非經文逐字）｜命題 ${scene.claim}｜證據 ${q.witness}｜欄位 ${q.field}｜` + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "angulimala-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "angulimala-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, timeline, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.05, x: 160, y: 210, seed: hashSeed("angulimala"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.marker); // the position dot travels above the figure's feet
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
  const stationIndex = (s) => (s === "walk" ? 1 : s === "harm" ? 2 : 0);
  const rowText = { walk: text.walkRow, harm: text.harmRow };

  function renderReadout(game) {
    const rows = [];
    for (const s of STATIONS) {
      if (!game.seen[s]) continue;
      rows.push(el_(doc, "li", { "data-row": s }, rowText[s]));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutCompare.hidden = !bothSeen(game);
    readoutCompare.textContent = bothSeen(game) ? text.readoutCompare : "";
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const s = game.station;
    if (s) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[s] : "";
      return (s === "walk" ? text.walkCaption : text.harmCaption) + sound + (bothSeen(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.seen.walk && !game.seen.harm) return prev && (prev.seen.walk || prev.seen.harm) ? text.resetCaption : text.startCaption;
    return text.backCaption;
  }

  function render(game) {
    const s = game.station;
    root.setAttribute("data-station", s || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothSeen(game) ? "1" : "0");
    bWalk.setAttribute("aria-pressed", String(s === "walk"));
    bHarm.setAttribute("aria-pressed", String(s === "harm"));
    bBack.setAttribute("aria-disabled", String(s === null));
    slider.value = String(stationIndex(s));
    slider.setAttribute("aria-valuetext", s === "walk" ? text.walkLabel : s === "harm" ? text.harmLabel : text.startLabel);
    const target = s ? SPOTS[s] : SPOTS.start;
    put(art.marker, `translate(${target.x}px,0px)`);
    // the figure: looks along the path; puzzled at feet-stopped, calm at harm-ceased
    puppet.lookAt(target.x, target.y - 10);
    puppet.setPose("rest");
    if (s === "walk") puppet.setExpression("curious");
    else if (s === "harm") puppet.setExpression("content");
    else puppet.setExpression(game.seen.walk || game.seen.harm ? "curious" : "neutral");
    renderReadout(game);
    const both = bothSeen(game);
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
    if (game.station && game.station !== prev.station) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
      puppet.react(game.station === "walk" ? "curious" : "content");
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; slider drag and arrows do the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) {
      slider.value = String(stationIndex(before.station));
      setCaption(noop);
      ctx.announce(noop);
    }
  }
  const onSlider = () => {
    if (slider.value === "1") act({ type: "MOVE", to: "walk" }, text.alreadyWalk);
    else if (slider.value === "2") act({ type: "MOVE", to: "harm" }, text.alreadyHarm);
    else act({ type: "BACK" }, text.nothingToBack);
  };
  slider.addEventListener("input", onSlider);
  const on = (node, fn) => { node.addEventListener("click", fn); return () => node.removeEventListener("click", fn); };
  const offs = [
    on(bWalk, () => act({ type: "MOVE", to: "walk" }, text.alreadyWalk)),
    on(bHarm, () => act({ type: "MOVE", to: "harm" }, text.alreadyHarm)),
    on(bBack, () => act({ type: "BACK" }, text.nothingToBack)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bWalk.focus(); }),
  ];

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const off of offs) off();
      slider.removeEventListener("input", onSlider);
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      parallax.dispose();
      puppet.dispose();
      root.remove();
    },
  };
}
