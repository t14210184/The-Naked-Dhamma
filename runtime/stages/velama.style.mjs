// Scoped styles for the velama view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const VELAMA_CSS = `
.velama{--v-ink:var(--ink,#2a2118);--v-surface:var(--surface,#fffaf0);--v-line:var(--line,#bba98c);--v-accent:var(--accent,#7a4a1c);--v-on-accent:var(--on-accent,#fff);--v-focus:var(--focus,#0b57d0);--v-note:var(--note,#efe3cc);
  color:var(--v-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.velama *{box-sizing:border-box}
.velama [hidden]{display:none!important}
.velama h2,.velama h3,.velama h4{margin:.9em 0 .3em;line-height:1.35}
.velama h2{font-size:1.3em}
.velama h3{font-size:1.1em}
.velama h4{font-size:1em}
.velama p{margin:.4em 0}
.velama .velama-tag{display:inline-block;background:var(--v-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.velama .velama-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.velama .velama-stage{position:relative;border:2px solid var(--v-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.velama .velama-stage svg{display:block;width:100%;height:100%}
.velama .velama-caption{min-height:3.4em;background:var(--v-surface);border:1px solid var(--v-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.velama .velama-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.velama button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--v-ink);background:var(--v-surface);border:2px solid var(--v-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.velama .velama-lay,.velama .velama-place{flex:1 1 9em}
.velama button[aria-pressed=true]{background:var(--v-accent);color:var(--v-on-accent)}
.velama button[aria-disabled=true]{color:var(--v-ink);background:var(--v-note);border-style:dashed;border-color:var(--v-line);cursor:not-allowed}
.velama :focus-visible{outline:3px solid var(--v-focus);outline-offset:3px}
.velama .velama-readout{background:var(--v-surface);border:1px solid var(--v-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.velama .velama-side{border-top:1px solid var(--v-line);padding-top:.3em;margin-top:.5em}
.velama .velama-note{font-size:.875em;color:inherit;opacity:.85}
.velama .velama-closing{border:2px solid var(--v-accent);border-radius:14px;background:var(--v-surface);padding:.3em 1em 1em;margin:1em 0}
.velama .velama-closing h2:focus{outline:none}
.velama blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--v-accent);background:var(--v-note);border-radius:0 8px 8px 0}
.velama blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.velama .v-banner{animation:velama-sway 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0%}
.velama .v-gifts{opacity:0;transition:opacity .8s ease}
.velama[data-laid-pali="1"] .v-gifts-pali{opacity:1}
.velama[data-laid-ma="1"] .v-gifts-ma{opacity:1}
.velama .v-card{opacity:0;transition:opacity .6s ease}
.velama[data-placed-pali="1"] .v-card-pali{opacity:1}
.velama[data-placed-ma="1"] .v-card-ma{opacity:1}
.velama .v-seat{transition:opacity .5s ease}
.velama[data-table=pali] .v-seat-ma,.velama[data-table=ma] .v-seat-pali{opacity:.55}
@keyframes velama-sway{from{transform:rotate(-1.4deg)}to{transform:rotate(1.4deg)}}
@media (prefers-reduced-motion:reduce){.velama *,.velama *::before,.velama *::after{animation:none!important;transition:none!important}}
.velama[data-calm="1"] *,.velama[data-calm="1"] *::before,.velama[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .velama{font-size:max(28px,1rem)}
html.comfort .velama *{animation:none!important;transition:none!important}
html.comfort .velama .velama-tag,html.comfort .velama .velama-note,html.comfort .velama blockquote cite{font-size:max(28px,1em)}
html.comfort .velama button{min-height:56px;min-width:56px}
`;
