import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as drum from "../../../runtime/stages/drum.mjs";
import { afterFirstFrame } from "../../../runtime/stages/drum.view.mjs";
import { toneFor, reduceGame, initialGame, MAX_PATCHES, originalRatio, fellAway } from "../../../runtime/stages/drum.mjs";
import * as text from "../../../runtime/stages/drum.text.mjs";
import { drumSvg, SLOTS, W, H, CENTER, look } from "../../../runtime/stages/drum.art.mjs";
import scene from "../../../content/scenes/drum.scene.mjs";
import { FORBIDDEN_TERMS, PRODUCT_FORBIDDEN } from "../../../scripts/build-v2.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const run = (events, g = initialGame()) => events.reduce((acc, e) => reduceGame(acc, e), g);
const S = { type: "STRIKE" }, P = { type: "PATCH" };
const to = (variant) => ({ type: "SWITCH_VARIANT", variant });

test("two strikes crack an intact drum; a third does not crack it again", () => {
  let g = run([S]);
  assert.equal(g.phase, "intact");
  g = run([S], g);
  assert.equal(g.phase, "cracked");
  assert.equal(run([S, S, S]).phase, "cracked");
  assert.equal(run([S, S, S]).strikes, 3);
});

test("PATCH needs a chosen line and a cracked drum: otherwise the same object comes back", () => {
  const intact = initialGame();
  assert.equal(reduceGame(intact, P), intact);
  const cracked = run([S, S]);
  assert.equal(reduceGame(cracked, P), cracked, "no line chosen");
  const chosen = run([to("peg")], cracked);
  assert.notEqual(reduceGame(chosen, P), chosen);
});

test("peg line: five patches end it; original ratio falls 1 → 0; nothing falls away", () => {
  let g = run([S, S, to("peg")]);
  const ratios = [];
  for (let i = 0; i < MAX_PATCHES; i++) { g = reduceGame(g, P); ratios.push(originalRatio(g)); }
  assert.deepEqual(ratios, [0.8, 0.6, 0.4, 0.2, 0]);
  assert.equal(g.phase, "ended");
  assert.equal(g.patches, MAX_PATCHES);
  assert.equal(fellAway(g), false);
  assert.equal(reduceGame(g, P), g, "no patch after the end");
});

test("hide line: five patches end it with the hide fallen away", () => {
  let g = run([S, S, to("hide"), P, P, P, P]);
  assert.equal(g.phase, "patching");
  assert.equal(fellAway(g), false);
  g = reduceGame(g, P);
  assert.equal(g.phase, "ended");
  assert.equal(fellAway(g), true);
});

test("switching lines starts the other line afresh, keeps strikes, is a no-op for the same line", () => {
  let g = run([S, S, S, to("peg"), P, P]);
  const sw = reduceGame(g, to("hide"));
  assert.equal(sw.variant, "hide");
  assert.equal(sw.patches, 0);
  assert.equal(sw.strikes, 3);
  assert.equal(sw.phase, "cracked");
  assert.equal(reduceGame(sw, to("hide")), sw);
  assert.equal(reduceGame(sw, to("nonsense")), sw);
  const ended = run([to("peg"), P, P, P, P, P], run([S, S]));
  assert.equal(ended.phase, "ended");
  assert.equal(reduceGame(ended, to("hide")).phase, "cracked", "after the end, the other line can be tried");
});

test("an intact drum can pick a line without cracking", () => {
  const g = reduceGame(initialGame(), to("peg"));
  assert.equal(g.phase, "intact");
  assert.equal(g.variant, "peg");
});

test("reducer is pure and frozen", () => {
  const g = initialGame();
  const g2 = reduceGame(g, S);
  assert.equal(g.strikes, 0);
  assert.ok(Object.isFrozen(g2));
  assert.deepEqual(run([S, S, to("peg"), P]), run([S, S, to("peg"), P]));
});

// ---- R-5 ----
test("R-5: toneFor on the peg line is identical for every patch count (and before a line is chosen)", () => {
  const base = toneFor({ variant: "peg", patches: 0 });
  for (let n = 0; n <= MAX_PATCHES + 2; n++) {
    assert.deepEqual(toneFor({ variant: "peg", patches: n }), base, `peg patches=${n}`);
    assert.deepEqual(toneFor({ variant: "peg", patches: n, strikes: n * 3, phase: "ended" }), base);
  }
  assert.deepEqual(toneFor({ variant: null, patches: 0 }), base);
  assert.deepEqual(toneFor(initialGame()), base);
});

