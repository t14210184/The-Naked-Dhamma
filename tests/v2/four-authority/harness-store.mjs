// Test-only store implementing the R11 contract v1 createStore semantics, self-contained.
const fz = Object.freeze;
const validId = (id) => typeof id === "string" && id.length > 0;

export function createStore(stage) {
  let state = fz({ reading: fz({ opened: fz([]) }), sources: fz({ viewed: fz([]) }), game: stage.initialGame(), history: fz([]) });
  const subs = new Set();
  function reduce(s, event) {
    if (!event || typeof event.type !== "string") return s;
    switch (event.type) {
      case "READ_OPEN":
        if (!validId(event.id) || s.reading.opened.includes(event.id)) return s;
        return fz({ ...s, reading: fz({ opened: fz([...s.reading.opened, event.id]) }) });
      case "SOURCE_VIEW":
        if (!validId(event.id) || s.sources.viewed.includes(event.id)) return s;
        return fz({ ...s, sources: fz({ viewed: fz([...s.sources.viewed, event.id]) }) });
      case "RESET":
        return fz({ ...s, game: stage.initialGame(), history: fz([...s.history, fz({ type: "RESET" })]) });
      default: {
        if (!stage.GAME_EVENTS.includes(event.type)) return s;
        const game = stage.reduceGame(s.game, event);
        if (game === s.game) return s;
        return fz({ ...s, game, history: fz([...s.history, fz({ ...event })]) });
      }
    }
  }
  return {
    getState: () => state,
    dispatch(event) {
      const prev = state;
      state = reduce(state, event);
      if (state !== prev) for (const fn of [...subs]) fn(state, prev);
      return state;
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}
