import test from "node:test";
import assert from "node:assert/strict";
import scene from "../../../content/scenes/tracks.scene.mjs";
import { CLAIMS, R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { EVIDENCE_ITEMS, R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import { CLUES } from "../../../runtime/stages/tracks.mjs";
import { FORBIDDEN } from "./forbidden.mjs";

const claim = [...R9_CORE_CLAIMS, ...CLAIMS].find(c => c.id === "C00-007-R9-01");
const ev = id => [...R9_CORE_EVIDENCE, ...EVIDENCE_ITEMS].find(e => e.id === id);

function ourText() {
  const out = [];
  const walk = (v, path) => {
    if (typeof v === "string") out.push([path, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, path + "[" + i + "]"));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? path + "." + k : k);
  };
  walk({ invite: scene.invite, verbLabel: scene.verbLabel, labels: scene.labels, staticFrames: scene.staticFrames, saw: scene.closing.saw, ui: scene.ui }, "");
  return out;
}

test("scene header matches the contract and the claim", () => {
  assert.equal(scene.id, "tracks");
  assert.equal(scene.claim, "C00-007-R9-01");
  assert.ok(claim, "claim exists in registry");
  assert.equal(claim.scopeStatus, "CORE");
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.ok(scene.labels.includes("示意模型") && scene.labels.includes("藝術重建") && scene.labels.includes("現代改編／示意"));
  assert.deepEqual(scene.related, [], "no cross reference to any other story (especially not the blind-men one)");
});

test("witnesses are CORE and list the claim", () => {
  for (const id of scene.witnessesShown) {
    const e = ev(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(scene.claim), id);
  }
});

test("every evidence quote is literally in the named registry field", () => {
  assert.ok(scene.quotes.length >= 6);
  for (const q of scene.quotes) {
    const e = ev(q.witness);
    assert.ok(e, q.witness);
    assert.ok(["title", "locator", "support", "independence", "shortReading"].includes(q.field), q.field);
    assert.equal(typeof e[q.field], "string");
    assert.ok(e[q.field].includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
  }
});

test("every claim-field quote is literally in the claim field; limits are the registry text", () => {
  for (const q of scene.claimQuotes) {
    assert.ok(["statement", "story", "differences", "limitations"].includes(q.field), q.field);
    assert.ok(claim[q.field].includes(q.snippet), `${q.field} lacks: ${q.snippet}`);
    for (const w of q.witnesses) assert.ok(claim.witnessIds.includes(w));
  }
  assert.equal(scene.closing.limits, claim.limitations, "closing.limits must be the registry limitations literally");
});

test("the differing details of the two witnesses stay separate", () => {
  const mn = scene.claimQuotes.find(q => q.snippet.startsWith("MN27:10.1"));
  const ma = scene.claimQuotes.find(q => q.snippet.startsWith("MA146 T01.656c12"));
  assert.deepEqual(mn.witnesses, ["E00-MN27"]);
  assert.deepEqual(ma.witnesses, ["E00-MA146"]);
  // only the footprint is shared; the three marks are MN27's item list
  const byId = Object.fromEntries(CLUES.map(c => [c.id, c.witnesses]));
  assert.deepEqual(byId.prints, ["E00-MN27", "E00-MA146"]);
  for (const id of ["scrape", "tusk", "branch"]) assert.deepEqual(byId[id], ["E00-MN27"], id);
  // clue names are exactly the registry's words
  assert.equal(scene.ui.clues.prints.name, "大足跡");
  for (const [id, word] of [["scrape", "高處摩擦"], ["tusk", "牙痕"], ["branch", "折枝"]]) {
    assert.equal(scene.ui.clues[id].name, word);
    assert.ok(claim.differences.includes(word), word);
  }
  assert.ok(claim.differences.includes("大足跡"));
});

test("the tracker never concludes: every clue stays 還不能確定, with the registry's reason", () => {
  assert.equal(scene.ui.sure, "還不能確定");
  assert.ok(scene.claimQuotes.some(q => q.snippet === "線索不等於最後確認"));
  assert.ok(scene.claimQuotes.some(q => q.snippet.includes("其他母象也可能留下這些痕跡")));
  assert.ok(scene.claimQuotes.some(q => q.snippet === "須繼續觀察直到親見大象"));
  for (const f of scene.staticFrames.slice(1, 3)) assert.ok(f.caption.includes("還不能確定"), f.caption);
});

test("our own text is labeled modern adaptation and contains no forbidden terms", () => {
  for (const f of scene.staticFrames) assert.ok(f.caption.startsWith("現代改編／示意"), f.caption);
  for (const [path, text] of ourText()) {
    if (path === "labels[2]") continue;
    for (const re of FORBIDDEN) assert.ok(!re.test(text), `${path}: "${text}" matches ${re}`);
  }
  for (const c of Object.values(scene.ui.captions)) assert.ok(c.startsWith("現代改編／示意"), c);
  for (const c of Object.values(scene.ui.clues)) assert.ok(c.inspect.startsWith("現代改編／示意"), c.inspect);
});

// Place / name / number detection for OUR text. Anything that looks like a named place, a titled person
// or a counted quantity must literally occur in this claim's registry text; nothing is whitelisted by hand.
export function inventedDetails(text, registryText) {
  const out = [];
  for (const m of text.matchAll(/[\u4e00-\u9fff]{2,4}(?:國|城|山|河|園|寺|村|邑|池|精舍)/g)) if (!registryText.includes(m[0])) out.push(m[0]);
  for (const m of text.matchAll(/[\u4e00-\u9fff]{1,3}(?:比丘|婆羅門|國王|長者|異學|居士|尊者)/g)) if (!registryText.includes(m[0])) out.push(m[0]);
  for (const m of text.matchAll(/[二三四五六七八九十百千萬][個位次天里年歲人頭條根座道]/g)) if (!registryText.includes(m[0])) out.push(m[0]);
  return out;
}
export function mergesWitnesses(text) {
  // a sentence that credits BOTH transmissions with the mark list (or the other way round) merges two witnesses
  return /(兩本|兩個傳承|兩份|雙方|漢巴|巴漢).{0,12}(列舉|逐項|高處摩擦|牙痕|折枝)/.test(text) || /(列舉|逐項|高處摩擦|牙痕|折枝).{0,12}(兩本都|兩本皆|兩本均)/.test(text);
}
const registryText = () => [claim.statement, claim.story, claim.differences, claim.limitations,
  ...claim.witnessIds.flatMap(id => ["title", "locator", "support", "independence", "shortReading"].map(f => ev(id)[f] || ""))].join("\n");

test("no invented names, places or counts: every such detail in our text occurs in this claim's registry text", () => {
  const reg = registryText();
  for (const [path, text] of ourText()) assert.deepEqual(inventedDetails(text, reg), [], `${path}: ${text}`);
  // negative controls: the detector really fires
  assert.ok(inventedDetails("追象者走到祇樹給孤獨園", reg).length > 0);
  assert.ok(inventedDetails("三位比丘走過來", reg).length > 0 || inventedDetails("他走了四天", reg).length > 0);
  assert.ok(inventedDetails("一位國王在舍衛國", reg).length > 0);
});

test("our text never merges the two witnesses' differing details", () => {
  for (const [path, text] of ourText()) assert.ok(!mergesWitnesses(text), `${path}: ${text}`);
  assert.ok(mergesWitnesses("兩本都有列舉高處摩擦、牙痕、折枝"), "negative control: the bad sentence is caught");
  assert.ok(mergesWitnesses("高處摩擦、牙痕兩本均有"), "negative control 2");
  // every static frame that mentions the marks says they are the Pali (MN27) list
  for (const f of scene.staticFrames) if (/高處|牙痕|折枝|摩擦/.test(f.caption)) assert.ok(f.caption.includes("巴利本"), f.caption);
});

test("all three marks are described as high up; nothing sits at the roadside", () => {
  const texts = ourText().map(([, t]) => t);
  assert.ok(!texts.some(t => t.includes("路邊")), "no 路邊 anywhere");
  for (const id of ["scrape", "tusk", "branch"]) assert.ok(scene.ui.clues[id].inspect.includes("高處"), id);
  assert.ok(scene.staticFrames[2].caption.includes("高處"));
});

test("the opening line is the scene invite and the closing 'saw' does not claim a head-shake that may not have happened", () => {
  assert.ok(scene.ui.captions.start.includes(scene.invite));
  assert.ok(!scene.closing.saw.includes("搖頭"));
  assert.ok(scene.ui.sawTried.includes("搖搖頭"));
});

test("static frames and closing carry the required three headings and no-JS storyboard", () => {
  assert.ok(scene.staticFrames.length >= 3);
  assert.deepEqual(scene.ui.closingHeadings, { saw: "你看到的", scripture: "經文說的", limits: "模型的限制" });
  assert.ok(scene.invite && scene.verbLabel === "再往前看");
});

test("modern framing labels: elephant caption, summary label and endpoint clause are present", () => {
  assert.ok(scene.ui.seenCaption.startsWith("現代改編／示意"), scene.ui.seenCaption);
  assert.equal(scene.ui.summaryLabel, "登錄摘要，不是經文原句");
  const endpoint = scene.claimQuotes.find(q => q.snippet === "四禪也不是修行終點");
  assert.ok(endpoint, "the statement's second clause is quoted");
  assert.deepEqual(endpoint.witnesses, ["E00-MN27", "E00-MA146"]);
  assert.ok(claim.statement.includes(endpoint.snippet));
});

test("the three Pali-list marks are tagged in captions and aria labels; the shared footprint is not", () => {
  for (const id of ["scrape", "tusk", "branch"]) {
    assert.ok(scene.ui.clues[id].inspect.includes("巴利本列舉"), id);
    assert.ok(scene.ui.clues[id].aria.includes("巴利本列舉"), id);
  }
  assert.ok(!scene.ui.clues.prints.inspect.includes("巴利本列舉"));
  assert.ok(!scene.ui.clues.prints.aria.includes("巴利本列舉"));
});

test("view handles the lifecycle comfort object and renders the separate-witnesses note", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/tracks.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes("ctx.comfort === true || ctx.comfort?.on === true"), "comfort object shape, like elephant.view");
  assert.ok(src.includes("U.separateNote"), "separateNote is rendered, not just defined");
  assert.ok(src.includes("tk-comfort"), "ctx-only comfort sizing class is toggled");
});

