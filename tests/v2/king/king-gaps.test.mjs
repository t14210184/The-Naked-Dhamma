import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, TRACKS, bothSeparated, initialGame, reduceGame, toneFor } from "../../../runtime/stages/king.mjs";

const separate = (track) => ({ type: "SEPARATE", card: track, into: track });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothSeparated(game) is true only when BOTH separated.wish and separated.fruit are true.

test("bothSeparated is false for the initial game", () => {
  assert.strictEqual(bothSeparated(initialGame()), false);
});

test("bothSeparated is false after separating only the wish card", () => {
  assert.strictEqual(bothSeparated(run([separate("wish")])), false);
});

test("bothSeparated is false after separating only the fruit card", () => {
  assert.strictEqual(bothSeparated(run([separate("fruit")])), false);
});

test("bothSeparated is true after wish, then fruit", () => {
  assert.strictEqual(bothSeparated(run([separate("wish"), separate("fruit")])), true);
  assert.strictEqual(bothSeparated(run([separate("wish"), retry(), separate("fruit")])), true);
});

test("bothSeparated is true after fruit, then wish", () => {
  assert.strictEqual(bothSeparated(run([separate("fruit"), separate("wish")])), true);
  assert.strictEqual(bothSeparated(run([separate("fruit"), retry(), separate("wish")])), true);
});

test("bothSeparated is still true after RETRY once both cards have been separated", () => {
  assert.strictEqual(bothSeparated(run([separate("wish"), separate("fruit"), retry()])), true);
  assert.strictEqual(bothSeparated(run([separate("fruit"), separate("wish"), retry()])), true);
  assert.strictEqual(bothSeparated(run([separate("wish"), retry(), separate("fruit"), retry()])), true);
  assert.strictEqual(bothSeparated(run([separate("fruit"), retry(), separate("wish"), retry()])), true);
});

// b. toneFor(game): complete exact object per track, and null for the initial game.

test("toneFor returns the exact object for a wish game", () => {
  assert.deepEqual(toneFor(run([separate("wish")])), {
    kind: "separate",
    track: "wish",
    seconds: 0.4,
    lowpass: 1000,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a fruit game", () => {
  assert.deepEqual(toneFor(run([separate("fruit")])), {
    kind: "separate",
    track: "fruit",
    seconds: 0.55,
    lowpass: 800,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS and TRACKS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["SEPARATE", "RETRY"]);
});

test("TRACKS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(TRACKS), true);
  assert.deepEqual(TRACKS, ["wish", "fruit"]);
});

// d. a cross-track SEPARATE (merged answer) is always the same object back.

test("cross-track placement is a no-op for every starting state", () => {
  const starts = [initialGame(), run([separate("wish")]), run([separate("fruit")]), run([separate("wish"), separate("fruit")])];
  for (const g of starts) {
    assert.strictEqual(reduceGame(g, { type: "SEPARATE", card: "wish", into: "fruit" }), g);
    assert.strictEqual(reduceGame(g, { type: "SEPARATE", card: "fruit", into: "wish" }), g);
    assert.strictEqual(reduceGame(g, { type: "SEPARATE", card: "wish", into: "sea" }), g);
    assert.strictEqual(reduceGame(g, { type: "SEPARATE", card: null, into: "wish" }), g);
  }
});
