// Pure derivations for the rahula scene: drawing poses and modern-adaptation captions.
// No registry text lives here (scripture snippets come from content/scenes/rahula.scene.mjs).
// Every caption below is a 現代改編／示意 line and states only what the picture shows.
import { TRACKS, reachedTimes } from "./rahula.mjs";

export const ADAPT = "現代改編／示意";

// ---- Part 1: vessel pose -------------------------------------------------
// Coordinates are in the 400x420 vessel scene. angle is clockwise degrees; level is
// the water fill of the vessel (0 empty .. 1 full, negative = nothing inside).
const POSES = Object.freeze({
  start:   { x: 140, y: 185, angle: 0,   level: 0.78, stream: false, drips: false, hands: "hold",    basin: 0.45, puppet: "look" },
  leave:   { x: 140, y: 185, angle: 8,   level: 0.1,  stream: false, drips: true,  hands: "hold",    basin: 0.55, puppet: "notice" },
  empty:   { x: 140, y: 185, angle: 112, level: -0.3, stream: true,  drips: false, hands: "hold",    basin: 0.62, puppet: "down" },
  invert:  { x: 140, y: 185, angle: 180, level: -0.3, stream: false, drips: true,  hands: "hold",    basin: 0.62, puppet: "down" },
  upright: { x: 140, y: 185, angle: 360, level: -0.3, stream: false, drips: false, hands: "hold",    basin: 0.62, puppet: "calm" },
  side:    { x: 92,  y: 295, angle: 82,  level: -0.3, stream: false, drips: true,  hands: "hold",    basin: 0.62, puppet: "down" },
  ground:  { x: 92,  y: 301, angle: 180, level: -0.3, stream: false, drips: false, hands: "release", basin: 0.62, puppet: "calm" }
});

export function vesselKind(g) {
  return g.step === 0 ? "start" : TRACKS[g.witness].kinds[g.step - 1];
}

export function vesselPose(g) {
  const kind = vesselKind(g);
  return { kind, ...POSES[kind] };
}

export function stepWord(g) {
  return g.step === 0 ? null : TRACKS[g.witness].words[g.step - 1];
}

export const WITNESS_SHORT = Object.freeze({ MN61: "MN 61", MA14: "MA 14", T1442: "T1442" });

const VESSEL_CAPTIONS = Object.freeze({
  start: "水器擺在水盆旁，裡面還盛著洗腳後的水。點水器（「傾」），一次傾一步。",
  leave: "水器扶正了，只剩薄薄一層水貼在底部。",
  empty: "水器傾得很斜，剩下的水沿著壺口流進水盆。",
  invert: "水器口朝下，只有最後幾滴還掛在壺口。",
  upright: "水器翻回口朝上，裡面空空的。",
  side: "水器被放低、側躺在地上，壺口朝向旁邊。",
  ground: "水器口朝下蓋在地上，手已經放開。"
});

export function vesselCaption(g) {
  return VESSEL_CAPTIONS[vesselKind(g)];
}

export function puppetFaceFor(g) {
  if (g.part === "vessel") return vesselPose(g).puppet;
  return "look";
}

// ---- Part 2: mirror situation -------------------------------------------
export const FACULTY_LABEL = Object.freeze({ body: "身", speech: "語", mind: "意" });
export const TIME_LABEL = Object.freeze({ before: "事前", during: "進行中", after: "事後" });

