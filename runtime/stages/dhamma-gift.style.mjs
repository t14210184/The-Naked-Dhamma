// Scoped styles for the dhamma-gift view, injected by the view itself (so the page needs no extra CSS file).
// Text colours use runtime/ui/v2.css theme variables (--ink/--muted/--surface/--note/--accent/--on-accent)
// so every text pair keeps >= 4.5:1 in light and dark themes; the stage art carries no SVG text at all.
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form compact rows directly above the board, and the side-by-side
// comparison rows sit below the board in normal flow, so the span from the top row of cards to the
// board stays one compact block. scroll-margin-bottom on buttons (cards/board and the action row) keeps programmatic
// scroll-into-view (tap, focus, drag setup) from sliding a centre under the fixed source bar where the
// engine honours it (Chromium does; WebKit's minimal scroll may not, so a user scrolls a little further
// and the page reserves bottom room for the bar — see the e2e drag helper).
export const DHAMMA_GIFT_CSS = `
.dhamma-gift{--dg-ink:var(--ink,#2a2118);--dg-muted:var(--muted,#54463a);--dg-surface:var(--surface,#fffaf0);--dg-line:var(--line,#bba98c);--dg-accent:var(--accent,#7a4a1c);--dg-on-accent:var(--on-accent,#fff);--dg-focus:var(--focus,#0b57d0);--dg-note:var(--note,#efe3cc);
  color:var(--dg-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.dhamma-gift *{box-sizing:border-box}
.dhamma-gift [hidden]{display:none!important}
.dhamma-gift h2,.dhamma-gift h3,.dhamma-gift h4{margin:.9em 0 .3em;line-height:1.35}
.dhamma-gift h2{font-size:1.3em}
.dhamma-gift h3{font-size:1.1em}
.dhamma-gift p{margin:.4em 0}
.dhamma-gift .dhamma-gift-tag{display:inline-block;background:var(--dg-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.dhamma-gift .dhamma-gift-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.dhamma-gift .dhamma-gift-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--dg-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16);margin:.4em 0}
.dhamma-gift .dhamma-gift-stage svg{display:block;width:100%;height:100%}
.dhamma-gift .dhamma-gift-stage .dhamma-gift-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.dhamma-gift .dhamma-gift-stage .dhamma-gift-art{position:relative;z-index:1;pointer-events:none}
.dhamma-gift .dg-chipx{transition:transform .8s linear}
.dhamma-gift .dg-chipy{transition:transform .8s cubic-bezier(.35,0,.85,.6)}
.dhamma-gift .dhamma-gift-panel{border:2px solid var(--dg-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation;box-shadow:0 3px 10px rgba(58,42,28,.14)}
.dhamma-gift .dhamma-gift-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--dg-accent);margin-left:.4em;animation:dg-sway 3s ease-in-out infinite}
.dhamma-gift .dhamma-gift-caption{min-height:3.4em;background:var(--dg-surface);border:1px solid var(--dg-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.dhamma-gift .dhamma-gift-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.dhamma-gift button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--dg-ink);background:var(--dg-surface);border:2px solid var(--dg-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.dhamma-gift .dhamma-gift-card,.dhamma-gift .dhamma-gift-board{scroll-margin-bottom:120px}
.dhamma-gift :focus-visible{outline:3px solid var(--dg-focus);outline-offset:3px}
.dhamma-gift .dhamma-gift-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.dhamma-gift .dhamma-gift-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.dhamma-gift .dhamma-gift-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.dhamma-gift .dhamma-gift-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.dhamma-gift .dhamma-gift-card[aria-pressed="true"]{background:var(--dg-accent);color:var(--dg-on-accent)}
.dhamma-gift .dhamma-gift-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.dhamma-gift .dhamma-gift-cardstate{font-size:.875em;line-height:1.5}
.dhamma-gift button[data-idle="true"]{border-style:dashed}
.dhamma-gift .dhamma-gift-boardhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.dhamma-gift .dhamma-gift-board{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.dhamma-gift .dhamma-gift-board.is-over{outline:4px solid var(--dg-focus);outline-offset:3px;background:var(--dg-note)}
.dhamma-gift .dhamma-gift-boardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.dhamma-gift .dhamma-gift-boardsub{font-size:.875em;line-height:1.5}
.dhamma-gift .dhamma-gift-readout{background:var(--dg-surface);border:1px solid var(--dg-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.dhamma-gift .dhamma-gift-row{border-top:1px solid var(--dg-line);padding-top:.3em}
.dhamma-gift .dhamma-gift-row:first-of-type{border-top:none;padding-top:0}
.dhamma-gift .dhamma-gift-rowhead{margin:.5em 0 .3em;line-height:1.35}
.dhamma-gift .dhamma-gift-rowtitle{font-weight:700}
.dhamma-gift .dhamma-gift-rowcite{display:block;font-style:normal;font-size:.875em;color:var(--dg-muted);overflow-wrap:anywhere}
.dhamma-gift .dhamma-gift-cells{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.3em 0 .4em}
.dhamma-gift .dhamma-gift-cell{min-width:0;background:var(--dg-note);border-radius:8px;padding:.35em .6em;overflow-wrap:anywhere}
.dhamma-gift .dhamma-gift-cellbody{margin:0}
.dhamma-gift .dhamma-gift-colname{font-weight:700}
.dhamma-gift .dhamma-gift-cellsrc{display:block;font-style:normal;font-size:.875em;color:var(--dg-muted);margin-top:.2em;overflow-wrap:anywhere}
.dhamma-gift .dhamma-gift-note{font-size:.875em;color:var(--dg-muted)}
.dhamma-gift .dhamma-gift-closing{border:2px solid var(--dg-accent);border-radius:14px;background:var(--dg-surface);padding:.3em 1em 1em;margin:1em 0}
.dhamma-gift .dhamma-gift-closing h2:focus{outline:none}
.dhamma-gift blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--dg-accent);background:var(--dg-note);border-radius:0 8px 8px 0}
.dhamma-gift blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--dg-muted);overflow-wrap:anywhere}
@keyframes dg-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.dhamma-gift *,.dhamma-gift *::before,.dhamma-gift *::after{animation:none!important;transition:none!important}}
.dhamma-gift[data-calm="1"] *,.dhamma-gift[data-calm="1"] *::before,.dhamma-gift[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .dhamma-gift{font-size:max(28px,1rem)}
html.comfort .dhamma-gift *{animation:none!important;transition:none!important}
html.comfort .dhamma-gift .dhamma-gift-tag,html.comfort .dhamma-gift .dhamma-gift-note,html.comfort .dhamma-gift .dhamma-gift-cardstate,html.comfort .dhamma-gift .dhamma-gift-boardsub,html.comfort .dhamma-gift .dhamma-gift-rowcite,html.comfort .dhamma-gift .dhamma-gift-cellsrc,html.comfort .dhamma-gift blockquote cite{font-size:max(28px,1em)}
html.comfort .dhamma-gift button{min-height:56px;min-width:56px}
@media (max-width:560px){.dhamma-gift .dhamma-gift-panel{padding:.45em .55em .6em}.dhamma-gift .dhamma-gift-cards{gap:.35rem;margin:.3em 0}.dhamma-gift .dhamma-gift-card{padding:.25em .5em}.dhamma-gift .dhamma-gift-cardlabel{font-size:1em;line-height:1.35}.dhamma-gift .dhamma-gift-cardstate{font-size:.78em;line-height:1.4}.dhamma-gift .dhamma-gift-boardhost{background:var(--dg-surface);border:2px solid var(--dg-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.dhamma-gift .dhamma-gift-board{min-height:96px;padding:.3em .5em}.dhamma-gift .dhamma-gift-boardlabel{font-size:1.05em;line-height:1.35}.dhamma-gift .dhamma-gift-boardsub{font-size:.78em;line-height:1.4}.dhamma-gift .dhamma-gift-cells{gap:.35rem}.dhamma-gift .dhamma-gift-rowcite,.dhamma-gift .dhamma-gift-cellsrc{font-size:.8em;line-height:1.45}}
`;
