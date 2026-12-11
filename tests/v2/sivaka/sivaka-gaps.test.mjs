import test from "node:test";
import assert from "node:assert/strict";
import { CARD_IDS, GAME_EVENTS, PAST_CARD, allSetOut, allTried, initialGame, isSetOut, outcome, reduceGame, setOutCount, toneFor, triedCount } from "../../../runtime/stages/sivaka.mjs";

const out = (card) => ({ type: "SET_OUT", card });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTried / allSetOut are true only when every card has been set out / is on the board.

test("allTried and allSetOut are false for the initial game", () => {
  assert.strictEqual(allTried(initialGame()), false);
  assert.strictEqual(allSetOut(initialGame()), false);
});

test("allTried is false after setting out only some cards", () => {
  assert.strictEqual(allTried(run([out("bile")])), false);
  assert.strictEqual(allTried(run(CARD_IDS.slice(0, 7).map(out))), false);
});

test("allTried is true after setting out every card, in either order", () => {
  assert.strictEqual(allTried(run(CARD_IDS.map(out))), true);
  assert.strictEqual(allTried(run([...CARD_IDS].reverse().map(out))), true);
});

test("allTried stays true after RETRY once every card has been tried", () => {
  assert.strictEqual(allTried(run([...CARD_IDS.map(out), retry()])), true);
  assert.strictEqual(allTried(run([out("bile"), retry(), ...CARD_IDS.map(out)])), true);
});

test("allSetOut tracks the board now, not history", () => {
  const g = run(CARD_IDS.map(out));
  assert.strictEqual(allSetOut(g), true);
  const after = reduceGame(g, retry());
  assert.strictEqual(allSetOut(after), false);
  assert.strictEqual(setOutCount(after), CARD_IDS.length - 1);
  assert.strictEqual(triedCount(after), CARD_IDS.length);
});

// b. toneFor(game): complete exact object for a plain card and for the past-action card, null otherwise.

test("toneFor returns the exact object for a plain card", () => {
  assert.deepEqual(toneFor(run([out("wind")])), {
    kind: "set-out", card: "wind", seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true,
  });
});

test("toneFor returns the exact object for the past-action card", () => {
  assert.deepEqual(toneFor(run([out(PAST_CARD)])), {
    kind: "set-out", card: "kamma", seconds: 0.55, lowpass: 800, gain: 0.1, soft: true,
  });
});

test("toneFor returns null for the initial game and after a retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([out("bile"), retry()])), null);
  assert.strictEqual(toneFor(null), null);
});

// c. GAME_EVENTS, CARD_IDS and PAST_CARD are frozen / exact.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["SET_OUT", "RETRY"]);
});

test("CARD_IDS is frozen with exact contents and PAST_CARD is its last entry", () => {
  assert.strictEqual(Object.isFrozen(CARD_IDS), true);
  assert.deepEqual(CARD_IDS, ["bile", "phlegm", "wind", "combined", "season", "care", "external", "kamma"]);
  assert.strictEqual(PAST_CARD, "kamma");
  assert.strictEqual(CARD_IDS[CARD_IDS.length - 1], PAST_CARD);
});

// d. outcome / isSetOut: exact values per card, null/false when nothing is in front or unknown.

test("outcome is the front card, and null after a retry", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([out("combined")])), "combined");
  assert.strictEqual(outcome(run([out("combined"), retry()])), null);
});

test("isSetOut is true only for cards currently on the board", () => {
  const g = run([out("bile"), out("season"), retry()]);
  assert.strictEqual(isSetOut(g, "bile"), true);
  assert.strictEqual(isSetOut(g, "season"), false);
  assert.strictEqual(isSetOut(g, "sea"), false);
  assert.strictEqual(isSetOut(g, null), false);
});
