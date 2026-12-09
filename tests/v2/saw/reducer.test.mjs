import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/saw.mjs";
import { GAME_EVENTS, PANELS, allShown, initialGame, nextPanel, outcome, reduceGame, toneFor } from "../../../runtime/stages/saw.mjs";

const step = (panel) => ({ type: "STEP", card: panel, into: panel });
const cross = (card, into) => ({ type: "STEP", card, into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "saw");
  assert.deepEqual([...GAME_EVENTS], ["STEP", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().shown));
});

test("initial game: nothing in front, nothing shown, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.shown, { vede: false, turn: false, saw: false });
  assert.equal(outcome(g), null);
  assert.equal(allShown(g), false);
  assert.equal(nextPanel(g), "vede");
  assert.equal(toneFor(g), null);
});

test("stepping reveals panels in story order, one at a time", () => {
  const a = reduceGame(initialGame(), step("vede"));
  assert.equal(a.front, "vede");
  assert.equal(outcome(a), "vede");
  assert.deepEqual(a.shown, { vede: true, turn: false, saw: false });
  assert.equal(nextPanel(a), "turn");
  const b = reduceGame(a, step("turn"));
  assert.equal(b.front, "turn");
  assert.deepEqual(b.shown, { vede: true, turn: true, saw: false });
  assert.equal(nextPanel(b), "saw");
  const c = reduceGame(b, step("saw"));
  assert.equal(c.front, "saw");
  assert.deepEqual(c.shown, { vede: true, turn: true, saw: true });
  assert.equal(allShown(c), true);
  assert.equal(nextPanel(c), null);
});

test("a panel can never be skipped: out-of-order steps are rejected with the SAME object", () => {
  const g0 = initialGame();
  assert.equal(reduceGame(g0, step("turn")), g0, "turn before vede");
  assert.equal(reduceGame(g0, step("saw")), g0, "saw before vede");
  const g1 = run([step("vede")]);
  assert.equal(reduceGame(g1, step("saw")), g1, "saw before turn");
  const g2 = run([step("vede"), step("turn")]);
  assert.equal(reduceGame(g2, step("vede")), g2, "an already shown panel stays a no-op");
});

test("a card can never land on another panel's slot (no merged panels)", () => {
  for (const [card, into] of [["vede", "turn"], ["vede", "saw"], ["turn", "vede"], ["turn", "saw"], ["saw", "vede"], ["saw", "turn"]]) {
    const g0 = initialGame();
    assert.equal(reduceGame(g0, cross(card, into)), g0, `${card} onto ${into} must be rejected`);
  }
  const g1 = run([step("vede")]);
  assert.equal(reduceGame(g1, cross("vede", "turn")), g1, "wrong slot after the next panel is due");
  assert.equal(g1.shown.turn, false, "turn was never revealed by the wrong card");
});

test("no-ops return the SAME object (same panel again, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, step("vede"));
  assert.equal(reduceGame(g1, step("vede")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, step("sea")), g0);
  assert.equal(reduceGame(g0, { type: "STEP" }), g0);
  assert.equal(reduceGame(g0, { type: "STEP", card: "vede" }), g0);
  assert.equal(reduceGame(g0, { type: "STEP", into: "vede" }), g0);
  assert.equal(reduceGame(g1, { type: "POUR", into: "cup" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the panel in front but keeps what has been shown", () => {
  const before = run([step("vede"), step("turn")]);
  const g = reduceGame(before, { type: "RETRY" });
  assert.equal(g.shown, before.shown, "retry keeps the shown object identity (no churn)");
  assert.equal(g.front, null);
  assert.deepEqual(g.shown, { vede: true, turn: true, saw: false });
  assert.equal(outcome(g), null);
  assert.equal(nextPanel(g), "saw");
  assert.equal(reduceGame(g, step("saw")).front, "saw", "the next panel still steps after a retry");
});

test("a rejected step churns nothing: retry keeps the shown object identity", () => {
  const g1 = run([step("vede"), { type: "RETRY" }]);
  assert.equal(reduceGame(g1, step("vede")), g1, "re-stepping a shown panel is the same object");
  assert.equal(reduceGame(g1, step("saw")), g1, "skipping ahead is the same object");
  assert.deepEqual(reduceGame(g1, step("turn")).shown, { vede: true, turn: true, saw: false });
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([step("vede"), step("turn"), step("saw")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, shown: { vede: false, turn: false, saw: false } });
  assert.deepEqual(run([step("vede")], initialGame()), run([step("vede")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, step("vede"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.shown));
});

test("toneFor gives quiet, short, pure parameters only for a panel in front", () => {
  const v = toneFor(run([step("vede")]));
  const t = toneFor(run([step("vede"), step("turn")]));
  const s = toneFor(run([step("vede"), step("turn"), step("saw")]));
  for (const tone of [v, t, s]) { assert.equal(tone.kind, "step"); assert.ok(tone.gain <= 0.2 && tone.seconds <= 2); }
  assert.deepEqual(toneFor(run([step("vede")])), v);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    if (x < 0.2) return step("vede");
    if (x < 0.4) return step("turn");
    if (x < 0.6) return step("saw");
    if (x < 0.75) return cross("vede", "saw");
    if (x < 0.9) return { type: "RETRY" };
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || PANELS.includes(a.front));
  // invariant under any stream: panels are only ever revealed in story order
  if (a.shown.saw) assert.ok(a.shown.vede && a.shown.turn, "saw shown implies the earlier panels are shown");
  if (a.shown.turn) assert.ok(a.shown.vede, "turn shown implies vede is shown");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/saw.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
