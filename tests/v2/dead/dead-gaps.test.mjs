import test from "node:test";
import assert from "node:assert/strict";
import { BENEFICIARIES, GAME_EVENTS, allTried, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/dead.mjs";

const place = (to) => ({ type: "PLACE", to });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTried(game) is true only when every beneficiary card has been tried.

test("allTried is false for the initial game and after each single placement", () => {
  assert.strictEqual(allTried(initialGame()), false);
  for (const b of BENEFICIARIES) assert.strictEqual(allTried(run([place(b)])), false, b);
});

test("allTried is false after any four cards, true only after the fifth", () => {
  for (const omit of BENEFICIARIES) {
    const four = BENEFICIARIES.filter((b) => b !== omit);
    assert.strictEqual(allTried(run(four.map(place))), false, "missing " + omit);
    assert.strictEqual(allTried(run([...four, place(omit)].map((x) => (typeof x === "string" ? place(x) : x)))), true, "all incl " + omit);
  }
});

test("allTried is still true after RETRY once every card has been tried", () => {
  assert.strictEqual(allTried(run([...BENEFICIARIES.map(place), { type: "RETRY" }])), true);
  assert.strictEqual(allTried(run([place("heaven"), { type: "RETRY" }, ...BENEFICIARIES.map(place), { type: "RETRY" }])), true);
});

// b. toneFor(game): exact object per placed card, and null for the initial game.

test("toneFor returns the exact object for a placed game", () => {
  assert.deepEqual(toneFor(run([place("hungry")])), {
    kind: "place",
    beside: "hungry",
    seconds: 0.4,
    lowpass: 1300,
    gain: 0.12,
    plink: true,
  });
});

test("toneFor returns null for the initial game and after retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([place("hell"), { type: "RETRY" }])), null);
});

// c. GAME_EVENTS and BENEFICIARIES are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["PLACE", "RETRY"]);
});

test("BENEFICIARIES is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(BENEFICIARIES), true);
  assert.deepEqual(BENEFICIARIES, ["hell", "animal", "human", "hungry", "heaven"]);
});

// d. outcome: exact value per card, null for initial and unknown handling.

test("outcome returns the card id for each placement and null initially", () => {
  for (const b of BENEFICIARIES) assert.strictEqual(outcome(run([place(b)])), b);
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([place("hell"), { type: "RETRY" }])), null);
});
