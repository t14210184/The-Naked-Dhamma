import test from "node:test";
import assert from "node:assert/strict";
import { normalizeForScan, scanForbidden, checkMerged, PRODUCT_FORBIDDEN } from "../../../scripts/build-v2.mjs";

function assertThrowsExact(fn, message) {
  let caught;
  try {
    fn();
  } catch (err) {
    caught = err;
  }
  assert.ok(caught instanceof Error, `expected error: ${message}`);
  assert.equal(caught.message, message);
}

test("a: normalizeForScan strips U+200F (top of the U+200B-U+200F range)", () => {
  assert.equal(normalizeForScan("四\u200F十里"), "四十里");
  assertThrowsExact(
    () => scanForbidden("四\u200F十里", "t"),
    "forbidden term 「四十里」 in t",
  );
});

test("b: scanForbidden checks the raw text before tags are stripped", () => {
  assertThrowsExact(
    () => scanForbidden('<img alt="四十里">', "t"),
    "forbidden term 「四十里」 in t",
  );
});

test("c: custom terms are compared case-insensitively", () => {
  assertThrowsExact(
    () => scanForbidden("STREAK", "t", ["Streak"]),
    "forbidden term 「Streak」 in t",
  );
});

test("d: PRODUCT_FORBIDDEN is exactly the specified list and every term is refused", () => {
  const expected = ["分數", "得分", "積分", "星等", "星星", "徽章", "成就", "排行", "排名", "連續登入", "每日任務", "倒數", "計時", "限時", "分析追蹤", "leaderboard", "scoreboard", "streak", "countdown"];
  assert.deepEqual([...PRODUCT_FORBIDDEN], expected);
  for (const w of expected) {
    assertThrowsExact(
      () => scanForbidden("前" + w + "後", "p", PRODUCT_FORBIDDEN),
      `forbidden term 「${w}」 in p`,
    );
  }
});

test("e: checkMerged splits sentences on newline and 。！？", () => {
  const separated = [
    "先補木楔\n牛皮纏鼓",
    "先補木楔！牛皮纏鼓",
    "先補木楔？牛皮纏鼓",
    "先補木楔。牛皮纏鼓",
  ];
  for (const text of separated) {
    assert.doesNotThrow(() => checkMerged(text, "L"));
  }
});

test("f: checkMerged requires a sequence word", () => {
  assert.doesNotThrow(() => checkMerged("木楔和牛皮都是補鼓的材料。", "L"));
});

test("g1: checkMerged refuses a sentence with only 先 as the sequence word", () => {
  assertThrowsExact(
    () => checkMerged("先用木楔，牛皮纏鼓", "L"),
    "two repair lines read as one event in L: 「先用木楔，牛皮纏鼓」",
  );
});

test("g2: checkMerged refuses a sentence with only 改纏 as the sequence word", () => {
  assertThrowsExact(
    () => checkMerged("木楔斷了改纏牛皮", "L"),
    "two repair lines read as one event in L: 「木楔斷了改纏牛皮」",
  );
});

test("h1: checkMerged is excused by 不同 alone", () => {
  assert.doesNotThrow(() => checkMerged("先說木楔，牛皮是不同的補法", "L"));
});

test("h2: checkMerged is excused by 兩本 alone", () => {
  assert.doesNotThrow(() => checkMerged("先讀木楔，再讀牛皮，這是兩本", "L"));
});

test("h3: checkMerged is excused by 不是", () => {
  assert.doesNotThrow(() => checkMerged("先補木楔不是後來改纏牛皮", "L"));
});

test("i: checkMerged refuses the same-event claim unless excused by 並非", () => {
  assertThrowsExact(
    () => checkMerged("木楔與牛皮其實是同一個故事", "L"),
    "claims the two lines are the same event in L",
  );
  assert.doesNotThrow(() => checkMerged("木楔與牛皮並非同一個故事", "L"));
});
