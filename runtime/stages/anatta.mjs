// 五類觀察窗 (anatta aggregates) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: open an observation window on one aggregate tile at a time. Opening a tile puts
// that tile in front; opening another tile moves the window, and tiles already seen stay in
// the viewed list. Reopening a seen tile is allowed. Core owns RESET (game = initialGame());
// reading and source events never reach this reducer.
//
// game = { front:  null | aggregateId,                  // the tile whose window is open right now
//          viewed: { [aggregateId]: boolean }            // which tiles have been opened since the last reset
//        }
export const id = "anatta";

export const AGGREGATE_IDS = Object.freeze(["form", "feeling", "perception", "formation", "consciousness"]);

export const GAME_EVENTS = Object.freeze(["OPEN", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ form: false, feeling: false, perception: false, formation: false, consciousness: false });
const INITIAL = fz({ front: null, viewed: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isAggregate = (agg) => AGGREGATE_IDS.includes(agg);

export function isViewed(game, agg) {
  return isAggregate(agg) ? game.viewed[agg] === true : false;
}

export const viewedCount = (game) => AGGREGATE_IDS.filter((c) => game.viewed[c]).length;
export const allViewed = (game) => viewedCount(game) === AGGREGATE_IDS.length;

// What the world shows for the current try: the open window tile, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OPEN": {
      const agg = event.aggregate;
      if (!isAggregate(agg)) return game;
      if (game.front === agg) return game; // this window is already open on this tile
      const viewed = game.viewed[agg] ? game.viewed : fz({ ...game.viewed, [agg]: true });
      return fz({ front: agg, viewed });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, viewed: game.viewed });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  return { kind: "open", aggregate: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
