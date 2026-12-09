// R11 scene "rahula" reducer (pure: no DOM, no clock, no random).
// Part 1 (vessel, verb 傾): the water-vessel order is bound to a witness and never merged.
// Part 2 (mirror, verb 照): look before / during / after an action for body, speech, mind.
// Time-axis rule: a recorded choice is never edited; looking back only moves a view pointer.
export const id = "rahula";

export const WITNESSES = Object.freeze(["MN61", "MA14", "T1442"]);
export const PARTS = Object.freeze(["vessel", "mirror", "closing"]);
export const FACULTIES = Object.freeze(["body", "speech", "mind"]);
export const TIMES = Object.freeze(["before", "during", "after"]);
export const AFTER_STEPS = Object.freeze(["examine", "prevent", "cultivate"]);

// Step words: MN61／MA14 from EXTRA_PARALLELS rahula-reflection original（原文）；
// T1442 from 登錄摘要 E08B-T1442.support（非經文逐字，本庫無逐字原文）. Kinds drive only the drawing.
export const TRACKS = Object.freeze({
  MN61: Object.freeze({ evidence: "E08-MN61", source: "EXTRA_PARALLELS rahula-reflection w1.original", words: Object.freeze(["ṭhapetvā", "chaḍḍetvā", "nikkujjitvā", "ukkujjitvā"]), kinds: Object.freeze(["leave", "empty", "invert", "upright"]) }),
  MA14: Object.freeze({ evidence: "E08-MA14", source: "EXTRA_PARALLELS rahula-reflection w2.original", words: Object.freeze(["瀉留少水", "盡瀉棄", "覆著地", "發令仰"]), kinds: Object.freeze(["leave", "empty", "invert", "upright"]) }),
  T1442: Object.freeze({ evidence: "E08B-T1442", source: "support", words: Object.freeze(["留少水", "瀉盡", "傾側", "覆地"]), kinds: Object.freeze(["leave", "empty", "side", "ground"]) })
});

export const GAME_EVENTS = Object.freeze([
  "SELECT_WITNESS", "TILT", "RESET_VESSEL", "GOTO_PART",
  "PICK_FACULTY", "MIRROR_TOGGLE", "MIRROR_VIEW", "CHOOSE", "AFTER_STEP", "RESET_MIRROR"
]);

const NO_CHOICES = Object.freeze({ before: null, during: null });
const NO_AFTER = Object.freeze({ examined: false, prevented: false, cultivated: false });
const NO_LOOK = Object.freeze({ before: false, during: false, after: false });
const EMPTY = Object.freeze([]);

export function initialGame() {
  return Object.freeze({
    part: "vessel",
    witness: "MN61",
    step: 0,
    seen: EMPTY,
    faculty: "speech",
    mTime: "before",
    viewTime: null,
    mirrorUp: false,
    choices: NO_CHOICES,
    after: NO_AFTER,
    looked: NO_LOOK,
    ran: EMPTY
  });
}

// Times that have actually been entered in the current mirror run.
export function reachedTimes(g) {
  const out = ["before"];
  if (g.choices.before === "go") out.push("during");
  if (g.mTime === "after") out.push("after");
  return out;
}

export function isPristineMirror(g) {
  return g.mTime === "before" && g.choices.before === null && g.viewTime === null && !g.mirrorUp &&
    !g.after.examined && !g.looked.before && !g.looked.during && !g.looked.after;
}

export function runDone(g) { return g.mTime === "after" && g.after.cultivated; }

// Which after-step is next, or null when the run is complete / not in the after moment.
export function nextAfterStep(g) {
  if (g.mTime !== "after" || g.after.cultivated) return null;
  if (!g.after.examined) return "examine";
  if (g.choices.before === "go" && !g.after.prevented) return "prevent";
  return "cultivate";
}

function freshMirror(g) {
  return { ...g, mTime: "before", viewTime: null, mirrorUp: false, choices: NO_CHOICES, after: NO_AFTER, looked: NO_LOOK };
}

