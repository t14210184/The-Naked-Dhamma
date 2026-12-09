// 人生差異 (life differences) stage: pure reducer. No DOM, no clock, no randomness.
// Seven observation cards start on the table. OPEN puts one card in front (and marks it seen);
// the player may look at the cards in any order and may look again. Core owns RESET.
// RETRY brings the card in front back to the table and keeps what has been seen.
// Reading/source events are not game events: they never reach this reducer's state change.
//
// game = { front: null | cardKey,                    // which card is in front right now
//          seen: { life: boolean, illness: boolean, appearance: boolean, influence: boolean,
//                  wealth: boolean, family: boolean, wisdom: boolean } // seen since the last reset
//        }
export const id = "life";

export const CARDS = Object.freeze(["life", "illness", "appearance", "influence", "wealth", "family", "wisdom"]);

export const GAME_EVENTS = Object.freeze(["OPEN", "RETRY"]);

const fz = Object.freeze;
const SEEN_NONE = fz({ life: false, illness: false, appearance: false, influence: false, wealth: false, family: false, wisdom: false });
const INITIAL = fz({ front: null, seen: SEEN_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export function seenCount(game) {
  let n = 0;
  for (const c of CARDS) if (game.seen[c]) n += 1;
  return n;
}

export const allSeen = (game) => seenCount(game) === CARDS.length;

// What the world shows for the current try: the card in front, or null. No scoring of any kind.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OPEN": {
      const card = event.card;
      if (!CARDS.includes(card)) return game;
      if (game.front === card) return game; // this card is already in front: same-value re-select is a no-op
      const seen = game.seen[card] ? game.seen : fz({ ...game.seen, [card]: true });
      return fz({ front: card, seen });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, seen: game.seen });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!CARDS.includes(game.front)) return null;
  return { kind: "open", card: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
