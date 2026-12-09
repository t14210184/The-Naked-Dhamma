import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/brahma.mjs";
import { GAME_EVENTS, STEPS, allSeen, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/brahma.mjs";

const view = (step) => ({ type: "VIEW", step });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const SEEN_NONE = { first: false, wish: false, creator: false, followers: false, memory: false, net: false, release: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "brahma");
  assert.deepEqual([...GAME_EVENTS], ["VIEW", "RETRY"]);
  assert.deepEqual([...STEPS], ["first", "wish", "creator", "followers", "memory", "net", "release"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().seen));
  assert.ok(Object.isFrozen(STEPS) && Object.isFrozen(GAME_EVENTS));
});

test("initial game: viewpoint nowhere, nothing seen, no outcome", () => {
  const g = initialGame();
  assert.equal(g.viewing, null);
  assert.deepEqual(g.seen, SEEN_NONE);
  assert.equal(outcome(g), null);
  assert.equal(allSeen(g), false);
  assert.equal(toneFor(g), null);
});

test("viewing a step: viewpoint moves there and the step is marked seen", () => {
  const g = reduceGame(initialGame(), view("first"));
  assert.equal(g.viewing, "first");
  assert.equal(outcome(g), "first");
  assert.deepEqual(g.seen, { ...SEEN_NONE, first: true });
  const h = reduceGame(g, view("release"));
  assert.equal(h.viewing, "release");
  assert.deepEqual(h.seen, { ...SEEN_NONE, first: true, release: true });
});

test("replay order is free: late step first still records only that step as seen", () => {
  const g = run([view("release"), view("first")]);
  assert.equal(g.viewing, "first");
  assert.deepEqual(g.seen, { ...SEEN_NONE, first: true, release: true });
  assert.equal(allSeen(g), false);
  const all = run(STEPS.map(view));
  assert.equal(allSeen(all), true);
  assert.equal(all.viewing, "release");
});

test("no-ops return the SAME object (same step again, retry with nowhere viewed, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, view("wish"));
  assert.equal(reduceGame(g1, view("wish")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, view("middle")), g0);
  assert.equal(reduceGame(g0, { type: "VIEW" }), g0);
  assert.equal(reduceGame(g1, { type: "CREATE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([view("creator")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E00-BRAHMA-DN1" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E00-BRAHMA-DA21" }), g);
  assert.equal(reduceGame(initialGame(), { type: "SOURCE_VIEW", id: "E00-BRAHMA-DN1" }), initialGame());
});

test("retry clears the viewpoint but keeps what has been seen; seen identity is kept on re-view", () => {
  const g = run([view("first"), view("wish"), { type: "RETRY" }]);
  assert.equal(g.viewing, null);
  assert.equal(outcome(g), null);
  assert.deepEqual(g.seen, { ...SEEN_NONE, first: true, wish: true });
  const g2 = reduceGame(g, view("wish"));
  assert.equal(g2.seen, g.seen, "re-viewing a seen step keeps the seen object identity (no churn)");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(STEPS.map(view));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { viewing: null, seen: SEEN_NONE });
  assert.deepEqual(run([view("net")], initialGame()), run([view("net")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, view("memory"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.seen));
});

test("toneFor gives quiet, short, pure parameters only for a viewing state", () => {
  const t = toneFor(run([view("net")]));
  assert.equal(t.kind, "view");
  assert.equal(t.step, "net");
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(run([view("net")])), t);
  assert.equal(toneFor(run([view("net"), { type: "RETRY" }])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    if (x < 0.55) return view(STEPS[Math.floor(rnd() * STEPS.length)]);
    if (x < 0.8) return { type: "RETRY" };
    if (x < 0.9) return { type: "SOURCE_VIEW", id: "E00-BRAHMA-DN1" };
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.viewing === null || STEPS.includes(a.viewing));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/brahma.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
