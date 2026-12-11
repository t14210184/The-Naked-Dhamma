import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { SVG_H, SVG_W, STATION_X, FEET_Y, WAITING, besideSpotFor, backdropSvg } from "../../../runtime/stages/friend.art.mjs";

const artSrc = readFileSync(new URL("../../../runtime/stages/friend.art.mjs", import.meta.url), "utf8");
const BANNED = /(halo|lotus|throne|temple|buddha|coin|merit\s*score|rank)/i;

test("D-4 backdropSvg(): deterministic, layered, aria-hidden, no text/script/image/href, no banned motifs", () => {
  const a = backdropSvg();
  const b = backdropSvg();
  assert.equal(a, b, "backdropSvg must be deterministic");
  assert.ok(a.startsWith("<svg"), "returns an svg string");
  assert.ok(a.includes('aria-hidden="true"'), "backdrop is aria-hidden");
  assert.ok(a.includes('focusable="false"'), "backdrop is focusable=false");
  const layers = a.match(/data-layer="[^"]+"/g) || [];
  assert.ok(layers.length >= 4, `expected >= 4 backdrop layers, got ${layers.length}: ${layers.join(",")}`);
  for (const name of ["sky-hills", "verge-grass", "earth-ground", "foreground-verge"]) {
    assert.ok(a.includes(`data-layer="${name}"`), `missing backdrop layer ${name}`);
  }
  assert.ok(!/<text[\s>]/.test(a), "no svg text elements (so no unmeasured svg text fills)");
  assert.ok(!/<script|<image|href=/.test(a), "no script, image or external href");
  assert.ok(!BANNED.test(a), "no halo/lotus/throne/temple/Buddha-face/coin motifs");
  const bytes = Buffer.byteLength(a, "utf8");
  assert.ok(bytes <= 60 * 1024, `backdropSvg string must be <= 60 KB, got ${bytes}`);
  assert.ok(bytes > 1000, "backdropSvg string is non-trivial");
});

test("D-4 art geometry: stations, feet line and beside spot match the frozen view model", () => {
  assert.deepEqual([...STATION_X], [52, 124, 196, 268]);
  assert.equal(FEET_Y, 208);
  assert.equal(SVG_W, 320);
  assert.equal(SVG_H, 240);
  assert.deepEqual({ ...WAITING }, { x: 34, y: 214 });
  for (let i = 0; i < STATION_X.length; i++) {
    const s = besideSpotFor(i);
    assert.equal(s.x - STATION_X[i], 32, `beside spot stays beside station ${i}, never ahead of it`);
    assert.equal(s.y - FEET_Y, 14, `beside spot sits just below the station line at ${i}`);
  }
});

test("D-4 art source: inline procedural SVG only, hand-authored size budget, no banned motifs", () => {
  const bytes = statSync(new URL("../../../runtime/stages/friend.art.mjs", import.meta.url)).size;
  assert.ok(bytes <= 60 * 1024, `friend.art.mjs must be <= 60 KB, got ${bytes}`);
  assert.ok(!/<text[\s>]/.test(artSrc), "art module draws no svg text");
  assert.ok(!BANNED.test(artSrc), "art module names no banned motif");
  assert.ok(!/https?:\/\//.test(artSrc), "no external/network references");
  assert.ok(!/three|esbuild/.test(artSrc), "no three.js / esbuild");
  assert.ok(artSrc.includes("paperPiece"), "art is built from the shared paper-cut pieces");
  assert.ok(artSrc.includes("f-point"), "friend pointing arm is part of the art");
  assert.ok(artSrc.includes("f-hair"), "figures are drawn from behind (hair cap, no face)");
});
