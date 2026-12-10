// Scoped styles for the vinaya-quorum view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Text colours come from the shared theme variables, so contrast follows the light and dark themes.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The next-figure token button sits directly above the mat board, so the span from the
// token to the board stays one compact block. scroll-margin-bottom on buttons keeps programmatic
// scroll-into-view (tap, focus, drag setup) from sliding a centre under the fixed source bar.
export const VINAYA_QUORUM_CSS = `
.vinaya-quorum{--vq-ink:var(--ink,#2a2118);--vq-muted:var(--muted,#54463a);--vq-surface:var(--surface,#fffaf0);--vq-line:var(--line,#bba98c);--vq-accent:var(--accent,#7a4a1c);--vq-on-accent:var(--on-accent,#fff);--vq-focus:var(--focus,#0b57d0);--vq-note:var(--note,#efe3cc);
  color:var(--vq-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-quorum *{box-sizing:border-box}
.vinaya-quorum [hidden]{display:none!important}
.vinaya-quorum h2,.vinaya-quorum h3,.vinaya-quorum h4{margin:.9em 0 .3em;line-height:1.35}
.vinaya-quorum h2{font-size:1.3em}
.vinaya-quorum h3{font-size:1.1em}
.vinaya-quorum p{margin:.4em 0}
.vinaya-quorum .vinaya-quorum-tag{display:inline-block;background:var(--vq-note);color:var(--vq-ink);border:1px solid var(--vq-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-quorum .vinaya-quorum-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-quorum .vinaya-quorum-panel{border:2px solid var(--vq-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation;color:var(--vq-ink)}
.vinaya-quorum .vinaya-quorum-paneltitle{font-weight:700}
.vinaya-quorum .vinaya-quorum-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--vq-accent);margin-left:.4em;animation:vq-sway 3s ease-in-out infinite}
.vinaya-quorum .vinaya-quorum-caption{min-height:3.4em;background:var(--vq-surface);color:var(--vq-ink);border:1px solid var(--vq-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-quorum .vinaya-quorum-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-quorum button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vq-ink);background:var(--vq-surface);border:2px solid var(--vq-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.vinaya-quorum .vinaya-quorum-token,.vinaya-quorum .vinaya-quorum-board{scroll-margin-bottom:4rem}
.vinaya-quorum :focus-visible{outline:3px solid var(--vq-focus);outline-offset:3px}
.vinaya-quorum .vinaya-quorum-tokenhost{display:grid;grid-template-columns:1fr;margin:.4em 0}
.vinaya-quorum .vinaya-quorum-token{gap:.5em;width:100%;touch-action:none;transition:transform .35s ease}
.vinaya-quorum .vinaya-quorum-token.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-quorum button[data-idle="true"]{border-style:dashed}
.vinaya-quorum .vinaya-quorum-tokenlabel{font-size:1.15em;font-weight:700;line-height:1.4}
.vinaya-quorum .vinaya-quorum-tokenstate{font-size:.875em;line-height:1.5}
.vinaya-quorum .vinaya-quorum-tokenfigure{display:inline-flex;align-items:flex-end;line-height:0}
.vinaya-quorum .vinaya-quorum-tokenfigure svg{width:24px;height:36px}
.vinaya-quorum .vinaya-quorum-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.vinaya-quorum .vinaya-quorum-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.vinaya-quorum .vinaya-quorum-board.is-over{outline:4px solid var(--vq-focus);outline-offset:3px;background:var(--vq-note)}
.vinaya-quorum .vinaya-quorum-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.vinaya-quorum .vinaya-quorum-boardsub{font-size:.875em;line-height:1.5}
.vinaya-quorum .vinaya-quorum-seats{display:flex;flex-wrap:wrap;gap:.3rem;justify-content:center;margin:.2em 0}
.vinaya-quorum .vinaya-quorum-seat{display:inline-flex;align-items:flex-end;justify-content:center;width:40px;height:48px;border:2px dashed var(--vq-line);border-radius:10px 10px 6px 6px;padding:.1em 0;background:var(--vq-note)}
.vinaya-quorum .vinaya-quorum-seat svg{width:26px;height:39px;line-height:0}
.vinaya-quorum .vinaya-quorum-seat[data-filled="0"] svg{opacity:.18}
.vinaya-quorum .vq-robe{fill:#8a5a2b}
.vinaya-quorum .vq-head{fill:#eac9a3}
.vinaya-quorum .vq-hair{fill:#4a3421}
.vinaya-quorum .vinaya-quorum-readout{background:var(--vq-surface);color:var(--vq-ink);border:1px solid var(--vq-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-quorum .vinaya-quorum-readout ul{margin:.3em 0;padding-left:1.2em}
.vinaya-quorum .vinaya-quorum-readout li{margin:.2em 0}
.vinaya-quorum .vinaya-quorum-skeletoncite{display:block;font-style:normal;font-size:.875em;color:var(--vq-muted);overflow-wrap:anywhere}
.vinaya-quorum .vinaya-quorum-note{font-size:.875em;color:var(--vq-muted)}
.vinaya-quorum .vinaya-quorum-panel .vinaya-quorum-note{color:var(--vq-ink)}
.vinaya-quorum .vinaya-quorum-closing{border:2px solid var(--vq-accent);border-radius:14px;background:var(--vq-surface);color:var(--vq-ink);padding:.3em 1em 1em;margin:1em 0}
.vinaya-quorum .vinaya-quorum-closing h2:focus{outline:none}
.vinaya-quorum blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vq-accent);background:var(--vq-note);color:var(--vq-ink);border-radius:0 8px 8px 0}
.vinaya-quorum blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--vq-muted);overflow-wrap:anywhere}
@keyframes vq-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.vinaya-quorum *,.vinaya-quorum *::before,.vinaya-quorum *::after{animation:none!important;transition:none!important}}
.vinaya-quorum[data-calm="1"] *,.vinaya-quorum[data-calm="1"] *::before,.vinaya-quorum[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-quorum{font-size:max(28px,1rem)}
html.comfort .vinaya-quorum *{animation:none!important;transition:none!important}
html.comfort .vinaya-quorum .vinaya-quorum-tag,html.comfort .vinaya-quorum .vinaya-quorum-note,html.comfort .vinaya-quorum .vinaya-quorum-tokenstate,html.comfort .vinaya-quorum .vinaya-quorum-boardsub,html.comfort .vinaya-quorum .vinaya-quorum-skeletoncite,html.comfort .vinaya-quorum blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-quorum button{min-height:56px;min-width:56px}
@media (max-width:560px){.vinaya-quorum .vinaya-quorum-panel{padding:.45em .55em .6em}.vinaya-quorum .vinaya-quorum-token{padding:.25em .5em}.vinaya-quorum .vinaya-quorum-tokenlabel{font-size:1em;line-height:1.35}.vinaya-quorum .vinaya-quorum-tokenstate{font-size:.78em;line-height:1.4}.vinaya-quorum .vinaya-quorum-board{min-height:96px;padding:.3em .5em}.vinaya-quorum .vinaya-quorum-boardlabel{font-size:1.05em;line-height:1.35}.vinaya-quorum .vinaya-quorum-boardsub{font-size:.78em;line-height:1.4}.vinaya-quorum .vinaya-quorum-seat{width:34px;height:42px}.vinaya-quorum .vinaya-quorum-seat svg{width:22px;height:33px}}
`;
