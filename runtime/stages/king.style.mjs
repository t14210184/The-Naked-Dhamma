// Scoped styles for the king view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const KING_CSS = `
.king{--k-bg:var(--bg,#faf6ee);--k-ink:var(--ink,#2a2118);--k-muted:var(--muted,#54463a);--k-surface:var(--surface,#fffaf0);--k-line:var(--line,#bba98c);--k-accent:var(--accent,#7a4a1c);--k-on-accent:var(--on-accent,#fff);--k-focus:var(--focus,#0b57d0);--k-note:var(--note,#efe3cc);
  color:var(--k-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.king *{box-sizing:border-box}
.king [hidden]{display:none!important}
.king h2,.king h3,.king h4{margin:.9em 0 .3em;line-height:1.35}
.king h2{font-size:1.3em}
.king h3{font-size:1.1em}
.king p{margin:.4em 0}
.king .king-tag{display:inline-block;background:var(--k-note);color:var(--k-ink);border:1px solid var(--k-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.king .king-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.king .king-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--k-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.king .king-stage svg{display:block;width:100%;height:100%}
.king .king-stage .king-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.king .king-stage .king-art{position:relative;z-index:1}
.king .king-caption{min-height:3.4em;background:var(--k-surface);color:var(--k-ink);border:1px solid var(--k-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.king .king-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.king button{-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.35;color:var(--k-ink);background:var(--k-surface);border:2px solid var(--k-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.king .king-separate{flex:1 1 9em}
.king button[aria-pressed=true]{background:var(--k-accent);color:var(--k-on-accent)}
.king button[aria-disabled=true]{color:var(--k-ink);background:var(--k-note);border-style:dashed;border-color:var(--k-line);cursor:not-allowed}
.king :focus-visible{outline:3px solid var(--k-focus);outline-offset:3px}
.king .king-readout{background:var(--k-surface);color:var(--k-ink);border:1px solid var(--k-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.king .king-track{border-top:1px solid var(--k-line);padding-top:.3em}
.king .king-track:first-of-type{border-top:none;padding-top:0}
.king .king-note{font-size:.875em;color:var(--k-muted)}
.king .king-closing{border:2px solid var(--k-accent);border-radius:14px;background:var(--k-surface);color:var(--k-ink);padding:.3em 1em 1em;margin:1em 0}
.king .king-closing h2:focus{outline:none}
.king blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--k-accent);background:var(--k-note);color:var(--k-ink);border-radius:0 8px 8px 0}
.king blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--k-muted)}
/* scene art */
.king .k-card{transition:transform .7s ease;cursor:grab;touch-action:none}
.king[data-dragging="1"] .k-card{transition:none;cursor:grabbing}
.king .k-rain{animation:king-rain 1.6s ease-in-out infinite alternate}
@keyframes king-rain{from{transform:translateY(-6px)}to{transform:translateY(6px)}}
@media (prefers-reduced-motion:reduce){.king *,.king *::before,.king *::after{animation:none!important;transition:none!important}}
.king[data-calm="1"] *,.king[data-calm="1"] *::before,.king[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .king,.king[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .king *,html.comfort .king *::before,html.comfort .king *::after,.king[data-comfort="1"] *,.king[data-comfort="1"] *::before,.king[data-comfort="1"] *::after{animation:none!important;transition:none!important}
html.comfort .king .king-tag,html.comfort .king .king-note,html.comfort .king blockquote cite,.king[data-comfort="1"] .king-tag,.king[data-comfort="1"] .king-note,.king[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .king button,.king[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
