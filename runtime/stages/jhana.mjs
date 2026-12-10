// 四禪 (four jhanas) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: set a card onto its own shelf. Four formula cards go on the formula shelf and
// four simile cards go on the simile shelf; the two shelves stay separate layers, and a card
// can never land on the other shelf. Core owns RESET (game = initialGame()); reading and
// source events never reach this reducer.
//
// game = { front:  null | cardId,                    // the card most recently set on a shelf
//          placed: { [cardId]: boolean },            // which cards are on a shelf right now
//          tried:  { [cardId]: boolean }             // which cards have been set on since the last reset
//        }
export const id = "jhana";

export const SHELVES = Object.freeze(["formula", "simile"]);

export const CARD_IDS = Object.freeze([
  "formula-first",
  "formula-second",
  "formula-third",
  "formula-fourth",
  "simile-bath",
  "simile-spring",
  "simile-lotus",
  "simile-cloth",
]);

// Each card belongs to exactly one shelf layer. A SET_ON event naming the other shelf is a
// no-op, so the two layers can never be merged by construction.
export const CARD_SHELF = Object.freeze({
  "formula-first": "formula",
  "formula-second": "formula",
  "formula-third": "formula",
  "formula-fourth": "formula",
  "simile-bath": "simile",
  "simile-spring": "simile",
  "simile-lotus": "simile",
  "simile-cloth": "simile",
});

export const GAME_EVENTS = Object.freeze(["SET_ON", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({
  "formula-first": false,
  "formula-second": false,
  "formula-third": false,
  "formula-fourth": false,
  "simile-bath": false,
  "simile-spring": false,
  "simile-lotus": false,
  "simile-cloth": false,
});
const INITIAL = fz({ front: null, placed: blank(), tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARD_IDS.includes(card);
export const isShelf = (shelf) => SHELVES.includes(shelf);
export const shelfOf = (card) => (isCard(card) ? CARD_SHELF[card] : null);

export function isPlaced(game, card) {
  return isCard(card) ? game.placed[card] === true : false;
}

export const placedCount = (game) => CARD_IDS.filter((c) => game.placed[c]).length;
export const triedCount = (game) => CARD_IDS.filter((c) => game.tried[c]).length;
export const allPlaced = (game) => placedCount(game) === CARD_IDS.length;
export const allTried = (game) => triedCount(game) === CARD_IDS.length;
export const placedOnShelf = (game, shelf) => CARD_IDS.filter((c) => CARD_SHELF[c] === shelf && game.placed[c]).length;
export const bothShelvesFilled = (game) => placedOnShelf(game, "formula") === 4 && placedOnShelf(game, "simile") === 4;

// What the world shows for the current try: the card in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SET_ON": {
      const card = event.card;
      const shelf = event.shelf;
      if (!isCard(card) || !isShelf(shelf)) return game;
      if (CARD_SHELF[card] !== shelf) return game; // one card, one shelf layer: never the other shelf
      if (game.placed[card]) return game; // already on its shelf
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
  if (CARD_SHELF[game.front] === "simile") return { kind: "set-on", card: game.front, shelf: "simile", seconds: 0.55, lowpass: 800, gain: 0.1, soft: true };
  return { kind: "set-on", card: game.front, shelf: "formula", seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
