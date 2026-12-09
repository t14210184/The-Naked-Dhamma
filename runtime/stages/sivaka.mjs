// 感受的條件 (sivaka conditions) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: set out condition cards on the board one at a time. The past-action card ("kamma")
// is one card among the others; no card is tallied against another. Core owns RESET
// (game = initialGame()); reading and source events never reach this reducer.
//
// game = { front:  null | cardId,                    // the card most recently set out and still on the board
//          setOut: { [cardId]: boolean },            // which cards are on the board right now
//          tried:  { [cardId]: boolean }             // which cards have been set out since the last reset
//        }
export const id = "sivaka";

export const CARD_IDS = Object.freeze(["bile", "phlegm", "wind", "combined", "season", "care", "external", "kamma"]);

// The card for past action （業果 in the registry differences field). It carries no special
// weight in the reducer: setting it out is the same event as setting out any other card.
export const PAST_CARD = "kamma";

export const GAME_EVENTS = Object.freeze(["SET_OUT", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ bile: false, phlegm: false, wind: false, combined: false, season: false, care: false, external: false, kamma: false });
const INITIAL = fz({ front: null, setOut: blank(), tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARD_IDS.includes(card);

export function isSetOut(game, card) {
  return isCard(card) ? game.setOut[card] === true : false;
}

export const setOutCount = (game) => CARD_IDS.filter((c) => game.setOut[c]).length;
export const triedCount = (game) => CARD_IDS.filter((c) => game.tried[c]).length;
export const allSetOut = (game) => setOutCount(game) === CARD_IDS.length;
export const allTried = (game) => triedCount(game) === CARD_IDS.length;

// What the world shows for the current try: the card in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SET_OUT": {
      const card = event.card;
      if (!isCard(card)) return game;
      if (game.setOut[card]) return game; // already on the board
      const setOut = fz({ ...game.setOut, [card]: true });
      const tried = game.tried[card] ? game.tried : fz({ ...game.tried, [card]: true });
      return fz({ front: card, setOut, tried });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, setOut: fz({ ...game.setOut, [game.front]: false }), tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  if (game.front === PAST_CARD) return { kind: "set-out", card: PAST_CARD, seconds: 0.55, lowpass: 800, gain: 0.1, soft: true };
  return { kind: "set-out", card: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
