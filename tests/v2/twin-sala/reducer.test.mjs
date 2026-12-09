import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/twin-sala.mjs";
import { GAME_EVENTS, KINDS, bothLaidOut, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/twin-sala.mjs";

const lay = (kind) => ({ type: "LAY_OUT", kind });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "twin-sala");
  assert.deepEqual([...GAME_EVENTS], ["LAY_OUT", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().laidOut));
});

test("initial game: nothing in front, nothing laid out, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.laidOut, { flowers: false, teaching: false });
  assert.equal(outcome(g), null);
  assert.equal(bothLaidOut(g), false);
  assert.equal(toneFor(g), null);
});

test("laying out flowers puts only the flowers kind in front; teaching likewise", () => {
  const f = reduceGame(initialGame(), lay("flowers"));
  assert.equal(f.front, "flowers");
  assert.equal(outcome(f), "flowers");
  assert.deepEqual(f.laidOut, { flowers: true, teaching: false });
  const t = reduceGame(initialGame(), lay("teaching"));
  assert.equal(t.front, "teaching");
  assert.equal(outcome(t), "teaching");
  assert.deepEqual(t.laidOut, { flowers: false, teaching: true });
});

test("one at a time: laying out the other kind moves the front, and both flags stay remembered", () => {
  const both = run([lay("flowers"), lay("teaching")]);
  assert.deepEqual(both.laidOut, { flowers: true, teaching: true });
  assert.equal(both.front, "teaching");
  assert.equal(bothLaidOut(both), true);
  const back = reduceGame(both, lay("flowers"));
  assert.equal(back.front, "flowers");
  assert.deepEqual(back.laidOut, { flowers: true, teaching: true });
});

test("order independence: flowers then teaching and teaching then flowers end in the same laid-out set", () => {
  const a = run([lay("flowers"), { type: "RETRY" }, lay("teaching")]);
  const b = run([lay("teaching"), { type: "RETRY" }, lay("flowers")]);
  assert.deepEqual(a.laidOut, { flowers: true, teaching: true });
  assert.deepEqual(b.laidOut, { flowers: true, teaching: true });
  assert.equal(bothLaidOut(a), true);
  assert.equal(a.front, "teaching");
  assert.equal(b.front, "flowers");
  assert.deepEqual(run([lay("flowers"), lay("teaching")]), run([lay("flowers"), { type: "RETRY" }, lay("teaching")]));
  assert.deepEqual(run([lay("flowers"), lay("teaching")]).laidOut, run([lay("teaching"), lay("flowers")]).laidOut);
});

test("no-ops return the SAME object (same kind again, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, lay("flowers"));
  assert.equal(reduceGame(g1, lay("flowers")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, lay("sea")), g0);
  assert.equal(reduceGame(g0, { type: "LAY_OUT" }), g0);
  assert.equal(reduceGame(g1, { type: "WORSHIP" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "x" }), g1, "reading events never reach the game reducer");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "x" }), g1, "source events never reach the game reducer");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the kind in front but keeps what has been laid out", () => {
  const g = run([lay("teaching"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.deepEqual(g.laidOut, { flowers: false, teaching: true });
  assert.equal(outcome(g), null);
});

test("re-laying a kind already laid out keeps the laidOut object identity (no churn)", () => {
  const g1 = run([lay("flowers"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, lay("flowers"));
  assert.equal(g2.laidOut, g1.laidOut);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([lay("flowers"), lay("teaching")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, laidOut: { flowers: false, teaching: false } });
  assert.deepEqual(run([lay("flowers")], initialGame()), run([lay("flowers")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, lay("teaching"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.laidOut));
});

test("toneFor gives quiet, short, pure parameters only for a laid-out state", () => {
  const f = toneFor(run([lay("flowers")]));
  const t = toneFor(run([lay("teaching")]));
  for (const x of [f, t]) { assert.equal(x.kind, "lay-out"); assert.ok(x.gain <= 0.2 && x.seconds <= 2); }
  assert.deepEqual(toneFor(run([lay("flowers")])), f);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.35 ? lay("flowers") : x < 0.7 ? lay("teaching") : x < 0.9 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || KINDS.includes(a.front));
  assert.ok(typeof a.laidOut.flowers === "boolean" && typeof a.laidOut.teaching === "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/twin-sala.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
