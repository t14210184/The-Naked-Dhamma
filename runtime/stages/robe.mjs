// 瞿曇彌贈衣 (the robe offering) stage: pure reducer. No DOM, no clock, no randomness.
// One and the same newly made robe can be offered toward the Buddha alone or toward the sangha.
// The player may try both directions, in either order. Core owns RESET (game = initialGame()).
//
// game = { recipient: null | "person" | "sangha",      // where the robe is directed right now (this try)
//          tried: { person: boolean, sangha: boolean } // which directions have been tried since the last reset
//        }
export const id = "robe";

export const DESTINATIONS = Object.freeze(["person", "sangha"]);

export const GAME_EVENTS = Object.freeze(["OFFER", "RETRY"]);

const fz = Object.freeze;
const TRIED_NONE = fz({ person: false, sangha: false });
const INITIAL = fz({ recipient: null, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// The direction the robe is headed for the current try. No direction is ranked above another.
export function outcome(game) {
  if (game.recipient === "person") return "person";
  if (game.recipient === "sangha") return "sangha";
  return null;
}

export const bothTried = (game) => game.tried.person && game.tried.sangha;

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OFFER": {
      const to = event.to;
      if (!DESTINATIONS.includes(to)) return game;
      if (game.recipient === to) return game; // the robe is already headed this way
      // A second offer in the other direction starts a new try with the same robe (same as retry + offer).
      const tried = game.tried[to] ? game.tried : fz({ ...game.tried, [to]: true });
      return fz({ recipient: to, tried });
    }
    case "RETRY":
      if (game.recipient === null) return game;
      return fz({ recipient: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.recipient === "person") return { kind: "offer", recipient: "person", seconds: 0.5, lowpass: 1200, gain: 0.1, soft: true };
  if (game.recipient === "sangha") return { kind: "offer", recipient: "sangha", seconds: 0.8, lowpass: 900, gain: 0.1, soft: true };
  return null;
}
