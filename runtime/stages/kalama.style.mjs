// Scoped styles for the kalama view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--bg, --ink, --muted, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons + their return buttons form two compact rows directly above the two
// trays, and the per-card source notes sit below the trays, so the span from the top row of cards
// to the tray bottom stays compact at 320px wide. scroll-margin-bottom (120px, above the fixed
// source bar's ~61px / ~69px-in-comfort height) on cards/returns/trays keeps programmatic
// scroll-into-view from sliding a centre under that bar on engines that honour scroll-margin;
// WebKit's minimal scroll may ignore it, so a real user (and the e2e) scrolls a little further.
export const KALAMA_CSS = `
.kalama{--k-bg:var(--bg,#faf6ee);--k-ink:var(--ink,#2a2118);--k-muted:var(--muted,#54463a);--k-surface:var(--surface,#fffaf0);--k-line:var(--line,#bba98c);--k-accent:var(--accent,#7a4a1c);--k-on-accent:var(--on-accent,#fff);--k-focus:var(--focus,#0b57d0);--k-note:var(--note,#efe3cc);--k-harm:#8a4a2b;--k-ease:#4a7a3a;
  color:var(--k-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
html[data-theme=dark] .kalama{--k-harm:#d98a63;--k-ease:#8cc278}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .kalama{--k-harm:#d98a63;--k-ease:#8cc278}}
.kalama *{box-sizing:border-box}
.kalama [hidden]{display:none!important}
.kalama h2,.kalama h3{margin:.9em 0 .3em;line-height:1.35}
.kalama h2{font-size:1.3em}
.kalama h3{font-size:1.1em}
.kalama p{margin:.4em 0}
.kalama .kalama-tag{display:inline-block;background:var(--k-note);color:var(--k-ink);border:1px solid var(--k-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.kalama .kalama-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.kalama .kalama-panel{background:var(--k-note);color:var(--k-ink);border:2px solid var(--k-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.kalama .kalama-paneltitle{font-weight:700;margin:.1em 0 .3em}
.kalama .kalama-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--k-accent);margin-left:.4em;animation:kalama-sway 3s ease-in-out infinite}
.kalama .kalama-stage{position:relative;width:100%;max-width:100%;aspect-ratio:320/204;border:2px solid var(--k-line);border-radius:12px;overflow:hidden;margin:.35em 0 .55em;box-shadow:0 3px 10px rgba(58,42,28,.16)}
.kalama .kalama-stage svg{display:block;width:100%;height:100%;pointer-events:none}
.kalama .kalama-stage .kalama-bg{position:absolute;inset:0;z-index:0}
.kalama .kalama-stage .kalama-art{position:relative;z-index:1}
.kalama .k-tx,.kalama .k-ty{transition:transform .55s cubic-bezier(.25,.8,.35,1)}
.kalama .k-token-card{transition:transform .25s ease}
.kalama .kalama-caption{min-height:3.4em;background:var(--k-surface);color:var(--k-ink);border:1px solid var(--k-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.kalama .kalama-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.kalama button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--k-ink);background:var(--k-surface);border:2px solid var(--k-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.kalama .kalama-card,.kalama .kalama-return,.kalama .kalama-tray{scroll-margin-bottom:120px}
.kalama :focus-visible{outline:3px solid var(--k-focus);outline-offset:3px}
.kalama .kalama-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.kalama .kalama-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.kalama .kalama-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.kalama .kalama-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.kalama .kalama-card[aria-pressed="true"]{background:var(--k-accent);color:var(--k-on-accent)}
.kalama .kalama-cardunit[data-tray="harm"] .kalama-card{border-color:var(--k-harm)}
.kalama .kalama-cardunit[data-tray="ease"] .kalama-card{border-color:var(--k-ease)}
.kalama .kalama-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.kalama .kalama-cardstate{font-size:.875em;line-height:1.5}
.kalama .kalama-cardsrc{font-size:.875em;line-height:1.5;margin:0;background:var(--k-surface);color:var(--k-ink);border:1px solid var(--k-line);border-radius:8px;padding:.3em .6em;overflow-wrap:anywhere}
.kalama .kalama-cardsrc cite{display:block;font-style:normal;color:var(--k-muted);overflow-wrap:anywhere}
.kalama .kalama-return{width:100%}
.kalama .kalama-srcs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.kalama button[aria-disabled="true"]{border-style:dashed;background:var(--k-note);color:var(--k-ink)}
.kalama .kalama-trays{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.kalama .kalama-tray{flex-direction:column;gap:.15em;padding:.6em;min-width:0}
.kalama .kalama-tray.is-over{outline:4px solid var(--k-focus);outline-offset:3px;background:var(--k-note)}
.kalama .kalama-traylabel{font-size:1.25em;font-weight:700;line-height:1.4}
.kalama .kalama-traysub{font-size:.875em;line-height:1.5}
@media (max-width:560px){.kalama .kalama-panel{padding:.45em .55em .6em}.kalama .kalama-stage{margin:.25em 0 .4em}.kalama .kalama-cards{gap:.35rem;margin:.3em 0}.kalama .kalama-cardunit{gap:.15rem}.kalama .kalama-card{padding:.25em .5em}.kalama .kalama-cardlabel{font-size:1em;line-height:1.35}.kalama .kalama-cardstate{font-size:.78em;line-height:1.4}.kalama .kalama-return{padding:.25em .5em}.kalama .kalama-cardsrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.kalama .kalama-srcs{grid-template-columns:1fr;gap:.35rem}.kalama .kalama-trays{background:var(--k-surface);border:2px solid var(--k-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.kalama .kalama-tray{min-height:96px;padding:.3em .5em}.kalama .kalama-traylabel{font-size:1.05em;line-height:1.35}.kalama .kalama-traysub{font-size:.78em;line-height:1.4}}
.kalama .kalama-readout{background:var(--k-surface);color:var(--k-ink);border:1px solid var(--k-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.kalama .kalama-readout ul{margin:.3em 0;padding-left:1.2em}
.kalama .kalama-readout li{margin:.2em 0}
.kalama .kalama-note{font-size:.875em;color:var(--k-muted)}
.kalama .kalama-closing{border:2px solid var(--k-accent);border-radius:14px;background:var(--k-surface);color:var(--k-ink);padding:.3em 1em 1em;margin:1em 0}
.kalama .kalama-closing h2:focus{outline:none}
.kalama blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--k-accent);background:var(--k-note);color:var(--k-ink);border-radius:0 8px 8px 0}
.kalama blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--k-muted);overflow-wrap:anywhere}
@keyframes kalama-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.kalama *,.kalama *::before,.kalama *::after{animation:none!important;transition:none!important}}
.kalama[data-calm="1"] *,.kalama[data-calm="1"] *::before,.kalama[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .kalama,.kalama[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .kalama *,.kalama[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .kalama .kalama-tag,html.comfort .kalama .kalama-note,html.comfort .kalama .kalama-cardsrc,html.comfort .kalama .kalama-cardstate,html.comfort .kalama .kalama-traysub,html.comfort .kalama .kalama-cardsrc cite,html.comfort .kalama blockquote cite,.kalama[data-comfort="1"] .kalama-tag,.kalama[data-comfort="1"] .kalama-note,.kalama[data-comfort="1"] .kalama-cardsrc,.kalama[data-comfort="1"] .kalama-cardstate,.kalama[data-comfort="1"] .kalama-traysub,.kalama[data-comfort="1"] .kalama-cardsrc cite,.kalama[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .kalama button,.kalama[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
