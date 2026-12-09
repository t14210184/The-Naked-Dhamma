// The empty-world page must show the claim's registry apparatus verbatim: no in-memory rewording of registry fields.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-004-R9-01");
const html = readFileSync(new URL("../../../s/empty-world.html", import.meta.url), "utf8");
const sceneSrc = readFileSync(new URL("../../../content/scenes/empty-world.scene.mjs", import.meta.url), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

test("registry differences and limitations appear verbatim in empty-world.html", () => {
  for (const f of ["differences", "limitations"]) for (const p of String(claim[f]).split(/\n+/).filter((x) => x.trim()))
    assert.ok(html.includes(esc(p)) || html.includes(p), `${f} paragraph not verbatim: ${p.slice(0, 40)}`);
  assert.ok(html.includes("耳鼻舌身意以亦復如是總括") && html.includes("亦不證成全部後世空論"), "original apparatus wording shown");
  assert.ok(!html.includes(claim.differences.replace("亦復如是", "也是一樣")), "reworded apparatus must not be shown");
});
test("scene source does not import or mutate the registry", () => {
  assert.ok(!/claims-registry|R9_CORE_CLAIMS/.test(sceneSrc), "empty-world.scene.mjs must not touch the registry");
});
