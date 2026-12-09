// The kamma page must show the claim's registry apparatus verbatim: no in-memory rewording of registry fields.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-013-R9-01");
const html = readFileSync(new URL("../../../s/kamma.html", import.meta.url), "utf8");
const sceneSrc = readFileSync(new URL("../../../content/scenes/kamma.scene.mjs", import.meta.url), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

test("registry differences and limitations appear verbatim in kamma.html", () => {
  for (const f of ["differences", "limitations"]) for (const p of String(claim[f]).split(/\n+/).filter((x) => x.trim()))
    assert.ok(html.includes(esc(p)), `${f} paragraph not verbatim: ${p.slice(0, 40)}`);
  assert.ok(html.includes("不能把「後報」等同巴利「後來所作」") && html.includes("經文沒有業力計分公式"), "original apparatus wording shown");
});
test("scene source does not import or mutate the registry", () => {
  assert.ok(!/claims-registry|R9_CORE_CLAIMS/.test(sceneSrc), "kamma.scene.mjs must not touch the registry");
});