test("R-5: toneFor on the hide line changes monotonically (duller, softer, shorter) and ends nearly silent", () => {
  const tones = [];
  for (let n = 0; n <= MAX_PATCHES; n++) tones.push(toneFor({ variant: "hide", patches: n }));
  for (const k of ["lowpass", "vol", "decay", "noise", "freq", "endFreq"]) {
    for (let i = 1; i < tones.length; i++) assert.ok(tones[i][k] <= tones[i - 1][k], `${k} must not rise: ${tones.map((t) => t[k])}`);
  }
  assert.ok(tones.at(-1).lowpass < tones[0].lowpass && tones.at(-1).decay < tones[0].decay && tones.at(-1).vol < 0.1);
  for (let i = 1; i < tones.length; i++) assert.ok(tones[i].lowpass < tones[i - 1].lowpass, "strictly duller every patch");
  assert.equal(tones.at(-1).wood, true);
});

const PEG_BANNED = /悶|聲音變|鼓聲不見/;
function pegStates() {
  const out = [];
  let g = run([S, S, to("peg")]);
  out.push(initialGame(), run([S]), run([S, S]), g);
  for (let i = 0; i < MAX_PATCHES; i++) { g = reduceGame(g, P); out.push(g); out.push(reduceGame(g, S)); }
  return out;
}

test("R-5: no peg-line text mentions the sound changing (invite, status, captions, closing)", () => {
  const states = pegStates();
  for (const g of states) {
    const key = text.inviteKey(g);
    const texts = [key ? scene.invite[key] : "", text.statusFor(g), text.origLabel(g), text.strikeCaption(g, g, true), text.strikeCaption(g, g, false), text.strikeCaption(initialGame(), g, false)];
    if (g.patches) texts.push(text.patchCaption(g));
    for (const t of texts) assert.doesNotMatch(t, PEG_BANNED, `peg text: ${t}`);
  }
  assert.doesNotMatch(text.switchCaption(null, { variant: "peg" }), PEG_BANNED);
  assert.doesNotMatch(text.switchCaption("hide", { variant: "peg" }), PEG_BANNED);
  assert.doesNotMatch(scene.closing.sawByLine.peg.replace("木楔線的聲音沒有變", ""), PEG_BANNED);
  assert.ok(scene.closing.sawByLine.peg.includes("木楔線的聲音沒有變——巴利本沒有說聲音，只說原來的木板全不見了。"));
  assert.ok(scene.closing.sawByLine.peg.endsWith("木楔線的聲音沒有變——巴利本沒有說聲音，只說原來的木板全不見了。"));
  for (const t of Object.values(scene.invite)) assert.doesNotMatch(t, PEG_BANNED);
});

test("hide line keeps the sound decline in its captions", () => {
  const g0 = run([S, S, to("hide")]);
  const g3 = run([P, P, P], g0);
  assert.match(text.strikeCaption(g3, g3, false), /悶/);
  assert.match(text.patchCaption(run([P, P, P, P, P], g0)), /鼓聲也不見/);
  assert.match(scene.closing.sawByLine.hide, /鼓聲/);
});

// ---- R-2 ----
test("R-2: the invite is state-driven and never says 'cracked' before the drum cracks", () => {
  assert.equal(text.inviteKey(initialGame()), "intact");
  assert.equal(text.inviteKey(run([S])), "intact");
  assert.equal(text.inviteKey(run([S, S])), "cracked");
  assert.equal(text.inviteKey(run([S, S, to("peg"), P])), "patched");
  assert.equal(text.inviteKey(run([S, S, to("peg"), P, P, P, P, P])), null, "closing replaces the invite");
  assert.doesNotMatch(scene.invite.intact, /裂|破|壞/);
  assert.match(scene.invite.cracked, /裂/);
  assert.equal(scene.invite.intact, "敲敲這面古鼓。");
  assert.equal(new Set(Object.values(scene.invite)).size, 3);
});

