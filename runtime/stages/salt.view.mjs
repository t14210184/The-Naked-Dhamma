// 鹽與水 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/salt.scene.mjs";
import { SALT_CSS } from "./salt.style.mjs";
import { CONTAINERS, WATER_UNITS, bothTried, concentration, outcome, toneFor } from "./salt.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const DISH = { x: 150, y: 224 };
const SPOTS = { dish: { x: 150, y: 222 }, cup: { x: 50, y: 192 }, river: { x: 262, y: 188 } };
const GRAINS = 14;
const WATER_CLEAR = "#9cc3c0", WATER_CLOUDY = "#e7dcbf";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// deterministic pseudo-positions for grains (no Math.random): each grain has a pile, cup and river spot
const grainSpots = Array.from({ length: GRAINS }, (_, i) => {
  const a = i * 2.399963; // golden angle
  const r = Math.sqrt((i + 0.5) / GRAINS);
  return {
    pile: { x: SPOTS.dish.x + Math.cos(a) * r * 11, y: SPOTS.dish.y - 3 - Math.abs(Math.sin(a)) * r * 6 },
    cup: { x: 34 + ((i * 37) % 33), y: 206 + ((i * 11) % 8) },
    river: { x: 214 + ((i * 53) % 96), y: 170 + ((i * 29) % 44) },
  };
});

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 4 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 21));
  defs.appendChild(h(doc, "clipPath", { id: uid + "-cupclip" }, h(doc, "path", { d: "M27 174 L73 174 L68 216 Q50 221 32 216 Z" })));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and sun (a flat disk, no glow)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 262, cy: 46, r: 16, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 128 Q40 76 92 112 Q130 84 176 118 L176 140 L-10 140 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M110 130 Q180 86 250 114 Q290 96 332 124 L332 142 L110 142 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);
  const mid = h(doc, "g", { "data-layer": "mid" });
  for (const [x, s] of [[20, 1], [58, 0.8], [96, 1.1], [222, 0.9], [296, 1.1]]) { // reeds on the far bank
    for (let k = -1; k <= 1; k++) mid.appendChild(h(doc, "path", { d: `M${x + k * 4} 142 Q${x + k * 6 + 3} ${142 - 20 * s} ${x + k * 9} ${142 - 28 * s}`, stroke: palette.moss, "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  svg.appendChild(mid);

  // ground (left) and the great river (right, wide and long)
  svg.appendChild(h(doc, "path", { d: "M0 138 L176 138 Q170 190 190 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L176 138 Q173 160 176 176 L0 176 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));
  const river = h(doc, "g", { "data-part": "river" });
  river.appendChild(h(doc, "path", { d: `M176 138 L${SVG_W} 118 L${SVG_W} ${SVG_H} L190 ${SVG_H} Q170 190 176 138 Z`, fill: WATER_CLEAR, filter: `url(#${fiberId})` }));
  river.appendChild(h(doc, "path", { d: `M176 138 L${SVG_W} 118 L${SVG_W} 132 L178 152 Z`, fill: shade(WATER_CLEAR, -0.12), opacity: "0.7" }));
  const flow = h(doc, "g", { class: "s-flow" });
  for (const [x, y, w] of [[200, 160, 40], [250, 172, 46], [214, 196, 44], [270, 210, 40], [300, 150, 34], [236, 228, 36], [196, 138, 30]]) {
    flow.appendChild(h(doc, "path", { d: `M${x} ${y} q${w / 4} -5 ${w / 2} 0 t${w / 2} 0`, stroke: shade(WATER_CLEAR, 0.45), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  river.appendChild(flow);
  const ripples = h(doc, "g", { class: "s-ripple s-flow2" });
  for (const [x, y] of [[226, 176], [262, 190], [292, 204], [238, 206], [276, 166]]) {
    ripples.appendChild(h(doc, "path", { d: `M${x} ${y} q12 -4 24 0`, stroke: "#ffffff", "stroke-width": "1.6", fill: "none", "stroke-linecap": "round", opacity: "0.8" }));
  }
  river.appendChild(ripples);
  svg.appendChild(river);
  // river bank edge piece
  svg.appendChild(piece(path("M171 138 Q166 180 186 240 L192 240 Q173 188 178 138 Z"), shade(palette.ochre, -0.15), { shadow: false, edgeWidth: 1.4 }));

  // cup of water (small): clay beaker, clipped water that can turn cloudy, settled salt
  const cup = h(doc, "g", { "data-part": "cup" });
  cup.appendChild(piece(path("M22 166 L78 166 L72 220 Q50 226 28 220 Z"), palette.terracotta));
  const water = h(doc, "g", { "clip-path": `url(#${uid}-cupclip)` });
  water.appendChild(h(doc, "rect", { class: "s-water", "data-part": "cup-water", x: 20, y: 177, width: 60, height: 46, fill: WATER_CLEAR }));
  const cloud = h(doc, "g", { class: "s-cloud", "data-part": "cup-cloud" });
  for (const [x, y, rx, ry] of [[38, 190, 12, 7], [58, 186, 11, 6], [48, 202, 15, 8], [34, 210, 9, 5], [64, 208, 10, 6], [50, 180, 13, 3.5]]) cloud.appendChild(h(doc, "ellipse", { cx: x, cy: y, rx, ry, fill: "#f4ecd2" }));
  water.appendChild(cloud);
  const crystals = h(doc, "g", { class: "s-crystal" });
  for (let i = 0; i < 9; i++) crystals.appendChild(h(doc, "rect", { x: 33 + i * 4.2, y: 211 + (i % 3), width: 3.2, height: 3.2, rx: 0.7, fill: "#fffdf4", stroke: "#cfc6ac", "stroke-width": "0.4" }));
  water.appendChild(crystals);
  cup.appendChild(water);
  cup.appendChild(h(doc, "ellipse", { cx: 50, cy: 175, rx: 24, ry: 3.4, fill: "none", stroke: shade(palette.terracotta, -0.3), "stroke-width": "1.2" }));
  cup.appendChild(piece(() => h(doc, "path", { d: "M78 176 Q92 178 90 192 Q88 204 74 206" , fill: "none"}), palette.terracotta, { shadow: false, edgeWidth: 1.2, grain: 0 }));
  svg.appendChild(cup);

  // salt dish with the single portion of salt (pile)
  const dish = h(doc, "g", { "data-part": "dish" });
  dish.appendChild(piece(path(`M${DISH.x - 22} ${DISH.y - 4} L${DISH.x + 22} ${DISH.y - 4} Q${DISH.x + 18} ${DISH.y + 8} ${DISH.x} ${DISH.y + 8} Q${DISH.x - 18} ${DISH.y + 8} ${DISH.x - 22} ${DISH.y - 4} Z`), shade(palette.terracotta, -0.08)));
  svg.appendChild(dish);
  const grains = h(doc, "g", { "data-part": "grains" });
  const parts = [];
  for (let i = 0; i < GRAINS; i++) {
    const gx = h(doc, "g", { class: "s-gx", "data-grain": i });
    const gy = h(doc, "g", { class: "s-gy" });
    const p0 = grainSpots[i].pile;
    gy.appendChild(h(doc, "rect", { x: p0.x - 2, y: p0.y - 2, width: 4.2, height: 4.2, rx: 0.9, fill: "#fffdf4", stroke: "#cfc6ac", "stroke-width": "0.5" }));
    gx.appendChild(gy);
    grains.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(grains);
  return { svg, far, mid, water: water.firstChild, parts, cloud, grains };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "salt" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "salt", "data-salt": "1", "data-container": "", "data-outcome": "", "data-both": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-salt-style": "1" });
  style.textContent = SALT_CSS;
  const tag = el_(doc, "p", { class: "salt-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "salt-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "salt-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "salt-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "salt-act", "data-act": act }, label);
  const bCup = mk("pour-cup", text.pourCup, "salt-pour");
  const bRiver = mk("pour-river", text.pourRiver, "salt-pour");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  bCup.setAttribute("aria-pressed", "false");
  bRiver.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "salt-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.pourCup}、${text.pourRiver}` }, bCup, bRiver, bRetry, bReset);

  const readoutSalt = el_(doc, "p", { "data-readout-salt": "1" }, text.readoutSalt);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutCompare = el_(doc, "p", { "data-readout-compare": "1" });
  const readout = el_(doc, "section", { class: "salt-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutSalt, readoutEmpty, readoutList, readoutCompare,
    el_(doc, "p", { class: "salt-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, "登錄摘要，不是經文原句｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "salt-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "salt-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.1, x: 150, y: 207, seed: hashSeed("salt"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.grains); // salt in flight is drawn above the person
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
  const nameOf = { cup: "小杯", river: "大河" };

  function placeGrains(container) {
    for (let i = 0; i < GRAINS; i++) {
      const p = grainSpots[i];
      const to = container ? p[container] : p.pile;
      const delay = `${i * 35}ms`;
      for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].gx, `translate(${(to.x - p.pile.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - p.pile.y).toFixed(1)}px)`);
      art.parts[i].gy.style.opacity = container === "river" ? "0.6" : "1";
    }
  }

  function renderReadout(game) {
    const rows = [];
    for (const c of CONTAINERS) {
      if (!game.tried[c]) continue;
      rows.push(el_(doc, "li", { "data-row": c }, text.readoutRow(nameOf[c], WATER_UNITS[c], String(concentration(c)))));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutSalt.hidden = rows.length === 0;
    readoutCompare.hidden = !bothTried(game);
    readoutCompare.textContent = bothTried(game) ? text.readoutCompare(String(concentration("cup") / concentration("river"))) : "";
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const c = game.container;
    if (c) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[c] : "";
      return (c === "cup" ? text.cupCaption : text.riverCaption) + sound + (bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.tried.cup && !game.tried.river) return prev && (prev.tried.cup || prev.tried.river) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const c = game.container;
    root.setAttribute("data-container", c || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothTried(game) ? "1" : "0");
    bCup.setAttribute("aria-pressed", String(c === "cup"));
    bRiver.setAttribute("aria-pressed", String(c === "river"));
    bRetry.setAttribute("aria-disabled", String(c === null));
    placeGrains(c);
    art.water.setAttribute("fill", c === "cup" ? WATER_CLOUDY : WATER_CLEAR);
    // the person: looks at what is happening; tastes the water; grimaces or drinks normally
    const target = SPOTS[c || "dish"];
    puppet.lookAt(target.x, target.y - 6);
    if (c === "cup") { puppet.setPose("drink", { liquid: WATER_CLOUDY }); puppet.setExpression("grimace"); }
    else if (c === "river") { puppet.setPose("drink", { liquid: WATER_CLEAR }); puppet.setExpression("content"); }
    else { puppet.setPose("rest"); puppet.setExpression(game.tried.cup || game.tried.river ? "curious" : "neutral"); }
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
    if (game.container && game.container !== prev.container) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
      puppet.react(game.container === "cup" ? "grimace" : "content");
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const on = (node, fn) => { node.addEventListener("click", fn); return () => node.removeEventListener("click", fn); };
  const offs = [
    on(bCup, () => act({ type: "POUR", into: "cup" }, text.alreadyCup)),
    on(bRiver, () => act({ type: "POUR", into: "river" }, text.alreadyRiver)),
    on(bRetry, () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bCup.focus(); }),
  ];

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
