// 六次追問 (vaccha questions) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: follow the successive questions one at a time. ASK opens only the next
// question in the claim dialogueHeaders order; opening a later question early is a
// no-op, and re-asking a question already open is a no-op. RETRY closes the question
// most recently opened and keeps what has been tried. Core owns RESET
// (game = initialGame()); reading and source events never reach this reducer.
//
// game = { front:  null | questionKey,                  // the question most recently opened and still open
//          opened: { [questionKey]: boolean },          // which stations are open right now (a prefix)
//          tried:  { [questionKey]: boolean }           // which questions have been opened since the last reset
//        }
export const id = "vaccha";

// The six successive questions, in the claim dialogueHeaders order
// (monks, nuns, laymen-celibate, laywomen-celibate, laymen-house, laywomen-house).
export const QUESTION_KEYS = Object.freeze(["monks", "nuns", "laymen-celibate", "laywomen-celibate", "laymen-house", "laywomen-house"]);

export const GAME_EVENTS = Object.freeze(["ASK", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ monks: false, nuns: false, "laymen-celibate": false, "laywomen-celibate": false, "laymen-house": false, "laywomen-house": false });
const INITIAL = fz({ front: null, opened: blank(), tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isQuestion = (question) => QUESTION_KEYS.includes(question);

export function isOpened(game, question) {
  return isQuestion(question) ? game.opened[question] === true : false;
}

export const openedCount = (game) => QUESTION_KEYS.filter((q) => game.opened[q]).length;
export const triedCount = (game) => QUESTION_KEYS.filter((q) => game.tried[q]).length;
export const allOpened = (game) => openedCount(game) === QUESTION_KEYS.length;
export const allTried = (game) => triedCount(game) === QUESTION_KEYS.length;

// The next question in successive order: the first station not yet open, or null when all are open.
export function nextQuestion(game) {
  for (const q of QUESTION_KEYS) if (!game.opened[q]) return q;
  return null;
}

// What the world shows for the current try: the question in front, or null.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "ASK": {
      const question = event.question;
      if (!isQuestion(question)) return game;
      if (game.opened[question]) return game; // already open: same-value re-select is a no-op
      if (question !== nextQuestion(game)) return game; // successive questions: only the next one opens
      const opened = fz({ ...game.opened, [question]: true });
      const tried = game.tried[question] ? game.tried : fz({ ...game.tried, [question]: true });
      return fz({ front: question, opened, tried });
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
  return { kind: "ask", question: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
