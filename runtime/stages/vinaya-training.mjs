// 學戒與授具 (vinaya-training) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: slide the wooden marker to one of three positions on the board. The positions are the
// three terms of the claim statement (time elapsed, learning finished, ordained): sliding to one
// position only switches which registered rows the view shows. No position is treated as a result
// of the previous one. Core owns RESET (game = initialGame()); reading and source events never
// reach this reducer.
//
// game = { marker: null | stopId,               // where the marker rests right now (null = home)
//          tried:  { [stopId]: boolean }        // which positions the marker has rested on since reset
//        }
export const id = "vinaya-training";

export const STOPS = Object.freeze(["elapsed", "learned", "ordained"]);

export const GAME_EVENTS = Object.freeze(["SLIDE", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ elapsed: false, learned: false, ordained: false });
const INITIAL = fz({ marker: null, tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isStop = (stop) => STOPS.includes(stop);

export function isTried(game, stop) {
  return isStop(stop) ? game.tried[stop] === true : false;
}

export const triedCount = (game) => STOPS.filter((s) => game.tried[s]).length;
export const allTried = (game) => triedCount(game) === STOPS.length;

// What the world shows for the current try: the position the marker rests on, or null.
export function outcome(game) {
  return game.marker;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SLIDE": {
      const to = event.to;
      if (!isStop(to)) return game;
      if (game.marker === to) return game; // the marker already rests on this position
      const tried = game.tried[to] ? game.tried : fz({ ...game.tried, [to]: true });
      return fz({ marker: to, tried });
    }
    case "RETRY":
      if (game.marker === null) return game;
      return fz({ marker: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.marker) return null;
  return { kind: "slide", to: game.marker, seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
}
