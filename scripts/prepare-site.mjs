import {
  cpSync, mkdirSync, rmSync, existsSync, readFileSync, writeFileSync, readdirSync, statSync
} from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, resolve, relative, dirname } from "node:path";
import { pathToFileURL } from "node:url";

const ENTRY_FILES = [
  "index.html",
  "merit.html",
  "history.html",
  "history-research.html",
  "assets/history/history.css",
  "assets/history/history.js",
  "assets/history/research.js"
];

const FORBIDDEN_PREFIXES = ["docs/", "inputs/", "scripts/", "qa-screenshots/", ".git/", ".github/", "node_modules/", "versions/"];
const SOCIAL_FILES = ["social-index.png", "social-merit.png", "social-history.png", "social-history-research.png"];

function sha256File(absPath) {
  return createHash("sha256").update(readFileSync(absPath)).digest("hex");
}

function gitInfo() {
  try {
    const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const branch = execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { encoding: "utf8" }).trim();
    return { sha, branch };
  } catch {
    return { sha: process.env.GITHUB_SHA || "unknown", branch: process.env.GITHUB_REF_NAME || "unknown" };
  }
}

export function collectReferencedAssets(baseDir = ".") {
  const refs = new Set();
  for (const rel of ENTRY_FILES) {
    const p = resolve(baseDir, rel);
    if (!existsSync(p)) throw new Error(`Missing required entry file in ${baseDir}: ${rel}`);
    const content = readFileSync(p, "utf8");
    for (const m of content.matchAll(/(?:assets\/[a-zA-Z0-9_./\-]+|social-[a-z-]+\.png)/g)) {
      refs.add(m[0]);
    }
  }
  return [...refs].sort();
}

export function verifyRightsLedger(ledgerPath, baseDir = ".") {
  if (!existsSync(ledgerPath)) throw new Error(`Missing rights ledger: ${ledgerPath}`);
  const lines = readFileSync(ledgerPath, "utf8").trim().split(/\r?\n/);
  const cols = lines[0].split("\t");
  const idx = name => cols.indexOf(name);
  const verified = [];
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split("\t");
    const statusIdx = idx("status");
    if (statusIdx >= 0 && row[statusIdx] !== "EMBEDDED") continue;
    const localFile = row[idx("local_file")];
    const expectedSha = row[idx("file_SHA256")];
    const abs = resolve(baseDir, localFile);
    if (!existsSync(abs)) throw new Error(`Ledger ${ledgerPath}: missing file ${localFile}`);
    const actualSha = sha256File(abs);
    if (actualSha !== expectedSha) {
      throw new Error(`Ledger ${ledgerPath}: SHA256 mismatch for ${localFile} (expected ${expectedSha}, got ${actualSha})`);
    }
    verified.push(localFile);
  }
  return verified;
}

function walkFiles(dir, root = dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const st = statSync(abs);
    if (st.isDirectory()) {
      out.push(...walkFiles(abs, root));
    } else {
      out.push(relative(root, abs).replace(/\\/g, "/"));
    }
  }
  return out.sort();
}

export function verifySiteBundle(siteDir, { requireSocial = false } = {}) {
  const root = resolve(siteDir);
  if (!existsSync(root)) throw new Error(`Site bundle directory missing: ${siteDir}`);
  const present = walkFiles(root);
  for (const f of present) {
    if (FORBIDDEN_PREFIXES.some(p => f.startsWith(p))) {
      throw new Error(`Forbidden private/dev path inside site bundle: ${f}`);
    }
  }
  const refs = collectReferencedAssets(root);
  const missing = [];
  for (const r of refs) {
    if (r.startsWith("social-") && !requireSocial) continue;
    const abs = resolve(root, r);
    if (!existsSync(abs) || statSync(abs).size === 0) missing.push(r);
  }
  if (missing.length) {
    throw new Error(`Missing or empty referenced asset(s) in site bundle (${root}): ${missing.join(", ")}`);
  }
  if (requireSocial) {
    for (const s of SOCIAL_FILES) {
      const abs = resolve(root, s);
      if (!existsSync(abs) || statSync(abs).size === 0) {
        throw new Error(`Missing required social preview image in site bundle: ${s}`);
      }
    }
  }
  const requiredEntries = [...ENTRY_FILES, ".nojekyll"];
  for (const req of requiredEntries) {
    if (!existsSync(resolve(root, req))) throw new Error(`Missing entry file in bundle: ${req}`);
  }
  return { root, refsCount: refs.length, files: present };
}

