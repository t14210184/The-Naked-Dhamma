import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { BuildError, DEFAULT_ROOT, discoverScenes, validateScene } from "../../../scripts/build-v2.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import drumScene from "../../../content/scenes/drum.scene.mjs";

const cloneScene = () => structuredClone(drumScene);
const cloneClaims = () => structuredClone(R9_CORE_CLAIMS);
const cloneEvidence = () => structuredClone(R9_CORE_EVIDENCE);

function validate(scene, claims = R9_CORE_CLAIMS, evidence = R9_CORE_EVIDENCE) {
  return validateScene(scene, { claims, evidence, fileId: "drum" });
}

function assertExactBuildError(fn, expectedMessage) {
  assert.throws(fn, (err) => {
    assert.ok(
      err instanceof BuildError,
      `expected BuildError, got ${err && err.constructor ? err.constructor.name : typeof err}: ${err && err.message}`,
    );
    assert.equal(err.sceneId, "drum");
    assert.equal(err.message, expectedMessage);
    return true;
  });
}

function mutatedSceneThrows(mutate, expectedMessage, claims = R9_CORE_CLAIMS, evidence = R9_CORE_EVIDENCE) {
  const scene = cloneScene();
  mutate(scene);
  assertExactBuildError(() => validate(scene, claims, evidence), expectedMessage);
}

test("control: the unmodified deep clone of the drum scene validates", () => {
  const result = validate(cloneScene());
  assert.equal(result.claim.id, "C02-001-R9-01");
  assert.deepEqual(result.witnesses.map((w) => w.id), ["E05-SN20.7", "E05-SA1258"]);
  assert.deepEqual(result.lines.map((l) => l.id), ["peg", "hide"]);
});

test("discoverScenes on a missing directory returns []", () => {
  const missing = join(DEFAULT_ROOT, "content", "definitely-missing-scenes-dir-for-validate-branches-test");
  assert.deepEqual(discoverScenes(missing), []);
});

test("scene null is refused", () => {
  assertExactBuildError(() => validate(null), "[build-v2] drum: scene is not an object");
});

test("each required field missing is refused", () => {
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "labels", "staticFrames", "closing"]) {
    mutatedSceneThrows(
      (s) => { delete s[k]; },
      `[build-v2] drum: missing field ${k}`,
    );
  }
});

test('bad id "Drum" is refused', () => {
  mutatedSceneThrows(
    (s) => { s.id = "Drum"; },
    "[build-v2] drum: bad id Drum",
  );
});

test("an id that does not match fileId is refused", () => {
  mutatedSceneThrows(
    (s) => { s.id = "other"; },
    "[build-v2] drum: scene id other does not match its file name drum",
  );
});

test("an invite object without a string intact is refused", () => {
  mutatedSceneThrows(
    (s) => { delete s.invite.intact; },
    "[build-v2] drum: invite needs a string or {intact, cracked, patched}",
  );
});

test("closing without limits is refused", () => {
  mutatedSceneThrows(
    (s) => { delete s.closing.limits; },
    "[build-v2] drum: closing needs saw and limits",
  );
});

test('draft "yes" is refused', () => {
  mutatedSceneThrows(
    (s) => { s.draft = "yes"; },
    "[build-v2] drum: draft must be true or false",
  );
});

test("a claim id not in the registry is refused", () => {
  mutatedSceneThrows(
    (s) => { s.claim = "NO-SUCH-CLAIM"; },
    "[build-v2] drum: claim NO-SUCH-CLAIM not found in registry",
  );
});

test("a claim whose scopeStatus is not CORE is refused", () => {
  const claims = cloneClaims();
  claims.find((c) => c.id === "C02-001-R9-01").scopeStatus = "EXCLUDED";
  assertExactBuildError(
    () => validate(cloneScene(), claims, R9_CORE_EVIDENCE),
    "[build-v2] drum: claim C02-001-R9-01 scopeStatus is EXCLUDED, expected CORE",
  );
  assert.equal(R9_CORE_CLAIMS.find((c) => c.id === "C02-001-R9-01").scopeStatus, "CORE");
});

test("witnessesShown [] is refused", () => {
  mutatedSceneThrows(
    (s) => { s.witnessesShown = []; },
    "[build-v2] drum: witnessesShown is empty",
  );
});

test("a witness not in claim.witnessIds is refused", () => {
  mutatedSceneThrows(
    (s) => { s.witnessesShown = ["E08-MN61"]; },
    "[build-v2] drum: witness E08-MN61 is not in claim.witnessIds of C02-001-R9-01",
  );
});

test("a witness missing from the evidence registry is refused", () => {
  const evidence = cloneEvidence().filter((e) => e.id !== "E05-SN20.7");
  assertExactBuildError(
    () => validate(cloneScene(), R9_CORE_CLAIMS, evidence),
    "[build-v2] drum: witness E05-SN20.7 not found in evidence registry",
  );
  assert.ok(R9_CORE_EVIDENCE.some((e) => e.id === "E05-SN20.7"));
});

test("a witness whose scopeStatus is not CORE is refused", () => {
  const evidence = cloneEvidence();
  evidence.find((e) => e.id === "E05-SN20.7").scopeStatus = "EXCLUDED";
  assertExactBuildError(
    () => validate(cloneScene(), R9_CORE_CLAIMS, evidence),
    "[build-v2] drum: witness E05-SN20.7 scopeStatus is EXCLUDED, expected CORE",
  );
  assert.equal(R9_CORE_EVIDENCE.find((e) => e.id === "E05-SN20.7").scopeStatus, "CORE");
});

