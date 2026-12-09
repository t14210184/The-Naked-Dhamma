import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene from "../../../content/scenes/elephant.scene.mjs";
import { PARTS, WITNESSES, MODEL_NOTE, locatorLabel, LOCATOR_PENDING } from "../../../runtime/stages/elephant.data.mjs";
import { stageSvg, PART_DRAW_ORDER } from "../../../runtime/stages/elephant.art.mjs";
import { CLAIMS, R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { EVIDENCE_ITEMS, R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import { validateScene, renderScene, loadRegistry, DEFAULT_ROOT } from "../../../scripts/build-v2.mjs";

const buildReg = await loadRegistry(DEFAULT_ROOT);
const claim = [...CLAIMS, ...R9_CORE_CLAIMS].find(c => c.id === "C00-010-R9-01");
const evidence = id => [...EVIDENCE_ITEMS, ...R9_CORE_EVIDENCE].find(e => e.id === id);
const ALLOWED_EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading", "url"];
const ALLOWED_CLAIM_FIELDS = ["statement", "story", "differences", "limitations", "labPresentation"];

const strings = (v, out = []) => { if (typeof v === "string") out.push(v); else if (Array.isArray(v)) v.forEach(x => strings(x, out)); else if (v && typeof v === "object") Object.values(v).forEach(x => strings(x, out)); return out; };
// Terms that must never appear in scene text: mockery of people, scoring/quiz language, the king's amusement (L2 static text only).
const FORBIDDEN = ["瞎", "盲", "蒙眼", "蒙上眼", "矇", "失明", "殘", "笑話", "愚蠢", "笨", "蠢", "分數", "得分", "積分", "星星", "勳章", "徽章", "排名", "排行", "計時", "倒數", "答對", "答錯", "正確答案", "錯誤答案", "測驗", "猜對", "猜錯", "高興", "開心", "歡喜", "笑", "好笑", "取笑", "戲弄他"];

test("scene metadata matches the contract and the claim", () => {
  assert.equal(scene.id, "elephant");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  for (const k of ["invite", "verbLabel"]) assert.ok(typeof scene[k] === "string" && scene[k].length >= 3, k);
  assert.ok(scene.labels.includes("示意模型") && scene.labels.includes("藝術重建"));
  assert.ok(scene.labels.some(l => l.includes("現代改編")), "modern-adaptation label");
  assert.ok(scene.staticFrames.length >= 4 && scene.staticFrames.every(f => f.caption.includes("現代改編／示意")));
  assert.ok(scene.closing.saw && scene.closing.limits);
});

test("witnesses are CORE and list the claim in supportedClaimIds", () => {
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id);
  }
  assert.equal(claim.scopeStatus, "CORE");
});

test("every witness quote is literally in the named evidence field", () => {
  assert.ok(scene.quotes.length >= 2);
  for (const q of scene.quotes) {
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    assert.ok(ALLOWED_EVIDENCE_FIELDS.includes(q.field), q.field);
    assert.ok(String(evidence(q.witness)[q.field]).includes(q.snippet), `${q.witness}.${q.field}: ${q.snippet}`);
  }
});

test("every claim quote is literally in the named claim field", () => {
  for (const q of scene.claimQuotes) {
    assert.ok(ALLOWED_CLAIM_FIELDS.includes(q.field), q.field);
    assert.ok(claim[q.field].includes(q.snippet), q.snippet);
  }
});

test("closing.limits is the registry limitations text, verbatim", () => assert.equal(scene.closing.limits, claim.limitations));

test("witness titles/locators shown by the view are verbatim registry values", () => {
  for (const w of Object.values(WITNESSES)) { const e = evidence(w.id); assert.equal(w.title, e.title); assert.equal(w.locator, e.locator); }
});

test("every part answer is a literal snippet of the claim differences field", () => {
  for (const p of PARTS) for (const k of ["pali", "han"]) for (const a of p[k]) {
    assert.ok(claim.differences.includes(a.text), `${p.id}.${k}: ${a.text}`);
    assert.ok(a.text.includes(a.obj), `object ${a.obj} inside ${a.text}`);
  }
});

