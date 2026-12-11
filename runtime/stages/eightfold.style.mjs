// Scoped styles for the eightfold view, injected by the view itself (so the page needs no extra CSS file).
// Text colours use the runtime/ui/v2.css theme variables (--ink, --muted, --surface, --note, --accent,
// --on-accent, --focus) at full opacity so every text pair keeps >= 4.5:1 in light and dark themes.
// The decorative paper-cut stage above the panel is aria-hidden and pointer-transparent; the card
// buttons and ring button below it remain the only controls and the visible source of state.
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The card buttons form four compact rows directly above the ring, and the per-card
// source notes sit below the ring, so the span from the top row of cards to the ring stays one
// compact block. Cards and ring are sized compactly at narrow widths so that a card and the ring
// fit in the viewport together above the fixed source bar. scroll-margin-bottom on buttons
// (cards/ring and the action row) keeps programmatic scroll-into-view (tap, focus, drag setup)
// from sliding a centre under the fixed source bar.
export const EIGHTFOLD_CSS = `
.eightfold{--ef-ink:var(--ink,#2a2118);--ef-muted:var(--muted,#54463a);--ef-surface:var(--surface,#fffaf0);--ef-line:var(--line,#bba98c);--ef-accent:var(--accent,#7a4a1c);--ef-on-accent:var(--on-accent,#fff);--ef-focus:var(--focus,#0b57d0);--ef-note:var(--note,#efe3cc);
  color:var(--ef-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.eightfold *{box-sizing:border-box}
.eightfold [hidden]{display:none!important}
.eightfold h2,.eightfold h3,.eightfold h4{margin:.9em 0 .3em;line-height:1.35}
.eightfold h2{font-size:1.3em}
.eightfold h3{font-size:1.1em}
.eightfold h4{font-size:1em}
.eightfold p{margin:.4em 0}
.eightfold .eightfold-tag{display:inline-block;background:var(--ef-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.eightfold .eightfold-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.eightfold .eightfold-panel{border:2px solid var(--ef-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.eightfold .eightfold-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--ef-accent);margin-left:.4em;animation:eightfold-sway 3s ease-in-out infinite}
.eightfold .eightfold-caption{min-height:3.4em;background:var(--ef-surface);border:1px solid var(--ef-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.eightfold .eightfold-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.eightfold button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--ef-ink);background:var(--ef-surface);border:2px solid var(--ef-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.eightfold .eightfold-card,.eightfold .eightfold-ring{scroll-margin-bottom:4rem}
.eightfold :focus-visible{outline:3px solid var(--ef-focus);outline-offset:3px}
.eightfold .eightfold-cards{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.eightfold .eightfold-cardunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.eightfold .eightfold-card{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.eightfold .eightfold-card.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.eightfold .eightfold-card[aria-pressed="true"]{background:var(--ef-accent);color:var(--ef-on-accent)}
.eightfold .eightfold-cardlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.eightfold .eightfold-cardgloss,.eightfold .eightfold-cardstate{font-size:.875em;line-height:1.5}
.eightfold .eightfold-srcs{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.6em 0 .2em}
.eightfold .eightfold-cardreadings{margin:0;background:var(--ef-note);border-radius:8px;padding:.35em .6em .5em;overflow-wrap:anywhere;min-width:0}
.eightfold .eightfold-cardreadings[data-active="1"]{outline:3px solid var(--ef-focus);outline-offset:2px;background:var(--ef-surface)}
.eightfold .eightfold-cardreadings h4{margin:.15em 0 .25em}
.eightfold .eightfold-reading{margin:.35em 0;padding:.15em .5em;border-left:4px solid var(--ef-accent)}
.eightfold .eightfold-cardreadings cite{display:block;font-style:normal;font-size:.875em;color:var(--ef-muted);overflow-wrap:anywhere}
.eightfold button[data-idle="true"]{border-style:dashed}
.eightfold .eightfold-ringhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.eightfold .eightfold-ring{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.eightfold .eightfold-ring.is-over{outline:4px solid var(--ef-focus);outline-offset:3px;background:var(--ef-note)}
.eightfold .eightfold-ringlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.eightfold .eightfold-ringsub{font-size:.875em;line-height:1.5}
.eightfold .eightfold-readout{background:var(--ef-surface);border:1px solid var(--ef-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.eightfold .eightfold-readout ul{margin:.3em 0;padding-left:1.2em}
.eightfold .eightfold-readout li{margin:.2em 0}
.eightfold .eightfold-note{font-size:.875em;color:var(--ef-muted)}
.eightfold .eightfold-closing{border:2px solid var(--ef-accent);border-radius:14px;background:var(--ef-surface);padding:.3em 1em 1em;margin:1em 0}
.eightfold .eightfold-closing h2:focus{outline:none}
.eightfold blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--ef-accent);background:var(--ef-note);border-radius:0 8px 8px 0}
.eightfold blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--ef-muted);overflow-wrap:anywhere}
@keyframes eightfold-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.eightfold *,.eightfold *::before,.eightfold *::after{animation:none!important;transition:none!important}}
.eightfold[data-calm="1"] *,.eightfold[data-calm="1"] *::before,.eightfold[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .eightfold{font-size:max(28px,1rem)}
html.comfort .eightfold *{animation:none!important;transition:none!important}
html.comfort .eightfold .eightfold-tag,html.comfort .eightfold .eightfold-note,html.comfort .eightfold .eightfold-cardreadings,html.comfort .eightfold .eightfold-cardstate,html.comfort .eightfold .eightfold-cardgloss,html.comfort .eightfold .eightfold-cardlabel,html.comfort .eightfold .eightfold-ringlabel,html.comfort .eightfold .eightfold-ringsub,html.comfort .eightfold blockquote cite{font-size:max(28px,1em)}
html.comfort .eightfold button{min-height:56px;min-width:56px}
@media (max-width:560px){.eightfold .eightfold-panel{padding:.45em .55em .6em}.eightfold .eightfold-cards{gap:.3rem;margin:.25em 0}.eightfold .eightfold-card{padding:.18em .45em;gap:.06em}.eightfold .eightfold-cardlabel{font-size:.85em;line-height:1.3}.eightfold .eightfold-cardgloss,.eightfold .eightfold-cardstate{font-size:.72em;line-height:1.35}.eightfold .eightfold-cardreadings{font-size:.8em;line-height:1.45;padding:.22em .45em}.eightfold .eightfold-srcs{grid-template-columns:1fr;gap:.35rem}.eightfold .eightfold-ringhost{background:var(--ef-surface);border:2px solid var(--ef-line);border-radius:12px;padding:.25rem;margin:.25em 0 0}.eightfold .eightfold-ring{min-height:64px;padding:.25em .5em;gap:.1em}.eightfold .eightfold-ringlabel{font-size:1em;line-height:1.3}.eightfold .eightfold-ringsub{font-size:.78em;line-height:1.4}}
.eightfold .eightfold-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--ef-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.eightfold .eightfold-stage svg{display:block;width:100%;height:100%;pointer-events:none}
.eightfold .eightfold-stage .eightfold-bg{position:absolute;inset:0;z-index:0}
.eightfold .eightfold-stage .eightfold-art{position:relative;z-index:1}
.eightfold .ef-clouds{animation:eightfold-drift 16s linear infinite}
.eightfold .ef-tile-face{transition:fill .35s ease}
html.comfort .eightfold .eightfold-cardreadings cite{font-size:max(28px,1em)}
@keyframes eightfold-drift{from{transform:translateX(0)}to{transform:translateX(-24px)}}
`;
