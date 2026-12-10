import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, QUESTION_KEYS, allOpened, allTried, initialGame, isOpened, nextQuestion, openedCount, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vaccha.mjs";

const ask = (question) => ({ type: "ASK", question });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const inOrder = QUESTION_KEYS.map(ask);

// a. allTried / allOpened are true only when every question has been opened in successive order.

test("allTried and allOpened are false for the initial game", () => {
  assert.strictEqual(allTried(initialGame()), false);
  assert.strictEqual(allOpened(initialGame()), false);
});

test("allTried and allOpened are false after opening only some questions", () => {
  assert.strictEqual(allTried(run([ask("monks")])), false);
  assert.strictEqual(allTried(run(QUESTION_KEYS.slice(0, 5).map(ask))), false);
  assert.strictEqual(allOpened(run(QUESTION_KEYS.slice(0, 5).map(ask))), false);
});

test("allTried and allOpened are true after opening every question in successive order", () => {
  assert.strictEqual(allTried(run(inOrder)), true);
  assert.strictEqual(allOpened(run(inOrder)), true);
});

test("opening questions out of successive order never reaches allTried", () => {
  assert.strictEqual(allTried(run([...QUESTION_KEYS].reverse().map(ask))), false);
  assert.strictEqual(allOpened(run([ask("nuns"), ask("monks")])), false);
});

test("allTried stays true after RETRY once every question has been tried", () => {
  assert.strictEqual(allTried(run([...inOrder, retry()])), true);
  assert.strictEqual(allTried(run([ask("monks"), retry(), ...inOrder])), true);
});

test("allOpened tracks the open stations now, not history", () => {
  const g = run(inOrder);
  assert.strictEqual(allOpened(g), true);
  const after = reduceGame(g, retry());
  assert.strictEqual(allOpened(after), false);
  assert.strictEqual(openedCount(after), QUESTION_KEYS.length - 1);
  assert.strictEqual(triedCount(after), QUESTION_KEYS.length);
});

// b. toneFor(game): complete exact object per front question, null otherwise.

test("toneFor returns the exact object for the first question", () => {
  assert.deepEqual(toneFor(run([ask("monks")])), {
    kind: "ask", question: "monks", seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true,
  });
});

test("toneFor returns the exact object for the last question", () => {
  assert.deepEqual(toneFor(run(inOrder)), {
    kind: "ask", question: "laywomen-house", seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true,
  });
});

test("toneFor returns null for the initial game and after a retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([ask("monks"), retry()])), null);
  assert.strictEqual(toneFor(null), null);
});

// c. GAME_EVENTS and QUESTION_KEYS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["ASK", "RETRY"]);
});

test("QUESTION_KEYS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(QUESTION_KEYS), true);
  assert.deepEqual(QUESTION_KEYS, ["monks", "nuns", "laymen-celibate", "laywomen-celibate", "laymen-house", "laywomen-house"]);
});

// d. outcome / nextQuestion / isOpened: exact values, null/false when nothing is in front or unknown.

test("outcome is the front question, and null after a retry", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([ask("monks"), ask("nuns")])), "nuns");
  assert.strictEqual(outcome(run([ask("monks"), retry()])), null);
});

test("nextQuestion walks the successive order and is null only at the end", () => {
  assert.strictEqual(nextQuestion(initialGame()), "monks");
  assert.strictEqual(nextQuestion(run([ask("monks")])), "nuns");
  assert.strictEqual(nextQuestion(run(QUESTION_KEYS.slice(0, 5).map(ask))), "laywomen-house");
  assert.strictEqual(nextQuestion(run(inOrder)), null);
  assert.strictEqual(nextQuestion(run([...inOrder, retry()])), "laywomen-house", "retry makes the last question next again");
});

test("isOpened is true only for questions currently open", () => {
  const g = run([ask("monks"), ask("nuns"), retry()]);
  assert.strictEqual(isOpened(g, "monks"), true);
  assert.strictEqual(isOpened(g, "nuns"), false);
  assert.strictEqual(isOpened(g, "sea"), false);
  assert.strictEqual(isOpened(g, null), false);
});
