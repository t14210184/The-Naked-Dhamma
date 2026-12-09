import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/angulimala.mjs";
import { STATIONS, GAME_EVENTS, bothSeen, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/angulimala.mjs";

const move = (to) => ({ type: "MOVE", to });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "angulimala");
  assert.deepEqual([...GAME_EVENTS], ["MOVE", "BACK"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().seen));
});

test("initial game: at the start, nothing seen, no outcome", () => {
  const g = initialGame();
  assert.equal(g.station, null);
  assert.deepEqual(g.seen, { walk: false, harm: false });
  assert.equal(outcome(g), null);
  assert.equal(bothSeen(g), false);
  assert.equal(toneFor(g), null);
});

test("moving to the walk position: feet-stopped outcome; to the harm position: harm-ceased outcome", () => {
  const w = reduceGame(initialGame(), move("walk"));
  assert.equal(w.station, "walk");
  assert.equal(outcome(w), "feet-stopped");
  assert.deepEqual(w.seen, { walk: true, harm: false });
  const h = reduceGame(initialGame(), move("harm"));
  assert.equal(h.station, "harm");
  assert.equal(outcome(h), "harm-ceased");
  assert.deepEqual(h.seen, { walk: false, harm: true });
});

test("the two positions are distinct places on one timeline (no shared score)", () => {
  assert.deepEqual([...STATIONS], ["walk", "harm"]);
  assert.ok(Object.isFrozen(STATIONS));
  const g = run([move("walk")]);
  assert.equal(g.seen.harm, false, "seeing feet stop does not mark harm stopped");
  assert.equal(bothSeen(g), false);
});

test("order independence: walk then harm and harm then walk end in the same seen shape", () => {
  const a = run([move("walk"), { type: "BACK" }, move("harm")]);
  const b = run([move("harm"), { type: "BACK" }, move("walk")]);
  assert.deepEqual(a.seen, { walk: true, harm: true });
  assert.deepEqual(b.seen, { walk: true, harm: true });
  assert.equal(bothSeen(a), true);
  assert.equal(a.station, "harm");
  assert.equal(b.station, "walk");
  // moving straight to the other position (no explicit back) is the same as back + move
  assert.deepEqual(run([move("walk"), move("harm")]), run([move("walk"), { type: "BACK" }, move("harm")]));
  assert.deepEqual(run([move("walk"), move("harm")]).seen, run([move("harm"), move("walk")]).seen);
});

test("no-ops return the SAME object (same position again, back at start, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, move("walk"));
  assert.equal(reduceGame(g1, move("walk")), g1);
  assert.equal(reduceGame(g0, { type: "BACK" }), g0);
  assert.equal(reduceGame(g0, move("middle")), g0);
  assert.equal(reduceGame(g0, { type: "MOVE" }), g0);
  assert.equal(reduceGame(g1, { type: "LOOK" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("back clears the current position but keeps what has been seen", () => {
  const g = run([move("harm"), { type: "BACK" }]);
  assert.equal(g.station, null);
  assert.deepEqual(g.seen, { walk: false, harm: true });
  assert.equal(outcome(g), null);
});

test("re-moving to a position already seen keeps the seen object identity (no churn)", () => {
  const g1 = run([move("walk"), { type: "BACK" }]);
  const g2 = reduceGame(g1, move("walk"));
  assert.equal(g2.seen, g1.seen);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([move("walk"), move("harm")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { station: null, seen: { walk: false, harm: false } });
  assert.deepEqual(run([move("walk")], initialGame()), run([move("walk")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, move("harm"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.seen));
});

test("toneFor gives quiet, short, pure parameters only for a moved state", () => {
  const w = toneFor(run([move("walk")]));
  const h = toneFor(run([move("harm")]));
  for (const t of [w, h]) { assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.deepEqual(toneFor(run([move("walk")])), w);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.35 ? move("walk") : x < 0.7 ? move("harm") : x < 0.9 ? { type: "BACK" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.station === null || STATIONS.includes(a.station));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/angulimala.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
