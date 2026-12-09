import test from "node:test";
import assert from "node:assert/strict";
import { statusFor, origLabel, origPercent, strikeCaption, patchCaption, switchCaption } from "../../../runtime/stages/drum.text.mjs";

// Plain-literal games in the { phase, variant, patches } shape used by the text helpers.
const game = (phase, variant, patches) => ({ phase, variant, patches });

// ---- a. statusFor ------------------------------------------------------------

test("a: statusFor intact", () => {
  assert.equal(statusFor(game("intact", null, 0)), "鼓：完好。");
  assert.equal(statusFor(game("intact", "peg", 0)), "鼓：完好。");
  assert.equal(statusFor(game("intact", "hide", 0)), "鼓：完好。");
});

test("a: statusFor cracked with variant null", () => {
  assert.equal(statusFor(game("cracked", null, 0)), "鼓：已裂，還沒選修補材料。");
});

test("a: statusFor cracked with variant peg", () => {
  assert.equal(statusFor(game("cracked", "peg", 0)), "鼓：已裂。材料：木楔。");
});

test("a: statusFor cracked with variant hide", () => {
  assert.equal(statusFor(game("cracked", "hide", 0)), "鼓：已裂。材料：牛皮。");
});

test("a: statusFor patching (peg and hide, patch count in the text)", () => {
  assert.equal(statusFor(game("patching", "peg", 2)), "材料：木楔。已補 2 處。");
  assert.equal(statusFor(game("patching", "hide", 3)), "材料：牛皮。已補 3 處。");
  assert.equal(statusFor(game("patching", "peg", 4)), "材料：木楔。已補 4 處。");
});

test("a: statusFor ended with variant peg", () => {
  assert.equal(statusFor(game("ended", "peg", 5)), "結束：只剩木楔的組合。");
});

test("a: statusFor ended with variant hide", () => {
  assert.equal(statusFor(game("ended", "hide", 5)), "結束：皮已剝落，只剩聚木（示意）。");
});

// ---- b. origLabel ------------------------------------------------------------
// ORIG_WORDS = ["完整", "大部分", "超過一半", "不到一半", "只剩一點", "不見了"], index min(patches, 5).

test("b: origLabel for variant hide", () => {
  assert.equal(origLabel(game("patching", "hide", 0)), "原來的樣子與聲音：完整");
  assert.equal(origLabel(game("patching", "hide", 2)), "原來的樣子與聲音：超過一半");
  assert.equal(origLabel(game("patching", "hide", 5)), "原來的樣子與聲音：不見了");
});

test("b: origLabel for variant peg", () => {
  assert.equal(origLabel(game("patching", "peg", 1)), "原來的木頭：大部分");
  assert.equal(origLabel(game("patching", "peg", 3)), "原來的木頭：不到一半");
  assert.equal(origLabel(game("patching", "peg", 4)), "原來的木頭：只剩一點");
  assert.equal(origLabel(game("ended", "peg", 5)), "原來的木頭：不見了");
});

test("b: origLabel for variant null", () => {
  assert.equal(origLabel(game("intact", null, 0)), "原來的鼓：完整");
  assert.equal(origLabel(game("cracked", null, 3)), "原來的鼓：不到一半");
  assert.equal(origLabel(game("cracked", null, 4)), "原來的鼓：只剩一點");
});

test("b: origLabel clamps patches above MAX_PATCHES (5) to the last word", () => {
  assert.equal(origLabel(game("ended", "hide", 6)), "原來的樣子與聲音：不見了");
  assert.equal(origLabel(game("ended", "hide", 99)), "原來的樣子與聲音：不見了");
  assert.equal(origLabel(game("ended", "peg", 6)), "原來的木頭：不見了");
  assert.equal(origLabel(game("ended", "peg", 99)), "原來的木頭：不見了");
  assert.equal(origLabel(game("ended", null, 6)), "原來的鼓：不見了");
  assert.equal(origLabel(game("cracked", null, 99)), "原來的鼓：不見了");
});

// ---- c. origPercent ----------------------------------------------------------
// originalRatio = round((1 - min(patches, 5) / 5) * 100) / 100, so the percent is
// 100, 80, 60, 40, 20, 0 for patches 0..5 and stays 0 above 5.

