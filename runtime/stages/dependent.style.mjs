// Scoped styles for the dependent view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form three compact rows-sets directly above the board, and the per-card
// source notes sit below the board, so the span from the top row of cards to the board stays one
// compact block. scroll-margin-bottom on buttons (cards/board and the action row) keeps programmatic
// scroll-into-view (tap, focus, drag setup) from sliding a centre under the fixed source bar where the
// engine honours it (Chromium does; WebKit's minimal scroll may not, so a user scrolls a little further
// and the page reserves bottom room for the bar — see the e2e drag helper).
// The paper-cut stage (.dependent-stage) is decorative aria-hidden art (see dependent.art.mjs):
// no text inside the SVG, themed surfaces via the same --dp-* variables, and the calm / comfort /
// reduced-motion rules above already stop its drift, tag and cord transitions.
export const DEPENDENT_CSS = `
.dependent{--dp-ink:var(--ink,#2a2118);--dp-surface:var(--surface,#fffaf0);--dp-line:var(--line,#bba98c);--dp-accent:var(--accent,#7a4a1c);--dp-on-accent:var(--on-accent,#fff);--dp-focus:var(--focus,#0b57d0);--dp-note:var(--note,#efe3cc);
  color:var(--dp-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.dependent *{box-sizing:border-box}
.dependent [hidden]{display:none!important}
.dependent h2,.dependent h3,.dependent h4{margin:.9em 0 .3em;line-height:1.35}
.dependent h2{font-size:1.3em}
.dependent h3{font-size:1.1em}
.dependent h4{font-size:1em}
.dependent p{margin:.4em 0}
.dependent .dependent-tag{display:inline-block;background:var(--dp-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.dependent .dependent-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.dependent .dependent-panel{border:2px solid var(--dp-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.dependent .dependent-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--dp-accent);margin-left:.4em;animation:dependent-sway 3s ease-in-out infinite}
.dependent .dependent-caption{min-height:3.4em;background:var(--dp-surface);border:1px solid var(--dp-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.dependent .dependent-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.dependent button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--dp-ink);background:var(--dp-surface);border:2px solid var(--dp-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.dependent .dependent-card,.dependent .dependent-board{scroll-margin-bottom:120px}
.dependent :focus-visible{outline:3px solid var(--dp-focus);outline-offset:3px}
.dependent .dependent-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:.4em 0}
.dependent .dependent-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.dependent .dependent-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.dependent .dependent-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.dependent .dependent-card[aria-pressed="true"]{background:var(--dp-accent);color:var(--dp-on-accent)}
.dependent .dependent-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.dependent .dependent-cardstate{font-size:.875em;line-height:1.5}
.dependent .dependent-cardsrc{font-size:.875em;line-height:1.5;margin:0;background:var(--dp-note);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.dependent .dependent-cardsrc cite{display:block;font-style:normal;opacity:.85;overflow-wrap:anywhere}
.dependent button[data-idle="true"]{border-style:dashed}
.dependent .dependent-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.dependent .dependent-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.dependent .dependent-board.is-over{outline:4px solid var(--dp-focus);outline-offset:3px;background:var(--dp-note)}
.dependent .dependent-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.dependent .dependent-boardsub{font-size:.875em;line-height:1.5}
.dependent .dependent-chain{font-size:.875em;line-height:1.6;overflow-wrap:anywhere}
.dependent .dependent-srcs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.dependent .dependent-readout{background:var(--dp-surface);border:1px solid var(--dp-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.dependent .dependent-readout ul{margin:.3em 0;padding-left:1.2em}
.dependent .dependent-readout li{margin:.2em 0}
.dependent .dependent-cease{background:var(--dp-note);border-radius:8px;padding:.2em .8em .5em;margin:.5em 0}
.dependent .dependent-cease blockquote{margin:.3em 0}
.dependent .dependent-note{font-size:.875em;color:inherit;opacity:.85}
.dependent .dependent-closing{border:2px solid var(--dp-accent);border-radius:14px;background:var(--dp-surface);padding:.3em 1em 1em;margin:1em 0}
.dependent .dependent-closing h2:focus{outline:none}
.dependent blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--dp-accent);background:var(--dp-note);border-radius:0 8px 8px 0}
.dependent blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
@keyframes dependent-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.dependent *,.dependent *::before,.dependent *::after{animation:none!important;transition:none!important}}
.dependent[data-calm="1"] *,.dependent[data-calm="1"] *::before,.dependent[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .dependent{font-size:max(28px,1rem)}
html.comfort .dependent *{animation:none!important;transition:none!important}
html.comfort .dependent .dependent-tag,html.comfort .dependent .dependent-note,html.comfort .dependent .dependent-cardsrc,html.comfort .dependent .dependent-cardstate,html.comfort .dependent .dependent-boardsub,html.comfort .dependent .dependent-chain,html.comfort .dependent blockquote cite{font-size:max(28px,1em)}
html.comfort .dependent button{min-height:56px;min-width:56px}
@media (max-width:560px){html.comfort .dependent .dependent-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:360px){html.comfort .dependent .dependent-cards{grid-template-columns:1fr}}
@media (min-width:560px){.dependent .dependent-cards{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:560px){.dependent .dependent-panel{padding:.45em .55em .6em}.dependent .dependent-cards{gap:.35rem;margin:.3em 0}.dependent .dependent-card{padding:.25em .5em}.dependent .dependent-cardlabel{font-size:1em;line-height:1.35}.dependent .dependent-cardstate{font-size:.78em;line-height:1.4}.dependent .dependent-cardsrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.dependent .dependent-srcs{grid-template-columns:1fr;gap:.35rem}.dependent .dependent-boardhost{background:var(--dp-surface);border:2px solid var(--dp-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.dependent .dependent-board{min-height:96px;padding:.3em .5em}.dependent .dependent-boardlabel{font-size:1.05em;line-height:1.35}.dependent .dependent-boardsub{font-size:.78em;line-height:1.4}.dependent .dependent-chain{font-size:.78em;line-height:1.45}}
.dependent .dependent-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--dp-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;margin:.5em 0;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.dependent .dependent-stage svg{display:block;width:100%;height:100%}
.dependent .dependent-stage .dependent-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.dependent .dependent-stage .dependent-art{position:relative;z-index:1}
.dependent .d-tag{opacity:.45;transition:opacity .5s ease}
.dependent .d-tag.on{opacity:1}
.dependent .d-tagmove{transform-box:fill-box;transform-origin:50% 0;transition:transform .6s cubic-bezier(.3,.8,.4,1)}
.dependent .d-tag.off .d-tagmove{transform:translateY(9px) rotate(-7deg)}
.dependent .d-link{opacity:0;transition:opacity .5s ease}
.dependent .d-link.on{opacity:1}
.dependent .d-clouds{animation:dependent-drift 18s linear infinite}
@keyframes dependent-drift{from{transform:translateX(0)}to{transform:translateX(-22px)}}
`;
