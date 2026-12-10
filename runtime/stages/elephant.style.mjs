// Stylesheet for the elephant stage (injected as one <style> inside the stage host, removed on dispose).
// Text colours come from the runtime/ui/v2.css theme variables (--ink/--muted/--surface/--line/
// --accent/--on-accent/--focus/--note), captured on <html> as --ele-* so the local --ink/--paper
// aliases below never reference themselves. Every text pair keeps >=4.5:1 in light AND dark
// themes (the same mapping the accepted metta/salt styles use). The SVG art itself carries no
// text, so its earth/paper fills stay fixed in both themes, like the accepted scenes.
export const CSS = `
html{--ele-ink:var(--ink,#2a2118);--ele-muted:var(--muted,#54463a);--ele-surface:var(--surface,#fffaf0);--ele-line:var(--line,#bba98c);--ele-accent:var(--accent,#7a4a1c);--ele-on-accent:var(--on-accent,#fff);--ele-focus:var(--focus,#0b57d0);--ele-note:var(--note,#efe3cc);--ele-bg:var(--bg,#faf6ee)}
.ele{--s-ink:var(--ele-ink);--s-muted:var(--ele-muted);--s-surface:var(--ele-surface);--s-line:var(--ele-line);--s-accent:var(--ele-accent);--s-on-accent:var(--ele-on-accent);--s-focus:var(--ele-focus);--s-note:var(--ele-note);--ink:var(--s-ink);--paper:var(--s-surface);--paper2:var(--s-note);--wood:var(--s-accent);--terra:var(--s-accent);--indigo:var(--s-accent);--moss:var(--s-muted);--ochre:var(--s-accent);
  box-sizing:border-box;max-width:560px;margin:0 auto;padding:6px 8px 18px;color:var(--ink);font:17px/1.55 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;text-align:left}
.ele *,.ele *::before,.ele *::after{box-sizing:border-box}
.ele[hidden],.ele [hidden]{display:none!important}
.ele-labels{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px;padding:0;list-style:none}
.ele-labels li{font-size:13px;line-height:1.3;padding:2px 9px;border:1.5px solid var(--wood);border-radius:999px;background:var(--paper2);color:var(--ink)}
.ele-stage{position:relative;width:100%;max-width:480px;margin:0 auto;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:grab;border-radius:12px;overflow:hidden;box-shadow:0 3px 14px rgba(43,33,24,.28)}
.ele-svg{display:block;width:100%;height:auto}
/* parts: only the part under the window exists behind the paper; lifting shows all of them */
.ele[data-screen=down] .p{display:none}
.ele[data-screen=down] .p.on{display:inline}
.ele-hole,.ele-ring,.ele-glowpos,.ele-pointer{transition:transform .42s cubic-bezier(.3,.7,.2,1),opacity .3s}
.ele-svg[data-dragging] .ele-hole,.ele-svg[data-dragging] .ele-ring,.ele-svg[data-dragging] .ele-glowpos,.ele-svg[data-dragging] .ele-pointer{transition:none}
.ele-stage:active{cursor:grabbing}
.ele-paper-wrap{transform-box:view-box;transform-origin:150px 22px;transition:transform .8s cubic-bezier(.55,0,.25,1)}
.ele[data-screen=up] .ele-paper-wrap{transform:scaleY(.02)}
.ele[data-screen=up] .ele-ring,.ele[data-screen=up] .ele-glowpos{opacity:0}
.ele[data-screen=down] .ele-pointer,.ele[data-screen=down] .ele-lifted-marks{opacity:0}
.ele[data-screen=up] .ele-pointer{opacity:1}
.ele[data-flying] .p.on{opacity:0}
.ele-lifted-marks circle{fill:var(--s-accent);stroke:var(--s-surface);stroke-width:1.6}
.ele-fig{display:block;overflow:visible}
.ele-svg .ele-cord{transform-box:view-box;transform-origin:272px 22px}
.ele-svg .fig-arm{transform-box:view-box;transition:transform .4s cubic-bezier(.3,.7,.2,1)}
.ele-svg .arm-l{transform-origin:13px 27px}.ele-svg .arm-r{transform-origin:27px 27px}
.ele-svg .fig-head{transform-box:view-box;transform-origin:20px 22px}
/* idle life (disabled by comfort mode and prefers-reduced-motion) */
.ele-svg .lid{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0)}
.ele-svg .flap{transform-box:view-box;transform-origin:112px 100px}
.ele-svg .sway{transform-box:view-box;transform-origin:78px 128px}
.ele-svg .swish{transform-box:view-box;transform-origin:268px 92px}
.ele-svg .breath{transform-box:view-box;transform-origin:190px 168px}
.ele-svg .fig-breath{transform-box:view-box;transform-origin:20px 80px}
@keyframes ele-ear{0%,100%{transform:scaleX(1)}45%{transform:scaleX(.8)}60%{transform:scaleX(.84)}}
@keyframes ele-sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.6deg)}}
@keyframes ele-swish{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(6deg)}}
@keyframes ele-breath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.014)}}
@keyframes ele-blink{0%,90%,100%{transform:scaleY(0)}93%,96%{transform:scaleY(1)}}
@keyframes ele-fig-breath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.018)}}
@keyframes ele-flicker{0%,100%{opacity:.5}30%{opacity:.62}55%{opacity:.46}80%{opacity:.58}}
@keyframes ele-cord{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes ele-arrive{from{opacity:0}to{opacity:1}}
@keyframes ele-nod{0%,100%{transform:rotate(0)}35%{transform:rotate(7deg) translateY(.6px)}70%{transform:rotate(-3deg)}}
@keyframes ele-turn{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes ele-card{0%,100%{transform:rotate(var(--r,-3deg))}50%{transform:rotate(calc(var(--r,-3deg) * -.6))}}
.ele:not([data-still]) .ele-svg .flap{animation:ele-ear 3.8s ease-in-out infinite}
.ele:not([data-still]) .ele-svg .sway{animation:ele-sway 5.2s ease-in-out infinite}
.ele:not([data-still]) .ele-svg .swish{animation:ele-swish 2.9s ease-in-out infinite}
.ele:not([data-still]) .ele-svg .breath{animation:ele-breath 4.4s ease-in-out infinite}
.ele:not([data-still]) .ele-svg .lid{animation:ele-blink 5.6s linear infinite}
.ele:not([data-still]) .ele-svg .fig-breath{animation:ele-fig-breath 3.6s ease-in-out infinite}
.ele:not([data-still]) .ele-svg .lamp-glow{animation:ele-flicker 2.6s ease-in-out infinite}
.ele:not([data-still])[data-screen=down] .p.on{animation:ele-arrive .28s ease-out}
.ele:not([data-still]) .ele-svg .ele-cord{animation:ele-cord 3.3s ease-in-out infinite}
.ele:not([data-still]) .ele-svg .fig-head.react{animation:ele-nod .6s ease-out}
.ele:not([data-still]) .ele-turnaway{animation:ele-turn 3.4s ease-in-out infinite}
.ele:not([data-still]) .ele-card{animation:ele-card 3s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ele *,.ele *::before,.ele *::after{animation:none!important;transition:none!important}}
html.comfort .ele *,html.comfort .ele *::before,html.comfort .ele *::after{animation:none!important;transition:none!important}
/* speech card */
.ele-say{position:relative;margin:12px 0 8px;padding:10px 14px 12px;border:2px solid var(--wood);border-radius:12px;background:var(--paper);box-shadow:0 2px 0 rgba(119,69,42,.35)}
.ele-say::before{content:"";position:absolute;left:46%;top:-9px;width:14px;height:14px;background:var(--paper);border-left:2px solid var(--wood);border-top:2px solid var(--wood);transform:rotate(45deg)}
.ele-say .who{margin:0 0 4px;font-size:.88em;color:var(--s-muted)}
.ele-say .say-title{margin:0;font-weight:700}
.ele-say ul{margin:4px 0 0;padding:0;list-style:none}
.ele-say li{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;padding:3px 0}
.ele-say .tag{font-size:.78em;padding:1px 9px;border-radius:999px;background:var(--s-accent);color:var(--s-on-accent);white-space:nowrap}
.ele-say .ele-loc{font-size:.85em;color:var(--s-muted);overflow-wrap:anywhere}
.ele-say q{quotes:none;font-weight:700;font-size:1.12em}
.ele-say .say-note{margin:6px 0 0;font-size:.82em;color:var(--s-muted)}
.ele-say .witness-line{margin:6px 0 2px;font-weight:700;font-size:.9em;color:var(--indigo)}
/* buttons */
.ele button{font:inherit;color:var(--ink);min-width:48px;min-height:48px;padding:6px 10px;border:2px solid var(--wood);border-radius:12px;background:var(--paper);box-shadow:0 3px 0 rgba(119,69,42,.55);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1.25}
.ele button:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(119,69,42,.55)}
.ele button:focus-visible{outline:4px solid var(--s-focus);outline-offset:2px}
.ele button[aria-pressed=true]{background:var(--s-accent);color:var(--s-on-accent);border-color:var(--s-accent)}
.ele button[aria-disabled=true]{border-style:dashed;background:var(--paper);color:var(--ink);cursor:not-allowed}
.ele .seen{position:relative}
.ele .seen::after{content:"";position:absolute;top:5px;right:5px;width:.45em;height:.45em;border-radius:50%;background:var(--indigo)}
.ele button[aria-pressed=true].seen::after{background:var(--s-on-accent)}
.ele-parts{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px;margin:10px 0}
.ele-parts button{white-space:nowrap;padding-left:6px;padding-right:6px}
.ele-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.ele-actions button{flex:1 1 auto}
.ele-hint{margin:2px 0 0;font-size:.85em;background:var(--paper);color:var(--ink);border:1.5px solid var(--wood);border-radius:10px;padding:6px 10px}
.ele-hint:empty{display:none}
.ele-q{margin:12px 0;padding:10px 12px 12px;border:2px dashed var(--wood);border-radius:12px;background:var(--s-note)}
.ele-q h3{margin:0 0 4px;font-size:1.02em}
.ele-q .q-label{display:inline-block;margin:0 0 6px;font-size:.8em;padding:1px 9px;border:1.5px solid var(--wood);border-radius:999px;background:var(--paper2)}
.ele-q p{margin:6px 0}
.ele-witness{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.ele-witness button{flex:1 1 auto}
.ele-people{display:flex;flex-wrap:wrap;gap:8px 6px;justify-content:center;margin:6px 0}
.ele-pers{flex:1 1 40%;max-width:48%;margin:0;text-align:center}
.ele-pers .ele-fig{width:44px;height:auto;margin:0 auto}
.ele-pers.flip .ele-fig{transform:scaleX(-1)}
.ele-card{--r:-3deg;display:inline-block;max-width:100%;margin:0 0 6px;padding:2px 10px;border:2px solid var(--terra);border-radius:8px;background:var(--paper);font-weight:700;transform:rotate(var(--r));overflow-wrap:anywhere}
.ele-card-star{color:var(--s-accent);font-weight:700;margin-left:2px}
.ele-pers.flip .ele-card{--r:3deg}
.ele-pers figcaption{font-size:.85em;color:var(--s-muted)}
.ele-closing{margin:14px 0 4px;padding:12px 14px;border:2px solid var(--indigo);border-radius:12px;background:var(--paper)}
.ele-closing h3{margin:12px 0 4px;font-size:1.05em;color:var(--indigo)}
.ele-closing h3:first-child{margin-top:0}
.ele-closing p{margin:4px 0}
.ele-closing blockquote{margin:6px 0;padding:2px 0 2px 10px;border-left:4px solid var(--ochre)}
.ele-closing .src{display:block;font-size:.82em;color:var(--s-muted)}
.ele-closing .who{margin:0 0 4px;font-size:.88em;font-weight:700;color:var(--s-muted)}
.ele-closing .wit{margin:6px 0}
.ele-closing .wit strong{font-size:.88em;padding:1px 9px;border-radius:999px;background:var(--s-accent);color:var(--s-on-accent);margin-right:6px}
.ele-closing .note{font-size:.88em;color:var(--s-muted)}
/* comfort from ctx ({on:true} or boolean) without the html.comfort class: same sizes and no motion */
.ele[data-comfort],.ele[data-comfort] *{font-size:28px!important;line-height:1.5}
.ele[data-comfort] *,.ele[data-comfort] *::before,.ele[data-comfort] *::after{animation:none!important;transition:none!important}
.ele[data-comfort] button{min-width:56px;min-height:56px;padding:8px 14px}
.ele[data-comfort] .ele-parts{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
.ele[data-comfort] .ele-pers{flex:1 1 100%;max-width:100%}
.ele[data-comfort] .ele-pers .ele-fig{width:56px}
.ele[data-comfort] .ele-labels li{padding:4px 12px}
/* comfort: text >= 28px, controls >= 56px, no motion, no hover-only things */
html.comfort .ele,html.comfort .ele *{font-size:28px!important;line-height:1.5}
html.comfort .ele button{min-width:56px;min-height:56px;padding:8px 14px}
html.comfort .ele-parts{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
html.comfort .ele-pers{flex:1 1 100%;max-width:100%}
html.comfort .ele-pers .ele-fig{width:56px}
html.comfort .ele-labels li{padding:4px 12px}
/* wide screens: figure and answer side by side, so the answer box starts near the top
   of the first viewport even in comfort mode (28px rows carrying a full
   segment+witness locator would otherwise push the stacked box below the fold).
   The locator stays in its row right after the witness tag; only the width grows.
   Below this width the stacked layout is unchanged. */
@media (min-width:960px){
  .ele{max-width:1280px}
  .ele-main{display:flex;gap:18px;align-items:flex-start}
  .ele-main .ele-stage{flex:0 1 380px;min-width:0;margin:0}
  .ele-main .ele-say{flex:1 1 680px;min-width:0;margin-top:0}
  .ele-main .ele-say::before{display:none}
  /* comfort at wide widths: keep 28px/1.5 text and 56px controls, tighten only the
     say box's own spacing so the whole answer box fits the first 1440x900 viewport
     (a narrower stage gives the box ~260px more width, so its rows wrap less). */
  .ele[data-comfort] .ele-labels,html.comfort .ele .ele-labels{margin-bottom:4px}
  .ele[data-comfort] .ele-say,html.comfort .ele .ele-say{padding:6px 14px 8px}
  .ele[data-comfort] .ele-say .who,html.comfort .ele .ele-say .who{margin-bottom:2px}
  .ele[data-comfort] .ele-say ul,html.comfort .ele .ele-say ul{margin-top:0}
  .ele[data-comfort] .ele-say li,html.comfort .ele .ele-say li{padding:1px 0}
  .ele[data-comfort] .ele-say .witness-line,html.comfort .ele .ele-say .witness-line{margin:2px 0 0}
  .ele[data-comfort] .ele-say .say-note,html.comfort .ele .ele-say .say-note{margin-top:2px}
}
`;
