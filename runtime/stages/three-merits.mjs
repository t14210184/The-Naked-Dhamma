// 三種福業事 (three kinds of merit-making) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: place the three cards side by side onto one shelf, one at a time. No card is ranked
// against another and no amount is attached to any card. Core owns RESET (game = initialGame());
// reading and source events never reach this reducer.
//
// game = { front:  null | cardId,                    // the card most recently placed and still on the shelf
//          placed: { [cardId]: boolean },            // which cards are on the shelf right now
//          tried:  { [cardId]: boolean }             // which cards have been placed since the last reset
//        }
export const id = "three-merits";

export const CARD_IDS = Object.freeze(["giving", "conduct", "cultivation"]);

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ giving: false, conduct: false, cultivation: false });
const INITIAL = fz({ front: null, placed: blank(), tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARD_IDS.includes(card);

export function isPlaced(game, card) {
  return isCard(card) ? game.placed[card] === true : false;
}

export const placedCount = (game) => CARD_IDS.filter((c) => game.placed[c]).length;
export const triedCount = (game) => CARD_IDS.filter((c) => game.tried[c]).length;
export const allPlaced = (game) => placedCount(game) === CARD_IDS.length;
export const allTried = (game) => triedCount(game) === CARD_IDS.length;

// What the world shows for the current try: the card in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const card = event.card;
      if (!isCard(card)) return game;
      if (game.placed[card]) return game; // already on the shelf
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

// Optional pure audio parameters (soft, short, quiet, identical for every card).
// The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  return { kind: "place", card: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
