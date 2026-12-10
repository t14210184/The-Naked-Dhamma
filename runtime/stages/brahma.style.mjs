// Scoped styles for the brahma view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent,
// --focus, --note) so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const BRAHMA_CSS = `
.brahma{--b-ink:var(--ink,#2a2118);--b-muted:var(--muted,#54463a);--b-surface:var(--surface,#fffaf0);--b-line:var(--line,#bba98c);--b-accent:var(--accent,#7a4a1c);--b-on-accent:var(--on-accent,#fff);--b-focus:var(--focus,#0b57d0);--b-note:var(--note,#efe3cc);
  color:var(--b-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.brahma *{box-sizing:border-box}
.brahma [hidden]{display:none!important}
.brahma h2,.brahma h3,.brahma h4{margin:.9em 0 .3em;line-height:1.35}
.brahma h2{font-size:1.3em}
.brahma h3{font-size:1.1em}
.brahma p{margin:.4em 0}
.brahma .brahma-tag{display:inline-block;background:var(--b-note);color:var(--b-ink);border:1px solid var(--b-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.brahma .brahma-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.brahma .brahma-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--b-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.brahma .brahma-stage svg{display:block;width:100%;height:100%}
.brahma .brahma-stage .brahma-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.brahma .brahma-stage .brahma-art{position:relative;z-index:1}
.brahma .brahma-caption{min-height:3.4em;background:var(--b-surface);border:1px solid var(--b-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.brahma .brahma-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.brahma button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--b-ink);background:var(--b-surface);border:2px solid var(--b-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.brahma .brahma-view{flex:1 1 9em}
.brahma button[aria-pressed=true]{background:var(--b-accent);color:var(--b-on-accent)}
.brahma button[aria-disabled=true]{border-style:dashed;background:var(--b-note);color:var(--b-ink)}
.brahma :focus-visible{outline:3px solid var(--b-focus);outline-offset:3px}
.brahma .brahma-readout{background:var(--b-surface);border:1px solid var(--b-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.brahma .brahma-step{border-top:1px solid var(--b-line);padding-top:.3em}
.brahma .brahma-step:first-of-type{border-top:none;padding-top:0}
.brahma .brahma-note{font-size:.875em;color:var(--b-muted)}
.brahma .brahma-closing{border:2px solid var(--b-accent);border-radius:14px;background:var(--b-surface);padding:.3em 1em 1em;margin:1em 0}
.brahma .brahma-closing h2:focus{outline:none}
.brahma blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--b-accent);background:var(--b-note);border-radius:0 8px 8px 0}
.brahma blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--b-muted)}
/* scene art */
.brahma .b-clouds{animation:brahma-drift 9s ease-in-out infinite alternate}
@keyframes brahma-drift{from{transform:translateX(0)}to{transform:translateX(-6px)}}
.brahma .b-marker{transition:transform .7s ease;cursor:grab;touch-action:none}
.brahma[data-dragging="1"] .b-marker{transition:none;cursor:grabbing}
.brahma .b-node-dot{transition:fill .6s ease}
.brahma .b-net{animation:brahma-net 1.8s ease-in-out infinite alternate}
@keyframes brahma-net{from{transform:translateY(-3px);opacity:.55}to{transform:translateY(3px);opacity:.95}}
@media (prefers-reduced-motion:reduce){.brahma *,.brahma *::before,.brahma *::after{animation:none!important;transition:none!important}}
.brahma[data-calm="1"] *,.brahma[data-calm="1"] *::before,.brahma[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .brahma{font-size:max(28px,1rem)}
html.comfort .brahma *{animation:none!important;transition:none!important}
html.comfort .brahma .brahma-tag,html.comfort .brahma .brahma-note,html.comfort .brahma blockquote cite{font-size:max(28px,1em)}
html.comfort .brahma button{min-height:56px;min-width:56px}
`;
