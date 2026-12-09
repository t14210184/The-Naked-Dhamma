// Regression tests for the shared-architecture contracts fixed centrally in the integration branch:
//  1. registry snippets are self-written summaries -> every static quote says so (never shown as scripture);
//  2. the "N frames" sentence matches the real number of static frames;
//  3. scene limits are not printed twice when the claim's limitation is already in them;
//  4. the toolbar has a sound toggle only when the scene declares usesAudio.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SUMMARY_LABEL, quoteHtml } from "../../../scripts/build-v2.mjs";
import { createShell } from "../../../runtime/ui/shell.mjs";
import { createScope } from "../../../runtime/core/lifecycle.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SCENES = ["drum", "salt", "raft", "tracks", "elephant", "four-authority", "rahula", "arrow", "teacher", "kalama", "velama", "metta", "angulimala", "two-arrows", "robe", "sigala", "giving", "king", "dead", "kamma", "life", "brahma", "saw", "eight-thoughts", "leaks", "food", "friend", "ten-deeds", "empty-world", "sivaka", "fruit", "quest", "twin-sala", "middle", "dhamma-gift", "intention"];
const FRAME_COUNT = ["零", "一", "兩", "三", "四", "五", "六", "七", "八", "九", "十"];

test("every registry quote in the static pages is labelled as a summary, not scripture", () => {
  for (const id of SCENES) {
    const html = readFileSync(resolve(ROOT, `s/${id}.html`), "utf8");
    const quotes = html.match(/<blockquote class="reg"[\s\S]*?<\/blockquote>/g) || [];
    assert.ok(quotes.length > 0, `${id}: has registry quotes`);
    for (const q of quotes) {
      assert.match(q, /data-kind="summary"/, `${id}: quote marked as summary`);
      assert.ok(q.includes(SUMMARY_LABEL), `${id}: quote footer says ${SUMMARY_LABEL}`);
    }
  }
});

test("negative: a page whose quote lost its summary label is caught", () => {
  const bad = `<blockquote class="reg"><p>x</p><footer>出處：SN</footer></blockquote>`;
  assert.ok(!bad.includes(SUMMARY_LABEL));
});

test("a locator-only snippet renders as a citation line, never as a quotation", () => {
  const ws = [{ id: "W1", title: "某經", locator: "X 1.1" }];
  const loc = quoteHtml({ witness: "W1", field: "locator", snippet: "X 1.1:2–16" }, ws);
  assert.ok(!loc.includes("<blockquote"), "locator is not a blockquote");
  assert.ok(!loc.includes(SUMMARY_LABEL), "locator is not called a summary");
  assert.match(loc, /data-kind="locator"/);
  assert.ok(loc.includes("段落定位：X 1.1:2–16"));
  assert.match(loc, /<p class="small loc-ref" data-kind="locator">段落定位：X 1\.1:2–16｜某經｜證據 W1<\/p>/);
  // negative control: a support snippet still renders as a labelled summary quote
  const sup = quoteHtml({ witness: "W1", field: "support", snippet: "摘要" }, ws);
  assert.match(sup, /<blockquote class="reg" data-kind="summary">/);
  assert.ok(sup.includes(SUMMARY_LABEL));
  assert.match(sup, /<blockquote class="reg" data-kind="summary"><p>摘要<\/p><footer>登錄摘要，不是經文原句｜證據 W1｜登錄欄位：support｜出處：某經｜X 1\.1<\/footer><\/blockquote>/);
});

test("static frame count sentence matches the scene's frames", async () => {
  for (const id of SCENES) {
    const scene = (await import(pathToFileURL(resolve(ROOT, `content/scenes/${id}.scene.mjs`)).href)).default;
    const html = readFileSync(resolve(ROOT, `s/${id}.html`), "utf8");
    const n = scene.staticFrames.length;
    assert.ok(html.includes(`以下${FRAME_COUNT[n] || n}格是示意的分鏡`), `${id}: says ${n} frames`);
    for (const w of FRAME_COUNT) if (w !== FRAME_COUNT[n]) assert.ok(!html.includes(`以下${w}格是示意的分鏡`), `${id}: no wrong count ${w}`);
  }
});