test("a witness without the claim in supportedClaimIds is refused", () => {
  const evidence = cloneEvidence();
  evidence.find((e) => e.id === "E05-SN20.7").supportedClaimIds = [];
  assertExactBuildError(
    () => validate(cloneScene(), R9_CORE_CLAIMS, evidence),
    "[build-v2] drum: witness E05-SN20.7 does not list C02-001-R9-01 in supportedClaimIds",
  );
  assert.deepEqual(R9_CORE_EVIDENCE.find((e) => e.id === "E05-SN20.7").supportedClaimIds, ["C02-001-R9-01"]);
});

test("a line missing material is refused", () => {
  mutatedSceneThrows(
    (s) => { delete s.lines[0].material; },
    '[build-v2] drum: line needs id, label, witness, material: {"id":"peg","label":"木楔線","witness":"E05-SN20.7"}',
  );
});

test("a line bound to a witness that is not shown is refused", () => {
  mutatedSceneThrows(
    (s) => { s.lines[0].witness = "E08-MN61"; },
    "[build-v2] drum: line peg is bound to E08-MN61, which is not shown",
  );
});

test("two lines bound to the same witness are refused", () => {
  mutatedSceneThrows(
    (s) => { s.lines[1].witness = "E05-SN20.7"; },
    "[build-v2] drum: lines peg and hide are bound to the same witness E05-SN20.7: versions must not be merged",
  );
});

test("a line whose material is absent from the witness support text is refused", () => {
  mutatedSceneThrows(
    (s) => { s.lines[0].material = "牛皮"; },
    "[build-v2] drum: line peg: witness E05-SN20.7 does not mention 「牛皮」 in its support text",
  );
});

test("a quote {claim: other id, field, witnesses} is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({
        claim: "C05-001-R9-01",
        field: "differences",
        witnesses: ["E05-SN20.7", "E05-SA1258"],
        snippet: "這些版本特有細節不能合併為共有。",
      });
    },
    "[build-v2] drum: quote claim.differences: quote claim C05-001-R9-01 is not the scene claim C02-001-R9-01",
  );
});

test("a quote {claim, field} without witnesses is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({
        claim: "C02-001-R9-01",
        field: "differences",
        snippet: "這些版本特有細節不能合併為共有。",
      });
    },
    "[build-v2] drum: quote claim.differences: a quote with a claim id must name its witnesses",
  );
});

test("a witness quote naming an unshown witness is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({ witness: "E08-MN61", field: "support", snippet: "留少水、瀉盡、倒覆、翻仰" });
    },
    "[build-v2] drum: quote E08-MN61.support: witness not shown",
  );
});

test("a claim quote naming an unshown witness in witnesses is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({
        claim: "C02-001-R9-01",
        field: "differences",
        witnesses: ["E08-MN61"],
        snippet: "這些版本特有細節不能合併為共有。",
      });
    },
    "[build-v2] drum: quote claim.differences: witness E08-MN61 not shown",
  );
});

test("a claim quote with a field outside ALLOWED_CLAIM_FIELDS is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({ witness: "claim", field: "labPresentation", snippet: "研究界線" });
    },
    "[build-v2] drum: quote claim.labPresentation: claim field not allowed on page",
  );
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({ witness: "claim", field: "scopeReason", snippet: "已實讀指定早期傳承正文" });
    },
    "[build-v2] drum: quote claim.scopeReason: claim field not allowed on page",
  );
});

test("a witness quote with a field outside ALLOWED_EVIDENCE_FIELDS is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({ witness: "E05-SN20.7", field: "shortReading", snippet: "巴利正文短引" });
    },
    "[build-v2] drum: quote E05-SN20.7.shortReading: evidence field not allowed on page",
  );
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({ witness: "E05-SN20.7", field: "url", snippet: "suttacentral.net" });
    },
    "[build-v2] drum: quote E05-SN20.7.url: evidence field not allowed on page",
  );
});

test("a quote snippet of length 1 is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({ witness: "E05-SN20.7", field: "support", snippet: "鼓" });
    },
    "[build-v2] drum: quote E05-SN20.7.support: 「鼓」 is not in the registry text",
  );
});

test("a quote with an unknown line id is refused", () => {
  mutatedSceneThrows(
    (s) => {
      s.quotes.push({ witness: "E05-SN20.7", field: "support", snippet: "敘述鼓與木楔", line: "no-such-line" });
    },
    "[build-v2] drum: quote E05-SN20.7.support: unknown line no-such-line",
  );
});

test("a staticFrame with an empty caption is refused", () => {
  mutatedSceneThrows(
    (s) => { s.staticFrames[0].caption = ""; },
    "[build-v2] drum: staticFrames need a caption",
  );
});

test("staticFrame art outside assets/v2/drum/, not .svg, or missing is refused", () => {
  for (const [art, expectedMessage] of [
    ["../x.svg", "[build-v2] drum: staticFrames art ../x.svg not found under assets/v2/drum/"],
    ["a.png", "[build-v2] drum: staticFrames art a.png not found under assets/v2/drum/"],
    ["missing.svg", "[build-v2] drum: staticFrames art missing.svg not found under assets/v2/drum/"],
    ["drum.css", "[build-v2] drum: staticFrames art drum.css not found under assets/v2/drum/"],
  ]) {
    mutatedSceneThrows(
      (s) => { s.staticFrames[0].art = art; },
      expectedMessage,
    );
  }
});
