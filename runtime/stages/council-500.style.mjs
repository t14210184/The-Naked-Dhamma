// Scoped styles for the council-500 view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const COUNCIL_CSS = `
.council{--c-ink:var(--ink,#2a2118);--c-muted:var(--muted,#54463a);--c-surface:var(--surface,#fffaf0);--c-line:var(--line,#bba98c);--c-accent:var(--accent,#7a4a1c);--c-on-accent:var(--on-accent,#fff);--c-focus:var(--focus,#0b57d0);--c-note:var(--note,#efe3cc);
  color:var(--c-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.council *{box-sizing:border-box}
.council [hidden]{display:none!important}
.council h2,.council h3{margin:.9em 0 .3em;line-height:1.35}
.council h2{font-size:1.3em}
.council h3{font-size:1.1em}
.council p{margin:.4em 0}
.council .council-tag{display:inline-block;background:var(--c-note);color:var(--c-ink);border:1px solid var(--c-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.council .council-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.council .council-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--c-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.council .council-stage svg{display:block;width:100%;height:100%}
.council .council-stage .council-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.council .council-stage .council-art{position:relative;z-index:1}
.council .council-caption{min-height:3.4em;background:var(--c-surface);color:var(--c-ink);border:1px solid var(--c-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.council .council-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.council button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--c-ink);background:var(--c-surface);border:2px solid var(--c-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.council .council-lay{flex:1 1 9em}
.council button[aria-pressed=true]{background:var(--c-accent);color:var(--c-on-accent)}
.council button[data-idle="true"]{border-style:dashed}
.council :focus-visible{outline:3px solid var(--c-focus);outline-offset:3px}
.council .council-readout{background:var(--c-surface);color:var(--c-ink);border:1px solid var(--c-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.council .council-readout ul{margin:.3em 0;padding-left:1.2em}
.council .council-readout li{margin:.2em 0}
.council .council-note{font-size:.875em;color:var(--c-muted)}
.council .council-closing{border:2px solid var(--c-accent);border-radius:14px;background:var(--c-surface);color:var(--c-ink);padding:.3em 1em 1em;margin:1em 0}
.council .council-closing h2:focus{outline:none}
.council blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--c-accent);background:var(--c-note);color:var(--c-ink);border-radius:0 8px 8px 0}
.council blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--c-muted)}
/* scene art */
.council .c-slot{fill:#fff6dd;stroke:var(--c-line);stroke-width:1;transition:fill .6s ease,opacity .6s ease}
.council[data-laid-first="1"] .c-slot-first{fill:#e9d9ae}
.council[data-laid-second="1"] .c-slot-second{fill:#e9d9ae}
.council[data-laid-third="1"] .c-slot-third{fill:#e9d9ae}
.council .c-tx{transition:transform .7s ease}
.council .c-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.council .council-token{cursor:grab;touch-action:none}
.council .council-token:active{cursor:grabbing}
.council .c-limitcard{transform-box:fill-box;transform-origin:center;transition:transform .6s ease}
.council[data-limit="1"] .c-limitcard{transform:rotate(-4deg) scale(1.06)}
.council .c-sway{animation:council-sway 6s ease-in-out infinite alternate}
.council .c-clouds{animation:council-drift 16s linear infinite}
@keyframes council-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
@keyframes council-drift{from{transform:translateX(0)}to{transform:translateX(-24px)}}
@media (prefers-reduced-motion:reduce){.council *,.council *::before,.council *::after{animation:none!important;transition:none!important}}
.council[data-calm="1"] *,.council[data-calm="1"] *::before,.council[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .council,.council[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .council *,.council[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .council .council-tag,html.comfort .council .council-note,html.comfort .council blockquote cite,.council[data-comfort="1"] .council-tag,.council[data-comfort="1"] .council-note,.council[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .council button,.council[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
