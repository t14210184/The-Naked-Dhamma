import test from "node:test";
import assert from "node:assert/strict";
import { createStore, initialState, reduce, replay } from "../../../runtime/core/store.mjs";

// Gap tests for behaviours existing tests do not pin down.
// Fake stages record events as tags / counts so results are exact.

// Appends ev.tag for every STEP. All STEP events share one type, so
// distinguishing A/B/C proves exactly which history slice was folded.
const tagStage = {
  initialGame: () => [],
  GAME_EVENTS: ["STEP"],
  reduceGame: (g, e) => [...g, e.tag],
};

// Changes the game for ANY event type it is handed. Filtering must
// therefore happen in the core, not inside reduceGame.
const anyTypeStage = {
  initialGame: () => [],
  GAME_EVENTS: ["STEP"],
  reduceGame: (g, e) => [...g, e.type],
};

const incStage = {
  initialGame: () => ({ n: 0 }),
  GAME_EVENTS: ["INC"],
  reduceGame: (g) => ({ n: g.n + 1 }),
};

test("a. replay starts after the LAST RESET and reflects only later game events", () => {
  const game = replay(tagStage, [
    { type: "STEP", tag: "A" },
    { type: "RESET" },
    { type: "STEP", tag: "B" },
    { type: "RESET" },
    { type: "STEP", tag: "C" },
  ]);
  // Starting at the first RESET would give ["B", "C"]; ignoring RESETs
  // would give ["A", "B", "C"].
  assert.deepEqual(game, ["C"]);

  // Every STEP after the last RESET is folded, in order, and none before it.
  assert.deepEqual(
    replay(tagStage, [
      { type: "STEP", tag: "A" },
      { type: "RESET" },
      { type: "RESET" },
      { type: "STEP", tag: "B" },
      { type: "STEP", tag: "C" },
    ]),
    ["B", "C"],
  );

  // A trailing RESET replays to the exact initial game.
  assert.deepEqual(
    replay(tagStage, [
      { type: "STEP", tag: "A" },
      { type: "RESET" },
    ]),
    [],
  );
});

test("b. replay only folds events whose type is in stage.GAME_EVENTS", () => {
  const game = replay(anyTypeStage, [
    { type: "STEP" },
    { type: "OTHER" },
    { type: "READ_OPEN", id: "x" },
    { type: "SOURCE_VIEW", id: "y" },
    { type: "STEP" },
  ]);
  // anyTypeStage would append "OTHER" / "READ_OPEN" / "SOURCE_VIEW" if
  // replay handed them to reduceGame.
  assert.deepEqual(game, ["STEP", "STEP"]);

  // A history with no game events at all replays to the initial game.
  assert.deepEqual(
    replay(anyTypeStage, [
      { type: "OTHER" },
      { type: "READ_OPEN", id: "x" },
      { type: "SOURCE_VIEW", id: "y" },
    ]),
    [],
  );
});

test("c. reduce/dispatch ignore non-GAME_EVENTS even if reduceGame would change the game", () => {
  let reduceCalls = 0;
  const seenTypes = [];
  const stage = {
    initialGame: () => [],
    GAME_EVENTS: ["STEP"],
    reduceGame: (g, e) => {
      reduceCalls++;
      seenTypes.push(e.type);
      return [...g, e.type];
    },
  };

  const store = createStore(stage);
  const initial = store.getState();

  // Pure reduce: identical state object back, reduceGame never invoked.
  const s0 = initialState(stage);
  assert.strictEqual(reduce(stage, s0, { type: "OTHER" }), s0);
  assert.strictEqual(reduceCalls, 0);
  assert.deepEqual(seenTypes, []);

  // Dispatch: identical state object back, game and history untouched.
  assert.strictEqual(store.dispatch({ type: "OTHER" }), initial);
  assert.strictEqual(store.getState(), initial);
  assert.deepEqual(store.getState().game, []);
  assert.deepEqual(store.getState().history, []);
  assert.strictEqual(store.getState().history, initial.history);
  assert.strictEqual(reduceCalls, 0);

  // A real game event still folds exactly once.
  store.dispatch({ type: "STEP" });
  const afterStep = store.getState();
  assert.deepEqual(afterStep.game, ["STEP"]);
  assert.deepEqual(afterStep.history, [{ type: "STEP" }]);
  assert.strictEqual(reduceCalls, 1);
  assert.deepEqual(seenTypes, ["STEP"]);

  // OTHER after a real event: same object, exact game/history preserved,
  // and reduceGame is not invoked for it.
  assert.strictEqual(reduce(stage, afterStep, { type: "OTHER" }), afterStep);
  assert.strictEqual(store.dispatch({ type: "OTHER" }), afterStep);
  assert.strictEqual(store.getState(), afterStep);
  assert.deepEqual(store.getState().game, ["STEP"]);
  assert.deepEqual(store.getState().history, [{ type: "STEP" }]);
  assert.strictEqual(store.getState().history, afterStep.history);
  assert.strictEqual(reduceCalls, 1);
  assert.deepEqual(seenTypes, ["STEP"]);
});

