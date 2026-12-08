// Test-only store implementing the R11 contract's createStore semantics (the real one lives in runtime/core).
export function createStore(stage) {
  let state = { reading: { opened: [] }, sources: { viewed: [] }, game: stage.initialGame(), history: [] };
  const subs = new Set();
  const emit = prev => { for (const fn of [...subs]) fn(state, prev); };
  return {
    getState: () => state,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    dispatch(event) {
      if (!event || typeof event.type !== "string") return state;
      const prev = state;
      if (event.type === "READ_OPEN") {
        if (state.reading.opened.includes(event.id)) return state;
        state = { ...state, reading: { opened: [...state.reading.opened, event.id] } };
      } else if (event.type === "SOURCE_VIEW") {
        if (state.sources.viewed.includes(event.id)) return state;
        state = { ...state, sources: { viewed: [...state.sources.viewed, event.id] } };
      } else if (event.type === "RESET") {
        state = { ...state, game: stage.initialGame(), history: [...state.history, { type: "RESET" }] };
      } else if (stage.GAME_EVENTS.includes(event.type)) {
        const game = stage.reduceGame(state.game, event);
        if (game === state.game) return state;
        state = { ...state, game, history: [...state.history, event] };
      } else return state;
      emit(prev);
      return state;
    }
  };
}

export function replay(stage, history) {
  let from = 0;
  history.forEach((h, i) => { if (h.type === "RESET") from = i + 1; });
  return history.slice(from).reduce((g, e) => stage.reduceGame(g, e), stage.initialGame());
}
