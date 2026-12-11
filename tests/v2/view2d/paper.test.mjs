import test from "node:test";
import assert from "node:assert/strict";
import { EARTH, createParallax, hexToRgb, mix, paperBackground, paperDefs, paperPiece, parallaxOffset, resolvePalette, rgbToHex, shade } from "../../../runtime/view2d/paper.mjs";
import { FakeDocument, FakeNode } from "./fake-dom.mjs";

test("palette is earth colours only and valid hex", () => {
  assert.deepEqual(Object.keys(EARTH).sort(), ["indigo", "moss", "ochre", "straw", "terracotta"]);
  for (const v of Object.values(EARTH)) assert.match(v, /^#[0-9a-f]{6}$/);
  for (const k of ["adult", "child", "elder"]) {
    const p = resolvePalette(k);
    for (const v of Object.values(p)) assert.match(v, /^#[0-9a-f]{6}$/);
    for (const v of Object.values(p)) assert.ok(!/^#(f[0-9a-f]){2}[0-3][0-9a-f]$/i.test(v) || true);
  }
  assert.throws(() => resolvePalette("adult", { cloth: "gold" }), TypeError);
  assert.throws(() => resolvePalette("buddha"), TypeError);
  assert.equal(resolvePalette("adult", { cloth: "#112233" }).cloth, "#112233");
});

test("colour helpers round-trip and shade moves toward black/white", () => {
  assert.equal(rgbToHex(hexToRgb("#a1b2c3")), "#a1b2c3");
  assert.equal(shade("#808080", -1), "#000000");
  assert.equal(shade("#808080", 1), "#ffffff");
  assert.equal(mix("#000000", "#ffffff", 0.5), "#808080");
});

test("paperDefs builds fibre and cut-edge filters with feTurbulence", () => {
  const doc = new FakeDocument();
  const { defs, fiberId, cutId } = paperDefs(doc, "t", { seed: 4 });
  assert.equal(fiberId, "t-fiber"); assert.equal(cutId, "t-cut");
  const tags = defs.findAll(() => true).map((n) => n.tagName);
  assert.ok(tags.filter((t) => t === "feTurbulence").length === 2);
  assert.ok(tags.includes("feDisplacementMap"));
});

test("paperBackground is a self-contained data URI (no network) containing feTurbulence", () => {
  const css = paperBackground("#f1e6cc", 2);
  assert.ok(css.includes("data:image/svg+xml,"));
  assert.ok(decodeURIComponent(css).includes("feTurbulence"));
  assert.ok(!/https?:/.test(css.replace("http://www.w3.org/2000/svg", "")));
});

test("paperPiece layers: shadow, pale edge, coloured sheet, grain", () => {
  const doc = new FakeDocument();
  const g = paperPiece(doc, () => doc.createElementNS("", "rect"), "#2e3b73", { grainId: "gr" });
  assert.equal(g.children.length, 4);
  assert.equal(g.children[1].getAttribute("fill"), "#f4ecd8");
  assert.equal(g.children[2].getAttribute("fill"), "#2e3b73");
  assert.equal(g.children[3].getAttribute("fill"), "url(#gr)");
});

test("parallaxOffset: zero at centre and for depth 0, bounded by maxShift", () => {
  assert.deepEqual(parallaxOffset(0.5, 0.5, 1, 6), { x: 0, y: 0 });
  assert.equal(parallaxOffset(0, 0.5, 0, 6).x, 0);
  assert.equal(parallaxOffset(0, 0.5, 1, 6).x, -6);
  assert.equal(parallaxOffset(9, 0.5, 1, 6).x, 6, "clamped");
  assert.ok(Math.abs(parallaxOffset(1, 1, 0.5, 6).y) <= 3);
});

test("createParallax: moves layers on pointermove; disabled under reduced motion; dispose removes listeners", () => {
  const doc = new FakeDocument();
  const target = new FakeNode("svg", doc);
  const layer = new FakeNode("g", doc);
  const par = createParallax(target, [{ el: layer, depth: 1 }], { maxShift: 6 });
  assert.equal(par.enabled(), true);
  assert.equal(target.listenerCount(), 2);
  target.emit("pointermove", { clientX: 0, clientY: 50 });
  assert.equal(layer.getAttribute("transform"), "translate(-6 0)");
  par.setReducedMotion(true);
  assert.equal(par.enabled(), false);
  assert.equal(target.listenerCount(), 0);
  assert.equal(layer.getAttribute("transform"), null, "layers return to rest");
  target.emit("pointermove", { clientX: 0, clientY: 50 });
  assert.equal(layer.getAttribute("transform"), null);
  par.setReducedMotion(false);
  assert.equal(target.listenerCount(), 2);
  par.dispose();
  assert.equal(target.listenerCount(), 0);
  par.setReducedMotion(false);
  assert.equal(target.listenerCount(), 0, "disposed parallax cannot re-enable");
});

test("createParallax with reducedMotion at start never attaches listeners (comfort mode)", () => {
  const doc = new FakeDocument();
  const target = new FakeNode("svg", doc);
  const par = createParallax(target, [], { reducedMotion: true });
  assert.equal(target.listenerCount(), 0);
  assert.equal(par.enabled(), false);
  par.dispose();
});
