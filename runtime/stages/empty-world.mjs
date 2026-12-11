// 世間空 (the empty world) stage: pure reducer. No DOM, no clock, no randomness.
// Six sense windows (eye, ear, nose, tongue, body, mind) start shuttered. OPEN looks into one
// window; each window can be opened in any order. CLOSE shuts the window in front and keeps what
// has been opened. Core owns RESET (game = initialGame()).
//
// game = { front: null | "eye" | "ear" | "nose" | "tongue" | "body" | "mind", // window in front right now
//          opened: { eye: boolean, ear: boolean, nose: boolean,
//                    tongue: boolean, body: boolean, mind: boolean } // windows opened since the last reset
//        }
export const id = "empty-world";

export const WINDOWS = Object.freeze(["eye", "ear", "nose", "tongue", "body", "mind"]);

export const GAME_EVENTS = Object.freeze(["OPEN", "CLOSE"]);

const fz = Object.freeze;
const NONE = fz({ eye: false, ear: false, nose: false, tongue: false, body: false, mind: false });
const INITIAL = fz({ front: null, opened: NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const allOpened = (game) => WINDOWS.every((w) => game.opened[w]);

export const openedCount = (game) => WINDOWS.reduce((n, w) => n + (game.opened[w] ? 1 : 0), 0);

// What the world shows for the current try: the window in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OPEN": {
      const into = event.into;
      if (!WINDOWS.includes(into)) return game;
      if (game.front === into) return game; // this window is already in front
      const opened = game.opened[into] ? game.opened : fz({ ...game.opened, [into]: true });
      return fz({ front: into, opened });
    }
    case "CLOSE":
      if (game.front === null) return game;
      return fz({ front: null, opened: game.opened });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
const SECONDS = fz({ eye: 0.4, ear: 0.45, nose: 0.5, tongue: 0.45, body: 0.55, mind: 0.6 });
export function toneFor(game) {
  if (!game.front || !WINDOWS.includes(game.front)) return null;
  return { kind: "open", into: game.front, seconds: SECONDS[game.front], lowpass: 1100, gain: 0.1, lift: true };
}
