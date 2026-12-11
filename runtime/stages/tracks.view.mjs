// View for the "tracks" stage. mount(el, ctx) -> { update(state, prev), dispose() }.
// The view never mutates state; it only dispatches. All timers/nodes are released in dispose().
import scene from "../../content/scenes/tracks.scene.mjs";
import { STYLE } from "../../assets/v2/tracks/tracks.style.mjs";
import { CLUES, LAST, clueAt, toneFor } from "./tracks.mjs";
import * as art from "./tracks.art.mjs";
// This view plays procedural sound (ctx.audio.play), so the toolbar must offer the sound toggle.
export const usesAudio = true;

const U = scene.ui;
const WALK_MS = 950;
const REACT_MS = 900;

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

const gameOf = s => (s && s.game) || s || null;
const quoteBy = (field, part) => scene.claimQuotes.find(q => q.field === field && q.snippet.includes(part));
const Q = {
  statement: quoteBy("statement", "線索不等於最後確認"),
  endpoint: quoteBy("statement", "四禪也不是"),
  prints: quoteBy("story", "其他母象"),
  seeing: quoteBy("story", "親見大象"),
  mn: quoteBy("differences", "MN27:10.1"),
  ma: quoteBy("differences", "MA146 T01.656c12"),
  limits: quoteBy("limitations", "修道譬喻")
};
const witnessLine = id => {
  const t = scene.quotes.find(q => q.witness === id && q.field === "title").snippet;
  const l = scene.quotes.find(q => q.witness === id && q.field === "locator").snippet;
  return `${t} ${l}`;
};

function citeFor(q) {
  // Evidence quotes (scene.quotes) name a single witness; claim quotes (scene.claimQuotes) name the claim.
  if (q.witness && !q.witnesses) {
    return `${U.scriptureSource}：證據 ${q.witness}（${q.field}）；${U.summaryLabel}；${witnessLine(q.witness)}`;
  }
  const who = q.witnesses.map(witnessLine).join("；");
  return `${U.scriptureSource}：命題 ${scene.claim}（${q.field}）；${U.summaryLabel}；${who}`;
}

function citeLine(q) {
  return `<p class="tk-cite" data-literal="cite">${esc(citeFor(q))}</p>`;
}

function litBlock(q) {
  return `<blockquote data-literal="${esc(q.field)}">「${esc(q.snippet)}」</blockquote>${citeLine(q)}`;
}

const independenceQuote = scene.quotes.find(q => q.field === "independence");

// Same comfort sizing as the html.comfort rules in the stylesheet, scoped to the root class the
// view toggles when comfort arrives only via ctx (ctx.comfort.on, no html class). Selectors here
// stay lower-specificity than the html.comfort rules so a later html.comfort override still wins.
const COMFORT_CSS = `
.tk-comfort{font-size:28px!important;line-height:1.5}
.tk-comfort *:not(svg):not(svg *){font-size:28px!important;line-height:1.5}
.tk-comfort .tk-btn{min-height:56px!important;min-width:56px!important}
.tk-comfort .tk-clue{width:64px!important;height:64px!important}
.tk-comfort .tk-window{width:min(100%,calc(36vh*400/440));width:min(100%,calc(36svh*400/440))}
.tk-comfort .tk-bubble{min-height:5em}
.tk-comfort .tk-other-wrap{display:none!important}
.tk-comfort .tk-caption{min-height:0}
.tk-comfort .tk-controls{position:sticky;bottom:0;z-index:5;grid-template-columns:2fr 3fr;background:var(--paper2);padding:8px;border-radius:14px 14px 0 0;box-shadow:0 -6px 14px rgba(60,40,20,.28)}
.tk-comfort .tk-controls [data-act="ahead"]{grid-column:1/-1;order:-1}
.tk-comfort .tk-chip{padding:0 12px}
`;

