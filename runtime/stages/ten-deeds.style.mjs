// Scoped styles for the ten-deeds view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const TEN_DEEDS_CSS = `
.ten-deeds{--td-ink:var(--ink,#2a2118);--td-surface:var(--surface,#fffaf0);--td-line:var(--line,#bba98c);--td-accent:var(--accent,#7a4a1c);--td-on-accent:var(--on-accent,#fff);--td-focus:var(--focus,#0b57d0);--td-note:var(--note,#efe3cc);
  color:var(--td-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.ten-deeds *{box-sizing:border-box}
.ten-deeds [hidden]{display:none!important}
.ten-deeds h2,.ten-deeds h3,.ten-deeds h4{margin:.9em 0 .3em;line-height:1.35}
.ten-deeds h2{font-size:1.3em}
.ten-deeds h3{font-size:1.1em}
.ten-deeds p{margin:.4em 0}
.ten-deeds .ten-deeds-tag{display:inline-block;background:var(--td-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.ten-deeds .ten-deeds-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.ten-deeds .ten-deeds-stage{position:relative;border:2px solid var(--td-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.ten-deeds .ten-deeds-stage svg{display:block;width:100%;height:100%}
.ten-deeds .ten-deeds-caption{min-height:3.4em;background:var(--td-surface);border:1px solid var(--td-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.ten-deeds .ten-deeds-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.ten-deeds button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--td-ink);background:var(--td-surface);border:2px solid var(--td-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.ten-deeds .ten-deeds-place{flex:1 1 9em}
.ten-deeds button[aria-pressed=true]{background:var(--td-accent);color:var(--td-on-accent)}
.ten-deeds button[aria-disabled=true]{color:var(--td-ink);background:var(--td-note);border-style:dashed;border-color:var(--td-line);cursor:not-allowed}
.ten-deeds :focus-visible{outline:3px solid var(--td-focus);outline-offset:3px}
.ten-deeds .ten-deeds-readout{background:var(--td-surface);border:1px solid var(--td-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.ten-deeds .ten-deeds-feedback{background:var(--td-surface);border:2px solid var(--td-accent);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.ten-deeds .ten-deeds-row{border-top:1px solid var(--td-line);padding-top:.3em}
.ten-deeds .ten-deeds-feedback .ten-deeds-row{border-top:none;padding-top:0}
.ten-deeds .ten-deeds-row cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
.ten-deeds .ten-deeds-note{font-size:.875em;color:inherit;opacity:.85}
.ten-deeds .ten-deeds-closing{border:2px solid var(--td-accent);border-radius:14px;background:var(--td-surface);padding:.3em 1em 1em;margin:1em 0}
.ten-deeds .ten-deeds-closing h2:focus{outline:none}
.ten-deeds blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--td-accent);background:var(--td-note);border-radius:0 8px 8px 0}
.ten-deeds blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.ten-deeds .td-tx{transition:transform .7s ease}
.ten-deeds .td-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.ten-deeds .td-token{cursor:grab;touch-action:none}
.ten-deeds .td-token:active{cursor:grabbing}
.ten-deeds .td-sway{animation:ten-deeds-sway 6s ease-in-out infinite alternate}
@keyframes ten-deeds-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
@media (prefers-reduced-motion:reduce){.ten-deeds *,.ten-deeds *::before,.ten-deeds *::after{animation:none!important;transition:none!important}}
.ten-deeds[data-calm="1"] *,.ten-deeds[data-calm="1"] *::before,.ten-deeds[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .ten-deeds{font-size:max(28px,1rem)}
html.comfort .ten-deeds *{animation:none!important;transition:none!important}
html.comfort .ten-deeds .ten-deeds-tag,html.comfort .ten-deeds .ten-deeds-note,html.comfort .ten-deeds blockquote cite,html.comfort .ten-deeds .ten-deeds-row cite{font-size:max(28px,1em)}
html.comfort .ten-deeds button{min-height:56px;min-width:56px}
`;
