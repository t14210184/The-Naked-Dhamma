// 調查老師 (investigating a teacher) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: observe the teacher over several periods and note what is seen in the investigation
// notebook. The notebook only records what eyes and ears can know; it never claims to know a mind.
// The player may observe the periods in any order. Core owns RESET (game = initialGame()).
//
// game = { period: null | "early" | "middle" | "late", // the period being observed right now
//          noted: { early: boolean, middle: boolean, late: boolean } // periods already noted
//        }
export const id = "teacher";

export const PERIODS = Object.freeze(["early", "middle", "late"]);

export const GAME_EVENTS = Object.freeze(["OBSERVE", "REST"]);

const fz = Object.freeze;
const NOTED_NONE = fz({ early: false, middle: false, late: false });
const INITIAL = fz({ period: null, noted: NOTED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// How many periods have been noted so far (0..3). A count of notes, never a score.
export function countNoted(game) {
  let n = 0;
  for (const p of PERIODS) if (game.noted[p]) n += 1;
  return n;
}

export const allNoted = (game) => countNoted(game) === PERIODS.length;

// What the world shows for the current period. "noted:<period>" once the notebook has a line for it.
export function outcome(game) {
  if (!game.period) return null;
  return game.noted[game.period] ? `noted:${game.period}` : null;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OBSERVE": {
      const period = event.period;
      if (!PERIODS.includes(period)) return game;
      if (game.period === period) return game; // already observing this period
      // Observing another period starts there at once; the notebook keeps earlier notes.
      const noted = game.noted[period] ? game.noted : fz({ ...game.noted, [period]: true });
      return fz({ period, noted });
    }
    case "REST":
      if (game.period === null) return game;
      return fz({ period: null, noted: game.noted });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game.period) return null;
  return { kind: "note", period: game.period, seconds: 0.2, freq: 520, gain: 0.05 };
}
