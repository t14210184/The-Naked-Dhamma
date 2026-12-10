// Scoped styles for the pavarana view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const PAVARANA_CSS = `
.pavarana{--s-bg:var(--bg,#faf6ee);--s-ink:var(--ink,#2a2118);--s-muted:var(--muted,#54463a);--s-surface:var(--surface,#fffaf0);--s-line:var(--line,#bba98c);--s-accent:var(--accent,#7a4a1c);--s-on-accent:var(--on-accent,#fff);--s-focus:var(--focus,#0b57d0);--s-note:var(--note,#f1e6cc);
  color:var(--s-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.pavarana *{box-sizing:border-box}
.pavarana [hidden]{display:none!important}
.pavarana h2,.pavarana h3,.pavarana h4{margin:.9em 0 .3em;line-height:1.35}
.pavarana h2{font-size:1.3em}
.pavarana h3{font-size:1.1em}
.pavarana p{margin:.4em 0}
.pavarana .pavarana-tag{display:inline-block;background:var(--s-note);color:var(--s-ink);border:1px solid var(--s-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.pavarana .pavarana-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.pavarana .pavarana-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--s-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.pavarana .pavarana-stage svg{display:block;width:100%;height:100%}
.pavarana .pavarana-stage .pavarana-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.pavarana .pavarana-stage .pavarana-art{position:relative;z-index:1}
.pavarana .pavarana-caption{min-height:3.4em;background:var(--s-surface);color:var(--s-ink);border:1px solid var(--s-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.pavarana .pavarana-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.pavarana button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--s-ink);background:var(--s-surface);border:2px solid var(--s-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.pavarana .pavarana-open{flex:1 1 12em}
.pavarana button[aria-pressed=true]{background:var(--s-accent);color:var(--s-on-accent)}
.pavarana button[aria-disabled=true]{color:var(--s-muted);border-color:var(--s-line);cursor:not-allowed}
.pavarana :focus-visible{outline:3px solid var(--s-focus);outline-offset:3px}
.pavarana .pavarana-readout{background:var(--s-surface);color:var(--s-ink);border:1px solid var(--s-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.pavarana .pavarana-panel{border-top:1px solid var(--s-line);padding-top:.3em}
.pavarana .pavarana-panel:first-of-type{border-top:none;padding-top:0}
.pavarana .pavarana-note{font-size:.875em;color:var(--s-muted)}
.pavarana .pavarana-closing{border:2px solid var(--s-accent);border-radius:14px;background:var(--s-surface);color:var(--s-ink);padding:.3em 1em 1em;margin:1em 0}
.pavarana .pavarana-closing h2:focus{outline:none}
.pavarana blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--s-accent);background:var(--s-note);color:var(--s-ink);border-radius:0 8px 8px 0}
.pavarana blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--s-muted)}
/* scene art */
.pavarana .vp-shutter{transition:transform .7s ease}
.pavarana .vp-token{transition:transform .45s ease;cursor:grab;touch-action:none}
.pavarana[data-dragging="1"] .vp-token{transition:none;cursor:grabbing}
.pavarana .vp-cloth-sway{animation:pavarana-sway 7s ease-in-out infinite alternate}
@keyframes pavarana-sway{from{transform:translateX(0)}to{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){.pavarana *,.pavarana *::before,.pavarana *::after{animation:none!important;transition:none!important}}
.pavarana[data-calm="1"] *,.pavarana[data-calm="1"] *::before,.pavarana[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .pavarana,.pavarana[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .pavarana *,.pavarana[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .pavarana .pavarana-tag,html.comfort .pavarana .pavarana-note,html.comfort .pavarana blockquote cite,.pavarana[data-comfort="1"] .pavarana-tag,.pavarana[data-comfort="1"] .pavarana-note,.pavarana[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .pavarana button,.pavarana[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