test("view source has no tracking, scoring or network vocabulary", async () => {
  const { readFileSync } = await import("node:fs");
  for (const f of ["runtime/stages/tracks.view.mjs", "runtime/stages/tracks.mjs", "runtime/stages/tracks.art.mjs", "assets/v2/tracks/tracks.style.mjs"]) {
    const src = readFileSync(new URL("../../../" + f, import.meta.url), "utf8");
    for (const bad of ["fetch(", "XMLHttpRequest", "sendBeacon", "localStorage", "sessionStorage", "Math.random", "setInterval", "WebSocket", "indexedDB", "document.cookie"]) {
      assert.ok(!src.includes(bad), f + " uses " + bad);
    }
  }
});

test("T30/T31: each closing support item itself labels the summary field and keeps title+locator and the exact snippet", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/tracks.view.mjs", import.meta.url), "utf8");
  const supLine = src.split("\n").find(l => l.includes("const sup ="));
  assert.ok(supLine, "closing support renderer exists");
  assert.ok(supLine.includes("witnessLine(id)"), "same <li> carries title+locator via witnessLine");
  assert.ok(supLine.includes("U.summaryLabel"), "same <li> carries the summary-not-scripture label");
  assert.ok(supLine.includes("（support）"), "same <li> names the support field");
  assert.ok(supLine.includes('data-literal="support"'), "snippet span kept intact inside the labelled item");
  assert.ok(supLine.indexOf("U.summaryLabel") < supLine.indexOf('data-literal="support"'), "label precedes the snippet in the same item");
  assert.equal(scene.quotes.find(q => q.witness === "E00-MN27" && q.field === "support").snippet, "論士、象跡、戒定與漏盡。");
  assert.equal(scene.quotes.find(q => q.witness === "E00-MA146" && q.field === "support").snippet, "論士、三類母象及親見、戒定與漏盡。");
});

