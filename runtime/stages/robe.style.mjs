// Scoped styles for the robe view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const ROBE_CSS = `
.robe{--r-ink:var(--ink,#2a2118);--r-surface:var(--surface,#fffaf0);--r-line:var(--line,#bba98c);--r-accent:var(--accent,#7a4a1c);--r-on-accent:var(--on-accent,#fff);--r-focus:var(--focus,#0b57d0);--r-note:var(--note,#efe3cc);
  color:var(--r-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.robe *{box-sizing:border-box}
.robe [hidden]{display:none!important}
.robe h2,.robe h3,.robe h4{margin:.9em 0 .3em;line-height:1.35}
.robe h2{font-size:1.3em}
.robe h3{font-size:1.1em}
.robe h4{font-size:1em}
.robe p{margin:.4em 0}
.robe .robe-tag{display:inline-block;background:var(--r-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.robe .robe-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.robe .robe-stage{position:relative;border:2px solid var(--r-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.robe .robe-stage svg{display:block;width:100%;height:100%}
.robe .robe-caption{min-height:3.4em;background:var(--r-surface);border:1px solid var(--r-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.robe .robe-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.robe button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--r-ink);background:var(--r-surface);border:2px solid var(--r-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.robe .robe-offer{flex:1 1 9em}
.robe button[aria-pressed=true]{background:var(--r-accent);color:var(--r-on-accent)}
.robe button[aria-disabled=true]{color:var(--r-ink);background:var(--r-note);border-style:dashed;border-color:var(--r-line);cursor:not-allowed}
.robe :focus-visible{outline:3px solid var(--r-focus);outline-offset:3px}
.robe .robe-readout{background:var(--r-surface);border:1px solid var(--r-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.robe .robe-readout ul{margin:.3em 0;padding-left:1.2em}
.robe .robe-readout li{margin:.2em 0}
.robe .robe-gratitude{border-top:1px solid var(--r-line);padding-top:.3em;margin-top:.5em}
.robe .robe-note{font-size:.875em;color:inherit;opacity:.85}
.robe .robe-closing{border:2px solid var(--r-accent);border-radius:14px;background:var(--r-surface);padding:.3em 1em 1em;margin:1em 0}
.robe .robe-closing h2:focus{outline:none}
.robe blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--r-accent);background:var(--r-note);border-radius:0 8px 8px 0}
.robe blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.robe .r-banner{animation:robe-sway 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0%}
.robe .r-robe{transition:transform .8s ease}
.robe .r-dest{transition:opacity .5s ease}
.robe[data-recipient=person] .r-dest-sangha,.robe[data-recipient=sangha] .r-dest-person{opacity:.55}
.robe .r-fold{transition:opacity .6s ease}
@keyframes robe-sway{from{transform:rotate(-1.4deg)}to{transform:rotate(1.4deg)}}
@media (prefers-reduced-motion:reduce){.robe *,.robe *::before,.robe *::after{animation:none!important;transition:none!important}}
.robe[data-calm="1"] *,.robe[data-calm="1"] *::before,.robe[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .robe{font-size:max(28px,1rem)}
html.comfort .robe *{animation:none!important;transition:none!important}
html.comfort .robe .robe-tag,html.comfort .robe .robe-note,html.comfort .robe blockquote cite{font-size:max(28px,1em)}
html.comfort .robe button{min-height:56px;min-width:56px}
`;
