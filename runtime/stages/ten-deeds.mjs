// 十善業 stage: pure reducer. No clock, no randomness, no storage access.
// Ten course cards start on the table. PLACE puts one card onto its own tray; the card and the tray
// must match the registry grouping, so a card never lands on another tray by construction.
// Every card may be placed, in any order. Core owns RESET (game = initialGame()).
// RETRY clears the card in front and keeps what has been placed.
//
// game = { front: null | course key,                 // which card is in front right now (this try)
//          placed: { kill: boolean, steal: boolean, ... } // which cards are on their tray since the last reset
//        }
export const id = "ten-deeds";

export const GROUPS = Object.freeze(["body", "speech", "mind"]);

// Registry grouping (claim tenCourseRows.group), as tray ids. The matching tray heading for each
// id is the registry group word itself.
export const GROUP_LABEL = Object.freeze({ body: "身", speech: "語", mind: "意" });

export const COURSE_KEYS = Object.freeze([
  "kill", "steal", "sexual", "lie", "divide", "harsh", "idle", "covet", "illwill", "view",
]);

export const GROUP_OF = Object.freeze({
  kill: "body", steal: "body", sexual: "body",
  lie: "speech", divide: "speech", harsh: "speech", idle: "speech",
  covet: "mind", illwill: "mind", view: "mind",
});

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const placedNone = () => {
  const p = {};
  for (const k of COURSE_KEYS) p[k] = false;
  return fz(p);
};
const INITIAL = fz({ front: null, placed: placedNone() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const anyPlaced = (game) => COURSE_KEYS.some((k) => game.placed[k]);

export const allPlaced = (game) => COURSE_KEYS.every((k) => game.placed[k]);

// What the world shows for the current try: the card in front, or null. Never a merged answer.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const card = event.card;
      const into = event.into;
      if (!COURSE_KEYS.includes(card) || !GROUPS.includes(into)) return game;
      if (GROUP_OF[card] !== into) return game; // one course, its own tray: a card never lands on another tray
      if (game.front === card) return game; // this card is already in front on its own tray
      const placed = game.placed[card] ? game.placed : fz({ ...game.placed, [card]: true });
      return fz({ front: card, placed });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, placed: game.placed });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game.front) return null;
  const group = GROUP_OF[game.front];
  if (group === "body") return { kind: "place", group: "body", seconds: 0.4, lowpass: 1200, gain: 0.1, soft: true };
  if (group === "speech") return { kind: "place", group: "speech", seconds: 0.5, lowpass: 1000, gain: 0.1, soft: true };
  if (group === "mind") return { kind: "place", group: "mind", seconds: 0.55, lowpass: 800, gain: 0.1, soft: true };
  return null;
}