test("c: origPercent writes out the exact percent for each patch count", () => {
  assert.equal(origPercent(game("intact", null, 0)), 100);
  assert.equal(origPercent(game("cracked", "peg", 1)), 80);
  assert.equal(origPercent(game("patching", "peg", 2)), 60);
  assert.equal(origPercent(game("patching", "hide", 3)), 40);
  assert.equal(origPercent(game("patching", "hide", 4)), 20);
  assert.equal(origPercent(game("ended", "peg", 5)), 0);
  assert.equal(origPercent(game("ended", "hide", 5)), 0);
});

test("c: origPercent clamps patches above MAX_PATCHES (5) to 0", () => {
  assert.equal(origPercent(game("ended", "peg", 6)), 0);
  assert.equal(origPercent(game("ended", "hide", 99)), 0);
});

// ---- d. strikeCaption ----------------------------------------------------------

test("d: strikeCaption intact (soundOn does not change it)", () => {
  const prev = game("intact", null, 0);
  const g = game("intact", null, 0);
  assert.equal(strikeCaption(prev, g, true), "敲了一下，鼓還完整。再敲一下看看。");
  assert.equal(strikeCaption(prev, g, false), "敲了一下，鼓還完整。再敲一下看看。");
  assert.equal(strikeCaption(game("cracked", "peg", 0), game("intact", "peg", 0), false), "敲了一下，鼓還完整。再敲一下看看。");
});

test("d: strikeCaption prev intact -> cracked with variant null", () => {
  const prev = game("intact", null, 0);
  const g = game("cracked", null, 0);
  assert.equal(strikeCaption(prev, g, true), "鼓面裂開了（裂紋是示意）。選木楔或牛皮來補。");
  assert.equal(strikeCaption(prev, g, false), "鼓面裂開了（裂紋是示意）。選木楔或牛皮來補。");
});

test("d: strikeCaption prev intact -> cracked with a variant uses the other hint", () => {
  const prev = game("intact", null, 0);
  assert.equal(strikeCaption(prev, game("cracked", "peg", 0), true), "鼓面裂開了（裂紋是示意）。點裂縫，或按下方材料補上。");
  assert.equal(strikeCaption(prev, game("cracked", "peg", 0), false), "鼓面裂開了（裂紋是示意）。點裂縫，或按下方材料補上。");
  // The intact->cracked branch precedes the hide branch, so a hide line newly cracked
  // from intact gets this caption, not the hide tone caption.
  assert.equal(strikeCaption(prev, game("cracked", "hide", 0), true), "鼓面裂開了（裂紋是示意）。點裂縫，或按下方材料補上。");
  assert.equal(strikeCaption(prev, game("cracked", "hide", 0), false), "鼓面裂開了（裂紋是示意）。點裂縫，或按下方材料補上。");
});

test("d: strikeCaption hide with soundOn true and false", () => {
  const prev = game("cracked", "hide", 1);
  const g = game("patching", "hide", 2);
  assert.equal(strikeCaption(prev, g, true), "敲了一下。鼓聲：更悶（現代示意，非古代鼓聲重建）。");
  assert.equal(strikeCaption(prev, g, false), "敲了一下。鼓聲：更悶（現代示意，非古代鼓聲重建；聲音關閉中，只顯示文字）。");
});

test("d: strikeCaption hide tone for each patch count, soundOn true", () => {
  const prev = game("patching", "hide", 0);
  assert.equal(strikeCaption(prev, game("patching", "hide", 0), true), "敲了一下。鼓聲：清亮，有共鳴（現代示意，非古代鼓聲重建）。");
  assert.equal(strikeCaption(prev, game("patching", "hide", 1), true), "敲了一下。鼓聲：略悶（現代示意，非古代鼓聲重建）。");
  assert.equal(strikeCaption(prev, game("patching", "hide", 3), true), "敲了一下。鼓聲：悶（現代示意，非古代鼓聲重建）。");
  assert.equal(strikeCaption(prev, game("patching", "hide", 4), true), "敲了一下。鼓聲：很悶，很短（現代示意，非古代鼓聲重建）。");
  assert.equal(strikeCaption(prev, game("ended", "hide", 5), true), "敲了一下。鼓聲：不見了，只剩一點木頭輕響（現代示意，非古代鼓聲重建）。");
});

