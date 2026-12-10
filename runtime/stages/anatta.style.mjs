// Scoped styles for the anatta view, injected by the view itself (so the page needs no extra CSS file).
// Comfort mode (html.comfort): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The tile buttons form compact rows directly above the window, and the per-tile
// window text sits below the window button, so the span from the top row of tiles to the window
// stays one compact block. scroll-margin-bottom on buttons (tiles/window and the action row)
// keeps programmatic scroll-into-view (tap, focus, drag setup) from sliding a centre under the
// fixed source bar at the viewport bottom.
export const ANATTA_CSS = `
.anatta{--an-ink:var(--ink,#2a2118);--an-surface:var(--surface,#fffaf0);--an-line:var(--line,#bba98c);--an-accent:var(--accent,#7a4a1c);--an-on-accent:var(--on-accent,#fff);--an-focus:var(--focus,#0b57d0);--an-note:var(--note,#efe3cc);
  color:var(--an-ink);font-size:1rem;line-height:1.7;max-width:36rem;margin:.6em auto;overflow-wrap:anywhere}
.anatta *{box-sizing:border-box}
.anatta [hidden]{display:none!important}
.anatta h2,.anatta h3,.anatta h4{margin:.9em 0 .3em;line-height:1.35}
.anatta h2{font-size:1.3em}
.anatta h3{font-size:1.1em}
.anatta p{margin:.4em 0}
.anatta .anatta-tag{display:inline-block;background:var(--an-note);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.anatta .anatta-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.anatta .anatta-panel{border:2px solid var(--an-line);border-radius:14px;padding:.6em .8em .8em;touch-action:manipulation}
.anatta .anatta-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--an-accent);margin-left:.4em;animation:anatta-sway 3s ease-in-out infinite}
.anatta .anatta-caption{min-height:3.4em;background:var(--an-surface);border:1px solid var(--an-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.anatta .anatta-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.anatta button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--an-ink);background:var(--an-surface);border:2px solid var(--an-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.anatta .anatta-tile,.anatta .anatta-windowbtn{scroll-margin-bottom:4rem}
.anatta :focus-visible{outline:3px solid var(--an-focus);outline-offset:3px}
.anatta .anatta-tiles{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.anatta .anatta-tileunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.anatta .anatta-tile{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease}
.anatta .anatta-tile.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.anatta .anatta-tile[aria-pressed="true"]{background:var(--an-accent);color:var(--an-on-accent)}
.anatta .anatta-tilelabel{font-size:1.25em;font-weight:700;line-height:1.4}
.anatta .anatta-tilestate{font-size:.875em;line-height:1.5}
.anatta button[data-idle="true"]{border-style:dashed}
.anatta .anatta-windowhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.anatta .anatta-windowbtn{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px}
.anatta .anatta-windowbtn.is-over{outline:4px solid var(--an-focus);outline-offset:3px;background:var(--an-note)}
.anatta .anatta-windowlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.anatta .anatta-windowsub{font-size:.875em;line-height:1.5}
.anatta .anatta-windowempty{font-size:.875em;line-height:1.5;margin:.2em 0;background:var(--an-surface);border:1px solid var(--an-line);border-radius:8px;padding:.35em .6em}
.anatta .anatta-windowblock{border-top:1px solid var(--an-line);padding-top:.15em}
.anatta .anatta-windowblock:first-of-type{border-top:none;padding-top:0}
.anatta .anatta-readout{background:var(--an-surface);border:1px solid var(--an-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.anatta .anatta-readout ul{margin:.3em 0;padding-left:1.2em}
.anatta .anatta-readout li{margin:.2em 0}
.anatta .anatta-note{font-size:.875em;color:inherit;opacity:.85}
.anatta .anatta-closing{border:2px solid var(--an-accent);border-radius:14px;background:var(--an-surface);padding:.3em 1em 1em;margin:1em 0}
.anatta .anatta-closing h2:focus{outline:none}
.anatta blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--an-accent);background:var(--an-note);border-radius:0 8px 8px 0}
.anatta blockquote cite{display:block;font-style:normal;font-size:.875em;opacity:.85;overflow-wrap:anywhere}
@keyframes anatta-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.anatta *,.anatta *::before,.anatta *::after{animation:none!important;transition:none!important}}
.anatta[data-calm="1"] *,.anatta[data-calm="1"] *::before,.anatta[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .anatta{font-size:max(28px,1rem)}
html.comfort .anatta *{animation:none!important;transition:none!important}
html.comfort .anatta .anatta-tag,html.comfort .anatta .anatta-note,html.comfort .anatta .anatta-windowempty,html.comfort .anatta .anatta-tilestate,html.comfort .anatta .anatta-windowsub,html.comfort .anatta blockquote cite{font-size:max(28px,1em)}
html.comfort .anatta button{min-height:56px;min-width:56px}
@media (max-width:560px){.anatta .anatta-panel{padding:.45em .55em .6em}.anatta .anatta-tiles{gap:.35rem;margin:.3em 0}.anatta .anatta-tile{padding:.25em .5em}.anatta .anatta-tilelabel{font-size:1em;line-height:1.35}.anatta .anatta-tilestate{font-size:.78em;line-height:1.4}.anatta .anatta-windowhost{background:var(--an-surface);border:2px solid var(--an-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.anatta .anatta-windowbtn{min-height:96px;padding:.3em .5em}.anatta .anatta-windowlabel{font-size:1.05em;line-height:1.35}.anatta .anatta-windowsub{font-size:.78em;line-height:1.4}}
`;
