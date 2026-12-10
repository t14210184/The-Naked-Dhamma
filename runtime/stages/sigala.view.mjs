// 善生禮六方 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap, Enter and Space all work; there is no drag-only action, so every
// action has a tap alternative); the view never touches state, it only calls ctx.dispatch.
// One verb: bow toward a direction. The duties panel shows only the currently chosen witness's two duty
// texts for that relationship, each captioned with its claim/evidence ID, registry field and locator
// （登錄摘要，非經文逐字）; the three witnesses' lists are kept separate and never merged.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { duties, extras, relationLabels, text } from "../../content/scenes/sigala.scene.mjs";
import { SIGALA_CSS } from "./sigala.style.mjs";
import { KEYS, WITNESSES, allSeen, countSeen, outcome, toneFor } from "./sigala.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, mix, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const CENTER = { x: 160, y: 120 };
// 示意 positions for the six direction words (fixed by word; which relationship sits at 北方/下方
// differs between witnesses and is set from the registry data at render time).
const POS = {
  "上方": { x: 160, y: 34 },
  "東方": { x: 242, y: 74 },
  "南方": { x: 242, y: 168 },
  "下方": { x: 160, y: 214 },
  "西方": { x: 78, y: 168 },
  "北方": { x: 78, y: 74 },
};
const WORDS = Object.freeze(["上方", "東方", "南方", "下方", "西方", "北方"]);

