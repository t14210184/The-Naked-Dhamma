import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { backdropSvg, look } from "../../../runtime/stages/dependent.art.mjs";
import { CARD_IDS } from "../../../runtime/stages/dependent.mjs";

const artSrc = readFileSync(new URL("../../../runtime/stages/dependent.art.mjs", import.meta.url), "utf8");
const viewSrc = readFileSync(new URL("../../../runtime/stages/dependent.view.mjs", import.meta.url), "utf8");
const cssSrc = readFileSync(new URL("../../../runtime/stages/dependent.style.mjs", import.meta.url), "utf8");

test("art module is small, self-contained and network-free", () => {
  const bytes = statSync(new URL("../../../runtime/stages/dependent.art.mjs", import.meta.url)).size;
  assert.ok(bytes <= 60 * 1024, `dependent.art.mjs must be <= 60KB, got ${bytes}`);
  assert.ok(!/https?:\/\//.test(artSrc), "no external/network references in art");
  assert.ok(!/<image/.test(artSrc), "no raster/external images");
  assert.ok(artSrc.includes('aria-hidden'), "art is aria-hidden (HTML carries state)");
});

test("backdrop string has the four paper-cut layers and no svg text", () => {
  const svg = backdropSvg({ p: "dep-test" });
  assert.ok(svg.startsWith("<svg"), "string svg");
  assert.ok(svg.includes('aria-hidden="true"'), "backdrop aria-hidden");
  for (const layer of ["sky-hills", "earth-ground", "shelter", "floor-front"]) {
    assert.ok(svg.includes(`data-layer="${layer}"`), `missing backdrop layer ${layer}`);
  }
  assert.ok(!/<text/.test(svg), "no text element inside backdrop svg");
  assert.ok(svg.length > 2000, "backdrop is a real layered drawing, not a stub");
});

test("look(): tags and cord segments mirror linked state in registry order", () => {
  const none = look({});
  assert.deepEqual(none.linked, CARD_IDS.map(() => false));
  assert.deepEqual(none.links, CARD_IDS.slice(1).map(() => false));
  assert.equal(none.ceased, false);

  const linked = {};
  for (const id of CARD_IDS) linked[id] = true;
  const full = look({ linked, ceased: false });
  assert.deepEqual(full.linked, CARD_IDS.map(() => true));
  assert.deepEqual(full.links, CARD_IDS.slice(1).map(() => true));

  const ceased = look({ linked: { ...linked, ignorance: false }, ceased: true });
  assert.equal(ceased.linked[0], false, "first tag off after take-away");
  assert.equal(ceased.links[0], false, "first cord segment released");
  assert.equal(ceased.links[1], true, "remaining segments stay joined");
  assert.equal(ceased.ceased, true);
});

test("view mounts the stage, mirrors state, and disposes parallax", () => {
  assert.ok(viewSrc.includes("buildStageArt"), "view builds stage art");
  assert.ok(viewSrc.includes("buildBackdrop"), "view builds backdrop");
  assert.ok(viewSrc.includes("applyGame(art.svg, game)"), "render mirrors state onto art");
  assert.ok(viewSrc.includes("parallax.dispose()"), "parallax disposed with the view");
  assert.ok(viewSrc.includes("data-art-stage"), "stage host marked for e2e");
});

test("style: stage layers themed, tag/cord transitions covered by calm rules", () => {
  assert.ok(cssSrc.includes(".dependent-stage"), "stage styled");
  assert.ok(cssSrc.includes("@keyframes dependent-drift"), "cloud drift keyframes defined");
  assert.ok(cssSrc.includes('.dependent[data-calm="1"] *'), "calm rule stops art motion");
  assert.ok(cssSrc.includes("var(--dp-line)"), "stage border uses theme variable");
});
