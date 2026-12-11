// Scoped styles for the empty-world view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const EMPTY_WORLD_CSS = `
.empty-world{--e-ink:var(--ink,#2a2118);--e-muted:var(--muted,#54463a);--e-surface:var(--surface,#fffaf0);--e-line:var(--line,#bba98c);--e-accent:var(--accent,#7a4a1c);--e-on-accent:var(--on-accent,#fff);--e-focus:var(--focus,#0b57d0);--e-note:var(--note,#efe3cc);
  color:var(--e-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.empty-world *{box-sizing:border-box}
.empty-world [hidden]{display:none!important}
.empty-world h2,.empty-world h3,.empty-world h4{margin:.9em 0 .3em;line-height:1.35}
.empty-world h2{font-size:1.3em}
.empty-world h3{font-size:1.1em}
.empty-world p{margin:.4em 0}
.empty-world .empty-world-tag{display:inline-block;background:var(--e-note);color:var(--e-ink);border:1px solid var(--e-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.empty-world .empty-world-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.empty-world .empty-world-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--e-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.empty-world .empty-world-stage svg{display:block;width:100%;height:100%}
.empty-world .empty-world-stage .empty-world-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.empty-world .empty-world-stage .empty-world-art{position:relative;z-index:1}
.empty-world .empty-world-caption{min-height:3.4em;background:var(--e-surface);color:var(--e-ink);border:1px solid var(--e-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.empty-world .empty-world-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.empty-world button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--e-ink);background:var(--e-surface);border:2px solid var(--e-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.empty-world .empty-world-open{flex:1 1 8em}
.empty-world button[aria-pressed=true]{background:var(--e-accent);color:var(--e-on-accent)}
.empty-world button[aria-disabled=true]{border-style:dashed;background:var(--e-note);color:var(--e-ink)}
.empty-world :focus-visible{outline:3px solid var(--e-focus);outline-offset:3px}
.empty-world .empty-world-readout{background:var(--e-surface);color:var(--e-ink);border:1px solid var(--e-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.empty-world .empty-world-windowcard{border-top:1px solid var(--e-line);padding-top:.3em}
.empty-world .empty-world-windowcard:first-of-type{border-top:none;padding-top:0}
.empty-world .empty-world-note{font-size:.875em;color:var(--e-muted)}
.empty-world .empty-world-closing{border:2px solid var(--e-accent);border-radius:14px;background:var(--e-surface);color:var(--e-ink);padding:.3em 1em 1em;margin:1em 0}
.empty-world .empty-world-closing h2:focus{outline:none}
.empty-world blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--e-accent);background:var(--e-note);color:var(--e-ink);border-radius:0 8px 8px 0}
.empty-world blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--e-muted)}
/* scene art */
.empty-world .ew-curtain{transition:transform .7s ease}
.empty-world .ew-cover{transition:transform .35s ease;cursor:grab;touch-action:none}
.empty-world[data-dragging="1"] .ew-cover{transition:none;cursor:grabbing}
.empty-world .ew-drift{animation:empty-world-drift 6s ease-in-out infinite alternate}
@keyframes empty-world-drift{from{transform:translateY(-3px)}to{transform:translateY(3px)}}
@media (prefers-reduced-motion:reduce){.empty-world *,.empty-world *::before,.empty-world *::after{animation:none!important;transition:none!important}}
.empty-world[data-calm="1"] *,.empty-world[data-calm="1"] *::before,.empty-world[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .empty-world{font-size:max(28px,1rem)}
html.comfort .empty-world *{animation:none!important;transition:none!important}
html.comfort .empty-world .empty-world-tag,html.comfort .empty-world .empty-world-note,html.comfort .empty-world blockquote cite{font-size:max(28px,1em)}
html.comfort .empty-world button{min-height:56px;min-width:56px}
`;
