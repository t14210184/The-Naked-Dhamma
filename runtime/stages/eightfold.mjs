// 八張卡放在一起 (eight path-factor cards) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: place the eight factor cards together on one ring, one at a time. Every card is the
// same kind of event as every other card; the ring carries no rank and no tally. Core owns RESET
// (game = initialGame()); reading and source events never reach this reducer.
//
// game = { front:  null | cardId,                    // the card most recently placed and still on the ring
//          placed: { [cardId]: boolean },            // which cards are on the ring right now
//          tried:  { [cardId]: boolean }             // which cards have been placed since the last reset
//        }
export const id = "eightfold";

export const CARD_IDS = Object.freeze(["view", "intention", "speech", "action", "livelihood", "effort", "mindfulness", "concentration"]);

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ view: false, intention: false, speech: false, action: false, livelihood: false, effort: false, mindfulness: false, concentration: false });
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
      if (game.placed[card]) return game; // already on the ring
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
  return { kind: "place", card: game.front, seconds: 0.45, lowpass: 1100, gain: 0.1, soft: true };
}
