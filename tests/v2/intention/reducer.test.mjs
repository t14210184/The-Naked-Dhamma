import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/intention.mjs";
import { GAME_EVENTS, POINT_IDS, allOpened, initialGame, isOpened, isPoint, openedCount, outcome, reduceGame, toneFor } from "../../../runtime/stages/intention.mjs";

const open = (point) => ({ type: "OPEN", point });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { arising: false, diversity: false, result: false, cessation: false, path: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "intention");
  assert.deepEqual([...GAME_EVENTS], ["OPEN", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().opened));
  assert.deepEqual([...POINT_IDS], ["arising", "diversity", "result", "cessation", "path"]);
  assert.ok(Object.isFrozen(POINT_IDS));
  assert.ok(Object.isFrozen(GAME_EVENTS));
});

test("initial game: nothing open, nothing opened, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.opened, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(openedCount(g), 0);
  assert.equal(allOpened(g), false);
  assert.equal(toneFor(g), null);
  for (const p of POINT_IDS) assert.equal(isOpened(g, p), false);
});

test("opening a point puts only that point in front and remembers it", () => {
  const g = reduceGame(initialGame(), open("arising"));
  assert.equal(g.front, "arising");
  assert.equal(outcome(g), "arising");
  assert.deepEqual(g.opened, { ...BLANK, arising: true });
  assert.equal(isOpened(g, "arising"), true);
  assert.equal(isOpened(g, "path"), false);
  assert.equal(openedCount(g), 1);
  assert.equal(allOpened(g), false);
});

test("one at a time: opening another point replaces the front, keeping the earlier point opened", () => {
  const g = run([open("arising"), open("cessation")]);
  assert.equal(g.front, "cessation");
  assert.deepEqual(g.opened, { ...BLANK, arising: true, cessation: true });
  assert.equal(openedCount(g), 2, "both remembered, only one in front");
});

test("all five opened in any order reaches allOpened; partial opens do not", () => {
  const fwd = run(POINT_IDS.map(open));
  const rev = run([...POINT_IDS].reverse().map(open));
  assert.equal(allOpened(fwd), true);
  assert.equal(allOpened(rev), true);
  assert.deepEqual(fwd.opened, rev.opened);
  assert.equal(fwd.front, "path");
  assert.equal(rev.front, "arising");
  assert.equal(allOpened(run([open("arising"), open("diversity"), open("result"), open("cessation")])), false);
});

test("re-opening the point already in front is a no-op returning the SAME object", () => {
  const g = run([open("result")]);
  assert.equal(reduceGame(g, open("result")), g);
});

test("re-opening an earlier point keeps the opened object identity (no churn)", () => {
  const g1 = run([open("arising"), open("result")]);
  const g2 = reduceGame(g1, open("arising"));
  assert.equal(g2.front, "arising");
  assert.equal(g2.opened, g1.opened, "opened set unchanged when the point was already opened");
  assert.equal(openedCount(g2), 2);
});

test("RETRY closes the front point but keeps what has been opened", () => {
  const g = run([open("arising"), open("path"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.deepEqual(g.opened, { ...BLANK, arising: true, path: true });
  assert.equal(allOpened(run([...POINT_IDS.map(open), { type: "RETRY" }])), true, "closing after all opened keeps allOpened");
});

test("no-ops return the SAME object (bad points, retry with nothing open, unknown and core events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, open("diversity"));
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, open("nowhere")), g0);
  assert.equal(reduceGame(g0, open(null)), g0);
  assert.equal(reduceGame(g0, open(undefined)), g0);
  assert.equal(reduceGame(g0, { type: "OPEN" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "x" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "y" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
  assert.equal(reduceGame(g1, {}), g1);
});

test("isPoint / isOpened reject unknown and non-string ids", () => {
  const g = run([open("cessation")]);
  assert.equal(isPoint("cessation"), true);
  assert.equal(isPoint("Cessation"), false);
  assert.equal(isPoint(""), false);
  assert.equal(isPoint(null), false);
  assert.equal(isOpened(g, "cessation"), true);
  assert.equal(isOpened(g, "nope"), false);
  assert.equal(isOpened(g, null), false);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(POINT_IDS.map(open));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, opened: BLANK });
  assert.deepEqual(run([open("path")], initialGame()), run([open("path")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run([open("arising")]);
  const snap = JSON.stringify(g);
  const n = reduceGame(g, open("result"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.opened));
  assert.notEqual(n.opened, g.opened);
});

test("toneFor gives quiet, short, pure parameters only for an open state", () => {
  for (const p of POINT_IDS) {
    const t = toneFor(run([open(p)]));
    assert.equal(t.kind, "open");
    assert.equal(t.point, p);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
    assert.deepEqual(toneFor(run([open(p)])), t);
  }
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(null), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 98765;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 500 }, (_, i) => {
    const r = rnd();
    if (r < 0.55) return open(POINT_IDS[Math.floor(rnd() * POINT_IDS.length)]);
    if (r < 0.75) return { type: "RETRY" };
    if (r < 0.85) return open("bogus" + i);
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || POINT_IDS.includes(a.front));
  assert.ok(openedCount(a) >= 0 && openedCount(a) <= POINT_IDS.length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/intention.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
