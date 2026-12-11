// Scoped styles for the leaks view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const LEAKS_CSS = `
.leaks{--s-ink:var(--ink,#2a2118);--s-surface:var(--surface,#fffaf0);--s-line:var(--line,#bba98c);--s-accent:var(--accent,#7a4a1c);--s-on-accent:var(--on-accent,#fff);--s-focus:var(--focus,#0b57d0);--s-note:var(--note,#efe3cc);
  color:var(--s-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.leaks *{box-sizing:border-box}
.leaks [hidden]{display:none!important}
.leaks h2,.leaks h3,.leaks h4{margin:.9em 0 .3em;line-height:1.35}
.leaks h2{font-size:1.3em}
.leaks h3{font-size:1.1em}
.leaks h4{font-size:1em}
.leaks p{margin:.4em 0}
.leaks .leaks-tag{display:inline-block;background:var(--s-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.leaks .leaks-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.leaks .leaks-stage{position:relative;border:2px solid var(--s-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.leaks .leaks-stage svg{display:block;width:100%;height:100%}
.leaks .leaks-caption{min-height:3.4em;background:var(--s-surface);border:1px solid var(--s-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.leaks .leaks-board{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.leaks .leaks-board h3{flex:1 1 100%}
.leaks .leaks-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.leaks button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--s-ink);background:var(--s-surface);border:2px solid var(--s-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.leaks .leaks-tool,.leaks .leaks-sit{flex:1 1 9em}
.leaks button[aria-pressed=true]{background:var(--s-accent);color:var(--s-on-accent)}
.leaks button[aria-disabled=true]{color:var(--s-ink);background:var(--s-note);border-style:dashed;border-color:var(--s-line);cursor:not-allowed}
.leaks :focus-visible{outline:3px solid var(--s-focus);outline-offset:3px}
.leaks .leaks-readout{background:var(--s-surface);border:1px solid var(--s-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.leaks .leaks-readout ul{margin:.3em 0;padding-left:1.2em}
.leaks .leaks-readout li{margin:.2em 0}
.leaks .leaks-note{font-size:.875em;color:inherit;opacity:.85}
.leaks .leaks-closing{border:2px solid var(--s-accent);border-radius:14px;background:var(--s-surface);padding:.3em 1em 1em;margin:1em 0}
.leaks .leaks-closing h2:focus{outline:none}
.leaks blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--s-accent);background:var(--s-note);border-radius:0 8px 8px 0}
.leaks blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.leaks .l-tx{transition:transform .8s linear}
.leaks .l-ty{transition:transform .8s cubic-bezier(.35,0,.85,.6)}
.leaks .l-token{cursor:grab;touch-action:none}
.leaks .l-token:active{cursor:grabbing}
@media (prefers-reduced-motion:reduce){.leaks *,.leaks *::before,.leaks *::after{animation:none!important;transition:none!important}}
.leaks[data-calm="1"] *,.leaks[data-calm="1"] *::before,.leaks[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .leaks{font-size:max(28px,1rem)}
html.comfort .leaks *{animation:none!important;transition:none!important}
html.comfort .leaks .leaks-tag,html.comfort .leaks .leaks-note,html.comfort .leaks blockquote cite{font-size:max(28px,1em)}
html.comfort .leaks button{min-height:56px;min-width:56px}
`;
