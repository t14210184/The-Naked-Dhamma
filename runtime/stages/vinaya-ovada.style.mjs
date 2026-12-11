// Scoped styles for the vinaya-ovada view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Text colours come from the shared theme variables, so contrast follows the light and dark themes.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons sit directly above the calendar strip slots and the per-card word lists
// sit below, so the span from any card to its slot stays one compact block.
// scroll-margin-bottom on buttons keeps programmatic scroll-into-view (tap, focus, drag setup) from
// sliding a centre under the fixed source bar at the viewport bottom.
export const VINAYA_OVADA_CSS = `
.vinaya-ovada{--vo-ink:var(--ink,#2a2118);--vo-muted:var(--muted,#54463a);--vo-surface:var(--surface,#fffaf0);--vo-line:var(--line,#bba98c);--vo-accent:var(--accent,#7a4a1c);--vo-on-accent:var(--on-accent,#fff);--vo-focus:var(--focus,#0b57d0);--vo-note:var(--note,#efe3cc);
  color:var(--vo-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.vinaya-ovada *{box-sizing:border-box}
.vinaya-ovada [hidden]{display:none!important}
.vinaya-ovada h2,.vinaya-ovada h3,.vinaya-ovada h4{margin:.9em 0 .3em;line-height:1.35}
.vinaya-ovada h2{font-size:1.3em}
.vinaya-ovada h3{font-size:1.1em}
.vinaya-ovada p{margin:.4em 0}
.vinaya-ovada .vinaya-ovada-tag{display:inline-block;background:var(--vo-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.vinaya-ovada .vinaya-ovada-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.vinaya-ovada .vinaya-ovada-panel{border:2px solid var(--vo-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.vinaya-ovada .vinaya-ovada-paneltitle{font-size:1.15em;font-weight:700;margin:.2em 0 .3em}
.vinaya-ovada .vinaya-ovada-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--vo-accent);margin-left:.4em;animation:vo-sway 3s ease-in-out infinite}
.vinaya-ovada .vinaya-ovada-art{display:block;width:100%;height:auto;margin:.2em 0 .4em}
.vinaya-ovada .vinaya-ovada-caption{min-height:3.4em;background:var(--vo-surface);border:1px solid var(--vo-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.vinaya-ovada .vinaya-ovada-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.vinaya-ovada button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--vo-ink);background:var(--vo-surface);border:2px solid var(--vo-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.vinaya-ovada .vinaya-ovada-card,.vinaya-ovada .vinaya-ovada-slot{scroll-margin-bottom:4rem}
.vinaya-ovada :focus-visible{outline:3px solid var(--vo-focus);outline-offset:3px}
.vinaya-ovada .vinaya-ovada-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.vinaya-ovada .vinaya-ovada-cardunit{display:flex;min-width:0}
.vinaya-ovada .vinaya-ovada-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.vinaya-ovada .vinaya-ovada-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.vinaya-ovada .vinaya-ovada-card[aria-pressed="true"]{background:var(--vo-accent);color:var(--vo-on-accent)}
.vinaya-ovada .vinaya-ovada-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.vinaya-ovada .vinaya-ovada-cardstate{font-size:.875em;line-height:1.5}
.vinaya-ovada button[data-idle="true"]{border-style:dashed}
.vinaya-ovada .vinaya-ovada-strip{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.vinaya-ovada .vinaya-ovada-slot{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.vinaya-ovada .vinaya-ovada-slot.is-over{outline:4px solid var(--vo-focus);outline-offset:3px;background:var(--vo-note)}
.vinaya-ovada .vinaya-ovada-slot[aria-pressed="true"]{background:var(--vo-accent);color:var(--vo-on-accent)}
.vinaya-ovada .vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note{color:var(--vo-on-accent)}
.vinaya-ovada .vinaya-ovada-slotlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.vinaya-ovada .vinaya-ovada-slotstate{font-size:.875em;line-height:1.5}
.vinaya-ovada .vinaya-ovada-readout{background:var(--vo-surface);border:1px solid var(--vo-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.vinaya-ovada .vinaya-ovada-cardblock{border-top:1px solid var(--vo-line);padding-top:.3em}
.vinaya-ovada .vinaya-ovada-cardblock:first-of-type{border-top:none;padding-top:0}
.vinaya-ovada .vinaya-ovada-note{font-size:.875em;color:var(--vo-muted)}
.vinaya-ovada .vinaya-ovada-closing{border:2px solid var(--vo-accent);border-radius:14px;background:var(--vo-surface);padding:.3em 1em 1em;margin:1em 0}
.vinaya-ovada .vinaya-ovada-closing h2:focus{outline:none}
.vinaya-ovada blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--vo-accent);background:var(--vo-note);color:var(--vo-ink);border-radius:0 8px 8px 0}
.vinaya-ovada blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--vo-muted);overflow-wrap:anywhere}
@keyframes vo-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.vinaya-ovada *,.vinaya-ovada *::before,.vinaya-ovada *::after{animation:none!important;transition:none!important}}
.vinaya-ovada[data-calm="1"] *,.vinaya-ovada[data-calm="1"] *::before,.vinaya-ovada[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .vinaya-ovada{font-size:max(28px,1rem)}
.vinaya-ovada[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .vinaya-ovada *{animation:none!important;transition:none!important}
.vinaya-ovada[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .vinaya-ovada .vinaya-ovada-tag,html.comfort .vinaya-ovada .vinaya-ovada-note,html.comfort .vinaya-ovada .vinaya-ovada-cardstate,html.comfort .vinaya-ovada .vinaya-ovada-slotstate,html.comfort .vinaya-ovada blockquote cite{font-size:max(28px,1em)}
.vinaya-ovada[data-comfort="1"] .vinaya-ovada-tag,.vinaya-ovada[data-comfort="1"] .vinaya-ovada-note,.vinaya-ovada[data-comfort="1"] .vinaya-ovada-cardstate,.vinaya-ovada[data-comfort="1"] .vinaya-ovada-slotstate,.vinaya-ovada[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .vinaya-ovada button{min-height:56px;min-width:56px}
.vinaya-ovada[data-comfort="1"] button{min-height:56px;min-width:56px}
@media (max-width:560px){.vinaya-ovada .vinaya-ovada-panel{padding:.45em .55em .6em}.vinaya-ovada .vinaya-ovada-cards{gap:.35rem;margin:.3em 0}.vinaya-ovada .vinaya-ovada-strip{gap:.35rem}.vinaya-ovada .vinaya-ovada-card{padding:.25em .5em}.vinaya-ovada .vinaya-ovada-cardlabel{font-size:1em;line-height:1.35}.vinaya-ovada .vinaya-ovada-cardstate{font-size:.78em;line-height:1.4}.vinaya-ovada .vinaya-ovada-slot{min-height:96px;padding:.3em .5em}.vinaya-ovada .vinaya-ovada-slotlabel{font-size:1.05em;line-height:1.35}.vinaya-ovada .vinaya-ovada-slotstate{font-size:.78em;line-height:1.4}}
`;
