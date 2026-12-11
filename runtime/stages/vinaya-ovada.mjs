// 半月教誡，請求與接受 (vinaya-ovada) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: separate. The request card ("request") and the acceptance card ("acceptance")
// start in the middle. SEPARATE puts one card onto its own slot on the calendar strip; the
// card and the slot must match, so request and acceptance can never be merged onto one slot
// by construction. Both cards may be separated, in either order. Core owns RESET (game =
// initialGame()); reading and source events never reach this reducer (they fall through
// to the default no-op below, keeping the same object).
// RETRY brings the card in front back to the middle of the strip view and keeps what has
// been separated.
//
// game = { front: null | "request" | "acceptance",          // which slot is in front right now (this try)
//          placed: { request: boolean, acceptance: boolean } // which slots hold their card since the last reset
//        }
export const id = "vinaya-ovada";

export const CARDS = Object.freeze(["request", "acceptance"]);

export const GAME_EVENTS = Object.freeze(["SEPARATE", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ request: false, acceptance: false });
const INITIAL = fz({ front: null, placed: NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARDS.includes(card);

export const bothPlaced = (game) => game.placed.request && game.placed.acceptance;

// What the world shows for the current try: the slot in front, or null. Never a merged placement.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SEPARATE": {
      const card = event.card;
      const into = event.into;
      if (!CARDS.includes(card) || !CARDS.includes(into)) return game;
      if (card !== into) return game; // one card, one slot: a card never lands on the other slot
      if (game.front === into) return game; // this card is already in front on its own slot
      const placed = game.placed[into] ? game.placed : fz({ ...game.placed, [into]: true });
      return fz({ front: into, placed });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, placed: game.placed });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.front === "request") return { kind: "separate", card: "request", seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
  if (game.front === "acceptance") return { kind: "separate", card: "acceptance", seconds: 0.55, lowpass: 800, gain: 0.1, soft: true };
  return null;
}
