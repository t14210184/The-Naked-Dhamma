// 四重戒的對讀桌 (vinaya-parajika) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: lay one witness card on the reading table and turn to the next card one at a time.
// Laying a card puts that one book on the table and shows the shared claim rows apart from
// that book's own rows, never merged. Core owns RESET (game = initialGame());
// reading and source events never reach this reducer.
//
// game = { front: null | witnessId,           // the card most recently laid, still on the table
//          tried: { [witnessId]: boolean }     // which cards have been laid since the last reset
//        }
export const id = "vinaya-parajika";

export const WITNESSES = Object.freeze([
  "E11-PM-pali",
  "E11-PM-dharm",
  "E11-PM-mahi-a",
  "E11-PM-mahi-b",
  "E11-PM-sarva",
  "E11-PM-maha",
  "E11-PM-mula",
]);

export const GAME_EVENTS = Object.freeze(["LAY", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({
  "E11-PM-pali": false,
  "E11-PM-dharm": false,
  "E11-PM-mahi-a": false,
  "E11-PM-mahi-b": false,
  "E11-PM-sarva": false,
  "E11-PM-maha": false,
  "E11-PM-mula": false,
});
const INITIAL = fz({ front: null, tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isWitness = (witness) => WITNESSES.includes(witness);

export const triedCount = (game) => WITNESSES.filter((w) => game.tried[w]).length;
export const allTried = (game) => triedCount(game) === WITNESSES.length;

// What the world shows for the current try: the card on the table, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "LAY": {
      const witness = event.witness;
      if (!isWitness(witness)) return game;
      if (game.front === witness) return game; // this card is already on the table
      const tried = game.tried[witness] ? game.tried : fz({ ...game.tried, [witness]: true });
      return fz({ front: witness, tried });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  return { kind: "lay", witness: game.front, seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
}
