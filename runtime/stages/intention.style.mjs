// Scoped styles for the intention view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The point buttons form compact rows directly above the board, and the one open
// point's source note sits below the board, so the span from the top row of points to the
// board stays one compact block. scroll-margin-bottom on buttons (points/board and the
// action row) keeps programmatic scroll-into-view (tap, focus, drag setup) from sliding a
// centre under the fixed source bar at the viewport bottom.
// Text colours use the shared theme variables at full strength so contrast stays >= 4.5:1
// in both the light and dark themes.
export const INTENTION_CSS = `
.intention{--it-ink:var(--ink,#2a2118);--it-surface:var(--surface,#fffaf0);--it-line:var(--line,#bba98c);--it-accent:var(--accent,#7a4a1c);--it-on-accent:var(--on-accent,#fff);--it-focus:var(--focus,#0b57d0);--it-note:var(--note,#efe3cc);
  color:var(--it-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.intention *{box-sizing:border-box}
.intention [hidden]{display:none!important}
.intention h2,.intention h3,.intention h4{margin:.9em 0 .3em;line-height:1.35}
.intention h2{font-size:1.3em}
.intention h3{font-size:1.1em}
.intention h4{font-size:1em}
.intention p{margin:.4em 0}
.intention .intention-tag{display:inline-block;background:var(--it-note);color:var(--it-ink);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.intention .intention-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.intention .intention-panel{background:var(--it-surface);color:var(--it-ink);border:2px solid var(--it-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.intention .intention-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--it-accent);margin-left:.4em;animation:intention-sway 3s ease-in-out infinite}
.intention .intention-paneltitle{font-weight:700}
.intention .intention-caption{min-height:3.4em;background:var(--it-surface);color:var(--it-ink);border:1px solid var(--it-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.intention .intention-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.intention button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--it-ink);background:var(--it-surface);border:2px solid var(--it-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.intention .intention-point,.intention .intention-board{scroll-margin-bottom:4rem}
.intention :focus-visible{outline:3px solid var(--it-focus);outline-offset:3px}
.intention .intention-points{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.intention .intention-pointunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.intention .intention-point{flex-direction:column;gap:.15em;width:100%;min-width:0;touch-action:none;transition:transform .35s ease}
.intention .intention-point.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.intention .intention-point[aria-pressed="true"]{background:var(--it-accent);color:var(--it-on-accent)}
.intention .intention-pointlabel{font-size:1.25em;font-weight:700;line-height:1.4;overflow-wrap:anywhere}
.intention .intention-pointstate{font-size:.875em;line-height:1.5}
.intention .intention-nothingopen{font-size:.875em;line-height:1.5;margin:0;background:var(--it-note);color:var(--it-ink);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.intention .intention-pointsrc{font-size:.875em;line-height:1.5;margin:0;background:var(--it-note);color:var(--it-ink);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere;border-left:4px solid var(--it-accent)}
.intention .intention-pointsrc cite{display:block;font-style:normal;overflow-wrap:anywhere}
.intention button[data-idle="true"]{border-style:dashed}
.intention .intention-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.intention .intention-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.intention .intention-board.is-over{outline:4px solid var(--it-focus);outline-offset:3px;background:var(--it-note)}
.intention .intention-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.intention .intention-boardsub{font-size:.875em;line-height:1.5}
.intention .intention-readout{background:var(--it-surface);border:1px solid var(--it-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.intention .intention-readout ul{margin:.3em 0;padding-left:1.2em}
.intention .intention-readout li{margin:.2em 0}
.intention .intention-note{font-size:.875em;color:var(--it-ink)}
.intention .intention-closing{border:2px solid var(--it-accent);border-radius:14px;background:var(--it-surface);padding:.3em 1em 1em;margin:1em 0}
.intention .intention-closing h2:focus{outline:none}
.intention blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--it-accent);background:var(--it-note);color:var(--it-ink);border-radius:0 8px 8px 0}
.intention blockquote cite{display:block;font-style:normal;font-size:.875em;overflow-wrap:anywhere}
@keyframes intention-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.intention *,.intention *::before,.intention *::after{animation:none!important;transition:none!important}}
.intention[data-calm="1"] *,.intention[data-calm="1"] *::before,.intention[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .intention{font-size:max(28px,1rem)}
html.comfort .intention *{animation:none!important;transition:none!important}
html.comfort .intention .intention-tag,html.comfort .intention .intention-note,html.comfort .intention .intention-pointsrc,html.comfort .intention .intention-nothingopen,html.comfort .intention .intention-pointstate,html.comfort .intention .intention-boardsub,html.comfort .intention blockquote cite{font-size:max(28px,1em)}
html.comfort .intention button{min-height:56px;min-width:56px}
html.comfort .intention .intention-point{min-width:0}
@media (max-width:560px){.intention .intention-panel{padding:.45em .55em .6em}.intention .intention-points{gap:.35rem;margin:.3em 0}.intention .intention-point{padding:.25em .5em}.intention .intention-pointlabel{font-size:1em;line-height:1.35}.intention .intention-pointstate{font-size:.78em;line-height:1.4}.intention .intention-pointsrc,.intention .intention-nothingopen{font-size:.8em;line-height:1.45;padding:.22em .45em}.intention .intention-boardhost{background:var(--it-surface);border:2px solid var(--it-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.intention .intention-board{min-height:96px;padding:.3em .5em}.intention .intention-boardlabel{font-size:1.05em;line-height:1.35}.intention .intention-boardsub{font-size:.78em;line-height:1.4}}
`;
