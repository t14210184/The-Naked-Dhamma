import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { mkdirSync } from "node:fs";
const dir = process.env.SHOTS_DIR || "/tmp/claude-0/s/044939893251/scratchpad/shots-tracks"; mkdirSync(dir, { recursive: true });
const { port, close } = await startServer();
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Number(process.env.W||390), height: Number(process.env.H||844) }, deviceScaleFactor: 2 });
p.on("console", m => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
p.on("pageerror", e => console.log("PAGEERR", e.message));
await p.goto(`http://127.0.0.1:${port}/tests/v2/tracks/harness.html${process.env.Q || ""}`);
await p.waitForFunction(() => window.__tkReady);
const steps = (process.env.STEPS || "").split(",").filter(Boolean);
let n = 0;
for (const s of steps) {
  if (s === "shot") { await p.locator(process.env.SEL || "body").first().screenshot({ path: `${dir}/q-${n++}.png` }); continue; }
  if (s === "wait") { await p.waitForTimeout(1200); continue; }
  await p.evaluate(t => window.__tk.store.dispatch({ type: t }), s);
}
await p.screenshot({ path: `${dir}/q-final.png` });
await b.close(); await close();
