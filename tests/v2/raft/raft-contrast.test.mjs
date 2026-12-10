// Pure-node contrast audit for the raft scene (no browser).
// Guards the dark-theme failure found by axe (1.29:1 on .raft-invite/.raft-caption):
// light-theme text colours were drawn on hardcoded cream panels, and raft.css
// redefined --ink locally so the theme variables from runtime/ui/v2.css never
// took effect in dark mode. Every text colour and panel background below must
// therefore come from the shared theme variables, which switch under both
// html[data-theme=dark] and @media (prefers-color-scheme:dark).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const raftCssRaw = readFileSync(new URL("../../../assets/v2/raft/raft.css", import.meta.url), "utf8");
const raftCss = raftCssRaw.replace(/\/\*[\s\S]*?\*\//g, "");
const themeCss = readFileSync(new URL("../../../runtime/ui/v2.css", import.meta.url), "utf8");

const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function ruleBody(sel) {
  const m = raftCss.match(new RegExp(escRe(sel) + "\\{([^}]*)\\}"));
  assert.ok(m, sel + " rule exists in raft.css");
  return m[1];
}

const parseVars = block => Object.fromEntries(
  [...block.matchAll(/(--[\w-]+)\s*:\s*([^;}\s]+)/g)].map(m => [m[1], m[2]]));
const themeVar = (re, label) => {
  const m = themeCss.match(re);
  assert.ok(m, label + " block exists in runtime/ui/v2.css");
  return parseVars(m[1]);
};
const lightVars = themeVar(/:root\{([^}]+)\}/, ":root (light)");
const darkVars = themeVar(/html\[data-theme=dark\]\{([^}]+)\}/, "html[data-theme=dark]");
const mediaVars = themeVar(
  /@media \(prefers-color-scheme:dark\)\{html:not\(\[data-theme=light\]\)\{([^}]+)\}\}/,
  "@media (prefers-color-scheme:dark) html:not([data-theme=light])");
const themes = { light: lightVars, dark: darkVars };

