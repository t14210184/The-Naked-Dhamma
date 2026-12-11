import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/middle.mjs";
import { ENDS, GAME_EVENTS, POSITIONS, allVisited, bothEndsTried, chainDone, initialGame, isPosition, outcome, reduceGame, toneFor, visitedCount } from "../../../runtime/stages/middle.mjs";

const move = (to) => ({ type: "MOVE", to });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { exists: false, arises: false, ceases: false, nothing: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "middle");
  assert.deepEqual([...GAME_EVENTS], ["MOVE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().visited));
});

test("initial game: marker in the middle, nothing visited, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.at, null);
  assert.deepEqual(g.visited, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(visitedCount(g), 0);
  assert.equal(bothEndsTried(g), false);
  assert.equal(chainDone(g), false);
  assert.equal(allVisited(g), false);
  assert.equal(toneFor(g), null);
  assert.equal(toneFor(null), null);
  for (const p of POSITIONS) assert.equal(g.visited[p], false);
});

test("moving the marker: it stops at the place, outcome follows, visited is marked", () => {
  const e = reduceGame(initialGame(), move("exists"));
  assert.equal(e.at, "exists");
  assert.equal(outcome(e), "exists");
  assert.deepEqual(e.visited, { ...BLANK, exists: true });
  const n = reduceGame(initialGame(), move("nothing"));
  assert.equal(n.at, "nothing");
  assert.deepEqual(n.visited, { ...BLANK, nothing: true });
  const a = reduceGame(initialGame(), move("arises"));
  assert.equal(a.at, "arises");
  assert.deepEqual(a.visited, { ...BLANK, arises: true });
  const c = reduceGame(initialGame(), move("ceases"));
  assert.equal(c.at, "ceases");
  assert.deepEqual(c.visited, { ...BLANK, ceases: true });
});

test("place lists are frozen with exact contents", () => {
  assert.deepEqual([...POSITIONS], ["exists", "arises", "ceases", "nothing"]);
  assert.ok(Object.isFrozen(POSITIONS));
  assert.deepEqual([...ENDS], ["exists", "nothing"]);
  assert.ok(Object.isFrozen(ENDS));
  assert.ok(isPosition("arises") && !isPosition("sea") && !isPosition(null));
});

test("order independence: both ends in either order end both tried; all places in either order end done", () => {
  const a = run([move("exists"), move("nothing")]);
  const b = run([move("nothing"), move("exists")]);
  assert.equal(bothEndsTried(a), true);
  assert.equal(bothEndsTried(b), true);
  assert.deepEqual(a.visited, b.visited);
  assert.equal(a.at, "nothing");
  assert.equal(b.at, "exists");
  // moving straight to another place (no explicit retry) is the same as retry + move
  assert.deepEqual(run([move("exists"), move("arises")]), run([move("exists"), { type: "RETRY" }, move("arises")]));
  const fwd = run(POSITIONS.map(move));
  const rev = run([...POSITIONS].reverse().map(move));
  assert.equal(allVisited(fwd), true);
  assert.equal(allVisited(rev), true);
  assert.deepEqual(fwd.visited, rev.visited);
  assert.equal(fwd.at, "nothing");
  assert.equal(rev.at, "exists");
});

test("no-ops return the SAME object (already there, retry in the middle, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, move("arises"));
  assert.equal(reduceGame(g1, move("arises")), g1, "already at this place is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, move("sea")), g0);
  assert.equal(reduceGame(g0, { type: "MOVE" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([move("exists")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E78-SN12.15" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E78-SN12.15" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E78-SA301" }), g);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "C13-004-R9-02" }), g);
});

test("retry returns the marker to the middle but keeps what has been visited", () => {
  const g = run([move("exists"), move("arises"), { type: "RETRY" }]);
  assert.equal(g.at, null);
  assert.equal(outcome(g), null);
  assert.deepEqual(g.visited, { ...BLANK, exists: true, arises: true });
  assert.equal(toneFor(g), null);
});

test("revisiting a place already visited keeps the visited object identity (no churn)", () => {
  const g1 = run([move("ceases"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, move("ceases"));
  assert.equal(g2.visited, g1.visited);
  assert.equal(g2.at, "ceases");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([move("exists"), move("nothing"), move("arises"), move("ceases")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { at: null, visited: BLANK });
  assert.deepEqual(run([move("exists")], initialGame()), run([move("exists")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, move("nothing"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.visited));
});

test("toneFor gives quiet, short, pure parameters only for a stopped marker", () => {
  const a = toneFor(run([move("arises")]));
  const e = toneFor(run([move("exists")]));
  for (const t of [a, e]) { assert.equal(t.kind, "move"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(a.position, "arises");
  assert.equal(e.position, "exists");
  assert.deepEqual(toneFor(run([move("arises")])), a);
  assert.equal(toneFor(null), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const places = [...POSITIONS, "sea"];
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? move(places[Math.floor(rnd() * places.length)]) : r < 0.8 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.at === null || POSITIONS.includes(a.at));
  for (const p of POSITIONS) assert.equal(typeof a.visited[p], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/middle.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
