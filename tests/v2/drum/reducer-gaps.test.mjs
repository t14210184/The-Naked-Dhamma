import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, VARIANTS, initialGame, reduceGame } from "../../../runtime/stages/drum.mjs";

const fold = (events) => events.reduce(reduceGame, initialGame());
const S = { type: "STRIKE" };
const P = { type: "PATCH" };
const to = (variant) => ({ type: "SWITCH_VARIANT", variant });

test('a: STRIKE on a "patching" drum keeps phase "patching"; STRIKE on an "ended" drum keeps phase "ended" and increments strikes', () => {
  const patching = fold([to("peg"), S, S, P]);
  assert.deepEqual(patching, { variant: "peg", strikes: 2, patches: 1, hits: 0, phase: "patching" });
  assert.deepEqual(fold([to("peg"), S, S, P, S]), { variant: "peg", strikes: 3, patches: 1, hits: 1, phase: "patching" });

  const ended = fold([to("peg"), S, S, P, P, P, P, P]);
  assert.deepEqual(ended, { variant: "peg", strikes: 2, patches: 5, hits: 0, phase: "ended" });
  assert.deepEqual(fold([to("peg"), S, S, P, P, P, P, P, S]), { variant: "peg", strikes: 3, patches: 5, hits: 0, phase: "ended" });
});

test("b: hits counts strikes on the current crack, through cracked and patching phases", () => {
  assert.deepEqual(fold([to("peg"), S, S]), { variant: "peg", strikes: 2, patches: 0, hits: 0, phase: "cracked" });
  assert.deepEqual(fold([to("peg"), S, S, S]), { variant: "peg", strikes: 3, patches: 0, hits: 1, phase: "cracked" });
  assert.deepEqual(fold([to("peg"), S, S, S, P]), { variant: "peg", strikes: 3, patches: 1, hits: 0, phase: "patching" });
  assert.deepEqual(fold([to("peg"), S, S, S, P, S]), { variant: "peg", strikes: 4, patches: 1, hits: 1, phase: "patching" });
  assert.deepEqual(fold([to("peg"), S, S, S, P, S, S]), { variant: "peg", strikes: 5, patches: 1, hits: 2, phase: "patching" });
});

test('c: STRIKE on an "ended" drum leaves hits at 0', () => {
  assert.deepEqual(fold([to("peg"), S, S, P, P, P, P, P]), { variant: "peg", strikes: 2, patches: 5, hits: 0, phase: "ended" });
  assert.deepEqual(fold([to("peg"), S, S, P, P, P, P, P, S]), { variant: "peg", strikes: 3, patches: 5, hits: 0, phase: "ended" });
  assert.deepEqual(fold([to("peg"), S, S, P, P, P, P, P, S, S]), { variant: "peg", strikes: 4, patches: 5, hits: 0, phase: "ended" });
});

test("d: PATCH resets hits to 0 and increments patches to 1", () => {
  assert.deepEqual(fold([to("peg"), S, S, S, S]), { variant: "peg", strikes: 4, patches: 0, hits: 2, phase: "cracked" });
  assert.deepEqual(fold([to("peg"), S, S, S, S, P]), { variant: "peg", strikes: 4, patches: 1, hits: 0, phase: "patching" });
});

test("e: initialGame and VARIANTS/GAME_EVENTS are frozen with exact values; STRIKE/PATCH/SWITCH_VARIANT states are frozen", () => {
  const initial = initialGame();
  assert.deepEqual(initial, { variant: null, strikes: 0, patches: 0, hits: 0, phase: "intact" });
  assert.deepEqual(Object.keys(initial).sort(), ["hits", "patches", "phase", "strikes", "variant"]);
  assert.equal(Object.isFrozen(initial), true);

  assert.deepEqual(VARIANTS, ["peg", "hide"]);
  assert.equal(Object.isFrozen(VARIANTS), true);
  assert.deepEqual(GAME_EVENTS, ["STRIKE", "PATCH", "SWITCH_VARIANT"]);
  assert.equal(Object.isFrozen(GAME_EVENTS), true);

  const frozenCases = [
    ["STRIKE from intact", fold([to("peg"), S])],
    ["STRIKE from cracked", fold([to("peg"), S, S, S])],
    ["STRIKE from patching", fold([to("peg"), S, S, P, S])],
    ["STRIKE from ended", fold([to("peg"), S, S, P, P, P, P, P, S])],
    ["PATCH from cracked", fold([to("peg"), S, S, P])],
    ["PATCH from patching", fold([to("peg"), S, S, P, P])],
    ["SWITCH_VARIANT from intact", fold([to("peg")])],
    ["SWITCH_VARIANT from cracked", fold([to("peg"), S, S, to("hide")])],
  ];
  for (const [label, state] of frozenCases) {
    assert.equal(Object.isFrozen(state), true, label);
  }
});

test("f: reduceGame returns the same object for null, undefined, and unknown-type events", () => {
  const g = fold([to("peg"), S, S, S]);
  assert.deepEqual(g, { variant: "peg", strikes: 3, patches: 0, hits: 1, phase: "cracked" });
  assert.strictEqual(reduceGame(g, null), g);
  assert.strictEqual(reduceGame(g, undefined), g);
  assert.strictEqual(reduceGame(g, { type: "UNKNOWN_EVENT" }), g);
});
