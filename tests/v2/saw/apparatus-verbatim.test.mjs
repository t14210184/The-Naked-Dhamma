// The saw page must show the claim's registry apparatus verbatim: no in-memory rewording of registry fields.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-005-R9-01");
const html = readFileSync(new URL("../../../s/saw.html", import.meta.url), "utf8");
const sceneSrc = readFileSync(new URL("../../../content/scenes/saw.scene.mjs", import.meta.url), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

test("registry differences and limitations appear verbatim in saw.html", () => {
  for (const f of ["differences", "limitations"]) for (const p of String(claim[f]).split(/\n+/).filter((x) => x.trim()))
    assert.ok(html.includes(esc(p)), `${f} paragraph not verbatim: ${p.slice(0, 40)}`);
  assert.ok(html.includes("絕非要求受害者忍受暴力") && html.includes("這不是叫人重演傷害"), "original apparatus wording shown");
});
test("scene source does not import or mutate the registry", () => {
  assert.ok(!/claims-registry|R9_CORE_CLAIMS/.test(sceneSrc), "saw.scene.mjs must not touch the registry");
});
test("the view source shows no figure with a face and no harm scene", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/saw.view.mjs", import.meta.url), "utf8");
  assert.ok(!/createPuppet/.test(viewSrc), "no puppet figure is drawn");
  assert.ok(!/["']face["']/.test(viewSrc), "no face is drawn");
});
