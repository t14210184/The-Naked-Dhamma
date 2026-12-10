// R11 story-page generator. Discovers content/scenes/*.scene.mjs, validates every scene against
// the read-only registries, and writes s/<id>.html (complete without JavaScript).
//
//   node scripts/build-v2.mjs [--scenes <dir>] [--out <dir>] [--root <dir>]
//
// Deterministic: no clock, no randomness, sorted input, LF newlines, same bytes on every run.
// Every registry-sourced sentence is checked by literal substring; nothing is hard-written
// as scripture. Modern-design text (captions, labels) is shown under a visible 現代改編／示意 label.
//
// A scene marked `draft: true` is still loaded, validated and scanned exactly like a published
// one (so a draft can never carry ineligible text), but no s/<id>.html is written and no other
// page links to it. Drafts let a scene be built up in reviewed steps before it is published.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = resolve(HERE, "..");

export class BuildError extends Error {
  constructor(sceneId, msg) { super(`[build-v2] ${sceneId}: ${msg}`); this.sceneId = sceneId; }
}

// ---- content rules -----------------------------------------------------------------------
// Names / numbers / places that are NOT in the registry fields allowed on the page.
export const FORBIDDEN_TERMS = Object.freeze(["阿能訶", "四十里", "陀舍羅訶", "鼓士"]);
export const TRANSLIT_CHARS = "阿訶陀舍羅迦毘闍摩婆薩梵耶尼丘伽難犍憍曇彌樓跋提耆衛祇鞞頗槃荼睺蘭鬱拘尸揵優夷那須達多波離吒奢旃檀翅鳩屠";
// Generic early-canon titles allowed everywhere.
export const REVIEWED_TERMS = Object.freeze(["比丘尼", "比丘", "婆羅門", "優婆塞", "優婆夷", "波羅夷"]);
// Mechanics the product must never have (points, badges, timers, rankings, streaks, tracking).
export const PRODUCT_FORBIDDEN = Object.freeze([
  "分數", "得分", "積分", "星等", "星星", "徽章", "成就", "排行", "排名", "連續登入", "每日任務", "倒數", "計時", "限時",
  "分析追蹤", "leaderboard", "scoreboard", "streak", "countdown",
]);
const ALLOWED_CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const ALLOWED_EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const SEQUENCE_WORDS = /(先|後來|然後|接著|之後|接下來|再改|改用|改纏|換成|隨後)/;
const NEGATORS = /(不是|不表示|不等於|並非|不能|不同|沒有|另一個|另一條|各自|兩本)/;

export function normalizeForScan(text) {
  return text.normalize("NFKC").replace(/[\u00AD\u200B-\u200F\u2060-\u2064\uFEFF]/g, "").replace(/<[^>]*>/g, "");
}

export function scanForbidden(text, label, terms = FORBIDDEN_TERMS) {
  const normalized = normalizeForScan(text);
  const lower = normalized.toLowerCase();
  for (const t of terms) {
    if (text.includes(t) || normalized.includes(t) || lower.includes(t.toLowerCase())) {
      throw new Error(`forbidden term 「${t}」 in ${label}`);
    }
  }
}

const TRANSLIT_SET = new Set(TRANSLIT_CHARS);

export function properNameCandidates(text) {
  let normalized = normalizeForScan(String(text));
  for (const term of [...REVIEWED_TERMS].sort((a, b) => b.length - a.length)) {
    normalized = normalized.split(term).join(" ");
  }
  const candidates = [];
  const seen = new Set();
  let run = "";
  const flush = () => {
    if (run.length >= 2 && !seen.has(run)) {
      seen.add(run);
      candidates.push(run);
    }
    run = "";
  };
  for (const ch of normalized) {
    if (TRANSLIT_SET.has(ch)) run += ch;
    else flush();
  }
  flush();
  return candidates;
}

