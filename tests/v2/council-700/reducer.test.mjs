import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/council-700.mjs";
import { CARDS, GAME_EVENTS, POINT_COUNT, complete, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/council-700.mjs";

const check = () => ({ type: "CHECK" });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const checks = (n) => Array.from({ length: n }, check);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "council-700");
  assert.deepEqual([...GAME_EVENTS], ["CHECK", "RETRY"]);
  assert.equal(POINT_COUNT, 10);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
});

test("initial game: nothing checked, nothing tried", () => {
  const g = initialGame();
  assert.deepEqual(g, { step: 0, tried: false });
  assert.equal(complete(g), false);
  assert.equal(outcome(g), null);
  assert.equal(toneFor(g), null);
});

test("checking advances exactly one point at a time; outcome flips at the tenth", () => {
  const g1 = reduceGame(initialGame(), check());
  assert.deepEqual(g1, { step: 1, tried: true });
  assert.equal(outcome(g1), "checking");
  assert.equal(complete(g1), false);
  const g9 = run(checks(9));
  assert.equal(g9.step, 9);
  assert.equal(complete(g9), false);
  const g10 = reduceGame(g9, check());
  assert.equal(g10.step, 10);
  assert.equal(complete(g10), true);
  assert.equal(outcome(g10), "checked");
});

test("no-ops return the SAME object (check at the tenth, empty retry, bad events)", () => {
  const g0 = initialGame();
  const g10 = run(checks(10));
  assert.equal(reduceGame(g10, check()), g10, "checking an eleventh point changes nothing");
  assert.equal(reduceGame(g0, retry()), g0, "retry with nothing checked");
  assert.equal(reduceGame(g0, { type: "LAY", card: "E56-KD22" }), g0, "foreign event");
  assert.equal(reduceGame(g0, { type: "POUR", into: "cup" }), g0, "foreign event");
  assert.equal(reduceGame(g0, { type: "RESET" }), g0, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g0, { type: "READ_OPEN", id: "E56-KD22" }), g0, "reading events never change game state");
  assert.equal(reduceGame(g0, { type: "SOURCE_VIEW", id: "E56-KD22" }), g0, "source events never change game state");
  assert.equal(reduceGame(g10, null), g10);
  assert.equal(reduceGame(g10, undefined), g10);
});

test("retry returns to the start but keeps what was tried", () => {
  const g = run([...checks(10), retry()]);
  assert.deepEqual(g, { step: 0, tried: true });
  assert.equal(complete(g), false);
  assert.equal(outcome(g), null);
  const g1 = run([check(), check(), retry()]);
  assert.deepEqual(g1, { step: 0, tried: true });
});

test("checking again after a retry works and keeps the tried flag", () => {
  const g = run([check(), check(), retry(), check()]);
  assert.deepEqual(g, { step: 1, tried: true });
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(checks(10));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { step: 0, tried: false });
  assert.deepEqual(run(checks(3), initialGame()), run(checks(3), initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, check());
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n));
  assert.ok(Object.isFrozen(run(checks(4))));
});

test("CARDS is frozen with the three witness ids in claim order", () => {
  assert.ok(Object.isFrozen(CARDS));
  assert.deepEqual([...CARDS], ["E56-KD22", "E56-T1428-SECOND", "E56-T1421-SECOND"]);
  assert.ok(Object.isFrozen(GAME_EVENTS));
});

test("toneFor gives quiet, short, pure parameters only for a checked state", () => {
  const mid = toneFor(run(checks(3)));
  const done = toneFor(run(checks(10)));
  for (const t of [mid, done]) { assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(mid.kind, "check");
  assert.equal(done.kind, "finish");
  assert.deepEqual(toneFor(run(checks(3))), mid);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.6) return check();
    if (r < 0.9) return retry();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.step >= 0 && a.step <= POINT_COUNT);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/council-700.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
