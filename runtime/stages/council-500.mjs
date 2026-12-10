// 五百結集 (council-500) stage: pure reducer. No DOM, no clock, no randomness.
// One recitation card per tradition witness is laid on the council table, in any order;
// only then can the limitation card be turned. Core owns RESET (game = initialGame()).
//
// game = { laid: { [witnessId]: boolean },   // which witness cards are on the table now
//          tried: { [witnessId]: boolean },  // which cards have been laid since the last reset
//          limitTurned: boolean               // whether the limitation card has been turned
//        }
export const id = "council-500";

export const CARDS = Object.freeze(["E56-KD21", "E56-T1428-FIRST", "E56-T1421-FIRST"]);

export const GAME_EVENTS = Object.freeze(["LAY", "TURN_LIMIT", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ "E56-KD21": false, "E56-T1428-FIRST": false, "E56-T1421-FIRST": false });
const INITIAL = fz({ laid: NONE, tried: NONE, limitTurned: false });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export function laidCount(game) {
  let n = 0;
  for (const c of CARDS) if (game.laid[c]) n += 1;
  return n;
}

export const allLaid = (game) => laidCount(game) === CARDS.length;

export const anyTried = (game) => CARDS.some((c) => game.tried[c]);

export const complete = (game) => allLaid(game) && game.limitTurned;

// What the world shows now. "laid" = some witness cards are on the table; "turned" = the limitation card is turned.
export function outcome(game) {
  if (game.limitTurned) return "turned";
  if (laidCount(game) > 0) return "laid";
  return null;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "LAY": {
      const card = event.card;
      if (!CARDS.includes(card)) return game;
      if (game.laid[card]) return game; // this card is already on the table
      const tried = game.tried[card] ? game.tried : fz({ ...game.tried, [card]: true });
      return fz({ laid: fz({ ...game.laid, [card]: true }), tried, limitTurned: game.limitTurned });
    }
    case "TURN_LIMIT":
      if (game.limitTurned) return game;
      if (!allLaid(game)) return game; // lay every witness card first
      return fz({ laid: game.laid, tried: game.tried, limitTurned: true });
    case "RETRY":
      if (laidCount(game) === 0 && !game.limitTurned) return game;
      return fz({ laid: NONE, tried: game.tried, limitTurned: false });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.limitTurned) return { kind: "turn", seconds: 0.5, lowpass: 1200, gain: 0.1, plink: true };
  if (laidCount(game) > 0) return { kind: "lay", seconds: 0.4, lowpass: 1500, gain: 0.12, plink: true };
  return null;
}
