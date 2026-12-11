// Scoped styles for the giving view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const GIVING_CSS = `
.giving{--g-bg:var(--bg,#faf6ee);--g-ink:var(--ink,#2a2118);--g-muted:var(--muted,#54463a);--g-surface:var(--surface,#fffaf0);--g-line:var(--line,#bba98c);--g-accent:var(--accent,#7a4a1c);--g-on-accent:var(--on-accent,#fff);--g-focus:var(--focus,#0b57d0);--g-note:var(--note,#efe3cc);
  color:var(--g-ink);font-size:1rem;line-height:1.7;width:100%;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.giving *{box-sizing:border-box}
.giving [hidden]{display:none!important}
.giving h2,.giving h3{margin:.9em 0 .3em;line-height:1.35}
.giving h2{font-size:1.3em}
.giving h3{font-size:1.1em}
.giving p{margin:.4em 0}
.giving .giving-tag{display:inline-block;background:var(--g-note);color:var(--g-ink);border:1px solid var(--g-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.giving .giving-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.giving .giving-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--g-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.giving .giving-stage svg{display:block;width:100%;height:100%}
.giving .giving-stage .giving-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.giving .giving-stage .giving-art{position:relative;z-index:1}
.giving .giving-caption{min-height:3.4em;background:var(--g-surface);color:var(--g-ink);border:1px solid var(--g-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.giving .giving-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.giving button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--g-ink);background:var(--g-surface);border:2px solid var(--g-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.giving .giving-give{flex:1 1 9em}
.giving button[aria-pressed=true]{background:var(--g-accent);color:var(--g-on-accent)}
.giving button[aria-disabled=true]{border-style:dashed;border-color:var(--g-line);background:var(--g-note);color:var(--g-muted);cursor:not-allowed}
.giving :focus-visible{outline:3px solid var(--g-focus);outline-offset:3px}
.giving .giving-readout{background:var(--g-surface);color:var(--g-ink);border:1px solid var(--g-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.giving .giving-readout ul{margin:.3em 0;padding-left:1.2em}
.giving .giving-readout li{margin:.2em 0}
.giving .giving-note{font-size:.875em;color:var(--g-muted)}
.giving .giving-closing{border:2px solid var(--g-accent);border-radius:14px;background:var(--g-surface);color:var(--g-ink);padding:.3em 1em 1em;margin:1em 0}
.giving .giving-closing h2:focus{outline:none}
.giving blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--g-accent);background:var(--g-note);color:var(--g-ink);border-radius:0 8px 8px 0}
.giving blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--g-muted)}
/* scene art */
.giving .g-mat{fill:#fff6dd;stroke:var(--g-line);stroke-width:1;transition:fill .6s ease,opacity .6s ease}
.giving[data-given-first="1"] .g-mat-first{fill:#e9d9ae}
.giving[data-given-second="1"] .g-mat-second{fill:#e9d9ae}
.giving[data-given-third="1"] .g-mat-third{fill:#e9d9ae}
.giving .g-tx{transition:transform .7s ease}
.giving .g-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.giving .giving-token{cursor:grab;touch-action:none}
.giving .giving-token:active{cursor:grabbing}
.giving .g-sway{animation:giving-sway 6s ease-in-out infinite alternate}
@keyframes giving-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
.giving .g-clouds{animation:giving-drift 16s linear infinite}
@keyframes giving-drift{from{transform:translateX(0)}to{transform:translateX(-24px)}}
@media (prefers-reduced-motion:reduce){.giving *,.giving *::before,.giving *::after{animation:none!important;transition:none!important}}
.giving[data-calm="1"] *,.giving[data-calm="1"] *::before,.giving[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .giving{font-size:max(28px,1rem)}
html.comfort .giving *{animation:none!important;transition:none!important}
html.comfort .giving .giving-tag,html.comfort .giving .giving-note,html.comfort .giving blockquote cite{font-size:max(28px,1em)}
html.comfort .giving button{min-height:56px;min-width:56px}
.giving[data-comfort="1"]{font-size:max(28px,1rem)}
.giving[data-comfort="1"] *{animation:none!important;transition:none!important}
.giving[data-comfort="1"] .giving-tag,.giving[data-comfort="1"] .giving-note,.giving[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
.giving[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
