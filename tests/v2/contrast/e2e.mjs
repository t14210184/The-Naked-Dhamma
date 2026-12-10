// R11 cross-scene text contrast gate (WCAG 2.x AA via axe-core "color-contrast").
// Every built scene page s/<id>.html is loaded in BOTH colour schemes (light, dark) at 390px and
// at 1440px; any axe color-contrast violation fails. Added because per-scene e2e suites only ran
// axe in the default light scheme, so dark-theme text (#3a2a1c on #1b1713, 1.29:1) and dimmed
// idle buttons (opacity .55 → 3.72:1) passed every gate. axe is required: a missing axe is a FAIL,
// never a silent skip. Engine-selectable, so CI also runs it under native WebKit.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { startServer, loadPlaywright, makeRunner, ok, ROOT } from "../view2d/static-server.mjs";
import { pick, ENGINE } from "../engine.mjs";

const require = createRequire(import.meta.url);
let axeSource = null;
try { axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); } catch { /* reported below */ }

const scenes = fs.readdirSync(path.join(ROOT, "s")).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).sort();
const R = makeRunner();
R.group("setup");
await R.T("axe-core is available (a missing axe fails this gate)", async () => ok(axeSource, "axe-core not resolvable"));
await R.T("at least one built scene page exists", async () => ok(scenes.length > 0, "no s/*.html"));

if (axeSource && scenes.length) {
  const srv = await startServer();
  const browser = await pick(loadPlaywright()).launch();
  try {
    for (const scheme of ["light", "dark"]) {
      for (const width of [390, 1440]) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme });
        R.group(`${ENGINE} ${scheme} ${width}`);
        for (const id of scenes) {
          await R.T(`${id}: no color-contrast violations`, async () => {
            const page = await ctx.newPage();
            try {
              await page.goto(`${srv.origin}/s/${id}.html`, { waitUntil: "load" });
              await page.waitForTimeout(400);
              await page.addScriptTag({ content: axeSource });
              const v = await page.evaluate(async () => {
                const r = await window.axe.run(document, { runOnly: ["color-contrast"] });
                return r.violations.flatMap((x) => x.nodes.map((n) => `${n.target.join(" ")} — ${(n.any[0] && n.any[0].message || "").split(".")[0]}`));
              });
              ok(v.length === 0, `${v.length} violation(s): ${v.slice(0, 4).join(" ; ")}`);
            } finally { await page.close(); }
          });
        }
        await ctx.close();
      }
    }
  } finally { await browser.close(); await srv.close(); }
}
process.exit(R.summary() ? 1 : 0);
