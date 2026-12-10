import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-quorum.mjs";
import { GAME_EVENTS, MAX_SEATED, SIZES, SIZE_COUNTS, allTried, figureCount, initialGame, isSize, outcome, reduceGame, sizeForCount, toneFor, triedCount } from "../../../runtime/stages/vinaya-quorum.mjs";

const SEAT = () => ({ type: "SEAT" });
const UNSEAT = () => ({ type: "UNSEAT" });
const seats = (n) => Array.from({ length: n }, SEAT);
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { four: false, five: false, ten: false, twenty: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-quorum");
  assert.deepEqual([...GAME_EVENTS], ["SEAT", "UNSEAT"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nobody seated, nothing tried, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.seated, 0);
  assert.deepEqual(g.tried, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(figureCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("seating one at a time: each figure adds exactly one to the mat", () => {
  for (let n = 1; n <= MAX_SEATED; n++) {
    const g = run(seats(n));
    assert.equal(g.seated, n, `after ${n} SEAT events`);
    assert.equal(figureCount(g), n);
  }
});

test("skeleton sizes and counts are frozen with exact contents from the claim statement", () => {
  assert.deepEqual([...SIZES], ["four", "five", "ten", "twenty"]);
  assert.deepEqual({ ...SIZE_COUNTS }, { four: 4, five: 5, ten: 10, twenty: 20 });
  assert.equal(MAX_SEATED, 20);
  assert.ok(Object.isFrozen(SIZES));
  assert.ok(Object.isFrozen(SIZE_COUNTS));
  assert.ok(Object.isFrozen(GAME_EVENTS));
  assert.ok(isSize("four") && isSize("twenty") && !isSize("three") && !isSize(null) && !isSize(""));
});

test("outcome is the skeleton size at 4/5/10/20 and null between sizes", () => {
  assert.equal(sizeForCount(4), "four");
  assert.equal(sizeForCount(5), "five");
  assert.equal(sizeForCount(10), "ten");
  assert.equal(sizeForCount(20), "twenty");
  for (const n of [0, 1, 2, 3, 6, 7, 8, 9, 11, 15, 19, 21, -1]) assert.equal(sizeForCount(n), null, `count ${n}`);
  assert.equal(outcome(run(seats(4))), "four");
  assert.equal(outcome(run(seats(5))), "five");
  assert.equal(outcome(run(seats(10))), "ten");
  assert.equal(outcome(run(seats(20))), "twenty");
  assert.equal(outcome(run(seats(7))), null, "between-counts carry no skeleton verdict");
});

test("reaching a skeleton size marks it tried; between-counts mark nothing", () => {
  const g7 = run(seats(7));
  assert.deepEqual(g7.tried, { ...BLANK, four: true, five: true });
  const g3 = run(seats(3));
  assert.deepEqual(g3.tried, BLANK);
  assert.equal(triedCount(run(seats(20))), 4);
  assert.equal(allTried(run(seats(20))), true);
});

test("no-ops return the SAME object (seat at full mat, unseat at empty mat, bad events)", () => {
  const g0 = initialGame();
  const full = run(seats(MAX_SEATED));
  assert.equal(reduceGame(full, SEAT()), full, "seat at full mat is a no-op");
  assert.equal(reduceGame(g0, UNSEAT()), g0, "unseat at empty mat is a no-op");
  assert.equal(reduceGame(g0, { type: "SEAT_OUT" }), g0);
  assert.equal(reduceGame(g0, { type: "SET_OUT", size: "four" }), g0);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, { type: "TASTE" }), g0);
  assert.equal(reduceGame(g0, { type: "RESET" }), g0, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g0, null), g0);
  assert.equal(reduceGame(g0, undefined), g0);
  assert.equal(reduceGame(g0, {}), g0);
});

test("reading and source events never change game state", () => {
  const g = run(seats(4));
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E11-QUORUM-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-QUORUM-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-QUORUM-mula" }), g);
});

test("unseat takes one figure back at a time and keeps what has been tried", () => {
  const g = run([...seats(5), UNSEAT(), UNSEAT(), UNSEAT()]);
  assert.equal(g.seated, 2);
  assert.equal(outcome(g), null);
  assert.deepEqual(g.tried, { ...BLANK, four: true, five: true }, "tried history kept after unseating");
  const g0 = run([...seats(20), ...Array.from({ length: 20 }, UNSEAT)]);
  assert.equal(g0.seated, 0);
  assert.equal(allTried(g0), true, "all tried kept with an empty mat");
});

test("re-seating to a size already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([...seats(4), UNSEAT()]);
  assert.equal(g1.seated, 3);
  const g2 = reduceGame(g1, SEAT());
  assert.equal(g2.seated, 4);
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(seats(10));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { seated: 0, tried: BLANK });
  assert.deepEqual(run(seats(4), initialGame()), run(seats(4), initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run(seats(4));
  const snap = JSON.stringify(g);
  const n = reduceGame(g, SEAT());
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for seat/unseat directions", () => {
  const up = toneFor(run(seats(4)), "seat");
  assert.deepEqual(up, { kind: "seat", seated: 4, seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true });
  const down = toneFor(run(seats(4)), "unseat");
  assert.deepEqual(down, { kind: "unseat", seated: 4, seconds: 0.5, lowpass: 800, gain: 0.1, soft: true });
  assert.ok(up.gain <= 0.2 && up.seconds <= 2 && down.gain <= 0.2 && down.seconds <= 2);
  assert.deepEqual(toneFor(run(seats(4)), "seat"), up);
  assert.equal(toneFor(null, "seat"), null);
  assert.equal(toneFor(run(seats(4)), null), null);
  assert.equal(toneFor(run(seats(4)), "jump"), null);
  assert.equal(toneFor(initialGame()), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? SEAT() : r < 0.85 ? UNSEAT() : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.seated >= 0 && a.seated <= MAX_SEATED);
  for (const s of SIZES) assert.equal(typeof a.tried[s], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-quorum.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
