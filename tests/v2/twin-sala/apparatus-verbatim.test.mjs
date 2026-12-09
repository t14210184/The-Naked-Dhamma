// The twin-sala page must show the claim's registry apparatus verbatim: no in-memory rewording of registry fields.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-001-R9-01");
const html = readFileSync(new URL("../../../s/twin-sala.html", import.meta.url), "utf8");
const sceneSrc = readFileSync(new URL("../../../content/scenes/twin-sala.scene.mjs", import.meta.url), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

test("registry differences and limitations appear verbatim in twin-sala.html", () => {
  for (const f of ["differences", "limitations"]) for (const p of String(claim[f]).split(/\n+/).filter((x) => x.trim()))
    assert.ok(html.includes(esc(p)), `${f} paragraph not verbatim: ${p.slice(0, 40)}`);
  assert.ok(html.includes("超常花雨") && html.includes("功德分數"), "original apparatus wording shown");
  assert.ok(html.includes("陰、界、入無我，乃名第一供"), "original differences wording shown");
});
test("scene source does not import or mutate the registry", () => {
  assert.ok(!/claims-registry|R9_CORE_CLAIMS/.test(sceneSrc), "twin-sala.scene.mjs must not touch the registry");
});
