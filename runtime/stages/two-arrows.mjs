// 兩支箭 (two arrows) stage: pure reducer. No DOM, no clock, no randomness.
// Two pain cards are sorted into the two arrow positions of the parable:
//   "body" = 身體苦受 (the pain that arrives first, bodily feeling)
//   "mind" = the added mental pain that follows it (憂愁、怨歎、哭泣及困亂的心苦)
// "first" / "second" are the arrow positions. Placing a card into an occupied
// position swaps the two cards (the other card takes the first card's old position,
// which may be the table). The player may sort in either order and may re-sort.
// Core owns RESET (game = initialGame()).
//
// game = { placed: { body: null | "first" | "second", mind: null | "first" | "second" },
//          tried:  { body: boolean, mind: boolean } // which cards have been placed since the last reset
//        }
export const id = "two-arrows";

export const TILES = Object.freeze(["body", "mind"]);
export const SLOTS = Object.freeze(["first", "second"]);

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const PLACED_NONE = fz({ body: null, mind: null });
const TRIED_NONE = fz({ body: false, mind: false });
const INITIAL = fz({ placed: PLACED_NONE, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// What the sorted picture shows once both cards are placed:
// "sorted" = placed as the registry describes; "mixed" = both placed, positions exchanged.
export function outcome(game) {
  if (!bothPlaced(game)) return null;
  return sortedAsDescribed(game) ? "sorted" : "mixed";
}

export const bothPlaced = (game) => game.placed.body !== null && game.placed.mind !== null;
export const bothTried = (game) => game.tried.body && game.tried.mind;
export const sortedAsDescribed = (game) => game.placed.body === "first" && game.placed.mind === "second";

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const tile = event.tile;
      const slot = event.slot;
      if (!TILES.includes(tile) || !SLOTS.includes(slot)) return game;
      if (game.placed[tile] === slot) return game; // the card is already in this position
      const other = tile === "body" ? "mind" : "body";
      const placed = { ...game.placed, [tile]: slot };
      if (game.placed[other] === slot) placed[other] = game.placed[tile]; // swap into the vacated position (or the table)
      const tried = game.tried[tile] ? game.tried : fz({ ...game.tried, [tile]: true });
      return fz({ placed: fz(placed), tried });
    }
    case "RETRY":
      if (game.placed.body === null && game.placed.mind === null) return game;
      return fz({ placed: PLACED_NONE, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.placed.body === null && game.placed.mind === null) return null;
  return { kind: "place", seconds: 0.3, lowpass: 1200, gain: 0.08, plink: true };
}
