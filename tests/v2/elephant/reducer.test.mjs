import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/elephant.mjs";
import { PART_IDS, PARTS } from "../../../runtime/stages/elephant.data.mjs";

const run = (...events) => events.reduce((g, e) => stage.reduceGame(g, e), stage.initialGame());

test("stage module shape", () => {
  assert.equal(stage.id, "elephant");
  assert.deepEqual([...stage.GAME_EVENTS].sort(), ["ARGUE", "CALM", "LIFT", "LOOK", "LOWER", "SET_WITNESS"]);
  const g = stage.initialGame();
  assert.ok(Object.isFrozen(g) && Object.isFrozen(g.seen));
  assert.equal(g.screen, "down"); assert.equal(g.at, null); assert.equal(g.argued, false); assert.equal(g.witness, "pali");
});

test("initialGame is deterministic and has no extra scoring fields", () => {
  assert.deepEqual(stage.initialGame(), stage.initialGame());
  assert.deepEqual(Object.keys(stage.initialGame()).sort(), ["argued", "at", "screen", "seen", "witness"]);
});

test("LOOK moves the window and records the part once, in touch order", () => {
  let g = run({ type: "LOOK", part: "ear" });
  assert.equal(g.at, "ear"); assert.deepEqual(g.seen, ["ear"]);
  g = stage.reduceGame(g, { type: "LOOK", part: "head" });
  g = stage.reduceGame(g, { type: "LOOK", part: "ear" });
  assert.equal(g.at, "ear"); assert.deepEqual(g.seen, ["ear", "head"]);
});

test("preview LOOK sweeps without counting seen; settled LOOK counts the rested part", () => {
  let g = run({ type: "LOOK", part: "ear", preview: true });
  assert.equal(g.at, "ear"); assert.deepEqual(g.seen, []);
  g = stage.reduceGame(g, { type: "LOOK", part: "head", preview: true });
  assert.equal(g.at, "head"); assert.deepEqual(g.seen, [], "swept past head does not count yet");
  g = stage.reduceGame(g, { type: "LOOK", part: "head" });
  assert.deepEqual(g.seen, ["head"], "settled LOOK on the rested part counts it");
  assert.equal(stage.reduceGame(g, { type: "LOOK", part: "head", preview: true }), g, "preview on the same seen part is a no-op");
  let q = run({ type: "LOOK", part: "ear" }, { type: "LOOK", part: "head" }, { type: "ARGUE" });
  q = stage.reduceGame(q, { type: "LOOK", part: "ear", preview: true });
  assert.equal(q.argued, false, "preview still leaves the quarrel");
  assert.deepEqual(q.seen, ["ear", "head"]);
});

test("no-ops return the SAME object", () => {
  const g0 = stage.initialGame();
  assert.equal(stage.reduceGame(g0, { type: "LOOK", part: "wing" }), g0);
  assert.equal(stage.reduceGame(g0, { type: "LOOK" }), g0);
  assert.equal(stage.reduceGame(g0, { type: "NOPE" }), g0);
  assert.equal(stage.reduceGame(g0, null), g0);
  assert.equal(stage.reduceGame(g0, {}), g0);
  assert.equal(stage.reduceGame(g0, { type: "LOWER" }), g0);
  assert.equal(stage.reduceGame(g0, { type: "CALM" }), g0);
  assert.equal(stage.reduceGame(g0, { type: "ARGUE" }), g0, "cannot argue with nobody");
  assert.equal(stage.reduceGame(g0, { type: "SET_WITNESS", witness: "pali" }), g0);
  assert.equal(stage.reduceGame(g0, { type: "SET_WITNESS", witness: "x" }), g0);
  const g1 = stage.reduceGame(g0, { type: "LOOK", part: "tail" });
  assert.equal(stage.reduceGame(g1, { type: "LOOK", part: "tail" }), g1, "same-value reselect");
  const g2 = stage.reduceGame(g1, { type: "LIFT" });
  assert.equal(stage.reduceGame(g2, { type: "LIFT" }), g2);
  assert.equal(stage.reduceGame(g2, { type: "LOOK", part: "tail" }), g2);
});

