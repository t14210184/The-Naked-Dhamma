// Scoped styles for the vinaya-parajika view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Text colours come from the shared theme variables, so contrast follows the light and dark themes.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form compact rows directly above the reading table, so the span from
// the last card row to the table stays one compact block. scroll-margin-bottom on buttons keeps
// programmatic scroll-into-view (tap, focus, drag setup) from sliding a centre under the fixed source bar.
export const VINAYA_PARAJIKA_CSS = `
.vinaya-parajika{--vp-ink:var(--ink,#2a2118);--vp-muted:var(--muted,#54463a);--vp-surface:var(--surface,#fffaf0);--vp-line:var(--line,#bba98c);--vp-accent:var(--accent,#7a4a1c);--vp-on-accent:var(--on-accent,#fff);--vp-focus:var(--focus,#0b57d0);--vp-note:var(--note,#efe3cc);
  color:var(--vp-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-parajika *{box-sizing:border-box}
.vinaya-parajika [hidden]{display:none!important}
.vinaya-parajika h2,.vinaya-parajika h3,.vinaya-parajika h4{margin:.9em 0 .3em;line-height:1.35}
.vinaya-parajika h2{font-size:1.3em}
.vinaya-parajika h3{font-size:1.1em}
.vinaya-parajika h4{font-size:1em}
.vinaya-parajika p{margin:.4em 0}
.vinaya-parajika .vinaya-parajika-tag{display:inline-block;background:var(--vp-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-parajika .vinaya-parajika-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-parajika .vinaya-parajika-panel{border:2px solid var(--vp-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.vinaya-parajika .vinaya-parajika-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--vp-accent);margin-left:.4em;animation:vp-sway 3s ease-in-out infinite}
.vinaya-parajika .vinaya-parajika-caption{min-height:3.4em;background:var(--vp-surface);border:1px solid var(--vp-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-parajika .vinaya-parajika-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-parajika button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vp-ink);background:var(--vp-surface);border:2px solid var(--vp-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.vinaya-parajika .vinaya-parajika-token,.vinaya-parajika .vinaya-parajika-board{scroll-margin-bottom:4rem}
.vinaya-parajika :focus-visible{outline:3px solid var(--vp-focus);outline-offset:3px}
.vinaya-parajika .vinaya-parajika-tokens{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.vinaya-parajika .vinaya-parajika-tokenunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.vinaya-parajika .vinaya-parajika-token{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.vinaya-parajika .vinaya-parajika-token.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-parajika .vinaya-parajika-token[aria-pressed="true"]{background:var(--vp-accent);color:var(--vp-on-accent)}
.vinaya-parajika .vinaya-parajika-tokenlabel{font-size:1.15em;font-weight:700;line-height:1.4}
.vinaya-parajika .vinaya-parajika-tokenstate{font-size:.875em;line-height:1.5}
.vinaya-parajika .vinaya-parajika-tokenfigures{display:inline-flex;line-height:0}
.vinaya-parajika .vinaya-parajika-tokenfigures svg{width:26px;height:34px}
.vinaya-parajika .vp-cardface{fill:#f6ecd2;stroke:#5b3a1a;stroke-width:1.6}
.vinaya-parajika .vp-cardline{stroke:#8a5a2b;stroke-width:2;stroke-linecap:round}
.vinaya-parajika button[data-idle="true"]{border-style:dashed}
.vinaya-parajika .vinaya-parajika-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.vinaya-parajika .vinaya-parajika-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.vinaya-parajika .vinaya-parajika-board.is-over{outline:4px solid var(--vp-focus);outline-offset:3px;background:var(--vp-note)}
.vinaya-parajika .vinaya-parajika-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.vinaya-parajika .vinaya-parajika-boardsub{font-size:.875em;line-height:1.5}
.vinaya-parajika .vinaya-parajika-boardcurrent{font-size:1em;font-weight:700;line-height:1.5;min-height:1.5em}
.vinaya-parajika .vinaya-parajika-boardcard{display:inline-flex;align-items:flex-end;justify-content:center;width:56px;height:64px;border:2px dashed var(--vp-line);border-radius:10px;padding:.15em 0;background:var(--vp-note)}
.vinaya-parajika .vinaya-parajika-boardcard svg{width:36px;height:48px;line-height:0}
.vinaya-parajika .vinaya-parajika-boardcard[data-filled="0"] svg{opacity:.18}
.vinaya-parajika .vinaya-parajika-readout{background:var(--vp-surface);border:1px solid var(--vp-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-parajika .vinaya-parajika-readout ul{margin:.3em 0;padding-left:1.2em}
.vinaya-parajika .vinaya-parajika-readout li{margin:.2em 0}
.vinaya-parajika .vinaya-parajika-rowcite{display:block;font-style:normal;font-size:.875em;color:var(--vp-muted);overflow-wrap:anywhere}
.vinaya-parajika .vinaya-parajika-note{font-size:.875em;color:var(--vp-muted)}
.vinaya-parajika .vinaya-parajika-closing{border:2px solid var(--vp-accent);border-radius:14px;background:var(--vp-surface);padding:.3em 1em 1em;margin:1em 0}
.vinaya-parajika .vinaya-parajika-closing h2:focus{outline:none}
.vinaya-parajika blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vp-accent);background:var(--vp-note)}
.vinaya-parajika blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--vp-muted);overflow-wrap:anywhere}
@keyframes vp-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.vinaya-parajika *,.vinaya-parajika *::before,.vinaya-parajika *::after{animation:none!important;transition:none!important}}
.vinaya-parajika[data-calm="1"] *,.vinaya-parajika[data-calm="1"] *::before,.vinaya-parajika[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-parajika,.vinaya-parajika[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .vinaya-parajika *,.vinaya-parajika[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .vinaya-parajika .vinaya-parajika-tag,html.comfort .vinaya-parajika .vinaya-parajika-note,html.comfort .vinaya-parajika .vinaya-parajika-tokenstate,html.comfort .vinaya-parajika .vinaya-parajika-boardsub,html.comfort .vinaya-parajika .vinaya-parajika-rowcite,html.comfort .vinaya-parajika blockquote cite,.vinaya-parajika[data-comfort="1"] .vinaya-parajika-tag,.vinaya-parajika[data-comfort="1"] .vinaya-parajika-note,.vinaya-parajika[data-comfort="1"] .vinaya-parajika-tokenstate,.vinaya-parajika[data-comfort="1"] .vinaya-parajika-boardsub,.vinaya-parajika[data-comfort="1"] .vinaya-parajika-rowcite,.vinaya-parajika[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-parajika button,.vinaya-parajika[data-comfort="1"] button{min-height:56px;min-width:56px}
@media (max-width:560px){.vinaya-parajika .vinaya-parajika-panel{padding:.45em .55em .6em}.vinaya-parajika .vinaya-parajika-tokens{gap:.35rem;margin:.3em 0}.vinaya-parajika .vinaya-parajika-token{padding:.25em .5em}.vinaya-parajika .vinaya-parajika-tokenlabel{font-size:1em;line-height:1.35}.vinaya-parajika .vinaya-parajika-tokenstate{font-size:.78em;line-height:1.4}.vinaya-parajika .vinaya-parajika-board{min-height:96px;padding:.3em .5em}.vinaya-parajika .vinaya-parajika-boardlabel{font-size:1.05em;line-height:1.35}.vinaya-parajika .vinaya-parajika-boardsub{font-size:.78em;line-height:1.4}}
`;
