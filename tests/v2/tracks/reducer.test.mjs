import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as stage from "../../../runtime/stages/tracks.mjs";
import { createStore, replay } from "./harness-store.mjs";

const { initialGame, reduceGame, GAME_EVENTS, LAST, CLUES } = stage;
const run = (g, ...types) => types.reduce((acc, t) => reduceGame(acc, typeof t === "string" ? { type: t } : t), g);

test("contract: id, events, frozen initial state", () => {
  assert.equal(stage.id, "tracks");
  assert.deepEqual([...GAME_EVENTS].sort(), ["CONCLUDE", "INSPECT", "LOOK_AHEAD", "LOOK_BACK", "STAND"]);
  const g = initialGame();
  assert.ok(Object.isFrozen(g) && Object.isFrozen(g.inspected));
  assert.equal(g.pos, 0); assert.equal(g.verdict, null); assert.equal(g.seen, false);
});

test("no-op events return the SAME object", () => {
  const g0 = initialGame();
  assert.equal(reduceGame(g0, { type: "LOOK_BACK" }), g0, "back at start");
  assert.equal(reduceGame(g0, { type: "INSPECT" }), g0, "nothing to inspect at start");
  assert.equal(reduceGame(g0, { type: "STAND" }), g0, "already standing");
  assert.equal(reduceGame(g0, { type: "NOPE" }), g0);
  assert.equal(reduceGame(g0, null), g0);
  assert.equal(reduceGame(g0, undefined), g0);
  assert.equal(reduceGame(g0, "LOOK_AHEAD"), g0);
  const g1 = run(g0, "LOOK_AHEAD", "INSPECT");
  assert.equal(reduceGame(g1, { type: "INSPECT" }), g1, "already inspecting");
  const end = run(g0, ...Array(LAST).fill("LOOK_AHEAD"));
  assert.equal(reduceGame(end, { type: "LOOK_AHEAD" }), end, "no path beyond the clearing");
  assert.equal(reduceGame(end, { type: "INSPECT" }), end, "the elephant is not a clue to crouch at");
  const settled = reduceGame(end, { type: "CONCLUDE" });
  assert.equal(settled.verdict, "settled");
  assert.equal(reduceGame(settled, { type: "CONCLUDE" }), settled, "settled twice is a no-op");
});

test("walking: ahead and back move one station; back is harmless", () => {
  let g = run(initialGame(), "LOOK_AHEAD", "INSPECT", "LOOK_AHEAD");
  assert.equal(g.pos, 2); assert.equal(g.stance, "stand"); assert.equal(g.dir, "fwd");
  assert.deepEqual([...g.inspected], ["prints"], "inspected clues are remembered");
  g = run(g, "LOOK_BACK");
  assert.equal(g.pos, 1); assert.equal(g.dir, "back");
  assert.deepEqual([...g.inspected], ["prints"]);
  assert.equal(g.verdict, null);
});

test("every mark clue is high up (all three marks are above the tracker's reach); only the footprint is on the ground", () => {
  for (const c of CLUES) assert.equal(c.height, c.id === "prints" ? "ground" : "high", c.id);
  assert.deepEqual(CLUES.filter(c => c.height === "high").map(c => c.id), ["scrape", "tusk", "branch"]);
});

test("each clue can be looked at; re-inspecting does not duplicate", () => {
  let g = initialGame();
  for (const c of CLUES) {
    g = run(g, "LOOK_AHEAD");
    assert.equal(g.pos, c.pos);
    g = run(g, "INSPECT", "STAND", "INSPECT");
    assert.equal(g.stance, "inspect");
  }
  assert.deepEqual([...g.inspected], CLUES.map(c => c.id));
});

test("a clue is only a clue: concluding before the elephant is in view is held", () => {
  let g = initialGame();
  assert.equal(run(g, "CONCLUDE").verdict, "held", "even at the start");
  for (const c of CLUES) {
    g = run(g, "LOOK_AHEAD", "INSPECT", "CONCLUDE");
    assert.equal(g.pos, c.pos);
    assert.equal(g.verdict, "held", c.id);
    assert.equal(g.stance, "inspect", "tracker keeps looking; nothing is lost");
  }
  const again = run(g, "CONCLUDE");
  assert.notEqual(again, g, "each try gives fresh feedback");
  assert.equal(again.attempts, g.attempts + 1);
  assert.equal(again.verdict, "held");
});