test("d1. a subscriber added during notification is not called until the next dispatch", () => {
  const store = createStore(incStage);
  let firstCalls = 0;
  let addedCalls = 0;
  let added = false;

  store.subscribe(() => {
    firstCalls++;
    if (!added) {
      added = true;
      store.subscribe(() => {
        addedCalls++;
      });
    }
  });

  store.dispatch({ type: "INC" });
  // Snapshot semantics: the newly added subscriber must miss this dispatch.
  assert.strictEqual(firstCalls, 1);
  assert.strictEqual(addedCalls, 0);
  assert.strictEqual(store.subscriberCount, 2);
  assert.deepEqual(store.getState().game, { n: 1 });

  store.dispatch({ type: "INC" });
  assert.strictEqual(firstCalls, 2);
  assert.strictEqual(addedCalls, 1);
  assert.deepEqual(store.getState().game, { n: 2 });

  store.dispatch({ type: "INC" });
  assert.strictEqual(firstCalls, 3);
  assert.strictEqual(addedCalls, 2);
  assert.strictEqual(store.subscriberCount, 2);
  assert.deepEqual(store.getState().game, { n: 3 });
});

test("d2. a subscriber unsubscribed during notification is still called for that dispatch", () => {
  const store = createStore(incStage);
  let firstCalls = 0;
  let laterCalls = 0;
  let offLater;

  store.subscribe(() => {
    firstCalls++;
    offLater();
  });
  offLater = store.subscribe(() => {
    laterCalls++;
  });

  store.dispatch({ type: "INC" });
  // The first subscriber removes the later one before its turn, but the
  // snapshot taken at dispatch time still delivers this notification.
  assert.strictEqual(firstCalls, 1);
  assert.strictEqual(laterCalls, 1);
  assert.strictEqual(store.subscriberCount, 1);
  assert.deepEqual(store.getState().game, { n: 1 });

  store.dispatch({ type: "INC" });
  assert.strictEqual(firstCalls, 2);
  assert.strictEqual(laterCalls, 1);
  assert.strictEqual(store.subscriberCount, 1);
  assert.deepEqual(store.getState().game, { n: 2 });
});

test("e. when two subscribers throw, dispatch throws the first error, state advances, all are called", () => {
  const store = createStore(incStage);
  const firstError = new Error("first subscriber error");
  const secondError = new Error("second subscriber error");
  const calls = [];

  store.subscribe(() => {
    calls.push("first");
    throw firstError;
  });
  store.subscribe(() => {
    calls.push("second");
    throw secondError;
  });
  store.subscribe(() => {
    calls.push("third");
  });

  let thrown = null;
  let didThrow = false;
  try {
    store.dispatch({ type: "INC" });
  } catch (e) {
    didThrow = true;
    thrown = e;
  }

  assert.strictEqual(didThrow, true);
  // Identity, not a message match: the exact first error object.
  assert.strictEqual(thrown, firstError);
  assert.notStrictEqual(thrown, secondError);
  assert.deepEqual(calls, ["first", "second", "third"]);
  assert.deepEqual(store.getState().game, { n: 1 });
  assert.deepEqual(store.getState().history, [{ type: "INC" }]);
});
