import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/anatta.mjs";
import { AGGREGATE_IDS, GAME_EVENTS, allViewed, initialGame, isAggregate, isViewed, outcome, reduceGame, toneFor, viewedCount } from "../../../runtime/stages/anatta.mjs";

const openWin = (aggregate) => ({ type: "OPEN", aggregate });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { form: false, feeling: false, perception: false, formation: false, consciousness: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "anatta");
  assert.deepEqual([...GAME_EVENTS], ["OPEN", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().viewed));
});

test("initial game: no window open, nothing viewed, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.viewed, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(viewedCount(g), 0);
  assert.equal(allViewed(g), false);
  assert.equal(toneFor(g), null);
  for (const c of AGGREGATE_IDS) assert.equal(isViewed(g, c), false);
});

test("opening a tile: its window is in front and the tile is viewed", () => {
  const g = reduceGame(initialGame(), openWin("form"));
  assert.equal(g.front, "form");
  assert.equal(outcome(g), "form");
  assert.equal(isViewed(g, "form"), true);
  assert.deepEqual(g.viewed, { ...BLANK, form: true });
});

test("aggregate list is frozen with exact contents", () => {
  assert.deepEqual([...AGGREGATE_IDS], ["form", "feeling", "perception", "formation", "consciousness"]);
  assert.ok(Object.isFrozen(AGGREGATE_IDS));
  assert.ok(isAggregate("feeling") && !isAggregate("sea") && !isAggregate(null));
});

test("one window at a time: opening another tile moves the window and keeps both viewed", () => {
  const g = run([openWin("form"), openWin("feeling")]);
  assert.equal(g.front, "feeling");
  assert.equal(isViewed(g, "form"), true, "closeded tile stays in the viewed list");
  assert.equal(isViewed(g, "feeling"), true);
  assert.equal(viewedCount(g), 2);
  assert.equal(allViewed(g), false);
});

test("order independence: opening every tile in either order ends all viewed", () => {
  const fwd = run(AGGREGATE_IDS.map(openWin));
  const rev = run([...AGGREGATE_IDS].reverse().map(openWin));
  assert.equal(allViewed(fwd), true);
  assert.equal(allViewed(rev), true);
  assert.deepEqual(fwd.viewed, rev.viewed);
  assert.equal(fwd.front, "consciousness");
  assert.equal(rev.front, "form");
});

test("no-ops return the SAME object (window already open on this tile, retry with nothing open, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, openWin("perception"));
  assert.equal(reduceGame(g1, openWin("perception")), g1, "same tile again is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, openWin("sea")), g0);
  assert.equal(reduceGame(g0, { type: "OPEN" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([openWin("formation")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E17-SN2259" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E17-SN2259" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E17-SA34" }), g);
});

test("retry closes the open window but keeps what has been viewed", () => {
  const g = run([openWin("form"), openWin("feeling"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.equal(isViewed(g, "feeling"), true, "reopening is allowed; seen history is kept");
  assert.equal(isViewed(g, "form"), true);
  assert.equal(toneFor(g), null);
});

test("reopening a viewed tile keeps the viewed object identity (no churn)", () => {
  const g1 = run([openWin("consciousness"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, openWin("consciousness"));
  assert.equal(g2.viewed, g1.viewed);
  assert.equal(g2.front, "consciousness");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([openWin("form"), openWin("consciousness")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, viewed: BLANK });
  assert.deepEqual(run([openWin("form")], initialGame()), run([openWin("form")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, openWin("feeling"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.viewed));
});

test("toneFor gives quiet, short, pure parameters only for an open window", () => {
  const a = toneFor(run([openWin("perception")]));
  assert.equal(a.kind, "open"); assert.ok(a.gain <= 0.2 && a.seconds <= 2);
  assert.equal(a.aggregate, "perception");
  assert.deepEqual(toneFor(run([openWin("perception")])), a);
  assert.equal(toneFor(null), null);
  assert.equal(toneFor(initialGame()), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const aggs = [...AGGREGATE_IDS, "sea"];
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? openWin(aggs[Math.floor(rnd() * aggs.length)]) : r < 0.8 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const c of AGGREGATE_IDS) assert.equal(typeof a.viewed[c], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/anatta.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
