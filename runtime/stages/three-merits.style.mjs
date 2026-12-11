// Scoped styles for the three-merits view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons sit in one row directly above the shelf, and the per-card source notes sit
// below the shelf, so the span from any card to the shelf stays one compact block. scroll-margin-bottom
// on buttons keeps programmatic scroll-into-view from sliding a centre under the fixed source bar.
export const MERITS_CSS = `
.merits{--tm-ink:var(--ink,#2a2118);--tm-surface:var(--surface,#fffaf0);--tm-line:var(--line,#bba98c);--tm-accent:var(--accent,#7a4a1c);--tm-on-accent:var(--on-accent,#fff);--tm-focus:var(--focus,#0b57d0);--tm-note:var(--note,#efe3cc);
  color:var(--tm-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.merits *{box-sizing:border-box}
.merits [hidden]{display:none!important}
.merits h2,.merits h3{margin:.9em 0 .3em;line-height:1.35}
.merits h2{font-size:1.3em}
.merits h3{font-size:1.1em}
.merits p{margin:.4em 0}
.merits .merits-tag{display:inline-block;background:var(--tm-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.merits .merits-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.merits .merits-panel{border:2px solid var(--tm-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.merits .merits-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--tm-accent);margin-left:.4em;animation:merits-sway 3s ease-in-out infinite}
.merits .merits-wood{height:14px;border-radius:4px;margin:.35em 0 .2em;background:repeating-linear-gradient(90deg,var(--tm-line) 0 26px,var(--tm-surface) 26px 28px);border:2px solid var(--tm-accent)}
.merits .merits-caption{min-height:3.4em;background:var(--tm-surface);border:1px solid var(--tm-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.merits .merits-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.merits button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--tm-ink);background:var(--tm-surface);border:2px solid var(--tm-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.merits .merits-card,.merits .merits-shelf{scroll-margin-bottom:4rem}
.merits :focus-visible{outline:3px solid var(--tm-focus);outline-offset:3px}
.merits .merits-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;margin:.4em 0}
.merits .merits-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.merits .merits-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.merits .merits-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.merits .merits-card[aria-pressed="true"]{background:var(--tm-accent);color:var(--tm-on-accent)}
.merits .merits-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.merits .merits-cardstate{font-size:.875em;line-height:1.5}
.merits .merits-cardsrc{font-size:.875em;line-height:1.5;margin:.3em 0 0;background:var(--tm-note);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.merits .merits-cardsrc cite{display:block;font-style:normal;opacity:.85;overflow-wrap:anywhere}
.merits button[data-idle="true"]{border-style:dashed}
.merits .merits-shelfhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.merits .merits-shelf{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.merits .merits-shelf.is-over{outline:4px solid var(--tm-focus);outline-offset:3px;background:var(--tm-note)}
.merits .merits-shelflabel{font-size:1.25em;font-weight:700;line-height:1.4}
.merits .merits-shelfsub{font-size:.875em;line-height:1.5}
.merits .merits-srcs{display:grid;grid-template-columns:1fr;gap:.35rem;margin:.2em 0}
.merits .merits-readout{background:var(--tm-surface);border:1px solid var(--tm-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.merits .merits-readout ul{margin:.3em 0;padding-left:1.2em}
.merits .merits-readout li{margin:.2em 0}
.merits .merits-note{font-size:.875em;color:inherit;opacity:.85}
.merits .merits-closing{border:2px solid var(--tm-accent);border-radius:14px;background:var(--tm-surface);padding:.3em 1em 1em;margin:1em 0}
.merits .merits-closing h2:focus{outline:none}
.merits blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--tm-accent);background:var(--tm-note);border-radius:0 8px 8px 0}
.merits blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
@keyframes merits-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.merits *,.merits *::before,.merits *::after{animation:none!important;transition:none!important}}
.merits[data-calm="1"] *,.merits[data-calm="1"] *::before,.merits[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .merits{font-size:max(28px,1rem)}
html.comfort .merits *{animation:none!important;transition:none!important}
html.comfort .merits .merits-tag,html.comfort .merits .merits-note,html.comfort .merits .merits-cardsrc,html.comfort .merits .merits-cardstate,html.comfort .merits .merits-shelfsub,html.comfort .merits blockquote cite{font-size:max(28px,1em)}
html.comfort .merits button{min-height:56px;min-width:56px}
@media (max-width:560px){.merits .merits-panel{padding:.45em .55em .6em}.merits .merits-cards{gap:.35rem;margin:.3em 0}.merits .merits-card{padding:.25em .4em}.merits .merits-cardlabel{font-size:1em;line-height:1.35}.merits .merits-cardstate{font-size:.78em;line-height:1.4}.merits .merits-cardsrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.merits .merits-shelfhost{background:var(--tm-surface);border:2px solid var(--tm-accent);border-radius:12px;padding:.35rem;margin:.35em 0 0}.merits .merits-shelf{min-height:96px;padding:.3em .5em}.merits .merits-shelflabel{font-size:1.05em;line-height:1.35}.merits .merits-shelfsub{font-size:.78em;line-height:1.4}html.comfort .merits .merits-cards{grid-template-columns:1fr}}
`;
