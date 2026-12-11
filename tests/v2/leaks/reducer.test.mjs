import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/leaks.mjs";
import { GAME_EVENTS, METHODS, SITUATIONS, allTried, initialGame, outcome, placedCount, reduceGame, toneFor } from "../../../runtime/stages/leaks.mjs";

const select = (tool) => ({ type: "SELECT", tool });
const place = (tool, on) => ({ type: "PLACE", tool, on });
const pickUp = (tool) => ({ type: "PICK_UP", tool });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "leaks");
  assert.deepEqual([...GAME_EVENTS], ["SELECT", "PLACE", "PICK_UP", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(initialGame().tried));
  assert.deepEqual([...METHODS], ["see", "guard", "use", "endure", "avoid", "remove", "develop"]);
  assert.deepEqual([...SITUATIONS], ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]);
  assert.ok(Object.isFrozen(METHODS) && Object.isFrozen(SITUATIONS) && Object.isFrozen(GAME_EVENTS));
});

test("initial game: nothing selected, nothing placed, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.selected, null);
  assert.deepEqual(g.placed, { see: null, guard: null, use: null, endure: null, avoid: null, remove: null, develop: null });
  assert.deepEqual(g.tried, { see: false, guard: false, use: false, endure: false, avoid: false, remove: false, develop: false });
  assert.equal(outcome(g), null);
  assert.equal(placedCount(g), 0);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("selecting a tool only selects it: nothing placed, nothing tried", () => {
  const g = reduceGame(initialGame(), select("guard"));
  assert.equal(g.selected, "guard");
  assert.equal(outcome(g), "guard");
  assert.equal(g.placed.guard, null);
  assert.equal(g.tried.guard, false);
  assert.equal(placedCount(g), 0);
  assert.equal(toneFor(g), null, "a bare selection plays no tone");
  assert.equal(g.placed, initialGame().placed, "selection reuses the placed object");
  assert.equal(g.tried, initialGame().tried, "selection reuses the tried object");
});

test("placing a tool: selected, placed and tried move together", () => {
  const g = reduceGame(initialGame(), place("use", "s5"));
  assert.equal(g.selected, "use");
  assert.equal(g.placed.use, "s5");
  assert.equal(g.tried.use, true);
  assert.equal(placedCount(g), 1);
  assert.deepEqual(toneFor(g), { kind: "place", tool: "use", seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true });
});

test("no single placement is privileged: every tool may go on every situation", () => {
  for (const m of METHODS) {
    for (const s of SITUATIONS) {
      const g = reduceGame(initialGame(), place(m, s));
      assert.equal(g.placed[m], s, `${m} onto ${s}`);
      assert.equal(g.selected, m);
      assert.equal(outcome(g), m);
    }
  }
  // several tools may sit on the same situation at once
  const shared = run([place("see", "s4"), place("guard", "s4"), place("remove", "s4")]);
  assert.deepEqual([shared.placed.see, shared.placed.guard, shared.placed.remove], ["s4", "s4", "s4"]);
  assert.equal(placedCount(shared), 3);
});

test("moving a placed tool to another situation is allowed and keeps tried", () => {
  const g = run([place("avoid", "s1"), place("avoid", "s3")]);
  assert.equal(g.placed.avoid, "s3");
  assert.equal(g.tried.avoid, true);
  assert.equal(g.selected, "avoid");
  assert.equal(placedCount(g), 1);
});

test("picking a tool up clears only that placement and keeps what was tried", () => {
  const g = run([place("see", "s4"), place("use", "s5"), pickUp("see")]);
  assert.equal(g.placed.see, null);
  assert.equal(g.placed.use, "s5");
  assert.equal(g.selected, "see");
  assert.equal(g.tried.see, true);
  assert.equal(placedCount(g), 1);
  assert.equal(toneFor(g), null);
});

test("allTried is reached by placing every tool once, in any order, on any situations", () => {
  const forward = run(METHODS.map((m, i) => place(m, SITUATIONS[i])));
  const backward = run([...METHODS].reverse().map((m, i) => place(m, SITUATIONS[SITUATIONS.length - 1 - i])));
  assert.equal(allTried(forward), true);
  assert.equal(allTried(backward), true);
  assert.equal(placedCount(forward), 7);
  assert.equal(run(METHODS.slice(0, 6).map((m) => place(m, "s1"))).placedCount, undefined, "no such helper leaks into state");
  assert.equal(allTried(run(METHODS.slice(0, 6).map((m) => place(m, "s1")))), false, "six tools is not all");
  // picking one back up does not untried it
  assert.equal(allTried(run([place("see", "s1"), pickUp("see")])), false);
  assert.equal(allTried(run([...METHODS.map((m) => place(m, "s1")), pickUp("see")])), true, "tried survives pick-up");
});

test("RETRY takes the selected tool back and clears the selection, keeping tried and other placements", () => {
  const g = run([place("see", "s4"), place("use", "s5"), select("guard"), { type: "RETRY" }]);
  assert.equal(g.selected, null);
  assert.equal(g.placed.use, "s5", "unselected placements stay");
  assert.equal(g.tried.guard, false, "a never-placed selection was not tried by retry");
  const g2 = run([place("see", "s4"), { type: "RETRY" }]);
  assert.equal(g2.selected, null);
  assert.equal(g2.placed.see, null, "the selected tool went back to the shelf");
  assert.equal(g2.tried.see, true, "tried is kept");
  assert.equal(outcome(g2), null);
});

test("no-ops return the SAME object (re-select, re-place same slot, pick up a shelved tool, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, select("see"));
  assert.equal(reduceGame(g1, select("see")), g1, "same-value re-select is a no-op");
  const g2 = reduceGame(g1, place("see", "s4"));
  assert.equal(reduceGame(g2, place("see", "s4")), g2, "placing on the same situation again is a no-op");
  assert.equal(reduceGame(g2, select("see")), g2, "re-selecting the placed tool is a no-op");
  assert.equal(reduceGame(g2, pickUp("guard")), g2, "picking up a shelved tool is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0, "retry with nothing selected");
  assert.equal(reduceGame(g0, select("sea")), g0);
  assert.equal(reduceGame(g0, place("see", "sea")), g0);
  assert.equal(reduceGame(g0, place("sea", "s1")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE", tool: "see" }), g0);
  assert.equal(reduceGame(g0, { type: "PLACE", on: "s1" }), g0);
  assert.equal(reduceGame(g0, pickUp("sea")), g0);
  assert.equal(reduceGame(g0, select(null)), g0);
  assert.equal(reduceGame(g2, { type: "ASK" }), g2);
  assert.equal(reduceGame(g2, { type: "RESET" }), g2, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g2, null), g2);
  assert.equal(reduceGame(g2, undefined), g2);
});

test("re-placing an already tried tool keeps the tried object identity (no churn)", () => {
  const g1 = run([place("see", "s4"), pickUp("see")]);
  const g2 = reduceGame(g1, place("see", "s1"));
  assert.equal(g2.tried, g1.tried);
  const g3 = run([place("see", "s4"), { type: "RETRY" }]);
  assert.equal(g3.tried[g3.selected ?? "see"], true);
  assert.equal(reduceGame(g1, place("guard", "s1")).tried.see, true);
});

test("order independence: placing tools in either order ends in the same placed/tried sets", () => {
  const a = run([place("see", "s4"), place("use", "s5")]);
  const b = run([place("use", "s5"), place("see", "s4")]);
  assert.deepEqual(a.placed, b.placed);
  assert.deepEqual(a.tried, b.tried);
  assert.equal(a.selected, "use");
  assert.equal(b.selected, "see");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(METHODS.map((m) => place(m, "s1")));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame().placed, { see: null, guard: null, use: null, endure: null, avoid: null, remove: null, develop: null });
  assert.deepEqual(run([place("see", "s1")], initialGame()), run([place("see", "s1")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run([select("see"), place("see", "s4")]);
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("guard", "s1"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried));
  const r = reduceGame(g, { type: "RETRY" });
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(r.placed));
});

test("toneFor gives quiet, short, pure parameters only for a placed selection", () => {
  const g = run([place("endure", "s6")]);
  const t = toneFor(g);
  assert.equal(t.kind, "place");
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(run([place("endure", "s6")])), t);
  assert.equal(toneFor(run([select("endure")])), null);
  assert.equal(toneFor(run([place("endure", "s6"), pickUp("endure")])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 98765;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 600 }, () => {
    const r = rnd();
    const m = METHODS[Math.floor(rnd() * METHODS.length)];
    const s = SITUATIONS[Math.floor(rnd() * SITUATIONS.length)];
    return r < 0.3 ? select(m) : r < 0.65 ? place(m, s) : r < 0.8 ? pickUp(m) : r < 0.9 ? { type: "RETRY" } : { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.selected === null || METHODS.includes(a.selected));
  for (const m of METHODS) assert.ok(a.placed[m] === null || SITUATIONS.includes(a.placed[m]));
  // invariant: tried is monotone under pick-up/retry (a tried tool stays tried within one reset span)
  const g = run([place("see", "s1"), pickUp("see"), { type: "RETRY" }]);
  assert.equal(g.tried.see, true);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/leaks.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