function rgbOf(hex) {
  let h = hex.replace(/^#/, "");
  if (h.length === 3) h = [...h].map(c => c + c).join("");
  assert.equal(h.length, 6, "expected a hex colour, got " + hex);
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
}
function luminance(hex) {
  const [r, g, b] = rgbOf(hex).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(fgHex, bgHex) {
  const [a, b] = [luminance(fgHex), luminance(bgHex)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

test("raft.css has no hardcoded focus colour; focus outline uses var(--focus) and covers summary", () => {
  assert.ok(!raftCssRaw.includes("#1b6fd1"), "raft.css must not contain #1b6fd1");
  const m = raftCss.match(/:focus-visible\{([^}]*)\}/);
  assert.ok(m, "a :focus-visible rule exists in raft.css");
  assert.match(m[1], /outline:\s*4px solid var\(--focus\)/, "focus outline uses var(--focus)");
  assert.ok(raftCss.includes(".raft-root summary:focus-visible"), "summary is covered by the focus outline");
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(m[1]), "focus outline carries no hardcoded hex colour");
});

test("summary control is at least 48px tall and its text uses the theme ink", () => {
  const body = ruleBody(".raft-snake-more summary");
  const m = body.match(/min-height:\s*(\d+(?:\.\d+)?)px/);
  assert.ok(m, "summary declares a min-height");
  assert.ok(parseFloat(m[1]) >= 48, "summary min-height >= 48px, got " + m[1] + "px");
  assert.match(body, /color:\s*var\(--ink\)/, "summary text uses var(--ink), not a hardcoded colour");
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(body) && !/rgba?\(/.test(body), "summary carries no hardcoded colour");
});

test(".raft-invite and .raft-caption do not rely on a hardcoded light panel", () => {
  const rootBody = ruleBody(".raft-root");
  assert.match(rootBody, /color:\s*var\(--ink\)/, "raft root text uses var(--ink)");
  assert.match(rootBody, /background:\s*var\(--bg\)/, "raft root panel uses var(--bg)");
  assert.ok(!/--ink\s*:/.test(raftCss), "raft.css must not redefine --ink locally (it would shadow the dark theme)");
  assert.ok(!raftCss.includes("--paper"), "raft.css must not use the removed local --paper panel variable");
  for (const sel of [".raft-invite", ".raft-caption"]) {
    const body = ruleBody(sel);
    assert.match(body, /color:\s*var\(--ink\)/, sel + " text uses var(--ink)");
    assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(body), sel + " has no hardcoded hex colour");
    assert.ok(!/background[^;]*?(#[0-9a-fA-F]{3,8}|rgba?\()/.test(body),
      sel + " must not set a hardcoded light panel background (it inherits var(--bg) from .raft-root)");
  }
  // The variables invite/caption rely on must have a dark counterpart in BOTH
  // dark mechanisms in the shared theme stylesheet.
  for (const token of ["--ink", "--bg"]) {
    assert.ok(lightVars[token], token + " defined for the light theme");
    assert.ok(darkVars[token], token + " defined for html[data-theme=dark]");
    assert.equal(mediaVars[token], darkVars[token],
      token + " defined identically under @media (prefers-color-scheme:dark)");
  }
});

test("no hardcoded hex/rgb colours outside the SVG art rules (.raft-stage/.raft-hit)", () => {
  // .raft-stage is the art container and .raft-hit has transparent text over the
  // SVG (no text is drawn on them), so their art colours are exempt. Everything
  // else -- every text colour and panel background -- must be a theme variable.
  const nonArtCss = raftCss
    .replace(/\.raft-stage\{[^}]*\}/g, "")
    .replace(/\.raft-hit[^{]*\{[^}]*\}/g, "");
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(nonArtCss), "no hardcoded hex colours outside the art rules");
  assert.ok(!/rgba?\(/.test(nonArtCss), "no hardcoded rgb()/rgba() colours outside the art rules");
  assert.ok(!raftCssRaw.includes("#5c4526"), "old hardcoded summary/label colour #5c4526 is gone");
});

test("text and panel rules use theme-variable pairs", () => {
  const expected = [
    [".raft-chips li", [/background:\s*var\(--surface\)/, /color:\s*var\(--ink\)/]],
    [".raft-segment-snake", [/background:\s*var\(--surface\)/, /color:\s*var\(--ink\)/]],
    [".raft-segment h2", [/color:\s*var\(--accent\)/]],
    [".raft-snake-quote", [/background:\s*var\(--note\)/, /color:\s*var\(--ink\)/]],
    [".raft-snake-quote cite", [/color:\s*var\(--muted\)/]],
    [".raft-snake-loc", [/color:\s*var\(--muted\)/]],
    [".raft-sound", [/color:\s*var\(--muted\)/]],
    [".raft-quote", [/background:\s*var\(--note\)/, /color:\s*var\(--ink\)/]],
    [".raft-quote cite", [/color:\s*var\(--muted\)/]],
    [".raft-choice-label", [/color:\s*var\(--ink\)/]],
    [".raft-btn", [/background:\s*var\(--note\)/, /color:\s*var\(--ink\)/]],
    [".raft-btn.is-primary", [/background:\s*var\(--accent\)/, /color:\s*var\(--on-accent\)/]],
    [".raft-col", [/background:\s*var\(--note\)/, /color:\s*var\(--ink\)/]],
    [".raft-col h3", [/color:\s*var\(--accent\)/]],
    [".raft-col blockquote", [/background:\s*var\(--surface\)/, /color:\s*var\(--ink\)/]],
    [".raft-col blockquote cite", [/color:\s*var\(--muted\)/]],
    [".raft-col .raft-cite", [/color:\s*var\(--muted\)/]]
  ];
  for (const [sel, patterns] of expected) {
    const body = ruleBody(sel);
    for (const p of patterns) assert.match(body, p, sel + " matches " + p);
  }
  assert.match(raftCss, /\.raft-sources[^{]*\{[^}]*background:\s*var\(--surface\)[^}]*color:\s*var\(--ink\)/,
    ".raft-sources/.raft-closing panel uses var(--surface) with var(--ink)");
});

test("every theme text/background pair used by the raft scene reaches WCAG AA in both themes", () => {
  const pairs = [
    ["--ink", "--bg"], ["--ink", "--surface"], ["--ink", "--note"],
    ["--muted", "--bg"], ["--muted", "--surface"], ["--muted", "--note"],
    ["--accent", "--bg"], ["--accent", "--surface"], ["--accent", "--note"],
    ["--on-accent", "--accent"]
  ];
  for (const [themeName, vars] of Object.entries(themes)) {
    for (const [fg, bg] of pairs) {
      assert.ok(vars[fg] && vars[bg], themeName + " theme defines " + fg + " and " + bg);
      const ratio = contrast(vars[fg], vars[bg]);
      assert.ok(ratio >= 4.5, themeName + ": " + fg + " on " + bg + " is " + ratio.toFixed(2) + ":1 (< 4.5:1)");
    }
    // Focus indicator is a non-text component: >= 3:1 against the panels it sits on.
    for (const bg of ["--bg", "--surface", "--note"]) {
      const ratio = contrast(vars["--focus"], vars[bg]);
      assert.ok(ratio >= 3, themeName + ": --focus on " + bg + " is " + ratio.toFixed(2) + ":1 (< 3:1)");
    }
  }
  // The prefers-color-scheme dark block must carry the same values as the
  // explicit dark theme for every token the scene relies on.
  for (const token of ["--bg", "--ink", "--muted", "--surface", "--accent", "--on-accent", "--focus", "--note"]) {
    assert.equal(mediaVars[token], darkVars[token], token + " identical in both dark mechanisms");
  }
});
