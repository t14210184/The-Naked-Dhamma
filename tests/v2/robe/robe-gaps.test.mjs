import test from "node:test";
import assert from "node:assert/strict";
import { DESTINATIONS, GAME_EVENTS, bothTried, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/robe.mjs";

const offer = (to) => ({ type: "OFFER", to });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothTried(game) is true only when BOTH tried.person and tried.sangha are true.

test("bothTried is false for the initial game", () => {
  assert.strictEqual(bothTried(initialGame()), false);
});

test("bothTried is false after offering only toward the person", () => {
  assert.strictEqual(bothTried(run([offer("person")])), false);
});

test("bothTried is false after offering only toward the sangha", () => {
  assert.strictEqual(bothTried(run([offer("sangha")])), false);
});

test("bothTried is true after offering toward the person, then the sangha", () => {
  assert.strictEqual(bothTried(run([offer("person"), offer("sangha")])), true);
  assert.strictEqual(bothTried(run([offer("person"), retry(), offer("sangha")])), true);
});

test("bothTried is true after offering toward the sangha, then the person", () => {
  assert.strictEqual(bothTried(run([offer("sangha"), offer("person")])), true);
  assert.strictEqual(bothTried(run([offer("sangha"), retry(), offer("person")])), true);
});

test("bothTried is still true after RETRY once both directions have been tried", () => {
  assert.strictEqual(bothTried(run([offer("person"), offer("sangha"), retry()])), true);
  assert.strictEqual(bothTried(run([offer("sangha"), offer("person"), retry()])), true);
  assert.strictEqual(bothTried(run([offer("person"), retry(), offer("sangha"), retry()])), true);
});

// b. toneFor(game): complete exact object per direction, and null for the initial game.

test("toneFor returns the exact object for a person game", () => {
  assert.deepEqual(toneFor(run([offer("person")])), {
    kind: "offer",
    recipient: "person",
    seconds: 0.5,
    lowpass: 1200,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a sangha game", () => {
  assert.deepEqual(toneFor(run([offer("sangha")])), {
    kind: "offer",
    recipient: "sangha",
    seconds: 0.8,
    lowpass: 900,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS and DESTINATIONS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["OFFER", "RETRY"]);
});

test("DESTINATIONS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(DESTINATIONS), true);
  assert.deepEqual(DESTINATIONS, ["person", "sangha"]);
});

// d. outcome: exact values for both directions, null for the initial game.

test("outcome has exact values for person and sangha", () => {
  assert.strictEqual(outcome(run([offer("person")])), "person");
  assert.strictEqual(outcome(run([offer("sangha")])), "sangha");
});

test("outcome is null for the initial game and after retry", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([offer("person"), retry()])), null);
});
