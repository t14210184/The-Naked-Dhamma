// 意向 (intention) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: open, one at a time, the five points the registry text asks to be
// understood about action (arising, diversity, result, cessation, the path to
// cessation). Only one point is open in front at a time; opening another point
// puts the previous one back without forgetting it was opened. Nothing is
// judged or tallied: a point is either unopened, opened before, or open now.
// Core owns RESET (game = initialGame()); reading and source events never
// reach this reducer.
//
// game = { front:  null | pointId,                // the point open right now (this try)
//          opened: { [pointId]: boolean }         // which points have been opened since the last reset
//        }
export const id = "intention";

export const POINT_IDS = Object.freeze(["arising", "diversity", "result", "cessation", "path"]);

export const GAME_EVENTS = Object.freeze(["OPEN", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ arising: false, diversity: false, result: false, cessation: false, path: false });
const OPENED_NONE = blank();
const INITIAL = fz({ front: null, opened: OPENED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isPoint = (point) => POINT_IDS.includes(point);

export function isOpened(game, point) {
  return isPoint(point) ? game.opened[point] === true : false;
}

export const openedCount = (game) => POINT_IDS.filter((p) => game.opened[p]).length;
export const allOpened = (game) => openedCount(game) === POINT_IDS.length;

// What the world shows for the current try: the point open in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OPEN": {
      const point = event.point;
      if (!isPoint(point)) return game;
      if (game.front === point) return game; // this point is already open in front
      const opened = game.opened[point] ? game.opened : fz({ ...game.opened, [point]: true });
      return fz({ front: point, opened });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, opened: game.opened });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  return { kind: "open", point: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
