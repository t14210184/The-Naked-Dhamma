// 金銀戒條 (placing handling cases on a table) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: place a case. The six registry handling cases can each be placed on the table,
// one at a time; only the front case is on the table. Core owns RESET (game = initialGame());
// reading and source events never reach this reducer.
//
// game = { front:  null | caseKey,                   // the case most recently placed on the table
//          tried:  { [caseKey]: boolean }             // which cases have been placed since the last reset
//        }
export const id = "vinaya-money";

export const CASES = Object.freeze(["pali", "dharm", "mahi", "sarva", "maha", "mula"]);

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ pali: false, dharm: false, mahi: false, sarva: false, maha: false, mula: false });
const INITIAL = fz({ front: null, tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCase = (c) => CASES.includes(c);

export function isTried(game, c) {
  return isCase(c) ? game.tried[c] === true : false;
}

export const triedCount = (game) => CASES.filter((c) => game.tried[c]).length;
export const allTried = (game) => triedCount(game) === CASES.length;

// What the world shows for the current try: "complete" once every case has been read, else the case in front.
export function outcome(game) {
  return allTried(game) ? "complete" : game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const c = event.case;
      if (!isCase(c)) return game;
      if (game.front === c) return game; // this case is already on the table
      const tried = game.tried[c] ? game.tried : fz({ ...game.tried, [c]: true });
      return fz({ front: c, tried });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  if (allTried(game)) return { kind: "place", case: game.front, complete: true, seconds: 0.55, lowpass: 900, gain: 0.1, soft: true };
  return { kind: "place", case: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
