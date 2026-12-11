// Scoped styles for the four-truths view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const FOUR_TRUTHS_CSS = `
.four-truths{--ft-ink:var(--ink,#2a2118);--ft-surface:var(--surface,#fffaf0);--ft-line:var(--line,#bba98c);--ft-accent:var(--accent,#7a4a1c);--ft-on-accent:var(--on-accent,#fff);--ft-focus:var(--focus,#0b57d0);--ft-note:var(--note,#efe3cc);
  color:var(--ft-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.four-truths *{box-sizing:border-box}
.four-truths [hidden]{display:none!important}
.four-truths h2,.four-truths h3{margin:.9em 0 .3em;line-height:1.35}
.four-truths h2{font-size:1.3em}
.four-truths h3{font-size:1.1em}
.four-truths p{margin:.4em 0}
.four-truths .four-truths-tag{display:inline-block;background:var(--ft-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.four-truths .four-truths-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.four-truths .four-truths-stage{position:relative;border:2px solid var(--ft-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.four-truths .four-truths-stage svg{display:block;width:100%;height:100%}
.four-truths .four-truths-caption{min-height:3.4em;background:var(--ft-surface);border:1px solid var(--ft-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.four-truths .four-truths-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.four-truths button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--ft-ink);background:var(--ft-surface);border:2px solid var(--ft-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.four-truths .four-truths-place,.four-truths .four-truths-select{flex:1 1 9em}
.four-truths button[aria-pressed=true]{background:var(--ft-accent);color:var(--ft-on-accent)}
.four-truths button[data-idle="true"]{border-style:dashed}
.four-truths :focus-visible{outline:3px solid var(--ft-focus);outline-offset:3px}
.four-truths .four-truths-readout{background:var(--ft-surface);border:1px solid var(--ft-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.four-truths .four-truths-readout ul{margin:.3em 0;padding-left:1.2em}
.four-truths .four-truths-readout li{margin:.2em 0}
.four-truths .four-truths-note{font-size:.875em;color:inherit;opacity:.85}
.four-truths .four-truths-closing{border:2px solid var(--ft-accent);border-radius:14px;background:var(--ft-surface);padding:.3em 1em 1em;margin:1em 0}
.four-truths .four-truths-closing h2:focus{outline:none}
.four-truths blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--ft-accent);background:var(--ft-note);border-radius:0 8px 8px 0}
.four-truths blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
.four-truths .four-truths-cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.four-truths .ft-wheel-spin{transform-box:fill-box;transform-origin:center;animation:four-truths-spin 28s linear infinite}
.four-truths .ft-tx{transition:transform .8s cubic-bezier(.35,0,.85,.6)}
.four-truths .ft-ty{transition:transform .8s cubic-bezier(.35,0,.85,.6)}
.four-truths .ft-sway{animation:four-truths-sway 5s ease-in-out infinite alternate}
@keyframes four-truths-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes four-truths-sway{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@media (prefers-reduced-motion:reduce){.four-truths *,.four-truths *::before,.four-truths *::after{animation:none!important;transition:none!important}}
.four-truths[data-calm="1"] *,.four-truths[data-calm="1"] *::before,.four-truths[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .four-truths{font-size:max(28px,1rem)}
html.comfort .four-truths *{animation:none!important;transition:none!important}
html.comfort .four-truths .four-truths-tag,html.comfort .four-truths .four-truths-note,html.comfort .four-truths blockquote cite,html.comfort .four-truths .four-truths-cite{font-size:max(28px,1em)}
html.comfort .four-truths button{min-height:56px;min-width:56px}
`;
