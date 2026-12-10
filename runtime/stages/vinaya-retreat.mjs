// 雨季安居 (retreat residence) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: place the nuns' residence marker on one of two empty plots of a simple map:
// the plot near the monks' residence, or the plot far from it. The two plots are a modern
// 示意 arrangement only: the reducer carries no distance figure, and the registry gives none
// for the shared part of the claim. Both plots may be tried, in either order. Core owns RESET
// (game = initialGame()); reading and source events never reach this reducer.
//
// game = { place: null | "near" | "far",        // where the marker is right now (this try)
//          tried: { near: boolean, far: boolean } // which plots have been tried since reset
//        }
export const id = "vinaya-retreat";

export const PLACES = Object.freeze(["near", "far"]);

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const INITIAL = fz({ place: null, tried: fz({ near: false, far: false }) });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isPlace = (place) => PLACES.includes(place);

export const bothTried = (game) => game.tried.near && game.tried.far;

// What the world shows for the current try: the plot the marker rests on, or null.
export function outcome(game) {
  return game.place;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const into = event.into;
      if (!isPlace(into)) return game;
      if (game.place === into) return game; // the marker is already on this plot
      const tried = game.tried[into] ? game.tried : fz({ ...game.tried, [into]: true });
      return fz({ place: into, tried });
    }
    case "RETRY":
      if (game.place === null) return game;
      return fz({ place: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.place) return null;
  return { kind: "place", place: game.place, seconds: 0.45, lowpass: 1000, gain: 0.1, soft: true };
}
