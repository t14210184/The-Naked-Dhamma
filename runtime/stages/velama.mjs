// 大施的清單 (the great-donation lists) stage: pure reducer. No DOM, no clock, no randomness.
// Two seats on one table, one per witness record ("pali" / "ma"). The player lays out each
// witness's gift list on its own seat (LAY), then places that side's comparison card beside
// the list (PLACE, only once that side is laid out). The two lists stay separate; nothing is
// scored, numbered or ranked. Core owns RESET (game = initialGame()).
//
// game = { onTable: null | "pali" | "ma",        // which seat is in front right now (this try)
//          laid: { pali: boolean, ma: boolean },  // which gift lists have been laid out since the last reset
//          placed: { pali: boolean, ma: boolean },// which comparison cards have been placed beside a laid list
//          cardUp: null | "pali" | "ma"           // which comparison card is up right now (this try)
//        }
export const id = "velama";

export const SIDES = Object.freeze(["pali", "ma"]);

export const GAME_EVENTS = Object.freeze(["LAY", "PLACE", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ pali: false, ma: false });
const INITIAL = fz({ onTable: null, laid: NONE, placed: NONE, cardUp: null });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const bothLaid = (game) => game.laid.pali && game.laid.ma;
export const bothPlaced = (game) => game.placed.pali && game.placed.ma;
export const complete = (game) => bothLaid(game) && bothPlaced(game);

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "LAY": {
      const into = event.into;
      if (!SIDES.includes(into)) return game;
      if (game.onTable === into) return game; // this seat's list is already in front of the player
      const laid = game.laid[into] ? game.laid : fz({ ...game.laid, [into]: true });
      return fz({ onTable: into, laid, placed: game.placed, cardUp: null });
    }
    case "PLACE": {
      const beside = event.beside;
      if (!SIDES.includes(beside)) return game;
      if (!game.laid[beside]) return game; // lay that side's list out first, then place its card beside it
      if (game.cardUp === beside) return game; // that card is already up
      const placed = game.placed[beside] ? game.placed : fz({ ...game.placed, [beside]: true });
      return fz({ onTable: beside, laid: game.laid, placed, cardUp: beside });
    }
    case "RETRY":
      if (game.onTable === null && game.cardUp === null) return game;
      return fz({ onTable: null, laid: game.laid, placed: game.placed, cardUp: null });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.cardUp) return { kind: "place", side: game.cardUp, seconds: 0.5, lowpass: 800, gain: 0.1, soft: true };
  if (game.onTable) return { kind: "lay", side: game.onTable, seconds: 0.3, lowpass: 1200, gain: 0.1, soft: true };
  return null;
}
