// Test-only store implementing the contract's createStore semantics (self-contained).
export function createStore(stage) {
  let state = { reading: { opened: [] }, sources: { viewed: [] }, game: stage.initialGame(), history: [] };
  const subs = new Set();
  const emit = (prev) => { for (const fn of [...subs]) fn(state, prev); };
  function dispatch(ev) {
    const prev = state;
    if (!ev || typeof ev.type !== "string") return state;
    if (ev.type === "READ_OPEN") {
      if (state.reading.opened.includes(ev.id)) return state;
      state = { ...state, reading: { opened: [...state.reading.opened, ev.id] } };
    } else if (ev.type === "SOURCE_VIEW") {
      if (state.sources.viewed.includes(ev.id)) return state;
      state = { ...state, sources: { viewed: [...state.sources.viewed, ev.id] } };
    } else if (ev.type === "RESET") {
      state = { ...state, game: stage.initialGame(), history: [...state.history, { type: "RESET" }] };
    } else if (stage.GAME_EVENTS.includes(ev.type)) {
      const game = stage.reduceGame(state.game, ev);
      if (game === state.game) return state;
      state = { ...state, game, history: [...state.history, ev] };
    } else return state;
    emit(prev);
    return state;
  }
  return { getState: () => state, dispatch, subscribe: fn => { subs.add(fn); return () => subs.delete(fn); } };
}
export function replay(stage, history) {
  const last = history.map(h => h.type).lastIndexOf("RESET");
  return history.slice(last + 1).reduce((g, ev) => stage.reduceGame(g, ev), stage.initialGame());
}
