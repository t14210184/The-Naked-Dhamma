import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/empty-world.mjs";
import { GAME_EVENTS, WINDOWS, allOpened, initialGame, openedCount, outcome, reduceGame, toneFor } from "../../../runtime/stages/empty-world.mjs";

const open = (into) => ({ type: "OPEN", into });
const close = () => ({ type: "CLOSE" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL_FALSE = { eye: false, ear: false, nose: false, tongue: false, body: false, mind: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "empty-world");
  assert.deepEqual([...GAME_EVENTS], ["OPEN", "CLOSE"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().opened));
  assert.deepEqual([...WINDOWS], ["eye", "ear", "nose", "tongue", "body", "mind"]);
});

test("initial game: nothing in front, nothing opened, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.opened, ALL_FALSE);
  assert.equal(outcome(g), null);
  assert.equal(allOpened(g), false);
  assert.equal(openedCount(g), 0);
  assert.equal(toneFor(g), null);
});

test("opening a window puts it in front and marks only it opened; opening another makes it front", () => {
  const e = reduceGame(initialGame(), open("eye"));
  assert.equal(e.front, "eye");
  assert.equal(outcome(e), "eye");
  assert.deepEqual(e.opened, { ...ALL_FALSE, eye: true });
  const m = reduceGame(e, open("mind"));
  assert.equal(m.front, "mind");
  assert.deepEqual(m.opened, { ...ALL_FALSE, eye: true, mind: true });
  assert.equal(openedCount(m), 2);
});

test("all six windows open to allOpened, in forward and reverse order", () => {
  const fwd = run(WINDOWS.map(open));
  assert.equal(allOpened(fwd), true);
  assert.equal(openedCount(fwd), 6);
  assert.equal(fwd.front, "mind");
  const rev = run([...WINDOWS].reverse().map(open));
  assert.equal(allOpened(rev), true);
  assert.deepEqual(rev.opened, fwd.opened);
  assert.equal(rev.front, "eye");
});

test("no-ops return the SAME object (front window again, close with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, open("ear"));
  assert.equal(reduceGame(g1, open("ear")), g1);
  assert.equal(reduceGame(g0, close()), g0);
  assert.equal(reduceGame(g0, open("mouth")), g0);
  assert.equal(reduceGame(g0, { type: "OPEN" }), g0);
  assert.equal(reduceGame(g1, { type: "PEEK" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E77-SN35.85" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "eye" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("close clears the front window but keeps what has been opened", () => {
  const g = run([open("nose"), open("tongue"), close()]);
  assert.equal(g.front, null);
  assert.deepEqual(g.opened, { ...ALL_FALSE, nose: true, tongue: true });
  assert.equal(outcome(g), null);
});

test("re-opening an already opened window keeps the opened object identity (no churn)", () => {
  const g1 = run([open("body"), close()]);
  const g2 = reduceGame(g1, open("body"));
  assert.equal(g2.opened, g1.opened);
  assert.equal(g2.front, "body");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(WINDOWS.map(open));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, opened: ALL_FALSE });
  assert.deepEqual(run([open("eye")], initialGame()), run([open("eye")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, open("mind"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.opened));
});

test("toneFor gives quiet, short, pure parameters only for a window in front", () => {
  const e = toneFor(run([open("eye")]));
  assert.deepEqual(e, { kind: "open", into: "eye", seconds: 0.4, lowpass: 1100, gain: 0.1, lift: true });
  const m = toneFor(run([open("mind")]));
  assert.equal(m.kind, "open");
  assert.equal(m.into, "mind");
  assert.ok(m.gain <= 0.2 && m.seconds <= 2);
  assert.equal(toneFor(run([open("eye"), close()])), null);
  assert.deepEqual(toneFor(run([open("eye")])), e);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    return r < 0.5 ? open(WINDOWS[Math.floor(rnd() * 6)]) : r < 0.8 ? close() : { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || WINDOWS.includes(a.front));
  assert.equal(openedCount(a), WINDOWS.filter((w) => a.opened[w]).length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/empty-world.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