export function writeReleaseManifest(siteDir, { channel = "production-staging" } = {}) {
  const root = resolve(siteDir);
  const { sha, branch } = gitInfo();
  const files = walkFiles(root).filter(f => f !== "release-manifest.json");
  const fileEntries = files.map(f => {
    const abs = resolve(root, f);
    return { path: f, bytes: statSync(abs).size, sha256: sha256File(abs) };
  });
  const digestInput = fileEntries.map(e => `${e.sha256}  ${e.path}`).join("\n");
  const bundleSha256 = createHash("sha256").update(digestInput).digest("hex");
  const manifest = {
    sourceRepo: "t14210184/The-Naked-Dhamma",
    sourceBranch: branch,
    commitSha: sha,
    channel,
    generatedAt: new Date().toISOString(),
    fileCount: fileEntries.length,
    bundleSha256,
    files: fileEntries
  };
  writeFileSync(resolve(root, "release-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  return manifest;
}

export function buildSiteBundle(siteDir = "_site", { candidatePreview = false, requireSocial = false } = {}) {
  const root = resolve(siteDir);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });

  // 1. Validate both source rights ledgers strictly before staging
  const evidVerified = verifyRightsLedger("docs/HISTORY_IMAGES_RIGHTS.tsv", ".");
  const illusVerified = verifyRightsLedger("docs/HISTORY_ILLUSTRATIONS_RIGHTS.tsv", ".");

  // 2. Stage whitelisted HTML/CSS/JS entry files
  for (const rel of ENTRY_FILES) {
    const dst = resolve(root, rel);
    mkdirSync(dirname(dst), { recursive: true });
    cpSync(resolve(rel), dst);
  }

  // 3. Stage EVERY referenced local asset file (all evidence JPGs + all WebP illustrations)
  const refs = collectReferencedAssets(".");
  const stagedAssets = [];
  for (const rel of refs) {
    if (rel.startsWith("social-")) continue; // Generated by render-social.py or finalized afterwards
    const src = resolve(rel);
    if (!existsSync(src)) throw new Error(`Referenced source asset missing on disk: ${rel}`);
    const dst = resolve(root, rel);
    mkdirSync(dirname(dst), { recursive: true });
    cpSync(src, dst);
    stagedAssets.push(rel);
  }

  // Ensure every file recorded in both ledgers is actually included in the bundle
  for (const mustHave of [...evidVerified, ...illusVerified]) {
    if (!existsSync(resolve(root, mustHave))) {
      throw new Error(`Rights ledger asset not referenced/staged in bundle: ${mustHave}`);
    }
  }

  // 4. Optional candidate-preview identification ribbon (ONLY when staging isolated preview repo)
  const { sha } = gitInfo();
  if (candidatePreview) {
    const noticeHtml = `<div id="candidate-preview-banner" class="note" style="margin:0 0 12px;padding:10px 14px;font-size:14px;border-left-color:var(--gold,#F0C779);background:var(--surface,#1A292C);color:var(--ink,#EDE8DB)"><strong>候選驗收預覽版</strong>（非正式上線 main 版本）｜來源：<a href="https://github.com/t14210184/The-Naked-Dhamma/pull/10" target="_blank" rel="noopener noreferrer" style="color:var(--accent,#A5E0C7);font-weight:800">t14210184/The-Naked-Dhamma PR #10</a> · Commit <code>${sha.slice(0, 7)}</code></div>`;
    for (const htmlFile of ["history.html", "history-research.html"]) {
      const p = resolve(root, htmlFile);
      let s = readFileSync(p, "utf8");
      s = s.replace(/<html([^>]*)>/, (_, attrs) => `<html${attrs.replace(/\sdata-channel="[^"]*"/g, "")} data-channel="candidate-preview">`);
      if (htmlFile === "history.html") {
        s = s.replace('<div id="route-notice"', noticeHtml + '\n        <div id="route-notice"');
      } else {
        s = s.replace(/(<main\b[^>]*>)/, `$1\n    <div class="container" style="padding-top:12px">${noticeHtml}</div>`);
      }
      writeFileSync(p, s);
    }
  }

  writeFileSync(resolve(root, ".nojekyll"), "");
  verifySiteBundle(root, { requireSocial: false });
  const manifest = writeReleaseManifest(root, { channel: candidatePreview ? "candidate-preview" : "production-staging" });
  if (requireSocial) {
    verifySiteBundle(root, { requireSocial: true });
  }
  return { root, evidVerified: evidVerified.length, illusVerified: illusVerified.length, stagedAssets: stagedAssets.length, manifest };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const args = process.argv.slice(2);
  const finalize = args.includes("--finalize");
  const verifyOnly = args.includes("--verify");
  const candidatePreview = args.includes("--candidate-preview");
  const requireSocial = args.includes("--require-social");
  const dirArg = args.find(a => !a.startsWith("--")) || "_site";

  if (verifyOnly) {
    const res = verifySiteBundle(dirArg, { requireSocial });
    console.log("SITE_BUNDLE_VERIFIED", JSON.stringify({ root: res.root, refsCount: res.refsCount, totalFiles: res.files.length }));
  } else if (finalize) {
    let channel = candidatePreview ? "candidate-preview" : "production-staging";
    const mfPath = resolve(dirArg, "release-manifest.json");
    if (!candidatePreview && existsSync(mfPath)) {
      try { channel = JSON.parse(readFileSync(mfPath, "utf8")).channel || channel; } catch {}
    }
    verifySiteBundle(dirArg, { requireSocial: true });
    const manifest = writeReleaseManifest(dirArg, { channel });
    console.log("SITE_MANIFEST_FINALIZED", JSON.stringify({ fileCount: manifest.fileCount, bundleSha256: manifest.bundleSha256, commitSha: manifest.commitSha, channel: manifest.channel }));
  } else {
    const res = buildSiteBundle(dirArg, { candidatePreview, requireSocial });
    console.log("SITE_BUNDLE_BUILT", JSON.stringify({
      root: res.root,
      evidVerified: res.evidVerified,
      illusVerified: res.illusVerified,
      stagedAssets: res.stagedAssets,
      fileCount: res.manifest.fileCount,
      bundleSha256: res.manifest.bundleSha256
    }));
  }
}