test("d: strikeCaption hide clamps patches above MAX_PATCHES (5) to the last tone", () => {
  const prev = game("patching", "hide", 4);
  assert.equal(strikeCaption(prev, game("ended", "hide", 6), true), "敲了一下。鼓聲：不見了，只剩一點木頭輕響（現代示意，非古代鼓聲重建）。");
  assert.equal(strikeCaption(prev, game("patching", "hide", 99), true), "敲了一下。鼓聲：不見了，只剩一點木頭輕響（現代示意，非古代鼓聲重建）。");
  assert.equal(strikeCaption(prev, game("patching", "hide", 6), false), "敲了一下。鼓聲：不見了，只剩一點木頭輕響（現代示意，非古代鼓聲重建；聲音關閉中，只顯示文字）。");
  assert.equal(strikeCaption(prev, game("ended", "hide", 99), false), "敲了一下。鼓聲：不見了，只剩一點木頭輕響（現代示意，非古代鼓聲重建；聲音關閉中，只顯示文字）。");
});

test("d: strikeCaption peg patching with soundOn true and false", () => {
  const prev = game("patching", "peg", 2);
  const g = game("patching", "peg", 3);
  assert.equal(strikeCaption(prev, g, true), "敲了一下，鼓面有裂。聲音是現代示意，非古代鼓聲重建。點裂縫，或按下方材料補上。");
  assert.equal(strikeCaption(prev, g, false), "敲了一下，鼓面有裂。聲音關閉中。點裂縫，或按下方材料補上。");
});

test("d: strikeCaption peg ended with soundOn true and false", () => {
  const prev = game("patching", "peg", 4);
  const g = game("ended", "peg", 5);
  assert.equal(strikeCaption(prev, g, true), "敲了一下。聲音是現代示意，非古代鼓聲重建。");
  assert.equal(strikeCaption(prev, g, false), "敲了一下。聲音關閉中。");
});

test("d: strikeCaption non-hide, non-ended with variant null keeps the choose-material hint", () => {
  const prev = game("cracked", null, 0);
  const g = game("cracked", null, 0);
  assert.equal(strikeCaption(prev, g, true), "敲了一下，鼓面有裂。聲音是現代示意，非古代鼓聲重建。選木楔或牛皮來補。");
  assert.equal(strikeCaption(prev, g, false), "敲了一下，鼓面有裂。聲音關閉中。選木楔或牛皮來補。");
});

// ---- e. patchCaption -----------------------------------------------------------

test("e: patchCaption peg ended", () => {
  assert.equal(patchCaption(game("ended", "peg", 5)), "最後一處也換成木楔：原來的木頭不見了，只剩木楔的組合。");
});

test("e: patchCaption peg patching (patch count in the text)", () => {
  assert.equal(patchCaption(game("patching", "peg", 1)), "補上木楔（已補 1 處）。原來的木頭少了一些。");
  assert.equal(patchCaption(game("patching", "peg", 3)), "補上木楔（已補 3 處）。原來的木頭少了一些。");
});

test("e: patchCaption hide ended", () => {
  assert.equal(patchCaption(game("ended", "hide", 5)), "牛皮剝落了，只剩聚木。鼓聲也不見了（示意）。");
});

test("e: patchCaption hide patching (patch count in the text)", () => {
  assert.equal(patchCaption(game("patching", "hide", 2)), "纏上牛皮（已補 2 處）。原有的美聲不再（示意）。");
  assert.equal(patchCaption(game("patching", "hide", 4)), "纏上牛皮（已補 4 處）。原有的美聲不再（示意）。");
});

// ---- f. switchCaption ----------------------------------------------------------

test("f: switchCaption with prevVariant null returns the empty string", () => {
  assert.equal(switchCaption(null, game("cracked", "peg", 0)), "");
  assert.equal(switchCaption(null, game("cracked", "hide", 0)), "");
});

test("f: switchCaption with prevVariant set names the new variant", () => {
  assert.equal(
    switchCaption("hide", game("cracked", "peg", 0)),
    "換成木楔線，重新從裂開的鼓開始。這是另一個版本的細節，不是同一次事件的下一步。",
  );
  assert.equal(
    switchCaption("peg", game("cracked", "hide", 0)),
    "換成牛皮線，重新從裂開的鼓開始。這是另一個版本的細節，不是同一次事件的下一步。",
  );
});
