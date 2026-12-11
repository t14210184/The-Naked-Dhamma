import test from "node:test";
import assert from "node:assert/strict";
import { VINAYA_PARAJIKA_CSS } from "../../../runtime/stages/vinaya-parajika.style.mjs";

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

const { rules, keyframes } = parseCss(VINAYA_PARAJIKA_CSS);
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
    "linear", "ease", "ease-in", "ease-out", "ease-in-out", "infinite",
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
        break;
      }
    }
  }
  return used;
}

test("comfort mode text: html.comfort .vinaya-parajika and tag/note/cite are at least 28px", () => {
  const main = findExactRule("html.comfort .vinaya-parajika");
  assert.ok(main, 'missing rule with selector exactly "html.comfort .vinaya-parajika"');
  const mainSize = declValue(main, "font-size");
  assert.ok(
    mainSize && mainSize.includes("28px"),
    `html.comfort .vinaya-parajika font-size must contain 28px, got "${mainSize}"`,
  );

  const covered = rules.find(
    (rule) =>
      rule.selector.includes("html.comfort") &&
      rule.selector.includes(".vinaya-parajika-tag") &&
      rule.selector.includes(".vinaya-parajika-note") &&
      rule.selector.includes(".vinaya-parajika-rowcite") &&
      rule.selector.includes("blockquote cite"),
  );
  assert.ok(covered, "missing html.comfort rule covering tag/note/rowcite/cite");
  const coveredSize = declValue(covered, "font-size");
  assert.ok(
    coveredSize && coveredSize.includes("28px"),
    `html.comfort covered text font-size must contain 28px, got "${coveredSize}"`,
  );
});

test("comfort mode controls: html.comfort .vinaya-parajika button is at least 56x56px", () => {
  const rule = findExactRule("html.comfort .vinaya-parajika button");
  assert.ok(rule, 'missing rule with selector exactly "html.comfort .vinaya-parajika button"');
  const minHeight = pxValue(declValue(rule, "min-height"), "html.comfort .vinaya-parajika button min-height");
  assert.ok(minHeight >= 56, `html.comfort .vinaya-parajika button min-height must be >= 56px, got ${minHeight}px`);
  const minWidth = pxValue(declValue(rule, "min-width"), "html.comfort .vinaya-parajika button min-width");
  assert.ok(minWidth >= 56, `html.comfort .vinaya-parajika button min-width must be >= 56px, got ${minWidth}px`);
});

test("comfort via ctx only: [data-comfort] selectors carry the same 28px text, 56px controls and motion-off as html.comfort", () => {
  const main = findExactRule('.vinaya-parajika[data-comfort="1"]');
  assert.ok(main, 'missing rule with selector exactly ".vinaya-parajika[data-comfort=\\"1\\"]"');
  assert.ok(declValue(main, "font-size")?.includes("28px"), "data-comfort font-size must contain 28px");

  const covered = rules.find(
    (rule) =>
      rule.selector.includes('[data-comfort="1"]') &&
      rule.selector.includes(".vinaya-parajika-tag") &&
      rule.selector.includes(".vinaya-parajika-note") &&
      rule.selector.includes(".vinaya-parajika-tokenstate") &&
      rule.selector.includes(".vinaya-parajika-boardsub") &&
      rule.selector.includes(".vinaya-parajika-rowcite") &&
      rule.selector.includes("blockquote cite"),
  );
  assert.ok(covered, "missing [data-comfort] rule covering tag/note/tokenstate/boardsub/rowcite/cite");
  assert.ok(declValue(covered, "font-size")?.includes("28px"), "data-comfort tag/note/cite font-size must contain 28px");

  const button = findExactRule('.vinaya-parajika[data-comfort="1"] button');
  assert.ok(button, 'missing rule with selector exactly ".vinaya-parajika[data-comfort=\\"1\\"] button"');
  assert.ok(pxValue(declValue(button, "min-height"), "data-comfort button min-height") >= 56, "data-comfort button min-height must be >= 56px");
  assert.ok(pxValue(declValue(button, "min-width"), "data-comfort button min-width") >= 56, "data-comfort button min-width must be >= 56px");

  assertMotionOff(
    rules.find((rule) => selectorList(rule).includes('.vinaya-parajika[data-comfort="1"] *')),
    '.vinaya-parajika[data-comfort="1"] *',
  );
});