export function checkProperNames(text, allowedText, label) {
  const allowed = normalizeForScan(String(allowedText));
  for (const candidate of properNameCandidates(text)) {
    if (!allowed.includes(candidate)) {
      throw new Error(`proper name 「${candidate}」 in ${label} is not in this scene's allowed registry text`);
    }
  }
}

/** N-05: two repair lines must never read as one event. */
export function checkMerged(text, label) {
  for (const sentence of text.split(/[。！？\n]/)) {
    if (sentence.includes("木楔") && sentence.includes("牛皮") && SEQUENCE_WORDS.test(sentence) && !NEGATORS.test(sentence)) {
      throw new Error(`two repair lines read as one event in ${label}: 「${sentence}」`);
    }
  }
  for (const m of text.matchAll(/同一(件事|次事件|個事件|個故事|件事件)/g)) {
    const before = text.slice(Math.max(0, m.index - 8), m.index);
    if (!/(不|並非|沒有|非)/.test(before)) throw new Error(`claims the two lines are the same event in ${label}`);
  }
}

function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}

// ---- registry ----------------------------------------------------------------------------
export async function loadRegistry(root = DEFAULT_ROOT) {
  const at = (p) => pathToFileURL(join(root, p)).href;
  const { R9_CORE_CLAIMS } = await import(at("scripts/data/claims-registry.mjs"));
  const { R9_CORE_EVIDENCE } = await import(at("scripts/data/evidence-registry.mjs"));
  return { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE };
}

export function discoverScenes(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".scene.mjs")).sort().map((f) => ({ file: join(dir, f), id: f.slice(0, -".scene.mjs".length) }));
}

// ---- validation --------------------------------------------------------------------------
export function inviteText(scene, key = "intact") {
  return typeof scene.invite === "string" ? scene.invite : scene.invite[key];
}

