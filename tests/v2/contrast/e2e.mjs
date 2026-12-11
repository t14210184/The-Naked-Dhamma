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


// axe reports text drawn over a background IMAGE (the paper grain from view2d/paper.mjs) as "incomplete",
// never as a violation, so a fixed cream paper under dark-theme ink (1.00:1) passed the axe check above.
// axe also skips controls carrying aria-disabled="true", so an operable button dimmed with opacity:.55
// slipped past the axe check too.
// This measures directly:
// 1) every visible text element inside an element with a background image AND an opaque background colour,
// 2) every visible text element on or inside a control carrying aria-disabled="true",
// compositing element and ancestor opacity + backgrounds into fg/bg, and failing below 4.5:1.
const PAPER_PROBE = () => {
  const parse = (c) => {
    if (!c || c === "transparent") return [0, 0, 0, 0];
    const m = c.match(/[\d.]+/g);
    if (!m || m.length < 3) return [0, 0, 0, 0];
    return [Number(m[0]), Number(m[1]), Number(m[2]), m.length >= 4 ? Number(m[3]) : 1];
  };
  const clear = (c) => !c || /rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(c) || parse(c)[3] === 0;
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const over = (top, bot) => {
    const k = 1 - top.a;
    return { r: top.r + bot.r * k, g: top.g + bot.g * k, b: top.b + bot.b * k, a: top.a + bot.a * k };
  };
  const composite = (node, leaf) => {
    let cur = leaf;
    for (let n = node; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const bg = parse(cs.backgroundColor);
      const bgP = { r: bg[0] * bg[3], g: bg[1] * bg[3], b: bg[2] * bg[3], a: bg[3] };
      const inside = over(cur, bgP);
      const rawOp = parseFloat(cs.opacity);
      const op = Number.isFinite(rawOp) ? Math.max(0, Math.min(1, rawOp)) : 1;
      cur = { r: inside.r * op, g: inside.g * op, b: inside.b * op, a: inside.a * op };
    }
    const res = over(cur, { r: 255, g: 255, b: 255, a: 1 });
    return [res.r, res.g, res.b];
  };
  const seen = new Set();
  const out = [];
  const checkNode = (scopeEl, t) => {
    if (seen.has(t)) return;
    if (![...t.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
    const r = t.getBoundingClientRect();
    const tcs = getComputedStyle(t);
    if (!r.width || !r.height || tcs.visibility === "hidden" || t.closest("[hidden]")) return;
    seen.add(t);
    // SVG text paints with fill, not color; a solid fill is the real foreground
    const rawFg = parse(t instanceof SVGElement && /^rgb/.test(tcs.fill) ? tcs.fill : tcs.color);
    const fg = composite(t, { r: rawFg[0] * rawFg[3], g: rawFg[1] * rawFg[3], b: rawFg[2] * rawFg[3], a: rawFg[3] });
    const bg = composite(t, { r: 0, g: 0, b: 0, a: 0 });
    const L1 = lum(fg), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < 4.5) out.push(`${scopeEl.getAttribute("class") || scopeEl.tagName} > ${t.tagName.toLowerCase()}.${t.getAttribute("class") || ""} ${ratio.toFixed(2)}:1 "${t.textContent.trim().slice(0, 16)}"`);
  };
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.backgroundImage !== "none" && !clear(cs.backgroundColor)) {
      for (const t of el.querySelectorAll("*")) checkNode(el, t);
    }
  }
  for (const ctl of document.querySelectorAll('[aria-disabled="true"]')) {
    checkNode(ctl, ctl);
    for (const t of ctl.querySelectorAll("*")) checkNode(ctl, t);
  }
  return out;
};

const scenes = fs.readdirSync(path.join(ROOT, "s")).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).sort();
const R = makeRunner();
R.group("setup");
await R.T("axe-core is available (a missing axe fails this gate)", async () => ok(axeSource, "axe-core not resolvable"));
await R.T("at least one built scene page exists", async () => ok(scenes.length > 0, "no s/*.html"));

if (axeSource && scenes.length) {
  const srv = await startServer();
  const browser = await pick(loadPlaywright()).launch();
  try {
  R.group(`${ENGINE} paper-background probe self-test`);
  await R.T("probe flags light ink and light SVG fill on a fixed cream paper image, not a dark SVG fill (negative case)", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 600 } });
    const page = await ctx.newPage();
    try {
      await page.setContent(`<section style="background:#f1e6cc url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E');color:#efe6d8"><p>lamp</p></section><section style="background:#f1e6cc url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E');color:#2a2118"><p>ok</p></section><section style="background:#f1e6cc url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E');color:#efe6d8"><svg width="120" height="40"><text x="4" y="20" fill="#2a2118">svgok</text><text x="60" y="20" fill="#efe6d8">svglamp</text></svg></section>`);
      const v = await page.evaluate(PAPER_PROBE);
      ok(v.length === 2 && v.some((x) => x.includes('"lamp"')) && v.some((x) => x.includes('"svglamp"')), `expected exactly the light HTML ink and the light SVG fill flagged, got ${JSON.stringify(v)}`);
    } finally { await ctx.close(); }
  });
  await R.T("probe flags an operable aria-disabled button at opacity .55 (element and ancestor opacity, negative case)", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 600 } });
    const page = await ctx.newPage();
    try {
      await page.setContent(`<button type="button" aria-disabled="true" style="opacity:.55;color:#2a2118;background:#fff">dimbtn</button><div style="opacity:.55"><button type="button" aria-disabled="true" style="color:#2a2118;background:#fff">nestbtn</button></div><button type="button" aria-disabled="true" style="opacity:1;color:#2a2118;background:#fff">fullbtn</button>`);
      const v = await page.evaluate(PAPER_PROBE);
      ok(v.length === 2 && v.some((x) => x.includes('"dimbtn"')) && v.some((x) => x.includes('"nestbtn"')) && !v.some((x) => x.includes('"fullbtn"')), `expected both dimmed aria-disabled buttons flagged and full-opacity passed, got ${JSON.stringify(v)}`);
    } finally { await ctx.close(); }
  });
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
          await R.T(`${id}: text over paper backgrounds and aria-disabled controls reaches 4.5:1`, async () => {
            const page = await ctx.newPage();
            try {
              await page.goto(`${srv.origin}/s/${id}.html`, { waitUntil: "load" });
              await page.waitForTimeout(400);
              const v = await page.evaluate(PAPER_PROBE);
              ok(v.length === 0, `${v.length} low-contrast text(s): ${v.slice(0, 4).join(" ; ")}`);
            } finally { await page.close(); }
          });
        }
        await ctx.close();
      }
    }
  } finally { await browser.close(); await srv.close(); }
}
process.exit(R.summary() ? 1 : 0);
