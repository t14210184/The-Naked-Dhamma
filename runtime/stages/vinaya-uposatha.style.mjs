// Scoped styles for the vinaya-uposatha view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Text colours come from the shared theme variables, so contrast follows the light and dark themes.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The token buttons form two compact rows directly above the seat board, and the per-size
// source notes sit below the board, so the span from the top row of tokens to the board stays one
// compact block. scroll-margin-bottom on buttons keeps programmatic scroll-into-view (tap, focus,
// drag setup) from sliding a centre under the fixed source bar at the viewport bottom.
export const VINAYA_UPOSATHA_CSS = `
.vinaya-uposatha{--vu-ink:var(--ink,#2a2118);--vu-muted:var(--muted,#54463a);--vu-surface:var(--surface,#fffaf0);--vu-line:var(--line,#bba98c);--vu-accent:var(--accent,#7a4a1c);--vu-on-accent:var(--on-accent,#fff);--vu-focus:var(--focus,#0b57d0);--vu-note:var(--note,#efe3cc);
  color:var(--vu-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-uposatha *{box-sizing:border-box}
.vinaya-uposatha [hidden]{display:none!important}
.vinaya-uposatha h2,.vinaya-uposatha h3{margin:.9em 0 .3em;line-height:1.35}
.vinaya-uposatha h2{font-size:1.3em}
.vinaya-uposatha h3{font-size:1.1em}
.vinaya-uposatha p{margin:.4em 0}
.vinaya-uposatha .vinaya-uposatha-tag{display:inline-block;background:var(--vu-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-uposatha .vinaya-uposatha-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-uposatha .vinaya-uposatha-panel{border:2px solid var(--vu-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation;background:var(--vu-surface)}
.vinaya-uposatha .vinaya-uposatha-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--vu-accent);margin-left:.4em;animation:vu-sway 3s ease-in-out infinite}
.vinaya-uposatha .vinaya-uposatha-caption{min-height:3.4em;background:var(--vu-surface);border:1px solid var(--vu-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-uposatha .vinaya-uposatha-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-uposatha button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vu-ink);background:var(--vu-surface);border:2px solid var(--vu-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.vinaya-uposatha .vinaya-uposatha-token,.vinaya-uposatha .vinaya-uposatha-board{scroll-margin-bottom:4rem}
.vinaya-uposatha :focus-visible{outline:3px solid var(--vu-focus);outline-offset:3px}
.vinaya-uposatha .vinaya-uposatha-tokens{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.vinaya-uposatha .vinaya-uposatha-tokenunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.vinaya-uposatha .vinaya-uposatha-token{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.vinaya-uposatha .vinaya-uposatha-token.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-uposatha .vinaya-uposatha-token[aria-pressed="true"]{background:var(--vu-accent);color:var(--vu-on-accent)}
.vinaya-uposatha .vinaya-uposatha-tokenlabel{font-size:1.15em;font-weight:700;line-height:1.4}
.vinaya-uposatha .vinaya-uposatha-tokenstate{font-size:.875em;line-height:1.5}
.vinaya-uposatha .vinaya-uposatha-tokenfigures{display:inline-flex;gap:2px;align-items:flex-end;line-height:0}
.vinaya-uposatha .vinaya-uposatha-tokenfigures svg{width:20px;height:30px}
.vinaya-uposatha .vinaya-uposatha-sizesrc{font-size:.875em;line-height:1.5;margin:0;background:var(--vu-note);color:var(--vu-ink);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.vinaya-uposatha .vinaya-uposatha-sizesrc cite{display:block;font-style:normal;color:var(--vu-muted);overflow-wrap:anywhere}
.vinaya-uposatha button[data-idle="true"]{border-style:dashed}
.vinaya-uposatha .vinaya-uposatha-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.vinaya-uposatha .vinaya-uposatha-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.vinaya-uposatha .vinaya-uposatha-board.is-over{outline:4px solid var(--vu-focus);outline-offset:3px;background:var(--vu-note)}
.vinaya-uposatha .vinaya-uposatha-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.vinaya-uposatha .vinaya-uposatha-boardsub{font-size:.875em;line-height:1.5}
.vinaya-uposatha .vinaya-uposatha-seats{display:flex;flex-wrap:wrap;gap:.35rem;justify-content:center;margin:.2em 0}
.vinaya-uposatha .vinaya-uposatha-seat{display:inline-flex;align-items:flex-end;justify-content:center;width:44px;height:52px;border:2px dashed var(--vu-line);border-radius:10px 10px 6px 6px;padding:.15em 0;background:var(--vu-note)}
.vinaya-uposatha .vinaya-uposatha-seat svg{width:28px;height:42px;line-height:0}
.vinaya-uposatha .vinaya-uposatha-seat[data-filled="0"] svg{opacity:.18}
.vinaya-uposatha .vu-robe{fill:#8a5a2b}
.vinaya-uposatha .vu-head{fill:#eac9a3}
.vinaya-uposatha .vu-hair{fill:#4a3421}
.vinaya-uposatha .vinaya-uposatha-srcs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.vinaya-uposatha .vinaya-uposatha-readout{background:var(--vu-surface);border:1px solid var(--vu-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-uposatha .vinaya-uposatha-readout ul{margin:.3em 0;padding-left:1.2em}
.vinaya-uposatha .vinaya-uposatha-readout li{margin:.2em 0}
.vinaya-uposatha .vinaya-uposatha-skeletoncite{display:block;font-style:normal;font-size:.875em;color:var(--vu-muted);overflow-wrap:anywhere}
.vinaya-uposatha .vinaya-uposatha-note{font-size:.875em;color:var(--vu-muted)}
.vinaya-uposatha .vinaya-uposatha-closing{border:2px solid var(--vu-accent);border-radius:14px;background:var(--vu-surface);padding:.3em 1em 1em;margin:1em 0}
.vinaya-uposatha .vinaya-uposatha-closing h2:focus{outline:none}
.vinaya-uposatha blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vu-accent);background:var(--vu-note)}
.vinaya-uposatha blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--vu-muted);overflow-wrap:anywhere}
@keyframes vu-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.vinaya-uposatha *,.vinaya-uposatha *::before,.vinaya-uposatha *::after{animation:none!important;transition:none!important}}
.vinaya-uposatha[data-calm="1"] *,.vinaya-uposatha[data-calm="1"] *::before,.vinaya-uposatha[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-uposatha{font-size:max(28px,1rem)}
html.comfort .vinaya-uposatha *{animation:none!important;transition:none!important}
html.comfort .vinaya-uposatha .vinaya-uposatha-tag,html.comfort .vinaya-uposatha .vinaya-uposatha-note,html.comfort .vinaya-uposatha .vinaya-uposatha-sizesrc,html.comfort .vinaya-uposatha .vinaya-uposatha-tokenstate,html.comfort .vinaya-uposatha .vinaya-uposatha-boardsub,html.comfort .vinaya-uposatha .vinaya-uposatha-skeletoncite,html.comfort .vinaya-uposatha blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-uposatha button{min-height:56px;min-width:56px}
@media (max-width:560px){.vinaya-uposatha .vinaya-uposatha-panel{padding:.45em .55em .6em}.vinaya-uposatha .vinaya-uposatha-tokens{gap:.35rem;margin:.3em 0}.vinaya-uposatha .vinaya-uposatha-token{padding:.25em .5em}.vinaya-uposatha .vinaya-uposatha-tokenlabel{font-size:1em;line-height:1.35}.vinaya-uposatha .vinaya-uposatha-tokenstate{font-size:.78em;line-height:1.4}.vinaya-uposatha .vinaya-uposatha-sizesrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.vinaya-uposatha .vinaya-uposatha-srcs{grid-template-columns:1fr;gap:.35rem}.vinaya-uposatha .vinaya-uposatha-board{min-height:96px;padding:.3em .5em}.vinaya-uposatha .vinaya-uposatha-boardlabel{font-size:1.05em;line-height:1.35}.vinaya-uposatha .vinaya-uposatha-boardsub{font-size:.78em;line-height:1.4}}
`;
