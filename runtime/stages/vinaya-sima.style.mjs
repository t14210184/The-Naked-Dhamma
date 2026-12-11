// Scoped styles for the vinaya-sima view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// scroll-margin-bottom (120px, above the fixed source bar's ~61px / ~69px-in-comfort height)
// on buttons keeps programmatic scroll-into-view from sliding a centre under that bar on
// engines that honour scroll-margin; WebKit's minimal scroll may ignore it, so a real user
// (and the e2e) scrolls a little further (the kalama/dependent/jhana precedent).
export const VINAYA_SIMA_CSS = `
.vinaya-sima{--vs-ink:var(--ink,#2a2118);--vs-surface:var(--surface,#fffaf0);--vs-line:var(--line,#bba98c);--vs-accent:var(--accent,#7a4a1c);--vs-on-accent:var(--on-accent,#fff);--vs-focus:var(--focus,#0b57d0);--vs-note:var(--note,#efe3cc);
  color:var(--vs-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-sima *{box-sizing:border-box}
.vinaya-sima [hidden]{display:none!important}
.vinaya-sima h2,.vinaya-sima h3,.vinaya-sima h4{margin:.9em 0 .3em;line-height:1.35}
.vinaya-sima h2{font-size:1.3em}
.vinaya-sima h3{font-size:1.1em}
.vinaya-sima h4{font-size:1em}
.vinaya-sima p{margin:.4em 0}
.vinaya-sima .vinaya-sima-tag{display:inline-block;background:var(--vs-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-sima .vinaya-sima-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-sima .vinaya-sima-stage{position:relative;border:2px solid var(--vs-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.vinaya-sima .vinaya-sima-stage svg{display:block;width:100%;height:100%}
.vinaya-sima .vinaya-sima-caption{min-height:3.4em;background:var(--vs-surface);border:1px solid var(--vs-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-sima .vinaya-sima-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-sima button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vs-ink);background:var(--vs-surface);border:2px solid var(--vs-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:120px}
.vinaya-sima .vinaya-sima-post{flex:1 1 9em;touch-action:none;transition:transform .35s ease}
.vinaya-sima .vinaya-sima-post.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-sima button[aria-pressed=true]{background:var(--vs-accent);color:var(--vs-on-accent)}
.vinaya-sima button[data-idle="true"]{border-style:dashed}
.vinaya-sima :focus-visible{outline:3px solid var(--vs-focus);outline-offset:3px}
.vinaya-sima .vinaya-sima-readout{background:var(--vs-surface);border:1px solid var(--vs-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-sima .vinaya-sima-witness{border-top:1px solid var(--vs-line);padding-top:.3em}
.vinaya-sima .vinaya-sima-note{font-size:.875em;color:inherit;opacity:.85}
.vinaya-sima .vinaya-sima-closing{border:2px solid var(--vs-accent);border-radius:14px;background:var(--vs-surface);padding:.3em 1em 1em;margin:1em 0}
.vinaya-sima .vinaya-sima-closing h2:focus{outline:none}
.vinaya-sima blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vs-accent);background:var(--vs-note);border-radius:0 8px 8px 0}
.vinaya-sima blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
/* scene art */
.vinaya-sima .vs-edge{transition:opacity .6s ease}
.vinaya-sima .vs-postcap{transition:fill .6s ease}
.vinaya-sima .vs-post{cursor:pointer}
.vinaya-sima .vs-sway{animation:vinaya-sima-sway 3.4s ease-in-out infinite alternate}
@keyframes vinaya-sima-sway{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.vinaya-sima *,.vinaya-sima *::before,.vinaya-sima *::after{animation:none!important;transition:none!important}}
.vinaya-sima[data-calm="1"] *,.vinaya-sima[data-calm="1"] *::before,.vinaya-sima[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-sima{font-size:max(28px,1rem)}
html.comfort .vinaya-sima *{animation:none!important;transition:none!important}
html.comfort .vinaya-sima .vinaya-sima-tag,html.comfort .vinaya-sima .vinaya-sima-note,html.comfort .vinaya-sima blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-sima button{min-height:56px;min-width:56px}
`;