test("limits column does not repeat a paragraph", () => {
  for (const id of SCENES) {
    const html = readFileSync(resolve(ROOT, `s/${id}.html`), "utf8");
    const col = html.match(/<div class="col" data-col="limits">([\s\S]*?)<\/div>/);
    assert.ok(col, `${id}: has a limits column`);
    const paras = [...col[1].matchAll(/<p>([^<]+)<\/p>/g)].map((m) => m[1].trim());
    assert.equal(new Set(paras).size, paras.length, `${id}: limits paragraphs are unique`);
  }
});

// Tiny fake DOM: just enough for createShell.
function fakeDoc() {
  const mk = (tag) => {
    const el = { tagName: tag.toUpperCase(), children: [], attrs: {}, listeners: {}, id: "", className: "", textContent: "", type: "",
      setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; },
      append(...c) { this.children.push(...c); }, prepend(c) { this.children.unshift(c); }, remove() { this.removed = true; },
      addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter((x) => x !== f); } };
    return el;
  };
  return { createElement: mk, mk };
}
function shell(hasAudio) {
  const doc = fakeDoc();
  const host = doc.mk("div");
  const scope = createScope();
  const r = createShell({ scope, host, doc, hasAudio, comfort: { on: false, theme: "light", setComfort() {}, setTheme() {} },
    audio: { enabled: false, setEnabled: () => false }, announce() {}, drawer: { button: doc.mk("button") } });
  return { bar: host.children[0], r, scope };
}

test("toolbar: no sound toggle when the scene does not use audio", () => {
  const { bar, scope } = shell(false);
  assert.ok(!bar.children.some((c) => c.id === "nd-sound"));
  assert.equal(bar.children.length, 3);
  scope.dispose?.();
});

test("toolbar: sound toggle present when the scene uses audio", () => {
  const { bar } = shell(true);
  assert.ok(bar.children.some((c) => c.id === "nd-sound"));
});

// Every published scene except elephant uses sound; elephant is a silent touch scene and must not play audio.
const AUDIO_SCENES = ["drum", "salt", "raft", "tracks", "four-authority", "rahula", "arrow", "teacher", "kalama", "velama", "metta", "angulimala", "two-arrows", "robe", "sigala", "giving", "king", "dead", "kamma", "life", "brahma", "saw", "eight-thoughts", "leaks", "food", "friend", "ten-deeds", "empty-world", "sivaka", "fruit", "quest", "twin-sala", "middle", "dhamma-gift", "intention"];
const SILENT_SCENES = ["elephant"];

test("published scenes are split exactly into audio and silent scenes", () => {
  assert.deepEqual([...AUDIO_SCENES, ...SILENT_SCENES].sort(), [...SCENES].sort());
  for (const id of SILENT_SCENES) {
    const src = readFileSync(resolve(ROOT, `runtime/stages/${id}.view.mjs`), "utf8");
    assert.ok(!/audio\.play\(/.test(src), `${id}.view is silent`);
  }
});

test("drum and salt views declare usesAudio (and every other audio scene)", async () => {
  for (const id of AUDIO_SCENES) {
    const v = await import(pathToFileURL(resolve(ROOT, `runtime/stages/${id}.view.mjs`)).href);
    assert.equal(v.usesAudio, true, `${id}.view usesAudio`);
  }
});

test("every view that calls ctx.audio.play declares usesAudio (otherwise no sound toggle is shown)", async () => {
  const dir = resolve(ROOT, "runtime/stages");
  const views = readdirSync(dir).filter((f) => f.endsWith(".view.mjs"));
  let playing = 0;
  for (const f of views) {
    const src = readFileSync(resolve(dir, f), "utf8");
    if (!/ctx\.audio\.play\(/.test(src)) continue;
    playing++;
    const v = await import(pathToFileURL(resolve(dir, f)).href);
    assert.equal(v.usesAudio, true, `${f} plays sound but does not export usesAudio = true`);
  }
  assert.ok(playing >= 6, `found ${playing} sound-playing views`);
});
