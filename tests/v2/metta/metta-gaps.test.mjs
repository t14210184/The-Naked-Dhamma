import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, LENGTH_UNITS, VIEWS, bothSeen, initialGame, lengthOf, reduceGame, toneFor } from "../../../runtime/stages/metta.mjs";

const show = (into) => ({ type: "SHOW", into });
const clear = () => ({ type: "CLEAR" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothSeen(game) is true only when BOTH seen.gift and seen.metta are true.

test("bothSeen is false for the initial game", () => {
  assert.strictEqual(bothSeen(initialGame()), false);
});

test("bothSeen is false after showing only the gift bar", () => {
  assert.strictEqual(bothSeen(run([show("gift")])), false);
});

test("bothSeen is false after showing only the metta bar", () => {
  assert.strictEqual(bothSeen(run([show("metta")])), false);
});

test("bothSeen is true after showing gift, then metta", () => {
  assert.strictEqual(bothSeen(run([show("gift"), show("metta")])), true);
  assert.strictEqual(bothSeen(run([show("gift"), clear(), show("metta")])), true);
});

test("bothSeen is true after showing metta, then gift", () => {
  assert.strictEqual(bothSeen(run([show("metta"), show("gift")])), true);
  assert.strictEqual(bothSeen(run([show("metta"), clear(), show("gift")])), true);
});

test("bothSeen is still true after CLEAR once both bars have been seen", () => {
  assert.strictEqual(bothSeen(run([show("gift"), show("metta"), clear()])), true);
  assert.strictEqual(bothSeen(run([show("metta"), show("gift"), clear()])), true);
  assert.strictEqual(bothSeen(run([show("gift"), clear(), show("metta"), clear()])), true);
  assert.strictEqual(bothSeen(run([show("metta"), clear(), show("gift"), clear()])), true);
});

// b. toneFor(game): complete exact object per view, and null for the initial game.

test("toneFor returns the exact object for a gift game", () => {
  assert.deepEqual(toneFor(run([show("gift")])), {
    kind: "show",
    view: "gift",
    seconds: 0.5,
    lowpass: 1200,
    gain: 0.1,
    plink: false,
  });
});

test("toneFor returns the exact object for a metta game", () => {
  assert.deepEqual(toneFor(run([show("metta")])), {
    kind: "show",
    view: "metta",
    seconds: 0.25,
    lowpass: 1600,
    gain: 0.08,
    plink: false,
  });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS, VIEWS and LENGTH_UNITS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["SHOW", "CLEAR"]);
});

test("VIEWS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(VIEWS), true);
  assert.deepEqual(VIEWS, ["gift", "metta"]);
});

test("LENGTH_UNITS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(LENGTH_UNITS), true);
  assert.deepEqual(LENGTH_UNITS, { gift: 90, metta: 3 });
});

// d. lengthOf: exact values for gift and metta, null for unknown and for null.

test("lengthOf has exact values for gift and metta", () => {
  assert.strictEqual(lengthOf("gift"), 90);
  assert.strictEqual(lengthOf("metta"), 3);
});

test("lengthOf is null for an unknown view", () => {
  assert.strictEqual(lengthOf("sea"), null);
});

test("lengthOf is null for null", () => {
  assert.strictEqual(lengthOf(null), null);
});