/** quotes (witness-bound) plus claimQuotes [{field, snippet}] (claim fields), both optional. */
// A claim-level quote may be written as { witness: "claim", field }, listed under claimQuotes, or
// written as { claim, field, witnesses } (the claim id plus the shown witnesses it is attributed to).
// All three are checked against the same claim field; the third form is also checked in validateScene.
export function quotesOf(scene) {
  const norm = (q) => (q.claim !== undefined && q.witness === undefined ? { ...q, witness: "claim" } : q);
  return [...(scene.quotes || []).map(norm), ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
}

export function validateScene(scene, { claims, evidence, root = DEFAULT_ROOT, fileId = scene && scene.id }) {
  const E = (m) => new BuildError(fileId || "?", m);
  if (!scene || typeof scene !== "object") throw E("scene is not an object");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "labels", "staticFrames", "closing"]) {
    if (scene[k] === undefined) throw E(`missing field ${k}`);
  }
  if (!/^[a-z][a-z0-9-]*$/.test(scene.id)) throw E(`bad id ${scene.id}`);
  if (scene.id !== fileId) throw E(`scene id ${scene.id} does not match its file name ${fileId}`);
  if (!scene.invite || (typeof scene.invite !== "string" && typeof scene.invite.intact !== "string")) throw E("invite needs a string or {intact, cracked, patched}");
  if (typeof scene.closing.saw !== "string" || typeof scene.closing.limits !== "string") throw E("closing needs saw and limits");
  if (scene.draft !== undefined && typeof scene.draft !== "boolean") throw E("draft must be true or false");

  const claim = claims.find((c) => c.id === scene.claim);
  if (!claim) throw E(`claim ${scene.claim} not found in registry`);
  if (claim.scopeStatus !== "CORE") throw E(`claim ${claim.id} scopeStatus is ${claim.scopeStatus}, expected CORE`);
  if (!Array.isArray(scene.witnessesShown) || scene.witnessesShown.length === 0) throw E("witnessesShown is empty");

  const witnesses = scene.witnessesShown.map((id) => {
    if (!claim.witnessIds.includes(id)) throw E(`witness ${id} is not in claim.witnessIds of ${claim.id}`);
    const ev = evidence.find((e) => e.id === id);
    if (!ev) throw E(`witness ${id} not found in evidence registry`);
    if (ev.scopeStatus !== "CORE") throw E(`witness ${id} scopeStatus is ${ev.scopeStatus}, expected CORE`);
    if (!(ev.supportedClaimIds || []).includes(claim.id)) throw E(`witness ${id} does not list ${claim.id} in supportedClaimIds`);
    return ev;
  });

  // Repair lines: each bound to its OWN witness, and the witness text must mention the material.
  const lines = scene.lines || [];
  const seen = new Map();
  for (const ln of lines) {
    if (!ln.id || !ln.label || !ln.witness || !ln.material) throw E(`line needs id, label, witness, material: ${JSON.stringify(ln)}`);
    if (!scene.witnessesShown.includes(ln.witness)) throw E(`line ${ln.id} is bound to ${ln.witness}, which is not shown`);
    if (seen.has(ln.witness)) throw E(`lines ${seen.get(ln.witness)} and ${ln.id} are bound to the same witness ${ln.witness}: versions must not be merged`);
    seen.set(ln.witness, ln.id);
    const ev = witnesses.find((w) => w.id === ln.witness);
    if (!String(ev.support).includes(ln.material)) throw E(`line ${ln.id}: witness ${ln.witness} does not mention 「${ln.material}」 in its support text`);
  }

  // Literal substring check against the named registry field (PoC mechanism, kept).
  const allQuotes = quotesOf(scene);
  for (const q of allQuotes) {
    const label = `quote ${q.witness}.${q.field}`;
    let source;
    if (q.witness === "claim") {
      if (q.claim !== undefined) {
        if (q.claim !== scene.claim) throw E(`${label}: quote claim ${q.claim} is not the scene claim ${scene.claim}`);
        if (!Array.isArray(q.witnesses) || !q.witnesses.length) throw E(`${label}: a quote with a claim id must name its witnesses`);
        for (const w of q.witnesses) if (!scene.witnessesShown.includes(w)) throw E(`${label}: witness ${w} not shown`);
      }
      if (!ALLOWED_CLAIM_FIELDS.includes(q.field)) throw E(`${label}: claim field not allowed on page`);
      source = claim[q.field];
    } else {
      if (!scene.witnessesShown.includes(q.witness)) throw E(`${label}: witness not shown`);
      if (!ALLOWED_EVIDENCE_FIELDS.includes(q.field)) throw E(`${label}: evidence field not allowed on page`);
      source = witnesses.find((w) => w.id === q.witness)[q.field];
    }
    if (typeof q.snippet !== "string" || q.snippet.length < 2 || typeof source !== "string" || !source.includes(q.snippet)) {
      throw E(`${label}: 「${q.snippet}」 is not in the registry text`);
    }
    if (q.line && !lines.some((l) => l.id === q.line) && q.line !== "both") throw E(`${label}: unknown line ${q.line}`);
  }

  for (const f of scene.staticFrames) {
    if (typeof f.caption !== "string" || !f.caption) throw E("staticFrames need a caption");
    if (f.art) {
      const p = resolve(root, "assets/v2", scene.id, f.art);
      if (!p.startsWith(resolve(root, "assets/v2", scene.id) + sep) || !p.endsWith(".svg") || !existsSync(p)) throw E(`staticFrames art ${f.art} not found under assets/v2/${scene.id}/`);
    }
  }

  // Text rules over everything a builder wrote in the scene.
  const allowedText = [
    ...ALLOWED_CLAIM_FIELDS.map((f) => String(claim[f] ?? "")),
    ...witnesses.flatMap((w) => ALLOWED_EVIDENCE_FIELDS.map((f) => String(w[f] ?? ""))),
  ].join("\n");
  const own = strings({ claimQuotes: (scene.claimQuotes || []).map((q) => q.snippet), title: scene.title, invite: scene.invite, verbLabel: scene.verbLabel, labels: scene.labels, frames: scene.staticFrames.map((f) => f.caption), closing: scene.closing, lines: lines.map((l) => l.label), legacy: scene.legacy });
  own.forEach((s, i) => { scanForbidden(s, `scene text #${i}`); checkMerged(s, `scene text #${i}`); checkProperNames(s, allowedText, `scene text #${i}`); });
  return { claim, witnesses, lines };
}