test("Ud 6.4 and DA30 lists are never merged: Pali answers come from the Pali sentence, Han from the Han sentence", () => {
  const i = claim.differences.indexOf("巴利18–29列九個部位："), j = claim.differences.indexOf("漢譯128c23–28列");
  assert.ok(i >= 0 && j > i);
  const pali = claim.differences.slice(i, j), han = claim.differences.slice(j);
  for (const p of PARTS) {
    for (const a of p.pali) assert.ok(pali.includes(a.text), "pali " + a.text);
    for (const a of p.han) assert.ok(han.includes(a.text), "han " + a.text);
  }
  const palN = PARTS.reduce((n, p) => n + p.pali.length, 0), hanN = PARTS.reduce((n, p) => n + p.han.length, 0);
  assert.equal(palN, 9, "all nine Pali parts present exactly once");
  assert.equal(hanN, 10, "all ten Han parts present exactly once");
  assert.equal(new Set(PARTS.flatMap(p => p.pali.map(a => a.text))).size, 9);
  assert.equal(new Set(PARTS.flatMap(p => p.han.map(a => a.text))).size, 10);
});

test("the three answers named in the claim story map to the right parts and witnesses", () => {
  const by = id => PARTS.find(p => p.id === id);
  assert.equal(by("head").pali[0].text, "頭如罐"); assert.equal(by("head").han[0].text, "頭如鼎");
  assert.equal(by("ear").pali[0].text, "耳如簸箕"); assert.equal(by("ear").han[0].text, "耳如箕");
  assert.equal(by("trunk").pali[0].text, "鼻如犁轅"); assert.equal(by("trunk").han[0].text, "鼻如曲轅");
  assert.match(by("tusk").pali[0].text, /khīlo，其他校本異讀/, "textual variant note kept with the Pali tusk answer");
});

test("forbidden terms are absent from all scene text and view data", () => {
  const texts = [...strings(scene.invite), ...strings(scene.verbLabel), ...strings(scene.labels), ...strings(scene.staticFrames), scene.closing.saw, MODEL_NOTE, ...PARTS.map(p => p.label)];
  for (const t of texts) for (const w of FORBIDDEN) assert.ok(!t.includes(w), `"${w}" in "${t}"`);
  // the registry limitations legitimately mention 戲弄 (as a prohibition) so they are checked separately
  for (const w of FORBIDDEN.filter(w => w !== "戲弄他")) assert.ok(!scene.closing.limits.includes(w) || w === "殘", w);
});

test("view and art sources contain no scoring, network or storage code and no forbidden terms", () => {
  for (const f of ["elephant.view.mjs", "elephant.art.mjs", "elephant.style.mjs", "elephant.data.mjs"]) {
    const src = readFileSync(new URL("../../../runtime/stages/" + f, import.meta.url), "utf8");
    assert.doesNotMatch(src, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|Math\.random|Date\.now|setInterval|requestAnimationFrame/, f);
    for (const w of ["盲", "瞎", "分數", "得分", "排名", "計時", "答對", "答錯", "高興", "開心", "歡喜", "笑"]) assert.ok(!src.includes(w), `${w} in ${f}`);
  }
});

test("no blindfold mode: nothing in the scene asks the player to cover or lose their sight", () => {
  const all = JSON.stringify(scene) + readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(all, /蒙|遮眼|閉眼|關燈|變暗/);
});

test("the king's amusement stays out of the game: no 高興 and no king in the staged text", () => {
  const frames = scene.staticFrames.map(f => f.caption).join("");
  assert.ok(!frames.includes("高興") && !frames.includes("國王"));
  assert.ok(scene.claimQuotes.every(q => !q.snippet.includes("高興")));
});

test("quarrel is labeled modern adaptation and says there is no fighting", () => {
  assert.ok(scene.staticFrames.some(f => f.caption.includes("各說各的") && f.caption.includes("沒有任何打鬥") && f.caption.includes("現代改編")));
});

test("FULL part-to-answer table for both witnesses (all nine Pali and ten Han answers)", () => {
  const expected = [
    ["trunk", ["鼻如犁轅"], ["鼻如曲轅"]],
    ["tusk", ["牙如樁（本電子校本 khīlo，其他校本異讀）"], ["牙如杵"]],
    ["head", ["頭如罐"], ["頭如鼎"]],
    ["ear", ["耳如簸箕"], ["耳如箕"]],
    ["body", ["身如倉"], ["背如丘阜", "腹如壁"]],
    ["foreleg", ["足如柱"], ["膊如柱", "跡如臼"]],
    ["hindleg", ["大腿如臼"], ["䏶如樹"]],
    ["tail", ["尾如杵", "尾端如掃帚"], ["尾如絙"]],
  ];
  assert.deepEqual(PARTS.map(p => [p.id, p.pali.map(a => a.text), p.han.map(a => a.text)]), expected);
  for (const p of PARTS) for (const k of ["pali", "han"]) for (const a of p[k]) {
    assert.ok(!a.obj.includes("、"), `${p.id}.${k}: one card carries exactly one object`);
    assert.ok(claim.differences.includes(a.text), `${p.id}.${k}: ${a.text}`);
  }
});