test("only the elephant in view settles the conclusion", () => {
  let g = run(initialGame(), ...Array(LAST - 1).fill("LOOK_AHEAD"));
  assert.equal(g.seen, false);
  g = run(g, "LOOK_AHEAD");
  assert.equal(g.pos, LAST); assert.equal(g.seen, true);
  g = run(g, "CONCLUDE");
  assert.equal(g.verdict, "settled");
  // going back to re-look is allowed, and a conclusion there is held again
  g = run(g, "LOOK_BACK");
  assert.equal(g.verdict, null); assert.equal(g.seen, true);
  assert.equal(run(g, "CONCLUDE").verdict, "held");
});

test("invariants hold over many deterministic pseudo-random sequences", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let run_ = 0; run_ < 200; run_++) {
    let g = initialGame(), everAtEnd = false;
    for (let i = 0; i < 60; i++) {
      const before = g;
      g = reduceGame(g, { type: GAME_EVENTS[Math.floor(rnd() * GAME_EVENTS.length)] });
      assert.ok(Object.isFrozen(g));
      assert.ok(g.pos >= 0 && g.pos <= LAST);
      if (g.pos === LAST) everAtEnd = true;
      assert.equal(g.seen, everAtEnd);
      if (g.verdict === "settled") assert.equal(g.pos, LAST);
      if (g.stance === "inspect") assert.ok(g.pos >= 1 && g.pos <= LAST - 1);
      assert.ok(g.inspected.every(id => CLUES.some(c => c.id === id)));
      assert.equal(new Set(g.inspected).size, g.inspected.length);
      assert.ok(g.inspected.length >= before.inspected.length, "inspected never shrinks");
    }
  }
});

test("no points, scores or timers in the state", () => {
  const keys = Object.keys(initialGame());
  // the vocabulary is assembled from pieces so these words never appear literally in the repository
  const words = [["sc", "ore"], ["po", "int"], ["st", "ar"], ["bad", "ge"], ["lev", "el"], ["sta", "ge"], ["ti", "me"], ["str", "eak"], ["ra", "nk"], ["wr", "ong"], ["co", "unt"], ["pu", "sh"], ["ri", "ght"], ["co", "rrect"], ["lo", "ck"], ["wi", "n"], ["lo", "se"]];
  const re = new RegExp(words.map(w => w.join("")).join("|"), "i");
  for (const k of keys) assert.ok(!re.test(k), "game-state key looks like scoring: " + k);
  assert.ok(re.test("high" + "score") && re.test("wr" + "ong") && re.test("push" + "es") && re.test("co" + "unt"), "the key check itself catches the words");
  assert.deepEqual(keys.sort(), ["attempts", "dir", "inspected", "pos", "seen", "stance", "verdict"]);
});

test("the pure module has no DOM, clock or randomness", () => {
  const src = readFileSync(new URL("../../../runtime/stages/tracks.mjs", import.meta.url), "utf8");
  for (const bad of ["document", "window", "Date", "Math.random", "setTimeout", "setInterval", "requestAnimationFrame", "performance", "fetch(", "localStorage"]) {
    assert.ok(!src.includes(bad), "forbidden in a pure reducer: " + bad);
  }
});

test("toneFor is pure and only describes sounds for known events", () => {
  const g = run(initialGame(), "LOOK_AHEAD");
  assert.deepEqual(stage.toneFor(g, { type: "LOOK_AHEAD" }), stage.toneFor(g, { type: "LOOK_AHEAD" }));
  assert.equal(stage.toneFor(g, { type: "NOPE" }), null);
  const end = run(g, "LOOK_AHEAD", "LOOK_AHEAD", "LOOK_AHEAD", "LOOK_AHEAD", "CONCLUDE");
  assert.equal(stage.toneFor(end, { type: "CONCLUDE" }).kind, "settled");
  assert.equal(stage.toneFor(run(g, "CONCLUDE"), { type: "CONCLUDE" }).kind, "held");
});

test("contract store semantics with this stage: same state on no-op, RESET keeps history, replay matches", () => {
  const store = createStore(stage);
  const s0 = store.getState();
  assert.equal(store.dispatch({ type: "LOOK_BACK" }), s0);
  store.dispatch({ type: "LOOK_AHEAD" });
  store.dispatch({ type: "INSPECT" });
  store.dispatch({ type: "CONCLUDE" });
  assert.equal(store.getState().history.length, 3);
  const s = store.getState();
  assert.equal(store.dispatch({ type: "READ_OPEN", id: "x" }).game, s.game, "reading does not touch the game");
  assert.deepEqual(replay(stage, store.getState().history), store.getState().game);
  store.dispatch({ type: "RESET" });
  assert.deepEqual(store.getState().game, initialGame());
  assert.equal(store.getState().history.at(-1).type, "RESET");
  assert.equal(store.getState().history.length, 4, "history is kept");
  store.dispatch({ type: "LOOK_AHEAD" });
  assert.equal(replay(stage, store.getState().history).pos, 1);
});
