// Scoped styles for the food view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const FOOD_CSS = `
.food{--f-ink:var(--ink,#2a2118);--f-muted:var(--muted,#54463a);--f-surface:var(--surface,#fffaf0);--f-line:var(--line,#bba98c);--f-accent:var(--accent,#7a4a1c);--f-on-accent:var(--on-accent,#fff);--f-focus:var(--focus,#0b57d0);--f-note:var(--note,#efe3cc);
  color:var(--f-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.food *{box-sizing:border-box}
.food [hidden]{display:none!important}
.food h2,.food h3,.food h4{margin:.9em 0 .3em;line-height:1.35}
.food h2{font-size:1.3em}
.food h3{font-size:1.1em}
.food p{margin:.4em 0}
.food .food-tag{display:inline-block;background:var(--f-note);color:var(--f-ink);border:1px solid var(--f-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.food .food-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.food .food-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--f-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.food .food-stage svg{display:block;width:100%;height:100%}
.food .food-stage .food-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.food .food-stage .food-art{position:relative;z-index:1}
.food .food-caption{min-height:3.4em;background:var(--f-surface);border:1px solid var(--f-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.food .food-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.food button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--f-ink);background:var(--f-surface);border:2px solid var(--f-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.food .food-check{flex:1 1 9em}
.food button[aria-pressed=true]{background:var(--f-accent);color:var(--f-on-accent)}
.food button[aria-disabled=true]{border-style:dashed;background:var(--f-note);color:var(--f-ink)}
.food :focus-visible{outline:3px solid var(--f-focus);outline-offset:3px}
.food .food-readout{background:var(--f-surface);border:1px solid var(--f-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.food .food-card-block{border-top:1px solid var(--f-line);padding-top:.3em}
.food .food-card-block:first-of-type{border-top:none;padding-top:0}
.food .food-note{font-size:.875em;color:var(--f-muted)}
.food .food-closing{border:2px solid var(--f-accent);border-radius:14px;background:var(--f-surface);padding:.3em 1em 1em;margin:1em 0}
.food .food-closing h2:focus{outline:none}
.food blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--f-accent);background:var(--f-note);border-radius:0 8px 8px 0}
.food blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--f-muted)}
/* scene art */
.food .f-card{transition:transform .7s ease;cursor:grab;touch-action:none}
.food[data-dragging="1"] .f-card{transition:none;cursor:grabbing}
.food .f-steam{animation:food-steam 2.4s ease-in-out infinite alternate}
@keyframes food-steam{from{transform:translateY(-3px);opacity:.55}to{transform:translateY(3px);opacity:.9}}
@media (prefers-reduced-motion:reduce){.food *,.food *::before,.food *::after{animation:none!important;transition:none!important}}
.food[data-calm="1"] *,.food[data-calm="1"] *::before,.food[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .food{font-size:max(28px,1rem)}
html.comfort .food *{animation:none!important;transition:none!important}
html.comfort .food .food-tag,html.comfort .food .food-note,html.comfort .food blockquote cite{font-size:max(28px,1em)}
html.comfort .food button{min-height:56px;min-width:56px}
.food[data-comfort="1"]{font-size:max(28px,1rem)}
.food[data-comfort="1"] *,.food[data-comfort="1"] *::before,.food[data-comfort="1"] *::after{animation:none!important;transition:none!important}
.food[data-comfort="1"] .food-tag,.food[data-comfort="1"] .food-note,.food[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
.food[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
