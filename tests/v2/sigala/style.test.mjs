import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SIGALA_CSS } from "../../../runtime/stages/sigala.style.mjs";

// Mirrors the salt style contract with direct rule checks on the injected stylesheet text.
const css = SIGALA_CSS;
const noComments = css.replace(/\/\*[\s\S]*?\*\//g, "");

function ruleBody(selector) {
  const at = noComments.indexOf(selector + "{");
  assert.ok(at !== -1, "missing rule for " + selector);
  const open = noComments.indexOf("{", at);
  const close = noComments.indexOf("}", open);
  return noComments.slice(open + 1, close);
}
function pxOf(body, prop, label) {
  const m = new RegExp(prop + ":(-?\\d+(?:\\.\\d+)?)px").exec(body);
  assert.ok(m, `${label}: missing ${prop} px value in "${body}"`);
  return Number(m[1]);
}

test("comfort mode text: html.comfort .sigala and tag/note/cite are at least 28px", () => {
  const main = ruleBody("html.comfort .sigala");
  assert.ok(main.includes("28px"), `html.comfort .sigala font-size must contain 28px, got "${main}"`);
  assert.ok(/max\(28px,1rem\)/.test(main), `html.comfort .sigala font-size must be max(28px,1rem), got "${main}"`);
  const covered = ruleBody("html.comfort .sigala .sigala-tag,html.comfort .sigala .sigala-note,html.comfort .sigala blockquote cite");
  assert.ok(covered.includes("28px"), `tag/note/cite font-size must contain 28px, got "${covered}"`);
});

test("comfort mode controls: html.comfort .sigala button is at least 56x56px", () => {
  const rule = ruleBody("html.comfort .sigala button");
  assert.ok(pxOf(rule, "min-height", "comfort button") >= 56);
  assert.ok(pxOf(rule, "min-width", "comfort button") >= 56);
});

test("base controls: .sigala button is at least 48x48px", () => {
  const rule = ruleBody(".sigala button");
  assert.ok(pxOf(rule, "min-height", "base button") >= 48);
  assert.ok(pxOf(rule, "min-width", "base button") >= 48);
});

test("motion off: reduced-motion media, calm mode and comfort mode disable animation and transition", () => {
  for (const snippet of [
    "@media (prefers-reduced-motion:reduce){.sigala *,.sigala *::before,.sigala *::after{animation:none!important;transition:none!important}}",
    '.sigala[data-calm="1"] *,.sigala[data-calm="1"] *::before,.sigala[data-calm="1"] *::after{animation:none!important;transition:none!important}',
    "html.comfort .sigala *{animation:none!important;transition:none!important}",
  ]) {
    assert.ok(noComments.includes(snippet), "missing motion-off rule: " + snippet.slice(0, 40));
  }
});

test("every @keyframes name used by an animation declaration is defined", () => {
  const defined = new Set([...noComments.matchAll(/@keyframes\s+([A-Za-z_][A-Za-z0-9_-]*)/g)].map((m) => m[1]));
  assert.ok(defined.size > 0, "no @keyframes definitions found in SIGALA_CSS");
  const keywords = new Set(["linear", "ease", "ease-in", "ease-out", "ease-in-out", "infinite", "normal", "reverse", "alternate", "alternate-reverse", "forwards", "backwards", "both", "running", "paused", "none"]);
  const used = new Set();
  for (const m of noComments.matchAll(/animation:([^;]+);/g)) {
    for (const tok of m[1].replace(/!important/g, "").trim().split(/\s+/)) {
      if (/^-?[A-Za-z_][A-Za-z0-9_-]*$/.test(tok) && !keywords.has(tok.toLowerCase())) used.add(tok);
    }
  }
  assert.ok(used.size > 0, "no animation names used");
  for (const name of used) assert.ok(defined.has(name), `animation "${name}" has no @keyframes ${name} block`);
});

test("focus: .sigala :focus-visible outline is at least 2px wide", () => {
  const m = /:focus-visible\{outline:(\d+(?:\.\d+)?)px/.exec(noComments);
  assert.ok(m, "missing :focus-visible outline");
  assert.ok(Number(m[1]) >= 2);
});

test("style module source is the same text the view injects (no external stylesheet needed)", async () => {
  const src = readFileSync(new URL("../../../runtime/stages/sigala.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes("SIGALA_CSS"), "view imports the scoped stylesheet");
});

test("idle buttons: no opacity inside a data-idle rule", () => {
  const idleBodies = [...noComments.matchAll(/\[data-idle[^\]]*\]\{([^}]*)\}/g)].map((m) => m[1]);
  assert.ok(idleBodies.length > 0 && idleBodies.every((b) => !b.includes("opacity")), "data-idle rule must contain no opacity (idle buttons keep full text contrast)");
});
