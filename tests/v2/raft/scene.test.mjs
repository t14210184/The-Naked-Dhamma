import test from "node:test";
import assert from "node:assert/strict";
import scene from "../../../content/scenes/raft.scene.mjs";
import * as T from "../../../runtime/stages/raft.text.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import { validateScene, renderScene, loadRegistry, DEFAULT_ROOT } from "../../../scripts/build-v2.mjs";
import { readFileSync } from "node:fs";
import { normaliseComfort, locatorOrPending, LOCATOR_PENDING } from "../../../runtime/stages/raft.view.mjs";

const claim = R9_CORE_CLAIMS.find(c => c.id === "C00-004-R9-01");
const ev = id => R9_CORE_EVIDENCE.find(e => e.id === id);
const buildReg = await loadRegistry(DEFAULT_ROOT);

test("claim and witnesses exist, are CORE, and the witnesses support the claim", () => {
  assert.ok(claim);
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.equal(scene.id, "raft");
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  for (const w of scene.witnessesShown) {
    const e = ev(w);
    assert.ok(e, w);
    assert.equal(e.scopeStatus, "CORE");
    assert.ok(e.supportedClaimIds.includes(claim.id), w + " lists the claim in supportedClaimIds");
    assert.ok(claim.witnessIds.includes(w));
  }
});

test("scene schema (contract)", () => {
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.ok(scene.invite.length > 10 && scene.verbLabel.length > 1);
  assert.ok(scene.staticFrames.length >= 5 && scene.staticFrames.every(f => typeof f.caption === "string" && f.caption.includes("現代改編／示意")));
  assert.ok(scene.labels.includes("示意模型") && scene.labels.includes("藝術重建") && scene.labels.includes("現代改編／示意"));
  assert.ok(scene.closing.saw && scene.closing.limits);
  assert.ok(Array.isArray(scene.related));
});

test("every quote snippet is a literal substring of the named registry field", () => {
  assert.ok(scene.quotes.length >= 5);
  for (const q of scene.quotes) {
    assert.ok(q.snippet.length >= 4, "snippet not trivial");
    if (q.claim) {
      assert.equal(q.claim, claim.id);
      assert.ok(["statement", "story", "differences", "limitations", "labPresentation"].includes(q.field), q.field);
      assert.ok(typeof claim[q.field] === "string" && claim[q.field].includes(q.snippet), q.field + ": " + q.snippet);
      for (const w of q.witnesses) assert.ok(claim.witnessIds.includes(w));
    } else {
      assert.ok(scene.witnessesShown.includes(q.witness));
      assert.ok(["title", "locator", "support", "independence", "shortReading"].includes(q.field), q.field);
      const e = ev(q.witness);
      assert.ok(typeof e[q.field] === "string" && e[q.field].includes(q.snippet), q.witness + " " + q.field + ": " + q.snippet);
    }
  }
});

test("witnessCards equal the registry fields literally (no paraphrase)", () => {
  assert.deepEqual(scene.witnessCards.map(c => c.id), [...scene.witnessesShown]);
  for (const c of scene.witnessCards) {
    const e = ev(c.id);
    for (const f of ["title", "locator", "independence", "url"]) assert.equal(c[f], e[f], c.id + "." + f);
  }
});

test("the limitation sentences about abandoning the raft are shown literally", () => {
  const lim = scene.quotes.find(q => q.role === "limit");
  assert.ok(lim);
  assert.ok(lim.snippet.includes("筏譬不鼓勵尚未理解、尚未渡越就棄置方法"));
  assert.ok(lim.snippet.includes("虛構渡河模型不是水域安全指南"));
  assert.ok(claim.limitations.includes(lim.snippet));
});

function allText() {
  const out = [];
  const walk = v => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(scene);
  walk(T.BUTTONS); walk(T.GROUPS); walk(T.ARIA.stage); walk(T.LABEL_MODERN);
  return out;
}
const literal = new Set();
scene.quotes.forEach(q => literal.add(q.snippet));
scene.witnessCards.forEach(c => ["title", "locator", "independence", "url"].forEach(f => literal.add(c[f])));
const own = () => allText().filter(t => !literal.has(t) && /[\u3400-\u9fff]/.test(t));

