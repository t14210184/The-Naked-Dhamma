import test from "node:test";
import assert from "node:assert/strict";
import { createStore, initialState, reduce, replay } from "../../../runtime/core/store.mjs";
import * as drum from "../../../runtime/stages/drum.mjs";

const fakeStage = {
  initialGame: () => Object.freeze({ n: 0 }),
  GAME_EVENTS: ["INC"],
  reduceGame: (g, e) => (e.type === "INC" ? Object.freeze({ n: g.n + 1 }) : g),
};

test("READ_OPEN and SOURCE_VIEW never change game or history", () => {
  const s = createStore(drum);
  s.dispatch({ type: "STRIKE" });
  const before = s.getState();
  s.dispatch({ type: "READ_OPEN", id: "story" });
  s.dispatch({ type: "SOURCE_VIEW", id: "E05-SN20.7" });
  const after = s.getState();
  assert.equal(after.game, before.game);
  assert.equal(after.history, before.history);
  assert.deepEqual(after.reading.opened, ["story"]);
  assert.deepEqual(after.sources.viewed, ["E05-SN20.7"]);
});

test("duplicate READ_OPEN / SOURCE_VIEW and invalid events return the same state object", () => {
  const s = createStore(drum);
  s.dispatch({ type: "READ_OPEN", id: "a" });
  s.dispatch({ type: "SOURCE_VIEW", id: "b" });
  const st = s.getState();
  assert.equal(s.dispatch({ type: "READ_OPEN", id: "a" }), st);
  assert.equal(s.dispatch({ type: "SOURCE_VIEW", id: "b" }), st);
  assert.equal(s.dispatch({ type: "READ_OPEN" }), st);
  assert.equal(s.dispatch({ type: "READ_OPEN", id: "" }), st);
  assert.equal(s.dispatch({ type: "NOPE" }), st);
  assert.equal(s.dispatch(null), st);
  assert.equal(s.dispatch("STRIKE"), st);
});

test("a game no-op (same value) returns the same state and adds no history", () => {
  const s = createStore(drum);
  s.dispatch({ type: "SWITCH_VARIANT", variant: "peg" });
  const st = s.getState();
  assert.equal(s.dispatch({ type: "SWITCH_VARIANT", variant: "peg" }), st);
  assert.equal(s.dispatch({ type: "SWITCH_VARIANT", variant: "bogus" }), st);
  assert.equal(s.dispatch({ type: "PATCH" }), st, "patch on an intact drum is a no-op");
  assert.equal(s.getState().history.length, 1);
});

test("subscribers run only on real changes and can unsubscribe", () => {
  const s = createStore(drum);
  let calls = 0;
  const off = s.subscribe(() => { calls++; });
  s.dispatch({ type: "STRIKE" });
  s.dispatch({ type: "NOPE" });
  s.dispatch({ type: "READ_OPEN", id: "x" });
  s.dispatch({ type: "READ_OPEN", id: "x" });
  assert.equal(calls, 2);
  off();
  s.dispatch({ type: "STRIKE" });
  assert.equal(calls, 2);
  assert.equal(s.subscriberCount, 0);
});

test("a throwing subscriber does not stop the others", () => {
  const s = createStore(drum);
  let seen = 0;
  s.subscribe(() => { throw new Error("boom"); });
  s.subscribe(() => { seen++; });
  assert.throws(() => s.dispatch({ type: "STRIKE" }), /boom/);
  assert.equal(seen, 1);
  assert.equal(s.getState().game.strikes, 1, "state still advanced");
});

test("RESET restores the game, appends to history and keeps what came before", () => {
  const s = createStore(drum);
  s.dispatch({ type: "STRIKE" }); s.dispatch({ type: "STRIKE" });
  s.dispatch({ type: "SWITCH_VARIANT", variant: "hide" });
  s.dispatch({ type: "PATCH" });
  const n = s.getState().history.length;
  s.dispatch({ type: "READ_OPEN", id: "story" });
  s.dispatch({ type: "RESET" });
  const st = s.getState();
  assert.deepEqual(st.game, drum.initialGame());
  assert.equal(st.history.length, n + 1);
  assert.deepEqual(st.history.at(-1), { type: "RESET" });
  assert.equal(st.history[0].type, "STRIKE", "history is kept");
  assert.deepEqual(st.reading.opened, ["story"], "reading is kept");
});

test("replay(stage, history) equals the live game, including across RESET", () => {
  const s = createStore(drum);
  const script = [
    { type: "STRIKE" }, { type: "STRIKE" }, { type: "SWITCH_VARIANT", variant: "peg" }, { type: "PATCH" }, { type: "PATCH" },
    { type: "RESET" },
    { type: "STRIKE" }, { type: "STRIKE" }, { type: "SWITCH_VARIANT", variant: "hide" }, { type: "PATCH" }, { type: "STRIKE" },
  ];
  for (const e of script) {
    s.dispatch(e);
    assert.deepEqual(replay(drum, s.getState().history), s.getState().game);
  }
  assert.equal(s.getState().game.variant, "hide");
});

test("history entries and state are frozen; the store does not mutate previous states", () => {
  const s = createStore(drum);
  const s0 = s.getState();
  s.dispatch({ type: "STRIKE" });
  assert.equal(s0.history.length, 0);
  assert.ok(Object.isFrozen(s.getState()) && Object.isFrozen(s.getState().history) && Object.isFrozen(s.getState().history[0]));
});

test("the core works with any stage that follows the contract", () => {
  const s = createStore(fakeStage);
  s.dispatch({ type: "INC" }); s.dispatch({ type: "INC" });
  assert.equal(s.getState().game.n, 2);
  assert.equal(reduce(fakeStage, initialState(fakeStage), { type: "STRIKE" }).game.n, 0, "events the stage does not own are ignored");
  assert.equal(replay(fakeStage, s.getState().history).n, 2);
});
