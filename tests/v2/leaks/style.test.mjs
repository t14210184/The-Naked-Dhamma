import test from "node:test";
import assert from "node:assert/strict";
import { LEAKS_CSS } from "../../../runtime/stages/leaks.style.mjs";

// Tiny local CSS splitter: strips comments, then scans by brace depth.
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}
function findMatchingClose(text, openIndex) {
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    if (text[i] === "{") depth += 1;
    else if (text[i] === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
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
        if (header.startsWith("@media")) {
          scan(body, header);
        } else if (header.startsWith("@keyframes")) {
          const name = header.slice("@keyframes".length).trim().split(/\s+/)[0];
          if (name) keyframes.push(name);
        } else if (header.startsWith("@")) {
          scan(body, context);
        } else {
          rules.push({ selector: header, body, context });
        }
      }
      index = close + 1;
    }
  };
  scan(stripComments(css), null);
  return { rules, keyframes };
}

const { rules, keyframes } = parseCss(LEAKS_CSS);
const normalizeWs = (s) => s.trim().replace(/\s+/g, " ");
function selectorList(rule) {
  return rule.selector.split(",").map(normalizeWs).filter(Boolean);
}
function findExactRule(target) {
  const wanted = normalizeWs(target);
  return rules.find((rule) => selectorList(rule).includes(wanted));
}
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
function declValue(rule, prop) {
  return declarationsOf(rule).get(prop);
}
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
    assert.equal(
      value.replace(/\s+/g, "").toLowerCase(),
      "none!important",
      `${label}: ${prop} must be none!important, got "${value}"`,
    );
  }
}

test("comfort mode text: html.comfort .leaks and tag/note/cite are at least 28px", () => {
  const main = findExactRule("html.comfort .leaks");
  assert.ok(main, 'missing rule with selector exactly "html.comfort .leaks"');
  const mainSize = declValue(main, "font-size");
  assert.ok(mainSize && mainSize.includes("28px"), `html.comfort .leaks font-size must contain 28px, got "${mainSize}"`);
  const covered = rules.find(
    (rule) =>
      rule.selector.includes("html.comfort") &&
      rule.selector.includes(".leaks-tag") &&
      rule.selector.includes(".leaks-note") &&
      rule.selector.includes("blockquote cite"),
  );
  assert.ok(covered, "missing html.comfort rule covering .leaks-tag, .leaks-note and blockquote cite");
  const coveredSize = declValue(covered, "font-size");
  assert.ok(coveredSize && coveredSize.includes("28px"), `covered font-size must contain 28px, got "${coveredSize}"`);
});

test("comfort mode controls: html.comfort .leaks button is at least 56x56px", () => {
  const rule = findExactRule("html.comfort .leaks button");
  assert.ok(rule, 'missing rule with selector exactly "html.comfort .leaks button"');
  const minHeight = pxValue(declValue(rule, "min-height"), "html.comfort .leaks button min-height");
  assert.ok(minHeight >= 56, `html.comfort .leaks button min-height must be >= 56px, got ${minHeight}px`);
  const minWidth = pxValue(declValue(rule, "min-width"), "html.comfort .leaks button min-width");
  assert.ok(minWidth >= 56, `html.comfort .leaks button min-width must be >= 56px, got ${minWidth}px`);
});

test("base controls: .leaks button is at least 48x48px", () => {
  const rule = findExactRule(".leaks button");
  assert.ok(rule, 'missing rule with selector exactly ".leaks button"');
  const minHeight = pxValue(declValue(rule, "min-height"), ".leaks button min-height");
  assert.ok(minHeight >= 48, `.leaks button min-height must be >= 48px, got ${minHeight}px`);
  const minWidth = pxValue(declValue(rule, "min-width"), ".leaks button min-width");
  assert.ok(minWidth >= 48, `.leaks button min-width must be >= 56... got ${minWidth}px`);
});

test("motion off: reduced-motion media, calm mode and comfort mode disable animation and transition", () => {
  const mediaRule = rules.find(
    (rule) =>
      typeof rule.context === "string" &&
      rule.context.replace(/\s+/g, "").includes("@media(prefers-reduced-motion:reduce)") &&
      selectorList(rule).includes(".leaks *"),
  );
  assertMotionOff(mediaRule, "@media (prefers-reduced-motion:reduce) .leaks *");
  assertMotionOff(rules.find((rule) => selectorList(rule).includes('.leaks[data-calm="1"] *')), '.leaks[data-calm="1"] *');
  assertMotionOff(rules.find((rule) => selectorList(rule).includes("html.comfort .leaks *")), "html.comfort .leaks *");
});

test("token motion is transition-only: no keyframes are defined or needed", () => {
  assert.equal(keyframes.length, 0, "the leaks stage defines no keyframe animation, so reduced motion only has to stop transitions");
  const tokenRule = findExactRule(".leaks .l-tx");
  assert.ok(tokenRule && declValue(tokenRule, "transition"), "token glide is a transition that calm mode can switch off");
});

test("focus: .leaks :focus-visible outline is at least 2px wide", () => {
  const rule = rules.find((rule) => rule.selector.includes(".leaks") && rule.selector.includes(":focus-visible"));
  assert.ok(rule, "missing .leaks rule with :focus-visible");
  const width = pxValue(declValue(rule, "outline"), ".leaks :focus-visible outline");
  assert.ok(width >= 2, `.leaks :focus-visible outline width must be >= 2px, got ${width}px`);
});
