// CSS for the rahula scene, shipped as a string so the view can inject and remove it itself.
export const css = `
.rh{--rh-ink:#3a2a1c;--rh-paper:#f7edd0;--rh-terra:#b4532e;--rh-terra-d:#8a3a20;--rh-ochre:#c78a2e;--rh-indigo:#2f3f73;--rh-moss:#5b7b3a;
 font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:var(--rh-ink);font-size:17px;line-height:1.6;
 max-width:620px;margin:0 auto;padding:10px 10px 18px;box-sizing:border-box}
.rh *{box-sizing:border-box}
.rh [hidden]{display:none!important}
.rh-defs{position:absolute;width:0;height:0;overflow:hidden}
.rh-labels{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;padding:0;list-style:none}
.rh-labels li{background:#efe0b4;border:1.5px dashed var(--rh-terra-d);border-radius:999px;padding:1px 10px;font-size:.82em}
.rh-nav,.rh-row{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0}
.rh-btn{appearance:none;font:inherit;font-weight:600;color:var(--rh-ink);background:var(--rh-paper);border:2.5px solid var(--rh-terra-d);border-radius:16px;
 min-height:48px;min-width:48px;padding:8px 16px;cursor:pointer;box-shadow:0 3px 0 var(--rh-terra-d),0 6px 10px rgba(58,34,14,.22);touch-action:manipulation;
 transition:transform .12s,box-shadow .12s,background .2s}
.rh-btn:hover{background:#fff6dc}
.rh-btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--rh-terra-d),0 2px 6px rgba(58,34,14,.2)}
.rh-btn:focus-visible{outline:4px solid var(--rh-indigo);outline-offset:3px}
.rh-btn[aria-pressed="true"],.rh-btn[aria-current="true"]{background:var(--rh-ochre);color:#fff;border-color:var(--rh-terra-d);text-shadow:0 1px 0 rgba(0,0,0,.3)}
.rh-btn:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}
.rh-witnesses .rh-btn{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.25;padding:6px 8px}
.rh-witnesses small{font-size:.74em;font-weight:500}
.rh-obj{position:absolute;background:transparent;border:0;padding:0;margin:0;cursor:pointer;touch-action:manipulation;color:var(--rh-ink);border-radius:18px;font:inherit}
.rh-obj:focus-visible,.rh-mirror:focus-visible{outline:4px solid var(--rh-indigo);outline-offset:2px}
.rh-vessel-btn{width:31%;height:30%;transition:left .95s cubic-bezier(.45,.05,.3,1),top .95s cubic-bezier(.45,.05,.3,1)}
.rh-vessel-btn:hover{background:rgba(255,246,220,.16)}
.rh-chip{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);min-width:56px;min-height:48px;display:flex;align-items:center;justify-content:center;background:var(--rh-terra);color:#fff;
 border:2.5px solid var(--rh-terra-d);border-radius:999px;font-size:1.5em;font-weight:700;box-shadow:0 3px 0 var(--rh-terra-d),0 6px 10px rgba(58,34,14,.28);text-shadow:0 1px 0 rgba(0,0,0,.3)}
.rh-vessel-btn:active .rh-chip,.rh-mirror-pick:active .rh-chip{transform:translateX(-50%) translateY(2px)}
.rh-mirror-pick{left:8px;bottom:8px;width:84px;height:92px}
.rh-mirror-pick svg{position:absolute;left:12px;top:0;width:60px;height:60px}
.rh-mirror-pick .rh-chip{bottom:2px}
.rh-mirror{border:0;background:transparent;padding:0;cursor:pointer}
.rh-primary{background:var(--rh-terra);color:#fff;font-size:1.5em;min-width:96px;min-height:64px;text-shadow:0 1px 0 rgba(0,0,0,.3)}
.rh-primary:hover{background:#c4613a}
.rh-quiet{font-weight:500;background:transparent;box-shadow:none;border-style:dashed}
.rh-stage{position:relative;border-radius:22px;overflow:hidden;border:3px solid var(--rh-terra-d);box-shadow:0 8px 18px rgba(58,34,14,.28);background:#f1e2b6}
.rh-stage svg.rh-scene{display:block;width:100%;height:auto;max-height:64vh;margin:0 auto;touch-action:pan-y}
.rh-mirror{position:absolute;left:50%;bottom:-3%;width:80%;max-width:430px;transform:translate(-50%,108%) rotate(9deg);transform-origin:50% 100%;opacity:0;visibility:hidden;
 transition:transform .5s cubic-bezier(.2,.9,.3,1.15),opacity .3s,visibility 0s .5s;pointer-events:none}
.rh-mirror[data-up="1"]{transform:translate(-50%,0) rotate(-2deg);opacity:1;visibility:visible;transition-delay:0s;pointer-events:auto}
.rh-mirror .rh-mirror-svg{display:block;width:100%;height:auto}
.rh-mirror-flip{transform:scaleX(-1);transform-origin:130px 128px}
.rh-vessel-tag{position:absolute;left:10px;top:10px;background:rgba(247,237,208,.92);border:2px solid var(--rh-terra-d);border-radius:12px;padding:2px 10px;font-weight:700}
.rh-caption{margin:12px 2px 4px;min-height:3.2em;font-size:1.06em}
.rh-adapt{display:inline-block;font-size:.8em;background:#efe0b4;border:1.5px dashed var(--rh-terra-d);border-radius:8px;padding:0 6px;margin-right:6px}
.rh-order{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:6px 0;padding:0;align-items:center}
.rh-order li{border:2px solid var(--rh-terra-d);border-radius:10px;padding:0 10px;background:#fff6dc;opacity:.6}
.rh-order li[data-state="done"]{opacity:1;background:#f0d58a}
.rh-order li[data-state="now"]{opacity:1;background:var(--rh-terra);color:#fff;font-weight:700}
.rh-order-head{font-size:.9em}
.rh-quote{margin:10px 0;padding:10px 14px;border-left:6px solid var(--rh-ochre);background:#fbf3da;border-radius:0 14px 14px 0}
.rh-quote blockquote{margin:0 0 4px;font-size:1.05em}
.rh-quote cite,.rh-quote figcaption{font-size:.84em;font-style:normal;opacity:.85}
.rh-quote mark{background:#f0b84a;color:inherit;border-radius:5px;padding:0 3px}
.rh-note{font-size:.88em;margin:6px 0;opacity:.9}
.rh-closing h3{margin:14px 0 4px;font-size:1.15em;color:var(--rh-terra-d)}
.rh-closing ul{margin:4px 0;padding-left:1.2em}
.rh-closing .rh-quote{margin:6px 0}
/* ---- vessel scene ---- */
.v-pos,.v-rot,.v-wframe,.v-water-slide,.v-hands-pos,.v-bwater,.v-hands{transition:transform .95s cubic-bezier(.45,.05,.3,1),opacity .6s}
.v-pos,.v-hands-pos{transform:translate(140px,185px)}
.v-water-slide{transform:translateY(0)}
.v-stream{opacity:0;transition:opacity .35s}
[data-stream="1"] .v-stream{opacity:.95;animation:rh-flow .6s linear infinite}
.v-ripples{opacity:0;transition:opacity .4s}
[data-stream="1"] .v-ripples{opacity:1}
[data-stream="1"] .v-ripples ellipse{animation:rh-ripple 1.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
.v-drips{opacity:0;transition:opacity .3s}
[data-drips="1"] .v-drips{opacity:1}
[data-drips="1"] .v-drip{animation:rh-drip 1.5s ease-in infinite}
.v-drip-b{animation-delay:.7s!important}
.v-sway{transform-origin:200px 0;animation:rh-sway 7s ease-in-out infinite}
.pp-body{transform-origin:0 -26px;animation:rh-breathe 4.2s ease-in-out infinite}
.pp-head,.yo-head,.ot-head{transition:transform .5s}
.pp-arm{transition:transform .5s}
.pp-lid,.yo-lid,.ot-lid{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(var(--lid,0));animation:rh-blink 5.6s infinite}
.yo-lid{animation-delay:-2s}.ot-lid{animation-delay:-3.7s}
.pp-pupil,.yo-pupil,.ot-pupil{transition:transform .4s}
.pp-brow,.yo-brow,.ot-brow{transform-box:fill-box;transform-origin:center;transition:transform .4s}
.pp-m,.yo-m,.ot-m{opacity:0}
.pp[data-face] .pp-m-flat{opacity:1}
.pp[data-face="look"] .pp-head{transform:rotate(-4deg)}
.pp[data-face="look"] .pp-pupil{transform:translate(-1.8px,.3px)}
.pp[data-face="notice"] .pp-head{transform:rotate(-6deg) translateY(-1px)}
.pp[data-face="notice"] .pp-pupil{transform:translate(-1.8px,-.4px)}
.pp[data-face="notice"] .pp-brow{transform:translateY(-2.2px)}
.pp[data-face="notice"] .pp-m-flat{opacity:0}.pp[data-face="notice"] .pp-m-open{opacity:1;transform-box:fill-box;transform:scale(.6)}
.pp[data-face="down"] .pp-head{transform:rotate(-3deg) translateY(2.4px)}
.pp[data-face="down"] .pp-pupil{transform:translate(-1.4px,1.8px)}
.pp[data-face="down"]{--lid:.38}
.pp[data-face="calm"]{--lid:.28}
.pp[data-face="calm"] .pp-pupil{transform:translate(0,.8px)}
.pp[data-face="calm"] .pp-m-flat{opacity:0}.pp[data-face="calm"] .pp-m-smile{opacity:1}
.pp[data-face="down"] .pp-arm-l,.pp[data-face="calm"] .pp-arm-l{transform:rotate(2deg)}
.pp.rh-react .pp-head{animation:rh-nod .7s ease-in-out 1}
.yo.rh-react .yo-head{animation:rh-nod .7s ease-in-out 1}
/* ---- room scene ---- */
.yo-arm-near,.yo-arm-far{transition:transform .55s cubic-bezier(.4,.1,.3,1)}
.yo-arm-near{transform:rotate(2deg)}.yo-arm-far{transform:rotate(-2deg)}
[data-hand="hover"] .yo-arm-near{transform:rotate(-26deg)}
[data-hand="reach"] .yo-arm-near{transform:rotate(-52deg)}
[data-hand="pocket"] .yo-arm-near{transform:rotate(5deg)}
.yo-pupil{transform:translate(1.2px,0)}
.yo-m-flat,.ot-m-flat{opacity:1}
[data-mouth="open"] .yo-m-flat{opacity:0}[data-mouth="open"] .yo-m-open{opacity:1}
[data-thought="seen"] .yo-pupil{transform:translate(0,-1.8px)}
[data-thought="seen"] .yo-head{transform:rotate(-4deg)}
.ot-pupil{transform:translate(-1px,0)}
[data-other="asking"] .ot-brow{transform:translateY(-1.8px)}
[data-other="listening"] .ot-head{transform:rotate(-4deg)}
[data-other="listening"] .ot-brow{transform:translateY(-1px)}
[data-other="puzzled"] .ot-brow-l{transform:rotate(-14deg) translateY(1px)}[data-other="puzzled"] .ot-brow-r{transform:rotate(14deg)}
[data-other="puzzled"] .ot-m-flat{opacity:0}[data-other="puzzled"] .ot-m-frown{opacity:1}
[data-other="downcast"] .ot-head{transform:rotate(8deg) translateY(2px)}
[data-other="downcast"] .ot-pupil{transform:translate(-1px,2px)}
[data-other="downcast"]{--lid:.4}
[data-other="downcast"] .ot-m-flat{opacity:0}[data-other="downcast"] .ot-m-frown{opacity:1}
.r-shards,.r-dustpan,.r-reminder,.r-pocket,.r-bub,.r-th{opacity:0;transition:opacity .45s,transform .45s}
.r-shards{opacity:1}
[data-shards="0"] .r-shards{opacity:0}
[data-pocket="one"] .s1{opacity:0}
[data-pocket="one"] .r-pocket,[data-pocket="full"] .r-pocket{opacity:1}
.r-pocket-tip2{opacity:0}[data-pocket="full"] .r-pocket-tip2{opacity:1}
[data-pocket="full"] .r-pocket-bulge{transform:scale(1.15);transform-box:fill-box;transform-origin:left bottom}
[data-dustpan="1"] .r-dustpan,[data-dustpan="2"] .r-dustpan{opacity:1}
.r-dp-shards{opacity:0}[data-dustpan="2"] .r-dp-shards{opacity:1}
[data-reminder="1"] .r-reminder{opacity:1}
.r-bub{transform-box:fill-box;transform-origin:left bottom;transform:scale(.7)}
[data-bubble="ghost"] .r-bub-ghost,[data-bubble="half"] .r-bub-half,[data-bubble="full"] .r-bub-full{opacity:1;transform:none}
[data-bubble="ghost"] .r-bub-ghost{opacity:.5}
[data-bubble2="1"] .r-bub-2{opacity:1;transform:none}
.r-th-main{transform-box:fill-box}
[data-thought="rising"] .r-th-main,[data-thought="growing"] .r-th-main,[data-thought="settled"] .r-th-main,[data-thought="trace"] .r-th-main,[data-thought="seen"] .r-th-main{opacity:1}
.r-cloud{transform-box:fill-box;transform-origin:50% 100%;transition:transform .5s,opacity .5s}
[data-thought="rising"] .r-cloud{transform:scale(.25);opacity:.0}
[data-thought="growing"] .r-cloud{transform:scale(.7)}
[data-thought="settled"] .r-cloud{transform:scale(1)}
[data-thought="trace"] .r-cloud{transform:scale(.85);opacity:.3}
[data-thought="seen"] .r-cloud{transform:scale(.5)}
[data-thought="seen"] .r-cloud circle{stroke-dasharray:3 3}
[data-thought="rising"] .r-arrow,[data-thought="seen"] .r-arrow{opacity:0}
[data-thought2="1"] .r-th-2{opacity:1}
/* ---- calm: reduced motion / comfort ---- */
.rh-calm *,.rh-calm *::before{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.rh *{animation:none!important;transition:none!important}}
.rh-instant,.rh-instant *{transition:none!important}
@keyframes rh-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.02)}}
@keyframes rh-blink{0%,92%,100%{transform:scaleY(var(--lid,0))}95%{transform:scaleY(1)}}
@keyframes rh-flow{to{stroke-dashoffset:-14}}
@keyframes rh-ripple{0%{transform:scale(.4);opacity:.9}100%{transform:scale(1.5);opacity:0}}
@keyframes rh-drip{0%{transform:translate(var(--dx),var(--dy));opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translate(var(--dx),calc(var(--dy) + var(--fall)));opacity:0}}
@keyframes rh-sway{0%,100%{transform:rotate(-.8deg)}50%{transform:rotate(.8deg)}}
@keyframes rh-nod{0%,100%{transform:rotate(0)}40%{transform:rotate(5deg) translateY(2px)}}
/* ---- comfort ---- */
html.comfort .rh,html.comfort .rh *{font-size:28px!important;line-height:1.5}
html.comfort .rh-btn{min-height:56px;min-width:56px;padding:10px 20px}
html.comfort .rh-witnesses .rh-btn{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.25;padding:6px 8px}
.rh-witnesses small{font-size:.74em;font-weight:500}
.rh-obj{position:absolute;background:transparent;border:0;padding:0;margin:0;cursor:pointer;touch-action:manipulation;color:var(--rh-ink);border-radius:18px;font:inherit}
.rh-obj:focus-visible,.rh-mirror:focus-visible{outline:4px solid var(--rh-indigo);outline-offset:2px}
.rh-vessel-btn{width:31%;height:30%;transition:left .95s cubic-bezier(.45,.05,.3,1),top .95s cubic-bezier(.45,.05,.3,1)}
.rh-vessel-btn:hover{background:rgba(255,246,220,.16)}
.rh-chip{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);min-width:56px;min-height:48px;display:flex;align-items:center;justify-content:center;background:var(--rh-terra);color:#fff;
 border:2.5px solid var(--rh-terra-d);border-radius:999px;font-size:1.5em;font-weight:700;box-shadow:0 3px 0 var(--rh-terra-d),0 6px 10px rgba(58,34,14,.28);text-shadow:0 1px 0 rgba(0,0,0,.3)}
.rh-vessel-btn:active .rh-chip,.rh-mirror-pick:active .rh-chip{transform:translateX(-50%) translateY(2px)}
.rh-mirror-pick{left:8px;bottom:8px;width:84px;height:92px}
.rh-mirror-pick svg{position:absolute;left:12px;top:0;width:60px;height:60px}
.rh-mirror-pick .rh-chip{bottom:2px}
.rh-mirror{border:0;background:transparent;padding:0;cursor:pointer}
.rh-primary{min-height:72px;min-width:112px}
html.comfort .rh-nav,html.comfort .rh-row{gap:16px}
html.comfort .rh-v-tag,html.comfort .rh-vessel-tag{position:static;display:inline-block;margin:6px}
@media (max-width:360px){.rh{padding:8px 6px}.rh-btn{padding:8px 11px}}
`;