// ---- R-1 geometry (the browser test measures the real thing) ----
test("R-1: crack slots clear the strike zone by >= 8 CSS px at 320/390/1440, normal and comfort", () => {
  const rem = (comfort) => (comfort ? 28 : 18);
  for (const [vw, comfort] of [[320, false], [390, false], [1440, false], [320, true], [390, true], [1440, true]]) {
    const stageW = Math.min(30 * rem(comfort), vw - 32);
    const sc = stageW / W, stageH = H * sc;
    const side = comfort ? 56 : 48;
    const bw = Math.max(side, 0.15 * stageW), bh = Math.max(side, 0.185 * stageH);
    const r = 0.25 * Math.min(stageW, stageH);
    const cx = (CENTER[0] / W) * stageW, cy = (CENTER[1] / H) * stageH;
    for (const [i, [sx, sy]] of SLOTS.entries()) {
      const x = (sx / W) * stageW, y = (sy / H) * stageH;
      const dx = Math.max(Math.abs(cx - x) - bw / 2, 0), dy = Math.max(Math.abs(cy - y) - bh / 2, 0);
      const gap = Math.hypot(dx, dy) - r;
      assert.ok(gap >= 8, `slot ${i} at ${vw}${comfort ? " comfort" : ""}: gap ${gap.toFixed(1)}px`);
      // head ellipse (cx160 cy64 rx108 ry27)
      let min = Infinity;
      for (let a = 0; a < 360; a += 3) {
        const px = ((160 + 108 * Math.cos((a * Math.PI) / 180)) / W) * stageW, py = ((64 + 27 * Math.sin((a * Math.PI) / 180)) / H) * stageH;
        min = Math.min(min, Math.hypot(Math.max(Math.abs(px - x) - bw / 2, 0), Math.max(Math.abs(py - y) - bh / 2, 0)));
      }
      assert.ok(min >= 8, `slot ${i} too close to the drum head at ${vw}: ${min.toFixed(1)}px`);
    }
  }
});

test("art: the static storyboard frames are exactly what the art module draws", () => {
  const dir = join(ROOT, "assets/v2/drum");
  const games = [
    { variant: null, strikes: 0, patches: 0, hits: 0, phase: "intact" },
    { variant: null, strikes: 2, patches: 0, hits: 0, phase: "cracked" },
    { variant: "peg", strikes: 2, patches: 3, hits: 0, phase: "patching" },
    { variant: "hide", strikes: 2, patches: 5, hits: 0, phase: "ended" },
  ];
  games.forEach((g, i) => assert.equal(readFileSync(join(dir, `frame-${i + 1}.svg`), "utf8"), drumSvg(g, { p: `sf${i + 1}`, cls: "drum-art static-art" }) + "\n", `frame-${i + 1}.svg is stale: regenerate it from drum.art.mjs`));
  assert.equal(look(games[3]).fell, true);
});

// ---- source hygiene ----
const drumFiles = () => {
  const dir = join(ROOT, "runtime/stages");
  return readdirSync(dir).filter((f) => f.startsWith("drum")).map((f) => join(dir, f)).concat([join(ROOT, "content/scenes/drum.scene.mjs"), join(ROOT, "assets/v2/drum/drum.css"), join(ROOT, "runtime/ui/v2.css")]);
};

test("drum sources contain no forbidden scripture names and no score/badge/timer vocabulary", () => {
  for (const f of drumFiles()) {
    const t = readFileSync(f, "utf8");
    for (const term of [...FORBIDDEN_TERMS, ...PRODUCT_FORBIDDEN]) assert.ok(!t.includes(term), `${f} contains 「${term}」`);
  }
});

test("pure stage files have no DOM, clock, randomness or storage", () => {
  for (const f of ["drum.mjs", "drum.text.mjs"]) {
    const t = readFileSync(join(ROOT, "runtime/stages", f), "utf8").replace(/\/\/.*$/gm, "");
    for (const bad of ["document", "window", "Math.random", "Date.now", "new Date", "performance", "localStorage", "setTimeout", "fetch("]) assert.ok(!t.includes(bad), `${f} uses ${bad}`);
  }
});

test("no network calls, no analytics, and game state is never written to storage", () => {
  const roots = ["runtime", "assets/v2", "content", "s"];
  // repo-relative paths always use "/" so the storage allowlist below compares the same on Windows
  const walk = (d) => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  let storageUse = [];
  for (const f of roots.flatMap(walk)) {
    if (!/\.(mjs|js|html|css|svg)$/.test(f)) continue;
    const t = readFileSync(join(ROOT, f), "utf8");
    for (const bad of ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "EventSource", "gtag", "analytics", "navigator.serviceWorker"]) assert.ok(!t.includes(bad), `${f} contains ${bad}`);
    if (/localStorage/.test(t)) storageUse.push(f);
  }
  // only the comfort/theme preference code and the inline pre-paint script may touch storage
  assert.deepEqual(storageUse.sort().filter((f) => !f.startsWith("s/")), ["runtime/core/comfort.mjs"]);
  const html = readFileSync(join(ROOT, "s/drum.html"), "utf8");
  const keys = [...html.matchAll(/getItem\("([^"]+)"\)/g)].map((m) => m[1]).sort();
  assert.deepEqual(keys, ["nd-comfort", "nd-theme"]);
  assert.ok(!/setItem/.test(html), "the page script only reads preferences");
});

