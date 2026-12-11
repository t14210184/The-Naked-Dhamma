// Scoped styles for the arrow view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const ARROW_CSS = `
.arrow{--a-bg:var(--bg,#faf6ee);--a-ink:var(--ink,#2a2118);--a-muted:var(--muted,#54463a);--a-surface:var(--surface,#fffaf0);--a-line:var(--line,#bba98c);--a-accent:var(--accent,#7a4a1c);--a-on-accent:var(--on-accent,#fff);--a-focus:var(--focus,#0b57d0);--a-note:var(--note,#efe3cc);
  color:var(--a-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.arrow *{box-sizing:border-box}
.arrow [hidden]{display:none!important}
.arrow h2,.arrow h3{margin:.9em 0 .3em;line-height:1.35}
.arrow h2{font-size:1.3em}
.arrow h3{font-size:1.1em}
.arrow p{margin:.4em 0}
.arrow .arrow-tag{display:inline-block;background:var(--a-note);color:var(--a-ink);border:1px solid var(--a-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.arrow .arrow-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.arrow .arrow-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--a-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.arrow .arrow-stage svg{display:block;width:100%;height:100%}
.arrow .arrow-stage .arrow-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.arrow .arrow-stage .arrow-art{position:relative;z-index:1}
.arrow .arrow-caption{min-height:3.4em;background:var(--a-surface);color:var(--a-ink);border:1px solid var(--a-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.arrow .arrow-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.arrow button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--a-ink);background:var(--a-surface);border:2px solid var(--a-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.arrow .arrow-first{flex:1 1 9em}
.arrow button[aria-pressed=true]{background:var(--a-accent);color:var(--a-on-accent)}
.arrow button[aria-disabled=true]{color:var(--a-muted);border-color:var(--a-line);cursor:not-allowed}
.arrow :focus-visible{outline:3px solid var(--a-focus);outline-offset:3px}
.arrow .arrow-readout{background:var(--a-surface);color:var(--a-ink);border:1px solid var(--a-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.arrow .arrow-readout ul{margin:.3em 0;padding-left:1.2em}
.arrow .arrow-readout li{margin:.2em 0}
.arrow .arrow-note{font-size:.875em;color:var(--a-muted)}
.arrow .arrow-closing{border:2px solid var(--a-accent);border-radius:14px;background:var(--a-surface);color:var(--a-ink);padding:.3em 1em 1em;margin:1em 0}
.arrow .arrow-closing h2:focus{outline:none}
.arrow blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--a-accent);background:var(--a-note);color:var(--a-ink);border-radius:0 8px 8px 0}
.arrow blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--a-muted)}
/* scene art */
.arrow .a-healer-wrap{transition:transform .8s ease,opacity .8s ease}
.arrow .a-qcard{opacity:.18;transition:opacity .7s ease,transform .7s ease}
.arrow .a-caremark{opacity:0;transition:opacity .3s ease}
.arrow[data-first="care"] .a-caremark{opacity:1}
.arrow[data-first="care"] .a-qcard{opacity:.3}
.arrow[data-first="ask"] .a-qcard{opacity:1}
.arrow .a-qmark text{fill:#7b3b27}
.arrow .a-arrowprop{animation:a-sway 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:0% 50%}
.arrow .a-qbob{animation:a-bob 5s ease-in-out infinite}
@keyframes a-sway{0%,100%{transform:rotate(0deg)}50%{transform:rotate(2.2deg)}}
@keyframes a-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.arrow *,.arrow *::before,.arrow *::after{animation:none!important;transition:none!important}}
.arrow[data-calm="1"] *,.arrow[data-calm="1"] *::before,.arrow[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .arrow,.arrow[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .arrow *,.arrow[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .arrow .arrow-tag,html.comfort .arrow .arrow-note,html.comfort .arrow blockquote cite,.arrow[data-comfort="1"] .arrow-tag,.arrow[data-comfort="1"] .arrow-note,.arrow[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .arrow button,.arrow[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
