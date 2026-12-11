import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/quest.mjs";
import { GAME_EVENTS, STOPS, allViewed, initialGame, isViewed, outcome, reduceGame, toneFor, viewedCount } from "../../../runtime/stages/quest.mjs";

const walk = (to) => ({ type: "WALK_TO", to });
const back = () => ({ type: "RETURN_START" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const NONE_VIEWED = { door: false, first: false, second: false, forest: false, five: false, deer: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "quest");
  assert.deepEqual([...GAME_EVENTS], ["WALK_TO", "RETURN_START"]);
  assert.deepEqual([...STOPS], ["door", "first", "second", "forest", "five", "deer"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().viewed));
  assert.ok(Object.isFrozen(STOPS) && Object.isFrozen(GAME_EVENTS));
});

test("initial game: at the road start, nothing viewed, no outcome", () => {
  const g = initialGame();
  assert.equal(g.at, null);
  assert.deepEqual(g.viewed, NONE_VIEWED);
  assert.equal(outcome(g), null);
  assert.equal(allViewed(g), false);
  assert.equal(viewedCount(g), 0);
  assert.equal(toneFor(g), null);
  for (const s of STOPS) assert.equal(isViewed(g, s), false, s);
});

test("walking to a stop views only that stop and stands there", () => {
  const g = reduceGame(initialGame(), walk("first"));
  assert.equal(g.at, "first");
  assert.equal(outcome(g), "first");
  assert.equal(isViewed(g, "first"), true);
  assert.equal(isViewed(g, "door"), false);
  assert.equal(viewedCount(g), 1);
  assert.equal(allViewed(g), false);
});

test("walking the whole road in story order views every stop", () => {
  const g = run(STOPS.map(walk));
  assert.equal(g.at, "deer");
  assert.equal(allViewed(g), true);
  assert.equal(viewedCount(g), STOPS.length);
  assert.deepEqual(g.viewed, { door: true, first: true, second: true, forest: true, five: true, deer: true });
});

test("order independence: any order of walking ends with the same viewed record", () => {
  const forward = run(STOPS.map(walk));
  const backward = run([...STOPS].reverse().map(walk));
  const mixed = run([walk("five"), walk("door"), walk("deer"), walk("second"), walk("forest"), walk("first")]);
  assert.deepEqual(backward.viewed, forward.viewed);
  assert.deepEqual(mixed.viewed, forward.viewed);
  assert.equal(allViewed(backward), true);
  assert.equal(allViewed(mixed), true);
});

test("replay only views: walking back to a viewed stop never rewrites the record", () => {
  const g1 = run([walk("first"), walk("second")]);
  const g2 = reduceGame(g1, walk("first"));
  assert.equal(g2.at, "first");
  assert.equal(g2.viewed, g1.viewed, "viewed record object is untouched by a replay");
  assert.deepEqual(g2.viewed, g1.viewed);
  assert.equal(viewedCount(g2), 2);
  const g3 = reduceGame(g2, back());
  assert.equal(g3.at, null);
  assert.equal(g3.viewed, g1.viewed, "returning to the start also leaves the record alone");
});

test("no-ops return the SAME object (re-selecting the current stop, return at start, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, walk("door"));
  assert.equal(reduceGame(g1, walk("door")), g1, "same stop again is a no-op");
  assert.equal(reduceGame(g0, back()), g0, "already at the start");
  assert.equal(reduceGame(g0, walk("home")), g0);
  assert.equal(reduceGame(g0, { type: "WALK_TO" }), g0);
  assert.equal(reduceGame(g1, { type: "TELEPORT", to: "deer" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("return to start clears the viewpoint but keeps what was viewed", () => {
  const g = run([walk("forest"), walk("five"), back()]);
  assert.equal(g.at, null);
  assert.equal(outcome(g), null);
  assert.equal(isViewed(g, "forest"), true);
  assert.equal(isViewed(g, "five"), true);
  assert.equal(viewedCount(g), 2);
  assert.equal(toneFor(g), null);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(STOPS.map(walk));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { at: null, viewed: NONE_VIEWED });
  assert.deepEqual(run([walk("door")], initialGame()), run([walk("door")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run([walk("first")]);
  const snap = JSON.stringify(g);
  const n = reduceGame(g, walk("second"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.viewed));
  const empty = initialGame();
  const snap2 = JSON.stringify(empty);
  reduceGame(empty, walk("deer"));
  assert.equal(JSON.stringify(empty), snap2);
});

test("toneFor gives quiet, short, pure parameters only for a standing viewpoint", () => {
  const t = toneFor(run([walk("forest")]));
  assert.deepEqual(t, { kind: "step", stop: "forest", seconds: 0.35, lowpass: 1200, gain: 0.08, plink: false });
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(run([walk("forest")])), t);
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(run([walk("forest"), back()])), null);
});

test("isViewed is false for unknown stops", () => {
  const g = run(STOPS.map(walk));
  assert.equal(isViewed(g, "home"), false);
  assert.equal(isViewed(g, null), false);
  assert.equal(isViewed(g, undefined), false);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.6) return walk(STOPS[Math.floor(rnd() * STOPS.length)]);
    if (r < 0.8) return back();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.at === null || STOPS.includes(a.at));
  // the viewed record only ever grows along the stream
  let prevCount = 0;
  let g = initialGame();
  for (const e of evs) {
    g = reduceGame(g, e);
    const c = viewedCount(g);
    assert.ok(c >= prevCount, "viewed count never shrinks");
    prevCount = c;
  }
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/quest.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
