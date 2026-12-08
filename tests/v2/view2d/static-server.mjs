// Tiny static file server for browser tests. Serves the repository root read-only on 127.0.0.1.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const MIME = { ".html": "text/html;charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };

export async function startServer(root = ROOT) {
  const server = http.createServer((q, r) => {
    const rel = decodeURIComponent(q.url.split("?")[0]);
    const f = path.join(root, rel);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end("not found"); }
    r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    r.end(fs.readFileSync(f));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((ok) => server.close(ok)) };
}

// playwright is preinstalled globally (NODE_PATH); ES modules ignore NODE_PATH, so go through require.
export function loadPlaywright() {
  return createRequire(import.meta.url)("playwright");
}

export function makeRunner() {
  const results = [];
  let label = "";
  return {
    results,
    group(l) { label = l; },
    async T(name, fn) {
      try { await fn(); results.push({ label, name, ok: true }); console.log(`PASS ${label} ${name}`); }
      catch (e) {
        const msg = String((e && e.message) || e).split("\n").slice(0, 3).join(" | ");
        results.push({ label, name, ok: false, msg }); console.log(`FAIL ${label} ${name} :: ${msg}`);
      }
    },
    summary() {
      const pass = results.filter((r) => r.ok).length;
      console.log(`\n${pass}/${results.length} checks passed`);
      return results.length - pass;
    },
  };
}

export const ok = (c, m) => { if (!c) throw new Error(m); };
export const eq = (a, b, m) => { if (a !== b) throw new Error(`${m || "expected"}: got ${JSON.stringify(a)} want ${JSON.stringify(b)}`); };
