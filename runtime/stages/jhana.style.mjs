// Scoped styles for the jhana view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form compact rows directly above the shelves, and the per-card
// source notes sit below the shelves in separate 公式層 / 譬喻層 groups, so the span from the top
// row of cards to the shelves stays one compact block. scroll-margin-bottom on buttons (cards/shelves and the action row) keeps
// programmatic scroll-into-view (tap, focus, drag setup) from sliding a centre under the fixed
// source bar at the viewport bottom where the engine honours it (Chromium does; WebKit's minimal
// scroll may not, so a user scrolls a little further and the page reserves bottom room for the
// bar — see the e2e drag helper).
export const JHANA_CSS = `
.jhana{--j-ink:var(--ink,#2a2118);--j-surface:var(--surface,#fffaf0);--j-line:var(--line,#bba98c);--j-accent:var(--accent,#7a4a1c);--j-on-accent:var(--on-accent,#fff);--j-focus:var(--focus,#0b57d0);--j-note:var(--note,#efe3cc);
  color:var(--j-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.jhana *{box-sizing:border-box}
.jhana [hidden]{display:none!important}
.jhana h2,.jhana h3{margin:.9em 0 .3em;line-height:1.35}
.jhana h2{font-size:1.3em}
.jhana h3{font-size:1.1em}
.jhana p{margin:.4em 0}
.jhana .jhana-tag{display:inline-block;background:var(--j-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.jhana .jhana-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.jhana .jhana-panel{border:2px solid var(--j-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.jhana .jhana-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--j-accent);margin-left:.4em;animation:jhana-sway 3s ease-in-out infinite}
.jhana .jhana-caption{min-height:3.4em;background:var(--j-surface);border:1px solid var(--j-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.jhana .jhana-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.jhana button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--j-ink);background:var(--j-surface);border:2px solid var(--j-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.jhana .jhana-card,.jhana .jhana-shelf{scroll-margin-bottom:120px}
.jhana :focus-visible{outline:3px solid var(--j-focus);outline-offset:3px}
.jhana .jhana-cardgroup{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.2em 0 .6em}
.jhana .jhana-grouphead{grid-column:1/-1;font-weight:700;margin:.2em 0 0}
.jhana .jhana-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.jhana .jhana-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.jhana .jhana-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.jhana .jhana-card[aria-pressed="true"]{background:var(--j-accent);color:var(--j-on-accent)}
.jhana .jhana-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.jhana .jhana-cardstate{font-size:.875em;line-height:1.5}
.jhana .jhana-cardsrc{font-size:.875em;line-height:1.5;margin:0;background:var(--j-note);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.jhana .jhana-cardsrc cite{display:block;font-style:normal;opacity:.85;overflow-wrap:anywhere}
.jhana button[data-idle="true"]{border-style:dashed}
.jhana .jhana-shelves{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.jhana .jhana-shelf{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.jhana .jhana-shelf.is-over{outline:4px solid var(--j-focus);outline-offset:3px;background:var(--j-note)}
.jhana .jhana-shelflabel{font-size:1.25em;font-weight:700;line-height:1.4}
.jhana .jhana-shelfsub{font-size:.875em;line-height:1.5}
.jhana .jhana-shelfcount{font-size:.875em;line-height:1.5}
.jhana .jhana-srcs{display:grid;grid-template-columns:1fr;gap:.6rem;margin:.6em 0 .2em}
.jhana .jhana-srcshead{font-weight:700;margin:.2em 0}
.jhana .jhana-srcsgrid{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
.jhana .jhana-readout{background:var(--j-surface);border:1px solid var(--j-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.jhana .jhana-readout ul{margin:.3em 0;padding-left:1.2em}
.jhana .jhana-readout li{margin:.2em 0}
.jhana .jhana-note{font-size:.875em;color:inherit;opacity:.85}
.jhana .jhana-closing{border:2px solid var(--j-accent);border-radius:14px;background:var(--j-surface);padding:.3em 1em 1em;margin:1em 0}
.jhana .jhana-closing h2:focus{outline:none}
.jhana blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--j-accent);background:var(--j-note);border-radius:0 8px 8px 0}
.jhana blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
@keyframes jhana-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.jhana *,.jhana *::before,.jhana *::after{animation:none!important;transition:none!important}}
.jhana[data-calm="1"] *,.jhana[data-calm="1"] *::before,.jhana[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .jhana{font-size:max(28px,1rem)}
html.comfort .jhana *{animation:none!important;transition:none!important}
html.comfort .jhana .jhana-tag,html.comfort .jhana .jhana-note,html.comfort .jhana .jhana-cardsrc,html.comfort .jhana .jhana-cardstate,html.comfort .jhana .jhana-shelfsub,html.comfort .jhana .jhana-shelfcount,html.comfort .jhana blockquote cite{font-size:max(28px,1em)}
html.comfort .jhana button{min-height:56px;min-width:56px}
@media (max-width:560px){.jhana .jhana-panel{padding:.45em .55em .6em}.jhana .jhana-cardgroup{gap:.35rem;margin:.2em 0 .4em}.jhana .jhana-card{padding:.25em .5em}.jhana .jhana-cardlabel{font-size:1em;line-height:1.35}.jhana .jhana-cardstate{font-size:.78em;line-height:1.4}.jhana .jhana-cardsrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.jhana .jhana-srcs{grid-template-columns:1fr;gap:.35rem}.jhana .jhana-srcsgrid{grid-template-columns:1fr;gap:.35rem}.jhana .jhana-shelves{grid-template-columns:1fr;gap:.35rem}.jhana .jhana-shelf{min-height:96px;padding:.3em .5em}.jhana .jhana-shelflabel{font-size:1.05em;line-height:1.35}.jhana .jhana-shelfsub{font-size:.78em;line-height:1.4}}
`;
