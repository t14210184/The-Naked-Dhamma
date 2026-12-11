// 法施與止息 (dhamma-gift) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: place the verse lines of the two early traditions into side-by-side rows, one card at a
// time, and compare where they share a point and where their wording differs. Each card belongs to
// exactly one row (point) and one tradition, so the two wordings can never be merged by construction.
// Core owns RESET (game = initialGame()); reading and source events never reach this reducer.
//
// game = { front:  null | cardId,                    // the card most recently placed and still in the table
//          placed: { [cardId]: boolean },            // which cards are in the table right now
//          tried:  { [cardId]: boolean }             // which cards have been placed since the last reset
//        }
export const id = "dhamma-gift";

export const POINT_IDS = Object.freeze(["giving", "taste", "delight", "patience", "craving"]);

export const CARD_IDS = Object.freeze([
  "dhp-giving", "uv-giving",
  "dhp-taste", "uv-taste",
  "dhp-delight", "uv-delight",
  "dhp-patience", "uv-patience",
  "dhp-craving", "uv-craving",
]);

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({
  "dhp-giving": false, "uv-giving": false,
  "dhp-taste": false, "uv-taste": false,
  "dhp-delight": false, "uv-delight": false,
  "dhp-patience": false, "uv-patience": false,
  "dhp-craving": false, "uv-craving": false,
});
const INITIAL = fz({ front: null, placed: blank(), tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARD_IDS.includes(card);
export const isPoint = (point) => POINT_IDS.includes(point);

export function isPlaced(game, card) {
  return isCard(card) ? game.placed[card] === true : false;
}

export const placedCount = (game) => CARD_IDS.filter((c) => game.placed[c]).length;
export const triedCount = (game) => CARD_IDS.filter((c) => game.tried[c]).length;
export const allPlaced = (game) => placedCount(game) === CARD_IDS.length;
export const allTried = (game) => triedCount(game) === CARD_IDS.length;

// Both traditions' cards are in the table for this point (the two wordings side by side).
export function pointComplete(game, point) {
  if (!isPoint(point)) return false;
  return game.placed[`dhp-${point}`] === true && game.placed[`uv-${point}`] === true;
}

// What the world shows for the current try: the card in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const card = event.card;
      if (!isCard(card)) return game;
      if (game.placed[card]) return game; // already in the table
      const placed = fz({ ...game.placed, [card]: true });
      const tried = game.tried[card] ? game.tried : fz({ ...game.tried, [card]: true });
      return fz({ front: card, placed, tried });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, placed: fz({ ...game.placed, [game.front]: false }), tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  return { kind: "place", card: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
