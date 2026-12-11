// Scoped styles for the sigala view, injected by the view itself (so the page needs no extra CSS file).
/* Fixed-paper island: the stage keeps a cream paper backdrop in both themes, so its SVG labels use fixed paper ink (central diagnosis after t273r1/r2 dark 1.00:1). */
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const SIGALA_CSS = `
.sigala{--s-ink:var(--ink,#2a2118);--s-surface:var(--surface,#fffaf0);--s-line:var(--line,#bba98c);--s-accent:var(--accent,#7a4a1c);--s-on-accent:var(--on-accent,#fff);--s-focus:var(--focus,#0b57d0);--s-note:var(--note,#efe3cc);
  color:var(--s-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.sigala *{box-sizing:border-box}
.sigala [hidden]{display:none!important}
.sigala h2,.sigala h3{margin:.9em 0 .3em;line-height:1.35}
.sigala h2{font-size:1.3em}
.sigala h3{font-size:1.1em}
.sigala p{margin:.4em 0}
.sigala .sigala-tag{display:inline-block;background:var(--s-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.sigala .sigala-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.sigala .sigala-stage{position:relative;border:2px solid var(--s-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;--s-ink:#2a2118;--s-surface:#fffaf0;--s-accent:#7a4a1c;--s-on-accent:#fff}
.sigala .sigala-stage svg{display:block;width:100%;height:100%}
.sigala .sigala-caption{min-height:3.4em;background:var(--s-surface);border:1px solid var(--s-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.sigala .sigala-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.sigala .sigala-witnesses{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.sigala button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--s-ink);background:var(--s-surface);border:2px solid var(--s-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.sigala .sigala-bow{flex:1 1 9em}
.sigala .sigala-witness{flex:1 1 12em}
.sigala button[aria-pressed=true]{background:var(--s-accent);color:var(--s-on-accent)}
.sigala button[aria-disabled=true]{opacity:.55}
.sigala button[data-idle="true"]{border-style:dashed}
.sigala :focus-visible{outline:3px solid var(--s-focus);outline-offset:3px}
.sigala .sigala-duties{background:var(--s-surface);border:1px solid var(--s-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.sigala .sigala-duties ul{margin:.3em 0;padding-left:1.2em}
.sigala .sigala-duties li{margin:.2em 0}
.sigala .sigala-note{font-size:.875em;color:inherit;opacity:.85}
.sigala .sigala-closing{border:2px solid var(--s-accent);border-radius:14px;background:var(--s-surface);padding:.3em 1em 1em;margin:1em 0}
.sigala .sigala-closing h2:focus{outline:none}
.sigala blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--s-accent);background:var(--s-note);border-radius:0 8px 8px 0}
.sigala blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.sigala .s-link{opacity:.14;transition:opacity .6s ease}
.sigala .s-link[data-active="1"]{opacity:.95}
.sigala .s-seen-dot{opacity:0;transition:opacity .6s ease}
.sigala [data-seen="1"] .s-seen-dot{opacity:1}
.sigala .s-marker-dot{fill:var(--s-surface);fill-opacity:1}
.sigala .s-marker-text{fill:var(--s-ink)}
.sigala [data-active="1"] .s-marker-dot{fill:var(--s-accent);fill-opacity:1}
.sigala [data-active="1"] .s-marker-text{fill:var(--s-on-accent)}
.sigala .s-drift{animation:sigala-drift 15s linear infinite}
@keyframes sigala-drift{from{transform:translateX(0)}to{transform:translateX(-16px)}}
@media (prefers-reduced-motion:reduce){.sigala *,.sigala *::before,.sigala *::after{animation:none!important;transition:none!important}}
.sigala[data-calm="1"] *,.sigala[data-calm="1"] *::before,.sigala[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .sigala{font-size:max(28px,1rem)}
html.comfort .sigala *{animation:none!important;transition:none!important}
html.comfort .sigala .sigala-tag,html.comfort .sigala .sigala-note,html.comfort .sigala blockquote cite{font-size:max(28px,1em)}
html.comfort .sigala button{min-height:56px;min-width:56px}
`;