export const SITUATION = Object.freeze({
  body: {
    intro: "杯子摔破了，碎片散在桌上。你的手伸向碎片，想悄悄塞進口袋。",
    before: { scene: "杯子摔破了，碎片散在桌上。你的手伸向碎片，想悄悄塞進口袋。", mirror: "鏡中放大的是你的手和桌面：手還沒碰到碎片。", go: "照做：把碎片塞進口袋", avoid: "先不做：手收回來" },
    during: { scene: "手已經抓起碎片，正往口袋送。", mirror: "鏡中：手停在半途，桌上還有碎片。", continue: "繼續塞", stop: "停手" },
    after: {
      "go/continue": { scene: "碎片都在口袋裡了，桌面看起來乾淨。", mirror: "鏡中：桌面乾淨，口袋鼓起一角，露出碎片尖。" },
      "go/stop": { scene: "手停住了。一片已經在口袋裡，其餘還在桌上。", mirror: "鏡中：口袋裡有一片，桌上有其餘的；放進去的那片不會自己回到桌上。" },
      avoid: { scene: "碎片仍在桌上，你的手空著。", mirror: "鏡中：碎片都看得見，手是空的。" }
    },
    examine: "檢查：看看剛才的結果", prevent: "想下一次：動手前先照一下", cultivate: "繼續做眼前能做的：把桌上看得見的碎片掃進畚箕"
  },
  speech: {
    intro: "杯子摔破了。旁邊的人看著你，等你回答。你張口想說「是別人弄的」。",
    before: { scene: "杯子摔破了。旁邊的人看著你，等你回答。你張口想說「是別人弄的」。", mirror: "鏡中放大的是兩張臉：你的嘴還沒出聲，旁邊的人正等著。", go: "照做：說「是別人弄的」", avoid: "先不說這句" },
    during: { scene: "話才說到一半：「是別……」", mirror: "鏡中：你的嘴張著，半句話在空中；旁邊的人抬起眼。", continue: "把整句說完", stop: "把嘴閉上" },
    after: {
      "go/continue": { scene: "整句已經說出口，旁邊的人低下頭。", mirror: "鏡中：整句話已經在空中，旁邊的人低著頭。" },
      "go/stop": { scene: "你停住了。「是別……」那半句，旁邊的人已經聽到。", mirror: "鏡中：半句話還留在空中，旁邊的人皺著眉；說出口的不會收回去。" },
      avoid: { scene: "那句話沒有說出口；旁邊的人還在等你回答。", mirror: "鏡中：你的嘴閉著，旁邊的人仍然等著。" }
    },
    examine: "檢查：回想剛才那句話帶來了什麼", prevent: "想下一次：話到嘴邊先照一下", cultivate: "繼續說一句不推給別人的話"
  },
  mind: {
    intro: "杯子摔破了。你心裡冒出一個念頭：「推給別人就好。」",
    before: { scene: "杯子摔破了。你心裡冒出一個念頭：「推給別人就好。」", mirror: "鏡中放大的是你的頭和上方的小雲：念頭剛冒出來，還很小。", go: "順著念頭往下想", avoid: "看見念頭，不順著它" },
    during: { scene: "念頭越來越具體，雲越變越大。", mirror: "鏡中：小雲長大了，裡面有個箭頭指向旁邊的人。", continue: "繼續想", stop: "放開這個念頭" },
    after: {
      "go/continue": { scene: "念頭已經成形，你開始相信它。", mirror: "鏡中：雲變得結實，箭頭清清楚楚。" },
      "go/stop": { scene: "念頭放開了；它出現過，留下一個淡淡的影子。", mirror: "鏡中：雲變淡了，仍看得出一圈影子；它出現過，不會當作沒有。" },
      avoid: { scene: "念頭出現了，你看著它，沒有順著想。", mirror: "鏡中：一朵小雲飄在你頭上，你抬眼看著它。" }
    },
    examine: "檢查：回頭看這個念頭是怎麼冒出來的", prevent: "想下一次：念頭一冒出來就先照一下", cultivate: "繼續培養：把注意力放回眼前能做的事"
  }
});

function afterKey(g) {
  if (g.choices.before === "avoid") return "avoid";
  return "go/" + g.choices.during;
}