// ---- rendering ---------------------------------------------------------------------------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const paras = (t) => String(t).split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("\n");
const MODERN = "現代改編／示意";

// Verbatim registry apparatus (the claim's differences and limitations fields) is source scholarship, not product
// mechanics: an ancient-text sentence that mentions 成就 or forbids a merit 排行 must not trip the product-term
// scan. The scrub removes only exact copies of those registry strings (raw, HTML-escaped, JSON-escaped, per
// paragraph) from the copy that the product scan reads; FORBIDDEN_TERMS still scan the full HTML and
// every source file; for the product scan only the published scene descriptor gets the same exact-copy scrub, while
// stage/view files and draft scenes are product-scanned unscrubbed.
// Holder-delegated ruling (2026-12-10): an evidence entry's verbatim `support` field (rendered as 經文支持, the
// locator-by-locator content note) is apparatus of the same kind. Only the support field of the scene's own shown
// witnesses is scrubbed; every other evidence field (title, locator, excerpt, summary) stays product-scanned in full.
export function scrubApparatus(html, { claim, witnesses }) {
  const vals = [];
  // apparatus only: the claim statement and every other field stay product-scanned in full
  for (const f of ["differences", "limitations"]) if (claim && claim[f]) vals.push(String(claim[f]));
  for (const w of Array.isArray(witnesses) ? witnesses : []) if (w && w.support) vals.push(String(w.support));
  const frags = new Set();
  for (const v of vals) for (const p of [v, ...v.split(/\n+/)]) {
    if (p.trim().length < 6) continue; // never scrub short fragments that could hide unrelated text
    frags.add(p); frags.add(esc(p));
    frags.add(JSON.stringify(p).slice(1, -1).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029"));
  }
  let out = html;
  for (const f of [...frags].sort((a, b) => b.length - a.length)) out = out.split(f).join(" ");
  return out;
}

// Holder ruling (2026-12-09): classical wording in the registry story, such as 「成就」 in the sense of attainment, is
// not a product reward. Only whole verbatim registry story paragraphs inside the single rendered 故事全文 section are
// exempt from the product scan; the blacklist is unchanged and every other byte of the page stays scanned.
export function scrubRegistryStory(html, { claim }) {
  if (!claim || !claim.story) return html;
  const open = '<section id="story"';
  const start = html.indexOf(open);
  if (start < 0 || html.indexOf(open, start + 1) >= 0) return html;
  const end = html.indexOf("</section>", start);
  if (end < 0) return html;
  let sec = html.slice(start, end);
  for (const p of String(claim.story).split(/\n+/)) {
    if (p.trim().length < 6) continue;
    sec = sec.split(`<p>${esc(p)}</p>`).join("<p> </p>");
  }
  return html.slice(0, start) + sec + html.slice(end);
}

const STATEMENT_NEGATORS = /(?:並非|不是|不等於|不表示|沒有)[^，。；：、]{0,4}$/;
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Holder-delegated ruling (2026-12-10): a negated registry claim statement (e.g. 「並非八種得分」) is not a
// product mechanic. Exact copies of the scene's own claim.statement are scrubbed from the product-scan copy
// only when every occurrence of every product-forbidden term inside it is immediately governed by a negator.
export function scrubNegatedStatement(html, { claim } = {}) {
  if (!claim || !claim.statement) return html;
  const stmt = String(claim.statement);
  let matched = false;
  const ranges = [];
  for (const t of PRODUCT_FORBIDDEN) {
    const re = new RegExp(escRe(t), "gi");
    for (const m of stmt.matchAll(re)) {
      matched = true;
      const start = m.index;
      if (!STATEMENT_NEGATORS.test(stmt.slice(0, start))) return html;
      ranges.push([start, start + m[0].length]);
    }
  }
  if (!matched) return html;
  let masked = stmt;
  for (const [s, e] of ranges) masked = masked.slice(0, s) + " ".repeat(e - s) + masked.slice(e);
  try { scanForbidden(masked, "statement", PRODUCT_FORBIDDEN); } catch { return html; }
  const frags = new Set([
    stmt,
    esc(stmt),
    JSON.stringify(stmt).slice(1, -1).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029"),
  ]);
  let out = html;
  for (const f of [...frags].sort((a, b) => b.length - a.length)) out = out.split(f).join(" ");
  return out;
}

function frameHtml(scene, f, i, root) {
  let art = "";
  if (f.art) {
    art = readFileSync(resolve(root, "assets/v2", scene.id, f.art), "utf8").trim().replace(/\r\n/g, "\n");
    art = `<div class="frame-art" aria-hidden="true">${art}</div>`;
  }
  return `<li class="frame"><figure>${art}<figcaption><span class="frame-no">第${i + 1}格</span>${esc(f.caption)}</figcaption></figure></li>`;
}

const FRAME_COUNT = ["零", "一", "兩", "三", "四", "五", "六", "七", "八", "九", "十"];
export const SUMMARY_LABEL = "登錄摘要，不是經文原句";

export function quoteHtml(q, witnesses, claimId) {
  const isClaim = q.witness === "claim";
  const w = isClaim ? null : witnesses.find((x) => x.id === q.witness);
  const from = w ? `${esc(w.title)}｜${esc(w.locator)}` : "命題說明（登錄）";
  // Provenance identity: witness quotes name their evidence id, claim quotes name the claim id
  // (passed by renderScene). A missing claimId omits the segment entirely — never "命題 undefined".
  const witnessId = w?.id ?? (isClaim ? null : q.witness);
  const identity = isClaim
    ? (claimId ? `命題 ${esc(claimId)}` : null)
    : (witnessId ? `證據 ${esc(witnessId)}` : null);
  const identitySuffix = identity ? `｜${identity}` : "";
  // A locator snippet is a citation, not content: never dress it up as a quotation.
  if (q.field === "locator") return `<p class="small loc-ref" data-kind="locator">段落定位：${esc(q.snippet)}｜${w ? esc(w.title) : "命題說明（登錄）"}${identitySuffix}</p>`;
  // Registry snippets are self-written summaries (evidence.support / claim text), never verbatim
  // scripture: say so on the quote itself so no reader takes them for the sutta's own words.
  return `<blockquote class="reg" data-kind="summary"><p>${esc(q.snippet)}</p><footer>${SUMMARY_LABEL}${identitySuffix}｜登錄欄位：${esc(q.field)}｜出處：${from}</footer></blockquote>`;
}

// The title a reader sees for a witness: the registry title, or a declared erratum override
// (it must say 「登錄書目作」; the registry title is still shown in the 登錄書目 row of the source card).
function shownTitle(scene, w) {
  const o = scene.witnessInfo?.[w.id]?.title;
  if (o === undefined || o === null || o === w.title) return w.title;
  if (!String(o).includes("登錄書目作")) throw new BuildError(scene.id, `witnessInfo title for ${w.id} differs from the registry title but does not contain 「登錄書目作」; refusing to silently override the registry title`);
  return String(o);
}

export function renderScene(scene0, { claim, witnesses, lines }, { root = DEFAULT_ROOT, related = [], scenesBuilt = [], cssLinks = [] } = {}) {
  const scene = { ...scene0, quotes: quotesOf(scene0) };
  const sawByLine = scene.closing.sawByLine || null;
  const shown = witnesses.map((w) => ({ ...w, title: shownTitle(scene, w) }));
  const frames = scene.staticFrames.map((f, i) => frameHtml(scene, f, i, root)).join("\n");

  const lineCards = lines.map((ln) => {
    const w = shown.find((x) => x.id === ln.witness);
    const qs = scene.quotes.filter((q) => q.line === ln.id);
    return `<div class="card line" data-line="${esc(ln.id)}"><h4>${esc(ln.label)}｜${esc(w.title)}</h4>${qs.map((q) => quoteHtml(q, shown, claim.id)).join("\n")}<p class="small">定位：${esc(w.locator)}</p></div>`;
  }).join("\n");
  const bothQuotes = scene.quotes.filter((q) => q.line === "both").map((q) => quoteHtml(q, shown, claim.id)).join("\n");
  const otherQuotes = scene.quotes.filter((q) => !q.line).map((q) => quoteHtml(q, shown, claim.id)).join("\n");

  const lab = claim.labPresentation;
  const labHtml = lab
    ? `<h3>研究界線</h3><ul class="plain">${["boundaries", "historical", "doctrinal", "revisions"].filter((k) => lab[k]).map((k) => `<li>${esc(lab[k])}</li>`).join("")}</ul>`
    : "";

  const sources = witnesses.map((w) => {
    // A scene may override a registry title only as an explicit erratum (e.g. X-1: registry
    // vol24 shown as vol25): the override must say so via 「登錄書目作」, and the registry
    // title stays visible in its own 登錄書目 row — never silently replaced.
    const overrideTitle = scene.witnessInfo?.[w.id]?.title;
    const hasOverride = overrideTitle !== undefined && overrideTitle !== null && overrideTitle !== w.title;
    if (hasOverride && !String(overrideTitle).includes("登錄書目作")) {
      throw new BuildError(scene.id, `witnessInfo title for ${w.id} differs from the registry title but does not contain 「登錄書目作」; refusing to silently override the registry title`);
    }
    const displayTitle = hasOverride ? overrideTitle : w.title;
    const registryRow = hasOverride ? `<dt>登錄書目</dt><dd>${esc(w.title)}</dd>` : "";
    return `<article class="card" data-source-id="${esc(w.id)}">
<h3>${esc(displayTitle)}</h3>
<dl>${registryRow}<dt>定位</dt><dd class="loc">${esc(w.locator)}</dd><dt>經文支持</dt><dd>${esc(w.support)}</dd><dt>與另一本的關係</dt><dd>${esc(w.independence)}</dd></dl>
<p><a class="btn" href="${esc(w.url)}" rel="noopener" lang="en">開啟原典（外部網站）</a></p>
</article>`;
  }).join("\n");

  const sawStatic = sawByLine
    ? lines.map((ln) => `<h4>${esc(ln.label)}</h4>${paras(sawByLine[ln.id] || "")}`).join("\n")
    : paras(scene.closing.saw);
  const quotesByLine = lines.length
    ? lines.map((ln) => `<h4>${esc(ln.label)}</h4>${scene.quotes.filter((q) => q.line === ln.id).map((q) => quoteHtml(q, shown, claim.id)).join("")}`).join("\n")
    : otherQuotes;

  const nav = [];
  for (const l of scene.legacy || []) nav.push(`<li><a class="btn" href="${esc(l.href)}">${esc(l.label)}</a></li>`);
  for (const r of scene.related || []) {
    if (scenesBuilt.includes(r)) nav.push(`<li><a class="btn" href="${esc(r)}.html">另一個故事：${esc(related.find((x) => x.id === r)?.title || r)}</a></li>`);
  }

  const data = {
    id: scene.id, title: scene.title, labels: scene.labels, invite: scene.invite, lines, quotes: scene.quotes,
    closing: scene.closing,
    claim: { id: claim.id, statement: claim.statement, differences: claim.differences, limitations: claim.limitations },
    witnesses: Object.fromEntries(witnesses.map((w) => [w.id, { title: w.title, locator: w.locator, support: w.support, url: w.url }])),
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

  return `<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="description" content="${esc(claim.statement)}">
<title>${esc(scene.title)}｜R11 重建原型</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../runtime/ui/v2.css">
${cssLinks.map((h) => `<link rel="stylesheet" href="${esc(h)}">`).join("\n")}
<script>try{var d=document.documentElement,l=localStorage,t=l.getItem("nd-theme");if(t==="light"||t==="dark")d.setAttribute("data-theme",t);if(l.getItem("nd-comfort")==="1")d.classList.add("comfort")}catch(e){}</script>
<link rel="modulepreload" href="../runtime/boot.mjs">
<script type="module" src="../runtime/boot.mjs"></script>
</head>
<body>
<a class="skip" href="#main">跳到內容</a>
<main id="main">
<header class="top">
<p class="proto">R11 重建原型｜尚未正式發布</p>
<h1>${esc(scene.title)}</h1>
<ul class="chips" aria-label="本頁標示">${scene.labels.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
</header>
<div data-shell></div>
<section data-stage="${esc(scene.id)}" aria-label="${esc(scene.title)}：動手玩">
<p class="invite">${esc(inviteText(scene))}</p>
<p class="modern-label">${MODERN}：以下${FRAME_COUNT[scene.staticFrames.length] || scene.staticFrames.length}格是示意的分鏡，不是經文，也不是歷史重建。</p>
<ol class="frames">
${frames}
</ol>
</section>
<div data-caption-host></div>

<section id="story" aria-labelledby="story-h">
<h2 id="story-h">故事全文</h2>
<p class="lead">${esc(claim.statement)}</p>
<h3>故事</h3>
${paras(claim.story)}
<h3>${(scene.witnessesShown || []).length > 2 ? "傳本之間的差異" : "兩個版本的差異"}</h3>
${paras(claim.differences)}
${lineCards ? `<div class="lines">${lineCards}</div>` : ""}
${bothQuotes}
${labHtml}
</section>

<section id="after" class="cols3" aria-labelledby="after-h">
<h2 id="after-h">看完之後：三件事分開看</h2>
<div class="cols">
<div class="col" data-col="saw"><h3>你看到的</h3><p class="small">${MODERN}</p>${sawStatic}</div>
<div class="col" data-col="said"><h3>經文說的</h3><p>${esc(claim.statement)}</p>${quotesByLine}<p class="small">出處見下方「原典出處」。</p></div>
<div class="col" data-col="limits"><h3>模型的限制</h3>${paras(scene.closing.limits)}${claim.limitations && !String(scene.closing.limits).includes(String(claim.limitations).trim()) ? paras(claim.limitations) : ""}</div>
</div>
</section>

<section id="sources" aria-labelledby="src-h">
<h2 id="src-h">原典出處</h2>
${sources}
</section>
${nav.length ? `<nav aria-label="相關頁面"><h2>相關頁面</h2><ul class="plain navlist">${nav.join("")}</ul></nav>` : ""}
<footer class="small"><p>命題 ${esc(claim.id)}｜範圍：${esc(claim.scopeStatus)}｜所有經文性文字逐字取自登錄；${MODERN}的部分均已標示。</p></footer>
</main>
<script type="application/json" id="nd-scene">${json}</script>
</body>
</html>
`;
}

// ---- driver ------------------------------------------------------------------------------
function sourceFiles(root, id) {
  const dir = join(root, "runtime/stages");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f === `${id}.mjs` || f.startsWith(`${id}.`) ).map((f) => join(dir, f)) : [];
  return files.filter((f) => statSync(f).isFile() && f.endsWith(".mjs"));
}

export async function buildAll({ root = DEFAULT_ROOT, scenesDir = join(root, "content/scenes"), outDir = join(root, "s"), log = console.log, registry = null } = {}) {
  const reg = registry || (await loadRegistry(root));
  const found = discoverScenes(scenesDir);
  if (found.length === 0) throw new BuildError("-", `no scenes found in ${scenesDir}`);
  const scenes = [];
  for (const f of found) {
    const mod = await import(pathToFileURL(f.file).href);
    if (!mod.default) throw new BuildError(f.id, "scene file has no default export");
    const scene = mod.default;
    const v = validateScene(scene, { claims: reg.claims, evidence: reg.evidence, root, fileId: f.id });
    scenes.push({ scene, v, file: f.file });
  }
  const published = scenes.filter((s) => s.scene.draft !== true);
  const drafts = scenes.filter((s) => s.scene.draft === true).map((s) => s.scene.id);
  const ids = published.map((s) => s.scene.id);
  const metas = published.map((s) => ({ id: s.scene.id, title: s.scene.title }));
  mkdirSync(outDir, { recursive: true });
  const out = [];
  for (const { scene, file } of scenes.filter((s) => s.scene.draft === true)) {
    // drafts: same source scans as published scenes, nothing written
    for (const sf of [file, ...sourceFiles(root, scene.id)]) {
      const txt = readFileSync(sf, "utf8");
      scanForbidden(txt, sf.slice(root.length + 1));
      scanForbidden(txt, sf.slice(root.length + 1) + " (product)", PRODUCT_FORBIDDEN);
    }
  }
  for (const { scene, v, file } of published) {
    const cssDir = join(root, "assets/v2", scene.id);
    const cssLinks = existsSync(cssDir) ? readdirSync(cssDir).filter((n) => n.endsWith(".css")).sort().map((n) => `../assets/v2/${scene.id}/${n}`) : [];
    for (const extra of scene.styles || []) {
      if (!existsSync(resolve(root, "assets/v2", extra))) throw new BuildError(scene.id, `styles entry ${extra} not found under assets/v2/`);
      cssLinks.push(`../assets/v2/${extra}`);
    }
    const html = renderScene(scene, v, { root, related: metas, scenesBuilt: ids, cssLinks });
    // Rules over every generated byte, and over the stage/view/scene sources.
    scanForbidden(html, `${scene.id}.html`);
    scanForbidden(scrubNegatedStatement(scrubApparatus(scrubRegistryStory(html, v), v), v), `${scene.id}.html (product)`, PRODUCT_FORBIDDEN);
    const scanned = [file, ...sourceFiles(root, scene.id)];
    for (const sf of scanned) {
      const txt = readFileSync(sf, "utf8");
      scanForbidden(txt, sf.slice(root.length + 1));
      // only the scene descriptor may carry verbatim registry apparatus (e.g. closing.limits); stage/view stay unscrubbed
      scanForbidden(sf === file ? scrubApparatus(txt, v) : txt, sf.slice(root.length + 1) + " (product)", PRODUCT_FORBIDDEN);
    }
    const target = join(outDir, `${scene.id}.html`);
    writeFileSync(target, html);
    out.push({ id: scene.id, file: target, bytes: Buffer.byteLength(html), css: cssLinks.length, scanned: scanned.length });
    log(`built ${scene.id}.html  ${Buffer.byteLength(html)} bytes  claim ${scene.claim}  witnesses ${scene.witnessesShown.join("+")}  css ${cssLinks.length}  scanned ${scanned.length} source file(s)`);
  }
  log(`build-v2: ${out.length} scene(s) built, ${drafts.length} skipped${drafts.length ? ` (draft: ${drafts.join(", ")})` : ""}`);
  return out;
}

function arg(name) { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = arg("--root") ? resolve(arg("--root")) : DEFAULT_ROOT;
  buildAll({
    root,
    scenesDir: arg("--scenes") ? resolve(arg("--scenes")) : join(root, "content/scenes"),
    outDir: arg("--out") ? resolve(arg("--out")) : join(root, "s"),
  }).catch((e) => { console.error(String(e.message || e)); process.exit(1); });
}
