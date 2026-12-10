// Scoped styles for the sivaka view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form four compact rows directly above the board, and the per-card
// source notes sit below the board, so the span from the top row of cards to the board stays one
// compact block. scroll-margin-bottom on buttons (cards/board and the action row) keeps programmatic scroll-into-view (tap,
// focus, drag setup) from sliding a centre under the fixed source bar at the viewport bottom.
export const SIVAKA_CSS = `
.sivaka{--sv-ink:var(--ink,#2a2118);--sv-surface:var(--surface,#fffaf0);--sv-line:var(--line,#bba98c);--sv-accent:var(--accent,#7a4a1c);--sv-on-accent:var(--on-accent,#fff);--sv-focus:var(--focus,#0b57d0);--sv-note:var(--note,#efe3cc);
  color:var(--sv-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.sivaka *{box-sizing:border-box}
.sivaka [hidden]{display:none!important}
.sivaka h2,.sivaka h3{margin:.9em 0 .3em;line-height:1.35}
.sivaka h2{font-size:1.3em}
.sivaka h3{font-size:1.1em}
.sivaka p{margin:.4em 0}
.sivaka .sivaka-tag{display:inline-block;background:var(--sv-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.sivaka .sivaka-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.sivaka .sivaka-panel{border:2px solid var(--sv-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.sivaka .sivaka-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--sv-accent);margin-left:.4em;animation:sivaka-sway 3s ease-in-out infinite}
.sivaka .sivaka-caption{min-height:3.4em;background:var(--sv-surface);border:1px solid var(--sv-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.sivaka .sivaka-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.sivaka button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--sv-ink);background:var(--sv-surface);border:2px solid var(--sv-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.sivaka .sivaka-card,.sivaka .sivaka-board{scroll-margin-bottom:4rem}
.sivaka :focus-visible{outline:3px solid var(--sv-focus);outline-offset:3px}
.sivaka .sivaka-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.sivaka .sivaka-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.sivaka .sivaka-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.sivaka .sivaka-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.sivaka .sivaka-card[aria-pressed="true"]{background:var(--sv-accent);color:var(--sv-on-accent)}
.sivaka .sivaka-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.sivaka .sivaka-cardstate{font-size:.875em;line-height:1.5}
.sivaka .sivaka-cardsrc{font-size:.875em;line-height:1.5;margin:0;background:var(--sv-note);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.sivaka .sivaka-cardsrc cite{display:block;font-style:normal;opacity:.85;overflow-wrap:anywhere}
.sivaka button[data-idle="true"]{border-style:dashed}
.sivaka .sivaka-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.sivaka .sivaka-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.sivaka .sivaka-board.is-over{outline:4px solid var(--sv-focus);outline-offset:3px;background:var(--sv-note)}
.sivaka .sivaka-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.sivaka .sivaka-boardsub{font-size:.875em;line-height:1.5}
.sivaka .sivaka-srcs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.sivaka .sivaka-readout{background:var(--sv-surface);border:1px solid var(--sv-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.sivaka .sivaka-readout ul{margin:.3em 0;padding-left:1.2em}
.sivaka .sivaka-readout li{margin:.2em 0}
.sivaka .sivaka-note{font-size:.875em;color:inherit;opacity:.85}
.sivaka .sivaka-closing{border:2px solid var(--sv-accent);border-radius:14px;background:var(--sv-surface);padding:.3em 1em 1em;margin:1em 0}
.sivaka .sivaka-closing h2:focus{outline:none}
.sivaka blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--sv-accent);background:var(--sv-note);border-radius:0 8px 8px 0}
.sivaka blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
@keyframes sivaka-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.sivaka *,.sivaka *::before,.sivaka *::after{animation:none!important;transition:none!important}}
.sivaka[data-calm="1"] *,.sivaka[data-calm="1"] *::before,.sivaka[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .sivaka{font-size:max(28px,1rem)}
html.comfort .sivaka *{animation:none!important;transition:none!important}
html.comfort .sivaka .sivaka-tag,html.comfort .sivaka .sivaka-note,html.comfort .sivaka .sivaka-cardsrc,html.comfort .sivaka .sivaka-cardstate,html.comfort .sivaka .sivaka-boardsub,html.comfort .sivaka blockquote cite{font-size:max(28px,1em)}
html.comfort .sivaka button{min-height:56px;min-width:56px}
@media (max-width:560px){.sivaka .sivaka-panel{padding:.45em .55em .6em}.sivaka .sivaka-cards{gap:.35rem;margin:.3em 0}.sivaka .sivaka-card{padding:.25em .5em}.sivaka .sivaka-cardlabel{font-size:1em;line-height:1.35}.sivaka .sivaka-cardstate{font-size:.78em;line-height:1.4}.sivaka .sivaka-cardsrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.sivaka .sivaka-srcs{grid-template-columns:1fr;gap:.35rem}.sivaka .sivaka-boardhost{background:var(--sv-surface);border:2px solid var(--sv-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.sivaka .sivaka-board{min-height:96px;padding:.3em .5em}.sivaka .sivaka-boardlabel{font-size:1.05em;line-height:1.35}.sivaka .sivaka-boardsub{font-size:.78em;line-height:1.4}}
`;
