// Scoped styles for the saw view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const SAW_CSS = `
.saw{--w-ink:var(--ink,#2a2118);--w-muted:var(--muted,#54463a);--w-surface:var(--surface,#fffaf0);--w-line:var(--line,#bba98c);--w-accent:var(--accent,#7a4a1c);--w-on-accent:var(--on-accent,#fff);--w-focus:var(--focus,#0b57d0);--w-note:var(--note,#efe3cc);
  color:var(--w-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.saw *{box-sizing:border-box}
.saw [hidden]{display:none!important}
.saw h2,.saw h3,.saw h4{margin:.9em 0 .3em;line-height:1.35}
.saw h2{font-size:1.3em}
.saw h3{font-size:1.1em}
.saw p{margin:.4em 0}
.saw .saw-tag{display:inline-block;background:var(--w-note);color:var(--w-ink);border:1px solid var(--w-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.saw .saw-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.saw .saw-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--w-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.saw .saw-stage svg{display:block;width:100%;height:100%}
.saw .saw-stage .saw-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.saw .saw-stage .saw-art{position:relative;z-index:1}
.saw .saw-caption{min-height:3.4em;background:var(--w-surface);color:var(--w-ink);border:1px solid var(--w-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.saw .saw-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.saw button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--w-ink);background:var(--w-surface);border:2px solid var(--w-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.saw .saw-show{flex:1 1 9em}
.saw button[aria-pressed=true]{background:var(--w-accent);color:var(--w-on-accent)}
.saw button[aria-disabled=true]{color:var(--w-muted);background:var(--w-note);border-style:dashed;border-color:var(--w-line);cursor:not-allowed}
.saw :focus-visible{outline:3px solid var(--w-focus);outline-offset:3px}
.saw .saw-readout{background:var(--w-surface);color:var(--w-ink);border:1px solid var(--w-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.saw .saw-panel{border-top:1px solid var(--w-line);padding-top:.3em}
.saw .saw-panel:first-of-type{border-top:none;padding-top:0}
.saw .saw-note{font-size:.875em;color:var(--w-muted)}
.saw .saw-closing{border:2px solid var(--w-accent);border-radius:14px;background:var(--w-surface);color:var(--w-ink);padding:.3em 1em 1em;margin:1em 0}
.saw .saw-closing h2:focus{outline:none}
.saw blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--w-accent);background:var(--w-note);color:var(--w-ink);border-radius:0 8px 8px 0}
.saw blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--w-muted)}
/* scene art */
.saw .w-card{transition:transform .7s ease;cursor:grab;touch-action:none}
.saw[data-dragging="1"] .w-card{transition:none;cursor:grabbing}
.saw .w-slot-fill{opacity:0;transition:opacity .7s ease}
.saw[data-shown-vede="1"] .w-slot-vede .w-slot-fill{opacity:.16}
.saw[data-shown-turn="1"] .w-slot-turn .w-slot-fill{opacity:.16}
.saw[data-shown-saw="1"] .w-slot-saw .w-slot-fill{opacity:.16}
.saw .w-drift{animation:saw-drift 9s linear infinite}
@keyframes saw-drift{from{transform:translateX(0)}to{transform:translateX(-24px)}}
@media (prefers-reduced-motion:reduce){.saw *,.saw *::before,.saw *::after{animation:none!important;transition:none!important}}
.saw[data-calm="1"] *,.saw[data-calm="1"] *::before,.saw[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .saw,.saw[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .saw *,.saw[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .saw .saw-tag,html.comfort .saw .saw-note,html.comfort .saw blockquote cite,.saw[data-comfort="1"] .saw-tag,.saw[data-comfort="1"] .saw-note,.saw[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .saw button,.saw[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
