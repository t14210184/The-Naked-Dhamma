// R11 product-state gate. Separate from the single R9 content-scope phase line:
// it never reads, changes or widens R9 content eligibility. It only decides where
// R11 prototype files may live and keeps them out of any candidate package until a
// later owner-approved acceptance state exists (none is defined yet).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const PLAN = "docs/CONSTRUCTION_R9.md";
const R9_PHASES = ["SCOPE_TRANSITION", "CANDIDATE_ACCEPTANCE"];
const PRODUCT_STATES = ["R11_REBUILD"];
const PROTOTYPE = ["runtime/", "content/", "s/", "assets/v2/", "tests/v2/", "scripts/build-v2.mjs"];
// Old entry outputs must stay byte-identical during R11_REBUILD (git blob ids at the
// R11 start). Changing this table is a reviewed governance change, not a builder fix.
const LEGACY_BLOBS = Object.freeze({
  "index.html": "4a29386245e4dac8159f5aacdc51a28aee2ef7c5",
  "merit.html": "1c6f00ed473a210112cbdc508d73ffd79bde8678",
  "history.html": "59dbdef8b63a3a5debfd3d859144960156d4dfc3",
  "history-research.html": "fb18af9312e2e29978d0caed3bcde6b598e98182",
  "r9-history.js": "35e4a4a611aefed605ed5fe1e82552b91c205812"
});
const ROOT_HTML = ["history-research.html", "history.html", "index.html", "merit.html"];

const isPrototype = p => PROTOTYPE.some(x => x.endsWith("/") ? p.startsWith(x) : p === x);
const gitBlob = b => createHash("sha1").update(Buffer.from("blob " + b.length + "\0")).update(b).digest("hex");

export function readStates(plan) {
  const r9 = [...plan.matchAll(/^狀態：([A-Z_]+)。/gm)];
  assert.equal(r9.length, 1, "R11 gate: R9 content phase line must stay exactly one");
  assert.ok(R9_PHASES.includes(r9[0][1]), "R11 gate: unknown R9 content phase " + r9[0][1]);
  const p = [...plan.matchAll(/^產品狀態：([A-Z0-9_]+)。/gm)];
  assert.ok(p.length <= 1, "R11 gate: product state must appear at most once");
  const product = p.length ? p[0][1] : "R9_PRODUCT";
  assert.ok(product === "R9_PRODUCT" || PRODUCT_STATES.includes(product), "R11 gate: unknown product state " + product);
  return { r9: r9[0][1], product };
}

export function checkTree({ product, files, blob }) {
  const proto = files.filter(isPrototype);
  if (product === "R9_PRODUCT") assert.equal(proto.length, 0, "R11 gate: prototype files require 產品狀態：R11_REBUILD。 " + proto.slice(0, 3).join(","));
  const html = files.filter(f => !f.includes("/") && f.endsWith(".html")).sort();
  assert.deepEqual(html, ROOT_HTML, "R11 gate: no new or removed root pages; story pages live under s/");
  if (product === "R11_REBUILD") for (const [p, sha] of Object.entries(LEGACY_BLOBS)) assert.equal(blob(p), sha, "R11 gate: legacy output changed during R11_REBUILD: " + p);
  return proto.length;
}

export function checkPackage(dir) {
  const leaked = [];
  (function walk(rel) {
    const abs = resolve(dir, rel), st = lstatSync(abs);
    if (st.isDirectory()) { for (const n of readdirSync(abs)) walk(rel ? rel + "/" + n : n); return; }
    if (isPrototype(rel) || (rel.endsWith(".html") && rel.includes("/") && rel.startsWith("s/"))) leaked.push(rel);
  })("");
  assert.equal(leaked.length, 0, "R11 gate: prototype must not enter candidate package before R11 acceptance: " + leaked.slice(0, 3).join(","));
  return true;
}