test("no invented speaker wording: 佛說 / 世尊 only as a literal registry substring", () => {
  const allowed = [
    claim.statement, claim.story, claim.differences, claim.limitations,
    ...scene.witnessesShown.flatMap(id => { const e = evidence(id); return [e.title, e.locator, e.support, e.independence]; }),
  ];
  const rendered = [
    scene.invite, scene.closing.saw, scene.closing.limits,
    ...scene.staticFrames.map(f => f.caption), MODEL_NOTE,
    ...PARTS.flatMap(p => [p.label, ...p.pali.map(a => a.text), ...p.han.map(a => a.text)]),
  ];
  for (const s of rendered) for (const term of ["佛說", "世尊"]) {
    if (s.includes(term)) assert.ok(allowed.some(a => a.includes(s)), `${term} in non-literal rendered text: ${s}`);
  }
  const srcs = ["elephant.view.mjs", "elephant.art.mjs", "elephant.style.mjs", "elephant.data.mjs", "elephant.mjs"]
    .map(f => readFileSync(new URL("../../../runtime/stages/" + f, import.meta.url), "utf8")).join("\n");
  for (const term of ["佛說", "世尊"]) assert.ok(!srcs.includes(term), `${term} introduced in runtime source`);
});

test("invite says tapping works and dragging is optional, with no single-speaker framing", () => {
  assert.ok(scene.invite.includes("點"), "tap a button");
  assert.ok(scene.invite.includes("直接點紙屏"), "tap the paper");
  assert.ok(scene.invite.includes("拖動") && scene.invite.includes("可選"), "dragging is optional");
  assert.ok(!scene.invite.includes("窗口裡的人"));
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(viewSrc.includes("這一處附近，兩個傳承各自記載："), "non-speaker framing for the two traditions");
  assert.ok(!viewSrc.includes("窗口裡的人"), "no single figure voices both traditions");
  assert.ok(viewSrc.includes("ctx.comfort === true || ctx.comfort?.on === true"), "comfort object handled like the lifecycle");
  assert.ok(!viewSrc.includes("命題「故事」欄（兩個傳承共同整理"));
  assert.ok(viewSrc.includes("命題說明（本站整理，非經文）"), "closing caption");
});

test("every part answer carries the verbatim elephantReading segment locator for its witness", () => {
  const segByWitness = { pali: evidence("E00-UD6.4").elephantReading.segments, han: evidence("E00-DA30").elephantReading.segments };
  for (const p of PARTS) for (const k of ["pali", "han"]) for (const a of p[k]) {
    assert.ok(a.loc, `${p.id}.${k} (${a.text}) has a segment locator`);
    const seg = segByWitness[k].find(s => s.loc === a.loc && s.desc.includes(a.obj));
    assert.ok(seg, `${p.id}.${k}: ${a.loc} is a registry segment for ${a.obj} (${a.text})`);
    const label = locatorLabel(a, WITNESSES[k]);
    assert.ok(label.includes(a.loc), `${p.id}.${k}: label shows segment locator`);
    assert.ok(label.includes(WITNESSES[k].locator), `${p.id}.${k}: label shows witness locator`);
  }
});

test("locatorLabel falls back to 段落定位待核 when no locator is in the data", () => {
  assert.equal(LOCATOR_PENDING, "段落定位待核");
  assert.equal(locatorLabel(null, null), "段落定位待核");
  assert.equal(locatorLabel(undefined, undefined), "段落定位待核");
  assert.equal(locatorLabel({}, {}), "段落定位待核");
  assert.equal(locatorLabel({ loc: "Ud 6.4:22.2" }, null), "Ud 6.4:22.2");
  assert.equal(locatorLabel(null, { locator: "Ud 6.4:2–16、17–30、31–33" }), "Ud 6.4:2–16、17–30、31–33");
  assert.equal(locatorLabel({ loc: "Ud 6.4:22.2" }, { locator: "Ud 6.4:2–16、17–30、31–33" }), "Ud 6.4:22.2；Ud 6.4:2–16、17–30、31–33");
});

