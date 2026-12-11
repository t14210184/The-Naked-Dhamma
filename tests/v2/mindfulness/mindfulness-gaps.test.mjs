import test from "node:test";
import assert from "node:assert/strict";
import { CARD_IDS, GAME_EVENTS, allTurned, initialGame, reduceGame, toneFor, turnedCount } from "../../../runtime/stages/mindfulness.mjs";

const turn = (card) => ({ type: "TURN", card });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTurned(game) is true only when ALL FOUR turned flags are true.

test("allTurned is false for the initial game and after turning one, two or three cards", () => {
  assert.strictEqual(allTurned(initialGame()), false);
  assert.strictEqual(allTurned(run([turn("body")])), false);
  assert.strictEqual(allTurned(run([turn("body"), turn("feeling")])), false);
  assert.strictEqual(allTurned(run([turn("body"), turn("feeling"), turn("mind")])), false);
  assert.strictEqual(allTurned(run([turn("dhamma"), turn("mind"), turn("feeling")])), false);
});

test("allTurned is true only after each of the four cards has been turned", () => {
  for (const order of [
    ["body", "feeling", "mind", "dhamma"],
    ["dhamma", "mind", "feeling", "body"],
    ["mind", "body", "dhamma", "feeling"],
  ]) {
    const g = run(order.map(turn));
    assert.strictEqual(allTurned(g), true, order.join(","));
    assert.strictEqual(turnedCount(g), 4);
  }
});

test("allTurned stays true after RETRY once all four cards have been turned", () => {
  assert.strictEqual(allTurned(run([turn("body"), turn("feeling"), turn("mind"), turn("dhamma"), retry()])), true);
  assert.strictEqual(allTurned(run([turn("body"), turn("feeling"), turn("mind"), turn("dhamma"), retry(), turn("body")])), true);
});

// b. toneFor(game): complete exact object per card, and null when nothing is face-up.

test("toneFor returns the exact object for each card", () => {
  assert.deepEqual(toneFor(run([turn("body")])), { kind: "turn", card: "body", seconds: 0.4, lowpass: 1200, gain: 0.1, soft: true });
  assert.deepEqual(toneFor(run([turn("feeling")])), { kind: "turn", card: "feeling", seconds: 0.45, lowpass: 1100, gain: 0.1, soft: true });
  assert.deepEqual(toneFor(run([turn("mind")])), { kind: "turn", card: "mind", seconds: 0.5, lowpass: 1000, gain: 0.1, soft: true });
  assert.deepEqual(toneFor(run([turn("dhamma")])), { kind: "turn", card: "dhamma", seconds: 0.55, lowpass: 900, gain: 0.1, soft: true });
});

test("toneFor returns null for the initial game and after RETRY", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([turn("body"), retry()])), null);
});

// c. GAME_EVENTS and CARD_IDS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["TURN", "RETRY"]);
});

test("CARD_IDS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(CARD_IDS), true);
  assert.deepEqual(CARD_IDS, ["body", "feeling", "mind", "dhamma"]);
});

// d. an invalid TURN (unknown card) is always the same object back, from every starting state.

test("invalid TURN is a no-op for every starting state", () => {
  const starts = [initialGame(), run([turn("body")]), run([turn("body"), turn("dhamma")]), run(["body", "feeling", "mind", "dhamma"].map(turn))];
  for (const g of starts) {
    assert.strictEqual(reduceGame(g, { type: "TURN", card: "sea" }), g);
    assert.strictEqual(reduceGame(g, { type: "TURN", card: null }), g);
    assert.strictEqual(reduceGame(g, { type: "TURN" }), g);
    assert.strictEqual(reduceGame(g, { type: "READ_OPEN", id: "body" }), g);
  }
});

// e. turning one card at a time: the front card is always the most recently turned one (or null after RETRY).

test("front is always the last turned card; RETRY clears only the front", () => {
  const g = run([turn("body"), turn("mind"), turn("feeling")]);
  assert.equal(g.front, "feeling");
  assert.equal(reduceGame(g, retry()).front, null);
  assert.equal(turnedCount(reduceGame(g, retry())), 3);
});
