// Scoped styles for the mindfulness view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Colours come from theme variables only, so text stays >= 4.5:1 in light and dark themes.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form two compact rows directly above the reading panel, so the span
// from the top row of cards to the panel stays one compact block and turning a card never moves
// the panel. The active snippet is rendered only inside the reading panel. scroll-margin-bottom
// on the cards/reading panel keeps programmatic scroll-into-view (tap, focus, drag setup) from
// sliding a centre under the fixed source bar where the engine honours it (Chromium does;
// WebKit's minimal scroll may not, so a user scrolls a little further and the page reserves
// bottom room for the bar — see the e2e drag helper).
export const MINDFULNESS_CSS = `
.mindfulness{--mf-ink:var(--ink,#2a2118);--mf-surface:var(--surface,#fffaf0);--mf-line:var(--line,#bba98c);--mf-accent:var(--accent,#7a4a1c);--mf-on-accent:var(--on-accent,#fff);--mf-focus:var(--focus,#0b57d0);--mf-note:var(--note,#efe3cc);
  color:var(--mf-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.mindfulness *{box-sizing:border-box}
.mindfulness [hidden]{display:none!important}
.mindfulness h2,.mindfulness h3{margin:.9em 0 .3em;line-height:1.35}
.mindfulness h2{font-size:1.3em}
.mindfulness h3{font-size:1.1em}
.mindfulness p{margin:.4em 0}
.mindfulness .mindfulness-tag{display:inline-block;background:var(--mf-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.mindfulness .mindfulness-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.mindfulness .mindfulness-panel{border:2px solid var(--mf-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.mindfulness .mindfulness-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--mf-accent);margin-left:.4em;animation:mindfulness-sway 3s ease-in-out infinite}
.mindfulness .mindfulness-caption{min-height:3.4em;background:var(--mf-surface);border:1px solid var(--mf-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.mindfulness .mindfulness-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.mindfulness button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--mf-ink);background:var(--mf-surface);border:2px solid var(--mf-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.mindfulness .mindfulness-card,.mindfulness .mindfulness-readpanel{scroll-margin-bottom:120px}
.mindfulness :focus-visible{outline:3px solid var(--mf-focus);outline-offset:3px}
.mindfulness .mindfulness-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.mindfulness .mindfulness-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.mindfulness .mindfulness-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.mindfulness .mindfulness-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,14,.35);z-index:6}
.mindfulness .mindfulness-card[aria-pressed="true"]{background:var(--mf-accent);color:var(--mf-on-accent)}
.mindfulness .mindfulness-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.mindfulness .mindfulness-cardstate{font-size:.875em;line-height:1.5}
.mindfulness .mindfulness-cardsrc{font-size:.875em;line-height:1.5;margin:0;background:var(--mf-note);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.mindfulness .mindfulness-cardsrc cite{display:block;font-style:normal;opacity:.85;overflow-wrap:anywhere}
.mindfulness button[data-idle="true"]{border-style:dashed}
.mindfulness .mindfulness-readhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.mindfulness .mindfulness-readpanel{border:2px solid var(--mf-line);border-radius:12px;background:var(--mf-surface);padding:.6em;min-width:0;min-height:96px}
.mindfulness .mindfulness-readpanel.is-over{outline:4px solid var(--mf-focus);outline-offset:3px;background:var(--mf-note)}
.mindfulness .mindfulness-readlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.mindfulness .mindfulness-readempty{font-size:.875em;line-height:1.5}
.mindfulness .mindfulness-srcs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.mindfulness .mindfulness-readout{background:var(--mf-surface);border:1px solid var(--mf-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.mindfulness .mindfulness-readout ul{margin:.3em 0;padding-left:1.2em}
.mindfulness .mindfulness-readout li{margin:.2em 0}
.mindfulness .mindfulness-note{font-size:.875em;color:inherit;opacity:.85}
.mindfulness .mindfulness-closing{border:2px solid var(--mf-accent);border-radius:14px;background:var(--mf-surface);padding:.3em 1em 1em;margin:1em 0}
.mindfulness .mindfulness-closing h2:focus{outline:none}
.mindfulness blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--mf-accent);background:var(--mf-note);border-radius:0 8px 8px 0}
.mindfulness blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
@keyframes mindfulness-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.mindfulness *,.mindfulness *::before,.mindfulness *::after{animation:none!important;transition:none!important}}
.mindfulness[data-calm="1"] *,.mindfulness[data-calm="1"] *::before,.mindfulness[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .mindfulness{font-size:max(28px,1rem)}
html.comfort .mindfulness *{animation:none!important;transition:none!important}
html.comfort .mindfulness .mindfulness-tag,html.comfort .mindfulness .mindfulness-note,html.comfort .mindfulness .mindfulness-cardsrc,html.comfort .mindfulness .mindfulness-cardstate,html.comfort .mindfulness .mindfulness-readempty,html.comfort .mindfulness blockquote cite{font-size:max(28px,1em)}
html.comfort .mindfulness button{min-height:56px;min-width:56px}
@media (max-width:560px){.mindfulness .mindfulness-panel{padding:.45em .55em .6em}.mindfulness .mindfulness-cards{gap:.35rem;margin:.3em 0}.mindfulness .mindfulness-card{padding:.25em .5em}.mindfulness .mindfulness-cardlabel{font-size:1em;line-height:1.35}.mindfulness .mindfulness-cardstate{font-size:.78em;line-height:1.4}.mindfulness .mindfulness-cardsrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.mindfulness .mindfulness-srcs{grid-template-columns:1fr;gap:.35rem}.mindfulness .mindfulness-readhost{background:var(--mf-surface);border:2px solid var(--mf-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.mindfulness .mindfulness-readpanel{min-height:96px;padding:.3em .5em}.mindfulness .mindfulness-readlabel{font-size:1.05em;line-height:1.35}.mindfulness .mindfulness-readempty{font-size:.78em;line-height:1.4}}
`;
