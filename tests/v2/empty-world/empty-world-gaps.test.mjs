import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, WINDOWS, allOpened, initialGame, openedCount, reduceGame, toneFor } from "../../../runtime/stages/empty-world.mjs";

const open = (into) => ({ type: "OPEN", into });
const close = () => ({ type: "CLOSE" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allOpened(game) is true only when every one of the six windows has been opened.
test("allOpened is false initially and after any five windows", () => {
  assert.strictEqual(allOpened(initialGame()), false);
  const five = run(WINDOWS.slice(0, 5).map(open));
  assert.strictEqual(allOpened(five), false);
  assert.strictEqual(openedCount(five), 5);
  for (const w of WINDOWS) assert.strictEqual(allOpened(run([open(w)])), false, w);
});

test("allOpened is true after all six, in any order, and stays true after CLOSE", () => {
  assert.strictEqual(allOpened(run(WINDOWS.map(open))), true);
  assert.strictEqual(allOpened(run([...WINDOWS].reverse().map(open))), true);
  assert.strictEqual(allOpened(run([...WINDOWS.map(open), close()])), true);
  assert.strictEqual(allOpened(run([open("eye"), close(), ...WINDOWS.map(open)])), true);
});

// b. toneFor(game): exact object per front window, and null otherwise.
test("toneFor returns the exact object for eye and mind, null for initial/closed", () => {
  assert.deepEqual(toneFor(run([open("eye")])), { kind: "open", into: "eye", seconds: 0.4, lowpass: 1100, gain: 0.1, lift: true });
  assert.deepEqual(toneFor(run([open("mind")])), { kind: "open", into: "mind", seconds: 0.6, lowpass: 1100, gain: 0.1, lift: true });
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([open("ear"), close()])), null);
  for (const w of WINDOWS) {
    const t = toneFor(run([open(w)]));
    assert.equal(t.kind, "open");
    assert.equal(t.into, w);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2 && t.seconds > 0);
  }
});

// c. GAME_EVENTS and WINDOWS are frozen with exact contents.
test("GAME_EVENTS and WINDOWS are frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["OPEN", "CLOSE"]);
  assert.strictEqual(Object.isFrozen(WINDOWS), true);
  assert.deepEqual(WINDOWS, ["eye", "ear", "nose", "tongue", "body", "mind"]);
});

// d. openedCount tracks the opened flags exactly.
test("openedCount counts opened windows through open/close/reopen", () => {
  assert.strictEqual(openedCount(initialGame()), 0);
  assert.strictEqual(openedCount(run([open("eye"), open("eye")])), 1);
  assert.strictEqual(openedCount(run([open("eye"), close(), open("eye")])), 1);
  assert.strictEqual(openedCount(run([open("eye"), open("ear"), close(), open("eye")])), 2);
  assert.strictEqual(openedCount(run(WINDOWS.map(open))), 6);
});
