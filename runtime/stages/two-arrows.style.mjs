// Scoped styles for the two-arrows view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const TWO_ARROWS_CSS = `
.two-arrows{--t-ink:var(--ink,#2a2118);--t-surface:var(--surface,#fffaf0);--t-line:var(--line,#bba98c);--t-accent:var(--accent,#7a4a1c);--t-on-accent:var(--on-accent,#fff);--t-focus:var(--focus,#0b57d0);--t-note:var(--note,#efe3cc);
  color:var(--t-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.two-arrows *{box-sizing:border-box}
.two-arrows [hidden]{display:none!important}
.two-arrows h2,.two-arrows h3{margin:.9em 0 .3em;line-height:1.35}
.two-arrows h2{font-size:1.3em}
.two-arrows h3{font-size:1.1em}
.two-arrows p{margin:.4em 0}
.two-arrows .two-arrows-tag{display:inline-block;background:var(--t-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.two-arrows .two-arrows-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.two-arrows .two-arrows-stage{position:relative;border:2px solid var(--t-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.two-arrows .two-arrows-stage svg{display:block;width:100%;height:100%}
.two-arrows .two-arrows-caption{min-height:3.4em;background:var(--t-surface);border:1px solid var(--t-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.two-arrows .two-arrows-actions{display:flex;flex-direction:column;gap:.6rem;margin:.6em 0}
.two-arrows .two-arrows-tile{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;background:var(--t-surface);border:1px solid var(--t-line);border-radius:10px;padding:.5em .7em}
.two-arrows .two-arrows-tile-label{flex:1 1 10em;font-weight:700}
.two-arrows button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--t-ink);background:var(--t-surface);border:2px solid var(--t-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.two-arrows .two-arrows-place{flex:1 1 8em}
.two-arrows .two-arrows-row{display:flex;flex-wrap:wrap;gap:.6rem}
.two-arrows .two-arrows-row button{flex:1 1 8em}
.two-arrows button[aria-pressed=true]{background:var(--t-accent);color:var(--t-on-accent)}
.two-arrows button[aria-disabled=true]{color:var(--t-ink);background:var(--t-note);border-style:dashed;border-color:var(--t-line);cursor:not-allowed}
.two-arrows :focus-visible{outline:3px solid var(--t-focus);outline-offset:3px}
.two-arrows .two-arrows-readout{background:var(--t-surface);border:1px solid var(--t-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.two-arrows .two-arrows-readout ul{margin:.3em 0;padding-left:1.2em}
.two-arrows .two-arrows-readout li{margin:.2em 0}
.two-arrows .two-arrows-note{font-size:.875em;color:inherit;opacity:.85}
.two-arrows .two-arrows-closing{border:2px solid var(--t-accent);border-radius:14px;background:var(--t-surface);padding:.3em 1em 1em;margin:1em 0}
.two-arrows .two-arrows-closing h2:focus{outline:none}
.two-arrows blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--t-accent);background:var(--t-note);border-radius:0 8px 8px 0}
.two-arrows blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.two-arrows .t-arrow{opacity:0;transition:opacity .9s ease}
.two-arrows[data-first="1"] .t-arrow-first{opacity:1}
.two-arrows[data-second="1"] .t-arrow-second{opacity:1}
.two-arrows .t-sway{animation:two-arrows-sway 7s linear infinite}
.two-arrows .t-sway2{animation:two-arrows-sway 11s linear infinite reverse}
@keyframes two-arrows-sway{from{transform:translateX(0)}to{transform:translateX(-10px)}}
@media (prefers-reduced-motion:reduce){.two-arrows *,.two-arrows *::before,.two-arrows *::after{animation:none!important;transition:none!important}}
.two-arrows[data-calm="1"] *,.two-arrows[data-calm="1"] *::before,.two-arrows[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .two-arrows{font-size:max(28px,1rem)}
html.comfort .two-arrows *{animation:none!important;transition:none!important}
html.comfort .two-arrows .two-arrows-tag,html.comfort .two-arrows .two-arrows-note,html.comfort .two-arrows blockquote cite{font-size:max(28px,1em)}
html.comfort .two-arrows button{min-height:56px;min-width:56px}
`;
