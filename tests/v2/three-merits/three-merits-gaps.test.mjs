import test from "node:test";
import assert from "node:assert/strict";
import { CARD_IDS, GAME_EVENTS, allPlaced, allTried, initialGame, placedCount, reduceGame, toneFor, triedCount } from "../../../runtime/stages/three-merits.mjs";

const place = (card) => ({ type: "PLACE", card });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTried / allPlaced become true only once every one of the three cards has been placed.

test("allTried and allPlaced are false for the initial game", () => {
  assert.strictEqual(allTried(initialGame()), false);
  assert.strictEqual(allPlaced(initialGame()), false);
});

test("allTried is false after placing only one or two cards", () => {
  assert.strictEqual(allTried(run([place("giving")])), false);
  assert.strictEqual(allTried(run([place("giving"), place("conduct")])), false);
  assert.strictEqual(allPlaced(run([place("giving"), place("conduct")])), false);
});

test("allTried and allPlaced are true after placing all three cards in any order", () => {
  for (const order of [["giving", "conduct", "cultivation"], ["cultivation", "conduct", "giving"]]) {
    const g = run(order.map(place));
    assert.strictEqual(allTried(g), true, order.join(","));
    assert.strictEqual(allPlaced(g), true, order.join(","));
  }
});

test("allPlaced drops back to false after RETRY takes the front card back; allTried stays true", () => {
  const g = run([place("giving"), place("conduct"), place("cultivation"), retry()]);
  assert.strictEqual(allPlaced(g), false);
  assert.strictEqual(allTried(g), true);
  assert.strictEqual(placedCount(g), 2);
  assert.strictEqual(triedCount(g), 3);
});

// b. toneFor: identical parameters for every card, null when nothing is in front.

test("toneFor returns the same quiet parameters for each card, differing only by card id", () => {
  for (const id of CARD_IDS) {
    assert.deepEqual(toneFor(run([place(id)])), { kind: "place", card: id, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true });
  }
});

test("toneFor returns null for the initial game and after RETRY", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([place("giving"), retry()])), null);
});

// c. GAME_EVENTS and CARD_IDS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["PLACE", "RETRY"]);
});

test("CARD_IDS is frozen with exact contents, in the registry list order", () => {
  assert.strictEqual(Object.isFrozen(CARD_IDS), true);
  assert.deepEqual(CARD_IDS, ["giving", "conduct", "cultivation"]);
});
