// Scoped styles for the dead view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const DEAD_CSS = `
.dead{--d-ink:var(--ink,#2a2118);--d-surface:var(--surface,#fffaf0);--d-line:var(--line,#bba98c);--d-accent:var(--accent,#7a4a1c);--d-on-accent:var(--on-accent,#fff);--d-focus:var(--focus,#0b57d0);--d-note:var(--note,#efe3cc);
  color:var(--d-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.dead *{box-sizing:border-box}
.dead [hidden]{display:none!important}
.dead h2,.dead h3{margin:.9em 0 .3em;line-height:1.35}
.dead h2{font-size:1.3em}
.dead h3{font-size:1.1em}
.dead p{margin:.4em 0}
.dead .dead-tag{display:inline-block;background:var(--d-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.dead .dead-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.dead .dead-stage{position:relative;border:2px solid var(--d-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.dead .dead-stage svg{display:block;width:100%;height:100%}
.dead .dead-caption{min-height:3.4em;background:var(--d-surface);border:1px solid var(--d-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.dead .dead-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.dead button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--d-ink);background:var(--d-surface);border:2px solid var(--d-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.dead .dead-place{flex:1 1 9em}
.dead button[aria-pressed=true]{background:var(--d-accent);color:var(--d-on-accent)}
.dead button[aria-disabled=true]{border-style:dashed;background:var(--d-note);color:var(--d-ink)}
.dead :focus-visible{outline:3px solid var(--d-focus);outline-offset:3px}
.dead .dead-readout{background:var(--d-surface);border:1px solid var(--d-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.dead .dead-readout ul{margin:.3em 0;padding-left:1.2em}
.dead .dead-readout li{margin:.2em 0}
.dead .dead-note{font-size:.875em;color:inherit;opacity:.85}
.dead .dead-closing{border:2px solid var(--d-accent);border-radius:14px;background:var(--d-surface);padding:.3em 1em 1em;margin:1em 0}
.dead .dead-closing h2:focus{outline:none}
.dead blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--d-accent);background:var(--d-note);border-radius:0 8px 8px 0}
.dead blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
.dead .dead-rowname{font-weight:700}
/* scene art */
.dead .d-card{fill:#fff6dd;stroke:var(--d-line);stroke-width:1.2;transition:fill .6s ease}
.dead[data-beside=hell] .d-card-hell{fill:#e9d9ae}
.dead[data-beside=animal] .d-card-animal{fill:#e9d9ae}
.dead[data-beside=human] .d-card-human{fill:#e9d9ae}
.dead[data-beside=hungry] .d-card-hungry{fill:#e9d9ae}
.dead[data-beside=heaven] .d-card-heaven{fill:#e9d9ae}
.dead .d-mat{fill:#fff6dd;stroke:var(--d-line);stroke-width:1;transition:fill .6s ease}
.dead[data-placed-hell="1"] .d-mat-hell,.dead[data-beside=hell] .d-mat-hell{fill:#e9d9ae}
.dead[data-placed-animal="1"] .d-mat-animal,.dead[data-beside=animal] .d-mat-animal{fill:#e9d9ae}
.dead[data-placed-human="1"] .d-mat-human,.dead[data-beside=human] .d-mat-human{fill:#e9d9ae}
.dead[data-placed-hungry="1"] .d-mat-hungry,.dead[data-beside=hungry] .d-mat-hungry{fill:#e9d9ae}
.dead[data-placed-heaven="1"] .d-mat-heaven,.dead[data-beside=heaven] .d-mat-heaven{fill:#e9d9ae}
.dead .d-tx{transition:transform .7s ease}
.dead .d-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.dead .dead-token{cursor:grab;touch-action:none}
.dead .dead-token:active{cursor:grabbing}
.dead .d-sway{animation:dead-sway 6s ease-in-out infinite alternate}
@keyframes dead-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
@media (prefers-reduced-motion:reduce){.dead *,.dead *::before,.dead *::after{animation:none!important;transition:none!important}}
.dead[data-calm="1"] *,.dead[data-calm="1"] *::before,.dead[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .dead{font-size:max(28px,1rem)}
html.comfort .dead *{animation:none!important;transition:none!important}
html.comfort .dead .dead-tag,html.comfort .dead .dead-note,html.comfort .dead blockquote cite{font-size:max(28px,1em)}
html.comfort .dead button{min-height:56px;min-width:56px}
`;
