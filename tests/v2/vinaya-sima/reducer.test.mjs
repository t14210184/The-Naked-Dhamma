import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-sima.mjs";
import { EDGES, GAME_EVENTS, POSTS, allMarked, allTried, edgeJoined, initialGame, isMarked, markedCount, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-sima.mjs";

const mark = (post) => ({ type: "MARK", post });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL = ["nw", "ne", "se", "sw"];
// (deterministic stream below uses only these four posts)

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-sima");
  assert.deepEqual([...GAME_EVENTS], ["MARK", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().marked));
  assert.ok(Object.isFrozen(initialGame().tried));
  assert.deepEqual([...POSTS], ALL);
  assert.ok(Object.isFrozen(POSTS));
  assert.deepEqual(EDGES.map((e) => [...e]), [["nw", "ne"], ["ne", "se"], ["se", "sw"], ["sw", "nw"]]);
  assert.ok(Object.isFrozen(EDGES) && EDGES.every((e) => Object.isFrozen(e)));
});

test("initial game: nothing marked, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.marked, { nw: false, ne: false, se: false, sw: false });
  assert.deepEqual(g.tried, { nw: false, ne: false, se: false, sw: false });
  assert.equal(outcome(g), null);
  assert.equal(allMarked(g), false);
  assert.equal(allTried(g), false);
  assert.equal(markedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(toneFor(g), null);
  for (const p of ALL) assert.equal(isMarked(g, p), false);
});

test("marking a post: front is that post; outcome is the post until the frame closes", () => {
  const g = reduceGame(initialGame(), mark("nw"));
  assert.equal(g.front, "nw");
  assert.equal(outcome(g), "nw");
  assert.equal(isMarked(g, "nw"), true);
  assert.deepEqual(g.marked, { nw: true, ne: false, se: false, sw: false });
  assert.deepEqual(g.tried, { nw: true, ne: false, se: false, sw: false });
  assert.equal(markedCount(g), 1);
});

test("marking all four posts in any order closes the frame (outcome complete)", () => {
  for (const order of [ALL, [...ALL].reverse(), ["ne", "sw", "nw", "se"]]) {
    const g = run(order.map(mark));
    assert.equal(allMarked(g), true);
    assert.equal(allTried(g), true);
    assert.equal(markedCount(g), 4);
    assert.equal(outcome(g), "complete");
    assert.equal(g.front, order[order.length - 1]);
    for (const [a, b] of EDGES) assert.equal(edgeJoined(g, a, b), true, `${a}-${b}`);
  }
});

test("edges join only when both neighbouring posts are marked", () => {
  const g = run([mark("nw"), mark("ne")]);
  assert.equal(edgeJoined(g, "nw", "ne"), true);
  assert.equal(edgeJoined(g, "ne", "se"), false);
  assert.equal(edgeJoined(g, "se", "sw"), false);
  assert.equal(edgeJoined(g, "sw", "nw"), false);
  assert.equal(edgeJoined(g, "nw", "moon"), false);
  assert.equal(edgeJoined(g, "moon", "nw"), false);
  assert.equal(isMarked(g, "moon"), false);
});

test("no-ops return the SAME object (same post again, retry with nothing marked, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, mark("se"));
  assert.equal(reduceGame(g1, mark("se")), g1);
  assert.equal(reduceGame(g0, retry()), g0);
  assert.equal(reduceGame(g0, mark("centre")), g0);
  assert.equal(reduceGame(g0, { type: "MARK" }), g0);
  assert.equal(reduceGame(g1, { type: "POUR", into: "se" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state (they never reach this reducer as events)", () => {
  const g = run([mark("nw"), mark("ne")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E11-SIMA-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-SIMA-pali" }), g);
});

test("retry unmarks only the front post and keeps what was tried", () => {
  const g = run([mark("nw"), mark("ne"), retry()]);
  assert.equal(g.front, null);
  assert.deepEqual(g.marked, { nw: true, ne: false, se: false, sw: false });
  assert.deepEqual(g.tried, { nw: true, ne: true, se: false, sw: false });
  assert.equal(outcome(g), null);
  assert.equal(edgeJoined(g, "nw", "ne"), false);
});

test("retry after the frame closes reopens it; re-marking closes it again", () => {
  const closed = run(ALL.map(mark));
  const opened = reduceGame(closed, retry());
  assert.equal(allMarked(opened), false);
  assert.equal(markedCount(opened), 3);
  assert.equal(allTried(opened), true);
  const reclosed = reduceGame(opened, mark("sw"));
  assert.equal(allMarked(reclosed), true);
  assert.equal(outcome(reclosed), "complete");
});

test("re-marking a post already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([mark("nw"), retry()]);
  const g2 = reduceGame(g1, mark("nw"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(ALL.map(mark));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, marked: { nw: false, ne: false, se: false, sw: false }, tried: { nw: false, ne: false, se: false, sw: false } });
  assert.deepEqual(run([mark("nw")], initialGame()), run([mark("nw")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, mark("ne"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.marked) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a marked state; complete flag only when closed", () => {
  const one = toneFor(run([mark("nw")]));
  const closed = toneFor(run(ALL.map(mark)));
  for (const t of [one, closed]) { assert.equal(t.kind, "mark"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(one.complete, undefined);
  assert.equal(closed.complete, true);
  assert.equal(closed.post, "sw");
  assert.equal(toneFor(initialGame()), null);
  assert.deepEqual(toneFor(run([mark("nw")])), one);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.5 ? mark(ALL[Math.floor(x * 8) % 4]) : x < 0.85 ? retry() : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || POSTS.includes(a.front));
  assert.equal(markedCount(a), POSTS.filter((p) => a.marked[p]).length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-sima.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
