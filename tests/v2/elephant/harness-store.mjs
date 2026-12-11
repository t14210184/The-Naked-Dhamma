// Test-only store implementing the R11 contract createStore semantics (the real one lives in runtime/core, owner A).
export function createStore(stage) {
  let state = Object.freeze({ reading: Object.freeze({ opened: Object.freeze([]) }), sources: Object.freeze({ viewed: Object.freeze([]) }), game: stage.initialGame(), history: Object.freeze([]) });
  const subs = new Set();
  const set = next => { if (next === state) return state; const prev = state; state = next; for (const fn of [...subs]) fn(state, prev); return state; };
  return {
    getState: () => state,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    dispatch(event) {
      if (!event || typeof event.type !== "string") return state;
      switch (event.type) {
        case "READ_OPEN": return state.reading.opened.includes(event.id) ? state : set(Object.freeze({ ...state, reading: Object.freeze({ opened: Object.freeze([...state.reading.opened, event.id]) }) }));
        case "SOURCE_VIEW": return state.sources.viewed.includes(event.id) ? state : set(Object.freeze({ ...state, sources: Object.freeze({ viewed: Object.freeze([...state.sources.viewed, event.id]) }) }));
        case "RESET": return set(Object.freeze({ ...state, game: stage.initialGame(), history: Object.freeze([...state.history, { type: "RESET" }]) }));
        default: {
          if (!stage.GAME_EVENTS.includes(event.type)) return state;
          const game = stage.reduceGame(state.game, event);
          if (game === state.game) return state;
          return set(Object.freeze({ ...state, game, history: Object.freeze([...state.history, event]) }));
        }
      }
    }
  };
}
export function replay(stage, history) {
  let from = 0;
  history.forEach((e, i) => { if (e.type === "RESET") from = i + 1; });
  return history.slice(from).reduce((g, e) => (stage.GAME_EVENTS.includes(e.type) ? stage.reduceGame(g, e) : g), stage.initialGame());
}
