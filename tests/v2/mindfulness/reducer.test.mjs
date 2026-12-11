import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/mindfulness.mjs";
import { CARD_IDS, GAME_EVENTS, allTurned, initialGame, isCard, isTurned, outcome, reduceGame, toneFor, turnedCount } from "../../../runtime/stages/mindfulness.mjs";

const turn = (card) => ({ type: "TURN", card });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL_OFF = { body: false, feeling: false, mind: false, dhamma: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "mindfulness");
  assert.deepEqual([...GAME_EVENTS], ["TURN", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().turned));
  assert.deepEqual([...CARD_IDS], ["body", "feeling", "mind", "dhamma"]);
  assert.ok(Object.isFrozen(CARD_IDS));
});

test("initial game: nothing face-up, nothing turned, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.turned, ALL_OFF);
  assert.equal(outcome(g), null);
  assert.equal(allTurned(g), false);
  assert.equal(turnedCount(g), 0);
  assert.equal(toneFor(g), null);
  for (const c of CARD_IDS) assert.equal(isTurned(g, c), false);
  assert.equal(isCard("sea"), false);
  assert.equal(isTurned(g, "sea"), false);
});

test("turning a card puts only that card face-up; the turned record grows one card at a time", () => {
  const b = reduceGame(initialGame(), turn("body"));
  assert.equal(b.front, "body");
  assert.equal(outcome(b), "body");
  assert.deepEqual(b.turned, { body: true, feeling: false, mind: false, dhamma: false });
  const f = reduceGame(b, turn("feeling"));
  assert.equal(f.front, "feeling", "only one card is face-up at a time");
  assert.deepEqual(f.turned, { body: true, feeling: true, mind: false, dhamma: false });
  assert.equal(turnedCount(f), 2);
  assert.equal(isTurned(f, "body"), true);
  assert.equal(isTurned(f, "dhamma"), false);
});

test("order independence: any order of turning all four ends in the same turned set", () => {
  const fwd = run([turn("body"), turn("feeling"), turn("mind"), turn("dhamma")]);
  const rev = run([turn("dhamma"), turn("mind"), turn("feeling"), turn("body")]);
  const mid = run([turn("mind"), retry(), turn("body"), turn("dhamma"), turn("feeling")]);
  for (const g of [fwd, rev, mid]) {
    assert.deepEqual(g.turned, { body: true, feeling: true, mind: true, dhamma: true });
    assert.equal(allTurned(g), true);
  }
  assert.equal(fwd.front, "dhamma");
  assert.equal(rev.front, "body");
  assert.equal(mid.front, "feeling");
});

test("same-value re-select is a no-op: turning the face-up card again returns the SAME object", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, turn("mind"));
  assert.equal(reduceGame(g1, turn("mind")), g1);
  assert.equal(reduceGame(g0, turn("sea")), g0);
  assert.equal(reduceGame(g0, { type: "TURN" }), g0);
  assert.equal(reduceGame(g0, { type: "TURN", card: null }), g0);
  assert.equal(reduceGame(g1, { type: "BREATHE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "x" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "x" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry turns the face-up card back but keeps what has been turned; retry with nothing face-up is a no-op", () => {
  const g = run([turn("feeling"), turn("dhamma"), retry()]);
  assert.equal(g.front, null);
  assert.deepEqual(g.turned, { body: false, feeling: true, mind: false, dhamma: true });
  assert.equal(outcome(g), null);
  assert.equal(reduceGame(g, retry()), g);
  assert.equal(reduceGame(initialGame(), retry()), initialGame());
});

test("re-turning a card already turned keeps the turned object identity (no churn)", () => {
  const g1 = run([turn("body"), retry()]);
  const g2 = reduceGame(g1, turn("body"));
  assert.equal(g2.turned, g1.turned);
  assert.equal(g2.front, "body");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([turn("body"), turn("feeling"), turn("mind"), turn("dhamma")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, turned: ALL_OFF });
  assert.deepEqual(run([turn("body")], initialGame()), run([turn("body")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, turn("dhamma"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.turned));
});

test("toneFor gives quiet, short, pure parameters only for a face-up state", () => {
  for (const c of CARD_IDS) {
    const t = toneFor(run([turn(c)]));
    assert.equal(t.kind, "turn");
    assert.equal(t.card, c);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  }
  assert.deepEqual(toneFor(run([turn("mind")])), toneFor(run([turn("mind")])));
  assert.equal(toneFor(run([turn("mind"), retry()])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.6) return turn(CARD_IDS[Math.floor(rnd() * 4)]);
    if (r < 0.8) return retry();
    if (r < 0.9) return turn("sea");
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || CARD_IDS.includes(a.front));
  assert.ok(typeof a.turned.body === "boolean" && typeof a.turned.dhamma === "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/mindfulness.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
