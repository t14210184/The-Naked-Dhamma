// 鋸喻 (saw) stage: pure reducer. No DOM, no clock, no randomness.
// Three panels in story order: the story's opening, its turn, then the saw panel beside its
// limitations summary. STEP reveals only the next panel, and a card only ever lands on its own
// panel slot, so panels can never be skipped or merged by construction. Core owns RESET.
// RETRY brings the panel in front back to the tray and keeps what has been revealed.
//
// game = { front: null | "vede" | "turn" | "saw",        // panel in front right now (this try)
//          shown: { vede: boolean, turn: boolean, saw: boolean } // panels revealed since the last reset
//        }
export const id = "saw";

export const PANELS = Object.freeze(["vede", "turn", "saw"]);

export const GAME_EVENTS = Object.freeze(["STEP", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ vede: false, turn: false, saw: false });
const INITIAL = fz({ front: null, shown: NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// The next panel to reveal, in story order, or null once every panel is shown.
export function nextPanel(game) {
  for (const p of PANELS) if (!game.shown[p]) return p;
  return null;
}

export const allShown = (game) => game.shown.vede && game.shown.turn && game.shown.saw;

// What the world shows for the current try: the panel in front, or null. Never a merged panel.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "STEP": {
      const card = event.card;
      const into = event.into;
      if (!PANELS.includes(card) || !PANELS.includes(into)) return game;
      if (card !== into) return game; // one card, one slot: a card never lands on another panel's slot
      if (game.shown[into]) return game; // this panel is already revealed
      if (nextPanel(game) !== into) return game; // panels reveal in story order, never skipped
      const shown = fz({ ...game.shown, [into]: true });
      return fz({ front: into, shown });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, shown: game.shown });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.front === "vede") return { kind: "step", panel: "vede", seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
  if (game.front === "turn") return { kind: "step", panel: "turn", seconds: 0.5, lowpass: 900, gain: 0.1, soft: true };
  if (game.front === "saw") return { kind: "step", panel: "saw", seconds: 0.6, lowpass: 800, gain: 0.1, soft: true };
  return null;
}