// ---- t57: strike feedback must not pay forced layouts before the first frame ----
test("t57: afterFirstFrame runs fn only after the frame callback, then the task callback", () => {
  const order = [];
  let frameCb = null, taskCb = null;
  afterFirstFrame(
    (cb) => { order.push("frame"); frameCb = cb; },
    (cb) => { order.push("task"); taskCb = cb; },
    () => false,
    () => order.push("fn"),
  );
  assert.deepEqual(order, ["frame"], "nothing runs in the scheduling task itself");
  frameCb();
  assert.deepEqual(order, ["frame", "task"], "the frame callback only schedules the task");
  taskCb();
  assert.deepEqual(order, ["frame", "task", "fn"]);
});

test("t57: afterFirstFrame never schedules or runs fn once disposed", () => {
  let frameCb = null, taskCb = null, ran = 0;
  const scheduleFrame = (cb) => { frameCb = cb; };
  const scheduleTask = (cb) => { taskCb = cb; };
  const fn = () => { ran++; };

  let dead = true;
  afterFirstFrame(scheduleFrame, scheduleTask, () => dead, fn);
  assert.equal(frameCb, null, "already disposed: frame is not even scheduled");
  assert.equal(ran, 0);

  dead = false;
  afterFirstFrame(scheduleFrame, scheduleTask, () => dead, fn);
  dead = true; // disposed between scheduling and the frame
  frameCb();
  assert.equal(taskCb, null, "disposed before the frame: task is not scheduled");
  assert.equal(ran, 0);

  dead = false;
  afterFirstFrame(scheduleFrame, scheduleTask, () => dead, fn);
  frameCb();
  assert.ok(taskCb, "task scheduled while alive");
  dead = true; // disposed between the frame and the task
  taskCb();
  assert.equal(ran, 0, "disposed before the task: fn never runs and cannot touch the DOM");
});

test("t57: the strike sync path adds squash with no layout read; deferred fx and chips read no layout either", () => {
  const src = readFileSync(join(ROOT, "runtime/stages/drum.view.mjs"), "utf8");
  const slice = (from, to) => {
    const a = src.indexOf(from), b = src.indexOf(to, a + from.length);
    assert.ok(a >= 0 && b > a, `${from} … ${to}`);
    return src.slice(a, b);
  };
  // Synchronous (same task as the click): squash class is added, nothing forces layout.
  const syncBody = slice("function strikeFxSync", "function strikeFx(");
  assert.match(syncBody, /classList\.add\("squash"\)/);
  assert.doesNotMatch(syncBody, /getBoundingClientRect|restartClass/);
  // The STRIKE case runs the sync marker before deferring the rest of the work.
  const strikeCase = slice('case "STRIKE"', 'case "PATCH"');
  assert.ok(strikeCase.indexOf("strikeFxSync()") >= 0, "sync squash in the click task");
  assert.ok(strikeCase.indexOf("strikeFxSync()") < strikeCase.indexOf("deferAfterFirstFrame("), "deferral is scheduled after the sync marker");
  assert.doesNotMatch(strikeCase, /getBoundingClientRect/);
  // Deferred secondary feedback: class adds + WAAPI only, still no forced layout.
  const deferredBody = slice("function strikeFx(", "function patchFx(");
  assert.doesNotMatch(deferredBody, /getBoundingClientRect|restartClass/);
  assert.match(deferredBody, /classList\.add\("shake"\)/);
  // Chips position by percentage of the fx layer, so creating them needs no measured box.
  const chipsBody = slice("function chips(", "function strikeFxSync");
  assert.doesNotMatch(chipsBody, /getBoundingClientRect|stageBox\(\)/);
  assert.match(chipsBody, /style\.left = `\$\{xPct\}%`/);
  // Teardown stands deferred work down (scope disposal cancels frame/task; this flag
  // covers a task already queued when dispose() runs).
  assert.match(src, /dispose\(\) \{\s*\n\s*disposed = true;/);
});

test("t57: squash keyframes animate transform only (compositor-friendly, no layout properties)", () => {
  const css = readFileSync(join(ROOT, "assets/v2/drum/drum.css"), "utf8");
  const squash = css.match(/@keyframes squash\{([\s\S]*?)\}\s*@keyframes shake/);
  assert.ok(squash, "@keyframes squash present");
  assert.match(squash[1], /transform:/);
  assert.match(squash[1], /scale\(1\.06,\.9\)/, "the 25% squash extreme is part of the captured block");
  assert.doesNotMatch(squash[1], /(?:^|[{;])\s*(width|height|top|left|right|bottom|margin|padding):/);
});
