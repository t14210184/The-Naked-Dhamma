// 善友同行 (walking with a good friend) stage: pure reducer. No DOM, no clock, no randomness.
// The learner walks a short path one step at a time. A good friend waits at the side; JOIN brings
// the friend to walk beside the learner, where the friend only points the way. STEP is the only event
// that moves anyone forward, and every step is taken by the learner: the friend never walks for them,
// and JOIN alone never advances the path. The player may try walking alone and walking with the friend
// beside them, in either order. Core owns RESET (game = initialGame()).
//
// game = { steps: number,                              // learner's steps taken on this try (0..STEP_COUNT)
//          joined: boolean,                           // the friend is walking beside the learner now
//          tried: { alone: boolean, together: boolean } // which ways of walking have been tried since reset
//        }
export const id = "friend";

// Model setting for the labelled 「同行示意」 path: the learner's short path in steps. A design number,
// NOT a number from scripture.
export const STEP_COUNT = 3;

export const GAME_EVENTS = Object.freeze(["JOIN", "STEP", "RETRY"]);

const fz = Object.freeze;
const TRIED_NONE = fz({ alone: false, together: false });
const INITIAL = fz({ steps: 0, joined: false, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const bothTried = (game) => game.tried.alone && game.tried.together;

// Where the friend walks: beside the learner, at the learner's own station, only after JOIN.
// The friend's station is derived from the learner's steps, so the friend can never be ahead
// of the learner and never advances on its own. null while the friend waits at the side.
export function friendSteps(game) {
  return game.joined ? game.steps : null;
}

// What the world shows for the current try: "beside" (friend joined, no step yet), "alone"
// (steps taken with no friend beside), "together" (steps taken with the friend beside), or null.
export function outcome(game) {
  if (game.steps === 0) return game.joined ? "beside" : null;
  return game.joined ? "together" : "alone";
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "JOIN":
      if (game.joined) return game; // the friend is already beside the learner
      // JOIN only brings the friend beside the learner. It never takes a step for them.
      return fz({ steps: game.steps, joined: true, tried: game.tried });
    case "STEP": {
      if (game.steps >= STEP_COUNT) return game; // already at the last stone
      const key = game.joined ? "together" : "alone";
      const tried = game.tried[key] ? game.tried : fz({ ...game.tried, [key]: true });
      return fz({ steps: game.steps + 1, joined: game.joined, tried });
    }
    case "RETRY":
      if (game.steps === 0 && !game.joined) return game;
      return fz({ steps: 0, joined: false, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.steps > 0 && game.joined) return { kind: "walk", mode: "together", seconds: 0.5, lowpass: 1100, gain: 0.1, soft: true };
  if (game.steps > 0) return { kind: "walk", mode: "alone", seconds: 0.4, lowpass: 1300, gain: 0.1, soft: true };
  if (game.joined) return { kind: "walk", mode: "beside", seconds: 0.35, lowpass: 1200, gain: 0.1, soft: true };
  return null;
}
