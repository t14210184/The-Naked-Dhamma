import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/four-truths.mjs";
import { GAME_EVENTS, TASKS, TRUTHS, allPlaced, initialGame, outcome, ownTask, pairStatus, placedCount, reduceGame, toneFor } from "../../../runtime/stages/four-truths.mjs";

const place = (truth, task) => ({ type: "PLACE", truth, task });
const select = (task) => ({ type: "SELECT_TASK", task });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "four-truths");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "SELECT_TASK", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(initialGame().tried));
  assert.deepEqual([...TRUTHS], ["suffering", "origin", "cessation", "path"]);
  assert.deepEqual([...TASKS], [...TRUTHS]);
});

test("initial game: nothing placed, nothing selected, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.deepEqual(g.placed, { suffering: null, origin: null, cessation: null, path: null });
  assert.equal(g.selectedTask, null);
  assert.deepEqual(g.tried, { suffering: false, origin: false, cessation: false, path: false });
  assert.equal(outcome(g), null);
  assert.equal(allPlaced(g), false);
  assert.equal(placedCount(g), 0);
  assert.equal(toneFor(g), null);
});

test("the registry pairing: each truth's own tile is its own key; placing the own tile reads own", () => {
  for (const t of TRUTHS) {
    assert.equal(ownTask(t), t);
    const g = reduceGame(initialGame(), place(t, ownTask(t)));
    assert.equal(pairStatus(g, t), "own");
    assert.equal(g.placed[t], t);
    assert.equal(g.tried[t], true);
  }
  assert.equal(ownTask("sea"), null);
});

test("a mismatched placement is recorded plainly (other), with no extra state", () => {
  const g = reduceGame(initialGame(), place("suffering", "origin"));
  assert.equal(g.placed.suffering, "origin");
  assert.equal(pairStatus(g, "suffering"), "other");
  assert.equal(pairStatus(g, "origin"), null);
  assert.equal(pairStatus(g, "sea"), null);
  assert.equal(placedCount(g), 1);
  assert.equal(outcome(g), "placing");
});

test("a tile sits on one position at a time: placing it elsewhere lifts it from the first", () => {
  const g = run([place("suffering", "origin"), place("path", "origin")]);
  assert.equal(g.placed.suffering, null);
  assert.equal(g.placed.path, "origin");
  assert.equal(pairStatus(g, "path"), "other");
  assert.equal(placedCount(g), 1);
  assert.equal(g.tried.suffering, true, "the first position stays tried");
});

test("all four placed, in any order, reaches allPlaced with the same placed set", () => {
  const a = run(TRUTHS.map((t) => place(t, t)));
  const b = run([...TRUTHS].reverse().map((t) => place(t, t)));
  assert.equal(allPlaced(a), true);
  assert.equal(allPlaced(b), true);
  assert.deepEqual(a.placed, b.placed);
  assert.equal(outcome(a), "all-placed");
  assert.deepEqual(a.tried, { suffering: true, origin: true, cessation: true, path: true });
});

test("no-ops return the SAME object (same tile same place, same-value re-select, retry empty, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("suffering", "suffering"));
  assert.equal(reduceGame(g1, place("suffering", "suffering")), g1);
  const s1 = reduceGame(g0, select("origin"));
  assert.equal(reduceGame(s1, select("origin")), s1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, place("sea", "suffering")), g0);
  assert.equal(reduceGame(g0, place("suffering", "sea")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g0, select("sea")), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E17-SN5611" }), g1, "reading/source events never change game state");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "x" }), g1, "reading/source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("placing the selected tile clears the selection; placing another tile keeps it", () => {
  const s = reduceGame(initialGame(), select("path"));
  assert.equal(s.selectedTask, "path");
  assert.strictEqual(s.placed, initialGame().placed, "selection does not touch placements");
  const placed = reduceGame(s, place("path", "path"));
  assert.equal(placed.selectedTask, null);
  const s2 = reduceGame(initialGame(), select("path"));
  const other = reduceGame(s2, place("origin", "suffering"));
  assert.equal(other.selectedTask, "path");
});

test("retry clears placements and selection but keeps what has been tried", () => {
  const g = run([select("origin"), place("suffering", "origin"), { type: "RETRY" }]);
  assert.equal(placedCount(g), 0);
  assert.equal(g.selectedTask, null);
  assert.equal(g.tried.suffering, true);
  assert.equal(outcome(g), null);
  const selectedOnly = run([select("path"), { type: "RETRY" }]);
  assert.equal(selectedOnly.selectedTask, null);
});

test("re-placing a tried position keeps the tried object identity (no churn)", () => {
  const g1 = run([place("suffering", "origin"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, place("suffering", "suffering"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(TRUTHS.map((t) => place(t, t)));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), {
    placed: { suffering: null, origin: null, cessation: null, path: null },
    selectedTask: null,
    tried: { suffering: false, origin: false, cessation: false, path: false },
  });
  assert.deepEqual(run([place("path", "path")]), run([place("path", "path")]));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("cessation", "cessation"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a placed state", () => {
  const g = run([place("suffering", "suffering")]);
  const t = toneFor(g);
  assert.equal(t.kind, "place");
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(g), t);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    const t = TRUTHS[Math.floor(rnd() * 4)];
    return x < 0.45 ? place(t, TASKS[Math.floor(rnd() * 4)]) : x < 0.7 ? select(t) : x < 0.85 ? { type: "RETRY" } : { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const t of TRUTHS) assert.ok(a.placed[t] === null || TASKS.includes(a.placed[t]));
  const seen = TRUTHS.filter((t) => a.placed[t]).map((t) => a.placed[t]);
  assert.equal(new Set(seen).size, seen.length, "no tile sits on two positions");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/four-truths.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
