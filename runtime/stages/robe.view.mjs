// 瞿曇彌贈衣 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): one newly made robe on a table is
// offered toward the Buddha alone or toward the sangha. No direction is ranked above another.
import scene, { extras, text } from "../../content/scenes/robe.scene.mjs";
import { ROBE_CSS } from "./robe.style.mjs";
import { DESTINATIONS, bothTried, outcome, toneFor } from "./robe.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const SIDE_EVIDENCE = { pali: "E00-MN142", ma: "E00-MA180" };
const ROBE_HOME = { x: 160, y: 181 };
const ROBE_OFFSET = { person: { x: -102, y: 10 }, sangha: { x: 102, y: 10 } };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function figure(doc, cx, headCy, headR, baseY, color) {
  const g = h(doc, "g", {});
  g.appendChild(h(doc, "path", { d: `M${cx - headR * 2} ${baseY} Q${cx - headR * 1.6} ${headCy + headR * 2.2} ${cx} ${headCy + headR * 1.4} Q${cx + headR * 1.6} ${headCy + headR * 2.2} ${cx + headR * 2} ${baseY} Z`, fill: color }));
  g.appendChild(h(doc, "circle", { cx, cy: headCy, r: headR, fill: "#eec9a3" }));
  g.appendChild(h(doc, "path", { d: `M${cx - headR} ${headCy - headR * 0.4} Q${cx} ${headCy - headR * 1.7} ${cx + headR} ${headCy - headR * 0.4} Q${cx} ${headCy - headR * 0.9} ${cx - headR} ${headCy - headR * 0.4} Z`, fill: shade(color, -0.25) }));
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 9 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 25));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 118 Q50 74 104 106 Q140 82 188 110 L188 134 L-10 134 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M130 122 Q200 80 262 108 Q300 92 332 118 L332 136 L130 136 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // hanging cloth (the only continuous motion in the scene; calmed down for reduced motion)
  const banner = h(doc, "g", { class: "r-banner" });
  banner.appendChild(h(doc, "path", { d: "M112 16 Q160 30 208 16", stroke: shade(palette.ochre, -0.35), "stroke-width": "1.6", fill: "none" }));
  banner.appendChild(h(doc, "rect", { x: 144, y: 22, width: 13, height: 28, rx: 2, fill: palette.terracotta }));
  banner.appendChild(h(doc, "rect", { x: 163, y: 24, width: 13, height: 24, rx: 2, fill: shade(palette.terracotta, 0.18) }));
  svg.appendChild(banner);

  svg.appendChild(h(doc, "rect", { x: 0, y: 198, width: SVG_W, height: SVG_H - 198, fill: shade(palette.ochre, 0.16) }));

  // the one seated figure (destination: one person)
  const destPerson = h(doc, "g", { class: "r-dest r-dest-person", "data-part": "dest-person" });
  destPerson.appendChild(h(doc, "ellipse", { cx: 58, cy: 210, rx: 27, ry: 4.5, fill: shade(palette.ochre, -0.2) }));
  destPerson.appendChild(figure(doc, 58, 150, 10, 208, palette.moss));
  svg.appendChild(destPerson);

  // the group of figures (destination: the sangha together)
  const destSangha = h(doc, "g", { class: "r-dest r-dest-sangha", "data-part": "dest-sangha" });
  destSangha.appendChild(h(doc, "ellipse", { cx: 262, cy: 210, rx: 38, ry: 4.5, fill: shade(palette.ochre, -0.2) }));
  destSangha.appendChild(figure(doc, 232, 158, 8, 208, palette.terracotta));
  destSangha.appendChild(figure(doc, 262, 150, 9.5, 208, shade(palette.moss, 0.08)));
  destSangha.appendChild(figure(doc, 291, 160, 7.5, 208, shade(palette.ochre, -0.12)));
  svg.appendChild(destSangha);

  // the donor figure standing behind the table (modern design; no name is written here)
  svg.appendChild(figure(doc, 160, 126, 11, 190, shade(palette.terracotta, 0.1)));

  // table with the newly made robe folded on it
  svg.appendChild(piece(path("M118 194 L202 194 L207 204 L113 204 Z"), shade(palette.ochre, -0.16)));
  svg.appendChild(h(doc, "rect", { x: 124, y: 204, width: 8, height: 26, fill: shade(palette.ochre, -0.32) }));
  svg.appendChild(h(doc, "rect", { x: 188, y: 204, width: 8, height: 26, fill: shade(palette.ochre, -0.32) }));

  const robe = h(doc, "g", { class: "r-robe", "data-part": "robe" });
  const foldColors = [shade(palette.ochre, 0.12), shade(palette.ochre, -0.02), shade(palette.terracotta, 0.28)];
  foldColors.forEach((c, i) => {
    const y = ROBE_HOME.y - 20 + i * 11;
    robe.appendChild(h(doc, "rect", { class: "r-fold", x: ROBE_HOME.x - 27, y, width: 54, height: 11, rx: 5, fill: c, stroke: shade(palette.ochre, -0.35), "stroke-width": "1.2" }));
    robe.appendChild(h(doc, "path", { d: `M${ROBE_HOME.x - 16} ${y + 5.5} h32`, stroke: shade(palette.ochre, -0.3), "stroke-width": "1.4", fill: "none", "stroke-linecap": "round" }));
  });
  svg.appendChild(robe);
  return { svg, robe };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "robe" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "robe", "data-robe": "1", "data-recipient": "", "data-outcome": "", "data-both": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-robe-style": "1" });
  style.textContent = ROBE_CSS;
  const tag = el_(doc, "p", { class: "robe-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "robe-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "robe-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "robe-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "robe-act", "data-act": act }, label);
  const bPerson = mk("offer-person", text.offerPerson, "robe-offer");
  const bSangha = mk("offer-sangha", text.offerSangha, "robe-offer");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  bPerson.setAttribute("aria-pressed", "false");
  bSangha.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "robe-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.offerPerson}、${text.offerSangha}` }, bPerson, bSangha, bRetry, bReset);

  const nameOf = { person: text.offerPerson, sangha: text.offerSangha };
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "robe-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "robe-note" }, text.readoutNote));

  const quoteBlock = (witness, field, snippet) =>
    el_(doc, "blockquote", { "data-quote": witness }, snippet, el_(doc, "cite", null, text.citeQuote(witness, field) + "｜" + extras.witnessLabels[witness]));
  const said = [];
  for (const q of scene.quotes) said.push(quoteBlock(q.witness, q.field, q.snippet));
  // Each witness's account of who speaks about the gratitude debt, on its own block under its own title.
  const gratitudeBlocks = [];
  for (const side of ["pali", "ma"]) {
    const entry = extras.gratitude[side];
    const witness = SIDE_EVIDENCE[side];
    gratitudeBlocks.push(el_(doc, "div", { class: "robe-gratitude", "data-gratitude-block": side },
      el_(doc, "h4", null, extras.witnessLabels[witness]),
      el_(doc, "blockquote", { "data-gratitude": side }, entry.snippet, el_(doc, "cite", null, text.citeQuote(entry.sourceId, entry.field) + "｜" + extras.witnessLabels[witness]))));
  }
  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "robe-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "robe-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.gratitudeHeading), ...gratitudeBlocks,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  const applyCalm = () => { root.setAttribute("data-calm", calm() ? "1" : "0"); };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  const captionFor = { person: text.personCaption, sangha: text.sanghaCaption };

  function placeRobe(recipient) {
    const off = recipient ? ROBE_OFFSET[recipient] : { x: 0, y: 0 };
    put(art.robe, `translate(${off.x}px,${off.y}px)`);
  }

  function renderReadout(game) {
    const rows = [];
    for (const d of DESTINATIONS) {
      if (!game.tried[d]) continue;
      rows.push(el_(doc, "li", { "data-row": d }, text.readoutRow(nameOf[d])));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const r = game.recipient;
    if (r) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[r] : "";
      return captionFor[r] + sound + (bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.tried.person && !game.tried.sangha) return prev && (prev.tried.person || prev.tried.sangha) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const r = game.recipient;
    root.setAttribute("data-recipient", r || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothTried(game) ? "1" : "0");
    bPerson.setAttribute("aria-pressed", String(r === "person"));
    bSangha.setAttribute("aria-pressed", String(r === "sangha"));
    bRetry.setAttribute("aria-disabled", String(r === null));
    placeRobe(r);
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
    if (game.recipient && game.recipient !== prev.recipient) {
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
    on(bPerson, () => act({ type: "OFFER", to: "person" }, text.alreadyPerson)),
    on(bSangha, () => act({ type: "OFFER", to: "sangha" }, text.alreadySangha)),
    on(bRetry, () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bPerson.focus(); }),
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
      root.remove();
    },
  };
}