test("say-box rows show the locator next to the witness tag and closing quotes cite witness+locator", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(viewSrc.includes("locatorLabel(a, WITNESSES[k])"), "say-box row locator next to the tag");
  assert.ok(viewSrc.includes('class="ele-loc"'), "say-box locator element rendered beside the tag");
  assert.ok(viewSrc.includes("locatorLabel(null, w)"), "closing claim quotes cite witness+locator via locatorLabel");
  assert.ok(viewSrc.includes("來源："), "closing claim quotes name their source witness");
  assert.ok(viewSrc.includes("命題說明（本站整理，非經文）"), "closing caption kept alongside the witness citation");
});

test("comfort {on:true} enlarges controls to >=56px without the html.comfort class", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  const css = readFileSync(new URL("../../../runtime/stages/elephant.style.mjs", import.meta.url), "utf8");
  assert.ok(viewSrc.includes("ctx.comfort === true || ctx.comfort?.on === true"), "comfort object handled like the lifecycle");
  assert.ok(viewSrc.includes('root.dataset.comfort = ""'), "comfort sets data-comfort at mount");
  assert.ok(viewSrc.includes('if (comfortOn()) root.dataset.comfort = ""; else delete root.dataset.comfort;'), "data-comfort stays in sync on update");
  assert.match(css, /\.ele\[data-comfort\] button\{min-width:56px;min-height:56px/, "data-comfort buttons >=56px");
  assert.match(css, /\.ele\[data-comfort\][^\n]*\{animation:none!important;transition:none!important\}/, "data-comfort also stops motion");
});

test("hint sits on a parchment panel and part buttons cannot wrap mid-word", () => {
  const css = readFileSync(new URL("../../../runtime/stages/elephant.style.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(css, /\.ele-hint\{[^}]*color:#5a4636/);
  assert.match(css, /\.ele-hint\{[^}]*background:var\(--paper\)[^}]*color:var\(--ink\)/);
  assert.match(css, /\.ele-parts button\{[^}]*white-space:nowrap/);
  assert.match(css, /\.ele \.seen::after\{[^}]*position:absolute/);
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

test("T20: closing saw block carries a visible 現代改編／示意 label in the same block, and its text is unchanged", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  const css = readFileSync(new URL("../../../runtime/stages/elephant.style.mjs", import.meta.url), "utf8");
  const closingAt = viewSrc.indexOf('<h3>你看到的</h3><p class="who">現代改編／示意</p>');
  assert.ok(closingAt >= 0, "closing heading is immediately followed by the visible label");
  const labelAt = viewSrc.indexOf('<p class="who">現代改編／示意</p>', closingAt);
  const sawAt = viewSrc.indexOf("esc(scene.closing.saw)");
  assert.ok(labelAt >= 0, "closing block renders a visible 現代改編／示意 label element");
  assert.ok(sawAt > labelAt, "label sits in the same closing block, before the saw text");
  assert.ok(viewSrc.slice(0, labelAt).includes("<h3>你看到的</h3>"), "label follows the 你看到的 heading inside the closing block");
  assert.match(css, /\.ele-closing \.who\{[^}]*color:/, "closing label is styled visible text, not aria-only");
  assert.equal(scene.closing.saw, "你隔著紙屏，每次只看見一處，所以每一處都像另一樣東西；紙屏升起，整頭象才一起出現。一處不是整頭象。", "saw text itself unchanged");
});

test("T22/T23: support snippets are labelled with field, non-verbatim disclaimer and locator in the same block", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(viewSrc.includes("證據 support 欄（登錄摘要，非經文逐字）｜定位 ${esc(w.locator)}：「${esc(q.snippet)}」"), "support clause names the support field, states 登錄摘要，非經文逐字 and attaches the witness locator");
  assert.ok(!viewSrc.includes("；證據欄：「"), "old unlabelled 證據欄 rendering is gone");
  for (const q of scene.quotes.filter(x => x.field === "support")) {
    assert.ok(String(evidence(q.witness).support).includes(q.snippet), `${q.witness}.support snippet unchanged: ${q.snippet}`);
    assert.ok(String(evidence(q.witness).locator).length > 0, `${q.witness} locator taken from registry`);
  }
});

test("caption fix: say-box rows caption each answer from its own registry field, never a hard-coded field; no-field rows are 白話改寫", () => {
  for (const p of PARTS) for (const k of ["pali", "han"]) for (const a of p[k]) {
    assert.ok(a.field, `${p.id}.${k} (${a.text}) records its registry field`);
    assert.ok(ALLOWED_CLAIM_FIELDS.includes(a.field), `${p.id}.${k}: field ${a.field} is a claim field`);
    assert.ok(claim[a.field].includes(a.text), `${p.id}.${k}: ${a.text} is a literal substring of claim.${a.field}`);
  }
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(!viewSrc.includes("｜differences（登錄摘要"), "view must not hard-code the differences field on every say-box row");
  assert.ok(viewSrc.includes("${esc(sourceCaption(a))}"), "say-box caption is interpolated from each answer via sourceCaption(a)");
  assert.ok(viewSrc.includes("a && a.field ? `${a.field}（登錄摘要，非經文逐字）` : \"白話改寫\""), "a row with no registry field is labelled 白話改寫, not 登錄摘要");
});

test("R-24: closing support line prints the literal evidence codes E00-UD6.4 / E00-DA30 with field support", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(viewSrc.includes("證據 ${esc(q.witness)}｜登錄欄位：${esc(q.field)}"), "closing support line prints 證據 <code>｜登錄欄位：<field> from scene.quotes");
  const supportQuotes = scene.quotes.filter(x => x.field === "support");
  assert.deepEqual(supportQuotes.map(q => q.witness).sort(), ["E00-DA30", "E00-UD6.4"]);
  for (const q of supportQuotes) {
    assert.equal(q.field, "support", `${q.witness}: field is support`);
    assert.ok(String(evidence(q.witness).support).includes(q.snippet), `${q.witness}.support snippet unchanged: ${q.snippet}`);
  }
});

