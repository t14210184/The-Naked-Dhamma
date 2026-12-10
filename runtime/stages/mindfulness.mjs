// 身受心法 (mindfulness foundations) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: turn the four foundation cards one at a time. Turning a card puts only that card
// in front (its registry summary is read); turning another card puts the first one back.
// READING and SOURCE events never reach this reducer; Core owns RESET (game = initialGame()).
// The scene claims no meditative attainment and keeps no progress meter: `turned` only records
// which cards have been opened since the last reset, so the closing can be shown after all four.
//
// game = { front:  null | cardId,                    // the card face-up right now (this try)
//          turned: { [cardId]: boolean }             // which cards have been turned since the last reset
//        }
export const id = "mindfulness";

export const CARD_IDS = Object.freeze(["body", "feeling", "mind", "dhamma"]);

export const GAME_EVENTS = Object.freeze(["TURN", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ body: false, feeling: false, mind: false, dhamma: false });
const INITIAL = fz({ front: null, turned: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARD_IDS.includes(card);

export function isTurned(game, card) {
  return isCard(card) ? game.turned[card] === true : false;
}

export const turnedCount = (game) => CARD_IDS.filter((c) => game.turned[c]).length;
export const allTurned = (game) => turnedCount(game) === CARD_IDS.length;

// What the world shows for the current try: the card in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "TURN": {
      const card = event.card;
      if (!isCard(card)) return game;
      if (game.front === card) return game; // same-value re-select: this card is already face-up
      const turned = game.turned[card] ? game.turned : fz({ ...game.turned, [card]: true });
      return fz({ front: card, turned });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, turned: game.turned });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  if (game.front === "body") return { kind: "turn", card: "body", seconds: 0.4, lowpass: 1200, gain: 0.1, soft: true };
  if (game.front === "feeling") return { kind: "turn", card: "feeling", seconds: 0.45, lowpass: 1100, gain: 0.1, soft: true };
  if (game.front === "mind") return { kind: "turn", card: "mind", seconds: 0.5, lowpass: 1000, gain: 0.1, soft: true };
  if (game.front === "dhamma") return { kind: "turn", card: "dhamma", seconds: 0.55, lowpass: 900, gain: 0.1, soft: true };
  return null;
}