test("forbidden terms are absent from all scene text (own text and literal text)", () => {
  const forbidden = /分數|得分|積分|扣分|星等|星星|徽章|成就|排行|排名|計時|倒數|限時|連勝|每日|獎勵|抽獎|隨機|正確答案|答對|答錯|選錯|做錯|過關|通關|勝利|失敗|溺|沉沒|淹沒|生命值|危險度|功德|捐|救生/;
  for (const t of allText()) assert.ok(!forbidden.test(t), t);
});

test("own text adds no scripture facts: no digits, no invented names, places or dialogue marks", () => {
  for (const t of own()) {
    assert.ok(!/[0-9０-９]/.test(t), "no digits in own text: " + t);
    assert.ok(!/[「」『』“”]/.test(t.replace(/「現代改編／示意」/g, "")), "no dialogue quotes in own text: " + t);
    assert.ok(!/阿梨吒|佛陀|世尊|比丘|眾比丘/.test(t), "own text names no scripture people: " + t);
  }
  // modern adaptation must be visibly labeled where it is long form
  assert.ok(scene.closing.saw.length > 20);
});

test("abandoning-early is not offered anywhere in the UI text", () => {
  const ui = JSON.stringify([T.BUTTONS, T.GROUPS]);
  assert.ok(!/丟|拋|扔|棄/.test(ui), ui);
  // set-down vocabulary only appears together with the far shore (view only shows it in phase "shore")
  for (const k of ["head", "shoulder", "shore", "water"]) assert.ok(T.BUTTONS[k]);
});

test("snake parable stays out of the interactive scene text", () => {
  const interactive = JSON.stringify([T.BUTTONS, T.GROUPS, T.ARIA.stage, T.LABEL_MODERN]);
  assert.ok(!/蛇|咬|抓蛇|捉蛇/.test(interactive), interactive);
});

test("snake quotes: five roles with exact field and snippet, each a literal substring of the registry claim field", () => {
  const expected = [
    { role: "snake", field: "story", snippet: "並以抓蛇作譬：求蛇者理解方法錯誤，反遭咬傷；另一人懂得方法，結果不同。" },
    { role: "snakePoint", field: "story", snippet: "學法若只求駁倒別人、不理解文義，可能徒受苦惱；善於理解才達到學法目的。" },
    { role: "snakeAsk", field: "story", snippet: "遇到不懂的教說，要向佛陀或有能力的同行者請教。" },
    { role: "snakeDiffers", field: "differences", snippet: "MN 22:10–12為九類教法，MA 200 T01.764a10–b18列十二類；蛇的工具及錯抓部位不同。" },
    { role: "snakeLimit", field: "limitations", snippet: "蛇譬是古經中正確理解教法的比方，絕非接觸或捕捉活蛇的操作教學。" }
  ];
  for (const e of expected) {
    const q = scene.quotes.find(x => x.role === e.role);
    assert.ok(q, e.role);
    assert.equal(q.claim, claim.id);
    assert.deepEqual([...q.witnesses].sort(), ["E00-MA200", "E00-MN22"]);
    assert.equal(q.field, e.field, e.role);
    assert.equal(q.snippet, e.snippet, e.role);
    assert.ok(typeof claim[q.field] === "string" && claim[q.field].includes(q.snippet), e.role + ": " + q.snippet);
  }
  assert.ok(scene.quotes.findIndex(q => q.role === "snakeLimit") < scene.quotes.findIndex(q => q.role === "setup"));
});

test("snake is observational only: first static frame mentions grabbing a snake and no catching instructions appear elsewhere", () => {
  assert.ok(scene.staticFrames[0].caption.includes("抓蛇"), scene.staticFrames[0].caption);
  const limitQ = scene.quotes.find(q => q.role === "snakeLimit");
  assert.ok(limitQ);
  const allowed = [limitQ.snippet, "不示範任何接觸或捕捉蛇的動作"];
  for (const t of allText()) {
    let s = t;
    for (const a of allowed) s = s.split(a).join("");
    assert.ok(!/抓住|捕捉/.test(s), t);
  }
});

test("closing limits states that letting go of the raft means not clinging after reaching the far shore", () => {
  assert.ok(scene.closing.limits.includes("放下筏是指上岸以後不執取渡河的工具，不是在還沒理解、還沒渡過之前就丟掉教法。"));
});