test("R-25: every touch result separates the Pali answer and the Han answer(s) as labelled 巴利本 / 漢譯本 lines", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(viewSrc.includes('data-witness-line="pali">巴利本<'), "Pali line is labelled 巴利本");
  assert.ok(viewSrc.includes('data-witness-line="han">漢譯本<'), "Han line is labelled 漢譯本");
  assert.ok(viewSrc.includes('data-witness-group="pali"') && viewSrc.includes('data-witness-group="han"'), "Pali and Han rows sit in separate witness groups");
  // The two grouped targets from R-25 keep their body-part targets but never merge answers.
  const body = PARTS.find(p => p.id === "body"), foreleg = PARTS.find(p => p.id === "foreleg");
  assert.deepEqual(body.pali.map(a => a.text), ["身如倉"]);
  assert.deepEqual(body.han.map(a => a.text), ["背如丘阜", "腹如壁"]);
  assert.deepEqual(foreleg.pali.map(a => a.text), ["足如柱"]);
  assert.deepEqual(foreleg.han.map(a => a.text), ["膊如柱", "跡如臼"]);
  assert.ok(viewSrc.includes("不代表兩本的部位一一對應"), "say box states the grouped touch target implies no one-to-one correspondence");
});

test("R-33: elephant.mjs exports no toneFor and the view imports none", () => {
  const stageSrc = readFileSync(new URL("../../../runtime/stages/elephant.mjs", import.meta.url), "utf8");
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  assert.ok(!stageSrc.includes("export function toneFor"), "no toneFor export remains in elephant.mjs");
  assert.ok(!viewSrc.includes("toneFor"), "view does not import toneFor");
  assert.ok(!viewSrc.includes("audio.play"), "view never requests audio");
});

test("T29: every announceFor branch is prefixed with 現代改編／示意", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/elephant.view.mjs", import.meta.url), "utf8");
  const start = viewSrc.indexOf('const MODERN_PREFIX = "現代改編／示意："');
  const end = viewSrc.indexOf("// ---- render", start);
  assert.ok(start >= 0 && end > start, "announce prefix defined before announceFor");
  const seg = viewSrc.slice(start, end);
  const returns = seg.split("\n").filter(l => l.includes("return ") && !l.includes('return ""'));
  assert.ok(returns.length >= 5, `announceFor non-empty branches present (${returns.length})`);
  for (const r of returns) assert.ok(r.includes("MODERN_PREFIX"), `announce branch carries the modern label: ${r.trim()}`);
  assert.ok(viewSrc.includes("現代改編／示意：先摸到"), "disabled-argue announcement also carries the label");
});

