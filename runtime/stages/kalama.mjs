// 伽藍面板 (kalama panel) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: 試 — place a card on a tray and read that tray's explanation. A card may be moved
// to the other tray, or taken back to the panel, any number of times. Core owns RESET
// (game = initialGame()); reading and source events never reach this reducer.
//
// game = { selected: null | cardId,                 // the card picked up in the panel
//          placed:   { [cardId]: null | trayId },   // where each card sits right now
//          tried:    { [cardId]: boolean },         // which cards have been placed since the last reset
//          last:     null | { card, tray }          // most recent placement; tray is null after a return
//        }
export const id = "kalama";

export const CARD_IDS = Object.freeze(["kill", "steal", "lie", "kind"]);
export const TRAYS = Object.freeze(["harm", "ease"]);

// The direction the registry story places each card word (see content/scenes/kalama.scene.mjs:
// each card is bound to the literal story snippet that contains its word). Placing a card on the
// other tray is allowed and shown as a mismatch; nothing is locked and nothing is tallied.
export const EXPECTED_TRAY = Object.freeze({ kill: "harm", steal: "harm", lie: "harm", kind: "ease" });

export const GAME_EVENTS = Object.freeze(["SELECT", "PLACE", "RETURN"]);

const fz = Object.freeze;
const blankPlaced = () => fz({ kill: null, steal: null, lie: null, kind: null });
const blankTried = () => fz({ kill: false, steal: false, lie: false, kind: false });
const INITIAL = fz({ selected: null, placed: blankPlaced(), tried: blankTried(), last: null });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isCard = (card) => CARD_IDS.includes(card);
export const isTray = (tray) => TRAYS.includes(tray);

export function trayOf(game, card) {
  return isCard(card) ? game.placed[card] : null;
}

export const placedCount = (game) => CARD_IDS.filter((c) => game.placed[c] !== null).length;
export const triedCount = (game) => CARD_IDS.filter((c) => game.tried[c]).length;
export const allPlaced = (game) => placedCount(game) === CARD_IDS.length;
export const allTried = (game) => triedCount(game) === CARD_IDS.length;

// Where a card sits, and whether that side matches the direction the registry story places it.
// Returns null for an unplaced or unknown card.
export function outcomeFor(game, card) {
  const tray = trayOf(game, card);
  if (tray === null) return null;
  return fz({ tray, matches: EXPECTED_TRAY[card] === tray });
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SELECT": {
      if (!isCard(event.card) || event.card === game.selected) return game; // same-value re-select: no-op
      return fz({ ...game, selected: event.card });
    }
    case "PLACE": {
      const card = event.card === undefined ? game.selected : event.card;
      const tray = event.tray;
      if (!isCard(card) || !isTray(tray)) return game;
      if (game.placed[card] === tray) return game; // already on this tray
      const placed = fz({ ...game.placed, [card]: tray });
      const tried = game.tried[card] ? game.tried : fz({ ...game.tried, [card]: true });
      return fz({ selected: card, placed, tried, last: fz({ card, tray }) });
    }
    case "RETURN": {
      if (!isCard(event.card) || game.placed[event.card] === null) return game;
      const placed = fz({ ...game.placed, [event.card]: null });
      return fz({ ...game, placed, last: fz({ card: event.card, tray: null }) });
    }
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.last || !game.last.tray) return null;
  if (game.last.tray === "harm") return { kind: "place", tray: "harm", seconds: 0.5, lowpass: 800, gain: 0.1, plink: false };
  return { kind: "place", tray: "ease", seconds: 0.35, lowpass: 1600, gain: 0.08, plink: true };
}
