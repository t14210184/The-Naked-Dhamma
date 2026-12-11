// Scoped styles for the vinaya-money view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort or [data-comfort="1"] from ctx.comfort.on): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Buttons carry scroll-margin-bottom:120px (above the fixed source bar's ~61px height) so programmatic
// scroll-into-view stops clear of that bar on engines that honour scroll-margin; WebKit's minimal
// scroll may ignore it, so a real user (and the e2e) scrolls a little further.
export const VINAYA_MONEY_CSS = `
.vinaya-money{--vm-ink:var(--ink,#2a2118);--vm-surface:var(--surface,#fffaf0);--vm-line:var(--line,#bba98c);--vm-accent:var(--accent,#7a4a1c);--vm-on-accent:var(--on-accent,#fff);--vm-focus:var(--focus,#0b57d0);--vm-note:var(--note,#efe3cc);
  color:var(--vm-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-money *{box-sizing:border-box}
.vinaya-money [hidden]{display:none!important}
.vinaya-money h2,.vinaya-money h3,.vinaya-money h4{margin:.9em 0 .3em;line-height:1.35}
.vinaya-money h2{font-size:1.3em}
.vinaya-money h3{font-size:1.1em}
.vinaya-money h4{font-size:1em}
.vinaya-money p{margin:.4em 0}
.vinaya-money .vinaya-money-tag{display:inline-block;background:var(--vm-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-money .vinaya-money-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-money .vinaya-money-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--vm-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.vinaya-money .vinaya-money-stage svg{display:block;width:100%;height:100%}
.vinaya-money .vinaya-money-caption{min-height:3.4em;background:var(--vm-surface);border:1px solid var(--vm-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-money .vinaya-money-tablecard{background:var(--vm-surface);border:2px solid var(--vm-accent);border-radius:12px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-money .vinaya-money-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-money button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vm-ink);background:var(--vm-surface);border:2px solid var(--vm-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:120px}
.vinaya-money .vinaya-money-case{flex:1 1 9em;touch-action:none;transition:transform .35s ease}
.vinaya-money .vinaya-money-case.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-money button[aria-pressed="true"]{background:var(--vm-accent);color:var(--vm-on-accent)}
.vinaya-money button[data-idle="true"]{border-style:dashed}
.vinaya-money :focus-visible{outline:3px solid var(--vm-focus);outline-offset:3px}
.vinaya-money .vinaya-money-readout{background:var(--vm-surface);border:1px solid var(--vm-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-money .vinaya-money-witness{border-top:1px solid var(--vm-line);padding-top:.3em}
.vinaya-money .vinaya-money-note{font-size:.875em;color:inherit;opacity:.85}
.vinaya-money .vinaya-money-closing{border:2px solid var(--vm-accent);border-radius:14px;background:var(--vm-surface);padding:.3em 1em 1em;margin:1em 0}
.vinaya-money .vinaya-money-closing h2:focus{outline:none}
.vinaya-money blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vm-accent);background:var(--vm-note);border-radius:0 8px 8px 0}
.vinaya-money blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
/* scene art */
.vinaya-money .vm-slip{transition:fill .6s ease,opacity .6s ease}
.vinaya-money .vm-caseslip{cursor:pointer}
.vinaya-money .vs-sway{animation:vinaya-money-sway 3.4s ease-in-out infinite alternate}
@keyframes vinaya-money-sway{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.vinaya-money *,.vinaya-money *::before,.vinaya-money *::after{animation:none!important;transition:none!important}}
.vinaya-money[data-calm="1"] *,.vinaya-money[data-calm="1"] *::before,.vinaya-money[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-money,.vinaya-money[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .vinaya-money *,.vinaya-money[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .vinaya-money .vinaya-money-tag,html.comfort .vinaya-money .vinaya-money-note,html.comfort .vinaya-money blockquote cite,.vinaya-money[data-comfort="1"] .vinaya-money-tag,.vinaya-money[data-comfort="1"] .vinaya-money-note,.vinaya-money[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-money button,.vinaya-money[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