test("negative control: altering the snakeDiffers snippet by one character breaks the literal substring check", () => {
  const orig = scene.quotes.find(q => q.role === "snakeDiffers");
  assert.ok(orig);
  const copy = JSON.parse(JSON.stringify(scene));
  const copied = copy.quotes.find(q => q.role === "snakeDiffers");
  assert.ok(copied);
  const altered = copied.snippet.replace("九", "十");
  assert.notEqual(altered, copied.snippet);
  copied.snippet = altered;
  assert.ok(!claim[copied.field].includes(copied.snippet), copied.snippet);
  assert.ok(claim[orig.field].includes(orig.snippet));
});

test("scripture-like claims on screen are labeled modern: static frames and limits state the model is not a safety guide", () => {
  assert.ok(scene.closing.limits.includes("不是水域安全指南"));
  assert.ok(scene.closing.limits.includes("現代設計"));
});

test("no-JS static page carries story frames and both sources (renderScene)", () => {
  const escH = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const firstPara = t => String(t).split("\n").map(s => s.trim()).filter(Boolean)[0] || "";
  const v = validateScene(scene, { claims: buildReg.claims, evidence: buildReg.evidence, root: DEFAULT_ROOT, fileId: scene.id });
  const html = renderScene(scene, v, { root: DEFAULT_ROOT });
  for (const f of scene.staticFrames) assert.ok(html.includes(escH(f.caption)), f.caption.slice(0, 20));
  assert.ok(firstPara(v.claim.story).length > 0 && html.includes(escH(firstPara(v.claim.story))), "story section present without JS");
  assert.ok(html.includes(escH(firstPara(scene.closing.limits))), "closing limits present without JS");
  assert.deepEqual(v.witnesses.map(w => w.id), [...scene.witnessesShown]);
  for (const w of v.witnesses) {
    assert.ok(html.includes(escH(w.title)), w.id + " title");
    assert.ok(html.includes(escH(w.locator)), w.id + " locator");
    assert.ok(html.includes(escH(w.support)), w.id + " support");
    assert.ok(html.includes('href="' + escH(w.url) + '"'), w.id + " url");
  }
});

test("normaliseComfort: boolean passes through, object means !!on", () => {
  assert.equal(normaliseComfort(true), true);
  assert.equal(normaliseComfort(false), false);
  assert.equal(normaliseComfort({ on: true }), true);
  assert.equal(normaliseComfort({ on: false }), false);
  assert.equal(normaliseComfort({ on: 1 }), true);
  assert.equal(normaliseComfort({ on: 0 }), false);
  assert.equal(normaliseComfort({}), false);
  assert.equal(normaliseComfort(undefined), false);
  assert.equal(normaliseComfort(null), false);
});

test("locatorOrPending: present locators are kept verbatim, missing ones show 段落定位待核", () => {
  assert.equal(LOCATOR_PENDING, "段落定位待核");
  assert.equal(locatorOrPending("MN 22:2–12、13.1–26、14.1"), "MN 22:2–12、13.1–26、14.1");
  assert.equal(locatorOrPending(""), "段落定位待核");
  assert.equal(locatorOrPending(undefined), "段落定位待核");
  assert.equal(locatorOrPending(null), "段落定位待核");
  for (const c of scene.witnessCards) assert.equal(locatorOrPending(c.locator), ev(c.id).locator, c.id);
});

