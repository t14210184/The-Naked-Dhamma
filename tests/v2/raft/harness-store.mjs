// Test-only store implementing the R11 contract's createStore semantics (runtime/core/store.mjs is owned by A).
const same = (a, b) => a === b;
export function createStore(stage) {
  const GAME = new Set(stage.GAME_EVENTS);
  let state = Object.freeze({ reading: Object.freeze({ opened: Object.freeze([]) }), sources: Object.freeze({ viewed: Object.freeze([]) }), game: stage.initialGame(), history: Object.freeze([]) });
  const subs = new Set();
  const set = next => {
    if (same(next, state)) return;
    const prev = state; state = next;
    for (const fn of [...subs]) fn(state, prev);
  };
  return {
    getState: () => state,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    dispatch(event) {
      if (!event || typeof event.type !== "string") return;
      if (event.type === "READ_OPEN") {
        if (state.reading.opened.includes(event.id)) return;
        return set(Object.freeze({ ...state, reading: Object.freeze({ opened: Object.freeze([...state.reading.opened, event.id]) }) }));
      }
      if (event.type === "SOURCE_VIEW") {
        if (state.sources.viewed.includes(event.id)) return;
        return set(Object.freeze({ ...state, sources: Object.freeze({ viewed: Object.freeze([...state.sources.viewed, event.id]) }) }));
      }
      if (event.type === "RESET") {
        return set(Object.freeze({ ...state, game: stage.initialGame(), history: Object.freeze([...state.history, Object.freeze({ type: "RESET" })]) }));
      }
      if (GAME.has(event.type)) {
        const g = stage.reduceGame(state.game, event);
        if (g === state.game) return;
        return set(Object.freeze({ ...state, game: g, history: Object.freeze([...state.history, Object.freeze({ ...event })]) }));
      }
    }
  };
}
export function replay(stage, history) {
  let from = 0;
  history.forEach((e, i) => { if (e.type === "RESET") from = i + 1; });
  return history.slice(from).reduce((g, e) => stage.reduceGame(g, e), stage.initialGame());
}
