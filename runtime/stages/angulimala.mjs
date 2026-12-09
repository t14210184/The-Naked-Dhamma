// 真正的停下 (stopping the walk vs stopping harm) stage: pure reducer. No DOM, no clock, no randomness.
// The player moves along a modern timeline to two separate positions: feet stopping, and harm stopping.
// Either position may be visited first. Core owns RESET (game = initialGame()).
//
// game = { station: null | "walk" | "harm",        // where the figure is right now (this try)
//          seen: { walk: boolean, harm: boolean }  // which positions have been visited since the last reset
//        }
export const id = "angulimala";

export const STATIONS = Object.freeze(["walk", "harm"]);

export const GAME_EVENTS = Object.freeze(["MOVE", "BACK"]);

const fz = Object.freeze;
const SEEN_NONE = fz({ walk: false, harm: false });
const INITIAL = fz({ station: null, seen: SEEN_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// What the world shows for the current try. "feet-stopped" = the body stands still (harm not addressed yet);
// "harm-ceased" = hands lowered, harm no longer done. Past harm is never undone by moving here.
export function outcome(game) {
  if (game.station === "walk") return "feet-stopped";
  if (game.station === "harm") return "harm-ceased";
  return null;
}

export const bothSeen = (game) => game.seen.walk && game.seen.harm;

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "MOVE": {
      const to = event.to;
      if (!STATIONS.includes(to)) return game;
      if (game.station === to) return game; // already at this position
      // Moving straight to the other position starts at that position (same as back + move).
      const seen = game.seen[to] ? game.seen : fz({ ...game.seen, [to]: true });
      return fz({ station: to, seen });
    }
    case "BACK":
      if (game.station === null) return game;
      return fz({ station: null, seen: game.seen });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.station === "walk") return { kind: "step", station: "walk", seconds: 0.4, lowpass: 1200, gain: 0.1, plink: false };
  if (game.station === "harm") return { kind: "calm", station: "harm", seconds: 0.9, lowpass: 800, gain: 0.09, plink: false };
  return null;
}
