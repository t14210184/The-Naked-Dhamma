// Stylesheet for the "tracks" stage, as a string the view injects (no FOUC, removed on dispose).
// Comfort mode: html.comfort => text >= 28px, controls >= 56x56, no camera / parallax / idle motion.
export const STYLE = `
/* Palette maps to the runtime/ui/v2.css theme tokens (fallbacks are the light tokens);
   the dark blocks pin the dark tokens so every text/background pair passes AA in both themes. */
.tk-root{--paper:var(--surface,#fff);--paper2:var(--note,#efe3cc);--edge:var(--accent,#7a4a1c);--ochre:var(--accent,#7a4a1c);--moss:#4a5a28;--ind:var(--accent,#7a4a1c);--terra:#9a4127;--seen:#e9f2cf;
  display:grid;gap:12px;max-width:640px;margin:0 auto;color:var(--ink,#2a2118);font-size:16px;line-height:1.55;box-sizing:border-box}
html[data-theme=dark] .tk-root{--ink:#efe6d8;--muted:#cdbfa9;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--paper:#26201a;--paper2:#33291d;--edge:#e0a867;--ochre:#e0a867;--moss:#b7c98a;--ind:#e0a867;--terra:#f0a58a;--seen:#26331a}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .tk-root{--ink:#efe6d8;--muted:#cdbfa9;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--paper:#26201a;--paper2:#33291d;--edge:#e0a867;--ochre:#e0a867;--moss:#b7c98a;--ind:#e0a867;--terra:#f0a58a;--seen:#26331a}}
.tk-root *,.tk-root *::before,.tk-root *::after{box-sizing:border-box}
.tk-labels{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0}
.tk-label{border:1.5px dashed var(--edge);background:var(--paper);border-radius:999px;padding:1px 10px;font-size:13px;line-height:1.6}
.tk-bubblewrap{position:relative;padding-bottom:18px}
.tk-bubble{position:relative;background:var(--paper);border:2px solid var(--edge);border-radius:26px;padding:10px 16px;width:100%;
  box-shadow:0 3px 0 rgba(90,60,30,.25),0 8px 14px -8px rgba(60,40,20,.5);display:flex;flex-wrap:wrap;align-items:center;align-content:center;gap:6px 14px;min-height:6.7em}
.tk-bubble::before,.tk-bubble::after{content:"";position:absolute;border:2px solid var(--edge);background:var(--paper);border-radius:50%}
.tk-bubble::before{width:16px;height:16px;left:11%;bottom:-17px}
.tk-bubble::after{width:9px;height:9px;left:9%;bottom:-29px}
.tk-thought{margin:0;font-weight:600}
.tk-chip{display:inline-block;border:2px dashed var(--terra);color:var(--terra);background:var(--paper2);border-radius:8px;padding:0 10px;font-weight:700;transform:rotate(-2deg)}
.tk-root [hidden]{display:none!important}
.tk-other{width:min(150px,38vw);height:auto;display:block}
.tk-window{position:relative;aspect-ratio:400/440;width:min(100%,calc(48vh*400/440));width:min(100%,calc(48svh*400/440));margin:0 auto;border-radius:16px;overflow:hidden;border:3px solid #6a4228;background:#f7e8b8;
  box-shadow:0 4px 0 rgba(90,60,30,.35),0 14px 22px -12px rgba(60,40,20,.6);touch-action:manipulation}
.tk-svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.tk-layer{transition:transform .9s cubic-bezier(.45,.05,.25,1)}
.tk-root.tk-snap .tk-layer{transition:none!important}
.tk-root[data-walking] .tk-layer.fg{transition-duration:.9s}
.tk-clue{position:absolute;width:64px;height:64px;transform:translate(-50%,-50%);border-radius:50%;border:3px dashed #fffaf0;
  background:rgba(255,244,205,.08);color:#3b2a1a;/* icon sits on the fixed light artwork in both themes */padding:0;cursor:pointer;display:block;box-shadow:0 0 0 3px rgba(106,66,40,.55),0 4px 10px rgba(60,40,20,.4);
  animation:tk-ring 1.8s ease-in-out infinite;touch-action:manipulation}
.tk-clue[hidden]{display:none}
.tk-root[data-walking] .tk-clue{visibility:hidden}
.tk-clue svg{position:absolute;right:-6px;bottom:-6px;width:30px;height:30px;padding:5px;border-radius:50%;background:#fffaf0;border:2px solid #6a4228;pointer-events:none}
.tk-clue[aria-pressed="true"]{animation:none;border-style:solid;background:rgba(255,250,240,.7)}
.tk-clue:focus-visible{outline:4px solid #1f4fd8;outline-offset:3px}
.tk-btn:focus-visible{outline:4px solid var(--focus,#0b57d0);outline-offset:3px}
.tk-lens{transform-box:view-box;transition:opacity .25s ease,transform .25s ease;opacity:0;pointer-events:none}
.tk-lens[data-open="1"]{opacity:1}
.tk-lens .lens-art{display:none}
.tk-lens[data-clue="prints"] .lens-art[data-clue="prints"],.tk-lens[data-clue="scrape"] .lens-art[data-clue="scrape"],
.tk-lens[data-clue="tusk"] .lens-art[data-clue="tusk"],.tk-lens[data-clue="branch"] .lens-art[data-clue="branch"]{display:inline}
.tk-caption{margin:0;padding:10px 14px;background:var(--paper2);border-left:6px solid var(--ochre);border-radius:6px;min-height:6.2em}
.tk-caption:focus{outline:3px solid var(--focus,#0b57d0);outline-offset:2px}
.tk-lit{border:1.5px solid var(--edge);background:var(--paper);border-radius:10px;padding:8px 14px}
.tk-lit h3,.tk-board h3,.tk-closing h3{margin:0 0 4px;font-size:1em;color:var(--moss)}
.tk-lit blockquote,.tk-closing blockquote{margin:6px 0;padding:2px 0 2px 12px;border-left:4px solid var(--moss);font-weight:600}
.tk-cite{margin:2px 0 4px;color:var(--muted,#54463a);font-size:14px}
.tk-controls{display:grid;grid-template-columns:1fr 1.5fr 1.15fr;gap:8px}
.tk-btn{min-height:52px;min-width:52px;border:2.5px solid var(--edge);background:var(--paper);color:var(--ink,#2a2118);border-radius:14px;padding:6px 10px;font:inherit;font-weight:700;cursor:pointer;
  box-shadow:0 3px 0 rgba(90,60,30,.4);touch-action:manipulation;transition:transform .08s ease}
.tk-btn:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 rgba(90,60,30,.4)}
.tk-btn:disabled{opacity:.45;cursor:default}
.tk-btn.primary{background:var(--moss);color:var(--on-accent,#fff);border-color:var(--moss)}
.tk-btn.warm{background:var(--paper2);border-color:var(--terra)}
.tk-board ol{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0}
.tk-note{position:relative;min-width:3.6em;padding:4px 12px 4px 12px;border:2px dashed var(--edge);border-radius:6px;background:var(--paper);color:var(--muted,#54463a);font-weight:700}
.tk-note[data-on="1"]{border-style:solid;background:var(--paper2);color:var(--ink,#2a2118);box-shadow:0 2px 0 rgba(90,60,30,.3)}
.tk-note .stamp{display:inline-block;margin-left:8px;border:2px solid var(--terra);color:var(--terra);border-radius:50%;width:1.7em;height:1.7em;line-height:1.5em;text-align:center;font-size:.85em;transform:rotate(-12deg)}
.tk-note[data-on="1"] .stamp{animation:tk-stamp .35s ease-out}
.tk-note[data-kind="seen"][data-on="1"]{background:var(--seen);border-color:var(--moss)}
.tk-closing{border:2px solid var(--moss);border-radius:14px;background:var(--paper);padding:12px 16px;display:grid;gap:12px}
.tk-closing[hidden]{display:none}
.tk-closing p{margin:0}
.tk-closing ul{margin:4px 0;padding-left:1.2em}
.tk-foot{display:flex;justify-content:flex-end}
@media (max-height:700px){.tk-window{width:min(100%,calc(40vh*400/440));width:min(100%,calc(40svh*400/440))}}
@media (min-width:900px){.tk-closing{grid-template-columns:repeat(3,1fr)}}

/* person */
.tp .p-upper,.tp .p-leg{transform-origin:0 -54px}
.tp .p-shin{transform-origin:0 -27px}
.tp .p-foot{transform-origin:0 -1px}
.tp .p-arm{transform-origin:0 0}
.tp .p-fore{transform-origin:0 19px}
.tp .p-head{transform-origin:0 -98px}
.tp .p-chest{transform-origin:0 -54px;animation:tk-breathe 3.6s ease-in-out infinite}
.tp .p-eye{transform-origin:6.4px -110px;animation:tk-blink 4.4s infinite}
.tp .p-bob,.tp .p-flip{transform-origin:0 0}
.tp .p-upper,.tp .p-leg,.tp .p-shin,.tp .p-foot,.tp .p-arm,.tp .p-fore,.tp .p-head,.tp .p-bob,.tp .p-staff{transition:transform .38s cubic-bezier(.3,.7,.3,1),opacity .3s}
.tp .p-staff{transform-origin:0 22px}
.tk-person[data-pose="crouch"] .p-bob{transform:translate(-8px,24px)}
.tk-person[data-pose="crouch"] .p-upper{transform:rotate(30deg)}
.tk-person[data-pose="crouch"] .p-head{transform:rotate(-12deg)}
.tk-person[data-pose="crouch"] .p-leg-f{transform:rotate(-70deg)}
.tk-person[data-pose="crouch"] .p-leg-f-s{transform:rotate(110deg)}
.tk-person[data-pose="crouch"] .p-leg-f-f{transform:rotate(-40deg)}
.tk-person[data-pose="crouch"] .p-leg-b{transform:rotate(-58deg)}
.tk-person[data-pose="crouch"] .p-leg-b-s{transform:rotate(100deg)}
.tk-person[data-pose="crouch"] .p-leg-b-f{transform:rotate(-42deg)}
.tk-person[data-pose="crouch"] .p-arm-f{transform:rotate(-62deg)}
.tk-person[data-pose="crouch"] .p-arm-f-f{transform:rotate(-24deg)}
.tk-person[data-pose="crouch"] .p-arm-b{transform:rotate(-40deg)}
.tk-person[data-pose="crouch"] .p-arm-b-f{transform:rotate(-30deg)}
.tk-person[data-pose="crouch"] .p-staff{opacity:0}
.tk-person[data-pose="lean"] .p-bob{transform:translate(-2px,4px)}
.tk-person[data-pose="lean"] .p-upper{transform:rotate(14deg)}
.tk-person[data-pose="lean"] .p-head{transform:rotate(-4deg)}
.tk-person[data-pose="lean"] .p-leg-f{transform:rotate(-24deg)}
.tk-person[data-pose="lean"] .p-leg-f-s{transform:rotate(42deg)}
.tk-person[data-pose="lean"] .p-leg-f-f{transform:rotate(-18deg)}
.tk-person[data-pose="lean"] .p-leg-b{transform:rotate(-14deg)}
.tk-person[data-pose="lean"] .p-leg-b-s{transform:rotate(26deg)}
.tk-person[data-pose="lean"] .p-leg-b-f{transform:rotate(-12deg)}
.tk-person[data-pose="lean"] .p-arm-f{transform:rotate(-58deg)}
.tk-person[data-pose="lean"] .p-arm-f-f{transform:rotate(-20deg)}
.tk-person[data-pose="lean"] .p-arm-b{transform:rotate(-14deg)}
.tk-person[data-pose="lookup"] .p-upper{transform:rotate(-4deg)}
.tk-person[data-pose="lookup"] .p-head{transform:rotate(-22deg)}
.tk-person[data-pose="lookup"] .p-arm-f{transform:rotate(-112deg)}
.tk-person[data-pose="lookup"] .p-arm-f-f{transform:rotate(-100deg)}
.tk-person[data-pose="lookup"] .p-leg-b{transform:rotate(6deg)}
.tk-person[data-pose="lookup"] .p-leg-f{transform:rotate(-4deg)}
.tk-person[data-flip="1"] .p-flip{transform:scaleX(-1)}
.tk-person[data-walk="1"] .p-bob{animation:tk-bob .56s ease-in-out infinite}
.tk-person[data-walk="1"] .p-leg-f{animation:tk-lf .56s ease-in-out infinite}
.tk-person[data-walk="1"] .p-leg-b{animation:tk-lb .56s ease-in-out infinite}
.tk-person[data-walk="1"] .p-leg-f-s{animation:tk-sf .56s ease-in-out infinite}
.tk-person[data-walk="1"] .p-leg-b-s{animation:tk-sb .56s ease-in-out infinite}
.tk-person[data-walk="1"] .p-arm-f{animation:tk-lb .56s ease-in-out infinite}
.tk-person[data-walk="1"] .p-arm-b{animation:tk-lf .56s ease-in-out infinite}
.tk-person[data-react="shake"] .p-head{animation:tk-shake .85s ease-in-out 1}
.tk-person[data-react="nod"] .p-head{animation:tk-nod .7s ease-in-out 1}
.tk-person[data-react="shake"] .p-mouth{opacity:.9}
.el .el-torso{transform-origin:60px -40px;animation:tk-breathe-el 4.8s ease-in-out infinite}
.el .el-ear{transform-origin:12px -94px;animation:tk-ear 3.4s ease-in-out infinite}
.el .el-trunk{transform-origin:-38px -58px;animation:tk-trunk 5.2s ease-in-out infinite}
.el .el-tail{transform-origin:114px -84px;animation:tk-tail 3.1s ease-in-out infinite}
.el .el-eye{transform-origin:-31px -77px;animation:tk-blink 5.6s infinite 1s}
.sway{transform-box:fill-box;transform-origin:50% 0;animation:tk-sway 5s ease-in-out infinite}
.sway2{transform-origin:50% 100%;animation-duration:6.4s}

@keyframes tk-breathe{0%,100%{transform:translate(0,0) scale(1,1)}50%{transform:translate(0,-.9px) scale(1.012,1.014)}}
@keyframes tk-breathe-el{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.016)}}
@keyframes tk-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes tk-ear{0%,100%{transform:rotate(0)}50%{transform:rotate(5deg)}}
@keyframes tk-trunk{0%,100%{transform:rotate(0)}50%{transform:rotate(-4deg)}}
@keyframes tk-tail{0%,100%{transform:rotate(3deg)}50%{transform:rotate(-5deg)}}
@keyframes tk-sway{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.6deg)}}
@keyframes tk-ring{0%,100%{box-shadow:0 0 0 3px rgba(106,66,40,.55),0 4px 10px rgba(60,40,20,.4)}50%{box-shadow:0 0 0 9px rgba(255,244,205,.55),0 4px 10px rgba(60,40,20,.4)}}
@keyframes tk-stamp{0%{transform:rotate(-12deg) scale(2.2);opacity:0}100%{transform:rotate(-12deg) scale(1);opacity:1}}
@keyframes tk-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.4px)}}
@keyframes tk-lf{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(24deg)}}
@keyframes tk-lb{0%,100%{transform:rotate(24deg)}50%{transform:rotate(-24deg)}}
@keyframes tk-sf{0%,100%{transform:rotate(4deg)}50%{transform:rotate(36deg)}}
@keyframes tk-sb{0%,100%{transform:rotate(36deg)}50%{transform:rotate(4deg)}}
@keyframes tk-shake{0%,100%{transform:rotate(0)}15%{transform:rotate(-16deg)}40%{transform:rotate(14deg)}62%{transform:rotate(-12deg)}82%{transform:rotate(8deg)}}
@keyframes tk-nod{0%,100%{transform:rotate(0)}30%{transform:rotate(14deg)}60%{transform:rotate(-2deg)}}

/* reduced motion and comfort: no camera / parallax / idle motion, instant poses */
html.comfort .tk-root *,html.comfort .tk-root *::before,html.comfort .tk-root *::after,
.tk-root.tk-still *,.tk-root.tk-still *::before,.tk-root.tk-still *::after{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.tk-root *,.tk-root *::before,.tk-root *::after{animation:none!important;transition:none!important}}
html.comfort .tk-root,html.comfort .tk-root *:not(svg):not(svg *){font-size:28px!important;line-height:1.5}
html.comfort .tk-btn{min-height:56px;min-width:56px}
html.comfort .tk-clue{width:64px;height:64px}
html.comfort .tk-window{width:min(100%,calc(36vh*400/440));width:min(100%,calc(36svh*400/440))}
html.comfort .tk-bubble{min-height:5em}
html.comfort .tk-other-wrap{display:none!important}
html.comfort .tk-caption{min-height:0}
html.comfort .tk-controls{position:sticky;bottom:0;z-index:5;grid-template-columns:2fr 3fr;background:var(--paper2);padding:8px;border-radius:14px 14px 0 0;box-shadow:0 -6px 14px rgba(60,40,20,.28)}
html.comfort .tk-controls [data-act="ahead"]{grid-column:1/-1;order:-1}
html.comfort .tk-chip{padding:0 12px}
`;
