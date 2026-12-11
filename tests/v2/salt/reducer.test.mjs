import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/salt.mjs";
import { CONTAINERS, GAME_EVENTS, SALT_PORTION, WATER_UNITS, bothTried, concentration, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/salt.mjs";

const pour = (into) => ({ type: "POUR", into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "salt");
  assert.deepEqual([...GAME_EVENTS], ["POUR", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing poured, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.container, null);
  assert.deepEqual(g.tried, { cup: false, river: false });
  assert.equal(outcome(g), null);
  assert.equal(bothTried(g), false);
  assert.equal(toneFor(g), null);
});

test("pouring into the cup: salty outcome; into the river: diluted outcome", () => {
  const c = reduceGame(initialGame(), pour("cup"));
  assert.equal(c.container, "cup");
  assert.equal(outcome(c), "salty");
  assert.deepEqual(c.tried, { cup: true, river: false });
  const r = reduceGame(initialGame(), pour("river"));
  assert.equal(r.container, "river");
  assert.equal(outcome(r), "diluted");
  assert.deepEqual(r.tried, { cup: false, river: true });
});

test("same single portion: the model amounts are plain math (salt equal, water differs)", () => {
  assert.equal(SALT_PORTION, 1);
  assert.equal(WATER_UNITS.cup, 1, "model constant: small cup");
  assert.equal(WATER_UNITS.river, 1000, "model constant: great river");
  assert.ok(Object.isFrozen(WATER_UNITS));
  assert.equal(concentration("cup"), 1);
  assert.equal(concentration("river"), 1 / WATER_UNITS.river);
  assert.ok(concentration("cup") > concentration("river"));
  assert.equal(concentration("sea"), null);
  assert.deepEqual([...CONTAINERS], ["cup", "river"]);
});

test("order independence: cup then river and river then cup end in the same state shape", () => {
  const a = run([pour("cup"), { type: "RETRY" }, pour("river")]);
  const b = run([pour("river"), { type: "RETRY" }, pour("cup")]);
  assert.deepEqual(a.tried, { cup: true, river: true });
  assert.deepEqual(b.tried, { cup: true, river: true });
  assert.equal(bothTried(a), true);
  assert.equal(a.container, "river");
  assert.equal(b.container, "cup");
  // pouring straight into the other container (no explicit retry) is the same as retry + pour
  assert.deepEqual(run([pour("cup"), pour("river")]), run([pour("cup"), { type: "RETRY" }, pour("river")]));
  // tried flags reach the same set whichever order
  assert.deepEqual(run([pour("cup"), pour("river")]).tried, run([pour("river"), pour("cup")]).tried);
});

test("no-ops return the SAME object (same container again, retry with nothing poured, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, pour("cup"));
  assert.equal(reduceGame(g1, pour("cup")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, pour("sea")), g0);
  assert.equal(reduceGame(g0, { type: "POUR" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the current try but keeps what has been tried", () => {
  const g = run([pour("cup"), { type: "RETRY" }]);
  assert.equal(g.container, null);
  assert.deepEqual(g.tried, { cup: true, river: false });
  assert.equal(outcome(g), null);
});

test("re-pouring a container already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([pour("cup"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, pour("cup"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([pour("cup"), pour("river")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { container: null, tried: { cup: false, river: false } });
  assert.deepEqual(run([pour("cup")], initialGame()), run([pour("cup")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, pour("river"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a poured state", () => {
  const c = toneFor(run([pour("cup")]));
  const r = toneFor(run([pour("river")]));
  for (const t of [c, r]) { assert.equal(t.kind, "pour"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.deepEqual(toneFor(run([pour("cup")])), c);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.35 ? pour("cup") : x < 0.7 ? pour("river") : x < 0.9 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.container === null || CONTAINERS.includes(a.container));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/salt.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
