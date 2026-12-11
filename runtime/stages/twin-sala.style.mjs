// Scoped styles for the twin-sala view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const TWIN_SALA_CSS = `
.twin-sala{--t-ink:var(--ink,#2a2118);--t-surface:var(--surface,#fffaf0);--t-line:var(--line,#bba98c);--t-accent:var(--accent,#7a4a1c);--t-on-accent:var(--on-accent,#fff);--t-focus:var(--focus,#0b57d0);--t-note:var(--note,#efe3cc);
  color:var(--t-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.twin-sala *{box-sizing:border-box}
.twin-sala [hidden]{display:none!important}
.twin-sala h2,.twin-sala h3,.twin-sala h4{margin:.9em 0 .3em;line-height:1.35}
.twin-sala h2{font-size:1.3em}
.twin-sala h3{font-size:1.1em}
.twin-sala p{margin:.4em 0}
.twin-sala .twin-sala-tag{display:inline-block;background:var(--t-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.twin-sala .twin-sala-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.twin-sala .twin-sala-stage{position:relative;border:2px solid var(--t-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.twin-sala .twin-sala-stage svg{display:block;width:100%;height:100%}
.twin-sala .twin-sala-panel{border:2px solid var(--t-line);border-radius:14px;padding:.6em .8em .8em;margin:.6em 0;touch-action:manipulation}
.twin-sala .twin-sala-paneltitle{font-weight:700;margin:.2em 0}
.twin-sala .twin-sala-caption{min-height:3.4em;background:var(--t-surface);border:1px solid var(--t-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.twin-sala .twin-sala-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.twin-sala button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--t-ink);background:var(--t-surface);border:2px solid var(--t-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.twin-sala .twin-sala-card,.twin-sala .twin-sala-ground{scroll-margin-bottom:4rem}
.twin-sala :focus-visible{outline:3px solid var(--t-focus);outline-offset:3px}
.twin-sala .twin-sala-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.twin-sala .twin-sala-cardunit{display:flex;min-width:0}
.twin-sala .twin-sala-card{flex-direction:column;gap:.15em;width:100%;min-width:0;touch-action:none;transition:transform .35s ease}
.twin-sala .twin-sala-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.twin-sala .twin-sala-card[aria-pressed="true"]{background:var(--t-accent);color:var(--t-on-accent)}
.twin-sala .twin-sala-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.twin-sala .twin-sala-cardstate{font-size:.875em;line-height:1.5}
.twin-sala button[data-idle="true"]{border-style:dashed}
.twin-sala .twin-sala-groundhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.twin-sala .twin-sala-ground{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.twin-sala .twin-sala-ground.is-over{outline:4px solid var(--t-focus);outline-offset:3px;background:var(--t-note)}
.twin-sala .twin-sala-groundlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.twin-sala .twin-sala-groundsub{font-size:.875em;line-height:1.5}
.twin-sala .twin-sala-readout{background:var(--t-surface);border:1px solid var(--t-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.twin-sala .twin-sala-kind{border-top:1px solid var(--t-line);padding-top:.3em}
.twin-sala .twin-sala-kind:first-of-type{border-top:none;padding-top:0}
.twin-sala .twin-sala-note{font-size:.875em;color:inherit;opacity:.85}
.twin-sala .twin-sala-closing{border:2px solid var(--t-accent);border-radius:14px;background:var(--t-surface);padding:.3em 1em 1em;margin:1em 0}
.twin-sala .twin-sala-closing h2:focus{outline:none}
.twin-sala blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--t-accent);background:var(--t-note);border-radius:0 8px 8px 0}
.twin-sala blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
/* scene art: one kind in front at a time between the two trees */
.twin-sala .t-flowers-art,.twin-sala .t-teaching-art{opacity:0;transition:opacity 1s ease}
.twin-sala[data-front="flowers"] .t-flowers-art{opacity:1}
.twin-sala[data-front="teaching"] .t-teaching-art{opacity:1}
.twin-sala .t-petals{animation:twin-sala-drift 5s ease-in-out infinite alternate}
@keyframes twin-sala-drift{from{transform:translateY(-3px)}to{transform:translateY(4px)}}
@media (prefers-reduced-motion:reduce){.twin-sala *,.twin-sala *::before,.twin-sala *::after{animation:none!important;transition:none!important}}
.twin-sala[data-calm="1"] *,.twin-sala[data-calm="1"] *::before,.twin-sala[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .twin-sala{font-size:max(28px,1rem)}
html.comfort .twin-sala *{animation:none!important;transition:none!important}
html.comfort .twin-sala .twin-sala-tag,html.comfort .twin-sala .twin-sala-note,html.comfort .twin-sala .twin-sala-cardstate,html.comfort .twin-sala .twin-sala-groundsub,html.comfort .twin-sala blockquote cite{font-size:max(28px,1em)}
html.comfort .twin-sala button{min-height:56px;min-width:56px}
@media (max-width:560px){.twin-sala .twin-sala-panel{padding:.45em .55em .6em}.twin-sala .twin-sala-cards{gap:.35rem;margin:.3em 0}.twin-sala .twin-sala-card{padding:.25em .5em}.twin-sala .twin-sala-groundhost{margin:.35em 0 .15em}.twin-sala .twin-sala-ground{min-height:96px;padding:.3em .5em}}
`;
