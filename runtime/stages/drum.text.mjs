// Pure UI text for the drum (現代設計說明, not scripture). Everything the player reads that
// depends on state lives here so it can be tested without a DOM.
//
// R-5: the peg line never mentions the sound changing. Sound-decline words exist ONLY in the
// hide-line strings below.
import { MAX_PATCHES, originalRatio } from "./drum.mjs";

export const NAME = Object.freeze({ peg: "木楔", hide: "牛皮" });
export const SOUND_TAG = "現代示意，非古代鼓聲重建";
export const SWITCH_NOTE = "這是另一個版本的細節，不是同一次事件的下一步。";
const ORIG_WORDS = ["完整", "大部分", "超過一半", "不到一半", "只剩一點", "不見了"];
// hide line only
const HIDE_TONE = ["清亮，有共鳴", "略悶", "更悶", "悶", "很悶，很短", "不見了，只剩一點木頭輕響"];

/** Which of the scene's invite sentences applies. null = ended (the closing replaces it). */
export function inviteKey(game) {
  if (game.phase === "ended") return null;
  if (game.phase === "cracked") return "cracked";
  if (game.phase === "patching") return "patched";
  return "intact";
}

export function statusFor(g) {
  if (g.phase === "intact") return "鼓：完好。";
  if (g.phase === "cracked") return g.variant ? `鼓：已裂。材料：${NAME[g.variant]}。` : "鼓：已裂，還沒選修補材料。";
  if (g.phase === "patching") return `材料：${NAME[g.variant]}。已補 ${g.patches} 處。`;
  return g.variant === "peg" ? "結束：只剩木楔的組合。" : "結束：皮已剝落，只剩聚木（示意）。";
}

export function origLabel(g) {
  const what = g.variant === "hide" ? "原來的樣子與聲音" : g.variant === "peg" ? "原來的木頭" : "原來的鼓";
  return `${what}：${ORIG_WORDS[Math.min(g.patches, MAX_PATCHES)]}`;
}
export const origPercent = (g) => Math.round(originalRatio(g) * 100);

const hint = (g) => (g.variant ? "點裂縫，或按下方材料補上。" : "選木楔或牛皮來補。");

/** Caption after a strike. soundOn only changes the trailing note. */
export function strikeCaption(prev, g, soundOn) {
  if (g.phase === "intact") return "敲了一下，鼓還完整。再敲一下看看。";
  if (prev.phase === "intact" && g.phase === "cracked") return `鼓面裂開了（裂紋是示意）。${hint(g)}`;
  if (g.variant === "hide") {
    const tone = HIDE_TONE[Math.min(g.patches, MAX_PATCHES)];
    return `敲了一下。鼓聲：${tone}（${SOUND_TAG}${soundOn ? "" : "；聲音關閉中，只顯示文字"}）。`;
  }
  const snd = soundOn ? `聲音是${SOUND_TAG}。` : "聲音關閉中。";
  return g.phase === "ended" ? `敲了一下。${snd}` : `敲了一下，鼓面有裂。${snd}${hint(g)}`;
}

export function patchCaption(g) {
  if (g.variant === "peg") {
    return g.phase === "ended"
      ? "最後一處也換成木楔：原來的木頭不見了，只剩木楔的組合。"
      : `補上木楔（已補 ${g.patches} 處）。原來的木頭少了一些。`;
  }
  return g.phase === "ended"
    ? "牛皮剝落了，只剩聚木。鼓聲也不見了（示意）。"
    : `纏上牛皮（已補 ${g.patches} 處）。原有的美聲不再（示意）。`;
}

export function switchCaption(prevVariant, g) {
  return prevVariant ? `換成${NAME[g.variant]}線，重新從裂開的鼓開始。${SWITCH_NOTE}` : "";
}

export const NEED_CRACK = "鼓還沒有裂。先敲兩下。";
export const RESET_CAPTION = "已重來：鼓回到完好。";
export const START_CAPTION = "這是示意模型：先敲幾下，看鼓會怎樣。";
