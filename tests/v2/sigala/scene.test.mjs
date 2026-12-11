import test from "node:test";
import assert from "node:assert/strict";
import scene, { duties, extras, relationLabels, text } from "../../../content/scenes/sigala.scene.mjs";
import { KEYS, WITNESSES } from "../../../runtime/stages/sigala.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C15-001-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const rowOf = (witness, key) => evidence(witness).sixDirections.rows.find((r) => r.key === key);

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, closing, witnessesShown, claim: c, id, related, title, ...rest } = scene;
  return strings({ ...rest, saw: closing.saw }).concat(strings(text));
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E22-DN31", "E22-DA16", "E22-MA135"]);
  assert.deepEqual([...scene.witnessesShown], [...WITNESSES]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema; the verb is 禮 from the story itself", () => {
  assert.equal(scene.id, "sigala");
  assert.ok(claim.statement.includes(scene.title), "title is a literal phrase of the registry statement");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "禮");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every quote snippet occurs literally in the named registry field of a shown witness", () => {
  assert.ok(scene.quotes.length >= 3);
  const seen = new Set();
  for (const q of scene.quotes) {
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    assert.ok(EVIDENCE_FIELDS.includes(q.field), q.field);
    const value = evidence(q.witness)[q.field];
    assert.equal(typeof value, "string");
    assert.ok(q.snippet.length >= 6, "snippet is not trivial");
    assert.ok(value.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
    seen.add(q.witness);
  }
  assert.equal(seen.size, 3, "all three witnesses are quoted");
});

test("negative: a quote bound to the wrong witness fails the literal-substring check", () => {
  // Each snippet must be exclusive to its own witness: rebinding it to any other witness must fail.
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown) {
      if (other === q.witness) continue;
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
    }
  }
  // And a changed snippet must fail against its own witness.
  const q = scene.quotes[0];
  const altered = q.snippet.replace("清晨", "深夜");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

test("duties: every witness and relationship is present exactly once, copied from that witness's registry rows", () => {
  assert.equal(duties.length, 18, "three witnesses x six relationships");
  const seen = new Set();
  for (const d of duties) {
    const tag = `${d.witness}/${d.key}`;
    assert.ok(WITNESSES.includes(d.witness), tag);
    assert.ok(KEYS.includes(d.key), tag);
    assert.ok(!seen.has(tag), "duplicate duty row " + tag);
    seen.add(tag);
    const row = rowOf(d.witness, d.key);
    assert.ok(row, "registry row exists for " + tag);
    assert.equal(d.direction, row.direction, tag + " direction");
    assert.equal(d.locator, row.locator, tag + " locator");
    assert.deepEqual(d.texts, row.texts, tag + " both duty texts, verbatim and in order");
  }
  assert.equal(seen.size, 18);
  for (const d of duties) {
    const mine = duties.filter((x) => x.witness === d.witness);
    assert.deepEqual(mine.map((x) => x.key), [...KEYS], d.witness + " rows follow the claim's six-relationship order");
  }
});

test("negative: a duty text bound to the wrong witness (or wrong relationship) fails", () => {
  for (const d of duties) {
    for (const other of WITNESSES) {
      if (other === d.witness) continue;
      const otherTexts = rowOf(other, d.key).texts;
      for (const t of d.texts) {
        assert.ok(!otherTexts.includes(t), `${d.witness}/${d.key} text must not be ${other}'s text: ${t}`);
        assert.ok(!otherTexts.join("").includes(t), `${d.witness}/${d.key} text must not hide inside ${other}'s row: ${t}`);
      }
    }
  }
  // The swapped pair, explicitly: DN31 puts 親友 north and 工作關係 below; MA135 swaps them.
  const dnFriend = duties.find((d) => d.witness === "E22-DN31" && d.key === "friend");
  const maFriend = rowOf("E22-MA135", "friend");
  assert.ok(!maFriend.texts.includes(dnFriend.texts[0]));
  assert.ok(!maFriend.texts.join("").includes(dnFriend.texts[1]));
});

test("directions stay per-witness: MA135 swaps 北方/下方 for friend/worker and is never merged with the other two", () => {
  const dir = (w, k) => duties.find((d) => d.witness === w && d.key === k).direction;
  const regDir = (w, k) => rowOf(w, k).direction;
  for (const w of WITNESSES) for (const k of KEYS) assert.equal(dir(w, k), regDir(w, k), `${w}/${k}`);
  assert.equal(dir("E22-DN31", "friend"), "北方");
  assert.equal(dir("E22-DN31", "worker"), "下方");
  assert.equal(dir("E22-DA16", "friend"), "北方");
  assert.equal(dir("E22-DA16", "worker"), "下方");
  assert.equal(dir("E22-MA135", "friend"), "下方");
  assert.equal(dir("E22-MA135", "worker"), "北方");
});

test("relation labels equal the claim's sixDirectionRows labels, key for key", () => {
  assert.deepEqual(claim.sixDirectionRows.map((r) => r.key), [...KEYS]);
  for (const r of claim.sixDirectionRows) assert.equal(relationLabels[r.key], r.label, r.key);
  assert.deepEqual(Object.keys(relationLabels).sort(), [...KEYS].sort());
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

const FORBIDDEN = ["分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "功德", "福報", "獎勵", "答對", "正確答案", "解鎖", "隨機", "抽獎", "過關", "通關"];
test("modern adaptation text has no points, badges, timers, rewards or single-correct-answer wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "答對可以得到徽章和功德點數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or invented names beyond the registry (title is a registry phrase)", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛陀", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
  assert.ok(claim.statement.includes(scene.title));
});

test("every static caption is either a literal registry substring or is labelled 示意", () => {
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations, ...scene.witnessesShown.flatMap((id) => EVIDENCE_FIELDS.map((f) => evidence(id)[f] || ""))];
  for (const { caption } of scene.staticFrames) {
    const literal = registryText.some((t) => t.includes(caption));
    assert.ok(literal || caption.includes("示意"), "unlabelled non-registry caption: " + caption);
  }
  assert.ok(scene.labels.includes("現代改編"));
  assert.equal(text.tag, "現代改編／示意");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "佛陀告訴善生：所有人必須先行禮才能得到財富。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
  assert.ok(!adaptationStrings().some((s) => s.includes("告訴")));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("見下方出處"));
  assert.ok(last.includes("（登錄摘要，非經文逐字）"));
});

test("scene has no executable parts besides the view text formatters", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});
