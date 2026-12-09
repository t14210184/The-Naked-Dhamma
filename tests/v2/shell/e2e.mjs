// WO-R11-SHELL-1440: on every published scene page, no visible control may be covered by anything
// (a toolbar, the source button row, a sticky control strip, a label, an overlay). For each visible,
// enabled control we scroll it into view and ask document.elementFromPoint at its centre: the answer
// must be the control itself or something inside it. Checked at 320 / 390 / 1440, in normal and
// comfort mode, in light and dark theme, and inside the open source drawer.
// A self-test first proves the probe is not vacuous: a fixed strip placed over a real control must be caught.
// Run: node tests/v2/shell/e2e.mjs
import fs from "node:fs";
import path from "node:path";
import { startServer, playwright, recorder, ok, ROOT, openPage } from "../e2e-lib.mjs";
import { pick } from "../engine.mjs";

const pages = fs.readdirSync(path.join(ROOT, "s")).filter((f) => f.endsWith(".html")).sort();
const WIDTHS = [320, 390, 1440];
const CONTROLS = "button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not([tabindex='-1'])";

/** In-page probe: returns the controls under `root` whose centre is owned by some other element. */
const PROBE = async (page, rootSel) => page.evaluate(async ({ rootSel, CONTROLS }) => {
  const root = document.querySelector(rootSel);
  if (!root) return { checked: 0, bad: [`missing root ${rootSel}`] };
  const name = (el) => (el.id ? `#${el.id}` : "") + (el.getAttribute("data-role") ? `[data-role=${el.getAttribute("data-role")}]` : "") + (el.getAttribute("data-act") ? `[data-act=${el.getAttribute("data-act")}]` : "") || `${el.tagName.toLowerCase()}「${(el.textContent || "").trim().slice(0, 12)}」`;
  const visible = (el) => {
    if (el.closest("[hidden],[inert]") || el.disabled) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1;
  };
  const els = [...root.querySelectorAll(CONTROLS)].filter(visible)
    // a link inside running text that wraps across lines has no single solid box: test its first line box
    .filter((el, i, a) => a.indexOf(el) === i);
  const bad = [];
  let checked = 0;
  for (const el of els) {
    if (el.closest(".sr,.sr-only,.skip")) continue;
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const rects = el.getClientRects();
    const r = rects.length ? rects[0] : el.getBoundingClientRect();
    const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1);
    const y = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1);
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) { bad.push(`${name(el)} cannot be scrolled into the viewport`); continue; }
    const hit = document.elementFromPoint(x, y);
    checked++;
    if (!hit || !(hit === el || el.contains(hit) || (el.tagName === "SUMMARY" && hit === el.parentElement))) {
      bad.push(`${name(el)} covered by ${hit ? (hit.id ? "#" + hit.id : hit.tagName.toLowerCase() + "." + [...hit.classList].join(".")) : "nothing"} at ${Math.round(x)},${Math.round(y)}`);
    }
  }
  return { checked, bad };
}, { rootSel, CONTROLS });

const srv = await startServer();
const browser = await pick(playwright()).launch();
const R = recorder();
try {
  // ---- self-test: the probe must catch a real obstruction ----
  R.setLabel("self-test");
  await R.T("a fixed strip laid over a control is reported as covering it", async () => {
    const { ctx, page } = await openPage(browser, `${srv.base}/s/${pages[0]}`, { width: 1440, height: 900 });
    await page.evaluate(() => {
      const btn = document.querySelector("#nd-source-btn");
      const r = btn.getBoundingClientRect();
      const strip = document.createElement("div");
      strip.id = "probe-strip";
      strip.style.cssText = `position:fixed;left:0;right:0;top:${Math.max(0, r.top - 4)}px;height:${r.height + 8}px;z-index:99;background:rgba(0,0,0,.01)`;
      document.body.appendChild(strip);
      // keep the strip glued to the button wherever the probe scrolls it
      addEventListener("scroll", () => { const b = btn.getBoundingClientRect(); strip.style.top = `${Math.max(0, b.top - 4)}px`; }, { passive: true });
    });
    const res = await PROBE(page, "body");
    ok(res.bad.some((b) => b.startsWith("#nd-source-btn") && b.includes("probe-strip")), `probe missed the strip: ${JSON.stringify(res.bad.slice(0, 3))}`);
    await ctx.close();
  });

  for (const file of pages) {
    for (const width of WIDTHS) {
      for (const mode of ["normal", "comfort", "dark"]) {
        R.setLabel(`${file} ${width} ${mode}`);
        const { ctx, page, errs } = await openPage(browser, `${srv.base}/s/${file}`, { width, height: width >= 1000 ? 900 : 844 });
        if (mode === "comfort") await page.click("#nd-comfort");
        if (mode === "dark") await page.click("#nd-theme");
        await page.waitForTimeout(50);
        await R.T("no control is covered by anything", async () => {
          const res = await PROBE(page, "body");
          ok(res.checked > 0, "no controls found");
          ok(res.bad.length === 0, res.bad.slice(0, 6).join(" ; "));
        });
        if (mode !== "dark") {
          await R.T("inside the open source drawer no control is covered", async () => {
            await page.evaluate(() => scrollTo(0, 0));
            await page.click("#nd-source-btn");
            await page.waitForSelector("#nd-source-dialog[open]");
            const res = await PROBE(page, "#nd-source-dialog");
            ok(res.checked > 0, "no controls in drawer");
            ok(res.bad.length === 0, res.bad.slice(0, 6).join(" ; "));
            await page.click("[data-close-sources]");
          });
        }
        await R.T("no page errors", async () => ok(errs.page.length === 0, errs.page.join(" | ")));
        await ctx.close();
      }
    }
  }
} finally {
  await browser.close();
  await srv.close();
}
process.exit(R.summary() ? 1 : 0);