test("T32: independence is cited as evidence, never as a claim field the claim does not have", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/tracks.view.mjs", import.meta.url), "utf8");
  assert.equal(claim.independence, undefined, "C00-007-R9-01 has no independence field to cite");
  const ind = scene.quotes.find(q => q.field === "independence");
  assert.deepEqual({ witness: ind.witness, snippet: ind.snippet }, { witness: "E00-MN27", snippet: "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。" });
  assert.ok(src.includes("證據 ${q.witness}（${q.field}）"), "evidence branch names witness+field");
  assert.ok(src.includes("citeLine(independenceQuote)"), "closing cites the evidence quote object itself");
  assert.ok(!src.includes('citeLine({ field: "independence"'), "no fabricated claim-style independence citation");
});

test("T33: the thought bubble visibly labels modern adaptation and the held sound carries the label", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/tracks.view.mjs", import.meta.url), "utf8");
  assert.equal(scene.ui.thoughtLabel, "追象者的想法（現代改編／示意）");
  assert.ok(scene.ui.heldSound.includes("現代改編／示意"), "held sound is labelled: " + scene.ui.heldSound);
  assert.ok(scene.ui.heldSound.includes("搖頭時衣料的聲音"), "held sound text preserved: " + scene.ui.heldSound);
  const bubble = src.slice(src.indexOf("data-bubble"), src.indexOf("data-thought></p>"));
  assert.ok(bubble.includes("data-thought-label"), "visible thought-label element inside the bubble block");
  assert.ok(bubble.includes("${esc(U.thoughtLabel)}"), "bubble label renders the full modern-adaptation thoughtLabel, not aria-only");
  assert.ok(!/data-thought-label[^>]*\bhidden\b/.test(bubble), "thought label is not hidden");
});

test("static (no-JS) renderScene: support/independence blockquotes carry summary label and locator in the same block", async () => {
  const build = await import("../../../scripts/build-v2.mjs");
  const reg = await build.loadRegistry();
  const v = build.validateScene(scene, { claims: reg.claims, evidence: reg.evidence });
  const html = build.renderScene(scene, v, {});
  const blocks = html.match(/<blockquote class="reg"[\s\S]*?<\/blockquote>/g) || [];
  const cases = [
    ["論士、象跡、戒定與漏盡。", "MN27:2–27"],
    ["論士、三類母象及親見、戒定與漏盡。", "T01 no.26, 656a14–658a28"],
    ["兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。", "MN27:2–27"]
  ];
  for (const [snippet, locator] of cases) {
    const b = blocks.find(x => x.includes(snippet));
    assert.ok(b, "static blockquote for: " + snippet);
    assert.ok(b.includes("登錄摘要，不是經文原句"), "static block labels summary: " + snippet);
    assert.ok(b.includes(locator), "static block carries locator " + locator + ": " + snippet);
  }
});
