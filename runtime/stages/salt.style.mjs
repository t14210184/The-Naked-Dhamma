// Scoped styles for the salt view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const SALT_CSS = `
.salt{--s-bg:var(--bg,#faf6ee);--s-ink:var(--ink,#2a2118);--s-muted:var(--muted,#54463a);--s-surface:var(--surface,#fffaf0);--s-line:var(--line,#bba98c);--s-accent:var(--accent,#7a4a1c);--s-on-accent:var(--on-accent,#fff);--s-focus:var(--focus,#0b57d0);--s-note:var(--note,#efe3cc);
  color:var(--s-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.salt *{box-sizing:border-box}
.salt [hidden]{display:none!important}
.salt h2,.salt h3{margin:.9em 0 .3em;line-height:1.35}
.salt h2{font-size:1.3em}
.salt h3{font-size:1.1em}
.salt p{margin:.4em 0}
.salt .salt-tag{display:inline-block;background:var(--s-note);color:var(--s-ink);border:1px solid var(--s-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.salt .salt-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.salt .salt-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--s-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.salt .salt-stage svg{display:block;width:100%;height:100%}
.salt .salt-stage .salt-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.salt .salt-stage .salt-art{position:relative;z-index:1}
.salt .salt-caption{min-height:3.4em;background:var(--s-surface);color:var(--s-ink);border:1px solid var(--s-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.salt .salt-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.salt button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--s-ink);background:var(--s-surface);border:2px solid var(--s-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.salt .salt-pour{flex:1 1 9em}
.salt button[aria-pressed=true]{background:var(--s-accent);color:var(--s-on-accent)}
.salt button[aria-disabled=true]{color:var(--s-muted);border-color:var(--s-line);cursor:not-allowed}
.salt :focus-visible{outline:3px solid var(--s-focus);outline-offset:3px}
.salt .salt-readout{background:var(--s-surface);color:var(--s-ink);border:1px solid var(--s-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.salt .salt-readout ul{margin:.3em 0;padding-left:1.2em}
.salt .salt-readout li{margin:.2em 0}
.salt .salt-note{font-size:.875em;color:var(--s-muted)}
.salt .salt-closing{border:2px solid var(--s-accent);border-radius:14px;background:var(--s-surface);color:var(--s-ink);padding:.3em 1em 1em;margin:1em 0}
.salt .salt-closing h2:focus{outline:none}
.salt blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--s-accent);background:var(--s-note);color:var(--s-ink);border-radius:0 8px 8px 0}
.salt blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--s-muted)}
/* scene art */
.salt .s-water{transition:fill 1.2s ease}
.salt .s-cloud,.salt .s-crystal,.salt .s-ripple{opacity:0;transition:opacity 1.1s ease}
.salt[data-container=cup] .s-cloud{opacity:.88}
.salt[data-container=cup] .s-crystal{opacity:1}
.salt[data-container=river] .s-ripple{opacity:.7}
.salt .s-gx{transition:transform .8s linear}
.salt .s-gy{transition:transform .8s cubic-bezier(.35,0,.85,.6),opacity 1.6s ease .6s}
.salt .s-flow{animation:salt-flow 7s linear infinite}
.salt .s-flow2{animation:salt-flow 11s linear infinite reverse}
@keyframes salt-flow{from{transform:translateX(0)}to{transform:translateX(-28px)}}
@media (prefers-reduced-motion:reduce){.salt *,.salt *::before,.salt *::after{animation:none!important;transition:none!important}}
.salt[data-calm="1"] *,.salt[data-calm="1"] *::before,.salt[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .salt,.salt[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .salt *,.salt[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .salt .salt-tag,html.comfort .salt .salt-note,html.comfort .salt blockquote cite,.salt[data-comfort="1"] .salt-tag,.salt[data-comfort="1"] .salt-note,.salt[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .salt button,.salt[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
