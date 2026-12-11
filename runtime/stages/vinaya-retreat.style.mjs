// Scoped styles for the vinaya-retreat view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
// scroll-margin-bottom (120px, above the fixed source bar's ~61px / ~69px-in-comfort height) on buttons
// keeps programmatic scroll-into-view from sliding a centre under that bar on engines that honour
// scroll-margin; WebKit's minimal scroll may ignore it, so a real user (and the e2e) scrolls a little further.
export const VINAYA_RETREAT_CSS = `
.vinaya-retreat{--vr-ink:var(--ink,#2a2118);--vr-muted:var(--muted,#54463a);--vr-surface:var(--surface,#fffaf0);--vr-line:var(--line,#bba98c);--vr-accent:var(--accent,#7a4a1c);--vr-on-accent:var(--on-accent,#fff);--vr-focus:var(--focus,#0b57d0);--vr-note:var(--note,#efe3cc);
  color:var(--vr-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-retreat *{box-sizing:border-box}
.vinaya-retreat [hidden]{display:none!important}
.vinaya-retreat h2,.vinaya-retreat h3,.vinaya-retreat h4{margin:.9em 0 .3em;line-height:1.35}
.vinaya-retreat h2{font-size:1.3em}
.vinaya-retreat h3{font-size:1.1em}
.vinaya-retreat h4{font-size:1em}
.vinaya-retreat p{margin:.4em 0}
.vinaya-retreat .vinaya-retreat-tag{display:inline-block;background:var(--vr-note);color:var(--vr-ink);border:1px solid var(--vr-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-retreat .vinaya-retreat-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-retreat .vinaya-retreat-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--vr-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.vinaya-retreat .vinaya-retreat-stage svg{display:block;width:100%;height:100%}
.vinaya-retreat .vinaya-retreat-stage svg text{fill:#3a2a1c}
.vinaya-retreat .vinaya-retreat-caption{min-height:3.4em;background:var(--vr-surface);color:var(--vr-ink);border:1px solid var(--vr-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-retreat .vinaya-retreat-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-retreat button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vr-ink);background:var(--vr-surface);border:2px solid var(--vr-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:120px}
.vinaya-retreat .vinaya-retreat-place{flex:1 1 9em;touch-action:none;transition:transform .35s ease}
.vinaya-retreat .vinaya-retreat-place.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-retreat button[aria-pressed="true"]{background:var(--vr-accent);color:var(--vr-on-accent)}
.vinaya-retreat button[data-idle="true"]{border-style:dashed;color:var(--vr-muted);border-color:var(--vr-line)}
.vinaya-retreat :focus-visible{outline:3px solid var(--vr-focus);outline-offset:3px}
.vinaya-retreat .vinaya-retreat-readout{background:var(--vr-surface);color:var(--vr-ink);border:1px solid var(--vr-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-retreat .vinaya-retreat-readout ul{margin:.3em 0;padding-left:1.2em}
.vinaya-retreat .vinaya-retreat-readout li{margin:.2em 0}
.vinaya-retreat .vinaya-retreat-witness{border-top:1px solid var(--vr-line);padding-top:.3em}
.vinaya-retreat .vinaya-retreat-note{font-size:.875em;color:var(--vr-muted)}
.vinaya-retreat .vinaya-retreat-closing{border:2px solid var(--vr-accent);border-radius:14px;background:var(--vr-surface);color:var(--vr-ink);padding:.3em 1em 1em;margin:1em 0}
.vinaya-retreat .vinaya-retreat-closing h2:focus{outline:none}
.vinaya-retreat blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vr-accent);background:var(--vr-note);color:var(--vr-ink);border-radius:0 8px 8px 0}
.vinaya-retreat blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--vr-muted)}
/* scene art */
.vinaya-retreat .vr-zone{cursor:pointer}
.vinaya-retreat .vr-zonepatch{transition:stroke .35s ease,stroke-width .35s ease}
.vinaya-retreat .vr-marker-gx{transition:transform .8s ease}
.vinaya-retreat .vr-marker-gy{transition:transform .8s ease}
.vinaya-retreat .vr-sway{animation:vinaya-retreat-sway 3.4s ease-in-out infinite alternate}
@keyframes vinaya-retreat-sway{from{transform:translateY(0)}to{transform:translateY(-3px)}}
.vinaya-retreat[data-dragging="1"] .vr-sway{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.vinaya-retreat *,.vinaya-retreat *::before,.vinaya-retreat *::after{animation:none!important;transition:none!important}}
.vinaya-retreat[data-calm="1"] *,.vinaya-retreat[data-calm="1"] *::before,.vinaya-retreat[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-retreat{font-size:max(28px,1rem)}
html.comfort .vinaya-retreat *{animation:none!important;transition:none!important}
html.comfort .vinaya-retreat .vinaya-retreat-tag,html.comfort .vinaya-retreat .vinaya-retreat-note,html.comfort .vinaya-retreat blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-retreat button{min-height:56px;min-width:56px}
`;
