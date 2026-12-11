// Scoped styles for the council-700 view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const COUNCIL700_CSS = `
.council700{--c7-ink:var(--ink,#2a2118);--c7-muted:var(--muted,#54463a);--c7-surface:var(--surface,#fffaf0);--c7-line:var(--line,#bba98c);--c7-accent:var(--accent,#7a4a1c);--c7-on-accent:var(--on-accent,#fff);--c7-focus:var(--focus,#0b57d0);--c7-note:var(--note,#efe3cc);
  color:var(--c7-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.council700 *{box-sizing:border-box}
.council700 [hidden]{display:none!important}
.council700 h2,.council700 h3{margin:.9em 0 .3em;line-height:1.35}
.council700 h2{font-size:1.3em}
.council700 h3{font-size:1.1em}
.council700 p{margin:.4em 0}
.council700 .council700-tag{display:inline-block;background:var(--c7-note);color:var(--c7-ink);border:1px solid var(--c7-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.council700 .council700-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.council700 .council700-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--c7-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.council700 .council700-stage svg{display:block;width:100%;height:100%}
.council700 .council700-stage .council700-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.council700 .council700-stage .council700-art{position:relative;z-index:1}
.council700 .council700-caption{min-height:3.4em;background:var(--c7-surface);color:var(--c7-ink);border:1px solid var(--c7-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.council700 .council700-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.council700 button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--c7-ink);background:var(--c7-surface);border:2px solid var(--c7-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.council700 .council700-next{flex:1 1 9em}
.council700 button[aria-pressed=true]{background:var(--c7-accent);color:var(--c7-on-accent)}
.council700 button[data-idle=true]{color:var(--c7-muted);border-color:var(--c7-line);border-style:dashed;cursor:not-allowed}
.council700 :focus-visible{outline:3px solid var(--c7-focus);outline-offset:3px}
.council700 .council700-readout{background:var(--c7-surface);color:var(--c7-ink);border:1px solid var(--c7-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.council700 .council700-readout ul{margin:.3em 0;padding-left:1.2em}
.council700 .council700-readout li{margin:.2em 0}
.council700 .council700-note{font-size:.875em;color:var(--c7-muted)}
.council700 .council700-always{background:var(--c7-note);color:var(--c7-ink);border:1px solid var(--c7-accent);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.council700 .council700-cols{display:flex;flex-wrap:wrap;gap:.6rem;margin:.3em 0}
.council700 .council700-col{flex:1 1 10rem;min-width:0;border:1px solid var(--c7-line);border-radius:10px;padding:.4em .6em;background:var(--c7-note);color:var(--c7-ink)}
.council700 .council700-col-title{font-weight:700;margin:.1em 0 .3em}
.council700 .council700-closing{border:2px solid var(--c7-accent);border-radius:14px;background:var(--c7-surface);color:var(--c7-ink);padding:.3em 1em 1em;margin:1em 0}
.council700 .council700-closing h2:focus{outline:none}
.council700 blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--c7-accent);background:var(--c7-note);color:var(--c7-ink);border-radius:0 8px 8px 0}
.council700 blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--c7-muted)}
/* scene art */
.council700 .c7-slot{stroke:var(--c7-line);stroke-width:1;transition:fill .6s ease}
.council700 .c7-tx{transition:transform .7s ease}
.council700 .c7-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.council700 .council700-token{cursor:grab;touch-action:none}
.council700 .council700-token:active{cursor:grabbing}
.council700 .c7-sway{animation:council700-sway 6s ease-in-out infinite alternate}
@keyframes council700-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
.council700 .c7-clouds{animation:council700-drift 16s linear infinite}
@keyframes council700-drift{from{transform:translateX(0)}to{transform:translateX(-24px)}}
@media (prefers-reduced-motion:reduce){.council700 *,.council700 *::before,.council700 *::after{animation:none!important;transition:none!important}}
.council700[data-calm="1"] *,.council700[data-calm="1"] *::before,.council700[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .council700,.council700[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .council700 *,.council700[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .council700 .council700-tag,html.comfort .council700 .council700-note,html.comfort .council700 blockquote cite,.council700[data-comfort="1"] .council700-tag,.council700[data-comfort="1"] .council700-note,.council700[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .council700 button,.council700[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
