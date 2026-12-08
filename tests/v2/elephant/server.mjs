// Tiny static server for the test harness (serves the repository root; no network access beyond localhost).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const MIME = { ".html": "text/html; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };

export function startServer(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://x");
      const file = normalize(join(ROOT, decodeURIComponent(url.pathname)));
      if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403).end("forbidden"); return; }
      const st = await stat(file);
      if (!st.isFile()) { res.writeHead(404).end("not found"); return; }
      res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
      res.end(await readFile(file));
    } catch { res.writeHead(404).end("not found"); }
  });
  return new Promise(ok => server.listen(port, "127.0.0.1", () => ok({ server, port: server.address().port, close: () => new Promise(r => server.close(r)) })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = await startServer(Number(process.env.PORT || 0));
  console.log(`http://127.0.0.1:${s.port}/tests/v2/elephant/harness.html`);
}
