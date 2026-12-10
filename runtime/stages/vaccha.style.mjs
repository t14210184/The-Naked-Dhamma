// Scoped styles for the vaccha view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form compact rows directly above the board, and the per-question
// source notes sit below the board, so the span from the top row of cards to the board stays one
// compact block. scroll-margin-bottom on buttons (cards/board and the action row) keeps programmatic
// scroll-into-view (tap, focus, drag setup) from sliding a centre under the fixed source bar.
export const VACCHA_CSS = `
.vaccha{--vc-ink:var(--ink,#2a2118);--vc-surface:var(--surface,#fffaf0);--vc-line:var(--line,#bba98c);--vc-accent:var(--accent,#7a4a1c);--vc-on-accent:var(--on-accent,#fff);--vc-focus:var(--focus,#0b57d0);--vc-note:var(--note,#efe3cc);
  color:var(--vc-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vaccha *{box-sizing:border-box}
.vaccha [hidden]{display:none!important}
.vaccha h2,.vaccha h3,.vaccha h4{margin:.9em 0 .3em;line-height:1.35}
.vaccha h2{font-size:1.3em}
.vaccha h3{font-size:1.1em}
.vaccha h4{font-size:1em}
.vaccha p{margin:.4em 0}
.vaccha .vaccha-tag{display:inline-block;background:var(--vc-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vaccha .vaccha-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vaccha .vaccha-stage{position:relative;border:2px solid var(--vc-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.vaccha .vaccha-stage svg{display:block;width:100%;height:100%}
.vaccha .vaccha-panel{border:2px solid var(--vc-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation;margin:.6em 0}
.vaccha .vaccha-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--vc-accent);margin-left:.4em;animation:vaccha-sway 3s ease-in-out infinite}
.vaccha .vaccha-caption{min-height:3.4em;background:var(--vc-surface);border:1px solid var(--vc-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vaccha .vaccha-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vaccha button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vc-ink);background:var(--vc-surface);border:2px solid var(--vc-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.vaccha .vaccha-card,.vaccha .vaccha-board{scroll-margin-bottom:4rem}
.vaccha :focus-visible{outline:3px solid var(--vc-focus);outline-offset:3px}
.vaccha .vaccha-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.vaccha .vaccha-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.vaccha .vaccha-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.vaccha .vaccha-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vaccha .vaccha-card[aria-pressed="true"]{background:var(--vc-accent);color:var(--vc-on-accent)}
.vaccha .vaccha-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.vaccha .vaccha-cardstate{font-size:.875em;line-height:1.5}
.vaccha .vaccha-labelsrc{font-size:.875em;line-height:1.5;margin:0 0 .3em;color:inherit;opacity:.85;overflow-wrap:anywhere}
.vaccha button[data-idle="true"]{border-style:dashed}
.vaccha .vaccha-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.vaccha .vaccha-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.vaccha .vaccha-board.is-over{outline:4px solid var(--vc-focus);outline-offset:3px;background:var(--vc-note)}
.vaccha .vaccha-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.vaccha .vaccha-boardsub{font-size:.875em;line-height:1.5}
.vaccha .vaccha-answers{display:grid;grid-template-columns:1fr;gap:.35rem;margin:.6em 0 .2em}
.vaccha .vaccha-answerunit{background:var(--vc-note);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.vaccha .vaccha-readout{background:var(--vc-surface);border:1px solid var(--vc-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vaccha .vaccha-readout ul{margin:.3em 0;padding-left:1.2em}
.vaccha .vaccha-readout li{margin:.2em 0}
.vaccha .vaccha-note{font-size:.875em;color:inherit;opacity:.85}
.vaccha .vaccha-closing{border:2px solid var(--vc-accent);border-radius:14px;background:var(--vc-surface);padding:.3em 1em 1em;margin:1em 0}
.vaccha .vaccha-closing h2:focus{outline:none}
.vaccha blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vc-accent);background:var(--vc-note);border-radius:0 8px 8px 0}
.vaccha blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
.vaccha .v-station{transition:opacity .6s ease}
/* scene art */
.vaccha .v-flow{animation:vaccha-flow 7s linear infinite}
@keyframes vaccha-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@keyframes vaccha-flow{from{transform:translateX(0)}to{transform:translateX(-20px)}}
@media (prefers-reduced-motion:reduce){.vaccha *,.vaccha *::before,.vaccha *::after{animation:none!important;transition:none!important}}
.vaccha[data-calm="1"] *,.vaccha[data-calm="1"] *::before,.vaccha[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vaccha{font-size:max(28px,1rem)}
html.comfort .vaccha *{animation:none!important;transition:none!important}
html.comfort .vaccha .vaccha-tag,html.comfort .vaccha .vaccha-note,html.comfort .vaccha .vaccha-labelsrc,html.comfort .vaccha .vaccha-cardstate,html.comfort .vaccha .vaccha-boardsub,html.comfort .vaccha blockquote cite{font-size:max(28px,1em)}
html.comfort .vaccha button{min-height:56px;min-width:56px}
@media (max-width:560px){.vaccha .vaccha-panel{padding:.45em .55em .6em}.vaccha .vaccha-cards{gap:.35rem;margin:.3em 0}.vaccha .vaccha-card{padding:.25em .5em}.vaccha .vaccha-cardlabel{font-size:1em;line-height:1.35}.vaccha .vaccha-cardstate{font-size:.78em;line-height:1.4}.vaccha .vaccha-labelsrc{font-size:.8em;line-height:1.45}.vaccha .vaccha-boardhost{background:var(--vc-surface);border:2px solid var(--vc-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.vaccha .vaccha-board{min-height:96px;padding:.3em .5em}.vaccha .vaccha-boardlabel{font-size:1.05em;line-height:1.35}.vaccha .vaccha-boardsub{font-size:.78em;line-height:1.4}}
`;
