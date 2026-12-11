// 受食三查 (food) stage: pure reducer. No DOM, no clock, no randomness.
// One bowl sits on the table unchanged. Three question cards (seen / heard / suspected)
// can each be checked to inspect the offering, in any order. Checking never looks at the
// bowl contents alone to decide anything; each checked card only shows its own summary.
// Core owns RESET (game = initialGame()).
//
// game = { focus: null | "seen" | "heard" | "suspected",   // which card is in front right now
//          checked: { seen: boolean, heard: boolean, suspected: boolean } // checked since last reset
//        }
export const id = "food";

export const QUESTIONS = Object.freeze(["seen", "heard", "suspected"]);

export const GAME_EVENTS = Object.freeze(["CHECK", "RETRY"]);

const fz = Object.freeze;
const CHECKED_NONE = fz({ seen: false, heard: false, suspected: false });
const INITIAL = fz({ focus: null, checked: CHECKED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const allChecked = (game) => game.checked.seen && game.checked.heard && game.checked.suspected;

// What the world shows for the current try: the card in front, or null. Never a verdict on the bowl.
export function outcome(game) {
  return game.focus;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "CHECK": {
      const question = event.question;
      if (!QUESTIONS.includes(question)) return game;
      if (game.focus === question) return game; // this card is already in front
      const checked = game.checked[question] ? game.checked : fz({ ...game.checked, [question]: true });
      return fz({ focus: question, checked });
    }
    case "RETRY":
      if (game.focus === null) return game;
      return fz({ focus: null, checked: game.checked });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.focus === "seen") return { kind: "check", question: "seen", seconds: 0.4, lowpass: 1200, gain: 0.1, soft: true };
  if (game.focus === "heard") return { kind: "check", question: "heard", seconds: 0.5, lowpass: 1000, gain: 0.1, soft: true };
  if (game.focus === "suspected") return { kind: "check", question: "suspected", seconds: 0.6, lowpass: 800, gain: 0.1, soft: true };
  return null;
}
