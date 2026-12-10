import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-uposatha.mjs";
import { GAME_EVENTS, SIZES, SIZE_COUNTS, allTried, figureCount, initialGame, isSize, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-uposatha.mjs";

const out = (size) => ({ type: "SET_OUT", size });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { one: false, two: false, three: false, four: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-uposatha");
  assert.deepEqual([...GAME_EVENTS], ["SET_OUT", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing set out, nothing tried, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.tried, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(figureCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("setting out a size puts exactly that many figures on the seats", () => {
  for (const size of SIZES) {
    const g = reduceGame(initialGame(), out(size));
    assert.equal(g.front, size);
    assert.equal(outcome(g), size);
    assert.equal(figureCount(g), SIZE_COUNTS[size], size);
    assert.deepEqual(g.tried, { ...BLANK, [size]: true });
  }
  assert.deepEqual({ ...SIZE_COUNTS }, { one: 1, two: 2, three: 3, four: 4 });
});

test("size and count lists are frozen with exact contents", () => {
  assert.deepEqual([...SIZES], ["one", "two", "three", "four"]);
  assert.ok(Object.isFrozen(SIZES));
  assert.ok(Object.isFrozen(SIZE_COUNTS));
  assert.ok(Object.isFrozen(GAME_EVENTS));
  assert.ok(isSize("two") && isSize("four") && !isSize("five") && !isSize(null) && !isSize(""));
});

test("order independence: setting out every size in either order ends all tried", () => {
  const fwd = run(SIZES.map(out));
  const rev = run([...SIZES].reverse().map(out));
  assert.equal(allTried(fwd), true);
  assert.equal(allTried(rev), true);
  assert.equal(triedCount(fwd), 4);
  assert.deepEqual(fwd.tried, rev.tried);
  assert.equal(fwd.front, "four");
  assert.equal(rev.front, "one");
  // setting out a different size directly (no explicit retry) is the same as retry + set out
  assert.deepEqual(run([out("one"), out("four")]), run([out("one"), { type: "RETRY" }, out("four")]));
});

test("no-ops return the SAME object (same size again, retry with nothing out, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, out("three"));
  assert.equal(reduceGame(g1, out("three")), g1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, out("five")), g0);
  assert.equal(reduceGame(g0, out("person")), g0);
  assert.equal(reduceGame(g0, { type: "SET_OUT" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([out("two")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E11-UP-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-UP-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-UP-dharm" }), g);
});

test("retry takes the front group back but keeps what has been tried", () => {
  const g = run([out("one"), out("four"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.equal(figureCount(g), 0);
  assert.equal(g.tried.one, true, "tried history kept");
  assert.equal(g.tried.four, true, "tried history kept");
  assert.equal(toneFor(g), null);
});

test("re-setting out a size already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([out("two"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, out("two"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(g2.front, "two");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([out("one"), out("four")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, tried: BLANK });
  assert.deepEqual(run([out("three")], initialGame()), run([out("three")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, out("four"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a group on the seats", () => {
  for (const size of SIZES) {
    const t = toneFor(run([out(size)]));
    assert.equal(t.kind, "set-out");
    assert.equal(t.size, size);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  }
  assert.deepEqual(toneFor(run([out("one")])), toneFor(run([out("one")])));
  assert.equal(toneFor(null), null);
  assert.equal(toneFor(initialGame()), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const sizes = [...SIZES, "five", null];
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? out(sizes[Math.floor(rnd() * sizes.length)]) : r < 0.8 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const s of SIZES) assert.equal(typeof a.tried[s], "boolean");
  assert.ok(a.front === null || isSize(a.front));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-uposatha.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
