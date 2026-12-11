import test from "node:test";
import assert from "node:assert/strict";
import { DEAD_CSS } from "../../../runtime/stages/dead.style.mjs";

// Tiny local CSS splitter: strips comments, then scans by brace depth.
// @media bodies are scanned recursively with the @media header as context;
// @keyframes names are collected instead of treating from/to as rules.
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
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
      let depth = 0, close = -1;
      for (let i = open; i < text.length; i += 1) {
        if (text[i] === "{") depth += 1;
        else if (text[i] === "}") { depth -= 1; if (depth === 0) { close = i; break; } }
      }
      if (close === -1) break;
      const body = text.slice(open + 1, close);
      if (header) {
        if (header.startsWith("@media")) scan(body, header);
        else if (header.startsWith("@keyframes")) {
          const name = header.slice("@keyframes".length).trim().split(/\s+/)[0];
          if (name) keyframes.push(name);
        } else if (header.startsWith("@")) scan(body, context);
        else rules.push({ selector: header, body, context });
      }
      index = close + 1;
    }
  };
  scan(stripComments(css), null);
  return { rules, keyframes };
}

const { rules, keyframes } = parseCss(DEAD_CSS);
const definedKeyframes = new Set(keyframes);
const normalizeWs = (s) => s.trim().replace(/\s+/g, " ");
const selectorList = (rule) => rule.selector.split(",").map(normalizeWs).filter(Boolean);
const findExactRule = (target) => rules.find((rule) => selectorList(rule).includes(normalizeWs(target)));
function declarationsOf(rule) {
  const map = new Map();
  for (const part of rule.body.split(";")) {
    const colon = part.indexOf(":");
    if (colon <= 0) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const value = part.slice(colon + 1).trim();
    if (prop) map.set(prop, value);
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
function splitTopLevelCommas(value) {
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === "(") depth += 1;
    else if (value[i] === ")") depth = Math.max(0, depth - 1);
    else if (value[i] === "," && depth === 0) { parts.push(value.slice(start, i)); start = i + 1; }
  }
  parts.push(value.slice(start));
  return parts;
}
function usedAnimationNames() {
  const keywords = new Set(["linear", "ease", "ease-in", "ease-out", "ease-in-out", "infinite", "normal", "reverse", "alternate", "alternate-reverse", "forwards", "backwards", "both", "running", "paused", "none", "initial", "inherit", "unset", "step-start", "step-end"]);
  const used = new Set();
  for (const rule of rules) {
    const animation = declValue(rule, "animation");
    if (!animation) continue;
    const cleaned = animation.replace(/!important/g, "").trim();
    if (!cleaned || cleaned.toLowerCase() === "none") continue;
    for (const part of splitTopLevelCommas(cleaned)) {
      for (const token of part.trim().split(/\s+/)) {
        if (!token || !/^-?[A-Za-z_][A-Za-z0-9_-]*$/.test(token)) continue;
        if (!keywords.has(token.toLowerCase())) used.add(token);
      }
    }
  }
  return used;
}

test("comfort mode text: html.comfort .dead and tag/note/cite are at least 28px", () => {
  const main = findExactRule("html.comfort .dead");
  assert.ok(main, 'missing rule with selector exactly "html.comfort .dead"');
  const mainSize = declValue(main, "font-size");
  assert.ok(mainSize && mainSize.includes("28px"), `html.comfort .dead font-size must contain 28px, got "${mainSize}"`);
  const covered = rules.find((rule) => rule.selector.includes("html.comfort") && rule.selector.includes(".dead-tag") && rule.selector.includes(".dead-note") && rule.selector.includes("blockquote cite"));
  assert.ok(covered, "missing html.comfort rule covering .dead-tag, .dead-note and blockquote cite");
  assert.ok(declValue(covered, "font-size")?.includes("28px"), "covered comfort text must contain 28px");
});

test("comfort mode controls: html.comfort .dead button is at least 56x56px", () => {
  const rule = findExactRule("html.comfort .dead button");
  assert.ok(rule, 'missing rule with selector exactly "html.comfort .dead button"');
  assert.ok(pxValue(declValue(rule, "min-height"), "min-height") >= 56);
  assert.ok(pxValue(declValue(rule, "min-width"), "min-width") >= 56);
});

test("base controls: .dead button is at least 48x48px", () => {
  const rule = findExactRule(".dead button");
  assert.ok(rule, 'missing rule with selector exactly ".dead button"');
  assert.ok(pxValue(declValue(rule, "min-height"), "min-height") >= 48);
  assert.ok(pxValue(declValue(rule, "min-width"), "min-width") >= 48);
});

test("motion off: reduced-motion media, calm mode and comfort mode disable animation and transition", () => {
  const mediaRule = rules.find((rule) => typeof rule.context === "string" && rule.context.replace(/\s+/g, "").includes("@media(prefers-reduced-motion:reduce)") && selectorList(rule).includes(".dead *"));
  assertMotionOff(mediaRule, "@media (prefers-reduced-motion:reduce) .dead *");
  assertMotionOff(rules.find((rule) => selectorList(rule).includes('.dead[data-calm="1"] *')), '.dead[data-calm="1"] *');
  assertMotionOff(rules.find((rule) => selectorList(rule).includes("html.comfort .dead *")), "html.comfort .dead *");
});

test("every @keyframes name used by an animation declaration is defined", () => {
  assert.ok(definedKeyframes.size > 0, "no @keyframes definitions found in DEAD_CSS");
  for (const name of usedAnimationNames()) assert.ok(definedKeyframes.has(name), `animation "${name}" has no @keyframes block`);
});

test("focus: .dead :focus-visible outline is at least 2px wide", () => {
  const rule = rules.find((rule) => rule.selector.includes(".dead") && rule.selector.includes(":focus-visible"));
  assert.ok(rule, "missing .dead rule with :focus-visible");
  assert.ok(pxValue(declValue(rule, "outline"), "outline") >= 2);
});
