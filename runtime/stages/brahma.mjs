// 先到不等於創造 stage: pure reducer. No DOM, no clock, no randomness.
// One viewpoint marker replays the order of arrival along a fixed timeline of seven steps.
// VIEW moves only the viewpoint; it never rewrites what a step says. Both orders of replaying
// are allowed: the seen set records which steps have been viewed since the last reset.
// RETRY brings the viewpoint back beside the axis and keeps what has been seen. Core owns RESET.
//
// game = { viewing: null | step,                    // which step is in front right now (this try)
//          seen: { first: boolean, wish: boolean, creator: boolean, followers: boolean,
//                  memory: boolean, net: boolean, release: boolean } // steps viewed since reset
//        }
export const id = "brahma";

export const STEPS = Object.freeze(["first", "wish", "creator", "followers", "memory", "net", "release"]);

export const GAME_EVENTS = Object.freeze(["VIEW", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ first: false, wish: false, creator: false, followers: false, memory: false, net: false, release: false });
const INITIAL = fz({ viewing: null, seen: NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const allSeen = (game) => STEPS.every((s) => game.seen[s]);

// What the world shows for the current try: the step in front, or null. Replay only, never a rewrite.
export function outcome(game) {
  return game.viewing;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "VIEW": {
      const step = event.step;
      if (!STEPS.includes(step)) return game;
      if (game.viewing === step) return game; // this step is already in front
      const seen = game.seen[step] ? game.seen : fz({ ...game.seen, [step]: true });
      return fz({ viewing: step, seen });
    }
    case "RETRY":
      if (game.viewing === null) return game;
      return fz({ viewing: null, seen: game.seen });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!STEPS.includes(game.viewing)) return null;
  return { kind: "view", step: game.viewing, seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
}
