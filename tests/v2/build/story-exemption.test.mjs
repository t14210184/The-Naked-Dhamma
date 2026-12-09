import test from "node:test";
import assert from "node:assert/strict";
import { scanForbidden, scrubApparatus, scrubRegistryStory, PRODUCT_FORBIDDEN } from "../../../scripts/build-v2.mjs";

// Holder ruling: 「成就」 in the registry story is classical wording (attainment), not a product reward. Only a verbatim
// registry story paragraph inside the rendered 故事全文 section is exempt; the product blacklist itself is unchanged.
const claim = { story: "他仍認為這種成就不通向自己所求的究竟安隱，選擇繼續。\n第二段沒有問題的故事文字。", differences: "", limitations: "" };
const P = "<p>他仍認為這種成就不通向自己所求的究竟安隱，選擇繼續。</p>";
const section = (inner) => `<section id="story" aria-labelledby="story-h">\n<h2 id="story-h">故事全文</h2>\n${inner}\n</section>`;
const scan = (html) => scanForbidden(scrubApparatus(scrubRegistryStory(html, { claim }), { claim }), "q.html (product)", PRODUCT_FORBIDDEN);
const refused = (html) => assert.throws(() => scan(html), { message: "forbidden term 「成就」 in q.html (product)" });

test("s1: verbatim registry story paragraph inside the story section passes the product scan", () => {
  assert.doesNotThrow(() => scan(`<main>${section(P)}</main>`));
});

test("s2: product wording 成就 outside the story section still fails, even when the story is exempt", () => {
  refused(`<main>${section(P)}<button>解鎖成就</button></main>`);
});

test("s3: a non-verbatim paragraph inside the story section still fails", () => {
  refused(section("<p>他仍認為這種成就不通向自己所求的究竟安隱。</p>"));
  refused(section("<p>你獲得一個成就！</p>"));
});

test("s4: the verbatim story paragraph placed outside the story section still fails", () => {
  refused(`<div class="toast">${P}</div>`);
});

test("s5: two story sections disable the exemption", () => {
  refused(section(P) + section(P));
});

test("s6: the product blacklist still contains 成就 and refuses it in plain product text", () => {
  assert.ok(PRODUCT_FORBIDDEN.includes("成就"));
  assert.throws(() => scanForbidden("前成就後", "p", PRODUCT_FORBIDDEN), { message: "forbidden term 「成就」 in p" });
});

test("s7: no claim story means nothing is scrubbed", () => {
  assert.equal(scrubRegistryStory(section(P), { claim: {} }), section(P));
});