test("ARGUE needs two touched parts; only a LOOK or CALM ends it", () => {
  let g = run({ type: "LOOK", part: "ear" });
  assert.equal(stage.reduceGame(g, { type: "ARGUE" }), g, "one part is not enough");
  g = stage.reduceGame(g, { type: "LOOK", part: "head" });
  g = stage.reduceGame(g, { type: "ARGUE" });
  assert.equal(g.argued, true);
  assert.equal(stage.reduceGame(g, { type: "ARGUE" }), g);
  const calm = stage.reduceGame(g, { type: "CALM" });
  assert.equal(calm.argued, false);
  const look = stage.reduceGame(g, { type: "LOOK", part: "head" });
  assert.equal(look.argued, false, "looking again leaves the quarrel even on the same part");
  assert.deepEqual(look.seen, ["ear", "head"]);
});

test("SET_WITNESS switches the quarrel list and never touches seen", () => {
  let g = run({ type: "LOOK", part: "ear" }, { type: "SET_WITNESS", witness: "han" });
  assert.equal(g.witness, "han"); assert.deepEqual(g.seen, ["ear"]);
});

test("LIFT shows the whole elephant; LOOK after lifting only highlights, it does not add to seen", () => {
  let g = run({ type: "LOOK", part: "ear" }, { type: "LIFT" });
  assert.equal(g.screen, "up");
  g = stage.reduceGame(g, { type: "LOOK", part: "trunk" });
  assert.equal(g.at, "trunk"); assert.deepEqual(g.seen, ["ear"]);
  g = stage.reduceGame(g, { type: "LOWER" });
  assert.equal(g.screen, "down"); assert.deepEqual(g.seen, ["ear"]);
});

test("every part can be touched; all eight ids are distinct", () => {
  assert.equal(new Set(PART_IDS).size, 8);
  let g = stage.initialGame();
  for (const p of PART_IDS) g = stage.reduceGame(g, { type: "LOOK", part: p });
  assert.deepEqual(g.seen, PART_IDS);
});

test("no event ever mutates the previous state", () => {
  const g0 = stage.initialGame();
  const snap = JSON.stringify(g0);
  for (const e of [{ type: "LOOK", part: "ear" }, { type: "LIFT" }, { type: "ARGUE" }, { type: "SET_WITNESS", witness: "han" }]) stage.reduceGame(g0, e);
  assert.equal(JSON.stringify(g0), snap);
});

test("replay of a history reaches the same state (pure)", () => {
  const history = [{ type: "LOOK", part: "ear" }, { type: "LOOK", part: "head" }, { type: "ARGUE" }, { type: "LIFT" }];
  const a = history.reduce(stage.reduceGame, stage.initialGame());
  const b = history.reduce(stage.reduceGame, stage.initialGame());
  assert.deepEqual(a, b);
});

test("reducer source has no DOM, clock or random", async () => {
  const { readFileSync } = await import("node:fs");
  for (const f of ["elephant.mjs", "elephant.data.mjs"]) {
    const src = readFileSync(new URL("../../../runtime/stages/" + f, import.meta.url), "utf8");
    assert.doesNotMatch(src, /document\.|window\.|Date\.now|new Date|Math\.random|setTimeout|setInterval|requestAnimationFrame|localStorage|fetch\(/);
  }
});

test("R-33: silent elephant stage exports no toneFor and the view requests no audio", async () => {
  // No production code (view, boot/lifecycle, shell) imports a toneFor from this stage:
  // the view plays no audio, so the dead sound-spec export was removed rather than kept.
  assert.equal(stage.toneFor, undefined, "elephant.mjs must not export toneFor");
  const { readFileSync } = await import("node:fs");
  const stageSrc = readFileSync(new URL("../../../runtime/stages/elephant.mjs", import.meta.url), "utf8");
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(!stageSrc.includes("export function toneFor") && !stageSrc.includes("export const toneFor"), "elephant.mjs source has no toneFor export");
  assert.ok(!viewSrc.includes("toneFor"), "elephant.view.mjs does not import toneFor");
  assert.ok(!viewSrc.includes("audio.play"), "elephant.view.mjs never calls audio.play");
  assert.doesNotMatch(viewSrc, /usesAudio\s*=\s*true/, "elephant view does not declare usesAudio");
});

test("part data: eight parts, both witnesses answer every part", () => {
  assert.equal(PARTS.length, 8);
  for (const p of PARTS) { assert.ok(p.pali.length >= 1 && p.han.length >= 1, p.id); assert.ok(Number.isFinite(p.cx) && Number.isFinite(p.cy)); }
});
