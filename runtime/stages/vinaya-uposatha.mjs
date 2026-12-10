// 布薩的人數骨架 (vinaya-uposatha) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: set out one group of simple figures (one, two, three or four figures) on the seats.
// Setting out a size puts that many figures on the seats and shows the registry skeleton rows
// for that size, one witness per row, never merged. Core owns RESET (game = initialGame());
// reading and source events never reach this reducer.
//
// game = { front: null | sizeId,              // the group size most recently set out, still on the seats
//          tried: { [sizeId]: boolean }       // which group sizes have been set out since the last reset
//        }
export const id = "vinaya-uposatha";

export const SIZES = Object.freeze(["one", "two", "three", "four"]);

// How many simple figures each group size puts on the seats. Plain counts only: no absent
// figure is added by a message, and no size is rounded up to another size.
export const SIZE_COUNTS = Object.freeze({ one: 1, two: 2, three: 3, four: 4 });

export const GAME_EVENTS = Object.freeze(["SET_OUT", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ one: false, two: false, three: false, four: false });
const INITIAL = fz({ front: null, tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isSize = (size) => SIZES.includes(size);

export const triedCount = (game) => SIZES.filter((s) => game.tried[s]).length;
export const allTried = (game) => triedCount(game) === SIZES.length;
export const figureCount = (game) => (game && isSize(game.front) ? SIZE_COUNTS[game.front] : 0);

// What the world shows for the current try: the size on the seats, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SET_OUT": {
      const size = event.size;
      if (!isSize(size)) return game;
      if (game.front === size) return game; // this group is already on the seats
      const tried = game.tried[size] ? game.tried : fz({ ...game.tried, [size]: true });
      return fz({ front: size, tried });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  return { kind: "set-out", size: game.front, seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
}