function selfTest() {
  const plan = (r9, prod) => "前言\n狀態：" + r9 + "。說明\n" + (prod ? "產品狀態：" + prod + "。說明\n" : "") + "產品狀態說明（非狀態行）\n";
  assert.deepEqual(readStates(plan("CANDIDATE_ACCEPTANCE", "R11_REBUILD")), { r9: "CANDIDATE_ACCEPTANCE", product: "R11_REBUILD" });
  assert.deepEqual(readStates(plan("SCOPE_TRANSITION")), { r9: "SCOPE_TRANSITION", product: "R9_PRODUCT" });
  // Renaming the R9 content phase to R11_REBUILD is refused (same regex as verify-content-scope).
  assert.throws(() => readStates(plan("R11_REBUILD", "R11_REBUILD")), /exactly one/);
  assert.throws(() => readStates(plan("PRODUCT_REBUILD", "R11_REBUILD")), /unknown R9 content phase/);
  assert.throws(() => readStates(plan("CANDIDATE_ACCEPTANCE", "R11_ACCEPTED")), /unknown product state/);
  assert.throws(() => readStates(plan("CANDIDATE_ACCEPTANCE", "R11_REBUILD") + "產品狀態：R11_REBUILD。\n"), /at most once/);
  assert.throws(() => readStates("狀態：CANDIDATE_ACCEPTANCE。\n狀態：SCOPE_TRANSITION。\n"), /exactly one/);
  const base = [...ROOT_HTML, "r9-history.js", "scripts/build-history.mjs"], blob = p => LEGACY_BLOBS[p];
  assert.equal(checkTree({ product: "R9_PRODUCT", files: base, blob }), 0);
  assert.throws(() => checkTree({ product: "R9_PRODUCT", files: [...base, "runtime/core/store.mjs"], blob }), /require 產品狀態/);
  assert.equal(checkTree({ product: "R11_REBUILD", files: [...base, "runtime/core/store.mjs", "s/drum.html", "scripts/build-v2.mjs"], blob }), 3);
  assert.throws(() => checkTree({ product: "R11_REBUILD", files: [...base, "drum.html"], blob }), /no new or removed root pages/);
  assert.throws(() => checkTree({ product: "R11_REBUILD", files: base, blob: p => p === "history.html" ? "0".repeat(40) : blob(p) }), /legacy output changed/);
  const tmp = mkdtempSync(resolve(tmpdir(), "r11-package-"));
  try {
    writeFileSync(resolve(tmp, "index.html"), "ok"); mkdirSync(resolve(tmp, "assets/history"), { recursive: true }); writeFileSync(resolve(tmp, "assets/history/a.webp"), "a");
    assert.equal(checkPackage(tmp), true);
    for (const leak of ["s/drum.html", "runtime/core/store.mjs", "assets/v2/drum.css", "content/scenes/drum.scene.mjs"]) {
      const f = resolve(tmp, leak); mkdirSync(resolve(f, ".."), { recursive: true }); writeFileSync(f, "x");
      assert.throws(() => checkPackage(tmp), /must not enter candidate package/, leak);
      rmSync(f);
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  assert.equal(gitBlob(Buffer.from("")), "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
  console.log("R11 product-state self-test: 2 positive state reads, 5 negative state reads, 3 tree positives, 3 tree negatives, 4 package leaks rejected.");
}

const args = process.argv.slice(2);
selfTest();
if (args[0] !== "--self-test") {
  const { r9, product } = readStates(readFileSync(PLAN, "utf8"));
  const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const n = checkTree({ product, files, blob: p => gitBlob(readFileSync(p)) });
  if (args[0] === "--package") { assert.equal(args.length, 2, "usage: --package <dir>"); checkPackage(args[1]); }
  else assert.equal(args.length, 0, "usage: [--self-test | --package <dir>]");
  console.log("R11_PRODUCT_STATE_PASS: " + JSON.stringify({ r9, product, prototypeFiles: n, package: args[0] === "--package" ? args[1] : null }));
}
