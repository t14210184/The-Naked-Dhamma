// Scoped styles for the friend view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const FRIEND_CSS = `
.friend{--f-ink:var(--ink,#2a2118);--f-surface:var(--surface,#fffaf0);--f-line:var(--line,#bba98c);--f-accent:var(--accent,#7a4a1c);--f-on-accent:var(--on-accent,#fff);--f-focus:var(--focus,#0b57d0);--f-note:var(--note,#efe3cc);
  color:var(--f-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.friend *{box-sizing:border-box}
.friend [hidden]{display:none!important}
.friend h2,.friend h3{margin:.9em 0 .3em;line-height:1.35}
.friend h2{font-size:1.3em}
.friend h3{font-size:1.1em}
.friend p{margin:.4em 0}
.friend .friend-tag{display:inline-block;background:var(--f-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.friend .friend-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.friend .friend-stage{position:relative;border:2px solid var(--f-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation}
.friend .friend-stage svg{display:block;width:100%;height:100%}
.friend .friend-caption{min-height:3.4em;background:var(--f-surface);border:1px solid var(--f-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.friend .friend-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.friend button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--f-ink);background:var(--f-surface);border:2px solid var(--f-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.friend .friend-walk{flex:1 1 9em}
.friend button[aria-pressed=true]{background:var(--f-accent);color:var(--f-on-accent)}
.friend button[data-idle="true"]{border-style:dashed}
.friend :focus-visible{outline:3px solid var(--f-focus);outline-offset:3px}
.friend .friend-readout{background:var(--f-surface);border:1px solid var(--f-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.friend .friend-readout ul{margin:.3em 0;padding-left:1.2em}
.friend .friend-readout li{margin:.2em 0}
.friend .friend-note{font-size:.875em;color:inherit;opacity:.85}
.friend .friend-closing{border:2px solid var(--f-accent);border-radius:14px;background:var(--f-surface);padding:.3em 1em 1em;margin:1em 0}
.friend .friend-closing h2:focus{outline:none}
.friend blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--f-accent);background:var(--f-note);border-radius:0 8px 8px 0}
.friend blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85}
/* scene art */
.friend .f-mover{transition:transform .7s ease}
.friend[data-dragging="1"] .f-friend{transition:none;cursor:grabbing}
.friend .f-friend{cursor:grab;touch-action:none}
.friend .f-point{opacity:0;transition:opacity .6s ease}
.friend[data-joined="1"] .f-point{opacity:1}
.friend .f-drift{animation:friend-drift 11s linear infinite}
@keyframes friend-drift{from{transform:translateX(0)}to{transform:translateX(-18px)}}
@media (prefers-reduced-motion:reduce){.friend *,.friend *::before,.friend *::after{animation:none!important;transition:none!important}}
.friend[data-calm="1"] *,.friend[data-calm="1"] *::before,.friend[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .friend{font-size:max(28px,1rem)}
html.comfort .friend *{animation:none!important;transition:none!important}
html.comfort .friend .friend-tag,html.comfort .friend .friend-note,html.comfort .friend blockquote cite{font-size:max(28px,1em)}
html.comfort .friend button{min-height:56px;min-width:56px}
`;
