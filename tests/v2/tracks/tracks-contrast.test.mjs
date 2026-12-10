import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STYLE } from "../../../assets/v2/tracks/tracks.style.mjs";

test("tracks style defines a dark-theme override for .tk-root", () => {
  assert.ok(STYLE.includes("html[data-theme=dark] .tk-root{"), "html[data-theme=dark] .tk-root override present");
  assert.ok(
    STYLE.includes("@media (prefers-color-scheme:dark){html:not([data-theme=light]) .tk-root{"),
    "prefers-color-scheme:dark .tk-root override present"
  );
  const dark = STYLE.match(/html\[data-theme=dark\] \.tk-root\{([^}]*)\}/);
  assert.ok(dark, "dark override block parses");
  for (const v of ["--ink:", "--paper:", "--paper2:", "--moss:", "--terra:"]) {
    assert.ok(dark[1].includes(v), `dark override redefines ${v}`);
  }
});

test("tracks palette and text colours use the runtime/ui/v2.css theme variables", () => {
  for (const v of ["var(--surface", "var(--note", "var(--accent", "var(--ink", "var(--muted", "var(--on-accent", "var(--focus"]) {
    assert.ok(STYLE.includes(v), `STYLE uses ${v}`);
  }
});

test("no old fixed light text colours remain on tracks text", () => {
  for (const bad of ["#5a4636", "#8a7a68", "#fffdf2", "#fffdf4", "#f7fbe9"]) {
    assert.ok(!STYLE.includes(bad), `STYLE no longer hardcodes ${bad}`);
  }
  const view = readFileSync(new URL("../../../runtime/stages/tracks.view.mjs", import.meta.url), "utf8");
  assert.ok(!view.includes("color:#5a4636"), "thought label no longer hardcodes its text colour");
  assert.ok(view.includes("color:var(--muted"), "thought label uses the theme muted token");
});
