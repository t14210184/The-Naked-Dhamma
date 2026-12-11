// 緣起十二支 (dependent links) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: link the condition cards in the order the registry lists them, one link at a time.
// LINK therefore only accepts the next unlinked card in that order; anything else is a no-op.
// Once every card is linked, UNLINK takes the first link away, which is the state in which the
// view reveals the cessation wording recorded in the registry. Relinking that first card is
// allowed again. Core owns RESET (game = initialGame()); reading and source events never
// reach this reducer.
//
// game = { front:  null | cardId,                    // the card most recently linked
//          linked: { [cardId]: boolean },            // which cards are linked right now
//          tried:  { [cardId]: boolean },            // which cards have been linked since the last reset
//          ceased: boolean                           // the first link has been taken away
//        }
export const id = "dependent";

export const CARD_IDS = Object.freeze([
  "ignorance", "volition", "consciousness", "nameform", "sixbase", "contact",
  "feeling", "craving", "clinging", "becoming", "birth", "agingdeath",
]);

// The first link in the listed order. Taking it away is the UNLINK step.
export const TAKEN_CARD = "ignorance";

export const GAME_EVENTS = Object.freeze(["LINK", "UNLINK"]);

const fz = Object.freeze;
const blank = () => fz({
  ignorance: false, volition: false, consciousness: false, nameform: false,
  sixbase: false, contact: false, feeling: false, craving: false,
  clinging: false, becoming: false, birth: false, agingdeath: false,
});
const INITIAL = fz({ front: null, linked: blank(), tried: blank(), ceased: false });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARD_IDS.includes(card);

export function isLinked(game, card) {
  return isCard(card) ? game.linked[card] === true : false;
}

export const linkedCount = (game) => CARD_IDS.filter((c) => game.linked[c]).length;
export const triedCount = (game) => CARD_IDS.filter((c) => game.tried[c]).length;
export const allLinked = (game) => linkedCount(game) === CARD_IDS.length;
export const allTried = (game) => triedCount(game) === CARD_IDS.length;

// The next card in the listed order that is not linked yet, or null when every card is linked.
export function expectedCard(game) {
  for (const c of CARD_IDS) if (!game.linked[c]) return c;
  return null;
}

// The work is shown complete once the first link has been taken away after linking every card.
export const isDone = (game) => game.ceased === true;

// What the world shows for the current try: "ceased" after the take-away, else the front card.
export function outcome(game) {
  if (game.ceased) return "ceased";
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "LINK": {
      const card = event.card;
      if (!isCard(card)) return game;
      if (card !== expectedCard(game)) return game; // listed order only: one link at a time
      const linked = fz({ ...game.linked, [card]: true });
      const tried = game.tried[card] ? game.tried : fz({ ...game.tried, [card]: true });
      return fz({ front: card, linked, tried, ceased: false });
    }
    case "UNLINK": {
      if (!allLinked(game) || game.ceased) return game; // take a link away only from a full chain
      const linked = fz({ ...game.linked, [TAKEN_CARD]: false });
      return fz({ front: null, linked, tried: game.tried, ceased: true });
    }
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game) return null;
  if (game.ceased) return { kind: "unlink", card: TAKEN_CARD, seconds: 0.55, lowpass: 800, gain: 0.1, soft: true };
  if (!game.front) return null;
  return { kind: "link", card: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
