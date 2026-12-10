import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, WITNESSES, allTried, initialGame, isWitness, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-parajika.mjs";

const lay = (witness) => ({ type: "LAY", witness });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTried(game) is true only when every witness card has been tried.

test("allTried is false for the initial game and after any single card", () => {
  assert.strictEqual(allTried(initialGame()), false);
  for (const w of WITNESSES) assert.strictEqual(allTried(run([lay(w)])), false, w);
});

test("allTried is false after any six cards, true after all seven in either order", () => {
  assert.strictEqual(allTried(run(WITNESSES.slice(0, 6).map(lay))), false);
  assert.strictEqual(allTried(run([...WITNESSES].reverse().slice(0, 6).map(lay))), false);
  assert.strictEqual(allTried(run(WITNESSES.map(lay))), true);
  assert.strictEqual(allTried(run([...WITNESSES].reverse().map(lay))), true);
});

test("allTried is still true after RETRY once every card has been tried", () => {
  assert.strictEqual(allTried(run([...WITNESSES.map(lay), retry()])), true);
  assert.strictEqual(allTried(run([lay("E11-PM-mula"), retry(), lay("E11-PM-pali"), retry(), ...WITNESSES.map(lay), retry()])), true);
});

// b. toneFor(game): exact object per witness, and null when nothing is on the table.

test("toneFor returns the exact object for each witness", () => {
  for (const w of WITNESSES) {
    assert.deepEqual(toneFor(run([lay(w)])), {
      kind: "lay",
      witness: w,
      seconds: 0.4,
      lowpass: 1000,
      gain: 0.1,
      soft: true,
    }, w);
  }
});

test("toneFor returns null for the initial game and after a retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([lay("E11-PM-pali"), retry()])), null);
});

// c. WITNESSES and GAME_EVENTS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["LAY", "RETRY"]);
});

test("WITNESSES is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(WITNESSES), true);
  assert.deepEqual(WITNESSES, ["E11-PM-pali", "E11-PM-dharm", "E11-PM-mahi-a", "E11-PM-mahi-b", "E11-PM-sarva", "E11-PM-maha", "E11-PM-mula"]);
  assert.ok(isWitness("E11-PM-mahi-a") && isWitness("E11-PM-mahi-b") && !isWitness("E11-PM-mahi") && !isWitness(null));
});

// d. triedCount counts distinct cards tried since the last reset.

test("triedCount counts distinct witnesses tried since the last reset", () => {
  assert.strictEqual(triedCount(run([lay("E11-PM-pali"), lay("E11-PM-pali"), lay("E11-PM-mula")])), 2);
  assert.strictEqual(triedCount(run(WITNESSES.map(lay))), 7);
  assert.strictEqual(triedCount(initialGame()), 0);
  assert.strictEqual(triedCount(run([lay("E11-PM-dharm"), retry()])), 1);
});
