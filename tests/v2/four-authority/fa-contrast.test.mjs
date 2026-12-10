import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../../assets/v2/four-authority/four-authority.css", import.meta.url), "utf8");
const themeCss = readFileSync(new URL("../../../runtime/ui/v2.css", import.meta.url), "utf8");

const ruleBody = (selector) => {
  const m = css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));
  assert.ok(m, `${selector} rule exists`);
  return m[1];
};
const decl = (body, prop) => body.match(new RegExp(`${prop}\\s*:\\s*([^;]+)`))?.[1].trim();

const hexVars = (text) => Object.fromEntries([...text.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})/g)].map((m) => [m[1], m[2]]));
const localVars = hexVars(css.match(/\.fa\s*\{([^}]*)\}/)[1]);
const darkThemeVars = hexVars(themeCss.match(/html\[data-theme=dark\]\{([^}]*)\}/)[1]);

function resolve(value, vars) {
  const v = value.trim();
  const varMatch = v.match(/^var\((--[\w-]+)(?:\s*,[^)]*)?\)$/);
  if (varMatch) return vars[varMatch[1]];
  return v;
}
function luminance(hex) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const channel = (i) => {
    const s = parseInt(full.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test(".fa-caplabel does not use color:#fff on --fa-ochre #c8923a", () => {
  assert.equal(localVars["--fa-ochre"]?.toLowerCase(), "#c8923a");
  const body = ruleBody("\\.fa-caplabel");
  const usesWhiteText = /color\s*:\s*#(fff|ffffff)(?![0-9a-f])/i.test(body);
  const usesOchreBg = /background\s*:[^;]*var\(--fa-ochre\)/.test(body);
  assert.ok(!(usesWhiteText && usesOchreBg), ".fa-caplabel must not pair #fff text with --fa-ochre #c8923a (was 2.75:1)");
});

test(".fa-caplabel font-size is at least 13px and its pair reaches 4.5:1 in both themes", () => {
  const body = ruleBody("\\.fa-caplabel");
  const size = Number(decl(body, "font-size").match(/^([\d.]+)px$/)[1]);
  assert.ok(size >= 13, `.fa-caplabel font-size ${size}px >= 13px`);

  const lightRatio = contrast(resolve(decl(body, "color"), localVars), resolve(decl(body, "background"), localVars));
  assert.ok(lightRatio >= 4.5, `light .fa-caplabel contrast ${lightRatio.toFixed(2)}:1 >= 4.5:1`);

  const darkBody = ruleBody("html\\[data-theme=dark\\] \\.fa-caplabel");
  const darkRatio = contrast(resolve(decl(darkBody, "color"), darkThemeVars), resolve(decl(darkBody, "background"), darkThemeVars));
  assert.ok(darkRatio >= 4.5, `dark .fa-caplabel contrast ${darkRatio.toFixed(2)}:1 >= 4.5:1`);
});
