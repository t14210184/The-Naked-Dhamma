// Tiny static server for the harness (test only). Serves the repo root.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const TYPES = { ".html": "text/html; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json" };
export function startServer(port = 0) {
  const srv = createServer(async (req, res) => {
    try {
      const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      const f = normalize(resolve(ROOT, "." + p));
      if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      const b = await readFile(f);
      res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" });
      res.end(b);
    } catch { res.writeHead(404); res.end("not found"); }
  });
  return new Promise(r => srv.listen(port, "127.0.0.1", () => r({ srv, port: srv.address().port })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { port } = await startServer(Number(process.env.PORT || 8765)); console.log("http://127.0.0.1:" + port + "/tests/v2/rahula/harness.html"); }
