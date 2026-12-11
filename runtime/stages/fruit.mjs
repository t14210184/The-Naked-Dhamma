// 國王問修行成果 stage: pure reducer. No DOM, no clock, no randomness.
// Four question steps start unasked on the table. ASK reveals the NEXT step only, in order:
// servant first, then the dependent, then onward to the ending of the taints, then the confession.
// An out-of-order, already-revealed, unknown or cross-slot ASK is a no-op returning the same object,
// so steps can never be skipped or merged. Core owns RESET (game = initialGame()).
// RETRY clears the step in front and keeps what has been revealed.
//
// game = { front: null | "servant" | "dependent" | "deeper" | "confession", // step in front right now
//          revealed: { servant: boolean, dependent: boolean, deeper: boolean, confession: boolean }
//        }
export const id = "fruit";

export const STEPS = Object.freeze(["servant", "dependent", "deeper", "confession"]);

export const GAME_EVENTS = Object.freeze(["ASK", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ servant: false, dependent: false, deeper: false, confession: false });
const INITIAL = fz({ front: null, revealed: NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// The next step that may be asked, or null when every step has been revealed.
export function nextStep(game) {
  for (const step of STEPS) if (!game.revealed[step]) return step;
  return null;
}

export const isComplete = (game) => nextStep(game) === null;

// What the world shows for the current try: the step in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "ASK": {
      const step = event.step;
      const into = event.into === undefined ? step : event.into;
      if (!STEPS.includes(step) || !STEPS.includes(into)) return game;
      if (into !== step) return game; // a card only lands on its own position: steps never merge
      if (step !== nextStep(game)) return game; // in sequence only: no skipping, no re-asking
      if (game.front === step) return game; // already in front (covered by the sequence check, kept explicit)
      const revealed = game.revealed[step] ? game.revealed : fz({ ...game.revealed, [step]: true });
      return fz({ front: step, revealed });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, revealed: game.revealed });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.front === "servant") return { kind: "ask", step: "servant", seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
  if (game.front === "dependent") return { kind: "ask", step: "dependent", seconds: 0.45, lowpass: 950, gain: 0.1, soft: true };
  if (game.front === "deeper") return { kind: "ask", step: "deeper", seconds: 0.5, lowpass: 900, gain: 0.1, soft: true };
  if (game.front === "confession") return { kind: "ask", step: "confession", seconds: 0.65, lowpass: 750, gain: 0.1, soft: true };
  return null;
}