export function reduceGame(g, e) {
  if (!e || typeof e !== "object") return g;
  switch (e.type) {
    case "SELECT_WITNESS": {
      if (!WITNESSES.includes(e.witness) || e.witness === g.witness) return g;
      return Object.freeze({ ...g, witness: e.witness, step: 0 });
    }
    case "TILT": {
      if (g.part !== "vessel" || g.step >= 4) return g;
      const step = g.step + 1;
      const seen = step === 4 && !g.seen.includes(g.witness) ? Object.freeze([...g.seen, g.witness]) : g.seen;
      return Object.freeze({ ...g, step, seen });
    }
    case "RESET_VESSEL": {
      if (g.step === 0) return g;
      return Object.freeze({ ...g, step: 0 });
    }
    case "GOTO_PART": {
      if (!PARTS.includes(e.part) || e.part === g.part) return g;
      return Object.freeze({ ...g, part: e.part });
    }
    case "PICK_FACULTY": {
      if (!FACULTIES.includes(e.faculty) || e.faculty === g.faculty) return g;
      return Object.freeze({ ...freshMirror(g), faculty: e.faculty });
    }
    case "MIRROR_TOGGLE": {
      if (g.part !== "mirror") return g;
      if (g.mirrorUp) return Object.freeze({ ...g, mirrorUp: false, viewTime: null });
      const t = g.viewTime || g.mTime;
      return Object.freeze({ ...g, mirrorUp: true, looked: Object.freeze({ ...g.looked, [t]: true }) });
    }
    case "MIRROR_VIEW": {
      if (g.part !== "mirror" || !reachedTimes(g).includes(e.time)) return g;
      const cur = g.viewTime || g.mTime;
      if (g.mirrorUp && cur === e.time) return g;
      return Object.freeze({
        ...g, mirrorUp: true, viewTime: e.time === g.mTime ? null : e.time,
        looked: Object.freeze({ ...g.looked, [e.time]: true })
      });
    }
    case "CHOOSE": {
      if (g.part !== "mirror" || e.time !== g.mTime) return g;
      if (e.time === "before" && g.choices.before === null && (e.choice === "go" || e.choice === "avoid")) {
        return Object.freeze({
          ...g, mTime: e.choice === "go" ? "during" : "after", viewTime: null, mirrorUp: false,
          choices: Object.freeze({ before: e.choice, during: null })
        });
      }
      if (e.time === "during" && g.choices.before === "go" && g.choices.during === null && (e.choice === "continue" || e.choice === "stop")) {
        return Object.freeze({
          ...g, mTime: "after", viewTime: null, mirrorUp: false,
          choices: Object.freeze({ before: "go", during: e.choice })
        });
      }
      return g;
    }
    case "AFTER_STEP": {
      if (g.part !== "mirror" || nextAfterStep(g) !== e.step) return g;
      const after = Object.freeze({
        examined: g.after.examined || e.step === "examine",
        prevented: g.after.prevented || e.step === "prevent",
        cultivated: g.after.cultivated || e.step === "cultivate"
      });
      const ran = e.step === "cultivate" && !g.ran.includes(g.faculty) ? Object.freeze([...g.ran, g.faculty]) : g.ran;
      return Object.freeze({ ...g, after, ran, viewTime: null, mirrorUp: false });
    }
    case "RESET_MIRROR": {
      if (isPristineMirror(g)) return g;
      return Object.freeze(freshMirror(g));
    }
    default:
      return g;
  }
}

// Optional pure audio parameters; the view still shows a caption for every sound.
export function toneFor(g) {
  if (g.part === "vessel") return { kind: "water", level: g.step / 4, pour: g.step === 2 };
  if (g.part === "mirror") return { kind: "glass", level: reachedTimes(g).length / 3, pour: false };
  return { kind: "none", level: 0, pour: false };
}
