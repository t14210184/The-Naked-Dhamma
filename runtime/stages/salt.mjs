// 鹽與水 (salt and water) stage: pure reducer. No DOM, no clock, no randomness.
// One single portion of salt can go into a small cup of water or into the great river.
// The player may try both, in either order. Core owns RESET (game = initialGame()).
//
// game = { container: null | "cup" | "river",      // where the portion is right now (this try)
//          tried: { cup: boolean, river: boolean } // which containers have been tried since the last reset
//        }
export const id = "salt";

export const CONTAINERS = Object.freeze(["cup", "river"]);

// Model settings for the labelled 「示意模型」 readout. These are design numbers, NOT numbers from
// scripture: one portion of salt, and two relative water amounts (little vs. a great river).
export const SALT_PORTION = 1;
export const WATER_UNITS = Object.freeze({ cup: 1, river: 1000 });

export const GAME_EVENTS = Object.freeze(["POUR", "RETRY"]);

const fz = Object.freeze;
const TRIED_NONE = fz({ cup: false, river: false });
const INITIAL = fz({ container: null, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// Plain math comparison only (registry limitation): the same salt amount divided by different water amounts.
export function concentration(container) {
  if (!CONTAINERS.includes(container)) return null;
  return SALT_PORTION / WATER_UNITS[container];
}

// What the world shows for the current try. "salty" = cup water too salty to drink; "diluted" = river drinks normally.
export function outcome(game) {
  if (game.container === "cup") return "salty";
  if (game.container === "river") return "diluted";
  return null;
}

export const bothTried = (game) => game.tried.cup && game.tried.river;

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "POUR": {
      const into = event.into;
      if (!CONTAINERS.includes(into)) return game;
      if (game.container === into) return game; // the portion is already in this container
      // A second pour into the other container starts a new try with a fresh portion (same as retry + pour).
      const tried = game.tried[into] ? game.tried : fz({ ...game.tried, [into]: true });
      return fz({ container: into, tried });
    }
    case "RETRY":
      if (game.container === null) return game;
      return fz({ container: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.container === "cup") return { kind: "pour", container: "cup", seconds: 0.45, lowpass: 1400, gain: 0.12, plink: true };
  if (game.container === "river") return { kind: "pour", container: "river", seconds: 1.1, lowpass: 900, gain: 0.1, plink: false };
  return null;
}