test("base controls: .vinaya-parajika button is at least 48x48px", () => {
  const rule = findExactRule(".vinaya-parajika button");
  assert.ok(rule, 'missing rule with selector exactly ".vinaya-parajika button"');
  const minHeight = pxValue(declValue(rule, "min-height"), ".vinaya-parajika button min-height");
  assert.ok(minHeight >= 48, `.vinaya-parajika button min-height must be >= 48px, got ${minHeight}px`);
  const minWidth = pxValue(declValue(rule, "min-width"), ".vinaya-parajika button min-width");
  assert.ok(minWidth >= 48, `.vinaya-parajika button min-width must be >= 48px, got ${minWidth}px`);
});

test("motion off: reduced-motion media, calm mode and comfort mode disable animation and transition", () => {
  const mediaRule = rules.find(
    (rule) =>
      typeof rule.context === "string" &&
      rule.context.replace(/\s+/g, "").includes("@media(prefers-reduced-motion:reduce)") &&
      selectorList(rule).includes(".vinaya-parajika *"),
  );
  assertMotionOff(mediaRule, "@media (prefers-reduced-motion:reduce) .vinaya-parajika *");
  assertMotionOff(
    rules.find((rule) => selectorList(rule).includes('.vinaya-parajika[data-calm="1"] *')),
    '.vinaya-parajika[data-calm="1"] *',
  );
  assertMotionOff(
    rules.find((rule) => selectorList(rule).includes("html.comfort .vinaya-parajika *")),
    "html.comfort .vinaya-parajika *",
  );
});

test("every @keyframes name used by an animation declaration is defined", () => {
  assert.ok(definedKeyframes.size > 0, "no @keyframes definitions found in VINAYA_PARAJIKA_CSS");
  const used = usedAnimationNames();
  assert.ok(used.size > 0, "no animation names found in VINAYA_PARAJIKA_CSS");
  for (const name of used) {
    assert.ok(definedKeyframes.has(name), `animation "${name}" has no @keyframes ${name} block`);
  }
});

test("focus: .vinaya-parajika :focus-visible outline is at least 2px wide", () => {
  const rule = rules.find(
    (rule) => rule.selector.includes(".vinaya-parajika") && rule.selector.includes(":focus-visible"),
  );
  assert.ok(rule, "missing .vinaya-parajika rule with :focus-visible");
  const width = pxValue(declValue(rule, "outline"), ".vinaya-parajika :focus-visible outline");
  assert.ok(width >= 2, `.vinaya-parajika :focus-visible outline width must be >= 2px, got ${width}px`);
});

test("text colours come from the shared theme variables, not hard-coded ink", () => {
  const root = findExactRule(".vinaya-parajika");
  assert.ok(root, "missing .vinaya-parajika rule");
  const body = root.body;
  for (const v of ["var(--ink", "var(--muted", "var(--surface", "var(--line", "var(--accent", "var(--focus", "var(--note"]) {
    assert.ok(body.includes(v), `.vinaya-parajika must map ${v} from the theme, got: ${body}`);
  }
  const colorDecl = declValue(root, "color");
  assert.ok(colorDecl && colorDecl.includes("var(--vp-ink)"), `root text colour must use the theme ink variable, got "${colorDecl}"`);
});

test("the paper panel background passes a theme colour, never the fixed cream default", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-parajika.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes('paperBackground("var(--note,#f1e6cc)")'), "paperBackground must receive the theme note colour");
  assert.ok(!/paperBackground\(\s*\)/.test(src), "paperBackground() with no argument would use the fixed cream default");
});
