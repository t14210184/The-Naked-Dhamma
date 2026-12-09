// 求道之路 (quest) stage: pure reducer. No DOM, no clock, no randomness.
// The traveller walks a road of recorded stops and only views each stage.
// Walking back to a stop already viewed replays the view; the recorded account (viewed) never shrinks
// and is never rewritten. Core owns RESET (game = initialGame()).
//
// game = { at: null | stopKey,                       // where the traveller is standing now
//          viewed: { door: boolean, first: boolean, second: boolean,
//                    forest: boolean, five: boolean, deer: boolean } // stops viewed since the last reset
//        }
export const id = "quest";

export const STOPS = Object.freeze(["door", "first", "second", "forest", "five", "deer"]);

export const GAME_EVENTS = Object.freeze(["WALK_TO", "RETURN_START"]);

const fz = Object.freeze;
const VIEWED_NONE = fz({ door: false, first: false, second: false, forest: false, five: false, deer: false });
const INITIAL = fz({ at: null, viewed: VIEWED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export function viewedCount(game) {
  let n = 0;
  for (const s of STOPS) if (game.viewed[s]) n += 1;
  return n;
}

export const allViewed = (game) => viewedCount(game) === STOPS.length;

export const isViewed = (game, stop) => STOPS.includes(stop) && game.viewed[stop] === true;

// What the world shows for the current viewpoint. The current stop key, or null at the road start.
export function outcome(game) {
  return game.at;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "WALK_TO": {
      const to = event.to;
      if (!STOPS.includes(to)) return game;
      if (game.at === to) return game; // already standing here: re-selecting is a no-op
      // Replaying a viewed stop only moves the viewpoint; the viewed record is kept as-is.
      const viewed = game.viewed[to] ? game.viewed : fz({ ...game.viewed, [to]: true });
      return fz({ at: to, viewed });
    }
    case "RETURN_START":
      if (game.at === null) return game;
      return fz({ at: null, viewed: game.viewed }); // back to the start pad; what was viewed stays viewed
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game.at) return null;
  return { kind: "step", stop: game.at, seconds: 0.35, lowpass: 1200, gain: 0.08, plink: false };
}