test("comfort from ctx enlarges controls and stops motion without the html.comfort class", () => {
  const src = readFileSync(new URL("../../../runtime/stages/raft.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes("normaliseComfort(ctx.comfort)"), "ctx.comfort is normalised in the view");
  assert.ok(src.includes('root.classList.add("raft-comfort")'), "comfort adds raft-comfort at mount");
  assert.ok(src.includes('root.classList.toggle("raft-comfort", comfortOn())'), "comfort class stays in sync on render");
  assert.ok(src.includes("const noMotion = () => ctx.reducedMotion || comfortOn()"), "motion stops on ctx comfort alone");
  assert.match(src, /\.raft-root\.raft-comfort \.raft-btn\{min-height:56px;min-width:56px/, "raft-btn >=56px under raft-comfort");
  assert.match(src, /\.raft-root\.raft-comfort \.raft-hit\{width:64px;height:56px;min-width:56px;min-height:56px/, "raft-hit >=56px under raft-comfort");
  assert.match(src, /\.raft-root\.raft-comfort[^\n]*\{animation:none!important;transition:none!important\}/, "raft-comfort stops animation/transition");
});

test("T03/T18: closing saw is visibly labeled modern in scene data and in the interactive closing block", () => {
  assert.ok(scene.closing.saw.includes("這是模型裡的畫面，不是處罰。"), "static saw keeps its model phrase");
  assert.ok(scene.closing.saw.includes("現代改編／示意"), "static saw itself carries the modern label");
  const src = readFileSync(new URL("../../../runtime/stages/raft.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes('<div class="raft-col" data-col="saw"><h3>你看到的</h3><p class="raft-cite">現代改編／示意</p><p data-role="saw"></p></div>'), "interactive saw column shows a visible 現代改編／示意 label in the same block as sawFor");
});

test("T14/T15: interactive support snippets stay verbatim but share their block with field, summary disclaimer and each locator", () => {
  const src = readFileSync(new URL("../../../runtime/stages/raft.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes("登錄摘要，不是經文原句｜登錄摘要，非經文逐字（證據欄 support）｜"), "support line labels registry field support and summary-not-scripture");
  assert.ok(src.includes('sup("E00-MN22").snippet') && src.includes('sup("E00-MA200").snippet'), "original support snippets are still rendered");
  assert.ok(src.includes("locatorOrPending(mn.locator)") && src.includes("locatorOrPending(ma.locator)"), "each witness locator is shown in the same support block");
  // snippet text itself is unchanged and still a literal substring of its registry support field
  for (const q of scene.quotes.filter(x => x.field === "support")) assert.ok(ev(q.witness).support.includes(q.snippet), q.witness + " snippet unchanged");
});

test("T16: sound captions carry the modern label in toneFor and in the view sound block", () => {
  const mjs = readFileSync(new URL("../../../runtime/stages/raft.mjs", import.meta.url), "utf8");
  for (const core of ["草木被拾起", "繩子勒緊的一聲輕響", "筏滑進水裡的聲音", "筏碰到水面又回來了", "水被撥開的輕輕水聲", "筏壓上來", "輕輕放下的一聲"])
    assert.ok(mjs.includes("現代改編／示意：") && mjs.includes(core), core + " caption keeps its original wording under the label");
  const src = readFileSync(new URL("../../../runtime/stages/raft.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes('startsWith("現代改編／示意")'), "view sound block ensures the visible 現代改編／示意 label");
});

test("T03/T14/T15 static page: saw column and support blockquotes carry visible labels with locators (renderScene)", () => {
  const escH = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const v = validateScene(scene, { claims: buildReg.claims, evidence: buildReg.evidence, root: DEFAULT_ROOT, fileId: scene.id });
  const html = renderScene(scene, v, { root: DEFAULT_ROOT });
  const sawCol = html.match(/<div class="col" data-col="saw">[\s\S]*?<\/div>/)?.[0] || "";
  assert.ok(sawCol.includes("現代改編／示意") && sawCol.includes(escH(scene.closing.saw)), "static saw column labels modern adaptation in the same block");
  const blockquotes = html.match(/<blockquote class="reg"[\s\S]*?<\/blockquote>/g) || [];
  for (const q of scene.quotes.filter(x => x.field === "support")) {
    const bq = blockquotes.find(b => b.includes(escH(q.snippet)));
    assert.ok(bq, q.witness + " support blockquote present in static html");
    assert.ok(bq.includes("登錄摘要，不是經文原句"), q.witness + " static blockquote labels summary-not-scripture");
    assert.ok(bq.includes(escH(ev(q.witness).title)) && bq.includes(escH(ev(q.witness).locator)), q.witness + " static blockquote shows title and locator in the same block");
  }
});

test("snake/shore/differs/limit citations show both precise witness locators, never a title-only cite", () => {
  const src = readFileSync(new URL("../../../runtime/stages/raft.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes("locatorOrPending(mn.locator)"), "MN locator via locatorOrPending");
  assert.ok(src.includes("locatorOrPending(ma.locator)"), "MA locator via locatorOrPending");
  assert.ok((src.split("citeBoth()").length - 1) >= 8, "snake, shore, differs and limit cites all use citeBoth");
  assert.ok(!src.includes("／${esc(ma.title)}</cite>"), "no title-only cite remains");
  for (const c of scene.witnessCards) {
    assert.ok(c.locator.length > 5, c.id + " locator present in scene data");
    assert.ok(ev(c.id).locator.includes(c.locator), c.id + " locator is registry-verbatim");
  }
});