test("static (no-JS) path: saw column and support blockquotes carry their labels in the same block", () => {
  const escH = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const v = validateScene(scene, { claims: buildReg.claims, evidence: buildReg.evidence, root: DEFAULT_ROOT, fileId: scene.id });
  const html = renderScene(scene, v, { root: DEFAULT_ROOT });
  const sawCol = html.match(/data-col="saw"[\s\S]*?<\/div>/)?.[0] || "";
  assert.ok(sawCol.includes("現代改編／示意"), "static saw column labelled 現代改編／示意 in the same block");
  assert.ok(sawCol.includes(escH(scene.closing.saw)), "static saw text present unchanged");
  const blockquotes = html.match(/<blockquote class="reg"[\s\S]*?<\/blockquote>/g) || [];
  for (const q of scene.quotes.filter(x => x.field === "support")) {
    const bq = blockquotes.find(b => b.includes(escH(q.snippet)));
    assert.ok(bq, `${q.witness} support snippet in a static blockquote`);
    assert.ok(bq.includes("登錄摘要，不是經文原句"), `${q.witness} static blockquote states summary-not-scripture`);
    const w = evidence(q.witness);
    assert.ok(bq.includes(escH(w.title)) && bq.includes(escH(w.locator)), `${q.witness} static blockquote carries title+locator in the same block`);
  }
});

test("WebKit idle animations: flap/sway/swish/breath/lid have no filter-carrying ancestor, each part keeps ele-cut", () => {
  // WebKit does not update CSS animations on elements inside a filtered SVG subtree,
  // so the animated groups must sit outside (above) every filter-carrying element.
  const svg = stageSvg({ label: "elephant structure test" });
  const ANIMATED = ["flap", "sway", "swish", "breath", "lid"];
  const found = Object.fromEntries(ANIMATED.map(c => [c, []]));
  const partOrder = [];
  const cutByPart = new Map();
  const stack = [];
  const attrOf = (attrs, name) => attrs.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null;
  const tagRe = /<(\/?)([A-Za-z][\w-]*)((?:\s[^<>]*?)?)(\/?)>/g;
  for (const m of svg.matchAll(tagRe)) {
    const [, slash, tag, rawAttrs, selfSlash] = m;
    const attrs = rawAttrs || "";
    if (slash) {
      assert.ok(stack.length > 0 && stack[stack.length - 1].tag === tag, `unbalanced </${tag}>`);
      stack.pop();
      continue;
    }
    const classes = (attrOf(attrs, "class") || "").split(/\s+/).filter(Boolean);
    const part = attrOf(attrs, "data-part");
    const hasFilter = /(?:^|\s)filter="[^"]*"/.test(attrs);
    for (const c of ANIMATED) {
      if (classes.includes(c)) found[c].push({ hasFilter, filteredAncestors: stack.filter(f => f.hasFilter).map(f => f.tag) });
    }
    if (classes.includes("p") && part) partOrder.push(part);
    if (attrOf(attrs, "filter") === "url(#ele-cut)") {
      if (classes.includes("p") && part) cutByPart.set(part, (cutByPart.get(part) || 0) + 1);
      for (const f of stack) if (f.part && f.classes.includes("p")) cutByPart.set(f.part, (cutByPart.get(f.part) || 0) + 1);
    }
    if (!selfSlash) stack.push({ tag, classes, part, hasFilter });
  }
  assert.equal(stack.length, 0, "stage SVG tags are balanced");
  assert.deepEqual(partOrder, [...PART_DRAW_ORDER], "part draw order is unchanged");
  for (const c of ANIMATED) {
    assert.equal(found[c].length, 1, `.${c} appears exactly once`);
    assert.equal(found[c][0].hasFilter, false, `.${c} itself carries no filter`);
    assert.deepEqual(found[c][0].filteredAncestors, [], `.${c} has no filter-carrying ancestor`);
  }
  for (const id of PART_DRAW_ORDER) assert.ok((cutByPart.get(id) || 0) >= 1, `.p-${id} still contains a filter="url(#ele-cut)"`);
});
