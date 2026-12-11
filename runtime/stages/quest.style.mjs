// Scoped styles for the quest view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes. There is no SVG <text> at all.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const QUEST_CSS = `
.quest{--q-bg:var(--bg,#faf6ee);--q-ink:var(--ink,#2a2118);--q-muted:var(--muted,#54463a);--q-surface:var(--surface,#fffaf0);--q-line:var(--line,#bba98c);--q-accent:var(--accent,#7a4a1c);--q-on-accent:var(--on-accent,#fff);--q-focus:var(--focus,#0b57d0);--q-note:var(--note,#efe3cc);
  color:var(--q-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.quest *{box-sizing:border-box}
.quest [hidden]{display:none!important}
.quest h2,.quest h3{margin:.9em 0 .3em;line-height:1.35}
.quest h2{font-size:1.3em}
.quest h3{font-size:1.1em}
.quest p{margin:.4em 0}
.quest .quest-tag{display:inline-block;background:var(--q-note);color:var(--q-ink);border:1px solid var(--q-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.quest .quest-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.quest .quest-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--q-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.quest .quest-stage svg{display:block;width:100%;height:100%}
.quest .quest-stage .quest-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.quest .quest-stage .quest-art{position:relative;z-index:1}
.quest .quest-stage svg,.quest .quest-stage svg *,.quest .q-token{-webkit-user-select:none;user-select:none;-webkit-user-drag:none;-webkit-touch-callout:none}
.quest .quest-stage svg image{pointer-events:none;-webkit-user-drag:none}
.quest .quest-caption{min-height:3.4em;background:var(--q-surface);color:var(--q-ink);border:1px solid var(--q-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.quest .quest-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.quest button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--q-ink);background:var(--q-surface);border:2px solid var(--q-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.quest .quest-walk{flex:1 1 9em}
.quest button[aria-pressed=true]{background:var(--q-accent);color:var(--q-on-accent)}
.quest button[data-idle="true"]{border-style:dashed}
.quest :focus-visible{outline:3px solid var(--q-focus);outline-offset:3px}
.quest .quest-readout{background:var(--q-surface);color:var(--q-ink);border:1px solid var(--q-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.quest .quest-readout ul{margin:.3em 0;padding-left:1.2em}
.quest .quest-readout li{margin:.2em 0}
.quest .quest-note{font-size:.875em;color:var(--q-muted)}
.quest .quest-closing{border:2px solid var(--q-accent);border-radius:14px;background:var(--q-surface);color:var(--q-ink);padding:.3em 1em 1em;margin:1em 0}
.quest .quest-closing h2:focus{outline:none}
.quest blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--q-accent);background:var(--q-note);color:var(--q-ink);border-radius:0 8px 8px 0}
.quest blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--q-muted)}
/* scene art */
.quest .q-stop-disc{fill:#fff6dd;stroke:var(--q-line);stroke-width:1.2;transition:fill .6s ease}
.quest .q-stop-ring{fill:none;stroke:var(--q-accent);stroke-width:2.4;opacity:0;transition:opacity .4s ease}
.quest[data-viewed-door="1"] .q-stop-door .q-stop-disc{fill:#e9d9ae}
.quest[data-viewed-first="1"] .q-stop-first .q-stop-disc{fill:#e9d9ae}
.quest[data-viewed-second="1"] .q-stop-second .q-stop-disc{fill:#e9d9ae}
.quest[data-viewed-forest="1"] .q-stop-forest .q-stop-disc{fill:#e9d9ae}
.quest[data-viewed-five="1"] .q-stop-five .q-stop-disc{fill:#e9d9ae}
.quest[data-viewed-deer="1"] .q-stop-deer .q-stop-disc{fill:#e9d9ae}
.quest[data-at="door"] .q-stop-door .q-stop-ring{opacity:1}
.quest[data-at="first"] .q-stop-first .q-stop-ring{opacity:1}
.quest[data-at="second"] .q-stop-second .q-stop-ring{opacity:1}
.quest[data-at="forest"] .q-stop-forest .q-stop-ring{opacity:1}
.quest[data-at="five"] .q-stop-five .q-stop-ring{opacity:1}
.quest[data-at="deer"] .q-stop-deer .q-stop-ring{opacity:1}
.quest .q-tx{transition:transform .8s ease}
.quest .q-ty{transition:transform .8s cubic-bezier(.35,0,.85,.6)}
.quest .q-token{cursor:grab;touch-action:none}
.quest .q-token:active{cursor:grabbing}
.quest .q-sway{animation:quest-sway 6s ease-in-out infinite alternate}
@keyframes quest-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
.quest .q-clouds{animation:quest-drift 16s linear infinite}
@keyframes quest-drift{from{transform:translateX(0)}to{transform:translateX(-24px)}}
@media (prefers-reduced-motion:reduce){.quest *,.quest *::before,.quest *::after{animation:none!important;transition:none!important}}
.quest[data-calm="1"] *,.quest[data-calm="1"] *::before,.quest[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .quest{font-size:max(28px,1rem)}
html.comfort .quest *{animation:none!important;transition:none!important}
html.comfort .quest .quest-tag,html.comfort .quest .quest-note,html.comfort .quest blockquote cite{font-size:max(28px,1em)}
html.comfort .quest button{min-height:56px;min-width:56px}
.quest[data-comfort="1"]{font-size:max(28px,1rem)}
.quest[data-comfort="1"] *{animation:none!important;transition:none!important}
.quest[data-comfort="1"] .quest-tag,.quest[data-comfort="1"] .quest-note,.quest[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
.quest[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
