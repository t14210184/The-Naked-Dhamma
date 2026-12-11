// TEST-ONLY store implementing exactly the R11 contract's createStore semantics (the real one is owned by
// builder A in runtime/core/store.mjs). Used so the vinaya-training view can be exercised before A's code is available.
const fz = Object.freeze;

export function createStore(stage) {
  const events = new Set(stage.GAME_EVENTS);
  let state = fz({ reading: fz({ opened: fz([]) }), sources: fz({ viewed: fz([]) }), game: stage.initialGame(), history: fz([]) });
  const subs = new Set();
  const push = (entry) => fz(state.history.concat([fz({ n: state.history.length + 1, ...entry })]));
  function step(ev) {
    switch (ev && ev.type) {
      case "READ_OPEN":
        if (typeof ev.id !== "string" || !ev.id || state.reading.opened.includes(ev.id)) return state;
        return fz({ ...state, reading: fz({ opened: fz(state.reading.opened.concat([ev.id])) }) });
      case "SOURCE_VIEW":
        if (typeof ev.id !== "string" || !ev.id || state.sources.viewed.includes(ev.id)) return state;
        return fz({ ...state, sources: fz({ viewed: fz(state.sources.viewed.concat([ev.id])) }) });
      case "RESET":
        return fz({ ...state, game: stage.initialGame(), history: push({ type: "RESET" }) });
      default:
        if (ev && events.has(ev.type)) {
          const game = stage.reduceGame(state.game, ev);
          if (game === state.game) return state;
          return fz({ ...state, game, history: push(ev) });
        }
        return state;
    }
  }
  return {
    getState: () => state,
    dispatch(ev) {
      const prev = state;
      const next = step(ev);
      if (next !== prev) { state = next; for (const fn of [...subs]) fn(next, prev); }
      return state;
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}
