// 調查老師 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap, Enter and Space all work; there is no drag-only action);
// the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/teacher.scene.mjs";
import { TEACHER_CSS } from "./teacher.style.mjs";
import { PERIODS, allNoted, countNoted, outcome, toneFor } from "./teacher.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 7 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 31));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and sun (a flat disk, no glow). The sun moves with the observed period (CSS).
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const sun = h(doc, "g", { class: "t-sun", "data-part": "sun" });
  sun.appendChild(h(doc, "circle", { cx: 160, cy: 40, r: 16, fill: "#f6e9bf" }));
  sun.appendChild(h(doc, "circle", { cx: 160, cy: 40, r: 21, fill: "none", stroke: "#f6e9bf", "stroke-width": "2", opacity: "0.7" }));
  svg.appendChild(sun);
  const clouds = h(doc, "g", { class: "t-drift", "data-part": "clouds" });
  for (const [x, y, rx] of [[52, 52, 22], [258, 62, 26], [128, 84, 16]]) {
    clouds.appendChild(h(doc, "ellipse", { cx: x, cy: y, rx, ry: 6, fill: "#fff6da", opacity: "0.85" }));
  }
  svg.appendChild(clouds);
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 128 Q60 84 120 112 Q180 88 240 116 Q290 100 332 124 L332 142 L-10 142 Z"), shade(palette.moss, 0.25), { shadow: false }));
  svg.appendChild(far);
  svg.appendChild(h(doc, "path", { d: "M0 138 L176 138 Q190 190 240 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L176 138 Q182 160 190 176 L0 176 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));
  svg.appendChild(h(doc, "path", { d: "M176 138 Q190 190 240 240 L240 240 Q200 190 186 138 Z", fill: shade(palette.ochre, -0.08), opacity: "0.8" }));

  // the teacher figure (modern paper-cut figure, seated on a mat at right; no speech, no gesture of authority)
  const teacher = h(doc, "g", { "data-part": "teacher-figure" });
  teacher.appendChild(piece(path("M198 210 L214 156 Q226 146 238 156 L252 210 Q226 218 198 210 Z"), palette.terracotta));
  teacher.appendChild(h(doc, "circle", { cx: 226, cy: 136, r: 12, fill: "#eac9a2" }));
  teacher.appendChild(h(doc, "path", { d: "M214 134 Q216 122 228 122 Q240 122 239 135 Q232 128 214 134 Z", fill: shade(palette.terracotta, -0.35) }));
  teacher.appendChild(piece(path("M216 162 Q226 168 236 162 L234 206 Q226 210 218 206 Z"), shade(palette.terracotta, 0.18), { shadow: false }));
  svg.appendChild(teacher);

  // the observer figure (seated at a desk at left, holding a pencil over the notebook)
  const observer = h(doc, "g", { "data-part": "observer-figure" });
  observer.appendChild(piece(path("M62 208 L76 160 Q88 151 100 160 L112 208 Q88 215 62 208 Z"), palette.moss));
  observer.appendChild(h(doc, "circle", { cx: 88, cy: 142, r: 11, fill: "#eac9a2" }));
  observer.appendChild(h(doc, "path", { d: "M77 140 Q79 129 90 129 Q101 129 100 141 Q93 134 77 140 Z", fill: shade(palette.moss, -0.3) }));
  observer.appendChild(h(doc, "path", { d: "M100 168 Q118 176 130 182", stroke: shade(palette.moss, -0.25), "stroke-width": "6", fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(observer);

  // desk with the open investigation notebook; one ruled line appears per noted period
  const desk = h(doc, "g", { "data-part": "desk" });
  desk.appendChild(piece(path("M48 190 L148 190 L144 200 L52 200 Z"), shade(palette.ochre, -0.2)));
  desk.appendChild(h(doc, "rect", { x: 56, y: 200, width: 6, height: 22, fill: shade(palette.ochre, -0.3) }));
  desk.appendChild(h(doc, "rect", { x: 134, y: 200, width: 6, height: 22, fill: shade(palette.ochre, -0.3) }));
  const notebook = h(doc, "g", { "data-part": "notebook", transform: "rotate(-3 98 178)" });
  notebook.appendChild(h(doc, "rect", { x: 62, y: 164, width: 72, height: 30, rx: 3, fill: "#fffaf0", stroke: shade(palette.ochre, -0.25), "stroke-width": "1.4" }));
  notebook.appendChild(h(doc, "line", { x1: 98, y1: 164, x2: 98, y2: 194, stroke: "#d8c9a8", "stroke-width": "1.2" }));
  for (const p of PERIODS) {
    notebook.appendChild(h(doc, "path", { class: `t-line t-line-${p}`, "data-part": `note-line-${p}`, d: p === "early" ? "M68 173 L92 173" : p === "middle" ? "M104 173 L128 173" : "M68 184 L92 184", stroke: "#5a4632", "stroke-width": "2", "stroke-linecap": "round", fill: "none" }));
  }
  notebook.appendChild(h(doc, "path", { class: "t-line t-line-late", "data-part": "note-line-late-extra", d: "M104 184 L128 184", stroke: "#5a4632", "stroke-width": "2", "stroke-linecap": "round", fill: "none" }));
  desk.appendChild(notebook);
  desk.appendChild(h(doc, "rect", { x: 126, y: 170, width: 4, height: 20, rx: 2, fill: "#b3543a", transform: "rotate(24 128 180)" }));
  svg.appendChild(desk);
  return { svg };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "teacher" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "teacher", "data-teacher": "1", "data-period": "", "data-count": "0", "data-all": "0", "data-noted-early": "0", "data-noted-middle": "0", "data-noted-late": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-teacher-style": "1" });
  style.textContent = TEACHER_CSS;
  const tag = el_(doc, "p", { class: "teacher-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "teacher-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "teacher-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "teacher-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "teacher-act", "data-act": act }, label);
  const periodLabel = { early: text.earlyLabel, middle: text.middleLabel, late: text.lateLabel };
  const periodCaption = { early: text.earlyCaption, middle: text.middleCaption, late: text.lateCaption };
  const alreadyText = { early: text.alreadyEarly, middle: text.alreadyMiddle, late: text.alreadyLate };
  const bObserve = {
    early: mk("observe-early", text.observeEarly, "teacher-observe"),
    middle: mk("observe-middle", text.observeMiddle, "teacher-observe"),
    late: mk("observe-late", text.observeLate, "teacher-observe"),
  };
  for (const p of PERIODS) bObserve[p].setAttribute("aria-pressed", "false");
  const bRest = mk("rest", text.rest);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "teacher-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.observeEarly}、${text.observeMiddle}、${text.observeLate}` },
    bObserve.early, bObserve.middle, bObserve.late, bRest, bReset);

  const notebookEmpty = el_(doc, "p", { "data-notebook-empty": "1" }, text.notebookEmpty);
  const notebookList = el_(doc, "ul", { "data-notebook-list": "1" });
  const notebook = el_(doc, "section", { class: "teacher-notebook", "aria-label": text.notebookTitle, "data-notebook": "1" },
    el_(doc, "h3", null, text.notebookTitle), notebookEmpty, notebookList,
    el_(doc, "p", { class: "teacher-note" }, text.notebookNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, text.quoteCaption(scene.claim, q.witness, q.field, extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "teacher-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "teacher-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, notebook, closing);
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

  function renderNotebook(game) {
    const rows = [];
    for (const p of PERIODS) {
      if (!game.noted[p]) continue;
      rows.push(el_(doc, "li", { "data-row": p }, text.notebookRow(periodLabel[p])));
    }
    notebookList.replaceChildren(...rows);
    notebookEmpty.hidden = rows.length > 0;
    notebookList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const p = game.period;
    if (p) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.note : "";
      return periodCaption[p] + sound + (allNoted(game) ? text.allCaption : text.tryOther);
    }
    if (countNoted(game) === 0) return prev && countNoted(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.restCaption;
  }

  function render(game) {
    const p = game.period;
    root.setAttribute("data-period", p || "");
    root.setAttribute("data-count", String(countNoted(game)));
    root.setAttribute("data-all", allNoted(game) ? "1" : "0");
    root.setAttribute("data-outcome", outcome(game) || "");
    for (const per of PERIODS) {
      root.setAttribute(`data-noted-${per}`, game.noted[per] ? "1" : "0");
      bObserve[per].setAttribute("aria-pressed", String(p === per));
    }
    bRest.setAttribute("aria-disabled", String(p === null));
    renderNotebook(game);
    const all = allNoted(game);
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
    if (game.period && game.period !== prev.period) {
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
    on(bObserve.early, () => act({ type: "OBSERVE", period: "early" }, text.alreadyEarly)),
    on(bObserve.middle, () => act({ type: "OBSERVE", period: "middle" }, text.alreadyMiddle)),
    on(bObserve.late, () => act({ type: "OBSERVE", period: "late" }, text.alreadyLate)),
    on(bRest, () => act({ type: "REST" }, text.nothingToRest)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bObserve.early.focus(); }),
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
