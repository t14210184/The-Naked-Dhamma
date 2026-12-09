import test from "node:test";
import assert from "node:assert/strict";
import { COURSE_KEYS, GAME_EVENTS, GROUP_LABEL, GROUP_OF, GROUPS, allPlaced, anyPlaced, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/ten-deeds.mjs";

const place = (card) => ({ type: "PLACE", card, into: GROUP_OF[card] });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allPlaced(game) is true only when every one of the ten cards is placed.

test("allPlaced is false for the initial game and after placing only some cards", () => {
  assert.strictEqual(allPlaced(initialGame()), false);
  assert.strictEqual(allPlaced(run([place("kill")])), false);
  assert.strictEqual(allPlaced(run(COURSE_KEYS.slice(0, 9).map(place))), false);
});

test("allPlaced is true only after all ten cards are placed, in any order", () => {
  assert.strictEqual(allPlaced(run(COURSE_KEYS.map(place))), true);
  assert.strictEqual(allPlaced(run([...COURSE_KEYS].reverse().map(place))), true);
  assert.strictEqual(allPlaced(run([...COURSE_KEYS.slice(5), ...COURSE_KEYS.slice(0, 5)].map(place))), true);
});

test("allPlaced stays true after RETRY once every card has been placed", () => {
  assert.strictEqual(allPlaced(run([...COURSE_KEYS.map(place), { type: "RETRY" }])), true);
  assert.strictEqual(allPlaced(run([...COURSE_KEYS.map(place), { type: "RETRY" }, place("kill")])), true);
});

test("anyPlaced distinguishes the untouched game from a partially placed one", () => {
  assert.strictEqual(anyPlaced(initialGame()), false);
  assert.strictEqual(anyPlaced(run([place("idle")])), true);
  assert.strictEqual(anyPlaced(run([place("idle"), { type: "RETRY" }])), true);
});

// b. toneFor(game): complete exact object per tray group, and null with nothing in front.

test("toneFor returns the exact object for a body-group card in front", () => {
  assert.deepEqual(toneFor(run([place("kill")])), {
    kind: "place",
    group: "body",
    seconds: 0.4,
    lowpass: 1200,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact objects for the speech and mind groups", () => {
  assert.deepEqual(toneFor(run([place("lie")])), {
    kind: "place",
    group: "speech",
    seconds: 0.5,
    lowpass: 1000,
    gain: 0.1,
    soft: true,
  });
  assert.deepEqual(toneFor(run([place("view")])), {
    kind: "place",
    group: "mind",
    seconds: 0.55,
    lowpass: 800,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game and after RETRY", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([place("kill"), { type: "RETRY" }])), null);
});

// c. GAME_EVENTS, GROUPS, COURSE_KEYS, GROUP_OF and GROUP_LABEL are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["PLACE", "RETRY"]);
});

test("GROUPS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GROUPS), true);
  assert.deepEqual(GROUPS, ["body", "speech", "mind"]);
});

test("COURSE_KEYS is frozen with exact contents in registry order", () => {
  assert.strictEqual(Object.isFrozen(COURSE_KEYS), true);
  assert.deepEqual(COURSE_KEYS, ["kill", "steal", "sexual", "lie", "divide", "harsh", "idle", "covet", "illwill", "view"]);
});

test("GROUP_OF is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GROUP_OF), true);
  assert.deepEqual(GROUP_OF, {
    kill: "body", steal: "body", sexual: "body",
    lie: "speech", divide: "speech", harsh: "speech", idle: "speech",
    covet: "mind", illwill: "mind", view: "mind",
  });
});

test("GROUP_LABEL is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GROUP_LABEL), true);
  assert.deepEqual(GROUP_LABEL, { body: "身", speech: "語", mind: "意" });
});

// d. outcome: exact front key for every course, and null for null front.

test("outcome is the exact front key for every course", () => {
  for (const key of COURSE_KEYS) {
    assert.strictEqual(outcome(run([place(key)])), key);
    assert.strictEqual(toneFor(run([place(key)])).group, GROUP_OF[key]);
  }
});

test("outcome is null for the initial game", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([place("kill"), { type: "RETRY" }])), null);
});
