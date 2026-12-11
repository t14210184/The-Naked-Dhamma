// Scoped styles for the eight-thoughts view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes. Secondary text uses --muted
// at full opacity (never opacity-blended ink, which would lower the measured contrast).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const EIGHT_THOUGHTS_CSS = `
.eight-thoughts{--et-bg:var(--bg,#faf6ee);--et-ink:var(--ink,#2a2118);--et-muted:var(--muted,#54463a);--et-surface:var(--surface,#fffaf0);--et-line:var(--line,#bba98c);--et-accent:var(--accent,#7a4a1c);--et-on-accent:var(--on-accent,#fff);--et-focus:var(--focus,#0b57d0);--et-note:var(--note,#efe3cc);
  color:var(--et-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.eight-thoughts *{box-sizing:border-box}
.eight-thoughts [hidden]{display:none!important}
.eight-thoughts h2,.eight-thoughts h3{margin:.9em 0 .3em;line-height:1.35}
.eight-thoughts h2{font-size:1.3em}
.eight-thoughts h3{font-size:1.1em}
.eight-thoughts p{margin:.4em 0}
.eight-thoughts .eight-thoughts-tag{display:inline-block;background:var(--et-note);color:var(--et-ink);border:1px solid var(--et-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.eight-thoughts .eight-thoughts-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.eight-thoughts .eight-thoughts-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--et-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.eight-thoughts .eight-thoughts-stage svg{display:block;width:100%;height:100%}
.eight-thoughts .eight-thoughts-stage .eight-thoughts-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.eight-thoughts .eight-thoughts-stage .eight-thoughts-art{position:relative;z-index:1}
.eight-thoughts .eight-thoughts-caption{min-height:3.4em;background:var(--et-surface);color:var(--et-ink);border:1px solid var(--et-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.eight-thoughts .eight-thoughts-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.eight-thoughts button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--et-ink);background:var(--et-surface);border:2px solid var(--et-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.eight-thoughts .eight-thoughts-pack{flex:1 1 9em}
.eight-thoughts button[aria-pressed=true]{background:var(--et-accent);color:var(--et-on-accent)}
.eight-thoughts button[aria-disabled=true]{opacity:.55}
.eight-thoughts button[data-idle="true"]{border-style:dashed}
.eight-thoughts :focus-visible{outline:3px solid var(--et-focus);outline-offset:3px}
.eight-thoughts .eight-thoughts-readout{background:var(--et-surface);color:var(--et-ink);border:1px solid var(--et-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.eight-thoughts .eight-thoughts-readout ul{margin:.3em 0;padding-left:1.2em}
.eight-thoughts .eight-thoughts-readout li{margin:.2em 0}
.eight-thoughts .eight-thoughts-note{font-size:.875em;color:var(--et-muted)}
.eight-thoughts .eight-thoughts-row-cite{display:block;font-style:normal;font-size:.875em;color:var(--et-muted)}
.eight-thoughts .eight-thoughts-closing{border:2px solid var(--et-accent);border-radius:14px;background:var(--et-surface);color:var(--et-ink);padding:.3em 1em 1em;margin:1em 0}
.eight-thoughts .eight-thoughts-closing h2:focus{outline:none}
.eight-thoughts blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--et-accent);background:var(--et-note);color:var(--et-ink);border-radius:0 8px 8px 0}
.eight-thoughts blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--et-muted)}
.eight-thoughts .et-bag-body{transition:fill .6s ease}
.eight-thoughts[data-full="1"] .et-bag-body{fill:#8a5a33}
.eight-thoughts .et-tx{transition:transform .7s ease}
.eight-thoughts .et-ty{transition:transform .7s cubic-bezier(.35,0,.85,.6)}
.eight-thoughts .et-token{cursor:grab;touch-action:none}
.eight-thoughts .et-token:active{cursor:grabbing}
.eight-thoughts .et-sway{animation:eight-thoughts-sway 6s ease-in-out infinite alternate}
@keyframes eight-thoughts-sway{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
@media (prefers-reduced-motion:reduce){.eight-thoughts *,.eight-thoughts *::before,.eight-thoughts *::after{animation:none!important;transition:none!important}}
.eight-thoughts[data-calm="1"] *,.eight-thoughts[data-calm="1"] *::before,.eight-thoughts[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .eight-thoughts{font-size:max(28px,1rem)}
html.comfort .eight-thoughts *{animation:none!important;transition:none!important}
html.comfort .eight-thoughts .eight-thoughts-tag,html.comfort .eight-thoughts .eight-thoughts-note,html.comfort .eight-thoughts .eight-thoughts-row-cite,html.comfort .eight-thoughts blockquote cite{font-size:max(28px,1em)}
html.comfort .eight-thoughts button{min-height:56px;min-width:56px}
`;
