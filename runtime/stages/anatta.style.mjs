// Scoped styles for the anatta view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
// Narrow widths (<=560px): everything stays in normal page flow (no inner scroll region, no sticky
// overlay). The tile buttons form compact rows directly above the window, and the per-tile
// window text sits below the window button, so the span from the top row of tiles to the window
// stays one compact block. The decorative stage is height-capped (34vw) and the invite/panel
// margins are trimmed, so at phone widths the tile rows start high enough that even the second
// tile row's centre sits above the fixed source bar at the initial scroll position: a centre
// that starts under that bar receives no scroll-into-view at all (already "visible" in the
// viewport) and a real mouse-down there hits the bar, not the tile. scroll-margin-bottom on
// buttons (tiles/window and the action row) additionally keeps programmatic scroll-into-view
// (tap, focus, drag setup) from sliding a centre under the fixed source bar at the viewport
// bottom on engines that honour scroll-margin.
export const ANATTA_CSS = `
.anatta{--an-ink:var(--ink,#2a2118);--an-muted:var(--muted,#54463a);--an-surface:var(--surface,#fffaf0);--an-line:var(--line,#bba98c);--an-accent:var(--accent,#7a4a1c);--an-on-accent:var(--on-accent,#fff);--an-focus:var(--focus,#0b57d0);--an-note:var(--note,#efe3cc);
  color:var(--an-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.anatta *{box-sizing:border-box}
.anatta [hidden]{display:none!important}
.anatta h2,.anatta h3,.anatta h4{margin:.9em 0 .3em;line-height:1.35}
.anatta h2{font-size:1.3em}
.anatta h3{font-size:1.1em}
.anatta p{margin:.4em 0}
.anatta .anatta-tag{display:inline-block;background:var(--an-note);color:var(--an-ink);border:1px solid var(--an-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.anatta .anatta-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.anatta .anatta-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--an-line);border-radius:14px;overflow:hidden;aspect-ratio:320/210;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16);margin:.4em 0}
.anatta .anatta-stage svg{display:block;width:100%;height:100%}
.anatta .anatta-stage .anatta-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.anatta .anatta-stage .anatta-art{position:relative;z-index:1;pointer-events:none}
.anatta .anatta-panel{border:2px solid var(--an-line);border-radius:14px 17px 13px 16px/16px 13px 17px 14px;padding:.6em .8em .8em;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.anatta .anatta-sway{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--an-accent);margin-left:.4em;animation:anatta-sway 3s ease-in-out infinite}
.anatta .anatta-caption{min-height:3.4em;background:var(--an-surface);color:var(--an-ink);border:1px solid var(--an-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.anatta .anatta-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.anatta button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--an-ink);background:var(--an-surface);border:2px solid var(--an-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;scroll-margin-bottom:96px}
.anatta .anatta-tile,.anatta .anatta-windowbtn{scroll-margin-bottom:4rem}
.anatta :focus-visible{outline:3px solid var(--an-focus);outline-offset:3px}
.anatta .anatta-tiles{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4em 0}
.anatta .anatta-tileunit{display:flex;flex-direction:column;gap:.3rem;min-width:0}
.anatta .anatta-tile{flex-direction:column;gap:.15em;width:100%;touch-action:none;transition:transform .35s ease;border-radius:12px 16px 11px 15px/14px 12px 16px 11px;box-shadow:inset 0 -3px 0 var(--an-line),0 2px 3px rgba(58,42,28,.18)}
.anatta .anatta-tile.is-dragging{position:relative;transition:none;box-shadow:0 10px 14px rgba(43,36,24,.35);z-index:6}
.anatta .anatta-tile[aria-pressed="true"]{background:var(--an-accent);color:var(--an-on-accent)}
.anatta .anatta-tilelabel{font-size:1.25em;font-weight:700;line-height:1.4}
.anatta .anatta-tilestate{font-size:.875em;line-height:1.5}
.anatta button[data-idle="true"]{border-style:dashed}
.anatta .anatta-windowhost{display:grid;grid-template-columns:1fr;margin:.6em 0 .2em}
.anatta .anatta-windowbtn{flex-direction:column;gap:.15em;padding:.6em;min-width:0;min-height:96px;border:3px solid var(--an-accent);border-radius:10px 14px 11px 15px/13px 11px 15px 12px;box-shadow:inset 0 0 0 4px var(--an-surface),inset 0 0 0 6px var(--an-line)}
.anatta .anatta-windowbtn.is-over{outline:4px solid var(--an-focus);outline-offset:3px;background:var(--an-note)}
.anatta .anatta-windowlabel{font-size:1.25em;font-weight:700;line-height:1.4}
.anatta .anatta-windowsub{font-size:.875em;line-height:1.5}
.anatta .anatta-windowempty{font-size:.875em;line-height:1.5;margin:.2em 0;background:var(--an-surface);color:var(--an-ink);border:1px solid var(--an-line);border-radius:8px;padding:.35em .6em}
.anatta .anatta-windowblock{border-top:1px solid var(--an-line);padding-top:.15em}
.anatta .anatta-windowblock:first-of-type{border-top:none;padding-top:0}
.anatta .anatta-readout{background:var(--an-surface);color:var(--an-ink);border:1px solid var(--an-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.anatta .anatta-readout ul{margin:.3em 0;padding-left:1.2em}
.anatta .anatta-readout li{margin:.2em 0}
.anatta .anatta-note{font-size:.875em;color:var(--an-muted)}
.anatta .anatta-closing{border:2px solid var(--an-accent);border-radius:14px;background:var(--an-surface);color:var(--an-ink);padding:.3em 1em 1em;margin:1em 0}
.anatta .anatta-closing h2:focus{outline:none}
.anatta blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--an-accent);background:var(--an-note);color:var(--an-ink);border-radius:0 8px 8px 0}
.anatta blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--an-muted);overflow-wrap:anywhere}
/* scene art: the front miniature slab slides into the window; the paper shutter closes behind it */
.anatta .a-mini{transition:transform .75s ease}
.anatta .a-shutter{opacity:1;transition:opacity .6s ease}
.anatta[data-front=""] .a-shutter{opacity:.22}
.anatta .a-curtain{animation:anatta-curtain 7s ease-in-out infinite alternate}
@keyframes anatta-sway{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@keyframes anatta-curtain{from{transform:translateX(0)}to{transform:translateX(-5px)}}
@media (prefers-reduced-motion:reduce){.anatta *,.anatta *::before,.anatta *::after{animation:none!important;transition:none!important}}
.anatta[data-calm="1"] *,.anatta[data-calm="1"] *::before,.anatta[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .anatta,.anatta[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .anatta *,.anatta[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .anatta .anatta-tag,html.comfort .anatta .anatta-note,html.comfort .anatta .anatta-windowempty,html.comfort .anatta .anatta-tilestate,html.comfort .anatta .anatta-windowsub,html.comfort .anatta blockquote cite,.anatta[data-comfort="1"] .anatta-tag,.anatta[data-comfort="1"] .anatta-note,.anatta[data-comfort="1"] .anatta-windowempty,.anatta[data-comfort="1"] .anatta-tilestate,.anatta[data-comfort="1"] .anatta-windowsub,.anatta[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .anatta button,.anatta[data-comfort="1"] button{min-height:56px;min-width:56px}
@media (max-width:560px){.anatta .anatta-stage{max-height:34vw;margin:.2em 0}.anatta .anatta-invite{font-size:1em;margin:.15em 0}.anatta .anatta-paneltitle{margin:.2em 0}.anatta .anatta-panel{padding:.45em .55em .6em}.anatta .anatta-tiles{gap:.35rem;margin:.15em 0}.anatta .anatta-tile{padding:.25em .5em}.anatta .anatta-tilelabel{font-size:1em;line-height:1.35}.anatta .anatta-tilestate{font-size:.78em;line-height:1.4}.anatta .anatta-windowhost{background:var(--an-surface);border:2px solid var(--an-line);border-radius:12px;padding:.35rem;margin:.35em 0 0}.anatta .anatta-windowbtn{min-height:96px;padding:.3em .5em}.anatta .anatta-windowlabel{font-size:1.05em;line-height:1.35}.anatta .anatta-windowsub{font-size:.78em;line-height:1.4}}
`;
