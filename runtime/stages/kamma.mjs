// 四例分開看 (kamma) stage: pure reducer. No DOM, no clock, no randomness.
// Four illustrated people stand in a row. OBSERVE brings one person to the front, one at a time,
// and shows that person's conduct card and outcome card side by side, never merged into one claim.
// The player may observe all four people, in any order. Core owns RESET (game = initialGame()).
// RETRY brings the person in front back, and keeps what has been observed.
// Observing a listed case never infers anyone's past from a present situation: the reducer only
// records which listed rows have been looked at, and which one is in front right now.
//
// game = { front: null | "first" | "second" | "third" | "fourth", // which person is in front (this try)
//          observed: { first: boolean, second: boolean, third: boolean, fourth: boolean } // seen since reset
//        }
export const id = "kamma";

export const CASES = Object.freeze(["first", "second", "third", "fourth"]);
// Same list under a people-oriented name, for view code that talks about the illustrated people.
export const PEOPLE = CASES;

export const CASE_COUNT = CASES.length;

export const GAME_EVENTS = Object.freeze(["OBSERVE", "RETRY"]);

const fz = Object.freeze;
const OBSERVED_NONE = fz({ first: false, second: false, third: false, fourth: false });
const INITIAL = fz({ front: null, observed: OBSERVED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export function observedCount(game) {
  let n = 0;
  for (const c of CASES) if (game.observed[c]) n += 1;
  return n;
}

export const allObserved = (game) => observedCount(game) === CASES.length;

// What the world shows for the current try: the person in front, or null. Rows stay separate.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OBSERVE": {
      const person = event.person;
      if (!CASES.includes(person)) return game;
      if (game.front === person) return game; // this same person is already in front
      const observed = game.observed[person] ? game.observed : fz({ ...game.observed, [person]: true });
      return fz({ front: person, observed });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, observed: game.observed });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.front === null) return null;
  return { kind: "observe", person: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
