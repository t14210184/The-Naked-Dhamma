// R11 core store (contract v1). Pure: no DOM, no storage, no clock, no randomness.
// state = { reading:{opened:[]}, sources:{viewed:[]}, game, history:[] }
// Core-owned events: READ_OPEN / SOURCE_VIEW (reading / sources only), RESET.
// Anything in stage.GAME_EVENTS goes to stage.reduceGame; same game object back = no-op.

const fz = Object.freeze;
const validId = (id) => typeof id === "string" && id.length > 0;

export function initialState(stage) {
  return fz({
    reading: fz({ opened: fz([]) }),
    sources: fz({ viewed: fz([]) }),
    game: stage.initialGame(),
    history: fz([]),
  });
}

/** Rebuild the game from history: start at the last RESET, fold the game events after it. */
export function replay(stage, history) {
  let from = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i] && history[i].type === "RESET") { from = i + 1; break; }
  }
  let game = stage.initialGame();
  for (const ev of history.slice(from)) {
    if (stage.GAME_EVENTS.includes(ev.type)) game = stage.reduceGame(game, ev);
  }
  return game;
}

/** Pure transition. Returns the SAME state object for any no-op. */
export function reduce(stage, state, event) {
  if (!event || typeof event.type !== "string") return state;
  switch (event.type) {
    case "READ_OPEN": {
      if (!validId(event.id) || state.reading.opened.includes(event.id)) return state;
      return fz({ ...state, reading: fz({ opened: fz([...state.reading.opened, event.id]) }) });
    }
    case "SOURCE_VIEW": {
      if (!validId(event.id) || state.sources.viewed.includes(event.id)) return state;
      return fz({ ...state, sources: fz({ viewed: fz([...state.sources.viewed, event.id]) }) });
    }
    case "RESET":
      return fz({ ...state, game: stage.initialGame(), history: fz([...state.history, fz({ type: "RESET" })]) });
    default: {
      if (!stage.GAME_EVENTS.includes(event.type)) return state;
      const game = stage.reduceGame(state.game, event);
      if (game === state.game) return state;
      return fz({ ...state, game, history: fz([...state.history, fz({ ...event })]) });
    }
  }
}

export function createStore(stage) {
  let state = initialState(stage);
  const subs = new Set();
  return {
    getState: () => state,
    dispatch(event) {
      const prev = state;
      const next = reduce(stage, prev, event);
      if (next === prev) return state;
      state = next;
      let firstError = null;
      for (const fn of [...subs]) {
        try { fn(next, event, prev); } catch (e) { firstError = firstError || e; }
      }
      if (firstError) throw firstError;
      return state;
    },
    subscribe(fn) {
      subs.add(fn);
      return () => { subs.delete(fn); };
    },
    get subscriberCount() { return subs.size; },
  };
}
