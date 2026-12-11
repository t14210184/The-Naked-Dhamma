// 毒箭譬喻 (poisoned-arrow parable) stage: pure reducer. No DOM, no clock, no randomness.
// One person struck by an arrow: the player decides what is handled first — summoning care
// ("care") or asking the details first ("ask"). The player may try both orders, in either
// sequence. The interaction demonstrates order only; it computes no outcome. Core owns RESET.
// (Registry limitation, shown verbatim in the scene: 互動只演示先後次序，不演算傷亡。)
//
// game = { first: null | "care" | "ask",        // what is handled first right now (this try)
//          tried: { care: boolean, ask: boolean } // which orders have been tried since the last reset
//        }
export const id = "arrow";

export const CHOICES = Object.freeze(["care", "ask"]);

export const GAME_EVENTS = Object.freeze(["CHOOSE_FIRST", "RETRY"]);

const fz = Object.freeze;
const TRIED_NONE = fz({ care: false, ask: false });
const INITIAL = fz({ first: null, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// The order shown for the current try: "care-first" = care before questions; "ask-first" = questions before care.
export function outcome(game) {
  if (game.first === "care") return "care-first";
  if (game.first === "ask") return "ask-first";
  return null;
}

export const bothTried = (game) => game.tried.care && game.tried.ask;

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "CHOOSE_FIRST": {
      const choice = event.choice;
      if (!CHOICES.includes(choice)) return game;
      if (game.first === choice) return game; // this order is already first
      // Choosing the other order directly starts a new try (same as retry + choose).
      const tried = game.tried[choice] ? game.tried : fz({ ...game.tried, [choice]: true });
      return fz({ first: choice, tried });
    }
    case "RETRY":
      if (game.first === null) return game;
      return fz({ first: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.first === "care") return { kind: "care", choice: "care", seconds: 0.5, lowpass: 1000, gain: 0.1, plink: false };
  if (game.first === "ask") return { kind: "ask", choice: "ask", seconds: 0.6, lowpass: 1200, gain: 0.1, plink: true };
  return null;
}