const dutyByKey = new Map(duties.map((d) => [`${d.witness}|${d.key}`, d]));
const dutyFor = (witness, key) => dutyByKey.get(`${witness}|${key}`) || null;

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { class: "sigala-art", viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 4 });
  const grainId = uid + "-grain";
  const woodGrainId = uid + "-woodgrain";
  defs.appendChild(grainPattern(doc, grainId, 21));
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(palette.ochre, -0.52)));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const woodPiece = (build, color, o) => paperPiece(doc, build, color, { grainId: woodGrainId, ...o });
  const path = (d) => () => h(doc, "path", { d });
  const rect = (x, y, w, hh, rx) => () => h(doc, "rect", { x, y, width: w, height: hh, rx });
  const woodDark = shade(palette.ochre, -0.38);
  const woodMid = shade(palette.ochre, -0.22);
  const thatchDeep = mix(palette.ochre, palette.straw, 0.45);
  const thatchLight = mix(palette.straw, palette.ochre, 0.32);

  // Fixed back sheet: sky paper, a flat cut-paper sun disk (no glow), drifting cut-paper
  // clouds and two overlapping hill crests. Decorative scenery only (示意), aria-hidden.
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: "#efdcae", filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: "#f4e6bf", opacity: "0.68" }));
  const far = h(doc, "g", { "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(() => h(doc, "circle", { cx: 262, cy: 42, r: 15 }), "#f6e9bf", { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "s-drift", "data-part": "clouds" });
  for (const [x, y, rx, ry] of [[56, 44, 24, 7], [180, 30, 18, 6], [286, 66, 20, 6]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx: x, cy: y, rx, ry }), "#fff6da", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  far.appendChild(clouds);
  far.appendChild(piece(path("M-10 128 Q60 84 124 112 Q180 88 240 116 Q290 100 332 124 L332 142 L-10 142 Z"), shade(palette.moss, 0.25), { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  far.appendChild(piece(path("M188 124 Q252 94 332 118 L332 142 L188 142 Z"), shade(palette.moss, 0.14), { shadow: false, edgeWidth: 1.6, grain: 0.22 }));
  svg.appendChild(far);

  // Mid layer: nearer hill band, a thatched timber shelter edge at the top-left corner,
  // two cut-paper trees and short timber fences at the side edges. Every prop sits clear
  // of the centre figure and of the six marker discs; nothing here depicts an event,
  // a person or a duty from any witness (background scenery only, 示意).
  const mid = h(doc, "g", { "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(piece(path("M-10 142 Q80 112 160 134 Q240 114 332 140 L332 158 L-10 158 Z"), shade(palette.moss, 0.05), { shadow: false, edgeWidth: 1.8, grain: 0.26 }));
  const shelter = h(doc, "g", { "data-part": "thatch-shelter", "aria-hidden": "true" });
  shelter.appendChild(woodPiece(rect(12, 20, 6.5, 130, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(woodPiece(rect(-8, 17, 108, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  shelter.appendChild(piece(path("M-8 -4 L106 -4 L100 22 L82 17 L66 23 L50 16 L34 23 L18 17 L-8 22 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(path("M-8 -4 L96 -4 L90 14 L74 10 L58 15 L42 10 L26 15 L10 10 L-8 14 Z"), thatchLight, { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [10, 26, 42, 58, 74, 90]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 17`, stroke: shade(palette.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  shelter.appendChild(h(doc, "path", { d: "M9 18 L20 24 M20 18 L9 24", stroke: palette.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  mid.appendChild(shelter);
  const sideProps = h(doc, "g", { "data-part": "trees-fence", "aria-hidden": "true" });
  for (const fx of [2, 274]) {
    sideProps.appendChild(woodPiece(rect(fx + 4, 150, 5, 20, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.26 }));
    sideProps.appendChild(woodPiece(rect(fx + 30, 152, 5, 18, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.26 }));
    sideProps.appendChild(woodPiece(rect(fx, 156, 44, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.26 }));
    sideProps.appendChild(woodPiece(rect(fx, 165, 44, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.26 }));
  }
  for (const [tx, ty] of [[36, 152], [286, 148]]) {
    sideProps.appendChild(woodPiece(path(`M${tx - 2} ${ty} L${tx - 1} ${ty - 18} L${tx + 1} ${ty - 18} L${tx + 2} ${ty} Z`), woodDark, { shadow: false, edgeWidth: 1.3, grain: 0.24 }));
    sideProps.appendChild(piece(() => h(doc, "ellipse", { cx: tx, cy: ty - 26, rx: 17, ry: 12 }), shade(palette.moss, -0.05), { edgeWidth: 1.6, grain: 0.24 }));
    sideProps.appendChild(piece(() => h(doc, "ellipse", { cx: tx - 10, cy: ty - 34, rx: 10, ry: 7 }), shade(palette.moss, 0.08), { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
    sideProps.appendChild(piece(() => h(doc, "ellipse", { cx: tx + 9, cy: ty - 30, rx: 9, ry: 6 }), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
  }
  for (const [gx, gy] of [[20, 172], [58, 170], [262, 170], [300, 172]]) {
    sideProps.appendChild(piece(path(`M${gx - 5} ${gy} L${gx - 3} ${gy - 11} L${gx - 1} ${gy - 3} L${gx + 1} ${gy - 13} L${gx + 3} ${gy - 3} L${gx + 5} ${gy - 10} L${gx + 5} ${gy} Z`), shade(palette.moss, -0.12), { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
  }
  mid.appendChild(sideProps);
  svg.appendChild(mid);

  // Foreground: rammed-earth yard with a swept central clearing under the figure (the
  // clearing is the diagram ground, not a depicted place), contour lines, cut-paper
  // stones and reed tufts at the bottom corners.
  const ground = h(doc, "g", { "data-layer": "ground", "data-part": "earth-ground", "aria-hidden": "true" });
  ground.appendChild(piece(path("M-8 192 Q160 174 328 192 L328 248 L-8 248 Z"), palette.ochre, { shadow: false, edgeWidth: 1.8, grain: 0.3 }));
  ground.appendChild(piece(() => h(doc, "ellipse", { cx: 160, cy: 192, rx: 118, ry: 29 }), mix(palette.ochre, palette.straw, 0.3), { shadow: false, edgeWidth: 1.6, grain: 0.28 }));
  ground.appendChild(h(doc, "path", { d: "M16 218 Q100 212 176 218 M196 230 Q252 226 304 232 M24 204 Q80 200 128 204", stroke: shade(palette.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [sx, sy, rx, ry] of [[58, 214, 9, 4], [268, 222, 10, 4], [210, 229, 7, 3], [96, 226, 6, 3]]) {
    ground.appendChild(piece(() => h(doc, "ellipse", { cx: sx, cy: sy, rx, ry }), "#9d8c73", { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  }
  for (const gx of [26, 294]) {
    ground.appendChild(piece(path(`M${gx - 6} 238 L${gx - 4} 224 L${gx - 1} 233 L${gx + 1} 221 L${gx + 3} 233 L${gx + 6} 225 L${gx + 6} 238 Z`), shade(palette.moss, -0.15), { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
  }
  svg.appendChild(ground);

  // the six-direction ring (示意): connector lines from the centre, one marker per direction word
  svg.appendChild(h(doc, "circle", { cx: CENTER.x, cy: CENTER.y, r: 94, fill: "none", stroke: shade(palette.ochre, -0.25), "stroke-width": "1.5", "stroke-dasharray": "4 5", opacity: "0.75", "data-part": "ring" }));
  const links = {};
  for (const word of WORDS) {
    const p = POS[word];
    const line = h(doc, "line", { class: "s-link", "data-for": word, "data-active": "0", x1: CENTER.x, y1: CENTER.y, x2: p.x, y2: p.y, stroke: palette.terracotta, "stroke-width": "2.5", "stroke-linecap": "round" });
    svg.appendChild(line);
    links[word] = line;
  }
  const markers = {};
  for (const word of WORDS) {
    const p = POS[word];
    const g = h(doc, "g", { "data-marker": word, "data-direction-word": word, "data-active": "0", "data-seen": "0" });
    // The dot is the label's rendered background: CSS (sigala.style.mjs) fills it opaquely
    // from theme variables and pairs the text fill with it in both states and themes --
    // inactive: --s-ink on --s-surface; active: --s-on-accent on --s-accent. No fill or
    // opacity transition, so the pair never blends through a low-contrast midpoint.
    g.appendChild(h(doc, "circle", { class: "s-marker-dot", cx: p.x, cy: p.y, r: 16, fill: "#fffaf0", "fill-opacity": "1", stroke: palette.terracotta, "stroke-width": "2" }));
    const t = h(doc, "text", { class: "s-marker-text", x: p.x, y: p.y + 4, "text-anchor": "middle", "font-size": "12" });
    t.appendChild(doc.createTextNode(word));
    g.appendChild(t);
    g.appendChild(h(doc, "circle", { class: "s-seen-dot", cx: p.x + 13, cy: p.y - 13, r: 4, fill: palette.moss }));
    svg.appendChild(g);
    markers[word] = g;
  }
  return { svg, far, mid, links, markers };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "sigala" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "sigala", "data-sigala": "1", "data-witness": "", "data-direction": "", "data-outcome": "", "data-all": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-sigala-style": "1" });
  style.textContent = SIGALA_CSS;
  const tag = el_(doc, "p", { class: "sigala-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "sigala-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "sigala-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "sigala-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "sigala-act", "data-act": act }, label);

  const witnessLabel = el_(doc, "p", { class: "sigala-note" }, text.chooseWitness);
  const bWitness = {};
  for (const w of WITNESSES) {
    bWitness[w] = mk(`witness-${w}`, extras.witnessLabels[w], "sigala-witness");
    bWitness[w].setAttribute("aria-pressed", "false");
  }
  const witnesses = el_(doc, "div", { class: "sigala-witnesses", role: "group", "aria-label": text.chooseWitness }, ...WITNESSES.map((w) => bWitness[w]));

  const bBow = {};
  for (const k of KEYS) {
    bBow[k] = mk(`bow-${k}`, "", "sigala-bow");
    bBow[k].setAttribute("aria-pressed", "false");
  }
  const bRest = mk("rest", text.rest);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "sigala-actions", role: "group", "aria-label": `${scene.verbLabel}：${KEYS.map((k) => relationLabels[k]).join("、")}` }, ...KEYS.map((k) => bBow[k]), bRest, bReset);

  const dutiesEmpty = el_(doc, "p", { "data-duties-empty": "1" }, text.dutiesEmpty);
  const dutyHeading = el_(doc, "p", { "data-duty-heading": "1" });
  const dutySpans = [el_(doc, "span", { "data-duty-text": "0" }), el_(doc, "span", { "data-duty-text": "1" })];
  const dutyCites = [el_(doc, "cite", { "data-duty-caption": "0" }), el_(doc, "cite", { "data-duty-caption": "1" })];
  const dutySide = (i) => el_(doc, "blockquote", { "data-duty-side": String(i) },
    el_(doc, "strong", null, (i === 0 ? text.sideA : text.sideB) + "："), dutySpans[i], dutyCites[i]);
  const dutiesBody = el_(doc, "div", { "data-duties-body": "1", hidden: "" }, dutyHeading, dutySide(0), dutySide(1));
  const seenEmpty = el_(doc, "p", { "data-seen-empty": "1" }, text.seenEmpty);
  const seenList = el_(doc, "ul", { "data-seen-list": "1" });
  const dutiesPanel = el_(doc, "section", { class: "sigala-duties", "aria-label": text.dutiesTitle, "data-duties": "1" },
    el_(doc, "h3", null, text.dutiesTitle), dutiesEmpty, dutiesBody,
    el_(doc, "h3", null, text.seenTitle), seenEmpty, seenList,
    el_(doc, "p", { class: "sigala-note" }, text.dutiesNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.quoteCaption(scene.claim, q.witness, q.field, extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "sigala-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "sigala-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, witnessLabel, witnesses, actions, dutiesPanel, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 0.8, x: 160, y: 172, seed: hashSeed("sigala"), reducedMotion: calm(), doc });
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
  const totalSeen = (game) => WITNESSES.reduce((n, w) => n + countSeen(game, w), 0);

  function renderDuties(game) {
    const key = game.directionKey;
    const duty = key ? dutyFor(game.witness, key) : null;
    dutiesEmpty.hidden = !!duty;
    dutiesBody.hidden = !duty;
    if (duty) {
      dutyHeading.textContent = text.dutyHeading(duty.direction, relationLabels[duty.key]);
      for (let i = 0; i < 2; i++) {
        dutySpans[i].textContent = duty.texts[i];
        dutyCites[i].textContent = text.dutyCaption(scene.claim, duty.witness, duty.locator);
      }
    }
    const rows = [];
    for (const k of KEYS) {
      if (!game.seen[game.witness][k]) continue;
      const d = dutyFor(game.witness, k);
      rows.push(el_(doc, "li", { "data-row": k }, text.seenRow(d.direction, relationLabels[k])));
    }
    seenList.replaceChildren(...rows);
    seenEmpty.hidden = rows.length > 0;
    seenList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const key = game.directionKey;
    const duty = key ? dutyFor(game.witness, key) : null;
    const freshBow = !!duty && (!prev || prev.directionKey !== key);
    const sound = freshBow && ctx.audio && ctx.audio.enabled ? text.sound.bow : "";
    if (prev && prev.witness !== game.witness) return text.witnessCaption(extras.witnessLabels[game.witness]) + (duty ? text.directionCaption(duty.direction, relationLabels[duty.key]) : "");
    if (duty) return text.directionCaption(duty.direction, relationLabels[duty.key]) + sound + (allSeen(game) ? text.allCaption : text.tryOther);
    if (totalSeen(game) === 0) return prev && totalSeen(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.restCaption;
  }

  function render(game) {
    const key = game.directionKey;
    const duty = key ? dutyFor(game.witness, key) : null;
    root.setAttribute("data-witness", game.witness);
    root.setAttribute("data-direction", key || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allSeen(game) ? "1" : "0");
    for (const w of WITNESSES) bWitness[w].setAttribute("aria-pressed", String(w === game.witness));
    for (const k of KEYS) {
      const d = dutyFor(game.witness, k);
      bBow[k].textContent = text.bowLabel(d.direction, relationLabels[k]);
      bBow[k].setAttribute("aria-pressed", String(k === key));
    }
    // Rest stays operable at the centre (it announces why there is nothing to do), so it must not carry
    // aria-disabled: that state is treated as disabled for clicking. Dim it with data-idle instead.
    bRest.setAttribute("data-idle", String(key === null));
    // markers: the active word is where the current witness puts the bowed relationship;
    // a seen dot marks words whose relationship has been bowed to in this witness.
    for (const word of WORDS) {
      const active = duty && duty.direction === word;
      art.markers[word].setAttribute("data-active", active ? "1" : "0");
      art.links[word].setAttribute("data-active", active ? "1" : "0");
      const kForWord = KEYS.find((k) => dutyFor(game.witness, k).direction === word);
      art.markers[word].setAttribute("data-seen", kForWord && game.seen[game.witness][kForWord] ? "1" : "0");
    }
    const target = duty ? POS[duty.direction] : { x: CENTER.x, y: CENTER.y };
    puppet.lookAt(target.x, target.y);
    puppet.setPose("rest");
    puppet.setExpression(key ? (allSeen(game) ? "content" : "curious") : "neutral");
    renderDuties(game);
    const all = allSeen(game);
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
    if (game.directionKey && game.directionKey !== prev.directionKey) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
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
    ...WITNESSES.map((w) => on(bWitness[w], () => act({ type: "CHOOSE_WITNESS", witness: w }, text.alreadyWitness))),
    ...KEYS.map((k) => on(bBow[k], () => act({ type: "BOW", key: k }, text.alreadyBow))),
    on(bRest, () => act({ type: "REST" }, text.nothingToRest)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bBow.parent.focus(); }),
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
