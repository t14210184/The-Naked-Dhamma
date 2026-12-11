// 八念行囊 (eight-thoughts) stage: pure reducer. No DOM, no clock, no randomness.
// Eight small items, one per thought, start on the table. PACK puts one item into the travel
// bag, UNPACK takes one back out, UNPACK_ALL takes every item back out. Items may be packed
// and unpacked in any order, any number of times; there is no right or wrong packing.
// Core owns RESET (game = initialGame()).
//
// game = { inBag: { [thought]: boolean },       // whether the item is in the bag right now
//          packedEver: { [thought]: boolean },  // whether the item has been packed since the last reset
//          last: null | thought key,            // the thought of the most recent single-item action
//          lastAction: null | "pack" | "unpack" | "unpackAll"
//        }
export const id = "eight-thoughts";

// Thought keys in the order the claim registry lists them (eightThoughtsRows).
export const THOUGHTS = Object.freeze([
  "few",
  "content",
  "seclusion",
  "effort",
  "mindfulness",
  "concentration",
  "wisdom",
  "nonproliferation",
]);

export const GAME_EVENTS = Object.freeze(["PACK", "UNPACK", "UNPACK_ALL"]);

const fz = Object.freeze;
const NONE = fz(Object.fromEntries(THOUGHTS.map((k) => [k, false])));
const INITIAL = fz({ inBag: NONE, packedEver: NONE, last: null, lastAction: null });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export function packedCount(game) {
  let n = 0;
  for (const k of THOUGHTS) if (game.inBag[k]) n += 1;
  return n;
}

export const isFull = (game) => packedCount(game) === THOUGHTS.length;

export const allPackedEver = (game) => THOUGHTS.every((k) => game.packedEver[k]);

// What the world shows for the current bag: "full" when every item is in, "some" when at
// least one is in, null when the bag is empty. Packing is never judged right or wrong.
export function outcome(game) {
  if (isFull(game)) return "full";
  if (packedCount(game) > 0) return "some";
  return null;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PACK": {
      const thought = event.thought;
      if (!THOUGHTS.includes(thought)) return game;
      if (game.inBag[thought]) return game; // this item is already in the bag
      const inBag = fz({ ...game.inBag, [thought]: true });
      const packedEver = game.packedEver[thought] ? game.packedEver : fz({ ...game.packedEver, [thought]: true });
      return fz({ inBag, packedEver, last: thought, lastAction: "pack" });
    }
    case "UNPACK": {
      const thought = event.thought;
      if (!THOUGHTS.includes(thought)) return game;
      if (!game.inBag[thought]) return game; // this item is still on the table
      const inBag = fz({ ...game.inBag, [thought]: false });
      return fz({ inBag, packedEver: game.packedEver, last: thought, lastAction: "unpack" });
    }
    case "UNPACK_ALL":
      if (packedCount(game) === 0) return game;
      return fz({ inBag: NONE, packedEver: game.packedEver, last: null, lastAction: "unpackAll" });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.lastAction === "pack" && game.last) return { kind: "pack", thought: game.last, seconds: 0.35, lowpass: 1200, gain: 0.1, soft: true };
  if (game.lastAction === "unpack" && game.last) return { kind: "unpack", thought: game.last, seconds: 0.3, lowpass: 1100, gain: 0.09, soft: true };
  if (game.lastAction === "unpackAll") return { kind: "unpackAll", seconds: 0.5, lowpass: 900, gain: 0.1, soft: true };
  return null;
}
