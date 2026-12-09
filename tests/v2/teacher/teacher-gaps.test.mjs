import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, PERIODS, allNoted, countNoted, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/teacher.mjs";

const observe = (period) => ({ type: "OBSERVE", period });
const rest = () => ({ type: "REST" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// allNoted / countNoted: true/count 3 only when all three periods are noted.

test("countNoted is 0 for the initial game and allNoted is false", () => {
  assert.strictEqual(countNoted(initialGame()), 0);
  assert.strictEqual(allNoted(initialGame()), false);
});

test("countNoted counts each noted period once, however often repeated", () => {
  assert.strictEqual(countNoted(run([observe("early")])), 1);
  assert.strictEqual(countNoted(run([observe("early"), rest(), observe("early")])), 1);
  assert.strictEqual(countNoted(run([observe("middle"), observe("late")])), 2);
  assert.strictEqual(allNoted(run([observe("middle"), observe("late")])), false);
});

test("allNoted is true after all three periods in any order, and stays true after REST", () => {
  assert.strictEqual(allNoted(run([observe("early"), observe("middle"), observe("late")])), true);
  assert.strictEqual(allNoted(run([observe("late"), observe("early"), observe("middle")])), true);
  assert.strictEqual(allNoted(run([observe("early"), observe("middle"), observe("late"), rest()])), true);
  assert.strictEqual(countNoted(run([observe("early"), observe("middle"), observe("late"), rest()])), 3);
});

// toneFor(game): complete exact object per period, and null when resting / initial.

test("toneFor returns the exact object for each period", () => {
  for (const p of PERIODS) {
    assert.deepEqual(toneFor(run([observe(p)])), { kind: "note", period: p, seconds: 0.2, freq: 520, gain: 0.05 });
  }
});

test("toneFor returns null for the initial game and after REST", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([observe("early"), rest()])), null);
});

// GAME_EVENTS and PERIODS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["OBSERVE", "REST"]);
});

test("PERIODS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(PERIODS), true);
  assert.deepEqual(PERIODS, ["early", "middle", "late"]);
});

// outcome: exact per period, null when resting.

test("outcome is noted:<period> while observing, null otherwise", () => {
  for (const p of PERIODS) assert.strictEqual(outcome(run([observe(p)])), `noted:${p}`);
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([observe("late"), rest()])), null);
});
