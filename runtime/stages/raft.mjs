// R11 stage "raft" (claim C00-004-R9-01, MN22 / MA200): pure reducer.
// No DOM, no clock, no random. Reducers return the SAME object for no-op events.
//
// World model (modern adaptation, not a historical reconstruction):
//   build -> cross -> shore -> walk
// There is deliberately NO event that sets the raft down (or carries it) before the far shore
// has been reached: CARRY / SETDOWN are only accepted in phase "shore". See claim limitations:
// the raft parable does not encourage dropping a method before one has crossed.
export const id = "raft";

export const PIECES = Object.freeze([
  Object.freeze({ id: "grass-1", kind: "grass" }),
  Object.freeze({ id: "wood-1", kind: "wood" }),
  Object.freeze({ id: "grass-2", kind: "grass" }),
  Object.freeze({ id: "wood-2", kind: "wood" }),
  Object.freeze({ id: "grass-3", kind: "grass" }),
  Object.freeze({ id: "wood-3", kind: "wood" })
]);
export const LASHINGS = 3;
export const STROKES = 6;
export const CARRY_HOWS = Object.freeze(["head", "shoulder"]);
export const SETDOWN_WHERES = Object.freeze(["shore", "water"]);
export const PHASES = Object.freeze(["build", "cross", "shore", "walk"]);
export const GAME_EVENTS = Object.freeze(["GATHER", "BIND", "PUSH_OFF", "PADDLE", "CARRY", "SETDOWN", "REPICK"]);

const freeze = Object.freeze;
const next = (g, patch) => freeze({ ...g, ...patch });
const pieceIds = PIECES.map(p => p.id);

export function initialGame() {
  return freeze({
    phase: "build",
    gathered: freeze([]),
    lashed: 0,
    strokes: 0,
    choice: null, // null | "carry" | "setdown"
    how: null, // head | shoulder | shore | water
    notice: null // null | {kind: "short" | "gaps", n}; n only makes repeated feedback observable
  });
}

export const allGathered = g => g.gathered.length === PIECES.length;
export const raftReady = g => allGathered(g) && g.lashed === LASHINGS;
export const limbFor = strokes => (strokes % 2 === 0 ? "hands" : "feet");
export const nextPiece = g => PIECES.find(p => !g.gathered.includes(p.id)) || null;
export const burdened = g => g.phase === "walk" && g.choice === "carry";

function bumpNotice(g, kind) {
  const n = g.notice && g.notice.kind === kind ? g.notice.n + 1 : 1;
  return next(g, { notice: freeze({ kind, n }) });
}

export function reduceGame(game, event) {
  if (!event || typeof event.type !== "string") return game;
  switch (event.type) {
    case "GATHER": {
      if (game.phase !== "build" || allGathered(game)) return game;
      const piece = event.piece === undefined ? (nextPiece(game) || {}).id : event.piece;
      if (!pieceIds.includes(piece) || game.gathered.includes(piece)) return game;
      return next(game, { gathered: freeze([...game.gathered, piece]), notice: null });
    }
    case "BIND": {
      if (game.phase !== "build" || game.lashed >= LASHINGS) return game;
      if (!allGathered(game)) return bumpNotice(game, "short");
      return next(game, { lashed: game.lashed + 1, notice: null });
    }
    case "PUSH_OFF": {
      if (game.phase !== "build") return game;
      if (!raftReady(game)) return bumpNotice(game, "gaps");
      return next(game, { phase: "cross", notice: null });
    }
    case "PADDLE": {
      if (game.phase !== "cross" || game.strokes >= STROKES) return game;
      const strokes = game.strokes + 1;
      return next(game, { strokes, phase: strokes >= STROKES ? "shore" : "cross" });
    }
    case "CARRY": {
      if (game.phase !== "shore" || !CARRY_HOWS.includes(event.how)) return game;
      return next(game, { phase: "walk", choice: "carry", how: event.how });
    }
    case "SETDOWN": {
      if (game.phase !== "shore" || !SETDOWN_WHERES.includes(event.where)) return game;
      return next(game, { phase: "walk", choice: "setdown", how: event.where });
    }
    case "REPICK": {
      if (game.phase !== "walk") return game;
      return next(game, { phase: "shore", choice: null, how: null });
    }
    default:
      return game;
  }
}

// Pure audio parameters for the event that just happened. The view calls ctx.audio.play(spec)
// (a no-op while sound is off) and always shows a caption as well.
export function toneFor(game, eventType) {
  const base = { wave: "sine", freq: 220, dur: 0.12, gain: 0.05, caption: "" };
  switch (eventType) {
    case "GATHER": return { ...base, wave: "triangle", freq: 260 + 40 * game.gathered.length, dur: 0.1, caption: "現代改編／示意：輕輕的一聲：草木被拾起。" };
    case "BIND": return { ...base, wave: "sawtooth", freq: 150 + 25 * game.lashed, dur: 0.14, gain: 0.03, caption: "現代改編／示意：繩子勒緊的一聲輕響。" };
    case "PUSH_OFF": return { ...base, freq: 180, dur: 0.3, gain: 0.04, caption: game.phase === "cross" ? "現代改編／示意：筏滑進水裡的聲音。" : "現代改編／示意：筏碰到水面又回來了。" };
    case "PADDLE": return { ...base, wave: "sine", freq: limbFor(game.strokes) === "hands" ? 300 : 200, dur: 0.22, gain: 0.04, caption: "現代改編／示意：水被撥開的輕輕水聲。" };
    case "CARRY": return { ...base, freq: 110, dur: 0.35, gain: 0.05, caption: "現代改編／示意：低低的一聲：筏壓上來。" };
    case "SETDOWN": return { ...base, freq: 330, dur: 0.25, gain: 0.04, caption: "現代改編／示意：輕輕放下的一聲。" };
    default: return null;
  }
}
