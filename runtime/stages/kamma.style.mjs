// Scoped styles for the kamma view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const KAMMA_CSS = `
.kamma{--km-ink:var(--ink,#2a2118);--km-surface:var(--surface,#fffaf0);--km-line:var(--line,#bba98c);--km-accent:var(--accent,#7a4a1c);--km-on-accent:var(--on-accent,#fff);--km-focus:var(--focus,#0b57d0);--km-note:var(--note,#efe3cc);
  color:var(--km-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.kamma *{box-sizing:border-box}
.kamma [hidden]{display:none!important}
.kamma h2,.kamma h3,.kamma h4{margin:.9em 0 .3em;line-height:1.35}
.kamma h2{font-size:1.3em}
.kamma h3{font-size:1.1em}
.kamma p{margin:.4em 0}
.kamma .kamma-tag{display:inline-block;background:var(--km-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.kamma .kamma-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.kamma .kamma-stage{position:relative;border:2px solid var(--km-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.kamma .kamma-stage svg{display:block;width:100%;height:100%}
.kamma .kamma-caption{min-height:3.4em;background:var(--km-surface);border:1px solid var(--km-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.kamma .kamma-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.kamma button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--km-ink);background:var(--km-surface);border:2px solid var(--km-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.kamma .kamma-observe{flex:1 1 9em}
.kamma button[aria-pressed=true]{background:var(--km-accent);color:var(--km-on-accent)}
.kamma button[aria-disabled=true]{color:var(--km-ink);background:var(--km-note);border-style:dashed;border-color:var(--km-line);cursor:not-allowed}
.kamma :focus-visible{outline:3px solid var(--km-focus);outline-offset:3px}
.kamma .kamma-readout{background:var(--km-surface);border:1px solid var(--km-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.kamma .kamma-case{border-top:1px solid var(--km-line);padding-top:.3em}
.kamma .kamma-case:first-of-type{border-top:none;padding-top:0}
.kamma .kamma-note{font-size:.875em;color:inherit;opacity:.85}
.kamma .kamma-closing{border:2px solid var(--km-accent);border-radius:14px;background:var(--km-surface);padding:.3em 1em 1em;margin:1em 0}
.kamma .kamma-closing h2:focus{outline:none}
.kamma blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--km-accent);background:var(--km-note);border-radius:0 8px 8px 0}
.kamma blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.kamma .km-tx{transition:transform .7s ease}
.kamma .km-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.kamma .km-token{cursor:grab;touch-action:none}
.kamma .km-token:active{cursor:grabbing}
.kamma .km-mat{fill:#fff6dd;stroke:var(--km-line);stroke-width:1;transition:fill .6s ease,opacity .6s ease}
.kamma[data-observed-first="1"] .km-mat-first{fill:#e9d9ae}
.kamma[data-observed-second="1"] .km-mat-second{fill:#e9d9ae}
.kamma[data-observed-third="1"] .km-mat-third{fill:#e9d9ae}
.kamma[data-observed-fourth="1"] .km-mat-fourth{fill:#e9d9ae}
.kamma .km-ring{opacity:0;transition:opacity .6s ease;pointer-events:none}
.kamma[data-front="first"] .km-ring-first{opacity:1}
.kamma[data-front="second"] .km-ring-second{opacity:1}
.kamma[data-front="third"] .km-ring-third{opacity:1}
.kamma[data-front="fourth"] .km-ring-fourth{opacity:1}
.kamma .km-sway{animation:kamma-sway 6s ease-in-out infinite alternate}
@keyframes kamma-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
@media (prefers-reduced-motion:reduce){.kamma *,.kamma *::before,.kamma *::after{animation:none!important;transition:none!important}}
.kamma[data-calm="1"] *,.kamma[data-calm="1"] *::before,.kamma[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .kamma{font-size:max(28px,1rem)}
html.comfort .kamma *{animation:none!important;transition:none!important}
html.comfort .kamma .kamma-tag,html.comfort .kamma .kamma-note,html.comfort .kamma blockquote cite{font-size:max(28px,1em)}
html.comfort .kamma button{min-height:56px;min-width:56px}
`;
