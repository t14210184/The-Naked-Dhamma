import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, KEYS, WITNESSES, allSeen, countSeen, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/sigala.mjs";

const bow = (key) => ({ type: "BOW", key });
const choose = (witness) => ({ type: "CHOOSE_WITNESS", witness });
const rest = () => ({ type: "REST" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allSeen(game) is true only when all six keys are seen in the CURRENT witness.

test("allSeen is false for the initial game and after five bows", () => {
  assert.strictEqual(allSeen(initialGame()), false);
  assert.strictEqual(allSeen(run(KEYS.slice(0, 5).map(bow))), false);
  assert.strictEqual(countSeen(run(KEYS.slice(0, 5).map(bow))), 5);
});

test("allSeen is true after bowing to all six, in either order, and stays true after REST", () => {
  assert.strictEqual(allSeen(run(KEYS.map(bow))), true);
  assert.strictEqual(allSeen(run([...KEYS].reverse().map(bow))), true);
  assert.strictEqual(allSeen(run([...KEYS.map(bow), rest()])), true);
  assert.strictEqual(allSeen(run([bow("parent"), rest(), ...KEYS.slice(1).map(bow)])), true);
});

test("allSeen follows the current witness only: switching away and back", () => {
  const done = run(KEYS.map(bow));
  assert.strictEqual(allSeen(reduceGame(done, choose("E22-DA16"))), false, "DA16 starts empty");
  assert.strictEqual(allSeen(reduceGame(done, choose("E22-MA135"))), false, "MA135 starts empty");
  assert.strictEqual(allSeen(reduceGame(reduceGame(done, choose("E22-DA16")), choose("E22-DN31"))), true, "DN31 is still complete on return");
  assert.strictEqual(countSeen(done, "E22-DA16"), 0);
  assert.strictEqual(countSeen(done, "E22-MA135"), 0);
});

// b. toneFor(game): complete exact object per bowed state, and null otherwise.

test("toneFor returns the exact object for a bowed game, naming the shown witness", () => {
  assert.deepEqual(toneFor(run([bow("parent")])), { kind: "bow", key: "parent", witness: "E22-DN31", seconds: 0.35, gain: 0.06 });
  assert.deepEqual(toneFor(run([bow("friend"), choose("E22-MA135")])), { kind: "bow", key: "friend", witness: "E22-MA135", seconds: 0.35, gain: 0.06 });
  assert.deepEqual(toneFor(run([bow("practitioner"), choose("E22-DA16")])), { kind: "bow", key: "practitioner", witness: "E22-DA16", seconds: 0.35, gain: 0.06 });
});

test("toneFor returns null for the initial game and after REST", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([bow("teacher"), rest()])), null);
});

// c. GAME_EVENTS, WITNESSES and KEYS are frozen with exact contents.

test("GAME_EVENTS, WITNESSES and KEYS are frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["BOW", "CHOOSE_WITNESS", "REST"]);
  assert.strictEqual(Object.isFrozen(WITNESSES), true);
  assert.deepEqual(WITNESSES, ["E22-DN31", "E22-DA16", "E22-MA135"]);
  assert.strictEqual(Object.isFrozen(KEYS), true);
  assert.deepEqual(KEYS, ["parent", "teacher", "spouse", "friend", "worker", "practitioner"]);
});

// d. outcome: the bowed key, or null at the centre.

test("outcome is the bowed key and null otherwise", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([bow("spouse")])), "spouse");
  assert.strictEqual(outcome(run([bow("spouse"), choose("E22-MA135")])), "spouse", "the relationship key survives a witness switch");
  assert.strictEqual(outcome(run([bow("spouse"), rest()])), null);
});
