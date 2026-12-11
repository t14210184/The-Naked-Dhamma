// 七百結集 (council-700) stage: pure reducer. No DOM, no clock, no randomness.
// Ten disputed points are gone through one at a time; each step shows one recorded
// wording per tradition witness, side by side and never merged. Core owns RESET.
// The limitation card is always readable: nothing here gates it.
//
// game = { step: number (0..POINT_COUNT),   // how many points have been checked so far
//          tried: boolean }                // whether any point was checked since the last reset
export const id = "council-700";

export const CARDS = Object.freeze(["E56-KD22", "E56-T1428-SECOND", "E56-T1421-SECOND"]);
export const POINT_COUNT = 10;

export const GAME_EVENTS = Object.freeze(["CHECK", "RETRY"]);

const fz = Object.freeze;
const INITIAL = fz({ step: 0, tried: false });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const complete = (game) => game.step >= POINT_COUNT;

// What the world shows now. "checking" = some points checked; "checked" = all ten checked.
export function outcome(game) {
  if (game.step >= POINT_COUNT) return "checked";
  if (game.step > 0) return "checking";
  return null;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "CHECK": {
      if (game.step >= POINT_COUNT) return game; // every point is already checked
      return fz({ step: game.step + 1, tried: true });
    }
    case "RETRY":
      if (game.step === 0) return game;
      return fz({ step: 0, tried: true }); // keep what was tried; history stays in the core store
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.step >= POINT_COUNT) return { kind: "finish", seconds: 0.6, lowpass: 1200, gain: 0.1, plink: true };
  if (game.step > 0) return { kind: "check", seconds: 0.4, lowpass: 1500, gain: 0.12, plink: true };
  return null;
}
