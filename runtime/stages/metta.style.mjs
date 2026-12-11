// Scoped styles for the metta view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const METTA_CSS = `
.metta{--s-bg:var(--bg,#faf6ee);--s-ink:var(--ink,#2a2118);--s-muted:var(--muted,#54463a);--s-surface:var(--surface,#fffaf0);--s-line:var(--line,#bba98c);--s-accent:var(--accent,#7a4a1c);--s-on-accent:var(--on-accent,#fff);--s-focus:var(--focus,#0b57d0);--s-note:var(--note,#efe3cc);
  color:var(--s-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.metta *{box-sizing:border-box}
.metta [hidden]{display:none!important}
.metta h2,.metta h3{margin:.9em 0 .3em;line-height:1.35}
.metta h2{font-size:1.3em}
.metta h3{font-size:1.1em}
.metta p{margin:.4em 0}
.metta .metta-tag{display:inline-block;background:var(--s-note);color:var(--s-ink);border:1px solid var(--s-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.metta .metta-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.metta .metta-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--s-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.metta .metta-stage svg{display:block;width:100%;height:100%}
.metta .metta-stage .metta-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.metta .metta-stage .metta-art{position:relative;z-index:1}
.metta .metta-caption{min-height:3.4em;background:var(--s-surface);color:var(--s-ink);border:1px solid var(--s-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.metta .metta-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.metta button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--s-ink);background:var(--s-surface);border:2px solid var(--s-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.metta .metta-show{flex:1 1 9em}
.metta button[aria-pressed=true]{background:var(--s-accent);color:var(--s-on-accent)}
.metta button[aria-disabled=true]{color:var(--s-muted);border-color:var(--s-line);cursor:not-allowed}
.metta :focus-visible{outline:3px solid var(--s-focus);outline-offset:3px}
.metta .metta-readout{background:var(--s-surface);color:var(--s-ink);border:1px solid var(--s-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.metta .metta-readout ul{margin:.3em 0;padding-left:1.2em}
.metta .metta-readout li{margin:.6em 0}
.metta .metta-bar-track{height:18px;border:2px solid var(--s-line);border-radius:9px;overflow:hidden;background:transparent;margin-top:.2em}
.metta .metta-bar-fill{height:100%;background:var(--s-accent)}
.metta .metta-note{font-size:.875em;color:var(--s-muted)}
.metta .metta-closing{border:2px solid var(--s-accent);border-radius:14px;background:var(--s-surface);color:var(--s-ink);padding:.3em 1em 1em;margin:1em 0}
.metta .metta-closing h2:focus{outline:none}
.metta blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--s-accent);background:var(--s-note);color:var(--s-ink);border-radius:0 8px 8px 0}
.metta blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--s-muted)}
/* scene art */
.metta .m-seg{opacity:0;transition:opacity .7s ease}
.metta .m-barfill{opacity:0;transition:opacity .7s ease}
.metta .m-milk{opacity:.65;transition:opacity .5s ease}
.metta[data-view=metta] .m-milk{opacity:1}
.metta .m-clouds{animation:metta-drift 16s linear infinite}
@keyframes metta-drift{from{transform:translateX(0)}to{transform:translateX(-24px)}}
@media (prefers-reduced-motion:reduce){.metta *,.metta *::before,.metta *::after{animation:none!important;transition:none!important}}
.metta[data-calm="1"] *,.metta[data-calm="1"] *::before,.metta[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .metta,.metta[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .metta *,.metta[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .metta .metta-tag,html.comfort .metta .metta-note,html.comfort .metta blockquote cite,.metta[data-comfort="1"] .metta-tag,.metta[data-comfort="1"] .metta-note,.metta[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .metta button,.metta[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