// Frame descriptor for moment `time`. It depends only on choices made up to and
// including that moment, so looking back can never rewrite or hide what already happened.
export function frameFor(g, time) {
  if (!reachedTimes(g).includes(time)) return null;
  const f = { faculty: g.faculty, time, shardsTable: true, pocket: "none", hand: "rest", bubble: "none", bubble2: false, other: "asking", thought: "none", thought2: false, reminder: false, dustpan: 0, face: "about" };
  const f0 = g.faculty;
  if (time === "before") {
    if (f0 === "body") f.hand = "hover";
    if (f0 === "speech") f.bubble = "ghost";
    if (f0 === "mind") f.thought = "rising";
    return f;
  }
  if (time === "during") {
    f.face = "going";
    if (f0 === "body") { f.hand = "reach"; }
    if (f0 === "speech") { f.bubble = "half"; f.other = "listening"; }
    if (f0 === "mind") { f.thought = "growing"; }
    return f;
  }
  const k = afterKey(g);
  f.face = "after";
  if (f0 === "body") {
    if (k === "go/continue") { f.shardsTable = false; f.pocket = "full"; }
    if (k === "go/stop") { f.pocket = "one"; }
  }
  if (f0 === "speech") {
    if (k === "go/continue") { f.bubble = "full"; f.other = "downcast"; }
    if (k === "go/stop") { f.bubble = "half"; f.other = "puzzled"; }
  }
  if (f0 === "mind") {
    if (k === "go/continue") f.thought = "settled";
    if (k === "go/stop") f.thought = "trace";
    if (k === "avoid") f.thought = "seen";
  }
  if (g.after.prevented) f.reminder = true;
  if (g.after.cultivated) {
    if (f0 === "body") { f.dustpan = f.shardsTable ? 2 : 1; f.shardsTable = false; }
    if (f0 === "speech") f.bubble2 = true;
    if (f0 === "mind") f.thought2 = true;
  }
  return f;
}

export function situationText(g, time = g.mTime) {
  const s = SITUATION[g.faculty];
  if (time === "after") return s.after[afterKey(g)].scene;
  return s[time].scene;
}

export function mirrorText(g, time) {
  const s = SITUATION[g.faculty];
  if (time === "after") return s.after[afterKey(g)].mirror;
  return s[time].mirror;
}

export function afterStepLabel(g, step) {
  if (g.faculty === "body" && step === "cultivate" && g.choices.before === "go" && g.choices.during === "continue") {
    return "繼續做眼前能做的：把畚箕和掃把拿出來，收拾桌面";
  }
  return SITUATION[g.faculty][step];
}

export const AFTER_DONE_LINE = Object.freeze({
  examine: "你停下來看了結果。鏡子裡的畫面沒有變，變的是你看得更清楚。",
  prevent: "你替下一次留了一面小鏡子。已經發生的事仍然擺在那裡。",
  cultivate: "你接著做了眼前能做的一件事。前面發生過的，仍留在畫面上。"
});

export function mirrorCaption(g) {
  if (g.part !== "mirror") return "";
  const t = g.viewTime || g.mTime;
  if (!g.mirrorUp) {
    const last = g.after.cultivated ? AFTER_DONE_LINE.cultivate : g.after.prevented ? AFTER_DONE_LINE.prevent : g.after.examined ? AFTER_DONE_LINE.examine : "";
    return situationText(g) + (last ? " " + last : "");
  }
  if (g.viewTime) return "你回頭看「" + TIME_LABEL[t] + "」。已經發生的，鏡子不會改。 " + mirrorText(g, t);
  return mirrorText(g, t);
}

export function sawSummary(g) {
  const out = [];
  out.push(g.seen.length ? "你照這幾本各自的次序傾過水器：" + g.seen.map(w => WITNESS_SHORT[w]).join("、") + "；每一本的次序沒有被合併。" : "你還沒有把水器傾到底。");
  if (g.ran.length) out.push("你用鏡子走完了：" + g.ran.map(f => FACULTY_LABEL[f]).join("、") + "。");
  else out.push("你還沒有用鏡子走完一輪。");
  const c = g.choices;
  if (g.mTime === "after" || g.choices.before) {
    const parts = [];
    parts.push(c.before === "go" ? "事前你順著做了" : c.before === "avoid" ? "事前你選擇不做" : null);
    if (c.during) parts.push(c.during === "stop" ? "進行中你停下" : "進行中你繼續");
    out.push("最近一輪（" + FACULTY_LABEL[g.faculty] + "）：" + parts.filter(Boolean).join("，") + "。");
  }
  return out;
}
