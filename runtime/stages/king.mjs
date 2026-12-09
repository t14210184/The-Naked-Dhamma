// 國王的兩問 stage: pure reducer. No DOM, no clock, no randomness.
// Two question cards ("wish" / "fruit") start in the middle. SEPARATE puts one card onto its
// own track; the card and the track must match, so the two questions can never be merged onto
// one track by construction. Both tracks may be separated, in either order. Core owns RESET.
// RETRY brings the card in front back to the middle and keeps what has been separated.
//
// game = { front: null | "wish" | "fruit",             // which track is in front right now (this try)
//          separated: { wish: boolean, fruit: boolean } // which tracks have had their card since the last reset
//        }
export const id = "king";

export const TRACKS = Object.freeze(["wish", "fruit"]);

export const GAME_EVENTS = Object.freeze(["SEPARATE", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ wish: false, fruit: false });
const INITIAL = fz({ front: null, separated: NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const bothSeparated = (game) => game.separated.wish && game.separated.fruit;

// What the world shows for the current try: the track in front, or null. Never a merged answer.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SEPARATE": {
      const card = event.card;
      const into = event.into;
      if (!TRACKS.includes(card) || !TRACKS.includes(into)) return game;
      if (card !== into) return game; // one question, one track: a card never lands on the other track
      if (game.front === into) return game; // this card is already in front on its own track
      const separated = game.separated[into] ? game.separated : fz({ ...game.separated, [into]: true });
      return fz({ front: into, separated });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, separated: game.separated });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.front === "wish") return { kind: "separate", track: "wish", seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
  if (game.front === "fruit") return { kind: "separate", track: "fruit", seconds: 0.55, lowpass: 800, gain: 0.1, soft: true };
  return null;
}