const MAGNIFIER = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15 L21 21" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
const STAND_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20 V5 M5 11 L12 4 L19 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearAll = () => { for (const id of timers) clearTimeout(id); timers.clear(); };

  const style = doc.createElement("style");
  style.setAttribute("data-tracks-style", "");
  style.textContent = STYLE + COMFORT_CSS;
  doc.head.appendChild(style);

  const root = doc.createElement("div");
  root.className = "tk-root";
  root.setAttribute("data-tracks", "");
  const clueNames = Object.fromEntries(CLUES.map(c => [c.id, U.clues[c.id].name]));
  root.innerHTML = `
  <ul class="tk-labels" aria-label="圖像說明">${scene.labels.map(l => `<li class="tk-label">${esc(l)}</li>`).join("")}</ul>
  <div class="tk-bubblewrap"><div class="tk-bubble" data-bubble role="note" aria-label="${esc(U.thoughtLabel)}">
    <span class="tk-thoughtlabel" data-thought-label style="flex-basis:100%;font-size:.85em;font-weight:700;color:var(--muted,#54463a)">${esc(U.thoughtLabel)}</span>
    <p class="tk-thought" data-thought></p>
    <span class="tk-chip" data-chip hidden>${esc(U.sure)}</span>
    <span class="tk-other-wrap" data-other hidden>${art.otherElephantsArt()}</span>
  </div></div>
  <div class="tk-window" data-window>
    <svg class="tk-svg" viewBox="0 0 ${art.VB.w} ${art.VB.h}" role="img" aria-label="${esc(U.stageLabel)}（${esc(scene.labels[2])}）" preserveAspectRatio="xMidYMid slice">
      ${art.clueDefs()}
      <g>${art.skyLayer()}</g>
      <g class="tk-layer" data-f="${art.PARALLAX.far}">${art.farLayer()}</g>
      <g class="tk-layer" data-f="${art.PARALLAX.mid}">${art.midLayer()}</g>
      <g class="tk-layer" data-f="${art.PARALLAX.main}">${art.mainLayer()}</g>
      <g transform="translate(${art.TRACKER_X},${art.FEET_Y}) scale(${art.TRACKER_SCALE})"><g class="tk-person" data-pose="stand" data-flip="0" data-walk="0" data-react="">${art.tracker()}</g></g>
      <g class="tk-layer fg" data-f="${art.PARALLAX.fg}">${art.fgLayer()}</g>
      <g class="tk-lens" data-lens data-open="0" data-clue="" transform="translate(98,96)">${art.lensArt()}</g>
      <rect width="400" height="440" fill="#fff" opacity=".1" filter="url(#tk-grain)" pointer-events="none"/>
    </svg>
    <button type="button" class="tk-clue" data-clue-btn hidden aria-pressed="false"></button>
  </div>
  <p class="tk-caption" data-caption tabindex="-1"></p>
  <div class="tk-controls">
    <button type="button" class="tk-btn" data-act="back">${esc(U.back)}</button>
    <button type="button" class="tk-btn primary" data-act="ahead">${esc(U.ahead)}</button>
    <button type="button" class="tk-btn warm" data-act="conclude">${esc(U.conclude)}</button>
  </div>
  <section class="tk-lit" data-lit aria-label="${esc(U.litHeading)}"><h3>${esc(U.litHeading)}</h3><div data-lit-body></div></section>
  <section class="tk-board" aria-label="${esc(U.noteHeading)}"><h3>${esc(U.noteHeading)}</h3>
    <ol data-board>${CLUES.map(c => `<li class="tk-note" data-note="${c.id}" data-on="0"><span class="name" hidden>${esc(clueNames[c.id])}</span><span class="stamp" hidden>${esc(U.noteSure)}</span><span class="blank" aria-hidden="true">…</span></li>`).join("")}
      <li class="tk-note" data-note="seen" data-kind="seen" data-on="0"><span class="name" hidden>${esc(U.seenTag)}</span><span class="blank" aria-hidden="true">…</span></li></ol></section>
  <section class="tk-closing" data-closing hidden aria-label="${esc(U.closingHeadings.saw)}／${esc(U.closingHeadings.scripture)}／${esc(U.closingHeadings.limits)}"></section>
  <div class="tk-foot"><button type="button" class="tk-btn" data-act="reset">${esc(U.reset)}</button></div>`;
  el.appendChild(root);

  const $ = sel => root.querySelector(sel);
  const layers = [...root.querySelectorAll(".tk-layer")];
  const person = $(".tk-person");
  const lens = $("[data-lens]");
  const clueBtn = $("[data-clue-btn]");
  const btn = { back: $('[data-act="back"]'), ahead: $('[data-act="ahead"]'), conclude: $('[data-act="conclude"]'), reset: $('[data-act="reset"]') };
  const thought = $("[data-thought]"), chip = $("[data-chip]"), other = $("[data-other]");
  const caption = $("[data-caption]"), litBody = $("[data-lit-body]"), closing = $("[data-closing]");

  const prefersReduced = () => !!(ctx.reducedMotion || (doc.defaultView && doc.defaultView.matchMedia && doc.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches));
  const comfort = () => !!(ctx.comfort === true || ctx.comfort?.on === true || doc.documentElement.classList.contains("comfort"));
  const still = () => prefersReduced() || comfort();

  const onBack = () => ctx.dispatch({ type: "LOOK_BACK" });
  const onAhead = () => ctx.dispatch({ type: "LOOK_AHEAD" });
  const onConclude = () => ctx.dispatch({ type: "CONCLUDE" });
  const onReset = () => ctx.dispatch({ type: "RESET" });
  const onClue = () => {
    const g = gameOf(ctx.getState());
    ctx.dispatch({ type: g && g.stance === "inspect" ? "STAND" : "INSPECT" });
  };
  btn.back.addEventListener("click", onBack);
  btn.ahead.addEventListener("click", onAhead);
  btn.conclude.addEventListener("click", onConclude);
  btn.reset.addEventListener("click", onReset);
  clueBtn.addEventListener("click", onClue);

  let walkTimer = 0, reactTimer = 0, lastCaption = "";

  function setCamera(pos) {
    for (const l of layers) {
      const f = Number(l.getAttribute("data-f"));
      l.style.transform = `translate(${-pos * art.STATION_W * f}px,0)`;
    }
  }

  function poseFor(g) {
    if (g.stance !== "inspect") return "stand";
    const c = clueAt(g.pos);
    return !c ? "stand" : c.height === "ground" ? "crouch" : c.height === "high" ? "lookup" : "lean";
  }

  function stopWalk() { if (walkTimer) { clearTimeout(walkTimer); timers.delete(walkTimer); walkTimer = 0; } }
  function startWalk(dir) {
    stopWalk();
    if (still()) { root.removeAttribute("data-walking"); person.setAttribute("data-walk", "0"); person.setAttribute("data-flip", "0"); return; }
    root.setAttribute("data-walking", "");
    person.setAttribute("data-walk", "1");
    person.setAttribute("data-flip", dir === "back" ? "1" : "0");
    walkTimer = later(() => {
      walkTimer = 0;
      root.removeAttribute("data-walking");
      person.setAttribute("data-walk", "0");
      person.setAttribute("data-flip", "0");
    }, WALK_MS);
  }
  function react(kind) {
    if (reactTimer) { clearTimeout(reactTimer); timers.delete(reactTimer); reactTimer = 0; }
    person.setAttribute("data-react", "");
    if (still()) return;
    // force a restart of the CSS animation when the same reaction repeats
    void person.getBoundingClientRect();
    person.setAttribute("data-react", kind);
    reactTimer = later(() => { reactTimer = 0; person.setAttribute("data-react", ""); }, REACT_MS);
  }

  function bubbleFor(g) {
    const c = clueAt(g.pos);
    if (g.verdict === "settled") return { text: U.settledThought, chip: false, other: false };
    if (g.verdict === "held") return { text: U.heldThought, chip: false, other: !!c && c.id === "prints", sure: true };
    if (g.stance === "inspect") return { text: U.guess, chip: true, other: !!c && c.id === "prints" };
    if (g.pos === 0) return { text: U.startThought, chip: false, other: false };
    if (g.pos === LAST) return { text: U.seenThought, chip: false, other: false };
    return { text: U.walkThought, chip: false, other: false };
  }

  function captionFor(g, prev, reset) {
    const c = clueAt(g.pos);
    let text;
    if (reset) text = U.captions.reset;
    else if (g.verdict === "settled") text = U.captions.settled;
    else if (g.verdict === "held") text = g.pos === 0 ? U.captions.heldStart : U.captions.held;
    else if (g.stance === "inspect" && c) text = U.clues[c.id].inspect;
    else if (g.pos === LAST) text = U.seenCaption;
    else if (g.pos === 0) text = prev && prev.pos > 0 ? U.captions.back : U.captions.start;
    else if (prev && prev.pos > g.pos) text = U.captions.back;
    else if (prev && prev.pos === g.pos && prev.stance === "inspect") text = U.captions.stood;
    else text = U.captions.near;
    return text;
  }

  function soundFor(g, prev) {
    if (!ctx.audio || !ctx.audio.enabled) return "";
    const c = clueAt(g.pos);
    if (g.verdict === "held") return U.heldSound;
    if (g.stance === "inspect" && c) return U.clues[c.id].sound;
    if (g.pos === LAST) return U.seenSound;
    if (prev && prev.pos !== g.pos) return U.stepSound;
    return "";
  }

  function litFor(g) {
    const c = clueAt(g.pos);
    if (g.verdict === "settled" || g.pos === LAST || g.pos === 0) return [Q.seeing];
    if (g.stance === "inspect" && c) return c.id === "prints" ? [Q.prints] : [Q.mn, Q.ma];
    return [Q.statement];
  }

  function renderBoard(g) {
    for (const li of root.querySelectorAll("[data-note]")) {
      const key = li.getAttribute("data-note");
      const on = key === "seen" ? g.seen : g.inspected.includes(key);
      const was = li.getAttribute("data-on") === "1";
      li.setAttribute("data-on", on ? "1" : "0");
      li.querySelector(".name").hidden = !on;
      const st = li.querySelector(".stamp"); if (st) st.hidden = !on;
      li.querySelector(".blank").hidden = on;
      if (on && !was) { li.style.animation = "none"; void li.offsetWidth; li.style.animation = ""; }
    }
  }

  function renderClosing(g) {
    const show = g.verdict === "settled";
    closing.hidden = !show;
    if (!show) { closing.innerHTML = ""; return; }
    const names = g.inspected.map(id => clueNames[id]);
    const dyn = [
      names.length ? `${U.sawInspected}${names.join("、")}。` : U.sawNone,
      g.attempts > 0 ? U.sawTried : U.sawTriedNot
    ];
    const sup = id => `<li data-literal="witness">${esc(witnessLine(id))}　<span class="tk-supportlabel">${esc(U.summaryLabel)}｜證據 ${esc(id)}（support）</span>：<span data-literal="support">${esc(scene.quotes.find(q => q.witness === id && q.field === "support").snippet)}</span></li>`;
    closing.innerHTML = `
    <div data-col="saw"><h3>${esc(U.closingHeadings.saw)}</h3><p class="tk-cite">${esc(scene.labels[2])}</p><p>${esc(scene.closing.saw)}</p><p>${esc(dyn.join(" "))}</p></div>
    <div data-col="scripture"><h3>${esc(U.closingHeadings.scripture)}</h3>${litBlock(Q.prints)}${litBlock(Q.seeing)}${litBlock(Q.endpoint)}
      <ul>${scene.witnessesShown.map(sup).join("")}</ul>
      <p class="tk-cite" data-literal="independence">${esc(independenceQuote.snippet)}</p>${citeLine(independenceQuote)}</div>
    <div data-col="limits"><h3>${esc(U.closingHeadings.limits)}</h3><p data-literal="limitations">${esc(scene.closing.limits)}</p>${citeLine(Q.limits)}</div>`;
  }

  function render(g, prev, initial, reset) {
    // read focus before any control is hidden or disabled: once the focused control is disabled the
    // browser may already have dropped focus to <body> by the time we look, which loses the hand-off
    const focusedBefore = doc.activeElement;
    const clue = clueAt(g.pos);
    setCamera(g.pos);
    person.setAttribute("data-pose", poseFor(g));
    // clue button
    if (clue) {
      const at = art.CLUE_BTN_AT[clue.id];
      clueBtn.hidden = false;
      clueBtn.style.left = (at.x / art.VB.w * 100) + "%";
      clueBtn.style.top = (at.y / art.VB.h * 100) + "%";
      const open = g.stance === "inspect";
      clueBtn.setAttribute("aria-pressed", open ? "true" : "false");
      clueBtn.setAttribute("aria-label", open ? U.stand : U.clues[clue.id].aria);
      clueBtn.title = open ? U.stand : U.clues[clue.id].aria;
      clueBtn.innerHTML = open ? STAND_ICON : MAGNIFIER;
      clueBtn.setAttribute("data-clue", clue.id);
    } else {
      clueBtn.hidden = true;
    }
    // lens
    lens.setAttribute("data-open", g.stance === "inspect" && clue ? "1" : "0");
    if (clue) lens.setAttribute("data-clue", clue.id);
    // bubble
    const b = bubbleFor(g);
    thought.textContent = b.text;
    chip.hidden = !(b.chip || b.sure);
    other.hidden = !b.other;
    // caption (+ optional sound caption), live announcement only on change
    const cap = captionFor(g, prev, reset) + (soundFor(g, prev) ? " " + soundFor(g, prev) : "");
    caption.textContent = cap;
    if (!initial && cap !== lastCaption) ctx.announce(cap);
    lastCaption = cap;
    const lit = litFor(g);
    litBody.innerHTML = lit.map(litBlock).join("") + (lit.length > 1 ? `<p class="tk-separate" data-separate-note>${esc(U.separateNote)}</p>` : "");
    renderBoard(g);
    renderClosing(g);
    // controls
    btn.back.disabled = g.pos <= 0;
    btn.ahead.disabled = g.pos >= LAST;
    // never leave keyboard focus on a control that just became disabled
    // (focus goes to the caption, never to another action: a further Enter must not do something new)
    const active = focusedBefore;
    if ((active === btn.back && btn.back.disabled) || (active === btn.ahead && btn.ahead.disabled) || (active === clueBtn && clueBtn.hidden)) caption.focus({ preventScroll: true });
    root.classList.toggle("tk-still", still());
    root.classList.toggle("tk-comfort", comfort());
    root.setAttribute("data-pos", String(g.pos));
    root.setAttribute("data-stance", g.stance);
    root.setAttribute("data-verdict", g.verdict || "");
  }

  function update(state, prev) {
    const g = gameOf(state), p = gameOf(prev);
    if (!g) return;
    const hist = (state && state.history) || [];
    const phist = (prev && prev.history) || [];
    const reset = !!p && hist.length !== phist.length && hist.length > 0 && hist[hist.length - 1].type === "RESET";
    const moved = !!p && p.pos !== g.pos && !reset;
    if (reset) {
      // RESET: jump back to the start, no walk-back animation
      stopWalk(); root.removeAttribute("data-walking"); person.setAttribute("data-walk", "0"); person.setAttribute("data-flip", "0");
      root.classList.add("tk-snap"); person.setAttribute("data-react", "");
    }
    if (moved) startWalk(g.pos > p.pos ? "fwd" : "back");
    render(g, p, false, reset);
    if (reset) { void root.getBoundingClientRect(); root.classList.remove("tk-snap"); return; }
    if (p && g.verdict === "held" && (p.verdict !== "held" || g.attempts !== p.attempts)) react("shake");
    else if (p && g.verdict === "settled" && p.verdict !== "settled") react("nod");
    if (p && ctx.audio) {
      let ev = null;
      if (moved) ev = { type: g.pos > p.pos ? "LOOK_AHEAD" : "LOOK_BACK" };
      else if (g.stance === "inspect" && p.stance !== "inspect") ev = { type: "INSPECT" };
      else if (g.verdict && (g.verdict !== p.verdict || g.attempts !== p.attempts)) ev = { type: "CONCLUDE" };
      const spec = ev && toneFor(g, ev);
      if (spec) ctx.audio.play(spec);
    }
  }

  const first = gameOf(ctx.getState());
  render(first, null, true);

  return {
    update,
    dispose() {
      clearAll();
      btn.back.removeEventListener("click", onBack);
      btn.ahead.removeEventListener("click", onAhead);
      btn.conclude.removeEventListener("click", onConclude);
      btn.reset.removeEventListener("click", onReset);
      clueBtn.removeEventListener("click", onClue);
      root.remove();
      style.remove();
    }
  };
}
