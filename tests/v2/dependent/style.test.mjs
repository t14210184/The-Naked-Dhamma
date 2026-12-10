import test from "node:test";
import assert from "node:assert/strict";
import { DEPENDENT_CSS } from "../../../runtime/stages/dependent.style.mjs";

// Tiny local CSS splitter: strips comments, then scans by brace depth.
// @media bodies are scanned recursively with the @media header as context;
// @keyframes names are collected instead of treating from/to as rules.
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

const { rules, keyframes } = parseCss(DEPENDENT_CSS);
const definedKeyframes = new Set(keyframes);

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

function splitTopLevelCommas(value) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === "(") depth += 1;
    else if (value[i] === ")") depth = Math.max(0, depth - 1);
    else if (value[i] === "," && depth === 0) {
      parts.push(value.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(value.slice(start));
  return parts;
}

function usedAnimationNames() {
  const keywords = new Set([
    "linear", "ease", "ease-in", "ease-in-out", "infinite",
    "normal", "reverse", "alternate", "alternate-reverse", "forwards",
    "backwards", "both", "running", "paused", "none", "initial",
    "inherit", "unset", "step-start", "step-end",
  ]);
  const used = new Set();
  for (const rule of rules) {
    const animation = declValue(rule, "animation");
    if (!animation) continue;
    const cleaned = animation.replace(/!important/g, "").trim();
    if (!cleaned || cleaned.toLowerCase() === "none") continue;
    for (const part of splitTopLevelCommas(cleaned)) {
      for (const token of part.trim().split(/\s+/)) {
        if (!token) continue;
        if (!/^-?[A-Za-z_][A-Za-z0-9_-]*$/.test(token)) continue;
        if (keywords.has(token.toLowerCase())) continue;
        used.add(token);
      }
    }
  }
  return used;
}

test("comfort mode text: html.comfort .dependent and tag/note/cite are at least 28px", () => {
  const main = findExactRule("html.comfort .dependent");
  assert.ok(main, 'missing rule with selector exactly "html.comfort .dependent"');
  const mainSize = declValue(main, "font-size");
  assert.ok(
    mainSize && mainSize.includes("28px"),
    `html.comfort .dependent font-size must contain 28px, got "${mainSize}"`,
  );

  const covered = rules.find(
    (rule) =>
      rule.selector.includes("html.comfort") &&
      rule.selector.includes(".dependent-tag") &&
      rule.selector.includes(".dependent-note") &&
      rule.selector.includes("blockquote cite"),
  );
  assert.ok(covered, "missing html.comfort rule covering .dependent-tag, .dependent-note and blockquote cite");
  const coveredSize = declValue(covered, "font-size");
  assert.ok(
    coveredSize && coveredSize.includes("28px"),
    `html.comfort .dependent-tag/.dependent-note/blockquote cite font-size must contain 28px, got "${coveredSize}"`,
  );
});

test("comfort mode controls: html.comfort .dependent button is at least 56x56px", () => {
  const rule = findExactRule("html.comfort .dependent button");
  assert.ok(rule, 'missing rule with selector exactly "html.comfort .dependent button"');
  const minHeight = pxValue(declValue(rule, "min-height"), "html.comfort .dependent button min-height");
  assert.ok(minHeight >= 56, `html.comfort .dependent button min-height must be >= 56px, got ${minHeight}px`);
  const minWidth = pxValue(declValue(rule, "min-width"), "html.comfort .dependent button min-width");
  assert.ok(minWidth >= 56, `html.comfort .dependent button min-width must be >= 56px, got ${minWidth}px`);
});

test("base controls: .dependent button is at least 48x48px", () => {
  const rule = findExactRule(".dependent button");
  assert.ok(rule, 'missing rule with selector exactly ".dependent button"');
  const minHeight = pxValue(declValue(rule, "min-height"), ".dependent button min-height");
  assert.ok(minHeight >= 48, `.dependent button min-height must be >= 48px, got ${minHeight}px`);
  const minWidth = pxValue(declValue(rule, "min-width"), ".dependent button min-width");
  assert.ok(minWidth >= 48, `.dependent button min-width must be >= 48px, got ${minWidth}px`);
});

test("motion off: reduced-motion media, calm mode and comfort mode disable animation and transition", () => {
  const mediaRule = rules.find(
    (rule) =>
      typeof rule.context === "string" &&
      rule.context.replace(/\s+/g, "").includes("@media(prefers-reduced-motion:reduce)") &&
      selectorList(rule).includes(".dependent *"),
  );
  assertMotionOff(mediaRule, "@media (prefers-reduced-motion:reduce) .dependent *");
  assertMotionOff(
    rules.find((rule) => selectorList(rule).includes('.dependent[data-calm="1"] *')),
    '.dependent[data-calm="1"] *',
  );
  assertMotionOff(
    rules.find((rule) => selectorList(rule).includes("html.comfort .dependent *")),
    "html.comfort .dependent *",
  );
});

test("every @keyframes name used by an animation declaration is defined", () => {
  assert.ok(definedKeyframes.size > 0, "no @keyframes definitions found in DEPENDENT_CSS");
  const used = usedAnimationNames();
  assert.ok(used.size > 0, "no animation names found in DEPENDENT_CSS");
  for (const name of used) {
    assert.ok(definedKeyframes.has(name), `animation "${name}" has no @keyframes ${name} block`);
  }
});

test("comfort at narrow width: card grid falls back to 2 columns at <=560px and 1 column at <=360px, never 3 (audit-06)", () => {
  const twoCol = rules.find(
    (rule) =>
      typeof rule.context === "string" &&
      rule.context.replace(/\s+/g, "").includes("@media(max-width:560px)") &&
      selectorList(rule).includes("html.comfort .dependent .dependent-cards"),
  );
  assert.ok(twoCol, "missing html.comfort .dependent-cards rule inside @media (max-width:560px)");
  assert.ok(
    declValue(twoCol, "grid-template-columns").includes("repeat(2"),
    `comfort <=560px cards must use 2 columns, got "${declValue(twoCol, "grid-template-columns")}"`,
  );
  const oneCol = rules.find(
    (rule) =>
      typeof rule.context === "string" &&
      rule.context.replace(/\s+/g, "").includes("@media(max-width:360px)") &&
      selectorList(rule).includes("html.comfort .dependent .dependent-cards"),
  );
  assert.ok(oneCol, "missing html.comfort .dependent-cards rule inside @media (max-width:360px)");
  assert.equal(
    declValue(oneCol, "grid-template-columns").trim(),
    "1fr",
    `comfort <=360px (incl. 320px) cards must use 1 column so CJK labels never wrap one character per line, got "${declValue(oneCol, "grid-template-columns")}"`,
  );
});

test("focus: .dependent :focus-visible outline is at least 2px wide", () => {
  const rule = rules.find(
    (rule) => rule.selector.includes(".dependent") && rule.selector.includes(":focus-visible"),
  );
  assert.ok(rule, "missing .dependent rule with :focus-visible");
  const width = pxValue(declValue(rule, "outline"), ".dependent :focus-visible outline");
  assert.ok(width >= 2, `.dependent :focus-visible outline width must be >= 2px, got ${width}px`);
});
