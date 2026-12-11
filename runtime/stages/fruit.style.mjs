// Scoped styles for the fruit view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const FRUIT_CSS = `
.fruit{--f-ink:var(--ink,#2a2118);--f-surface:var(--surface,#fffaf0);--f-line:var(--line,#bba98c);--f-accent:var(--accent,#7a4a1c);--f-on-accent:var(--on-accent,#fff);--f-focus:var(--focus,#0b57d0);--f-note:var(--note,#efe3cc);
  color:var(--f-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.fruit *{box-sizing:border-box}
.fruit [hidden]{display:none!important}
.fruit h2,.fruit h3,.fruit h4{margin:.9em 0 .3em;line-height:1.35}
.fruit h2{font-size:1.3em}
.fruit h3{font-size:1.1em}
.fruit p{margin:.4em 0}
.fruit .fruit-tag{display:inline-block;background:var(--f-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.fruit .fruit-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.fruit .fruit-stage{position:relative;border:2px solid var(--f-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.fruit .fruit-stage svg{display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none}
.fruit .fruit-caption{min-height:3.4em;background:var(--f-surface);border:1px solid var(--f-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.fruit .fruit-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.fruit button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--f-ink);background:var(--f-surface);border:2px solid var(--f-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.fruit .fruit-ask{flex:1 1 9em}
.fruit button[aria-pressed=true]{background:var(--f-accent);color:var(--f-on-accent)}
.fruit button[aria-disabled=true]{border-style:dashed;background:var(--f-note);color:var(--f-ink)}
.fruit :focus-visible{outline:3px solid var(--f-focus);outline-offset:3px}
.fruit .fruit-readout{background:var(--f-surface);border:1px solid var(--f-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.fruit .fruit-step{border-top:1px solid var(--f-line);padding-top:.3em}
.fruit .fruit-step:first-of-type{border-top:none;padding-top:0}
.fruit .fruit-note{font-size:.875em;color:inherit;opacity:.85}
.fruit .fruit-closing{border:2px solid var(--f-accent);border-radius:14px;background:var(--f-surface);padding:.3em 1em 1em;margin:1em 0}
.fruit .fruit-closing h2:focus{outline:none}
.fruit blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--f-accent);background:var(--f-note);border-radius:0 8px 8px 0}
.fruit blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.fruit .f-card{transition:transform .7s ease;cursor:grab;touch-action:none}
.fruit[data-dragging="1"] .f-card{transition:none;cursor:grabbing}
.fruit .f-sway{animation:fruit-sway 3.2s ease-in-out infinite alternate}
@keyframes fruit-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
.fruit .f-slot{fill:#fffaf0;fill-opacity:.35;stroke:var(--f-line);stroke-width:1.6;stroke-dasharray:5 4}
.fruit[data-revealed-servant="1"] .f-slot-servant{fill-opacity:.9}
.fruit[data-revealed-dependent="1"] .f-slot-dependent{fill-opacity:.9}
.fruit[data-revealed-deeper="1"] .f-slot-deeper{fill-opacity:.9}
.fruit[data-revealed-confession="1"] .f-slot-confession{fill-opacity:.9}
@media (prefers-reduced-motion:reduce){.fruit *,.fruit *::before,.fruit *::after{animation:none!important;transition:none!important}}
.fruit[data-calm="1"] *,.fruit[data-calm="1"] *::before,.fruit[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .fruit{font-size:max(28px,1rem)}
html.comfort .fruit *{animation:none!important;transition:none!important}
html.comfort .fruit .fruit-tag,html.comfort .fruit .fruit-note,html.comfort .fruit blockquote cite{font-size:max(28px,1em)}
html.comfort .fruit button{min-height:56px;min-width:56px}
`;
