// 安居後的邀請 (vinaya-pavarana) stage: pure reducer. No DOM, no clock, no randomness.
// Six panels, one per tradition in the claim registry. OPEN_PANEL opens one panel at a time;
// opening a panel that is already open changes nothing. RETRY closes the panel in front and
// keeps what has been tried. Core owns RESET (game = initialGame()); reading and source
// events never reach this reducer.
//
// game = { front:  null | panelId,                    // the panel most recently opened and still open in front
//          opened: { [panelId]: boolean },            // which panels are open right now
//          tried:  { [panelId]: boolean }             // which panels have been opened since the last reset
//        }
export const id = "vinaya-pavarana";

export const PANEL_IDS = Object.freeze(["E50-PALI", "E50-DHARM", "E50-MAHI", "E50-SARVA", "E50-MAHA", "E50-MULA"]);

export const GAME_EVENTS = Object.freeze(["OPEN_PANEL", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ "E50-PALI": false, "E50-DHARM": false, "E50-MAHI": false, "E50-SARVA": false, "E50-MAHA": false, "E50-MULA": false });
const INITIAL = fz({ front: null, opened: blank(), tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isPanel = (panel) => PANEL_IDS.includes(panel);

export function isOpen(game, panel) {
  return isPanel(panel) ? game.opened[panel] === true : false;
}

export const openedCount = (game) => PANEL_IDS.filter((p) => game.opened[p]).length;
export const triedCount = (game) => PANEL_IDS.filter((p) => game.tried[p]).length;
export const allOpened = (game) => openedCount(game) === PANEL_IDS.length;
export const allTried = (game) => triedCount(game) === PANEL_IDS.length;

// What the world shows for the current try: the panel in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "OPEN_PANEL": {
      const panel = event.panel;
      if (!isPanel(panel)) return game;
      if (game.opened[panel]) return game; // this panel is already open
      const opened = fz({ ...game.opened, [panel]: true });
      const tried = game.tried[panel] ? game.tried : fz({ ...game.tried, [panel]: true });
      return fz({ front: panel, opened, tried });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, opened: fz({ ...game.opened, [game.front]: false }), tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  return { kind: "open-panel", panel: game.front, seconds: 0.45, lowpass: 1100, gain: 0.1, soft: true };
}
