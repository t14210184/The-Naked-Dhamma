// Scoped styles for the angulimala view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const ANGULIMALA_CSS = `
.angulimala{--a-ink:var(--ink,#2a2118);--a-surface:var(--surface,#fffaf0);--a-line:var(--line,#bba98c);--a-accent:var(--accent,#7a4a1c);--a-on-accent:var(--on-accent,#fff);--a-focus:var(--focus,#0b57d0);--a-note:var(--note,#efe3cc);
  color:var(--a-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.angulimala *{box-sizing:border-box}
.angulimala [hidden]{display:none!important}
.angulimala h2,.angulimala h3{margin:.9em 0 .3em;line-height:1.35}
.angulimala h2{font-size:1.3em}
.angulimala h3{font-size:1.1em}
.angulimala p{margin:.4em 0}
.angulimala .angulimala-tag{display:inline-block;background:var(--a-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.angulimala .angulimala-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.angulimala .angulimala-stage{position:relative;border:2px solid var(--a-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.angulimala .angulimala-stage svg{display:block;width:100%;height:100%}
.angulimala .angulimala-caption{min-height:3.4em;background:var(--a-surface);border:1px solid var(--a-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.angulimala .angulimala-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.angulimala button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--a-ink);background:var(--a-surface);border:2px solid var(--a-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.angulimala .angulimala-move{flex:1 1 9em}
.angulimala button[aria-pressed=true]{background:var(--a-accent);color:var(--a-on-accent)}
.angulimala button[aria-disabled=true]{border-style:dashed;background:var(--a-note);color:var(--a-ink)}
.angulimala :focus-visible{outline:3px solid var(--a-focus);outline-offset:3px}
.angulimala .angulimala-timeline{background:var(--a-surface);border:1px solid var(--a-line);border-radius:10px;padding:.4em .9em .6em;margin:.5em 0}
.angulimala .angulimala-timeline label{font-weight:700}
.angulimala .angulimala-timeline input[type=range]{width:100%;min-height:48px;accent-color:var(--a-accent);touch-action:pan-y}
.angulimala .angulimala-readout{background:var(--a-surface);border:1px solid var(--a-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.angulimala .angulimala-readout ul{margin:.3em 0;padding-left:1.2em}
.angulimala .angulimala-readout li{margin:.2em 0}
.angulimala .angulimala-note{font-size:.875em;color:inherit;opacity:.85}
.angulimala .angulimala-closing{border:2px solid var(--a-accent);border-radius:14px;background:var(--a-surface);padding:.3em 1em 1em;margin:1em 0}
.angulimala .angulimala-closing h2:focus{outline:none}
.angulimala blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--a-accent);background:var(--a-note);border-radius:0 8px 8px 0}
.angulimala blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.angulimala .a-marker{transition:transform .6s ease}
.angulimala .a-print{transition:opacity .6s ease}
.angulimala .a-st{transition:opacity .6s ease}
.angulimala .a-disc{transition:fill .6s ease}
.angulimala[data-station="walk"] .a-st-walk{opacity:1}
.angulimala[data-station="harm"] .a-st-harm{opacity:1}
.angulimala[data-station="walk"] .a-st-walk .a-disc{fill:#e8d5a8}
.angulimala[data-station="harm"] .a-st-harm .a-disc{fill:#e8d5a8}
.angulimala .a-print-harm{opacity:0}
.angulimala[data-station="walk"] .a-print-walk{opacity:.9}
.angulimala[data-station="harm"] .a-print-walk,.angulimala[data-station="harm"] .a-print-harm{opacity:.9}
.angulimala .a-drift{animation:angulimala-drift 9s ease-in-out infinite alternate}
@keyframes angulimala-drift{from{transform:translateX(0)}to{transform:translateX(10px)}}
@media (prefers-reduced-motion:reduce){.angulimala *,.angulimala *::before,.angulimala *::after{animation:none!important;transition:none!important}}
.angulimala[data-calm="1"] *,.angulimala[data-calm="1"] *::before,.angulimala[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .angulimala{font-size:max(28px,1rem)}
html.comfort .angulimala *{animation:none!important;transition:none!important}
html.comfort .angulimala .angulimala-tag,html.comfort .angulimala .angulimala-note,html.comfort .angulimala blockquote cite{font-size:max(28px,1em)}
html.comfort .angulimala button{min-height:56px;min-width:56px}
html.comfort .angulimala .angulimala-timeline input[type=range]{min-height:56px}
`;
