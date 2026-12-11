// Runs every tests/v2/**/*.test.mjs with node:test (builder B's tests are picked up too).
// Browser tests (tests/v2/<scene>/e2e.mjs) are separate: they need a browser.
import { spawnSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

function walk(dir, out = []) {
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith(".test.mjs")) out.push(p);
  }
  return out;
}

const files = walk(HERE);
if (files.length === 0) { console.error("tests/v2/run: no *.test.mjs files found"); process.exit(1); }
const relFiles = files.map((f) => relative(ROOT, f));
console.log(`tests/v2/run: ${files.length} test file(s)\n${relFiles.map((f) => "  " + f).join("\n")}`);
// Windows CreateProcess limits the command line to 32767 chars; passing all
// absolute paths to one child exceeds it as the file count grows. Batch the
// relative paths so each child's joined argument length stays under 8000.
const batches = [];
let batch = [];
let batchLen = 0;
for (const f of relFiles) {
  const nextLen = batch.length === 0 ? f.length : batchLen + 1 + f.length;
  if (batch.length > 0 && nextLen >= 8000) {
    batches.push(batch);
    batch = [f];
    batchLen = f.length;
  } else {
    batch.push(f);
    batchLen = nextLen;
  }
}
if (batch.length > 0) batches.push(batch);
let failedBatches = 0;
for (const b of batches) {
  const r = spawnSync(process.execPath, ["--test", "--test-reporter=spec", ...b], { cwd: ROOT, stdio: "inherit" });
  if (r.error) {
    console.error(`tests/v2/run: spawn error: ${r.error.code ? `${r.error.code} ` : ""}${r.error.message}`);
  }
  if (r.error || r.status === null || r.status !== 0) failedBatches += 1;
}
console.log(`tests/v2/run: ${files.length} test file(s) in ${batches.length} batch(es), failed batches: ${failedBatches}`);
process.exit(failedBatches === 0 ? 0 : 1);
