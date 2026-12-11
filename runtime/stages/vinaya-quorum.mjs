// 幾個人可以決議 (vinaya-quorum) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: seat simple faceless figures on the mat one at a time. SEAT adds one figure;
// UNSEAT takes one figure back. The view shows the registry rows only when the seated count
// equals one of the skeleton sizes named in the claim statement (four, five, ten, twenty);
// between those sizes the reducer records no verdict of its own. Core owns RESET
// (game = initialGame()); reading and source events never reach this reducer.
//
// game = { seated: number,                       // figures on the mat right now (0..MAX_SEATED)
//          tried: { [sizeId]: boolean }          // which skeleton sizes have been reached since the last reset
//        }
export const id = "vinaya-quorum";

export const SIZES = Object.freeze(["four", "five", "ten", "twenty"]);

// The skeleton sizes and the mat capacity. These counts are the numbers named in the claim
// statement ("四、五、十、二十人") and in each witness support field; the mat itself is a
// modern illustrative arrangement （示意模型）.
export const SIZE_COUNTS = Object.freeze({ four: 4, five: 5, ten: 10, twenty: 20 });
export const MAX_SEATED = 20;

export const GAME_EVENTS = Object.freeze(["SEAT", "UNSEAT"]);

const fz = Object.freeze;
const blank = () => fz({ four: false, five: false, ten: false, twenty: false });
const INITIAL = fz({ seated: 0, tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isSize = (size) => SIZES.includes(size);

// The skeleton size id for a seated count, or null when the count is between skeleton sizes
// (or out of range). No verdict is derived for between-counts.
export function sizeForCount(count) {
  for (const size of SIZES) if (SIZE_COUNTS[size] === count) return size;
  return null;
}

export const triedCount = (game) => SIZES.filter((s) => game.tried[s]).length;
export const allTried = (game) => triedCount(game) === SIZES.length;
export const figureCount = (game) => (game ? game.seated : 0);

// What the world shows for the current try: the skeleton size on the mat, or null between sizes.
export function outcome(game) {
  return game ? sizeForCount(game.seated) : null;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SEAT": {
      if (game.seated >= MAX_SEATED) return game; // the mat is full
      const seated = game.seated + 1;
      const size = sizeForCount(seated);
      const tried = size && !game.tried[size] ? fz({ ...game.tried, [size]: true }) : game.tried;
      return fz({ seated, tried });
    }
    case "UNSEAT":
      if (game.seated <= 0) return game; // nobody on the mat to take back
      return fz({ seated: game.seated - 1, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game, direction) {
  if (!game || (direction !== "seat" && direction !== "unseat")) return null;
  if (direction === "seat") return { kind: "seat", seated: game.seated, seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
  return { kind: "unseat", seated: game.seated, seconds: 0.5, lowpass: 800, gain: 0.1, soft: true };
}
