// Runs every tests/v2/**/*.test.mjs with node:test (builder B's tests are picked up too).
// Browser tests (tests/v2/<scene>/e2e.mjs) are separate: they need a browser.
import { spawnSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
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
console.log(`tests/v2/run: ${files.length} test file(s)\n${files.map((f) => "  " + f.slice(ROOT.length + 1)).join("\n")}`);
const r = spawnSync(process.execPath, ["--test", "--test-reporter=spec", ...files], { cwd: ROOT, stdio: "inherit" });
process.exit(r.status === null ? 1 : r.status);
