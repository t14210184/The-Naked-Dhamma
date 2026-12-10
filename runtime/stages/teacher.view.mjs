// 調查老師 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap, Enter and Space all work; there is no drag-only action);
// the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/teacher.scene.mjs";
import { TEACHER_CSS } from "./teacher.style.mjs";
import { PERIODS, allNoted, countNoted, outcome, toneFor } from "./teacher.mjs";
import { buildBackdrop, buildStageArt } from "./teacher.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";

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
  const uid = "teacher" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "teacher", "data-teacher": "1", "data-period": "", "data-count": "0", "data-all": "0", "data-noted-early": "0", "data-noted-middle": "0", "data-noted-late": "0", "data-calm": "0", "data-comfort": "0" });
  const style = el_(doc, "style", { "data-teacher-style": "1" });
  style.textContent = TEACHER_CSS;
  const tag = el_(doc, "p", { class: "teacher-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "teacher-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "teacher-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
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

  // ---- motion preference (reduced-motion media, comfort class/object, ctx flag) + paper parallax ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-reeds"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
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
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
