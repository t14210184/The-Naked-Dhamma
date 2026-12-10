// Scoped styles for the vinaya-training view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort or [data-comfort="1"] from ctx.comfort.on): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const VINAYA_TRAINING_CSS = `
.vinaya-training{--vt-ink:var(--ink,#2a2118);--vt-surface:var(--surface,#fffaf0);--vt-line:var(--line,#bba98c);--vt-accent:var(--accent,#7a4a1c);--vt-on-accent:var(--on-accent,#fff);--vt-focus:var(--focus,#0b57d0);--vt-note:var(--note,#efe3cc);
  color:var(--vt-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-training *{box-sizing:border-box}
.vinaya-training [hidden]{display:none!important}
.vinaya-training h2,.vinaya-training h3,.vinaya-training h4{margin:.9em 0 .3em;line-height:1.35}
.vinaya-training h2{font-size:1.3em}
.vinaya-training h3{font-size:1.1em}
.vinaya-training h4{font-size:1em}
.vinaya-training p{margin:.4em 0}
.vinaya-training .vinaya-training-tag{display:inline-block;background:var(--vt-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-training .vinaya-training-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-training .vinaya-training-stage{position:relative;border:2px solid var(--vt-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.vinaya-training .vinaya-training-stage svg{display:block;width:100%;height:100%}
.vinaya-training .vinaya-training-caption{min-height:3.4em;background:var(--vt-surface);border:1px solid var(--vt-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-training .vinaya-training-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-training button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vt-ink);background:var(--vt-surface);border:2px solid var(--vt-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.vinaya-training .vinaya-training-stop{flex:1 1 9em;touch-action:none;transition:transform .35s ease}
.vinaya-training .vinaya-training-stop.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-training button[aria-pressed=true]{background:var(--vt-accent);color:var(--vt-on-accent)}
.vinaya-training button[data-idle="true"]{border-style:dashed}
.vinaya-training :focus-visible{outline:3px solid var(--vt-focus);outline-offset:3px}
.vinaya-training .vinaya-training-readout{background:var(--vt-surface);border:1px solid var(--vt-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-training .vinaya-training-readout ul{margin:.3em 0;padding-left:1.2em}
.vinaya-training .vinaya-training-readout li{margin:.2em 0}
.vinaya-training .vinaya-training-witness{border-top:1px solid var(--vt-line);padding-top:.3em}
.vinaya-training .vinaya-training-note{font-size:.875em;color:inherit}
.vinaya-training .vinaya-training-closing{border:2px solid var(--vt-accent);border-radius:14px;background:var(--vt-surface);padding:.3em 1em 1em;margin:1em 0}
.vinaya-training .vinaya-training-closing h2:focus{outline:none}
.vinaya-training blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vt-accent);background:var(--vt-note);border-radius:0 8px 8px 0}
.vinaya-training blockquote cite{display:block;font-style:normal;font-size:.875em;overflow-wrap:anywhere}
/* scene art */
.vinaya-training .vt-marker{transition:transform .6s ease}
.vinaya-training .vt-disc{transition:fill .6s ease}
.vinaya-training .vt-station{cursor:pointer}
.vinaya-training .vt-sway{animation:vinaya-training-sway 3.4s ease-in-out infinite alternate}
.vinaya-training[data-pressing="1"] .vt-sway{animation-play-state:paused}
@keyframes vinaya-training-sway{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.vinaya-training *,.vinaya-training *::before,.vinaya-training *::after{animation:none!important;transition:none!important}}
.vinaya-training[data-calm="1"] *,.vinaya-training[data-calm="1"] *::before,.vinaya-training[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-training,.vinaya-training[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .vinaya-training *,.vinaya-training[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .vinaya-training .vinaya-training-tag,html.comfort .vinaya-training .vinaya-training-note,html.comfort .vinaya-training blockquote cite,.vinaya-training[data-comfort="1"] .vinaya-training-tag,.vinaya-training[data-comfort="1"] .vinaya-training-note,.vinaya-training[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-training button,.vinaya-training[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
