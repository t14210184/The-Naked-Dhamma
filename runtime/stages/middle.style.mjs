// Scoped styles for the middle view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The marker button sits directly above the place buttons, and the per-place source
// notes sit below them, so the span from the marker to any place stays one compact block.
// scroll-margin-bottom on buttons keeps programmatic scroll-into-view from sliding a centre
// under the fixed source bar at the viewport bottom.
// Wrapping fallback: engines without overflow-wrap:anywhere drop that value, so every
// breakable text rule declares overflow-wrap:break-word BEFORE the anywhere declaration
// and word-break:break-all between them. Supporting engines still end at anywhere
// (unchanged cascade); others keep break-word plus break-all, which WebKit has always
// honoured between any two characters, so the long citation identifiers (claim/evidence
// ids and witness titles such as Kaccānagottasutta) break instead of overflowing.
// The .middle * rule carries the same declarations on every descendant, so no closing
// text depends on WebKit inheriting overflow-wrap/word-break/text-size-adjust from an
// ancestor, and max-width:100%/min-width:0 caps every box at its container on every
// descendant. Grid tracks are minmax(0,1fr) so a track can shrink below min-content.
export const MIDDLE_CSS = `
.middle{--m-ink:var(--ink,#2a2118);--m-surface:var(--surface,#fffaf0);--m-line:var(--line,#bba98c);--m-accent:var(--accent,#7a4a1c);--m-on-accent:var(--on-accent,#fff);--m-focus:var(--focus,#0b57d0);--m-note:var(--note,#efe3cc);
  color:var(--m-ink);font-size:1rem;line-height:1.7;max-width:min(36rem,100%);margin:.6em auto;min-width:0;overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere;-webkit-text-size-adjust:100%;text-size-adjust:100%}
.middle *{box-sizing:border-box;max-width:100%;min-width:0;overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere;-webkit-text-size-adjust:100%;text-size-adjust:100%}
.middle [hidden]{display:none!important}
.middle h2,.middle h3{margin:.9em 0 .3em;line-height:1.35}
.middle h2{font-size:1.3em}
.middle h3{font-size:1.1em}
.middle p{margin:.4em 0}
.middle .middle-tag{display:inline-block;background:var(--m-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.middle .middle-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.middle .middle-panel{border:2px solid var(--m-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.middle .middle-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--m-accent);margin-left:.4em;animation:middle-sway 3s ease-in-out infinite}
.middle .middle-lamp{display:flex;align-items:center;gap:.5em;background:var(--m-surface);border:1px solid var(--m-line);border-radius:10px;padding:.4em .8em;margin:.5em 0}
.middle .middle-lampdot{display:inline-block;flex:0 0 auto;width:1.1em;height:1.1em;border-radius:50%;background:var(--m-line);transition:background-color .6s ease}
.middle .middle-lamptext{min-width:0}
.middle[data-lamp="arises"] .middle-lampdot{background:var(--m-accent)}
.middle .middle-caption{min-height:3.4em;background:var(--m-surface);border:1px solid var(--m-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.middle .middle-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.middle button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--m-ink);background:var(--m-surface);border:2px solid var(--m-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.middle .middle-marker,.middle .middle-stationbtn{scroll-margin-bottom:4rem}
.middle :focus-visible{outline:3px solid var(--m-focus);outline-offset:3px}
.middle .middle-markerhost{display:grid;grid-template-columns:minmax(0,1fr);margin:.4em 0}
.middle .middle-marker{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease;min-height:64px}
.middle .middle-marker.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.middle .middle-markerlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.middle .middle-markerstate{font-size:.875em;line-height:1.5}
.middle .middle-stations{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.6rem;margin:.4em 0}
.middle .middle-stationunit{display:flex;flex-direction:column;min-width:0}
.middle .middle-stationbtn{flex-direction:column;gap:.15em;width:100%}
.middle .middle-stationbtn[aria-pressed="true"]{background:var(--m-accent);color:var(--m-on-accent)}
.middle .middle-stationbtn.is-over{outline:4px solid var(--m-focus);outline-offset:3px;background:var(--m-note)}
.middle .middle-stationlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.middle .middle-stationstate{font-size:.875em;line-height:1.5}
.middle .middle-stationsrc{font-size:.875em;line-height:1.5;margin:0;background:var(--m-note);border-radius:8px;padding:.3em .6em;min-width:0;overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere}
.middle .middle-stationsrc cite{display:block;font-style:normal;opacity:.85;min-width:0;overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere}
.middle button[data-idle="true"]{border-style:dashed}
.middle .middle-srcs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.6rem;margin:.6em 0 .2em}
.middle .middle-readout{background:var(--m-surface);border:1px solid var(--m-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.middle .middle-readout ul{margin:.3em 0;padding-left:1.2em}
.middle .middle-readout li{margin:.2em 0}
.middle .middle-note{font-size:.875em;color:inherit;opacity:.85}
.middle .middle-closing{border:2px solid var(--m-accent);border-radius:14px;background:var(--m-surface);padding:.3em 1em 1em;margin:1em 0;min-width:0;overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere}
.middle .middle-closing h2:focus{outline:none}
.middle blockquote{margin:.6em 0;margin-inline:0;padding:.2em .9em;border-left:4px solid var(--m-accent);background:var(--m-note);border-radius:0 8px 8px 0;min-width:0;overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere}
.middle blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;min-width:0;overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere}
@keyframes middle-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.middle *,.middle *::before,.middle *::after{animation:none!important;transition:none!important}}
.middle[data-calm="1"] *,.middle[data-calm="1"] *::before,.middle[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .middle{font-size:max(28px,1rem)}
html.comfort .middle *{animation:none!important;transition:none!important}
html.comfort .middle .middle-tag,html.comfort .middle .middle-note,html.comfort .middle .middle-stationsrc,html.comfort .middle .middle-stationstate,html.comfort .middle .middle-markerstate,html.comfort .middle blockquote cite{font-size:max(28px,1em)}
html.comfort .middle button{min-height:56px;min-width:56px}
@media (max-width:560px){.middle .middle-panel{padding:.45em .55em .6em}.middle .middle-stations{gap:.35rem;margin:.3em 0}.middle .middle-marker{min-height:56px;padding:.25em .5em}.middle .middle-stationbtn{padding:.25em .5em}.middle .middle-stationlabel{font-size:1em;line-height:1.35}.middle .middle-stationstate{font-size:.78em;line-height:1.4}.middle .middle-stationsrc{font-size:.8em;line-height:1.45;padding:.22em .45em}.middle .middle-srcs{grid-template-columns:minmax(0,1fr);gap:.35rem}}
`;
