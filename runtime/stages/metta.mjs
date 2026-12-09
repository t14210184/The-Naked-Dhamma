// 慈心片刻 (a brief loving-kindness moment) stage: pure reducer. No DOM, no clock, no randomness.
// One long bar stands for the repeated giving of food at three times of day; one tiny bar stands for
// loving-kindness practiced for a single milking moment. The player may look at either bar, in either
// order, and compare their lengths on screen. Core owns RESET (game = initialGame()).
//
// game = { view: null | "gift" | "metta",      // which bar is shown right now (this try)
//          seen: { gift: boolean, metta: boolean } // which bars have been shown since the last reset
//        }
export const id = "metta";

export const VIEWS = Object.freeze(["gift", "metta"]);

// Model settings for the labelled 「示意模型」 readout. These are design lengths ONLY: a long bar
// (three repeated segments) against a tiny bar (one brief moment). They are NOT numbers from scripture,
// NOT counts of pots, and NOT merit values of any kind.
export const LENGTH_UNITS = Object.freeze({ gift: 90, metta: 3 });

export const GAME_EVENTS = Object.freeze(["SHOW", "CLEAR"]);

const fz = Object.freeze;
const SEEN_NONE = fz({ gift: false, metta: false });
const INITIAL = fz({ view: null, seen: SEEN_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// Plain visual length only (registry limitation): how long each bar is drawn on screen.
export function lengthOf(view) {
  if (!VIEWS.includes(view)) return null;
  return LENGTH_UNITS[view];
}

// What the world shows for the current try. "long" = the three-times giving bar; "brief" = the moment bar.
export function outcome(game) {
  if (game.view === "gift") return "long";
  if (game.view === "metta") return "brief";
  return null;
}

export const bothSeen = (game) => game.seen.gift && game.seen.metta;

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SHOW": {
      const into = event.into;
      if (!VIEWS.includes(into)) return game;
      if (game.view === into) return game; // this bar is already shown
      // Showing the other bar starts a new try (same as clear + show).
      const seen = game.seen[into] ? game.seen : fz({ ...game.seen, [into]: true });
      return fz({ view: into, seen });
    }
    case "CLEAR":
      if (game.view === null) return game;
      return fz({ view: null, seen: game.seen });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.view === "gift") return { kind: "show", view: "gift", seconds: 0.5, lowpass: 1200, gain: 0.1, plink: false };
  if (game.view === "metta") return { kind: "show", view: "metta", seconds: 0.25, lowpass: 1600, gain: 0.08, plink: false };
  return null;
}
