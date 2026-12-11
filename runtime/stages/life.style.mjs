// Scoped styles for the life view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const LIFE_CSS = `
.life{--l-ink:var(--ink,#2a2118);--l-surface:var(--surface,#fffaf0);--l-line:var(--line,#bba98c);--l-accent:var(--accent,#7a4a1c);--l-on-accent:var(--on-accent,#fff);--l-focus:var(--focus,#0b57d0);--l-note:var(--note,#efe3cc);
  color:var(--l-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.life *{box-sizing:border-box}
.life [hidden]{display:none!important}
.life h2,.life h3,.life h4{margin:.9em 0 .3em;line-height:1.35}
.life h2{font-size:1.3em}
.life h3{font-size:1.1em}
.life h4{font-size:1em}
.life p{margin:.4em 0}
.life .life-tag{display:inline-block;background:var(--l-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.life .life-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.life .life-stage{position:relative;border:2px solid var(--l-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.life .life-stage svg{display:block;width:100%;height:100%}
.life .life-caption{min-height:3.4em;background:var(--l-surface);border:1px solid var(--l-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.life .life-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.life button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--l-ink);background:var(--l-surface);border:2px solid var(--l-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.life .life-view{flex:1 1 9em}
.life button[aria-pressed=true]{background:var(--l-accent);color:var(--l-on-accent)}
.life button[aria-disabled=true]{color:var(--l-ink);background:var(--l-note);border-style:dashed;border-color:var(--l-line);cursor:not-allowed}
.life :focus-visible{outline:3px solid var(--l-focus);outline-offset:3px}
.life .life-readout{background:var(--l-surface);border:1px solid var(--l-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.life .life-note{font-size:.875em;color:inherit;opacity:.85}
.life .life-card-block{border-top:1px solid var(--l-line);padding-top:.2em}
.life .life-closing{border:2px solid var(--l-accent);border-radius:14px;background:var(--l-surface);padding:.3em 1em 1em;margin:1em 0}
.life .life-closing h2:focus{outline:none}
.life blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--l-accent);background:var(--l-note);border-radius:0 8px 8px 0}
.life blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art: abstract cards only, no faces */
.life .l-tray{fill:#fff6dd;stroke:var(--l-line);stroke-width:1.6}
.life .life-card{cursor:grab;touch-action:none}
.life .life-card:active{cursor:grabbing}
.life .l-tx{transition:transform .7s ease}
.life .l-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.life .l-card-body{fill:#fffaf0;stroke:#b39a72;stroke-width:1.4;transition:fill .6s ease}
.life[data-seen-life="1"] .l-card-life .l-card-body{fill:#e9d9ae}
.life[data-seen-illness="1"] .l-card-illness .l-card-body{fill:#e9d9ae}
.life[data-seen-appearance="1"] .l-card-appearance .l-card-body{fill:#e9d9ae}
.life[data-seen-influence="1"] .l-card-influence .l-card-body{fill:#e9d9ae}
.life[data-seen-wealth="1"] .l-card-wealth .l-card-body{fill:#e9d9ae}
.life[data-seen-family="1"] .l-card-family .l-card-body{fill:#e9d9ae}
.life[data-seen-wisdom="1"] .l-card-wisdom .l-card-body{fill:#e9d9ae}
.life .l-sway{animation:life-sway 6s ease-in-out infinite alternate}
@keyframes life-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
@media (prefers-reduced-motion:reduce){.life *,.life *::before,.life *::after{animation:none!important;transition:none!important}}
.life[data-calm="1"] *,.life[data-calm="1"] *::before,.life[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .life{font-size:max(28px,1rem)}
html.comfort .life *{animation:none!important;transition:none!important}
html.comfort .life .life-tag,html.comfort .life .life-note,html.comfort .life blockquote cite{font-size:max(28px,1em)}
html.comfort .life button{min-height:56px;min-width:56px}
`;
