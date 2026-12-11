// Modern adaptation captions for the raft stage (visibly labeled 「現代改編／示意」 in the view).
// They add no scripture facts: no names, numbers, places, dialogue or events beyond the registry.
// No numerals are used on purpose (the registry gives none for this scene).
import { LASHINGS, PIECES, limbFor } from "./raft.mjs";

export const LABEL_MODERN = "現代改編／示意";

export const BUTTONS = Object.freeze({
  gather: "撿起下一件草木",
  bind: "把筏紮緊一道",
  push: "把筏推下水",
  paddleHands: "用手划水",
  paddleFeet: "用腳蹬水",
  head: "頂在頭上帶著走",
  shoulder: "扛在肩上帶著走",
  shore: "留在岸邊再走",
  water: "留在水中再走",
  repick: "再選一次",
  reset: "重來一次",
  sources: "這段出自哪裡",
  sourcesClose: "收起出處"
});
export const GROUPS = Object.freeze({
  carry: "帶著它走",
  setdown: "放下它再走",
  choiceAria: "到了對岸，筏要怎麼辦"
});

export const itemName = id => {
  const p = PIECES.find(x => x.id === id);
  return p && p.kind === "grass" ? "一束草" : "一根木";
};

// Visible caption for the current state (also announced on change).
export function captionFor(g) {
  if (g.phase === "build") {
    if (g.notice && g.notice.kind === "gaps")
      return "筏還有縫隙，還沒準備好。它被輕輕推回岸邊，再繼續做吧。（示意）";
    if (g.notice && g.notice.kind === "short")
      return "草木還沒有撿齊，現在紮不起來。先撿起散在岸邊的草木。（示意）";
    if (g.gathered.length === 0) return "岸邊散著草和木。一件一件撿起來，放到水邊，準備做筏。（示意）";
    if (g.gathered.length < PIECES.length) return "草木排到了水邊。再撿一些，筏還沒有成形。（示意）";
    if (g.lashed === 0) return "草木都撿齊了，但還散著，中間有縫隙。把它們紮在一起。（示意）";
    if (g.lashed < LASHINGS) return "繩子紮緊了一道，縫隙縮小了些。再紮緊。（示意）";
    return "筏紮好了，沒有縫隙。可以推下水了。（示意）";
  }
  if (g.phase === "cross") {
    if (g.strokes === 0) return "筏浮在水上。這片大水沒有船，也沒有橋。用手腳划水，往對岸去。（示意）";
    return limbFor(g.strokes - 1) === "hands"
      ? "手撥開水，筏往對岸移了一些。下一下換用腳。（示意）"
      : "腳蹬著水，筏又往對岸移了一些。下一下換用手。（示意）";
  }
  if (g.phase === "shore") return "筏靠岸了，旅人走上對岸。筏在水邊，它幫過他。接下來，筏要怎麼辦？選一種，看看會怎樣。（示意）";
  if (g.phase === "walk") {
    if (g.choice === "carry")
      return g.how === "head"
        ? "筏頂在頭上，旅人的背彎了，腳步慢了下來。（示意：這是模型裡的樣子，不是處罰。）"
        : "筏扛在肩上，旅人的肩膀壓低了，腳步慢了下來。（示意：這是模型裡的樣子，不是處罰。）";
    return g.how === "shore"
      ? "筏留在岸邊，旅人輕輕地往前走。（示意）"
      : "筏留在水中，旅人輕輕地往前走。（示意）";
  }
  return "";
}

// Choice-specific 「你看到的」 text (modern, not scripture).
export function sawFor(g) {
  if (g.choice === "carry")
    return "旅人用手和腳划水，渡到了對岸。上岸後他把筏" + (g.how === "head" ? "頂在頭上" : "扛在肩上") + "：姿勢彎了，腳步變慢，走得吃力。這是模型裡的樣子，不是處罰。";
  if (g.choice === "setdown")
    return "旅人用手和腳划水，渡到了對岸。上岸後他把筏留在" + (g.how === "shore" ? "岸邊" : "水中") + "：肩上空了，身體直起來，輕輕地往前走。這是模型裡的樣子，不是處罰。";
  return "";
}

export const ARIA = Object.freeze({
  stage: "紙雕場景：一位旅人、岸邊的草木、一片水，和對岸",
  hit: id => "撿起" + itemName(id)
});
