import test from "node:test";
import assert from "node:assert/strict";
import { EMPTY_WORLD_CSS } from "../../../runtime/stages/empty-world.style.mjs";

// Tiny local CSS splitter: strips comments, then scans by brace depth.
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}
function findMatchingClose(text, openIndex) {
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    if (text[i] === "{") depth += 1;
    else if (text[i] === "}") { depth -= 1; if (depth === 0) return i; }
  }
  return -1;
}
function parseCss(css) {
  const rules = [];
  const keyframes = [];
  const scan = (text, context) => {
    let index = 0;
    while (index < text.length) {
      const open = text.indexOf("{", index);
      if (open === -1) break;
      const header = text.slice(index, open).trim();
      const close = findMatchingClose(text, open);
      if (close === -1) break;
      const body = text.slice(open + 1, close);
      if (header) {
        if (header.startsWith("@media")) scan(body, header);
        else if (header.startsWith("@keyframes")) keyframes.push(header.slice("@keyframes".length).trim().split(/\s+/)[0]);
        else if (header.startsWith("@")) scan(body, context);
        else rules.push({ selector: header, body, context });
      }
      index = close + 1;
    }
  };
  scan(stripComments(css), null);
  return { rules, keyframes };
}

const { rules, keyframes } = parseCss(EMPTY_WORLD_CSS);
const definedKeyframes = new Set(keyframes);
const normalizeWs = (s) => s.trim().replace(/\s+/g, " ");
const selectorList = (rule) => rule.selector.split(",").map(normalizeWs).filter(Boolean);
const findExactRule = (target) => rules.find((rule) => selectorList(rule).includes(normalizeWs(target)));
function declarationsOf(rule) {
  const map = new Map();
  for (const part of rule.body.split(";")) {
    const colon = part.indexOf(":");
    if (colon <= 0) continue;
    map.set(part.slice(0, colon).trim().toLowerCase(), part.slice(colon + 1).trim());
  }
  return map;
}
const declValue = (rule, prop) => declarationsOf(rule).get(prop);
function pxValue(value, label) {
  assert.ok(typeof value === "string" && value.length > 0, `${label}: missing declaration`);
  const match = value.match(/(-?\d+(?:\.\d+)?)px/);
  assert.ok(match, `${label}: expected a px value in "${value}"`);
  return Number(match[1]);
}
function assertMotionOff(rule, label) {
  assert.ok(rule, `${label}: rule not found`);
  const decls = declarationsOf(rule);
  for (const prop of ["animation", "transition"]) {
    const value = decls.get(prop);
    assert.ok(value, `${label}: missing ${prop} declaration`);
    assert.equal(value.replace(/\s+/g, "").toLowerCase(), "none!important", `${label}: ${prop} must be none!important, got "${value}"`);
  }
}
function usedAnimationNames() {
  const keywords = new Set(["linear", "ease", "ease-in", "ease-out", "ease-in-out", "infinite", "normal", "reverse", "alternate", "alternate-reverse", "forwards", "backwards", "both", "running", "paused", "none", "initial", "inherit", "unset", "step-start", "step-end"]);
  const used = new Set();
  for (const rule of rules) {
    const animation = declValue(rule, "animation");
    if (!animation) continue;
    const cleaned = animation.replace(/!important/g, "").trim();
    if (!cleaned || cleaned.toLowerCase() === "none") continue;
    for (const part of cleaned.split(",")) {
      for (const token of part.trim().split(/\s+/)) {
        if (!token) continue;
        if (!/^-?[A-Za-z_][A-Za-z0-9_-]*$/.test(token)) continue;
        if (keywords.has(token.toLowerCase())) continue;
        used.add(token);
        break;
      }
    }
  }
  return used;
}

test("comfort mode text: html.comfort .empty-world and tag/note/cite are at least 28px", () => {
  const main = findExactRule("html.comfort .empty-world");
  assert.ok(main, 'missing rule with selector exactly "html.comfort .empty-world"');
  assert.ok((declValue(main, "font-size") || "").includes("28px"), "font-size must contain 28px");
  const covered = rules.find((rule) => rule.selector.includes("html.comfort") && rule.selector.includes(".empty-world-tag") && rule.selector.includes(".empty-world-note") && rule.selector.includes("blockquote cite"));
  assert.ok(covered, "missing html.comfort rule covering .empty-world-tag, .empty-world-note and blockquote cite");
  assert.ok((declValue(covered, "font-size") || "").includes("28px"), "font-size must contain 28px");
});

test("comfort mode controls: html.comfort .empty-world button is at least 56x56px", () => {
  const rule = findExactRule("html.comfort .empty-world button");
  assert.ok(rule, 'missing rule with selector exactly "html.comfort .empty-world button"');
  assert.ok(pxValue(declValue(rule, "min-height"), "min-height") >= 56);
  assert.ok(pxValue(declValue(rule, "min-width"), "min-width") >= 56);
});

test("base controls: .empty-world button is at least 48x48px", () => {
  const rule = findExactRule(".empty-world button");
  assert.ok(rule, 'missing rule with selector exactly ".empty-world button"');
  assert.ok(pxValue(declValue(rule, "min-height"), "min-height") >= 48);
  assert.ok(pxValue(declValue(rule, "min-width"), "min-width") >= 48);
});

test("motion off: reduced-motion media, calm mode and comfort mode disable animation and transition", () => {
  const mediaRule = rules.find((rule) => typeof rule.context === "string" && rule.context.replace(/\s+/g, "").includes("@media(prefers-reduced-motion:reduce)") && selectorList(rule).includes(".empty-world *"));
  assertMotionOff(mediaRule, "@media (prefers-reduced-motion:reduce) .empty-world *");
  assertMotionOff(rules.find((rule) => selectorList(rule).includes('.empty-world[data-calm="1"] *')), '.empty-world[data-calm="1"] *');
  assertMotionOff(rules.find((rule) => selectorList(rule).includes("html.comfort .empty-world *")), "html.comfort .empty-world *");
});

test("every @keyframes name used by an animation declaration is defined", () => {
  assert.ok(definedKeyframes.size > 0, "no @keyframes definitions found");
  const used = usedAnimationNames();
  assert.ok(used.size > 0, "no animation names found");
  for (const name of used) assert.ok(definedKeyframes.has(name), `animation "${name}" has no @keyframes block`);
});

test("focus: .empty-world :focus-visible outline is at least 2px wide", () => {
  const rule = rules.find((rule) => rule.selector.includes(".empty-world") && rule.selector.includes(":focus-visible"));
  assert.ok(rule, "missing .empty-world rule with :focus-visible");
  assert.ok(pxValue(declValue(rule, "outline"), "outline") >= 2);
});
