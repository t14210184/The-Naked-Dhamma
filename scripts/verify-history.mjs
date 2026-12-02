import assert from "node:assert/strict";
import { Script } from "node:vm";
import { readFileSync, mkdirSync, existsSync, statSync, cpSync, mkdtempSync, rmSync, unlinkSync } from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { chromium, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { EVIDENCE_ITEMS } from "./data/evidence-registry.mjs";
import { CLAIMS } from "./data/claims-registry.mjs";
import { validateSourceCorpus } from "./data/source-restoration.mjs";
import { validatePrimarySourceIntegrity, FOUR_AUTHORITY_UNITS } from "./data/parallel-alignments.mjs";
import { verifySiteBundle, verifyRightsLedger, buildSiteBundle } from "./prepare-site.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

const ALL_STATIONS = [
  "four", "drum", "teacher", "kalama", "rahula", "direction", "truth",
  "evidence", "transmission", "history", "branches", "south",
  "mahayana", "texts", "china", "chan", "tibet", "politics",
  "japan", "women", "modern", "lab"
];
const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440];
const ALLOWED_COV_STATES = new Set([
  "SEMANTIC_VERIFIED",
  "INVENTORY_ONLY",
  "PRIMARY_PENDING",
  "INSUFFICIENT_DATA",
  "ACCESS_LIMITED",
  "RIGHTS_EXCEPTION"
]);
const ALLOWED_URL_DISPOSITIONS = new Set([
  "KEPT",
  "RESTORED",
  "REPLACED_EQUIVALENT",
  "EXCLUDED_MIRROR_OR_REDUNDANT"
]);

function validateHtmlStatic(label, html) {
  for (const m of html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    new Script(m[1], { filename: label + "-inline.js" });
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]);
  assert.equal(ids.length, new Set(ids).size, `${label}: duplicate IDs`);
  const idSet = new Set(ids);
  const broken = [...html.matchAll(/href="#([^"]+)"/g)].map(x => x[1]).filter(x => !idSet.has(x));
  assert.equal(broken.length, 0, `${label}: broken internal anchors: ${broken.join(",")}`);
  const leaks = html.match(/(turn\d+search|<Cite\b|<AsyncImage|TODO:|RIGHTS_LINK_ONLY|整間廟|三位專家|左頁｜|右頁｜|最有名的師父)/g);
  assert.equal(leaks, null, `${label}: leaked source or R8 stale markers: ${leaks}`);
  if (label === "history.html") {
    const publicFlow = html.replace(/<section id="library"[\s\S]*$/i, "");
    const jargonLeaks = publicFlow.match(/(ACCESS_BLOCKED|FULLTEXT_CHECKED|PRIMARY_CHECKED|ABSTRACT_ONLY|CATALOG_ONLY|無JS|toy demo|玩具示意|對應原表 T)/g);
    assert.equal(jargonLeaks, null, `${label}: plain-language violation in public flow: ${jargonLeaks}`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    assert(/\bwidth="/.test(m[0]) && /\bheight="/.test(m[0]) && /\balt="/.test(m[0]), `${label}: <img> missing dimensions/alt: ${m[0]}`);
  }
  return idSet;
}

// Original report 23-table structural baseline, mapped to the original row locators.
// This detects deletion, mutation and duplicates in the rendered row HTML; it is not semantic proof.
const REPORT_TABLE_ROWS = {
  "T07": [
    [
      "T07-R01",
      "2660f6be"
    ],
    [
      "T07-R02",
      "44d9852b"
    ],
    [
      "T07-R03",
      "ce09135b"
    ],
    [
      "T07-R04",
      "90847b63"
    ]
  ],
  "T01": [
    [
      "T01-R01",
      "994ec039"
    ],
    [
      "T01-R02",
      "dd5a76dd"
    ],
    [
      "T01-R03",
      "1fe241ec"
    ],
    [
      "T01-R04",
      "bd352fac"
    ],
    [
      "T01-R05",
      "260e35b2"
    ],
    [
      "T01-R06",
      "2d2aadc5"
    ]
  ],
  "T02": [
    [
      "T02-R01",
      "bd1ebd62"
    ],
    [
      "T02-R02",
      "d9471b46"
    ],
    [
      "T02-R03",
      "bd8df4ad"
    ],
    [
      "T02-R04",
      "b3d852ed"
    ],
    [
      "T02-R05",
      "735b8331"
    ],
    [
      "T02-R06",
      "04e3334c"
    ],
    [
      "T02-R07",
      "7492261f"
    ],
    [
      "T02-R08",
      "d3083e90"
    ],
    [
      "T02-R09",
      "c7777c66"
    ],
    [
      "T02-R10",
      "0603b763"
    ],
    [
      "T02-R11",
      "e54e3ae2"
    ]
  ],
  "T03": [
    [
      "T03-R01",
      "0667f858"
    ],
    [
      "T03-R02",
      "d116c751"
    ],
    [
      "T03-R03",
      "baf763a4"
    ],
    [
      "T03-R04",
      "0fce46b4"
    ],
    [
      "T03-R05",
      "91082537"
    ],
    [
      "T03-R06",
      "dce12eac"
    ],
    [
      "T03-R07",
      "d9f137e4"
    ],
    [
      "T03-R08",
      "35e95cd8"
    ],
    [
      "T03-R09",
      "e11f2546"
    ],
    [
      "T03-R10",
      "8074575c"
    ],
    [
      "T03-R11",
      "bc0cbfc7"
    ],
    [
      "T03-R12",
      "8044e599"
    ]
  ],
  "T04": [
    [
      "T04-R01",
      "57ddac51"
    ],
    [
      "T04-R02",
      "b8c0a885"
    ],
    [
      "T04-R03",
      "665d6e7c"
    ],
    [
      "T04-R04",
      "bf5a4f6d"
    ],
    [
      "T04-R05",
      "c00fe049"
    ],
    [
      "T04-R06",
      "e664f219"
    ],
    [
      "T04-R07",
      "4d09d329"
    ],
    [
      "T04-R08",
      "f9757edd"
    ],
    [
      "T04-R09",
      "df5b0745"
    ],
    [
      "T04-R10",
      "bd7c2343"
    ]
  ],
  "T05": [
    [
      "T05-R01",
      "c07ee207"
    ],
    [
      "T05-R02",
      "2d5f61ba"
    ],
    [
      "T05-R03",
      "3349d764"
    ],
    [
      "T05-R04",
      "cb72ff73"
    ]
  ],
  "T06": [
    [
      "T06-R01",
      "f820090a"
    ],
    [
      "T06-R02",
      "5f47bd4d"
    ],
    [
      "T06-R03",
      "47f60150"
    ],
    [
      "T06-R04",
      "893b7f39"
    ],
    [
      "T06-R05",
      "e6a65fa7"
    ],
    [
      "T06-R06",
      "cefa8896"
    ],
    [
      "T06-R07",
      "0e98e9d8"
    ],
    [
      "T06-R08",
      "cc4e3803"
    ],
    [
      "T06-R09",
      "6481c273"
    ],
    [
      "T06-R10",
      "b223aca1"
    ],
    [
      "T06-R11",
      "97cce30c"
    ],
    [
      "T06-R12",
      "158a36cd"
    ]
  ],
  "T08": [
    [
      "T08-R01",
      "3539d933"
    ],
    [
      "T08-R02",
      "fc43aed6"
    ],
    [
      "T08-R03",
      "aa2d16a2"
    ],
    [
      "T08-R04",
      "083a55d8"
    ],
    [
      "T08-R05",
      "97323dbf"
    ],
    [
      "T08-R06",
      "188e0923"
    ],
    [
      "T08-R07",
      "b21980bb"
    ]
  ],
  "T22": [
    [
      "T22-R01",
      "bd15d250"
    ],
    [
      "T22-R02",
      "703843f7"
    ],
    [
      "T22-R03",
      "e1a220a9"
    ],
    [
      "T22-R04",
      "9fe40159"
    ],
    [
      "T22-R05",
      "e92d510c"
    ],
    [
      "T22-R06",
      "39fccae9"
    ],
    [
      "T22-R07",
      "2552d882"
    ],
    [
      "T22-R08",
      "030f844c"
    ],
    [
      "T22-R09",
      "0404eee1"
    ],
    [
      "T22-R10",
      "2d7dc942"
    ]
  ],
  "T09": [
    [
      "T09-R01",
      "a61ece63"
    ],
    [
      "T09-R02",
      "86b8ffdb"
    ],
    [
      "T09-R03",
      "4f330045"
    ]
  ],
  "T10": [
    [
      "T10-R01",
      "9f48a5a6"
    ],
    [
      "T10-R02",
      "4ec34407"
    ],
    [
      "T10-R03",
      "9f128328"
    ],
    [
      "T10-R04",
      "39503a07"
    ],
    [
      "T10-R05",
      "9362b121"
    ],
    [
      "T10-R06",
      "043e1469"
    ],
    [
      "T10-R07",
      "9bc3fca2"
    ],
    [
      "T10-R08",
      "efe78bdf"
    ],
    [
      "T10-R09",
      "32eb3eed"
    ]
  ],
  "T11": [
    [
      "T11-R01",
      "85c13216"
    ],
    [
      "T11-R02",
      "c179d5c1"
    ],
    [
      "T11-R03",
      "89d83e73"
    ],
    [
      "T11-R04",
      "96799a84"
    ],
    [
      "T11-R05",
      "8fed8fae"
    ],
    [
      "T11-R06",
      "ec9353b0"
    ],
    [
      "T11-R07",
      "54cbde57"
    ],
    [
      "T11-R08",
      "b02eefd2"
    ],
    [
      "T11-R09",
      "55dc282e"
    ],
    [
      "T11-R10",
      "90d00d0b"
    ],
    [
      "T11-R11",
      "d148b4a0"
    ],
    [
      "T11-R12",
      "85fa8fdb"
    ],
    [
      "T11-R13",
      "52ea7856"
    ],
    [
      "T11-R14",
      "cb719997"
    ],
    [
      "T11-R15",
      "7271436f"
    ],
    [
      "T11-R16",
      "2aa5ef57"
    ]
  ],
  "T12": [
    [
      "T12-R01",
      "1e647e61"
    ],
    [
      "T12-R02",
      "8fa5b0d2"
    ],
    [
      "T12-R03",
      "80b325b4"
    ],
    [
      "T12-R04",
      "9b3ee3d4"
    ],
    [
      "T12-R05",
      "00ec2094"
    ],
    [
      "T12-R06",
      "a7ca7022"
    ]
  ],
  "T13": [
    [
      "T13-R01",
      "1c5ab215"
    ],
    [
      "T13-R02",
      "4912f9c1"
    ],
    [
      "T13-R03",
      "34c9776b"
    ],
    [
      "T13-R04",
      "790e3194"
    ],
    [
      "T13-R05",
      "9ec7ffdc"
    ]
  ],
  "T14": [
    [
      "T14-R01",
      "60a08dc9"
    ],
    [
      "T14-R02",
      "03207dc0"
    ],
    [
      "T14-R03",
      "01032282"
    ],
    [
      "T14-R04",
      "4cefb451"
    ],
    [
      "T14-R05",
      "67a69242"
    ],
    [
      "T14-R06",
      "e7cd5d51"
    ],
    [
      "T14-R07",
      "47c6aaa4"
    ],
    [
      "T14-R08",
      "6e9980b1"
    ],
    [
      "T14-R09",
      "9d1ac083"
    ]
  ],
  "T15": [
    [
      "T15-R01",
      "c91b61a1"
    ],
    [
      "T15-R02",
      "a1597f28"
    ],
    [
      "T15-R03",
      "f3979285"
    ],
    [
      "T15-R04",
      "f7595599"
    ],
    [
      "T15-R05",
      "9f61e5ef"
    ],
    [
      "T15-R06",
      "e8513363"
    ],
    [
      "T15-R07",
      "81ce38c3"
    ],
    [
      "T15-R08",
      "62cbe80d"
    ]
  ],
  "T16": [
    [
      "T16-R01",
      "758638c7"
    ],
    [
      "T16-R02",
      "ddeb9242"
    ],
    [
      "T16-R03",
      "6d874faa"
    ],
    [
      "T16-R04",
      "63ecb738"
    ],
    [
      "T16-R05",
      "674cfb7c"
    ],
    [
      "T16-R06",
      "af1b9015"
    ],
    [
      "T16-R07",
      "8447b8ce"
    ],
    [
      "T16-R08",
      "883e15fa"
    ]
  ],
  "T17": [
    [
      "T17-R01",
      "4a7ccc9d"
    ],
    [
      "T17-R02",
      "a71ccfb0"
    ],
    [
      "T17-R03",
      "031cf916"
    ],
    [
      "T17-R04",
      "f8e43e77"
    ],
    [
      "T17-R05",
      "001538ba"
    ],
    [
      "T17-R06",
      "76da5e2b"
    ],
    [
      "T17-R07",
      "ce2d42b0"
    ],
    [
      "T17-R08",
      "10d852d7"
    ],
    [
      "T17-R09",
      "88fb228f"
    ],
    [
      "T17-R10",
      "7b2996d4"
    ],
    [
      "T17-R11",
      "dff7f45a"
    ]
  ],
  "T18": [
    [
      "T18-R01",
      "5e4d4b05"
    ],
    [
      "T18-R02",
      "7555e4cc"
    ],
    [
      "T18-R03",
      "ac44144e"
    ],
    [
      "T18-R04",
      "57664be1"
    ],
    [
      "T18-R05",
      "f334dc10"
    ],
    [
      "T18-R06",
      "412370dd"
    ],
    [
      "T18-R07",
      "7079f06e"
    ]
  ],
  "T19": [
    [
      "T19-R01",
      "334f2e5e"
    ],
    [
      "T19-R02",
      "16c5bf85"
    ],
    [
      "T19-R03",
      "25527f47"
    ],
    [
      "T19-R04",
      "f57d355d"
    ],
    [
      "T19-R05",
      "d572c51e"
    ]
  ],
  "T20": [
    [
      "T20-R01",
      "20d5c6a5"
    ],
    [
      "T20-R02",
      "91eccc7a"
    ],
    [
      "T20-R03",
      "f09fc30b"
    ],
    [
      "T20-R04",
      "efa1acfd"
    ],
    [
      "T20-R05",
      "ea10756f"
    ]
  ],
  "T21": [
    [
      "T21-R01",
      "4823b987"
    ],
    [
      "T21-R02",
      "ba8f9807"
    ],
    [
      "T21-R03",
      "63d17d53"
    ],
    [
      "T21-R04",
      "ef68cc93"
    ],
    [
      "T21-R05",
      "61345c80"
    ],
    [
      "T21-R06",
      "e59ed6ce"
    ],
    [
      "T21-R07",
      "8a82d30f"
    ]
  ],
  "T23": [
    [
      "T23-R01",
      "b80199f1"
    ],
    [
      "T23-R02",
      "79ccea11"
    ],
    [
      "T23-R03",
      "6619427e"
    ],
    [
      "T23-R04",
      "f0993fda"
    ],
    [
      "T23-R05",
      "df81864a"
    ],
    [
      "T23-R06",
      "7b89185f"
    ],
    [
      "T23-R07",
      "72cbbe69"
    ],
    [
      "T23-R08",
      "d9720e9e"
    ],
    [
      "T23-R09",
      "be4c781f"
    ],
    [
      "T23-R10",
      "b78a2c48"
    ]
  ]
};
function reportRowFingerprint(s) {
  s = s.replace(/>\s+</g,"><").replace(/\s+/g," ").trim();
  let hash=2166136261;
  for(let i=0;i<s.length;i++) hash=Math.imul(hash^s.charCodeAt(i),16777619);
  return (hash>>>0).toString(16).padStart(8,"0");
}
function validateReportRows(html) {
  const found = {};
  for(const table of html.matchAll(/<table\b[^>]*data-report-table="(T\d{2})"[^>]*>[\s\S]*?<\/table>/g)){
    const id=table[1];
    if(found[id])throw new Error("REPORT_ROW_DUPLICATE: "+id);
    found[id]=[...table[0].matchAll(/<tr\b[^>]*data-report-row="([^"]+)"[^>]*>[\s\S]*?<\/tr>/g)].map(m=>[m[1],reportRowFingerprint(m[0])]);
  }
  for(const [id,rows] of Object.entries(REPORT_TABLE_ROWS)){
    if(JSON.stringify(found[id])!==JSON.stringify(rows))throw new Error("REPORT_ROW_MISSING_OR_CHANGED: "+id);
  }
  if(Object.keys(found).length!==Object.keys(REPORT_TABLE_ROWS).length)throw new Error("REPORT_ROW_UNKNOWN_TABLE");
}

function validateContentRestoration(html) {
  const txt = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const mustInclude = [
    ["T01 6-tier evidence", /可信程度.*判定依據.*極高.*無法判定/],
    ["CH01 80/95 rejection", /80%.*95%/],
    ["T04 Buddha life 10 rows", /曾有一位稱為喬達摩的修行導師.*後世佛傳的全部對話及事件/],
    ["T05 Four councils", /第一次結集.*第二次結集.*第三次結集.*第四次結集/],
    ["CH03 non-vacuum", /非在「文化真空」/],
    ["T09 SL 3 monasteries", /大寺派.*無畏山寺派.*祇陀林寺派/],
    ["T10 9 Mahayana items", /慈悲.*如來藏、佛性.*完整三身佛理論/],
    ["T11 16 texts individual", /巴利四部尼柯耶.*《楞嚴經》.*《大乘起信論》.*佛教密續/],
    ["T12 China 6 adaptations", /離家、棄絕姓氏出家.*外來宗教與「沙門不敬王者」爭議/],
    ["T13 Vegetarianism 5 rows", /佛陀反對殺生.*吃三淨肉的南傳僧侶全部違反/],
    ["T14 Chan 9 rows", /印度二十八祖完整逐代單線傳承.*1029\/1036《天聖廣燈錄》/],
    ["T15 Tibet 8 periods", /7–9 世紀.*約 779 年.*17 世紀.*20 世紀/],
    ["T16 Tibet 8 claims", /活佛轉世者確實是前世同一位心識人物再生/],
    ["T17 11 political events", /北魏滅佛.*北周滅佛.*唐武宗會昌滅佛.*太平天國.*文化大革命/],
    ["T18 Fogelin 7 factors", /軍事入侵與寺院破壞.*寺院與民間宗教實踐疏離.*師承、教育及抄經網絡瓦解/],
    ["T19 Japan 5 rows", /出家離開家庭生活.*1872 年太政官第 133 號佈告/],
    ["T21 Modern 7 images", /佛教只是哲學，不是宗教.*慈善醫療服務就是佛教唯一核心/]
  ];
  const missing = mustInclude.filter(([, rx]) => !rx.test(txt)).map(([name]) => name);
  if (missing.length) {
    throw new Error(`MISSING_REPORT_CONTENT: missing essential restored tables/arguments in public HTML: ${missing.join(", ")}`);
  }
}

function validateS16BooksContract(html, jsSrc) {
  if (/tiansheng_dafan/.test(html) || /tiansheng_dafan/.test(jsSrc)) {
    throw new Error("S16_MERGED_BOOKS_FORBIDDEN: Tiansheng Guangdenglu and Dafanwenfo Jueyijing must NOT share merged tiansheng_dafan key");
  }
  const requiredKeys = ["early_agama", "dunhuang", "baolin", "jingde", "tiansheng", "dafan"];
  for (const k of requiredKeys) {
    if (!html.includes(`data-chan="${k}"`) || !jsSrc.includes(`${k}:`)) {
      throw new Error(`S16_MISSING_BOOK: missing independent book entry '${k}'`);
    }
  }
}

function validateS01CompletionGate({ action, suttaOpened, vinayaOpened, judged }) {
  if (action === "believe" || action === "reject") {
    throw new Error(`S01_PREMATURE_COMPLETION: action '${action}' must never complete visitor or unlock S01`);
  }
  if (!suttaOpened || !vinayaOpened || !judged) {
    throw new Error("S01_EVIDENCE_INCOMPLETE: must open both Sutta & Vinaya drawers and submit judgment");
  }
}

function assertMapReadableMetric({ renderedSvgLabelPx, htmlReadoutFontPx, visibleClutterLabelsOnNarrow }) {
  if (visibleClutterLabelsOnNarrow > 0 && renderedSvgLabelPx < 15.9) {
    throw new Error(`MAP_UNREADABLE: shrunk SVG label (${renderedSvgLabelPx}px) without >=16px HTML readout (${htmlReadoutFontPx}px)`);
  }
  if (htmlReadoutFontPx < 16) {
    throw new Error(`MAP_UNREADABLE: active HTML readout font (${htmlReadoutFontPx}px) < 16px`);
  }
}

function validateR8PageStatic(label, html, otherIds = null, otherName = "") {
  assert(/<html\b[^>]*\bdata-theme="dark"/.test(html), `${label}: must default <html data-theme="dark">`);
  assert(/data-theme=["']dark["']/.test(html), `${label}: boot script must default data-theme="dark"`);
  if (otherIds && otherName) {
    const rx = new RegExp(`href="\\./${otherName.replace(".", "\\.")}#([^"]+)"`, "g");
    for (const m of html.matchAll(rx)) {
      assert(otherIds.has(m[1]), `${label}: broken cross-page link ./${otherName}#${m[1]}`);
    }
  }
  if (label === "history.html") {
    assert(html.includes('id="s16-desk-region"') && html.includes('id="s16-slot-a"') && html.includes('id="s16-slot-b"'), `${label}: missing S16 A/B dual worktable`);
    assert(html.includes('僧團') && html.includes('多位') && html.includes('通達經律'), `${label}: missing S01 canonical terms`);
    for (const mapKey of ["s10", "s12", "s17", "s20"]) {
      assert(html.includes(`id="${mapKey}-atlas-svg"`), `${label}: missing #${mapKey}-atlas-svg`);
      assert(html.includes(`id="${mapKey}-active-readout"`), `${label}: missing >=16px HTML readout #${mapKey}-active-readout`);
      assert(html.includes(`data-mapzoom="${mapKey}:2"`), `${label}: missing 2x map zoom control for ${mapKey}`);
    }
    validateContentRestoration(html);
  }
  if (label === "history-research.html") {
    assert(html.includes('id="four-authority"') && html.includes('id="chapter-recovery"'), `${label}: missing R8 research workbenches`);
    for (let i = 1; i <= 10; i++) {
      const uid = `four-unit-A${String(i).padStart(2, "0")}`;
      assert(html.includes(`id="${uid}"`), `${label}: missing Four Authority unit #${uid}`);
    }
    assert(html.includes("目前尚未取得可核實原文"), `${label}: missing honest null-original disclosure`);
    const chSection = html.slice(html.indexOf('id="chapter-recovery"'));
    for (let ch = 1; ch <= 22; ch++) {
      const chId = `CH${String(ch).padStart(2, "0")}`;
      assert(chSection.includes(chId), `${label}: #chapter-recovery missing chapter ${chId}`);
    }
  }
}

function validateQrExpectedUrl(isPreviewEnv, actualUrl) {
  const expected = isPreviewEnv
    ? "https://t14210184.github.io/The-Naked-Dhamma-preview/history.html"
    : "https://t14210184.github.io/The-Naked-Dhamma/history.html";
  assert.equal(actualUrl, expected, `QR URL mismatch for isPreviewEnv=${isPreviewEnv}: expected ${expected}, got ${actualUrl}`);
}

const TABLE_ROW_COUNTS = [6, 11, 12, 10, 4, 12, 4, 7, 3, 9, 16, 6, 5, 9, 8, 8, 11, 7, 5, 5, 7, 10, 10]; // sum = 185
const EXPECTED_BASELINE_IDS = [
  ...Array.from({ length: 22 }, (_, i) => `CH${String(i + 1).padStart(2, "0")}`),
  ...TABLE_ROW_COUNTS.flatMap((n, tIdx) =>
    Array.from({ length: n }, (_, rIdx) => `T${String(tIdx + 1).padStart(2, "0")}-R${String(rIdx + 1).padStart(2, "0")}`)
  ),
  ...Array.from({ length: 12 }, (_, i) => `IMG${String(i + 1).padStart(2, "0")}`),
  ...Array.from({ length: 5 }, (_, i) => `V${String(i + 1).padStart(2, "0")}`),
  ...Array.from({ length: 20 }, (_, i) => `PDF-P${String(i + 1).padStart(2, "0")}`)
]; // exact 244 baseline denominator IDs from SOURCE_BASELINE.md

function validateCoverageStatic(covText, hIds, rIds, claimSet, evAccessMap, minRows = 244, minDistinctStates = 3, requireBaseline = true) {
  const lines = covText.trim().split(/\r?\n/);
  const headers = lines[0].split("\t");
  for (const req of ["input_id", "public_anchor", "research_anchor", "claim_ids", "evidence_ids", "verification_state"]) {
    assert(headers.includes(req), `coverage missing required column: ${req}`);
  }
  assert(lines.length - 1 >= minRows, "coverage matrix rows < " + minRows);
  const idx = name => headers.indexOf(name);
  const seenIds = new Set();
  const seenStates = new Set();
  const stateCounts = {};
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split("\t");
    const iid = (cols[idx("input_id")] || "").trim();
    const pub = (cols[idx("public_anchor")] || "").replace(/^#/, "").trim();
    const res = (cols[idx("research_anchor")] || "").replace(/^#/, "").trim();
    const cids = (cols[idx("claim_ids")] || "").trim();
    const eids = (cols[idx("evidence_ids")] || "").trim();
    const vstate = (cols[idx("verification_state")] || "").trim();
    assert(iid && !seenIds.has(iid), `coverage duplicate or empty input_id: ${iid}`);
    seenIds.add(iid);
    assert(ALLOWED_COV_STATES.has(vstate), `coverage ${iid}: invalid verification_state '${vstate}'`);
    seenStates.add(vstate);
    stateCounts[vstate] = (stateCounts[vstate] || 0) + 1;
    assert(pub && hIds.has(pub), `coverage ${iid}: invalid public_anchor #${pub}`);
    assert(res && rIds.has(res), `coverage ${iid}: invalid research_anchor #${res}`);
    const unassigned=iid.startsWith("SRC-")&&vstate==="INVENTORY_ONLY"&&!cids&&!eids;
    if(unassigned)continue;
    assert(cids.length > 0, `coverage ${iid}: empty claim_ids`);
    for (const cid of cids.split(",")) {
      assert(claimSet.has(cid.trim()), `coverage ${iid}: unknown claim_id ${cid}`);
    }
    assert(eids.length > 0, `coverage ${iid}: empty evidence_ids`);
    const parsedEids = eids.split(",").map(s => s.trim()).filter(Boolean);
    for (const eid of parsedEids) {
      assert(evAccessMap.has(eid), `coverage ${iid}: unknown evidence_id ${eid}`);
    }
    if (vstate === "SEMANTIC_VERIFIED") {
      const nonFull = parsedEids.filter(eid => !["PRIMARY_CHECKED", "FULLTEXT_CHECKED"].includes(evAccessMap.get(eid)));
      assert.equal(nonFull.length, 0, `coverage ${iid}: SEMANTIC_VERIFIED cannot rely on non-primary/non-fulltext evidence (${nonFull.join(",")})`);
    }
  }
  if (requireBaseline) {
    const missingBase = EXPECTED_BASELINE_IDS.filter(id => !seenIds.has(id));
    assert.equal(missingBase.length, 0, `coverage missing baseline IDs: ${missingBase.join(",")}`);
  }
  assert(seenStates.size >= minDistinctStates, `coverage states insufficiently varied: ${[...seenStates].join(",")}`);
  return { totalRows: lines.length - 1, baselineIdsVerified: requireBaseline ? EXPECTED_BASELINE_IDS.length : 0, stateCounts };
}

function validateRightsStatic(rightsText, claimSet) {
  const lines = rightsText.trim().split(/\r?\n/);
  const headers = lines[0].split("\t");
  const idx = name => headers.indexOf(name);
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split("\t");
    const aid = cols[idx("asset_id")];
    const status = cols[idx("status")];
    const localFile = cols[idx("local_file")];
    const expectedSha = cols[idx("file_SHA256")];
    const allowedUse = cols[idx("allowed_use")] || "";
    const cids = (cols[idx("claim_ids")] || "").trim();
    assert(cids.length > 0, `rights ${aid}: empty claim_ids`);
    for (const cid of cids.split(",")) {
      assert(claimSet.has(cid.trim()), `rights ${aid}: unknown claim_id ${cid}`);
    }
    if (status === "EMBEDDED") {
      assert(existsSync(localFile), "missing evidence image: " + localFile);
      const actualSha = createHash("sha256").update(readFileSync(localFile)).digest("hex");
      assert.equal(actualSha, expectedSha, "SHA256 mismatch for " + localFile);
    }
    if (status === "ACCESS_BLOCKED") {
      assert(!/RIGHTS_DENIED/i.test(allowedUse), `rights ${aid}: ACCESS_BLOCKED conflated with RIGHTS_DENIED`);
    }
  }
  return lines.length - 1;
}

function validateLegacyUrlsStatic(legacyText, evIdSet, exactRows = 95, htmlBundle = null) {
  const lines = legacyText.trim().split(/\r?\n/);
  const headers = lines[0].split("\t");
  const idx = name => headers.indexOf(name);
  assert.equal(lines.length - 1, exactRows, `legacy URLs expected ${exactRows} rows, got ${lines.length - 1}`);
  const seen = new Set();
  const counts = {};
  const normalizedBundle = htmlBundle ? htmlBundle.replace(/&amp;/g, "&") : null;
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split("\t");
    const url = (cols[idx("legacy_url")] || "").trim();
    const disp = (cols[idx("disposition")] || "").trim();
    const eid = (cols[idx("evidence_id")] || "").trim();
    const tgt = idx("v2_target_url") >= 0 ? (cols[idx("v2_target_url")] || "").trim() : "";
    assert(url && !seen.has(url), `legacy URL empty/duplicate: ${url}`);
    seen.add(url);
    assert(ALLOWED_URL_DISPOSITIONS.has(disp), `legacy URL ${url}: invalid disposition ${disp}`);
    assert(eid === "SITE" || evIdSet.has(eid), `legacy URL ${url}: unknown evidence_id ${eid}`);
    if (normalizedBundle && ["KEPT", "RESTORED", "REPLACED_EQUIVALENT"].includes(disp)) {
      assert(tgt && normalizedBundle.includes(tgt), `legacy URL ${url} target missing in HTML bundle: ${tgt}`);
    }
    counts[disp] = (counts[disp] || 0) + 1;
  }
  return { total: lines.length - 1, counts };
}

function validateAsokaNarratives(html) {
  const extract = key => {
    const re = new RegExp('<tr data-council-witness="' + key + '">[\\s\\S]*?<\\/tr>', 'g');
    const rows = [...html.matchAll(re)];
    assert.equal(rows.length, 1, 'Asoka narrative row: ' + key);
    return rows[0][0];
  };
  const missions = extract("missions");
  const buildings = extract("building");
  assert(missions.includes("https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/08-Missions.htm") && missions.includes("https://ancient-buddhist-texts.net/Texts-and-Translations/Asokan-Missions/12-01.htm") && missions.includes("https://accesstoinsight.org/lib/authors/dhammika/wheel386.html"), "Asoka missions distinct sources");
  assert(missions.includes("沒有列出這些僧侶名冊") && missions.includes("使節未到之地"), "Asoka missions evidence boundary");
  assert(buildings.includes("https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/07-Third-Council.htm") && buildings.includes("https://github.com/cbeta-org/xml-p5/blob/dbdea41071e1e260ad84b72faefd4587333cf76d/T/T50/T50n2043.xml") && buildings.includes("4607e8c5509f0681533ab1cb6585c3b0db471f7b"), "Asoka building source pairing");
  assert(buildings.includes("僧院") && buildings.includes("不是考古清冊"), "Asoka building evidence boundary");
}

// 1. Static checks on build outputs, JS files, TSVs, and assets
const historyHtml = readFileSync("history.html", "utf8");
const researchHtml = readFileSync("history-research.html", "utf8");
function validateRahulaSequence(publicHtml, researchHtml) {
  // Fixed CBETA T01.436b12–c09: elephant, verse, then mirror.
  assert(publicHtml.includes("MA 14 在王象之後、鏡喻之前另有偈頌"), "S05 incorrect MA14 sequence");
  assert(researchHtml.includes("MA 14 先說王象（T01.436b12–27），再說偈頌（436b27–c06），而後鏡喻（436c07起）"), "research MA14 incorrect sequence");
  assert(researchHtml.includes("MN 61:3–18；MA 14 T01.436a19–437b22"), "S05 reflection source range missing");
  assert(researchHtml.includes("b663ce5abbfe76d84586569652780369f59a85af"), "S05 fixed Chinese witness missing");
  assert(researchHtml.includes("437a29–b01"), "S05 Chinese witness reading limitation missing");
  for (const html of [publicHtml, researchHtml]) {
    assert(!html.includes("在水盆後接了長偈再入王象"), "stale S05 order");
    assert(!html.includes("發令仰後接長偈與王象"), "stale E08 order");
    assert(!html.includes("水盆之後多插入一段長偈頌再說王象"), "stale parallel order");
  }
}
validateRahulaSequence(historyHtml,researchHtml);
assert.throws(() => validateRahulaSequence(historyHtml.replace("MA 14 在王象之後、鏡喻之前另有偈頌","MA 14 在水盆後接了長偈再入王象"),researchHtml), /S05 incorrect MA14 sequence/);

const historyJsSrc = readFileSync("assets/history/history.js", "utf8");
validateReportRows(historyHtml);
// Real complete baseline with precisely one interior row removed.
const removedMiddleRow = historyHtml.replace(/<tr\b[^>]*data-report-row="T06-R06"[^>]*>[\s\S]*?<\/tr>/, "");
assert.notEqual(removedMiddleRow, historyHtml, "negative test did not remove a row");
assert.throws(()=>validateReportRows(removedMiddleRow), /REPORT_ROW_MISSING_OR_CHANGED: T06/);
new Script(historyJsSrc, { filename: "assets/history/history.js" });
new Script(readFileSync("assets/history/research.js", "utf8"), { filename: "assets/history/research.js" });

validatePrimarySourceIntegrity();
validateS16BooksContract(historyHtml, historyJsSrc);
const hIds = validateHtmlStatic("history.html", historyHtml);
const rIds = validateHtmlStatic("history-research.html", researchHtml);
validateAsokaNarratives(historyHtml);
validateAsokaNarratives(researchHtml);
const badAsoka = historyHtml.replace(/(<tr data-council-witness="missions">[\s\S]*?)https:\/\/accesstoinsight\.org\/lib\/authors\/dhammika\/wheel386\.html/, "$1https://example.invalid/");
assert.throws(() => validateAsokaNarratives(badAsoka), /Asoka missions distinct sources/);
validateR8PageStatic("history.html", historyHtml, rIds, "history-research.html");
validateR8PageStatic("history-research.html", researchHtml, hIds, "history.html");

const claimSet = new Set(CLAIMS.map(c => c.id));
const evAccessMap = new Map(EVIDENCE_ITEMS.map(e => [e.id, e.access]));
const evIdSet = new Set(evAccessMap.keys());
const expectedSources = EVIDENCE_ITEMS.length;
const expectedClaims = CLAIMS.length;
assert(historyHtml.includes('id="s11-abhidhamma"'),"S11 missing Abhidhamma formation exhibit");
for (const html of [historyHtml,researchHtml]) {
  if (html.includes('id="s11-box-diff"')) assert(html.includes('https://doi.org/10.30722/JGBT.2020.001'), 'RS22 official edition link missing');
  const matrix=html.match(/<details class="story-more" id="vinaya-four-defeats">[\s\S]*?<\/details>/)?.[0];
  assert(matrix && (matrix.match(/<tr>/g)||[]).length===8,"Six-tradition Vinaya matrix must retain seven witnesses plus header");
  for (const token of ["727da35672597c9668f3cfac5c545d9f37aaf694","T1422a","T1422b","T1429","T1426","T1436","T1454","增上慢"]) assert(matrix.includes(token),"Vinaya matrix missing "+token);
  const witnesses = [["https://suttacentral.net/pli-tv-bu-pm","727da35672597c9668f3cfac5c545d9f37aaf694"],["https://cbetaonline.dila.edu.tw/zh/T1429","6c84cf822f3424a77c79aad7ea700a40f35315d0"],["https://cbetaonline.dila.edu.tw/zh/T1422a","8661b10679f119ed13f7abe5fb87dd6a91dc4d3c"],["https://cbetaonline.dila.edu.tw/zh/T1422b","c6054b62f579bf7f0ee6667a0972802c512c635a"],["https://cbetaonline.dila.edu.tw/zh/T1436","e6e1b0446fb082b05f963ff0c3121d56a06e22b6"],["https://cbetaonline.dila.edu.tw/zh/T1426","ecd629514d97485737ac249f4b29a7c48dd46052"],["https://cbetaonline.dila.edu.tw/zh/T1454","3edb1758ac58e4e274b8489e446ee5f0de31f635"]];
  function checkVinayaWitnessBlobs(exhibit) {
    const rows = [...exhibit.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map(m=>m[0]);
    for (const [url, blob] of witnesses) {
      const row = rows.filter(row=>row.includes('href="'+url+'"'));
      assert(row.length===1 && row[0].includes(blob), "VINAYA_WITNESS_BLOB_MISMATCH: "+url);
    }
  }
  checkVinayaWitnessBlobs(matrix);
  const mismatched = matrix.replace(witnesses[1][1], witnesses[2][1]);
  assert.notEqual(mismatched,matrix,"negative fixture must change one witness blob");
  assert.throws(()=>checkVinayaWitnessBlobs(mismatched), /VINAYA_WITNESS_BLOB_MISMATCH: .*T1429/);
}
for (const html of [historyHtml, researchHtml]) {
  for (const token of ['id="vinaya-institutions"','id="vinaya-check-purpose"','id="vinaya-check-story"','id="vinaya-check-money"','bda178b354b054222563491de3b18c14b5dc0b45','ee44cd469ef05a1572f56a96820fdd725fcc5997','T1421','T1425','T1428','T1435','T1442','未取得大型 XML 本文']) assert(html.includes(token), "Six-Vinaya institution exhibit missing "+token);
}
assert(researchHtml.includes('id="c11-007"') && researchHtml.includes('id="e38"'),"S11 institution claim/evidence missing");
for (const html of [historyHtml,researchHtml]) {
  const exhibit=html.match(/<details class="story-more" id="vinaya-money-comparison">[\s\S]*?<\/details>/)?.[0];
  assert(exhibit && (exhibit.match(/id="money-source-/g)||[]).length===6,"six distinct money-rule sources required");
  for(const token of ["T1428","T1421","T1435","T1425","T1442","np18","突吉羅","無盡物","白二羯磨"]) assert(exhibit.includes(token),"money-rule comparison missing "+token);
}
assert(researchHtml.includes('id="c11-008"') && researchHtml.includes('id="e39"') && researchHtml.includes('data-reviewed-unit="SRC-EARLY-L0193"'),"money claim/evidence/unit audit missing");
for(const html of [historyHtml,researchHtml]) {
  assert(html.includes('id="vinaya-uposatha-comparison"'),"S11 uposatha comparison missing");
  for(const token of ["Kd2:26.1–10","T1428 卷36","T1421 卷18","T1435 卷22","T1425 卷27","T1453 卷3","82dc229964497c1fa32a14434f13b2d8b1ccac02","ee9aee049028434587335b2ff6ba5ad71d6a7424","布薩定數"])assert(html.includes(token),"S11 uposatha source missing "+token);
}
assert(researchHtml.includes('id="c11-009"') && researchHtml.includes('id="e40"'),"uposatha claim/evidence missing");
for(const html of [historyHtml,researchHtml]) {
  for(const id of ["vinaya-quorum-comparison","quorum-five-check","quorum-number-check","thai-act-1902","thai-act-boundary-check"])assert(html.includes('id="'+id+'"'),"new institutional exhibit missing "+id);
  for(const token of ["774537dc26f65ebebc6ee14016af2fe870aaf2b2","T24.468b12–19","T1441 卷7","1902-06-29","原始皇家公報掃描尚未取回"])assert(html.includes(token),"source boundary missing "+token);
}
assert(researchHtml.includes('id="c11-010"')&&researchHtml.includes('id="c12-005"')&&researchHtml.includes('id="e41"')&&researchHtml.includes('id="e42"')&&researchHtml.includes('data-reviewed-unit="SRC-HIST-L0625"'),"quorum/law evidence or unit audit missing");
for(const html of [historyHtml,researchHtml]){
  for(const id of ["amarapura-formation","mongkut-sima-letter"])assert(html.includes('id="'+id+'"'),"new S12 exhibit missing "+id);
  for(const token of ["5/63/45/(2)","416/30 petition 190","Se1 CVI / Se2 XXXV","1836","1837","1764種姓王令","原始檔案及PDF頁面影像尚未取得"])assert(html.includes(token),"new S12 source boundary missing "+token);
}
for(const id of ["c12-006","c12-007","e43","e44"])assert(researchHtml.includes('id="'+id+'"'),"new S12 research card missing "+id);
assert(researchHtml.includes('data-reviewed-unit="SRC-HIST-L0343"'),"S12 unit audit missing");
for(const html of [historyHtml,researchHtml]){
  for(const id of ["vinaya-sima-comparison","sima-source-pali","sima-source-dharm","sima-source-mahi","sima-source-sarva","sima-source-maha","sima-source-mula"])assert(html.includes('id="'+id+'"'),"sima source missing "+id);
  for(const token of ["82dc229964497c1fa32a14434f13b2d8b1ccac02","T24.467a17–b28","兩瑜膳那半","58691aad3a043ad8438fdbf54640b135554ce7f3","7ad27a9ea7b2e962f27712501d855f295a30d60b","T23.158b07–17、159a08–22","T22.295b12–27、296a16–296b07","河中有洲五處羯磨"])assert(html.includes(token),"sima evidence boundary missing "+token);
}
assert(researchHtml.includes('id="c11-011"')&&researchHtml.includes('id="e45"'),"sima claim/evidence missing");
for(const html of [historyHtml,researchHtml]){
  for(const id of ["vinaya-nuns-comparison","nuns-source-pali","nuns-source-dharm","nuns-source-mahi","nuns-source-sarva","nuns-source-maha","nuns-source-mula"])assert(html.includes('id="'+id+'"'),"nuns source missing "+id);
  for(const token of ["f8f14b6cec02e837bf04713dac8af8b2928ad40b","865c13852d4a4201d8835499a9a852f83ce29ed7","a3b63250bd3399d9825bca571259baf96dbecbe0","58691aad3a043ad8438fdbf54640b135554ce7f3","7ad27a9ea7b2e962f27712501d855f295a30d60b","e6f9e976a6cee2809c6e69351412d0c498a4e153","ee9aee049028434587335b2ff6ba5ad71d6a7424","T24.462b23–463a14","十比丘、十二比丘尼","初一人","五百釋女","先受食與床褥"])assert(html.includes(token),"nuns evidence boundary missing "+token);
}
assert(researchHtml.includes('id="c11-012"')&&researchHtml.includes('id="e46"'),"nuns claim/evidence missing");
for(const html of [historyHtml,researchHtml]){
  for(const id of ["vinaya-formation-comparison","formation-source-pc52","formation-source-pc56","formation-source-pc57","formation-source-pc59","formation-source-pc61","formation-source-pc63","formation-source-pc64","formation-study-a","formation-study-b"])assert(html.includes('id="'+id+'"'),"formation source missing "+id);
  for(const token of ["518c2b8cf8b430f451e23f0ad7a832311a246c73","661bf452c2fb0295cf041ef3b92d823b582a992c","2682ae8655317e4ffafded320e883fe1784d1202","54d70538771dfaa933a3c72dd73128661f894b35","344eb4fccf281bcd13524842d832e6dc9deeeba7","dd610d9548f098b6467e183751e19df300066dba","caf5358c85acb8b007f474320062adf67ed43883","Pc63:","依法羯磨","二年六法","初犯","PDF頁面影像未取得"])assert(html.includes(token),"formation evidence boundary missing "+token);
}
assert(researchHtml.includes('id="c11-013"')&&researchHtml.includes('id="e47"')&&researchHtml.includes('id="e48"'),"formation claim/evidence missing");
for(const html of [historyHtml,researchHtml]){
  for(const id of ["vinaya-retreat-comparison","retreat-research-boundary","retreat-source-pali","retreat-source-dharm","retreat-source-mahi","retreat-source-sarva","retreat-source-maha","retreat-source-mula"])assert(html.includes('id="'+id+'"'),"retreat source missing "+id);
  for(const token of ["我先不說八敬法","修闍多","三由延內","越敬法","1009a01–14","339b07–21","未核得獨立波逸提平行條","661bf452c2fb0295cf041ef3b92d823b582a992c","865c13852d4a4201d8835499a9a852f83ce29ed7","a3b63250bd3399d9825bca571259baf96dbecbe0","58691aad3a043ad8438fdbf54640b135554ce7f3","7ad27a9ea7b2e962f27712501d855f295a30d60b","e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9"])assert(html.includes(token),"retreat evidence boundary missing "+token);
}
assert(researchHtml.includes('id="c11-014"')&&researchHtml.includes('id="e49"')&&researchHtml.includes('data-reviewed-unit="SRC-EARLY-L0195"'),"retreat claim/evidence/unit audit missing");
for(const html of [historyHtml,researchHtml]){
  for(const id of ["vinaya-invitation-comparison","invitation-research-boundary","invitation-source-pali","invitation-source-dharm","invitation-source-mahi","invitation-source-sarva","invitation-source-maha","invitation-source-mula"])assert(html.includes('id="'+id+'"'),"invitation source missing "+id);
  for(const token of ["白二羯磨","八難時不犯","助調達比丘尼","越敬法","吐羅難陀","765c14–766b09","89b10–19","339b22–c08","476a12–b11","1009a15–29","2682ae8655317e4ffafded320e883fe1784d1202","865c13852d4a4201d8835499a9a852f83ce29ed7","a3b63250bd3399d9825bca571259baf96dbecbe0","58691aad3a043ad8438fdbf54640b135554ce7f3","7ad27a9ea7b2e962f27712501d855f295a30d60b","e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9"])assert(html.includes(token),"invitation evidence boundary missing "+token);
}
assert(researchHtml.includes('id="c11-015"')&&researchHtml.includes('id="e50"'),"invitation claim/evidence missing");
assert(researchHtml.includes('id="c11-016"')&&researchHtml.includes('id="e51"'),"admonition claim/evidence missing");
for(const html of [historyHtml,researchHtml]){
  for(const key of ["pali","dharm","mahi","sarva","maha","mula"])assert(html.includes('id="admonition-source-'+key+'"'),"admonition source missing "+key);
  // Bind each fixed blob to its own witness row; a SHA elsewhere on the page is insufficient.
  for(const [key,blob] of [["pali","54d70538771dfaa933a3c72dd73128661f894b35"],["dharm","865c13852d4a4201d8835499a9a852f83ce29ed7"],["mahi","a3b63250bd3399d9825bca571259baf96dbecbe0"],["sarva","58691aad3a043ad8438fdbf54640b135554ce7f3"],["maha","7ad27a9ea7b2e962f27712501d855f295a30d60b"],["mula","e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9"]]){
    const row=html.match(new RegExp('<tr id="admonition-source-'+key+'">[\\s\\S]*?<\\/tr>'))?.[0];
    assert(row&&row.includes(blob),"admonition witness/blob mismatch "+key);
  }
}
assert(researchHtml.includes('id="c11-017"')&&researchHtml.includes('id="e52"'),"training claim/evidence missing");
for(const html of [historyHtml,researchHtml]){
  for(const key of ["pali","dharm","mahi","sarva","maha","mula"])assert(html.includes('id="training-source-'+key+'"'),"training source missing "+key);
  for(const blob of ["dd610d9548f098b6467e183751e19df300066dba","caf5358c85acb8b007f474320062adf67ed43883","865c13852d4a4201d8835499a9a852f83ce29ed7","a3b63250bd3399d9825bca571259baf96dbecbe0","58691aad3a043ad8438fdbf54640b135554ce7f3","7ad27a9ea7b2e962f27712501d855f295a30d60b","e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9"])assert(html.includes(blob),"training fixed blob missing "+blob);
  for(const [key,blob] of [["pali","dd610d9548f098b6467e183751e19df300066dba"],["pali","caf5358c85acb8b007f474320062adf67ed43883"],["dharm","865c13852d4a4201d8835499a9a852f83ce29ed7"],["mahi","a3b63250bd3399d9825bca571259baf96dbecbe0"],["sarva","58691aad3a043ad8438fdbf54640b135554ce7f3"],["maha","7ad27a9ea7b2e962f27712501d855f295a30d60b"],["mula","e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9"]]){
    const row=html.match(new RegExp('<tr id="training-source-'+key+'">[\\s\\S]*?<\\/tr>'))?.[0];
    assert(row&&row.includes(blob),"training witness/blob mismatch "+key);
  }
  const fiveRow=html.match(/<tr id="training-source-mahi">[\s\S]*?<\/tr>/)?.[0];
  for(const token of ["90c11–18","白四羯磨未竟為突吉羅","羯磨竟和尚波逸提、餘尼師僧突吉羅"])assert(fiveRow&&fiveRow.includes(token),"training cross-reference missing "+token);
  for(const token of ["十八事","六隨法","屬和上尼羯磨","學法已滿不授近圓"])assert(html.includes(token),"training distinction missing "+token);
}
for(const id of ["c11-004","c11-005","e32","e33"])assert(researchHtml.includes('id="'+id+'"'),"S11 missing bounded evidence anchor "+id);
for(const id of ["SRC-EARLY-L0233","SRC-EARLY-L0235","SRC-EARLY-L0242","SRC-EARLY-L0243","SRC-EARLY-L0245","SRC-HIST-L0227"])assert(researchHtml.includes('data-reviewed-unit="'+id+'"'),"S11 missing exact unit audit "+id);
const htmlBundle = historyHtml + "\n" + researchHtml;

const landingColdCompressedBytes =
  gzipSync(readFileSync("history.html")).length +
  gzipSync(readFileSync("assets/history/history.css")).length +
  gzipSync(readFileSync("assets/history/history.js")).length;
assert(landingColdCompressedBytes <= 512000, `cold compressed bundle exceeds 500 KiB: ${landingColdCompressedBytes}`);

const sourceCorpusBytes = readFileSync("inputs/research-corpus.json");
const sourceBlob = createHash("sha1").update("blob "+sourceCorpusBytes.length+"\0").update(sourceCorpusBytes).digest("hex");
assert.equal(sourceBlob,"4785372a1a636e2ec4e95013b03c81599d57e084","normalized source corpus changed; re-audit against original inputs before updating pin");
const sourceCorpus = JSON.parse(sourceCorpusBytes.toString("utf8"));
const inputHashCheck = "NORMALIZED_CORPUS_GIT_BLOB_PIN_MATCHED_RAW_UPLOAD_BYTES_NOT_PINNED";
const sourceCoverage = validateSourceCorpus(sourceCorpus, historyHtml, researchHtml, readFileSync("docs/HISTORY_COVERAGE.tsv", "utf8"));
assert.equal(sourceCoverage.mappedUnits,885,"all normalized source units must have exact ledger locations");
assert.equal(sourceCoverage.legacyRecords,277,"legacy coverage records must be retained");

function validateDossierWitnessLinks(html) {
  const required = [
    ["superpower-authority", "1", "e53", "DA 24"],
    ["paid-karma", "1", "e55", "中阿含111"],
    ["paid-karma", "3", "e54", "MA 17"],
    ["universal-vegan", "1", "e23", "四分律"]
  ];
  for (const [key, card, target, text] of required) {
    const record = [...html.matchAll(/<details\b[^>]*data-case-record="([^"]+)"[\s\S]*?<\/details>/g)].find(m => m[1] === key)?.[0];
    assert(record, "missing dossier witness record: " + key);
    const item = [...record.matchAll(/<li\b[^>]*data-case-card="([^"]+)"[\s\S]*?<\/li>/g)].find(m => m[1] === card)?.[0];
    assert(item && item.includes('href="./history-research.html#' + target + '" data-card-source') && item.includes(text),
      "missing dossier witness link/text: " + key + "/" + card);
  }
}
validateDossierWitnessLinks(historyHtml);
const missingWitnessLink = historyHtml.replace('href="./history-research.html#e53" data-card-source', 'href="./history-research.html#method" data-card-source');
assert.notEqual(missingWitnessLink, historyHtml);
assert.throws(() => validateDossierWitnessLinks(missingWitnessLink), /missing dossier witness link\/text/);

assert.equal((researchHtml.match(/data-unit-audit="/g)||[]).length,48,"all source chapters must display audit state");
const auditedRow=researchHtml.replace(/<li data-reviewed-unit="SRC-DISCERN-L0050">[\s\S]*?<\/li>/,"");
assert.notEqual(auditedRow,researchHtml);
assert.throws(()=>validateSourceCorpus(sourceCorpus,historyHtml,auditedRow,readFileSync("docs/HISTORY_COVERAGE.tsv","utf8")),/SOURCE_UNIT_AUDIT_MISSING_OR_CHANGED/);

const fullCoverageText=readFileSync("docs/HISTORY_COVERAGE.tsv","utf8");
const deegEvidence=EVIDENCE_ITEMS.find(e=>e.id==="E69");
assert.equal(deegEvidence.access,"FULLTEXT_CHECKED");
assert.match(deegEvidence.summary,/未宣稱全篇通讀/);
for(const id of ["SRC-HIST-L0321","SRC-HIST-L0333","SRC-HIST-L0337"]){const row=fullCoverageText.split(/\r?\n/).find(l=>l.startsWith(id+"\t"));assert.ok(row,id);assert.ok(row.split("\t")[9].split(",").includes("E69"),id+" must link checked scholarly text");}
for(const html of [historyHtml,researchHtml]){for(const id of ["srilanka-perspective-lab","srilanka-perspective-a","srilanka-perspective-b","srilanka-perspective-c"])assert.ok(html.includes('id="'+id+'"'),id);}
// R8.5 batch 97: early parallel verses and later exegesis remain distinct.

function verifySplitDating(h,r,ledger,ev) {
  const e13=ev.find(x=>x.id==="E13"),e72=ev.find(x=>x.id==="E72");
  assert.ok(e13&&e13.access==="PARTIAL_WITNESS"&&e13.locator.includes("pp.19–61")&&!e13.locator.includes("19–91"),"Split edition scope");
  assert.ok(e72&&e72.access==="FULLTEXT_CHECKED"&&e72.locator.includes("KIA 26906"),"Split dating report attribution");
  for(const suffix of ["0351","0353","0355"]){
    const row=ledger.split(/\r?\n/).find(x=>x.startsWith("SRC-HIST-L"+suffix+"\t"))?.split("\t");
    assert.ok(row&&row[6]==="C13-002"&&row[9]==="E72"&&row[11]==="SEMANTIC_VERIFIED","Split audit source mismatch "+suffix);
  }
  for(const html of [h,r]){
    for(const id of ["s13-split-dating","s13-split-date","s13-split-copy","s13-split-origin"])assert.equal(html.split('id="'+id+'"').length-1,1,"Split case "+id);
    assert.ok(html.includes("25–43 CE（14.3%）、47–147 CE（81.1%）")&&html.includes("材料的測年報告，不是精確抄寫日"),"Split calibrated intervals/scope");
  }
}
verifySplitDating(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifySplitDating(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0353[^\n]*?)E72/m,"$1E13"),EVIDENCE_ITEMS),/Split audit source mismatch 0353/);
assert.throws(()=>verifySplitDating(historyHtml.replace("25–43 CE（14.3%）、47–147 CE（81.1%）","74 CE"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/Split calibrated intervals\/scope/);

function verifyBodhisattvaLayer(h,r,ledger,ev) {
  const a=ev.find(x=>x.id==="E73"),b=ev.find(x=>x.id==="E74"),c=ev.find(x=>x.id==="E75"),d=ev.find(x=>x.id==="E76");
  assert.ok(a?.access==="PRIMARY_CHECKED"&&a.locator.includes("23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630"),"compassion source");
  assert.ok(b?.access==="PRIMARY_CHECKED"&&b.locator.includes("13c55a047999949e081742fa770cffb971acf12b")&&b.summary.includes("沒有「菩薩」名相"),"bodhisatta witness distinction");
  assert.ok(c?.access==="PRIMARY_CHECKED"&&c.locator.includes("fc2ab97ec040ca1717faf122d537f9208722e0da"),"T224 witness");
  assert.equal(d?.access,"ABSTRACT_ONLY","scholarship access must remain limited");
  for(const [id,expected] of [["SRC-HIST-L0361","E73"],["SRC-HIST-L0362","E74,E75"]]){
    const row=ledger.split(/\r?\n/).find(x=>x.startsWith(id+"\t"))?.split("\t");
    assert.ok(row&&row[6]==="C13-003"&&row[9]===expected&&row[11]==="SEMANTIC_VERIFIED","bodhisattva ledger mismatch "+id);
  }
  for(const html of [h,r]){
    for(const id of ["s13-bodhisattva-layer","s13-compassion-repair","s13-bodhisatta-repair","s13-vow-repair"])assert.equal(html.split('id="'+id+'"').length-1,1,"bodhisattva exercise "+id);
    assert.ok(html.includes("該段未用菩薩名相")&&html.includes("不計入站點完成"),"bodhisattva scope");
  }
}
verifyBodhisattvaLayer(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifyBodhisattvaLayer(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0362[^\n]*?)E74,E75/m,"$1E73"),EVIDENCE_ITEMS),/bodhisattva ledger mismatch/);
assert.throws(()=>verifyBodhisattvaLayer(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E76"?{...e,access:"FULLTEXT_CHECKED"}:e)),/scholarship access must remain limited/);

assert.throws(()=>validateCoverageStatic(fullCoverageText.split("\n").map(line=>{
  if(!line.startsWith("SRC-HIST-L0362\t"))return line;
  const cols=line.split("\t");cols[9]="E74,E75,E76";return cols.join("\t");
}).join("\n"),hIds,rIds,claimSet,evAccessMap,244,3,true),/SEMANTIC_VERIFIED cannot rely on non-primary\/non-fulltext evidence \(E76\)/);
function verifyEmptinessLayer(h,r,ledger,ev){
  const a=ev.find(e=>e.id==="E77"),b=ev.find(e=>e.id==="E78"),c=ev.find(e=>e.id==="E79");
  assert.ok(a?.access==="PRIMARY_CHECKED"&&a.locator.includes("0c1864212e49786e86f1c6a52ea6df36be56a72a"),"empty world witness");
  assert.ok(b?.access==="PRIMARY_CHECKED"&&b.locator.includes("f62b192efa378ad4d2ef11b4d24d6e1a493efaee"),"Kaccana parallel");
  assert.ok(c?.access==="PRIMARY_CHECKED"&&c.locator.includes("abde3888504c0e48d3fba8ee10db0872a8e35265"),"Madhyamaka source");
  const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L0363\t"))?.split("\t");
  assert.ok(row&&row[6]==="C13-004"&&row[9]==="E77,E78,E75,E79"&&row[11]==="SEMANTIC_VERIFIED","emptiness ledger mismatch");
  for(const html of [h,r]){
    for(const id of ["s13-emptiness-layer","s13-empty-repair","s13-empty-citation","s13-empty-reading"])assert.equal(html.split('id="'+id+'"').length-1,1,"emptiness exhibit "+id);
    const panel=html.match(/<div class="story-body" id="s13-emptiness-layer"[\s\S]*?<!-- end s13-emptiness-layer -->/)?.[0];
    assert.ok(panel?.includes("33b11 偈「我說即是無」")&&panel.includes("33b15 釋文「我說即是空」"),"preserve verse/commentary readings");
  }
}
verifyEmptinessLayer(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifyEmptinessLayer(historyHtml.replace("33b11 偈「我說即是無」","33b11 偈「我說即是空」"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/preserve verse\/commentary readings/);
assert.throws(()=>verifyEmptinessLayer(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0363[^\n]*?)E77,E78,E75,E79/m,"$1E76"),EVIDENCE_ITEMS),/emptiness ledger mismatch/);

function verifyParamitaLayer(h,r,ledger,ev){
  const expected={E80:"8c089e6465a79ed31a61f4ac5a8624b2a9e52802",E81:"4e71dc255731518b4ad13f24f43bf02631fd543e",E82:"fc2ab97ec040ca1717faf122d537f9208722e0da"};
  for(const [id,sha] of Object.entries(expected)){
    const e=ev.find(x=>x.id===id);
    assert.ok(e?.access==="PRIMARY_CHECKED"&&e.locator.includes(sha),"paramita source "+id);
  }
  const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L0364\t"))?.split("\t");
  assert.ok(row&&row[6]==="C13-005"&&row[9]==="E80,E81,E82"&&row[11]==="SEMANTIC_VERIFIED","paramita ledger mismatch");
  for(const html of [h,r]){
    for(const id of ["s13-paramita-layer","s13-paramita-repair","s13-paramita-reading"])assert.equal(html.split('id="'+id+'"').length-1,1,"paramita exhibit "+id);
    const panel=html.match(/<div class="story-body" id="s13-paramita-layer"[\s\S]*?<!-- end s13-paramita-layer -->/)?.[0];
    assert.ok(panel?.includes("AN8.54:9、11–13")&&panel.includes("MA193 T01.746a13–24")&&panel.includes("SN45.8:8、10")&&panel.includes("T224 T08.434b03–20")&&panel.includes("都盧六波羅蜜皆行")&&panel.includes("般若於五度中最尊"),"paramita distinct source scope");
  }
}
verifyParamitaLayer(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifyParamitaLayer(historyHtml.replace("都盧六波羅蜜皆行","只修般若"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/paramita distinct source scope/);
assert.throws(()=>verifyParamitaLayer(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0364[^\n]*?)E80,E81,E82/m,"$1E76"),EVIDENCE_ITEMS),/paramita ledger mismatch/);
assert.throws(()=>verifyParamitaLayer(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E82"?{...e,access:"ABSTRACT_ONLY"}:e)),/paramita source E82/);

function verifyBuddhaFieldsLayer(h,r,ledger,ev){
  const expected={E83:"cedafa40199a91d827c61f553a83ce99d5da03cf",E84:"5e016fad9530076b7cc22f3ed92cfa7279b8f9a3",E85:"fc2ab97ec040ca1717faf122d537f9208722e0da",E86:"d6043aaeb112d645d09ab52d1b1f96719ad5af64",E87:"c8ed748c131e7941ccb5be0e68e4e940a88aa927",E88:"8b983b818d02c649b3b110672b997d695335add0"};
  for(const [id,sha] of Object.entries(expected)){const e=ev.find(x=>x.id===id);assert.ok(e?.access==="PRIMARY_CHECKED"&&e.locator.includes(sha),"Buddha fields source "+id);}
  for(const [n,c,ids] of [["0365","C13-006","E83,E84,E85,E86,E88"],["0366","C13-007","E86,E87,E88"]]){
    const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L"+n+"\t"))?.split("\t");
    assert.ok(row&&row[6]===c&&row[9]===ids&&row[11]==="SEMANTIC_VERIFIED","Buddha fields ledger mismatch "+n);
  }
  for(const html of [h,r]){
    for(const id of ["s13-fields-layer","s13-fields-nojs","s13-pureland-nojs"])assert.equal(html.split('id="'+id+'"').length-1,1,"Buddha fields exhibit "+id);
    const p=html.match(/<div class="story-body" id="s13-fields-layer"[\s\S]*?<!-- end s13-fields-layer -->/)?.[0];
    assert.ok(p?.includes("DN14:1.4")&&p.includes("DN26:25")&&p.includes("MN115:14.1–4")&&p.includes("MA181 T01.723c26–724a02")&&p.includes("T224 435b09–20")&&p.includes("二十四願")&&p.includes("唯除五逆、誹謗正法")&&p.includes("執持名號一至七日、一心不亂")&&p.includes("不是天文觀測"),"Buddha fields distinct witness scope");
  }
  assert.ok(h.includes('id="s13-fields-start"')&&!r.includes('id="s13-fields-start"'),"Buddha fields interactive controls public only");
}
verifyBuddhaFieldsLayer(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifyBuddhaFieldsLayer(historyHtml.replace("唯除五逆、誹謗正法","沒有任何限制"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/distinct witness scope/);
assert.throws(()=>verifyBuddhaFieldsLayer(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0366[^\n]*?)E86,E87,E88/m,"$1E85"),EVIDENCE_ITEMS),/ledger mismatch 0366/);
assert.throws(()=>verifyBuddhaFieldsLayer(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E88"?{...e,access:"ABSTRACT_ONLY"}:e)),/source E88/);

function verifyDoctrineLayers(h,r,ledger,ev){
  const expected={E89:"67143db96dfde20b41c8df03517c00f958062c90",E90:"4f6c633ac1b6c0108d34d90345e818b03365630e",E91:"b5e034f914f8ab94945b96a861857e6cc2e00be3",E92:"419028e96ef0ecf944e64d778898feb623e32f41",E93:"48b705bea1339f0d17feccbc681958cb3b92a255"};
  for(const [id,sha] of Object.entries(expected)){const e=ev.find(x=>x.id===id);assert.ok(e?.access==="PRIMARY_CHECKED"&&e.locator.includes(sha),"doctrine source "+id);}
  for(const id of ["E94","E95"])assert.ok(ev.find(x=>x.id===id)?.access==="FULLTEXT_CHECKED","doctrine scholarship "+id);
  for(const [n,c,ids] of [["0367","C13-008","E89,E90,E93,E95"],["0368","C13-009","E91,E93,E94"],["0369","C13-010","E92,E93"]]){
    const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L"+n+"\t"))?.split("\t");
    assert.ok(row&&row[6]===c&&row[9]===ids&&row[11]==="SEMANTIC_VERIFIED","doctrine ledger mismatch "+n);
  }
  for(const html of [h,r]){
    for(const id of ["s13-doctrine-layers","s13-doctrine-garbha","s13-doctrine-consciousness","s13-doctrine-bodies"])assert.equal(html.split('id="'+id+'"').length-1,1,"doctrine exhibit "+id);
    const p=html.match(/<div class="story-body" id="s13-doctrine-layers"[\s\S]*?<!-- end s13-doctrine-layers -->/)?.[0];
    assert.ok(p?.includes("T666 457b26–c12")&&p.includes("T353 221c13–19")&&p.includes("T1586 60a27–b19")&&p.includes("T1594 149a18–26")&&p.includes("DN27:9.6")&&p.includes("SN22.59:5.1–5.4")&&p.includes("早期稱謂不能當成完整三身明列"),"doctrine distinct witness scope");
  }
}
verifyDoctrineLayers(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifyDoctrineLayers(historyHtml.replace("早期稱謂不能當成完整三身明列","早期稱謂即完整三身"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/distinct witness scope/);
assert.throws(()=>verifyDoctrineLayers(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0368[^\n]*?)E91,E93,E94/m,"$1E89"),EVIDENCE_ITEMS),/ledger mismatch 0368/);
assert.throws(()=>verifyDoctrineLayers(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E89"?{...e,access:"ABSTRACT_ONLY"}:e)),/source E89/);

function verifyAuthorityLayers(h,r,ledger,ev){
  const expected={E96:["dea57b5a0b0c7ec84037b692046bbfa12b22e480","4e71dc255731518b4ad13f24f43bf02631fd543e"],E97:["b58a3fe2a4f046b85056302d7725c3d6fe0dc51b","419028e96ef0ecf944e64d778898feb623e32f41"],E98:["a22eecadcfe11d4b0f4069015310a453645ca013"]};
  for(const [id,shas] of Object.entries(expected)){const e=ev.find(x=>x.id===id);assert.ok(e?.access==="PRIMARY_CHECKED"&&shas.every(sha=>e.locator.includes(sha)),"authority source "+id);}
  for(const [n,c,ids] of [["0377","C13-011","E96,E97"],["0381","C13-011","E97"]]){const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L"+n+"\t"))?.split("\t");assert.ok(row&&row[6]===c&&row[9]===ids&&row[11]==="SEMANTIC_VERIFIED","authority ledger "+n);}
  for(const html of [h,r]){
    for(const id of ["s13-authority-layer","s13-authority-nojs"])assert.equal(html.split('id="'+id+'"').length-1,1,"authority exhibit "+id);
    const p=html.match(/<div class="story-body" id="s13-authority-layer"[\s\S]*?<!-- end s13-authority-layer -->/)?.[0];
    assert.ok(p?.includes("男居士（upāsaka）")&&p.includes("毘舍佉優婆夷；法樂比丘尼向佛回報")&&p.includes("不是外部歷史親說證明")&&p.includes("T1593 113c03–04")&&p.includes("T667 461c16–21")&&p.includes("兩譯不等於兩份佛世目擊"),"authority witness scope");
  }
  assert.ok(h.includes('id="s13-authority-start"')&&!r.includes('id="s13-authority-start"'),"authority public controls only");
}
verifyAuthorityLayers(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
function verifyOriginLayers(h,r,ledger,ev){
  for(const html of [h,r]){
    const p=html.match(/<div class="story-body" id="s13-origin-layer"[\s\S]*?<!-- end s13-origin-layer -->/)?.[0];
    assert.ok(p&&html.split('id="s13-origin-layer"').length===2,"origin exhibit missing or repeated");
    for(const t of ["未曾有開士在家為得道者","30c03–07","不念我當自得其福","不能把替代假說當成確證","原稿L393–395的廣泛因果仍待研究"])assert.ok(p.includes(t),"origin witness scope "+t);
    assert.equal((p.match(/<details>/g)||[]).length,3,"origin self checks");
  }
  const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L0391\t"))?.split("\t");
  assert.ok(row&&row[6]==="C13-012"&&row[9]==="E99,E100,E101"&&row[11]==="SEMANTIC_VERIFIED","origin ledger mismatch");
  for(const [id,access,blob] of [["E99","PRIMARY_CHECKED","18e7cc5423f4b26f96c55ef3683be715716098be"],["E100","PRIMARY_CHECKED","7e905d7096ea403401bc6581b229f68ee802b367"],["E101","FULLTEXT_CHECKED","p.75"],["E102","ABSTRACT_ONLY","公開摘要"]]){
    const e=ev.find(x=>x.id===id);assert.ok(e&&e.access===access&&e.locator.includes(blob),"origin source "+id);
  }
}
verifyOriginLayers(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);

function verifyCatalogDossier(h,r,ledger,ev){
  for(const html of [h,r]){
    const p=html.match(/<div class="story-body" id="s14-catalog-desk"[\s\S]*?<!-- end s14-catalog-desk -->/)?.[0];
    assert.ok(p&&html.split('id="s14-catalog-desk"').length===2,"catalog exhibit missing or repeated");
    for(const t of ["抄法華藥王品一卷","二十六部三十卷","比丘應供法行經","提謂波利經","曇靖撰","L479）另依官方正文限定核證","https://cbeta.org/post/30674","https://cbeta.org/faq","未收錄也不是偽經認證"])assert.ok(p.includes(t),"catalog source scope "+t);
    assert.equal((p.match(/<details>/g)||[]).length,4,"catalog self checks");
  }
  for(const id of ["0473","0475","0477","0481"]){
    const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L"+id+"\t"))?.split("\t");
    assert.ok(row&&row[6]==="C14-004"&&row[9]==="E103"&&row[11]==="SEMANTIC_VERIFIED","catalog ledger "+id);
  }
  const policy=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L0479\t"))?.split("\t");
  assert.ok(policy&&policy[6]==="C14-005"&&policy[9]==="E104"&&policy[11]==="SEMANTIC_VERIFIED"&&policy[10].includes("cbeta.org/post/30674"),"catalog modern policy exact evidence");
  const modern=ev.find(x=>x.id==="E104");
  assert.ok(modern&&modern.access==="FULLTEXT_CHECKED"&&modern.url==="https://cbeta.org/post/30674"&&modern.extraUrls.includes("https://cbeta.org/faq")&&modern.doesNotSupport.includes("不是所有典籍的歷史鑑定"),"catalog modern source scope");
  const e=ev.find(x=>x.id==="E103");
  assert.ok(e&&e.access==="PRIMARY_CHECKED"&&e.locator.includes("918b18705930757ab6e8080870b73ffee033735f"),"catalog primary source");
}
verifyCatalogDossier(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifyCatalogDossier(historyHtml.replace("曇靖撰","不詳"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/catalog source scope/);
assert.throws(()=>verifyCatalogDossier(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0479[^\n]*?)E104/m,"$1E103"),EVIDENCE_ITEMS),/catalog modern policy exact evidence/);
assert.throws(()=>verifyCatalogDossier(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E103"?{...e,access:"CATALOG_ONLY"}:e)),/catalog primary source/);
assert.throws(()=>verifyCatalogDossier(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E104"?{...e,access:"ABSTRACT_ONLY"}:e)),/catalog modern source scope/);
assert.throws(()=>verifyCatalogDossier(historyHtml.replace("https://cbeta.org/post/30674","https://cbeta.org/faq"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/catalog source scope/);


function verifySurangamaWitness(h,r,ledger,ev){
  for(const html of [h,r]){
    const part=html.match(/<div class="story-body" id="s14-surangama-witness"[\s\S]*?<!-- end s14-surangama-witness -->/)?.[0];
    assert.ok(part&&html.split('id="s14-surangama-witness"').length===2,"surangama exhibit unique");
    for(const term of ["T945 106b02–24","T642 629b11–16","T2154 571c14–26","T2152 371c24–372a06","T2157 874a14–27","懷迪筆受並編整文理","房融筆受、懷迪證譯","T945 145c01–10","不依正覺修三摩地","未校房山原石","PDF頁面影像未取回","history-research.html#e105","history-research.html#e106","history-research.html#e107"])assert.ok(part.includes(term),"surangama witness scope "+term);
    assert.equal((part.match(/<details>/g)||[]).length,3,"surangama distinct checks");
    assert.equal((part.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g)||[]).length,5,"surangama five ancient materials");
  }
  for(const [id,ids] of [["0462","E106,E107"],["0464","E105,E106,E107"],["0466","E107"]]){
    const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L"+id+"\t"))?.split("\t");
    assert.ok(row&&row[6]==="C14-006"&&row[9]===ids&&row[11]==="SEMANTIC_VERIFIED","surangama ledger "+id);
  }
  for(const [id,access,parts] of [["E105","PRIMARY_CHECKED",["ee052d16bf6b1bb0d8b2dd24e3c5459c0511fd35","adaf4543532d5c357165adf35c19fa0b1aceb3ab"]],["E106","PRIMARY_CHECKED",["e78f7dad7078fc9f31290fc04476a5040593fc66","72659c2ad1cf63a2a7302fb946c0f9cc2eb8684c","96c960748fd96ef48509d464ef47c5421b368c38"]],["E107","FULLTEXT_CHECKED",["pp.4–5、7、10–12"]]]){
    const item=ev.find(x=>x.id===id);
    assert.ok(item&&item.access===access&&parts.every(s=>item.locator.includes(s)),"surangama source scope "+id);
  }
}
verifySurangamaWitness(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS);
assert.throws(()=>verifySurangamaWitness(historyHtml.replace("懷迪筆受並編整文理","房融筆受並編整文理"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/surangama witness scope/);
assert.throws(()=>verifySurangamaWitness(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0462[^\n]*?)E106,E107/m,"$1E105"),EVIDENCE_ITEMS),/surangama ledger/);
assert.throws(()=>verifySurangamaWitness(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(x=>x.id==="E106"?{...x,locator:x.locator.replace("72659c2ad1cf63a2a7302fb946c0f9cc2eb8684c","unknown")}:x)),/surangama source scope/);
assert.throws(()=>verifySurangamaWitness(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(x=>x.id==="E107"?{...x,access:"ABSTRACT_ONLY"}:x)),/surangama source scope/);


function verifyHeartWitness(h,r,ledger,ev,js){
  for(const html of [h,r]){
    const p=html.match(/<div class="story-body" id="s14-heart-witness"[\s\S]*?<!-- end s14-heart-witness -->/)?.[0];
    assert.ok(p&&html.split('id="s14-heart-witness"').length===2,"heart witness unique");
    for(const t of ["223a16 是空法非過去、非未來、非現在","847c16 保留三世空法句","848c09–10 不增不減後接空中無色","T1710 524a25–29","T1711 543b16–19","2006年公開日譯","未取得英文原刊","尚未逐點核對全文","history-research.html#e108","history-research.html#e109","history-research.html#e110"])assert.ok(p.includes(t),"heart witness scope "+t);
    assert.equal((p.match(/<details>/g)||[]).length,3,"heart scope checks");
    assert.equal((p.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g)||[]).length,5,"heart comparison rows");
  }
  for(const id of ["0426","0428","0456","0458"]){
    const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L"+id+"\t"))?.split("\t");
    assert.ok(row&&row[6]==="C14-007"&&row[9].includes("E109")&&row[11]==="SEMANTIC_VERIFIED","heart ledger "+id);
  }
  const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L0454\t"))?.split("\t");
  assert.ok(row&&row[11]==="INVENTORY_ONLY"&&!row[6]&&!row[9],"heart 22 full points still pending");
  for(const [id,access,parts] of [["E108","PRIMARY_CHECKED",["18f1917011c203e821ade3779eef93830e7a8f7d","63632301b20c056ee8856ed71de5745016926d6f","cb980a574c2119d7b5e9a6280d5b081d12f6a0e4"]],["E109","FULLTEXT_CHECKED",["日譯","198.10–199.12"]],["E110","PRIMARY_CHECKED",["1c348ec51a1cc5c1909a25825a63ec9c0eb8a0cf","f60712befabf23203ae50b2fe729c63c27784ce4"]]]){
    const x=ev.find(e=>e.id===id);assert.ok(x&&x.access===access&&parts.every(s=>x.locator.includes(s)),"heart source "+id);
  }
  assert.ok(ev.find(x=>x.id==="E20B")?.access==="ABSTRACT_ONLY","heart english fulltext still blocked");
  assert.ok(h.includes('id="s14-heart-collect"')&&h.includes('id="s14-heart-repair" disabled')&&js.includes("heartFolder.size!==3")&&js.includes("heartFolder.delete(heartCurrent)"),"heart collection gate");
}
verifyHeartWitness(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS,readFileSync("assets/history/history.js","utf8"));
assert.throws(()=>verifyHeartWitness(historyHtml.replace("847c16 保留三世空法句","847c16 沒有三世空法句"),researchHtml,fullCoverageText,EVIDENCE_ITEMS,readFileSync("assets/history/history.js","utf8")),/heart witness scope/);
assert.throws(()=>verifyHeartWitness(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0454[^\n]*?)INVENTORY_ONLY/m,"$1SEMANTIC_VERIFIED"),EVIDENCE_ITEMS,readFileSync("assets/history/history.js","utf8")),/heart 22 full points still pending/);
assert.throws(()=>verifyHeartWitness(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E109"?{...e,access:"ABSTRACT_ONLY"}:e),readFileSync("assets/history/history.js","utf8")),/heart source/);
assert.throws(()=>verifyHeartWitness(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS,readFileSync("assets/history/history.js","utf8").replaceAll("heartFolder.size!==3","false")),/heart collection gate/);

function verifyOriginDossier(h,r){
  const desk=h.match(/<div class="r83-workbench js-only" id="s13-origin-dossier"[\s\S]*?<p id="s13-origin-status"/)?.[0];
  assert.ok(desk&&!r.includes('id="s13-origin-dossier"'),"origin controls public only");
  assert.deepEqual([...desk.matchAll(/data-origin-card="([^"]+)"/g)].map(m=>m[1]),["ugra","praty","harrison","drewes"],"origin four independent cards");
  assert.ok(h.includes('id="s13-origin-start" disabled'),"origin start initially blocked");
}
verifyOriginDossier(historyHtml,researchHtml);
assert.throws(()=>verifyOriginDossier(historyHtml.replace('data-origin-card="drewes"','data-origin-card="ugra"'),researchHtml),/origin four independent cards/);
assert.throws(()=>verifyOriginDossier(historyHtml,historyHtml),/origin controls public only/);

assert.throws(()=>verifyOriginLayers(historyHtml.replace("原稿L393–395的廣泛因果仍待研究","全部因果已證實"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/origin witness scope/);
assert.throws(()=>verifyOriginLayers(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0391[^\n]*?)E99,E100,E101/m,"$1E102"),EVIDENCE_ITEMS),/origin ledger mismatch/);
assert.throws(()=>verifyOriginLayers(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E102"?{...e,access:"FULLTEXT_CHECKED"}:e)),/origin source E102/);

assert.throws(()=>verifyAuthorityLayers(historyHtml.replace("不是外部歷史親說證明","就是外部歷史親說證明"),researchHtml,fullCoverageText,EVIDENCE_ITEMS),/authority witness scope/);
assert.throws(()=>verifyAuthorityLayers(historyHtml,researchHtml,fullCoverageText.replace(/^(SRC-HIST-L0381[^\n]*?)E97/m,"$1E96"),EVIDENCE_ITEMS),/authority ledger 0381/);
assert.throws(()=>verifyAuthorityLayers(historyHtml,researchHtml,fullCoverageText,EVIDENCE_ITEMS.map(e=>e.id==="E98"?{...e,access:"ABSTRACT_ONLY"}:e)),/authority source E98/);

const vismLayerEvidence=EVIDENCE_ITEMS.find(e=>e.id==="E70"),vismLayerScholarship=EVIDENCE_ITEMS.find(e=>e.id==="E71");
assert.ok(vismLayerEvidence && vismLayerEvidence.access==="PRIMARY_CHECKED" && vismLayerEvidence.locator.includes("4ba3689821e98caf8bce53e4ebdea6fe848c4d26") && vismLayerEvidence.locator.includes("58d4a3c83f5a7053d90f160559bff90bdffbe09f"),"E70 exact source locators");
assert.equal(vismLayerScholarship.access,"ABSTRACT_ONLY","E71 access limits");
for(const id of ["SRC-HIST-L0325","SRC-HIST-L0327"]){const row=fullCoverageText.split(/\r?\n/).find(l=>l.startsWith(id+"\t"));assert.ok(row,id);const cols=row.split("\t");assert.equal(cols[6],"C12-008");assert.equal(cols[9],"E70");assert.equal(cols[11],"SEMANTIC_VERIFIED");}
for(const html of [historyHtml,researchHtml]){for(const id of ["visuddhimagga-layer-lab","visuddhimagga-layer-a","visuddhimagga-layer-b","visuddhimagga-layer-c"])assert.equal(html.split('id="'+id+'"').length-1,1,id);assert.ok(html.includes("並非第三份獨立早期傳本"),"distinguish dependency");}


// Every verified source-unit must link to the exact evidence cards in its own ledger row.
const sourceUnitRows=fullCoverageText.trim().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(c=>c[0].startsWith("SRC-")&&c[11]==="SEMANTIC_VERIFIED");
assert.equal((researchHtml.match(/data-unit-evidence="/g)||[]).length,sourceUnitRows.reduce((n,c)=>n+c[9].split(",").length,0));
const brokenAuditEvidence=researchHtml.replace(/(data-unit-evidence="E08" href=")#e08(")/,"$1#e11$2");
assert.notEqual(brokenAuditEvidence,researchHtml);
assert.throws(()=>validateSourceCorpus(sourceCorpus,historyHtml,brokenAuditEvidence,fullCoverageText),/SOURCE_UNIT_AUDIT_MISSING_OR_CHANGED/);
const missingAuditTarget=researchHtml.replace('id="e08" data-evidence-card','id="e08-missing" data-evidence-card');
assert.notEqual(missingAuditTarget,researchHtml);
assert.throws(()=>validateSourceCorpus(sourceCorpus,historyHtml,missingAuditTarget,fullCoverageText),/SOURCE_UNIT_EVIDENCE_TARGET_MISSING/);
const noHistUnit=fullCoverageText.split("\n").filter(l=>!l.startsWith("SRC-HIST-L0002\t")).join("\n");
assert.throws(()=>validateSourceCorpus(sourceCorpus,historyHtml,researchHtml,noHistUnit),/SOURCE_UNIT_NOT_MAPPED/);
const wrongHistUnit=fullCoverageText.split("\n").map(l=>l.startsWith("SRC-HIST-L0002\t")?l.replace("\tL2\t","\tL3\t"):l).join("\n");
assert.throws(()=>validateSourceCorpus(sourceCorpus,historyHtml,researchHtml,wrongHistUnit),/SOURCE_LEDGER_MAPPING_MISMATCH/);
assert.equal((historyHtml.match(/data-field-guide="/g)||[]).length,20,"missing in-station source field guide");
assert.equal((historyHtml.match(/data-field-row="/g)||[]).length,156,"missing in-station source comparison row");
const removedInputRow = researchHtml.replace(/<tr id="src-discern-l0022"[^>]*>[\s\S]*?<\/tr>/, "");
assert.notEqual(removedInputRow, researchHtml);
assert.throws(()=>validateSourceCorpus(sourceCorpus, historyHtml, removedInputRow, readFileSync("docs/HISTORY_COVERAGE.tsv", "utf8")), /SOURCE_CONTENT_MISSING_OR_CHANGED/);
const removedInputProse = researchHtml.replace(/<p id="src-early-l0005"[^>]*>[\s\S]*?<\/p>/, "");
assert.notEqual(removedInputProse, researchHtml);
assert.throws(()=>validateSourceCorpus(sourceCorpus, historyHtml, removedInputProse, readFileSync("docs/HISTORY_COVERAGE.tsv", "utf8")), /SOURCE_CONTENT_MISSING_OR_CHANGED/);


assert.equal((historyHtml.match(/data-station="/g) || []).length, 22, "expected 22 stations");
assert.equal((historyHtml.match(/data-source\b/g) || []).length, expectedSources, `expected ${expectedSources} source cards`);
assert.equal((researchHtml.match(/data-evidence-card\b/g) || []).length, expectedSources, `expected ${expectedSources} research evidence cards`);

const legacyAnchors = [
  "s-four","s-fourmore","s-drum","s-teacher","s-kalama","s-rahula","s-direction","s-truth",
  "s-core","s-meat","s-ashoka","s-scroll","s-allon","s-baums","s-buddha","s-council",
  "s-fogelin","s-sen","s-gethin","s-heart","s-attribution","s-filial","s-veg","s-chan",
  "s-tibet","s-japan","s-nuns","s-modern","s-tw","s-lib"
];
for (const lid of legacyAnchors) assert(hIds.has(lid), `missing legacy #${lid}`);
for (const cid of claimSet) assert(rIds.has(cid.toLowerCase()), `missing research claim anchor #${cid.toLowerCase()}`);

for (const m of historyHtml.matchAll(/href="\.\/history-research\.html#([^"]+)"/g)) {
  assert(rIds.has(m[1]), `broken cross link ./history-research.html#${m[1]}`);
}
for (const m of researchHtml.matchAll(/href="\.\/history\.html#([^"]+)"/g)) {
  assert(hIds.has(m[1]), `broken cross link ./history.html#${m[1]}`);
}

const covResult = validateCoverageStatic(readFileSync("docs/HISTORY_COVERAGE.tsv", "utf8"), hIds, rIds, claimSet, evAccessMap, 244, 3, true);
const sf245Evidence = EVIDENCE_ITEMS.find(e => e.id === "E04");
assert.equal(sf245Evidence.access, "PARTIAL_WITNESS", "E04 must not claim full manuscript verification");
assert.match(researchHtml, /id="e04"[^>]*data-access="PARTIAL_WITNESS"/, "E04 public research card must preserve scope");
const sf245PdfLedger = readFileSync("docs/HISTORY_COVERAGE.tsv", "utf8");
assert.match(sf245PdfLedger, /^PDF-P09\t[^\n]*\tACCESS_LIMITED$/m, "unretrieved audit page must not be marked verified");
assert.throws(() => validateCoverageStatic(sf245PdfLedger.replace(/^(PDF-P09\t[^\n]*\t)ACCESS_LIMITED$/m,"$1SEMANTIC_VERIFIED"), hIds, rIds, claimSet, evAccessMap, 244, 3, true), /SEMANTIC_VERIFIED cannot rely on non-primary\/non-fulltext evidence \(E04\)/);


function verifyGandharaAudit(text) {
  const records = new Map(text.trim().split(/\r?\n/).slice(1).map(line => { const cols = line.split("\t"); return [cols[0], cols]; }));
  for (const suffix of ["0147","0149","0151","0157","0158","0159","0160","0161"]) {
    const row = records.get("SRC-EARLY-L"+suffix);
    assert(row && row[6] === "C08-008" && row[9] === "E59" && row[11] === "SEMANTIC_VERIFIED", "Gandhara review source mismatch "+suffix);
  }
}
const gandharaLedger = readFileSync("docs/HISTORY_COVERAGE.tsv", "utf8");
verifyGandharaAudit(gandharaLedger);
assert.throws(() => verifyGandharaAudit(gandharaLedger.split("\n").map(line => {
  if (!line.startsWith("SRC-EARLY-L0151\t")) return line;
  const cols = line.split("\t"); cols[9] = "E13"; return cols.join("\t");
}).join("\n")), /Gandhara review source mismatch 0151/);
assert(historyHtml.includes('id="s08-manuscript-genres"') && historyHtml.includes('另約150片小貝葉殘片'), "Gandhara count scope missing from public station");
assert(researchHtml.includes('id="e59"') && researchHtml.includes('id="c08-008"'), "Gandhara separate research source missing");

function verifyJapanLawAudit(text) {
  const row = text.trim().split(/\r?\n/).find(line => line.startsWith("SRC-HIST-L0660\t"))?.split("\t");
  assert(row && row[6] === "C19-002" && row[9] === "E60,E61" && row[11] === "SEMANTIC_VERIFIED", "Japan law review source mismatch");
}
verifyJapanLawAudit(gandharaLedger);
assert.throws(() => verifyJapanLawAudit(gandharaLedger.replace(/^(SRC-HIST-L0660[^\n]*?)E60,E61/m, "$1E27")), /Japan law review source mismatch/);
assert(historyHtml.includes('id="s19-law-comparison"') && researchHtml.includes('id="s19-law-comparison"'), "S19 static legal comparison must exist in both pages");
assert(researchHtml.includes('id="c19-002"') && researchHtml.includes('id="e60"') && researchHtml.includes('id="e61"'), "S19 source registry must resolve");
function verifyNunsChronology(publicPage, researchPage, ledger) {
  for (const page of [publicPage, researchPage]) {
    const earlyPanel = page.match(/<details class="story-deep" id="s20-early-witness">[\s\S]*?<\/details>/)?.[0];
    assert(earlyPanel && earlyPanel.includes("AN 8.51 §§9.5–10.1") && earlyPanel.includes("MN 73 §§8.2–8.3") && earlyPanel.includes("T02 246c12–16") && earlyPanel.includes("不是獨立人口統計") && earlyPanel.includes("#c20-003") && earlyPanel.includes("#e64"),"S20 early sources and limitations must stay linked");
    const panel = page.match(/<details class="story-deep" id="s20-ordination-chronology">[\s\S]*?<\/details>/)?.[0];
    assert(panel && ["元嘉九年（432）","元嘉六年（429）、十年（433）","元嘉十一年（434）","T50.937b25–c06","T50.939c12–24","T50.941a17–22","同一部後世僧傳"].every(x=>panel.includes(x)), "S20 chronology scope mismatch");
  }
  assert(researchPage.includes('id="c20-002"') && researchPage.includes('id="e62"'), "S20 separate source missing");
  const row = ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-HIST-L0692\t"))?.split("\t");
  assert(row && row[11]==="INVENTORY_ONLY", "S20 whole lineage row must remain unverified");
}
verifyNunsChronology(historyHtml,researchHtml,gandharaLedger);
assert.throws(()=>verifyNunsChronology(historyHtml.replace("元嘉十一年（434）","元嘉十年（433）"),researchHtml,gandharaLedger),/S20 chronology scope mismatch/);
assert.throws(()=>verifyNunsChronology(historyHtml,researchHtml,gandharaLedger.replace(/^(SRC-HIST-L0692[^\n]*?)INVENTORY_ONLY/m,"$1SEMANTIC_VERIFIED")),/S20 whole lineage row must remain unverified/);
function verifyIndiaDecline(publicPage,researchPage) {
  for (const page of [publicPage,researchPage]) {
    const panel=page.match(/<details class="story-deep" id="s18-decline-evidence">[\s\S]*?<\/details>/)?.[0];
    assert(panel && ["現代照片不能單獨證明破壞者、日期或衰退成因","第6、7章僅讀摘要","https://whc.unesco.org/en/list/1502/","https://asipatnacircle.gov.in/monuments-details","七因素表是待逐項驗證"].every(x=>panel.includes(x)), "S18 evidence scope mismatch");
  }
  assert(researchPage.includes('id="e63"') && researchPage.includes('id="c18-002"'), "S18 official source missing");
  assert(!publicPage.includes("兩處遺址證明大規模佛教教學基地確曾遭破壞與荒廢"), "S18 photograph overclaim");
}
verifyIndiaDecline(historyHtml,researchHtml);
assert.throws(()=>verifyIndiaDecline(historyHtml.replace("現代照片不能單獨證明破壞者、日期或衰退成因","照片足以證明破壞者"),researchHtml),/S18 evidence scope mismatch/);
function verifyMeatHistory(publicPage,researchPage,ledger) {
  const panels = [publicPage,researchPage].map(page=>page.match(/<details class="story-deep" id="s15-meat-history">[\s\S]*?<\/details>/)?.[0]);
  for (const panel of panels) assert(panel && ["MN55:4.1、5.1–6、12.1–9","Kd6:31.14.4–6","T22.872b05–17、998b14–16","T12.386a09–20、386a29–b03","T52.294b16–26、294c01–06、295a01–12、295c14–24","政策文書不等於全國同時落實","十世紀全面普及的說法仍需逐地史料佐證"].every(x=>panel.includes(x)),"S15 dietary evidence scope mismatch");
  assert(panels[0]===panels[1],"S15 shared panel diverges");
  const rows = new Map(ledger.split(/\r?\n/).map(l=>{const c=l.split("\t");return [c[0],c]}));
  for(const [suffix,source] of Object.entries({"0508":"E23","0510":"E23","0519":"E23","0520":"E65","0521":"E66","0522":"E23"})){
    const row=rows.get("SRC-HIST-L"+suffix);
    assert(row && row[6]==="C15-002" && row[9]===source && row[11]==="SEMANTIC_VERIFIED","S15 source pairing mismatch "+suffix);
  }
  for(const suffix of ["0512","0514"])assert(rows.get("SRC-HIST-L"+suffix)?.[11]==="INVENTORY_ONLY","S15 broader claim remains unverified "+suffix);
  assert(researchPage.includes('id="e65"') && researchPage.includes('id="e66"'),"S15 separate source registry missing");
}
verifyMeatHistory(historyHtml,researchHtml,gandharaLedger);
assert.throws(()=>verifyMeatHistory(historyHtml,researchHtml,gandharaLedger.replace(/^(SRC-HIST-L0521[^\n]*?)E66\t/m,"$1E65\t")),/S15 source pairing mismatch/);
assert.throws(()=>verifyMeatHistory(historyHtml.replace("政策文書不等於全國同時落實","政策文書證明全國同時落實"),researchHtml,gandharaLedger),/S15 dietary evidence scope mismatch/);
function verifyAncestorOffering(publicPage,researchPage,ledger) {
  const panels=[publicPage,researchPage].map(page=>page.match(/<div class="story-body" id="s15-ancestor-offering"[\s\S]*?<!-- end s15-ancestor-offering -->/)?.[0]);
  for(const p of panels)assert(p && ["DN31:27.3、28.1–5","DA16 T01.71c05–17","AN10.177:2.1–6、3.2–9.3、10.3–17.3","SA1041 T02.272b08–c17","T685 T16.779a27–b15、779b20–27、779b28–c13","不斷父母正業","答覆都有條件","未見 na，待異本校勘","文本記載不等於超自然效果已獲證實","不計入主站完成線索"].every(x=>p.includes(x)) && (p.match(/<details class="story-deep">/g)||[]).length===3,"S15 ancestor evidence scope mismatch");
  assert(panels[0]===panels[1],"S15 ancestor shared panel diverges");
  const rows=new Map(ledger.split(/\r?\n/).map(l=>{const c=l.split("\t");return [c[0],c]}));
  for(const [suffix,source] of Object.entries({"0502":"E67,E68","0518":"E67"})){
    const row=rows.get("SRC-HIST-L"+suffix);
    assert(row && row[6]==="C15-003" && row[9]===source && row[11]==="SEMANTIC_VERIFIED","S15 ancestor source pairing mismatch "+suffix);
  }
  for(const suffix of ["0500","0504"])assert(rows.get("SRC-HIST-L"+suffix)?.[11]==="INVENTORY_ONLY","S15 ancestor broader claim remains unverified "+suffix);
  assert(researchPage.includes('id="e67"') && researchPage.includes('id="e68"') && researchPage.includes('id="c15-003"'),"S15 ancestor evidence registry missing");
}
verifyAncestorOffering(historyHtml,researchHtml,gandharaLedger);
assert.throws(()=>verifyAncestorOffering(historyHtml,researchHtml,gandharaLedger.replace(/^(SRC-HIST-L0502[^\n]*?)E67,E68\t/m,"$1E68\t")),/S15 ancestor source pairing mismatch/);
assert.throws(()=>verifyAncestorOffering(historyHtml.replace("答覆都有條件","所有亡親一定受施"),researchHtml,gandharaLedger),/S15 ancestor evidence scope mismatch/);
assert.throws(()=>verifyAncestorOffering(historyHtml,researchHtml,gandharaLedger.replace(/^(SRC-HIST-L0500[^\n]*?)INVENTORY_ONLY/m,"$1SEMANTIC_VERIFIED")),/S15 ancestor broader claim remains unverified/);
function verifyFourAuthorityWitnessScope(publicPage,researchPage,ledger) {
  assert(publicPage.includes("四部文獻不是四個獨立部派") && publicPage.includes("T0005 T01.167a23–167c06") && publicPage.includes("https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0005.xml") && publicPage.includes("不能把它冒充四類轉述者逐項對譯"),"S01 T0005 public source scope mismatch");
  assert(researchPage.includes("55ea96c695c1aad96fa6e7944bd6444d93db6f05") && researchPage.includes("不能當作兩個獨立部派") && researchPage.includes("非四類逐項平行"),"S01 T0005 research source scope mismatch");
  const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-DISCERN-L0003\t"))?.split("\t");
  assert(row && row[6]==="C01-001" && row[9]==="E01,E02" && row[11]==="SEMANTIC_VERIFIED" && row[10].includes("55ea96c695c1aad96fa6e7944bd6444d93db6f05"),"S01 T0005 source pairing mismatch");
}
verifyFourAuthorityWitnessScope(historyHtml,researchHtml,gandharaLedger);
assert.throws(()=>verifyFourAuthorityWitnessScope(historyHtml.replace("四部文獻不是四個獨立部派","四部文獻是四個獨立部派"),researchHtml,gandharaLedger),/S01 T0005 public source scope mismatch/);
assert.throws(()=>verifyFourAuthorityWitnessScope(historyHtml,researchHtml,gandharaLedger.replace(/^(SRC-DISCERN-L0003[^\n]*?)E01,E02\t/m,"$1E01,E04\t")),/S01 T0005 source pairing mismatch/);
function verifyChineseAuthorityVariants(publicPage,researchPage,ledger) {
  const panel=publicPage.match(/<div class="story-subbox" id="s01-chinese-witness-check">[\s\S]*?<\/div>/)?.[0] || "";
  assert(panel.includes("T0006 第四類原文為") && panel.includes("T0007 第四類明列") && panel.includes("趣使其人入經承律") && panel.includes("同道不可互相譏笑"),"S01 Chinese witness self-check mismatch");
  assert(publicPage.includes("https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0006.xml") && publicPage.includes("T01.182c02–183a16") && publicPage.includes("https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0007.xml"),"S01 Chinese witness public locator mismatch");
  assert(researchPage.includes("c8de48f2a3480f1ce90772f3b4514d74e7838773") && researchPage.includes("d4b725b20c7e44f33000118ce026d43dc6da868a") && researchPage.includes("T0006 的賢才高明者不能直接改寫為一位上座"),"S01 Chinese witness research mismatch");
  const rows=new Map(ledger.split(/\r?\n/).map(l=>{const a=l.split("\t");return [a[0],a]}));
  for(const [id,loc,blob] of [["SRC-DISCERN-L0025","T01.182c02–183a16","c8de48f2a3480f1ce90772f3b4514d74e7838773"],["SRC-DISCERN-L0026","T01.195c05–196a14","d4b725b20c7e44f33000118ce026d43dc6da868a"]]){
    const r=rows.get(id);assert(r && r[9]==="E02" && r[11]==="SEMANTIC_VERIFIED" && r[10].includes(loc) && r[10].includes(blob),"S01 Chinese witness ledger mismatch "+id);
  }
}
verifyChineseAuthorityVariants(historyHtml,researchHtml,gandharaLedger);
assert.throws(()=>verifyChineseAuthorityVariants(historyHtml.replace("T0006 第四類原文為","T0007 第四類原文為"),researchHtml,gandharaLedger),/S01 Chinese witness self-check mismatch/);
assert.throws(()=>verifyChineseAuthorityVariants(historyHtml,researchHtml,gandharaLedger.replace(/^(SRC-DISCERN-L0025[^\n]*?)c8de48f2a3480f1ce90772f3b4514d74e7838773/m,"$1d4b725b20c7e44f33000118ce026d43dc6da868a")),/S01 Chinese witness ledger mismatch/);
function verifyDistinctNirvanaTexts(publicPage,researchPage,ledger) {
  const panel=publicPage.match(/<tr id="s01-mahayana-four-reliances">[\s\S]*?<\/tr>/)?.[0] || "";
  assert(panel.includes("T0374（不是法顯譯 T0007）") && panel.includes("T12.402c07–10") && panel.includes("如來常住不變") && panel.includes("這不是四種權威來源的平行版本") && panel.includes('href="./history-research.html#e04d"'),"S01 distinct Nirvana public comparison mismatch");
  const sameTitle=publicPage.match(/<details class="story-more" id="s01-same-title-case">[\s\S]*?<\/details>/)?.[0] || "";
  assert(sameTitle.includes("相同書名不是相同文本") && sameTitle.includes("T01.195c05–196a14") && sameTitle.includes("T12.401b25–401c18") && sameTitle.includes('href="./history-research.html#e02">T0007 查證 E02') && sameTitle.includes('href="./history-research.html#e04d">T0374 查證 E04D'),"S01 same-title case source pairing mismatch");
  const card=researchPage.match(/<article class="evidence" id="e04d"[\s\S]*?<\/article>/)?.[0] || "";
  assert(card.includes("d525ff8d816b1aeed6ac812e099016db4eebcd03") && card.includes("T12.401b25–401c18") && card.includes("T12.407b09–11") && card.includes("不是四大教法的獨立早期平行經") && card.includes("PRIMARY_CHECKED"),"S01 distinct Nirvana research evidence mismatch");
  const row=ledger.split(/\r?\n/).find(l=>l.startsWith("SRC-DISCERN-L0034\t"))?.split("\t");
  assert(row && row[6]==="C01-001,C01-002" && row[9]==="E02,E04D" && row[11]==="SEMANTIC_VERIFIED" && row[10].includes("d4b725b20c7e44f33000118ce026d43dc6da868a") && row[10].includes("d525ff8d816b1aeed6ac812e099016db4eebcd03"),"S01 distinct Nirvana ledger pairing mismatch");
}
verifyDistinctNirvanaTexts(historyHtml,researchHtml,gandharaLedger);
assert.throws(()=>verifyDistinctNirvanaTexts(historyHtml.replace("T0374（不是法顯譯 T0007）","T0374（就是法顯譯 T0007）"),researchHtml,gandharaLedger),/S01 distinct Nirvana public comparison mismatch/);
assert.throws(()=>verifyDistinctNirvanaTexts(historyHtml.replace('href="./history-research.html#e02">T0007 查證 E02','href="./history-research.html#e04d">T0007 查證 E02'),researchHtml,gandharaLedger),/S01 same-title case source pairing mismatch/);
assert.throws(()=>verifyDistinctNirvanaTexts(historyHtml,researchHtml,gandharaLedger.replace(/^(SRC-DISCERN-L0034[^\n]*?)E02,E04D\t/m,"$1E02,E04C\t")),/S01 distinct Nirvana ledger pairing mismatch/);
const rightsCount = validateRightsStatic(readFileSync("docs/HISTORY_IMAGES_RIGHTS.tsv", "utf8"), claimSet);
const illusRightsCount = verifyRightsLedger("docs/HISTORY_ILLUSTRATIONS_RIGHTS.tsv", ".").length;
assert.equal(illusRightsCount, 15, `expected 15 verified illustration records, got ${illusRightsCount}`);
const legacyResult = validateLegacyUrlsStatic(readFileSync("docs/HISTORY_LEGACY_URLS.tsv", "utf8"), evIdSet, 95, htmlBundle);

// Verify actual staged _site bundle completeness + negative missing-asset rejection test
const siteDir = resolve(process.env.SITE_DIR || "_site");
if (!existsSync(siteDir) && !process.env.SITE_DIR && !process.env.PUBLIC_PREVIEW_URL) {
  buildSiteBundle(siteDir);
}
const bundleInfo = verifySiteBundle(siteDir, { requireSocial: false });
const negSiteTmp = mkdtempSync(join(tmpdir(), "dhamma-neg-site-"));
try {
  cpSync(siteDir, negSiteTmp, { recursive: true });
  unlinkSync(join(negSiteTmp, "assets/history/illustrations/hero-diorama.webp"));
  assert.throws(() => verifySiteBundle(negSiteTmp, { requireSocial: false }), /Missing or empty referenced asset/);
} finally {
  rmSync(negSiteTmp, { recursive: true, force: true });
}

// 2. Negative self-tests (ensure verifier catches broken HTML/TSV/states/URLs/baseline)
assert.throws(() => validateHtmlStatic("neg-dup", '<div id="x"></div><div id="x"></div>'), /duplicate IDs/);
assert.throws(() => validateHtmlStatic("neg-anchor", '<div id="x"><a href="#missing"></a></div>'), /broken internal anchors/);
assert.throws(() => validateCoverageStatic(
  "input_id\tpublic_anchor\tresearch_anchor\tclaim_ids\tevidence_ids\tverification_state\nX1\t#four\t#method\tC01-001\tE01\tSEMANTIC_VERIFIED",
  hIds, rIds, claimSet, evAccessMap, 244, 1, false
), /coverage matrix rows/);
assert.throws(() => validateCoverageStatic(
  "input_id\tpublic_anchor\tresearch_anchor\tclaim_ids\tevidence_ids\tverification_state\nX1\t#bad\t#method\tC01-001\tE01\tSEMANTIC_VERIFIED",
  hIds, rIds, claimSet, evAccessMap, 1, 1, false
), /invalid public_anchor/);
assert.throws(() => validateCoverageStatic(
  "input_id\tpublic_anchor\tresearch_anchor\tclaim_ids\tevidence_ids\tverification_state\nX1\t#four\t#method\tC01-001\tE01\tUNKNOWN",
  hIds, rIds, claimSet, evAccessMap, 1, 1, false
), /invalid verification_state/);
assert.throws(() => validateCoverageStatic(
  "input_id\tpublic_anchor\tresearch_anchor\tclaim_ids\tevidence_ids\tverification_state\nX1\t#four\t#method\tC01-001\tE01\tSEMANTIC_VERIFIED\nX2\t#four\t#method\tC01-001\tE01\tSEMANTIC_VERIFIED",
  hIds, rIds, claimSet, evAccessMap, 1, 3, false
), /insufficiently varied/);
assert.throws(() => validateCoverageStatic(
  "input_id\tpublic_anchor\tresearch_anchor\tclaim_ids\tevidence_ids\tverification_state\nX1\t#texts\t#heart-sutra-origin\tC14-002B\tE20C\tSEMANTIC_VERIFIED",
  hIds, rIds, claimSet, evAccessMap, 1, 1, false
), /cannot rely on non-primary\/non-fulltext evidence/);
assert.throws(() => validateCoverageStatic(
  "input_id\tpublic_anchor\tresearch_anchor\tclaim_ids\tevidence_ids\tverification_state\nX1\t#four\t#method\tC01-001\tE01\tSEMANTIC_VERIFIED\nX2\t#four\t#method\tC01-001\tE04B\tACCESS_LIMITED\nX3\t#four\t#method\tC01-001\tE20C\tINSUFFICIENT_DATA",
  hIds, rIds, claimSet, evAccessMap, 1, 3, true
), /coverage missing baseline IDs/);
assert.throws(() => validateLegacyUrlsStatic("legacy_url\tdisposition\tevidence_id\tv2_target_url\nhttps://example.com\tBAD\tE01\thttps://example.com", evIdSet, 1), /invalid disposition/);
assert.throws(() => validateLegacyUrlsStatic("legacy_url\tdisposition\tevidence_id\tv2_target_url\nhttps://example.com\tKEPT\tE01\thttps://not-in-built-html.invalid/x", evIdSet, 1, htmlBundle), /target missing in HTML bundle/);
assert.throws(() => validateHtmlStatic("neg-stale", '<p>三位專家跟整間廟說左頁｜不合</p>'), /leaked source or R8 stale markers/);
assert.throws(() => validateR8PageStatic("history.html", '<html lang="zh-Hant" data-theme="light"></html>'), /must default <html data-theme="dark">/);
assert.throws(() => validateR8PageStatic("history-research.html", '<html data-theme="dark"><div id="four-authority"></div><div id="four-unit-A01"></div><div id="chapter-recovery">CH01</div></html>'), /missing Four Authority unit|missing chapter/);
assert.throws(() => validateR8PageStatic("history.html", '<html data-theme="dark"><div id="s16-desk-region"></div><div id="s16-slot-a"></div><div id="s16-slot-b"></div>合住僧團多位長老通達經律<a href="./history-research.html#bad-anchor">x</a></html>', rIds, "history-research.html"), /broken cross-page link/);
assert.throws(() => validateQrExpectedUrl(true, "https://t14210184.github.io/The-Naked-Dhamma/history.html"), /QR URL mismatch/);

// R8.2: each mutation starts from an otherwise valid complete record.
for (const mutate of [
  c => { c.original = c.original.replace("asukasmiṁ", "amukasmiṁ"); },
  c => { c.locator = "an4.180:3.2"; },
  c => { c.original = "這是一段研究者摘要"; },
  c => { c.accessState = "PRIMARY_PENDING"; },
]) {
  const units = structuredClone(FOUR_AUTHORITY_UNITS);
  mutate(units.find(u => u.unitId === "A02").cells["an4-180-pi"]);
  assert.throws(() => validatePrimarySourceIntegrity(units), /PINNED_PALI_MISMATCH: A02\.an4-180-pi/);
}
// SF245: a critical edition excerpt is not a diplomatic manuscript transcription.
for (const mutate of [
  c => { c.sourceKind = "VERBATIM_CANON"; },
  c => { c.accessState = "PRIMARY_CHECKED"; },
  c => { c.note = "未交代校本性質"; },
]) {
  const units = structuredClone(FOUR_AUTHORITY_UNITS);
  mutate(units.find(u => u.unitId === "A01").cells["sf245-sa"]);
  assert.throws(() => validatePrimarySourceIntegrity(units), /SF245_CRITICAL_EDITION_MISLABELED: A01\.sf245-sa/);
}
// SF245 contextual finding: preserve the reported electronic-edition reading and its locator.
for (const mutate of [
  c => { c.locator = "Wal 24.30–24.31"; },
  c => { c.note = c.note.replace("na saṃdṛśyante", "saṃdṛśyante"); },
]) {
  const units = structuredClone(FOUR_AUTHORITY_UNITS);
  mutate(units.find(u => u.unitId === "A08").cells["sf245-sa"]);
  assert.throws(() => validatePrimarySourceIntegrity(units), /SF245_CONTEXT_LIMIT_MISSING: A08\.sf245-sa/);
}
// R8.1 Mandatory 5 Negative Self-Tests
assert.throws(() => validatePrimarySourceIntegrity([{
  unitId: "A01",
  cells: {
    "dn16-pi": { witnessKey: "dn16-pi", sutraId: "DN 16", original: "研究者摘要：本段結論顯示後人增廣" },
    "da2-lzh": { witnessKey: "da2-lzh", sutraId: "DA 2", original: null },
    "an4-180-pi": { witnessKey: "an4-180-pi", sutraId: "AN 4.180", original: null },
    "sf245-sa": { witnessKey: "sf245-sa", sutraId: "SF 245", original: null }
  }
}], []), /PRIMARY_SOURCE_INTEGRITY_FAILED/);
assert.throws(() => validateS01CompletionGate({ action: "believe", suttaOpened: false, vinayaOpened: false, judged: false }), /S01_PREMATURE_COMPLETION/);
assert.throws(() => validateS01CompletionGate({ action: "check", suttaOpened: true, vinayaOpened: false, judged: true }), /S01_EVIDENCE_INCOMPLETE/);
assert.throws(() => assertMapReadableMetric({ renderedSvgLabelPx: 6.4, htmlReadoutFontPx: 12, visibleClutterLabelsOnNarrow: 5 }), /MAP_UNREADABLE/);
assert.throws(() => validateContentRestoration("<html><body><p>僅存摘要與結論</p></body></html>"), /MISSING_REPORT_CONTENT/);
assert.throws(() => validateS16BooksContract('<button data-chan="tiansheng_dafan"></button>', "const books={tiansheng_dafan:{}};"), /S16_MERGED_BOOKS_FORBIDDEN/);

console.log("PASS static + 25 negative self-tests (incl. R8.1 primary-source, S01 gate, map readability, report restoration & S16 split rejections)", JSON.stringify({
  sources: expectedSources,
  claims: expectedClaims,
  rightsRows: rightsCount,
  illusRightsCount,
  stagedBundleFiles: bundleInfo.files.length,
  landingColdCompressedBytes,
  inputHashCheck,
  sourceCoverage,
  coverage: covResult,
  legacyUrls: legacyResult
}));

// 3. Batch planning for full 22 x 7 x 2 x 2 = 616 layout matrix
const batchEnv = process.env.MATRIX_BATCH ?? "all";
const batchSlices = [
  ALL_STATIONS.slice(0, 6),   // Batch 0: S01-S06
  ALL_STATIONS.slice(6, 12),  // Batch 1: S07-S12
  ALL_STATIONS.slice(12, 17), // Batch 2: S13-S17
  ALL_STATIONS.slice(17, 22)  // Batch 3: S18-S22
];
const matrixStations = batchEnv === "all" ? ALL_STATIONS : (batchSlices[Number(batchEnv)] || []);
assert(matrixStations.length > 0, `Invalid MATRIX_BATCH=${batchEnv}`);
const runFullInteractiveAndShots = batchEnv === "all" || batchEnv === "0";

const engine = process.env.ENGINE || "chromium";
const output = "qa-screenshots/history-" + engine;
mkdirSync(output, { recursive: true });
mkdirSync(output + "/visual-audit", { recursive: true });
mkdirSync(output + "/videos", { recursive: true });

const publicPreviewUrl = process.env.PUBLIC_PREVIEW_URL ? process.env.PUBLIC_PREVIEW_URL.replace(/\/+$/, "") : "";
const rootDir = siteDir;
let server = null;
let origin = publicPreviewUrl;
if (!publicPreviewUrl) {
  server = createServer((req, res) => {
    const cleanPath = decodeURIComponent(req.url.split("?")[0]);
    const rel = cleanPath === "/" ? "history.html" : cleanPath.slice(1);
    const abs = resolve(rootDir, rel);
    if (!abs.startsWith(rootDir) || !existsSync(abs) || statSync(abs).isDirectory()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.setHeader("content-type", MIME[extname(abs)] || "application/octet-stream");
    res.end(readFileSync(abs));
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  origin = "http://127.0.0.1:" + server.address().port;
}
const base = origin + "/history.html";
const resUrl = origin + "/history-research.html";

let launchOpts = { headless: true };
if (engine === "chromium") {
  if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) {
    launchOpts.executablePath = process.env.CHROME_BIN;
  } else {
    launchOpts.channel = "chromium";
  }
}
const browser = await ({ chromium, webkit }[engine]).launch(launchOpts);
let context;
const errors = [];

const shots = (page, name) => page.screenshot({ path: output + "/" + name + ".png", fullPage: false });

async function inspect(page, label, maxHeader = 64) {
  const a = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const clippedControls = [];
    for (const el of document.querySelectorAll("main button:not([hidden]), main a.button:not([hidden]), main summary, main input, main select, main svg, main table")) {
      if (!el.offsetParent && getComputedStyle(el).position !== "fixed") continue;
      if (el.closest("[hidden]")) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > vw + 2 || r.left < -2) {
        clippedControls.push((el.tagName + "#" + (el.id || "") + ":" + Math.round(r.left) + ".." + Math.round(r.right) + ">" + vw));
      }
    }
    return {
      client: vw,
      scroll: document.documentElement.scrollWidth,
      visible: [...document.querySelectorAll("main section[id]")].filter(x => !x.hidden && !x.closest("[hidden]")).map(x => x.id),
      header: Math.round(document.querySelector(".header").getBoundingClientRect().height),
      body: document.body.scrollHeight,
      theme: document.documentElement.dataset.theme,
      fontScale: document.documentElement.dataset.fontScale || "default",
      clipped: clippedControls
    };
  });
  assert(a.scroll <= a.client + 2, label + " horizontal overflow " + JSON.stringify(a));
  assert(a.header <= maxHeader, label + " header exceeds " + maxHeader + "px: " + JSON.stringify(a));
  assert.equal(a.clipped.length, 0, label + " clipped/overflowing elements: " + a.clipped.join(", "));
  return a;
}

async function go(page, id) {
  const current = page.url();
  if (current.startsWith(base)) {
    await page.evaluate(targetId => { location.hash = "#" + targetId; }, id);
  } else {
    await page.goto(base + "#" + id);
  }
  await page.waitForFunction(targetId => {
    const target = document.getElementById(targetId);
    return document.documentElement.classList.contains("enhanced")
      && !!target
      && !target.closest("[hidden]")
      && (targetId !== "all" || document.querySelectorAll("[data-station]:not([hidden])").length === 22);
  }, id);
}

async function axe(page, label) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  if (result.violations.length) {
    console.error(label, JSON.stringify(result.violations.map(v => ({
      id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary }))
    }))));
  }
  assert.equal(result.violations.length, 0, label + " axe violations");
  console.log("PASS axe " + label);
}

async function checkVisibleImgs(page, label) {
  const imgs = page.locator("img");
  const n = await imgs.count();
  const bad = [];
  for (let i = 0; i < n; i++) {
    const loc = imgs.nth(i);
    if (!(await loc.isVisible())) continue;
    await loc.scrollIntoViewIfNeeded();
    const res = await loc.evaluate(el => {
      if (el.complete) return el.naturalWidth > 0 ? null : el.getAttribute("src");
      return new Promise(r => {
        const done = () => r(el.naturalWidth > 0 ? null : el.getAttribute("src"));
        el.addEventListener("load", done, { once: true });
        el.addEventListener("error", done, { once: true });
        setTimeout(done, 4000);
      });
    });
    if (res) bad.push(res);
  }
  assert.equal(bad.length, 0, label + " broken images: " + bad.join(","));
}

let layoutCellsVerified = 0;
let interactionLatencies = {};
let perfSummary = null;

try {
  if (runFullInteractiveAndShots) {
    // Cold-start 5-run latency / LCP / CLS measurement (strictly filtering invalid <=0ms LCP)
    const perfRuns = [];
    for (let r = 0; r < 5; r++) {
      const pc = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "zh-TW" });
      const pp = await pc.newPage();
      await pp.addInitScript(() => {
        window.__perf = { lcp: null, cls: 0 };
        new PerformanceObserver(l => {
          for (const e of l.getEntries()) {
            const t = e.startTime || e.renderTime || 0;
            if (t > 0) window.__perf.lcp = Math.max(window.__perf.lcp || 0, t);
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver(l => {
          for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      const t0 = Date.now();
      await pp.goto(base, { waitUntil: "load" });
      await pp.waitForFunction(() => document.documentElement.classList.contains("enhanced"));
      await pp.waitForTimeout(200);
      const dt = Date.now() - t0;
      const m = await pp.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0];
        const lcpRaw = window.__perf.lcp;
        return {
          wallMs: 0,
          domInteractive: Math.round(nav ? nav.domInteractive : 0),
          loadEnd: Math.round(nav ? nav.loadEventEnd : 0),
          lcpMs: lcpRaw && lcpRaw > 0 ? Math.round(lcpRaw) : null,
          lcpStatus: lcpRaw && lcpRaw > 0 ? "VALID" : "INVALID_SAMPLE",
          cls: Number(window.__perf.cls.toFixed(4))
        };
      });
      m.wallMs = dt;
      perfRuns.push(m);
      await pc.close();
    }
    const validLcps = perfRuns.map(x => x.lcpMs).filter(x => typeof x === "number" && x > 0).sort((a, b) => a - b);
    perfSummary = {
      runs: perfRuns.length,
      validLcpCount: validLcps.length,
      invalidLcpCount: perfRuns.length - validLcps.length,
      lcpMedianMs: validLcps.length ? validLcps[Math.floor(validLcps.length / 2)] : null,
      maxCls: Math.max(...perfRuns.map(x => x.cls)),
      landingColdCompressedBytes
    };
    assert(perfSummary.validLcpCount >= 4, `too few valid LCP samples: ${perfSummary.validLcpCount}`);
    assert(perfSummary.lcpMedianMs !== null && perfSummary.lcpMedianMs <= 2500, `LCP median > 2500ms: ${perfSummary.lcpMedianMs}`);
    assert(perfSummary.maxCls <= 0.1, `CLS > 0.1: ${perfSummary.maxCls}`);
    console.log("PERF_COLD_5_RUNS", JSON.stringify({ perfSummary, perfRuns }));
  }

  context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, locale: "zh-TW" });
  await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  const page = await context.newPage();
  page.on("pageerror", e => { errors.push(String(e)); console.error("PAGE_ERROR", e.stack || String(e)); });
  page.on("requestfailed", req => {
    const u = req.url();
    if (u.startsWith(origin)) errors.push(`REQUEST_FAILED ${req.failure()?.errorText || "unknown"}: ${u}`);
  });
  page.on("response", res => {
    const u = res.url();
    if (!u.startsWith(origin)) return;
    if (res.status() >= 400) {
      errors.push(`HTTP_${res.status()}: ${u}`);
      return;
    }
    const clean = u.split("?")[0].split("#")[0];
    const ext = extname(clean);
    const ct = (res.headers()["content-type"] || "").toLowerCase();
    if (ext === ".webp" && !ct.includes("image/webp")) errors.push(`BAD_MIME ${ct} for ${u}`);
    if ((ext === ".jpg" || ext === ".jpeg") && !ct.includes("image/jpeg")) errors.push(`BAD_MIME ${ct} for ${u}`);
    if (ext === ".png" && !ct.includes("image/png")) errors.push(`BAD_MIME ${ct} for ${u}`);
    if (ext === ".css" && !ct.includes("text/css")) errors.push(`BAD_MIME ${ct} for ${u}`);
    if (ext === ".js" && !ct.includes("javascript")) errors.push(`BAD_MIME ${ct} for ${u}`);
  });

  if (runFullInteractiveAndShots) {
    // Landing + Default Dark Mode + Persistence + Quick
    await page.goto(base);
    await page.waitForFunction(() => document.documentElement.classList.contains("enhanced") && document.querySelector("#four").hidden);
    const landing = await inspect(page, "initial dark landing", 56);
    assert.equal(landing.theme, "dark", "Initial load MUST default to data-theme='dark'");
    assert(landing.visible.includes("top"), "landing visible includes top");
    assert(landing.body < 6500, "landing unexpectedly long " + landing.body);
    assert.equal(await page.locator(".act").count(), 4);
    assert.equal(await page.locator(".act[open]").count(), 0);
    await shots(page, "landing-dark");
    await axe(page, "dark landing");

    // Toggle to light, verify reload persistence, then #theme-reset back to dark
    await page.locator(".settings summary").click();
    await page.locator("#theme").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    await page.locator(".settings summary").click();
    await page.reload();
    await page.waitForFunction(() => document.documentElement.classList.contains("enhanced"));
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light", "Explicit light preference should persist across reload");
    await shots(page, "landing-light");
    await axe(page, "light landing");
    await page.locator(".settings summary").click();
    await page.locator("#theme-reset").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark", "#theme-reset must restore default dark");
    await page.locator(".settings summary").click();

    const smallTargets = await page.evaluate(() => {
      return [...document.querySelectorAll(".header a, .header summary, .hero-action a.button")]
        .filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
        })
        .map(el => el.textContent.trim() + ":" + Math.round(el.getBoundingClientRect().height));
    });
    assert.equal(smallTargets.length, 0, "touch target < 44px: " + smallTargets.join(","));

    // Landing Hero + Pills + Direct Full Story Link + HUD & Sticky Bar hidden check
    assert(await page.locator("#start-curated").isVisible(), "Primary start CTA #start-curated missing");
    assert(await page.locator("#read-full-story").isVisible(), "Direct full-story CTA #read-full-story missing");
    assert.equal(await page.locator("#top .hero-pills .badge").count(), 3);
    assert.equal(await page.locator("#journey-hud").isHidden(), true);
    assert.equal(await page.locator("#station-sticky-bar").isHidden(), true);
    await checkVisibleImgs(page, "landing hero");

    // Curated 7-Stage Mode launch & progression check (Honest 0% task bar on arrival!)
    await page.locator("#start-curated").click();
    await page.waitForFunction(() => !document.querySelector("#four").hidden);
    assert.equal(await page.locator("#journey-hud").isVisible(), true);
    assert.equal(await page.locator("#station-sticky-bar").isVisible(), true);
    assert((await page.locator("#hud-step-pill").textContent()).includes("精選 1／7 站"));
    assert.equal(await page.locator("#hud-track-fill").evaluate(el => el.style.width), "0%", "Task bar must start at 0% before completing any task");
    assert((await page.locator("#hud-clue-pill").textContent()).includes("實作 0 · 線索 0"));
    assert.equal(await page.locator("#hud-completion").textContent(),"練習 0／7");
    const practiceIds=await page.locator(".practice-brief").evaluateAll(els=>els.map(el=>el.dataset.practice).sort());
    assert.deepEqual(practiceIds,Array.from({length:22},(_,i)=>String(i+1).padStart(2,"0")),"one brief for every real station, including single-digit DOM IDs");

    await page.locator("[data-visitor='v1']").click();
    await page.locator("[data-vaction='believe']").click();
    assert.equal(await page.locator("#s01-result").getAttribute("data-tone"), "rethink");
    // Hover over pressed button -> background MUST stay high-contrast action token, never washed out!
    await page.locator("[data-vaction='believe']").hover();
    const pressedBg = await page.locator("[data-vaction='believe']").evaluate(el => getComputedStyle(el).backgroundColor);
    const surfaceBg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--surface").trim());
    assert(pressedBg !== "rgb(238, 233, 223)" && pressedBg !== surfaceBg, "Pressed button hover regressed to surface bg contrast bug: " + pressedBg);

    // Sticky bar must NOT occlude source link on narrow/compact viewports!
    for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 1280, height: 600 }]) {
      await page.setViewportSize(vp);
      const sourceOccluded = await page.evaluate(() => {
        const door = document.querySelector("#four .source-door a");
        const sticky = document.querySelector("#station-sticky-bar");
        if (!door || !sticky || sticky.hidden) return false;
        const stStyle = getComputedStyle(sticky);
        if (stStyle.position !== "fixed") return false;
        door.scrollIntoView({ block: "center" });
        const dr = door.getBoundingClientRect();
        const sr = sticky.getBoundingClientRect();
        return dr.bottom > sr.top;
      });
      assert.equal(sourceOccluded, false, `Sticky bottom bar occluded #four source link at ${vp.width}x${vp.height}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });

    // Advance via sticky bar to Curated 2/7 (#kalama) -> verify stale rethink tone cleared & #sticky-prev-btn works!
    await page.locator("#sticky-next-btn").click();
    await page.waitForFunction(() => !document.querySelector("#kalama").hidden);
    assert((await page.locator("#hud-step-pill").textContent()).includes("精選 2／7 站"));
    assert.equal(await page.locator("#kalama .result[data-tone='rethink']").count(), 0);
    await page.locator("#sticky-prev-btn").click();
    await page.waitForFunction(() => !document.querySelector("#four").hidden);
    await checkVisibleImgs(page, "curated s01");
    await page.goto(base);
    await page.waitForFunction(() => document.documentElement.classList.contains("enhanced"));
    await checkVisibleImgs(page, "menu act dioramas");

    // Menu -> S01 (switches cleanly back to free 22-station mode)
    await page.locator("#act-1 summary").click();
    await page.locator("#act-1 a[href='#four']").click();
    await page.waitForFunction(() => !document.querySelector("#four").hidden);
    assert.equal((await inspect(page, "station one", 56)).visible[0], "four");
    assert.equal(await page.locator("#journey-hud").isVisible(), true);
    assert.equal(await page.locator("#hud-step-pill").textContent(), "位置｜第 01／22 站");

    // S01 Canonical Terms + Multi-Stage State Gate + Evidence Drawer Enforcement (R8.1 P0 #2)
    await go(page, "four");
    await checkVisibleImgs(page, "S01 visitors");
    const tS01 = Date.now();
    await page.locator("[data-s01ctx='modern']").click();
    assert((await page.locator("#s01-scene-kind").textContent()).includes("現代虛構"));
    await page.locator("[data-s01ctx='canon']").click();
    assert((await page.locator("#s01-lbl-v2").textContent()).includes("僧團"));
    assert((await page.locator("#s01-lbl-v3").textContent()).includes("多位"));
    assert((await page.locator("#s01-lbl-v4").textContent()).includes("一位通達經律長老"));
    await page.locator("[data-visitor='v2']").click();
    await page.locator("[data-vaction='believe']").click();
    assert((await page.locator("#s01-result").textContent()).includes("暫時猜想"));
    assert.notEqual(await page.locator("#s01-chk-v2").textContent(), "已查 ✓", "Believe must NEVER mark visitor 已查 ✓");
    assert.equal(await page.locator("#s01-fig-v2").getAttribute("data-state"), "PROPOSED");
    assert((await page.locator("#hud-clue-pill").textContent()).includes("線索 0"), "S01 believe trap must not unlock clue");
    await page.locator("[data-vaction='reject']").click();
    assert.notEqual(await page.locator("#s01-chk-v2").textContent(), "已查 ✓", "Reject must NEVER mark visitor 已查 ✓");
    await page.locator("[data-vaction='check']").click();
    assert((await page.locator("#hud-clue-pill").textContent()).includes("線索 0"), "S01 check button alone must wait for drawers");
    // Unjudged labels must NOT leak verdict
    const caseATxt = await page.locator("[data-s01case='caseA']").textContent();
    assert(!caseATxt.includes("與經律相合") && !caseATxt.includes("結論"), "S01 case buttons must not leak verdict");
    await page.locator("[data-s01case='caseA']").click();
    await page.locator("[data-s01judge='align']").click();
    assert((await page.locator("#hud-clue-pill").textContent()).includes("線索 0"), "S01 must refuse completion before opening BOTH Sutta & Vinaya drawers");
    await page.locator("#s01-ev-sutta summary").click();
    await page.locator("#s01-ev-vinaya summary").click();
    await page.locator("[data-s01judge='align']").click();
    assert((await page.locator("#s01-case-sutta").textContent()).includes("SN 22.59"));
    assert.equal(await page.locator("#s01-chk-v2").textContent(), "已查 ✓", "Opening both drawers + judging must complete visitor");
    assert((await page.locator("#hud-clue-pill").textContent()).includes("線索 1"), "S01 completed verification unlocks s01-compare clue");
    // R8.2: previously completed visitor must not transfer drawers or judgment.
    await page.locator("[data-visitor='v3']").click();
    await page.locator("[data-vaction='check']").click();
    assert.notEqual(await page.locator("#s01-chk-v3").textContent(), "已查 ✓");
    assert.equal(await page.locator("#s01-ev-sutta").getAttribute("open"), null);
    await page.locator("[data-s01judge='align']").click();
    assert.notEqual(await page.locator("#s01-chk-v3").textContent(), "已查 ✓");
    await page.locator("[data-s01ctx='modern']").click();
    assert.notEqual(await page.locator("#s01-chk-v2").textContent(), "已查 ✓");
    await page.locator("[data-s01ctx='canon']").click();
    await page.locator("[data-visitor='v2']").click();
    assert.equal(await page.locator("#s01-chk-v2").textContent(), "已查 ✓");
    interactionLatencies.s01Ms = Date.now() - tS01;
    await shots(page, "visual-audit/s01-mobile-after");
    await page.locator("#s01-reset").click();
    assert((await page.locator("#s01-progress").textContent()).includes("0／4"));
    assert.equal(await page.locator("#s01-chk-v2").textContent(), "未談");
    await shots(page, "s01-dark");
    await axe(page, "dark s01");

    // S02 Drum workshop (+ #unpatch undo check)
    const hasClue = async id => page.evaluate(k => JSON.parse(localStorage.getItem("dhamma-history-stats") || "{}").clues?.includes(k) || false, id);
    // Old drum and mirror shortcuts are separately invalidated by rules v16 and v17.
    for (const legacyVersion of [2,15,16,17]) {
      const legacyCtx = await browser.newContext({viewport:{width:390,height:844},locale:"zh-TW"});
      try {
        const legacyPage = await legacyCtx.newPage();
        await legacyPage.addInitScript(version => {
          localStorage.setItem("dhamma-history-stats",JSON.stringify({
            ruleVersion:version,visited:["02","04","05"],completed:["02","04","05"],
            clues:["s02-drum","s04-pin","s05-mirror"],text:["s02"],check:["s04","s05"]
          }));
        },legacyVersion);
        await legacyPage.goto(base+"#drum");
        await legacyPage.waitForFunction(()=>document.documentElement.classList.contains("enhanced") && !!document.querySelector('[data-practice="02"]'));
        assert.equal(await legacyPage.locator('[data-practice="02"]').getAttribute("data-completed"),String(legacyVersion>=16),"v16 drum completion must survive S05 migration");
        assert.equal(await legacyPage.locator('[data-practice="04"]').getAttribute("data-completed"),String(legacyVersion>=7),"other valid completion must survive");
        assert.equal(await legacyPage.locator('[data-practice="05"]').getAttribute("data-completed"),String(legacyVersion>=17),"old S05 shortcut must not count; v17 must survive");
      } finally { await legacyCtx.close(); }
    }
    await go(page, "drum");
    await checkVisibleImgs(page, "S02 workshop");
    assert.equal(await hasClue("s02-drum"),false);
    assert.equal(await page.locator("#s02-repair").isVisible(),false);
    assert(await page.locator("#s02-compare").isDisabled());
    for (let i = 0; i < 5; i++) await page.locator("#patch").click();
    assert.equal(await page.locator(".drum-patch.visible").count(), 5);
    assert(await page.locator("#patch").isDisabled());
    await page.locator("#unpatch").click();
    assert.equal(await page.locator(".drum-patch.visible").count(), 4);
    assert.equal(await page.locator("#patch").isDisabled(), false);
    await page.locator("#mode-han").click();
    await page.locator("#patch").click();
    assert.equal(await page.locator("#leather").getAttribute("opacity"), "1");
    assert(await page.locator("#s02-compare").isDisabled());
    await page.locator("#patch").click();
    assert.equal(await page.locator("#s02-compare").isDisabled(),false);
    await page.locator("#s02-compare").click();
    assert((await page.locator("#s02-compare-note").textContent()).includes("不能把它們拼成一段原文"));
    assert.equal(await hasClue("s02-drum"),false,"comparison alone must not award S02");
    assert.equal(await page.locator("#s02-repair").isVisible(),true);
    assert(await page.locator("#s02-repair-submit").isDisabled(),"empty exhibit repair cannot submit");
    await page.locator("#s02-repair-0").selectOption("han");
    assert(await page.locator("#s02-repair-submit").isDisabled(),"partial repair cannot submit");
    await page.locator("#s02-repair-1").selectOption("pali");
    await page.locator("#s02-repair-2").selectOption("rate");
    await page.locator("#s02-repair-submit").click();
    assert((await page.locator("#s02-repair-feedback").textContent()).includes("0／3"));
    assert.equal(await hasClue("s02-drum"),false,"wrong attribution and historical inference must not complete S02");
    await page.locator("#unpatch").click();
    assert.equal(await page.locator("#s02-repair").isVisible(),false,"changed drum must invalidate the previous comparison");
    await page.locator("#patch").click();
    await page.locator("#s02-compare").click();
    assert.equal(await page.locator("#s02-repair-0").inputValue(),"","comparison must not reuse prior answers");
    await page.locator("#s02-repair-0").selectOption("pali");
    await page.locator("#s02-repair-1").selectOption("han");
    await page.locator("#s02-repair-2").selectOption("all");
    await page.locator("#s02-repair-submit").click();
    assert((await page.locator("#s02-repair-feedback").textContent()).includes("2／3"));
    assert.equal(await hasClue("s02-drum"),false,"correct attribution does not excuse overclaim");
    await page.locator("#s02-repair-2").selectOption("bounded");
    await page.locator("#s02-repair-submit").click();
    assert((await page.locator("#s02-repair-feedback").textContent()).includes("3／3"));
    assert.equal(await hasClue("s02-drum"),true);
    assert.equal(await page.locator('[data-practice="02"]').getAttribute("data-completed"),"true");
    await shots(page, "s02-dark");
    await page.locator("#reset-drum").click();
    assert.equal(await page.locator("#leather").getAttribute("opacity"), "0");
    assert.equal(await page.locator("#s02-repair").isVisible(),false);
    assert(await page.locator("#s02-compare").isDisabled());

    // S03 Teacher diary (+ hearsay box + optional <details> quiz)
    await go(page, "teacher");
    await page.locator("[data-tstage='famous']").click();
    assert((await page.locator("#s03-time-badge").textContent()).includes("第二頁"));
    assert((await page.locator("#s03-hearsay-log").textContent()).includes("名氣傳聞"));
    await page.locator("[data-tjudge='mind']").click();
    assert((await page.locator("#s03-judge-result").textContent()).includes("超過我們能看得到的範圍"));
    await page.locator("[data-tstage='critic']").click();
    await page.locator("[data-tjudge='observe']").click();
    assert((await page.locator("#s03-judge-result").textContent()).includes("言行"));
    assert((await page.locator("#teacher .story-narrative").textContent()).includes("MN 47"));
    assert(await page.locator("#s03-diary-review").isDisabled());
    for (const [k,order] of Object.entries({early:["visible","hearsay","mind"],famous:["hearsay","mind","visible"],critic:["mind","visible","hearsay"]})) {
      await page.locator("[data-tstage='"+k+"']").click();
      if(k==="early"){
        for(const c of await page.locator("[data-s03-sort]").all())await c.selectOption("visible");
        await page.locator("#s03-diary-save").click();
        assert((await page.locator("#s03-diary-status").textContent()).includes("尚未分對"));
        assert(await page.locator("#s03-diary-review").isDisabled());
      }
      for(const [i,kind] of order.entries())await page.locator("[data-s03-sort='"+i+"']").selectOption(kind);
      await page.locator("#s03-diary-save").click();
    }
    await page.locator("#s03-diary-review").click();
    assert.equal(await hasClue("s03-observe"),false,"review alone is not completed reasoning");
    await page.locator("[data-s03-followup='certify']").click();
    assert.equal(await hasClue("s03-observe"),false);
    await page.locator("[data-s03-followup='bounded']").click();
    assert.equal(await hasClue("s03-observe"),true);
    assert((await page.locator("#s03-diary-status").textContent()).includes("已比對三期"));
    await shots(page, "s03-dark");
    await page.locator("#s03-reset").click();

    // S04 Kalama Town Rumor Detective (Game A) + Four Hypothetical Worlds (Game B)
    await go(page, "kalama");
    await checkVisibleImgs(page, "S04 town square");
    await page.locator("[data-kalama-npc='n8']").click();
    assert((await page.locator("#s04-speaker-tag").textContent()).includes("挑水大姊"));
    await page.locator("#s04-flip-clue").click();
    assert((await page.locator("#s04-clue-out").textContent()).includes("胃口一樣"));
    await page.locator("#s04-pin-hold").click();
    assert((await page.locator("#s04-saved-badge").textContent()).includes("1／10"));
    assert(await page.locator("#s04-board-compare").isDisabled());
    await page.locator("#s04-weigh-harm").click();
    await page.locator("[data-s04-decision='rush']").click();
    assert((await page.locator("#s04-decision-result").textContent()).includes("排斥"));
    await page.locator("[data-s04-decision='verify']").click();
    await page.locator("[data-kalama-npc='n7']").click();
    assert((await page.locator("#s04-decision-progress").textContent()).includes("0／2"));
    await page.locator("#s04-flip-clue").click();
    await page.locator("#s04-weigh-harm").click();
    await page.locator("#s04-pin-hold").click();
    assert(await page.locator("#s04-board-compare").isDisabled(),"cannot complete with no consequence paths for second villager");
    await page.locator("[data-s04-decision='rush']").click();
    await page.locator("[data-s04-decision='verify']").click();
    await page.locator("#s04-board-compare").click();
    assert((await page.locator("#s04-board-status").textContent()).includes("比較完成"));
    await page.locator("[data-kalama-npc='n8']").click();
    await page.locator("#s04-next-npc").click();
    assert((await page.locator("#s04-speaker-tag").textContent()).includes("9."));
    await page.locator("[data-assasa='a4']").click();
    assert((await page.locator("#s04-world-badge").textContent()).includes("假設世界 4／4"));
    assert((await page.locator("#s04-assasa-out").textContent()).includes("世界 4"));
    await shots(page, "s04-dark");
    await shots(page, "visual-audit/s04-mobile-after");
    await axe(page, "dark s04");

    // S05 Rahula (Three Full Scenes: Basin + Normal Asian Elephant + Mirror Stories + Redo)
    await go(page, "rahula");
    await checkVisibleImgs(page, "S05 rahula scenes");
    const thirdRahula = page.locator("#s05-vinaya-witness");
    await thirdRahula.locator(":scope > summary").click();
    assert((await thirdRahula.textContent()).includes("傾側、覆地"));
    await thirdRahula.locator("#s05-vinaya-question > summary").click();
    assert(await thirdRahula.getByText("此是緣起，尚未制戒。", {exact:false}).first().isVisible());
    assert.equal(await thirdRahula.locator('a[href="./history-research.html#e08b"]').count(),1);
    assert.equal(await hasClue("s05-mirror"),false,"source exploration alone must not award S05");
    await thirdRahula.locator("#s05-witness-start").click();
    const witnessBench=thirdRahula.locator("#s05-witness-repair");
    assert(await witnessBench.isVisible());
    assert(await witnessBench.locator("#s05-witness-repair-submit").isDisabled());
    for(const [i,answer] of ["same","already","identical"].entries()){
      await witnessBench.locator("#s05-witness-repair-"+i).selectOption(answer);
      if(i<2)assert(await witnessBench.locator("#s05-witness-repair-submit").isDisabled());
    }
    await witnessBench.locator("#s05-witness-repair-submit").click();
    assert((await witnessBench.locator("#s05-witness-repair-feedback").textContent()).includes("0／3"));
    assert.equal(await hasClue("s05-mirror"),false,"third-witness wrong answers must not award S05");
    for(const [i,answer] of ["variant","separate","bounded"].entries())await witnessBench.locator("#s05-witness-repair-"+i).selectOption(answer);
    await witnessBench.locator("#s05-witness-repair-submit").click();
    assert((await witnessBench.locator("#s05-witness-repair-feedback").textContent()).includes("3／3"));
    assert.equal(await hasClue("s05-mirror"),false,"independent witness exercise must not award S05");
    await thirdRahula.locator("#s05-witness-start").click();
    assert(await witnessBench.locator("#s05-witness-repair-submit").isDisabled());
    assert.equal(await witnessBench.locator("#s05-witness-repair-feedback").textContent(),"");
    for(let i=0;i<3;i++)assert.equal(await witnessBench.locator("#s05-witness-repair-"+i).inputValue(),"");

    await thirdRahula.locator(":scope > summary").click();
    assert.equal(await page.locator("[data-basin='little']").textContent(), "1. 倒掉一些水");
    assert.equal(await page.locator("[data-basin='empty']").textContent(), "2. 把水全部倒光");
    assert.equal(await page.locator("[data-basin='flipped']").textContent(), "3. 把盆子倒過來");
    assert.equal(await page.locator("[data-basin='upright']").textContent(), "4. 把盆子翻回來");
    await page.locator("[data-basin='flipped']").click();
    assert.equal(await page.locator("#basin-bowl").getAttribute("transform"), "rotate(180 150 108)");
    assert.equal(await page.locator("#basin-puddle").getAttribute("opacity"), "0.9");
    assert.equal(await page.locator("#basin-svg-label").textContent(), "盆口朝下蓋在石地上");
    await page.locator("[data-elstep='protect']").click();
    assert((await page.locator("#s05-el-badge").textContent()).includes("捲進象牙後面"));
    await page.locator("[data-mirror='after']").click();
    assert((await page.locator("#s05-mirror-tag").textContent()).includes("右邊畫面"));
    assert.equal(await page.locator("#s05-mz-after.is-focus").count(), 1);
    await page.locator("#s05-mirror-redo").click();
    assert.equal(await page.locator("#s05-mz-before.is-focus").count(), 1);
    assert.equal(await hasClue("s05-mirror"),false);
    assert.equal(await page.locator("#s05-source-repair").isVisible(),false);
    await page.locator("#s05-story-send").click();
    await page.locator("#s05-story-stop").click();
    await page.locator("#s05-story-apologize").click();
    assert((await page.locator("#s05-story-status").textContent()).includes("另一條路"));
    await page.locator("#s05-story-rewind").click();
    await page.locator("#s05-story-hold").click();
    assert((await page.locator("#s05-story-status").textContent()).includes("兩條路都已經歷"));
    assert.equal(await hasClue("s05-mirror"),false,"two simulated paths alone must not award S05");
    assert(await page.locator("#s05-source-repair").isVisible());
    assert(await page.locator("#s05-source-repair-submit").isDisabled());
    await page.locator("#s05-source-repair-0").selectOption("finish");
    assert(await page.locator("#s05-source-repair-submit").isDisabled(),"partial choices must not submit");
    await page.locator("#s05-source-repair-1").selectOption("erase");
    await page.locator("#s05-source-repair-2").selectOption("same");
    await page.locator("#s05-source-repair-3").selectOption("guarantee");
    await page.locator("#s05-source-repair-submit").click();
    assert((await page.locator("#s05-source-repair-feedback").textContent()).includes("0／4"));
    assert.equal(await hasClue("s05-mirror"),false,"wrong source interpretations cannot award S05");
    await page.locator("#s05-story-rewind").click();
    assert.equal(await page.locator("#s05-source-repair").isVisible(),false,"rewind clears the active source repair");
    await page.locator("#s05-story-hold").click();
    assert(await page.locator("#s05-source-repair-submit").isDisabled(),"rewind must not reuse answers");
    for(const [i,answer] of ["stop","disclose","mind","cultivate"].entries())await page.locator("#s05-source-repair-"+i).selectOption(answer);
    await page.locator("#s05-source-repair-submit").click();
    assert((await page.locator("#s05-source-repair-feedback").textContent()).includes("4／4"));
    assert.equal(await hasClue("s05-mirror"),true);
    await shots(page, "s05-dark");
    await shots(page, "visual-audit/s05-mobile-after");
    await axe(page, "dark s05");

    // S06 Direction Two Paths + Live Backpack Meter
    await go(page, "direction");
    await checkVisibleImgs(page, "S06 two paths");
    await page.locator("[data-dir='d_counter']").click();
    assert((await page.locator("#s06-dir-out").textContent()).includes("公元前"));
    assert((await page.locator("#s06-path-badge").textContent()).includes("陷阱"));
    assert((await page.locator("#s06-heavy-txt").textContent()).includes("關鍵警示"));
    await page.locator("#s06-trail-add").click();
    assert(await page.locator("#s06-trail-compare").isDisabled());
    await page.locator("[data-dir='d1']").click();
    await page.locator("#s06-trail-add").click();
    await page.locator("#s06-trail-compare").click();
    assert((await page.locator("#s06-trail-status").textContent()).includes("經典年代須用文獻"));
    assert.equal(await page.locator("[data-s06-direction]").count(),15);
    assert.equal(await hasClue("s06-dir"),false,"boundary comparison alone cannot complete");
    await page.locator("#s06-workshop-case").selectOption("eight-0");
    await page.locator("[data-s06-action='rush']").click();
    await page.locator("[data-s06-action='reflect']").click();
    assert(await page.locator("#s06-workshop-check").isDisabled(),"both textual groups required");
    await page.locator("#s06-workshop-case").selectOption("seven-0");
    assert((await page.locator("#s06-workshop-source").textContent()).includes("ekantanibbidāya"));
    assert((await page.locator("#s06-workshop-progress").textContent()).includes("本情境 0／2"));
    await page.locator("[data-s06-action='rush']").click();
    assert(await page.locator("#s06-workshop-check").isDisabled());
    await page.locator("[data-s06-action='reflect']").click();
    await page.locator("#s06-workshop-check").click();
    assert.equal(await hasClue("s06-dir"),true);
    assert((await page.locator("#s06-workshop-result").textContent()).includes("不能由生活模擬推論經書年代"));
    await shots(page, "s06-dark");

    // S07 Truth 3-Drawer Progress Game (+ live movable lists & #s07-sim-evidence)
    await go(page, "truth");
    await page.locator("[data-epitem='t3']").click();
    await page.locator("[data-epcat='unknown']").click();
    assert((await page.locator("#s07-result").textContent()).includes("✓ 放得很對"));
    assert((await page.locator("#s07-sorted-count").textContent()).includes("1／4"));
    assert((await page.locator("#s07-list-unknown").textContent()).includes("卡片 3"));
    await page.locator("[data-epitem='t4']").click();
    await page.locator("#s07-dr-belief").click();
    assert((await page.locator("#s07-list-belief").textContent()).includes("卡片 4"));
    await page.locator("#s07-sim-evidence").click();
    assert((await page.locator("#s07-list-belief").textContent()).includes("卡片 4"), "new evidence must not auto-answer");
    assert(!(await page.locator("#s07-list-supported").textContent()).includes("卡片 4"));
    await page.locator("#s07-dr-supported").focus();
    await page.keyboard.press("Enter");
    assert((await page.locator("#s07-list-supported").textContent()).includes("卡片 4"));
    assert.equal(await page.locator('[data-practice="07"]').getAttribute("data-completed"),"false","partial cards are not a completed exercise");
    await page.locator("[data-epitem='t1']").click();
    await page.locator("[data-epcat='belief']").click();
    await page.locator("[data-epitem='t2']").click();
    await page.locator("[data-epcat='supported']").click();
    assert.equal(await page.locator('[data-practice="07"]').getAttribute("data-completed"),"true");
    await shots(page, "visual-audit/s07-move");
    await page.locator("#s07-reset").click();

    // S08 Evidence Magnifier (Zero image overlay on load + optional #viewer-toggle-overlay + zoom)
    await go(page, "evidence");
    assert.equal(await page.locator("#viewer-stage .artifact-overlay").count(), 0, "S08 image stage must have no permanent text overlay");
    assert.equal(await page.locator("#viewer-trace-layer").isHidden(), true, "S08 trace overlay must start hidden");
    let totalS08DecodeMs = 0;
    for (const [artKey, expectedFrag] of [
      ["lumbini", "釋迦牟尼"],
      ["bhabra", "羅睺羅"],
      ["nigali", "拘那含"],
      ["sarnath", "分裂"],
      ["gandhara", "大英圖書館"]
    ]) {
      const tUi = Date.now();
      await page.locator(`[data-artifact='${artKey}']`).click();
      const fullCap = (await page.locator("#viewer-obs").textContent())
        + " " + (await page.locator("#viewer-spot-title").textContent())
        + " " + (await page.locator("#viewer-spot-plain").textContent())
        + " " + (await page.locator("#viewer-limit").textContent())
        + " " + (await page.locator("#viewer-obj-date").textContent());
      assert(fullCap.includes(expectedFrag), `S08 ${artKey} caption missing '${expectedFrag}'`);
      if (artKey === "gandhara") interactionLatencies.s08UiSwitchMs = Date.now() - tUi;
      const tDec = Date.now();
      await checkVisibleImgs(page, `S08 ${artKey}`);
      totalS08DecodeMs += Date.now() - tDec;
    }
    interactionLatencies.s08ImgDecodeMs = totalS08DecodeMs;
    await page.locator("[data-artifact='lumbini']").click();
    await page.locator("[data-spot='line2_budha']").click();
    assert((await page.locator("#viewer-spot-translit").textContent()).includes("hida budhe"));
    await page.locator("#viewer-toggle-overlay").click();
    assert.equal(await page.locator("#viewer-trace-layer").isHidden(), false);
    await page.locator("#viewer-toggle-overlay").click();
    assert.equal(await page.locator("#viewer-trace-layer").isHidden(), true);
    await page.locator("#viewer-fullview").click();
    assert((await page.locator("#viewer-zoom-status").textContent()).includes("100%"));
    await page.locator("[data-artifact='bhabra']").click();
    await page.locator("#viewer-zoom-in").click();
    assert((await page.locator("#viewer-zoom-status").textContent()).includes("140%"));
    await shots(page, "visual-audit/s08-mobile-after");
    await page.locator("#viewer-fullview").click();
    await page.locator("#s08-snapshot-a").click();
    assert((await page.locator("#s08-snapshot-slot-a").textContent()).includes("1925"));
    assert((await page.locator("#s08-snapshot-slot-a").textContent()).includes("前 3 世紀"));
    assert(await page.locator("#s08-snapshot-compare").isDisabled());
    await page.locator("#s08-snapshot-b").click();
    assert(await page.locator("#s08-snapshot-compare").isDisabled(), "identical artifact is not a comparison");
    await page.locator("[data-artifact='lumbini']").click();
    await page.locator("#s08-snapshot-b").click();
    assert((await page.locator("#s08-snapshot-slot-b").textContent()).includes("1896"));
    assert.equal(await page.locator("#s08-snapshot-slot-b a").getAttribute("href"),"https://commons.wikimedia.org/wiki/File:Rummindei_Ashoka_inscription.jpg");
    await page.locator("#s08-snapshot-compare").click();
    assert((await page.locator("#s08-snapshot-status").textContent()).includes("不代表所有後世故事"));
    assert.equal(await page.locator('[data-practice="08"]').getAttribute("data-completed"),"false","snapshot alone must not complete");
    await page.locator("#s08-pair-0").selectOption("bounded");
    await page.locator("#s08-pair-1").selectOption("over");
    await page.locator("#s08-finish").click();
    assert.equal(await page.locator('[data-practice="08"]').getAttribute("data-completed"),"false","overclaimed display cannot complete");
    // The readable source table is also the interactive source of truth.
    assert.equal(await page.locator("#s08-title-source-table tbody tr").count(),7);
    await page.locator("#s08-title-case").selectOption("1");
    assert((await page.locator("#s08-title-evidence").textContent()).includes("十種聖者住處"));
    assert.deepEqual(await page.locator("#s08-title-links a").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an4.28","https://suttacentral.net/an10.19","https://suttacentral.net/dn33"]);
    await page.locator("#s08-title-case").selectOption("2");
    assert.deepEqual(await page.locator("#s08-title-links a").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an5.77","https://suttacentral.net/an5.78","https://suttacentral.net/an5.79","https://suttacentral.net/an5.80"]);
    await page.locator("#s08-title-verdict").selectOption("exact");
    await page.locator("#s08-title-check").click();
    assert((await page.locator("#s08-title-progress").textContent()).includes("0／7"),"exact claim must not earn title credit");
    await page.locator("#s08-title-case").selectOption("0");
    await page.locator("#s08-title-verdict").selectOption("disputed");
    await page.locator("#s08-title-check").click();
    await page.locator("#s08-title-case").selectOption("6");
    await page.locator("#s08-title-verdict").selectOption("candidate");
    await page.locator("#s08-title-check").click();
    await page.locator("#s08-pair-0").selectOption("bounded");
    await page.locator("#s08-pair-1").selectOption("bounded");
    await page.locator("#s08-finish").click();
    assert.equal(await page.locator('[data-practice="08"]').getAttribute("data-completed"),"true");
    await page.locator("#s08-snapshot-swap").click();
    assert(await page.locator("#s08-judgments").isHidden(),"new comparison invalidates previous pair");
    await shots(page, "s08-dark");

    // S09 Transmission Step-by-Step Relay (+ #s09-prev-person & #s09-diff-view & Chorus nuance)
    await go(page, "transmission");
    await checkVisibleImgs(page, "S09 banyan circle");
    await page.locator("[data-txmode='whisper']").click();
    await page.locator("#s09-next-person").click();
    await page.locator("#s09-next-person").click();
    assert((await page.locator("#s09-mode-pill").textContent()).includes("第 3／5 人"));
    assert((await page.locator("#s09-heard-sentence").innerHTML()).includes("diff-del"));
    assert((await page.locator("#s09-diff-view").textContent()).includes("起點原句對照"));
    await page.locator("#s09-prev-person").click();
    assert((await page.locator("#s09-mode-pill").textContent()).includes("第 2／5 人"));
    await page.locator("[data-txmode='chorus']").click();
    for (let k = 0; k < 4; k++) await page.locator("#s09-next-person").click();
    assert((await page.locator("#s09-heard-sentence").textContent()).includes("先想想，這件事會不會傷害別人。"));
    assert((await page.locator("#s09-step-note").textContent()).includes("Allon 2022"));
    await page.locator("#s09-compare-btn").click();
    assert(!(await page.locator("#s09-compare-box").isHidden()));
    assert.equal(await hasClue("s09-relay"), false, "S09 must not award after one full mode and partial other");
    assert(await page.locator("#s09-desk").isHidden(), "S09 desk must remain unavailable for partial evidence");
    await page.locator("[data-txmode='whisper']").click();
    for (let k = 0; k < 4; k++) await page.locator("#s09-next-person").click();
    await page.locator("#s09-compare-btn").click();
    await page.locator("#s09-compare-btn").click();
    assert(!(await page.locator("#s09-desk").isHidden()));
    assert.equal(await hasClue("s09-relay"), false, "S09 comparison alone must not award");
    await page.locator("[data-s09-fragment='permission']").click();
    assert((await page.locator("#s09-assembled").textContent()).includes("只要自己喜歡就可以傷害別人"));
    await page.locator("[data-s09-archive='separate']").click();
    await page.locator("#s09-submit").click();
    assert.equal(await hasClue("s09-relay"), false, "S09 invalid restoration must not award");
    await page.locator("[data-s09-fragment='reflection']").click();
    await page.locator("[data-s09-archive='overwrite']").click();
    await page.locator("#s09-submit").click();
    assert.equal(await hasClue("s09-relay"), false, "S09 overwritten evidence must not award");
    await page.locator("[data-s09-archive='separate']").click();
    assert((await page.locator("#s09-archive-out").textContent()).includes("甲本：先想想，這件事會不會傷害別人。｜乙本：先想想，這件事會不會故意傷害別人。"));
    await page.locator("#s09-submit").click();
    assert.equal(await hasClue("s09-relay"), true, "S09 restoration and separate preservation award clue");
    await shots(page, "s09-dark");
    await shots(page, "visual-audit/s09-mobile-after");
    await page.locator("#s09-reset").click();
    assert((await page.locator("#s09-mode-pill").textContent()).includes("第 1／5 人"));

    // S10 Event-Driven Natural Earth Map + Multi-Viewport Readability & Inside-Viewport Zoom Audit (R8.1 P0 #3)
    await go(page, "history");
    const nePathLen = await page.locator("#s10-atlas-svg .atlas-land").getAttribute("d");
    assert(nePathLen && nePathLen.length > 1000, "S10 missing Natural Earth coastline path");
    for (const mw of [320, 360, 390, 430, 768, 1440]) {
      await page.setViewportSize({ width: mw, height: 844 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const m = await page.evaluate((vw) => {
        const readout = document.getElementById("s10-active-readout");
        const htmlReadoutFontPx = readout ? parseFloat(getComputedStyle(readout).fontSize) : 0;
        const visHeights = [...document.querySelectorAll("#s10-atlas-svg .map-label")]
          .filter(el => { const st = getComputedStyle(el); return st.display !== "none" && st.visibility !== "hidden" && el.getBoundingClientRect().height > 0; })
          .map(el => { const m = el.getScreenCTM(); return m ? parseFloat(getComputedStyle(el).fontSize) * Math.hypot(m.c,m.d) : 0; });
        const renderedSvgLabelPx = visHeights.length ? Math.min(...visHeights) : 99;
        const land = getComputedStyle(document.querySelector("#s10-atlas-svg .atlas-land")).fill;
        const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
        return { vw, htmlReadoutFontPx, renderedSvgLabelPx, visibleClutterLabelsOnNarrow: visHeights.length, land, overflow };
      }, mw);
      assert(m.land !== "rgb(232, 236, 232)", `S10 dark-mode land fill leaked light color at ${mw}px`);
      assert.equal(m.overflow, false, `S10 horizontal overflow at ${mw}px`);
      assertMapReadableMetric(m);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    // Verify 2x inside-viewport zoom + pan reset works with zero page overflow
    await page.locator('[data-mapzoom="s10:2"]').click();
    const vb2x = await page.locator("#s10-atlas-svg").getAttribute("viewBox");
    assert(Number(vb2x.split(/\s+/)[2]) <= 405, `S10 2x zoom did not narrow viewBox: ${vb2x}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, "S10 2x zoom overflowed horizontally");
    await page.locator('[data-mappan-reset="s10"]').click();
    assert.equal(await page.locator("#s10-atlas-svg").getAttribute("viewBox"), "0 0 800 500");

    await page.locator("[data-era='2']").click();
    assert((await page.locator("#s10-time").textContent()).includes("前 268–232"));
    assert.equal(await page.locator("#s10-dynamic-routes path").count(), 0, "Ashoka era chronicles must not draw an independently unverified mission route");
    await page.locator("#s10-slider").fill("6");
    await page.locator("#s10-slider").dispatchEvent("input");
    assert.equal(await page.locator("#s10-dynamic-routes path").count(), 0, "Nanjing arrival records do not establish a maritime route");
    assert((await page.locator("#s10-info").textContent()).includes("432／434"));
    await page.locator("#s10-slider").fill("9");
    await page.locator("#s10-slider").dispatchEvent("input");
    assert.equal(await page.locator("#s10-dynamic-routes path").count(), 0, "Era 9 Japan vs SE Asia must not have fake connecting line");
    await page.locator("#s10-slider").fill("10");
    await page.locator("#s10-slider").dispatchEvent("input");
    assert.equal(await page.locator("#s10-dynamic-routes path").count(), 1, "Era 10 1753 Ayutthaya->Sri Lanka must display maritime arc");
    await page.locator("[data-era='11']").click();
    assert.equal(await page.locator("#s10-map-dot").getAttribute("cx"), "259.3", "Era 11 Bhutan must map to real Bhutan coords");
    await page.locator("#pin-bhutan").click();
    assert((await page.locator("#s10-pin-body").textContent()).includes("265"));
    await page.locator(".map-place-chip[data-pin='nanjing']").click();
    const nanjingPin = await page.locator("#s10-pin-body").textContent();
    assert(["429／433","432年","434年","抵達與重受"].every(s=>nanjingPin.includes(s)), "S10 Nanjing pin must distinguish the three accounts");
    assert.equal(await page.locator("#s10-pin-link").getAttribute("href"), "./history-research.html#c20-002");
    await page.locator("#s10-autoplay").click();
    await go(page, "four");
    await go(page, "history");
    assert.equal(await page.locator("#s10-autoplay").getAttribute("aria-pressed"), "false", "Leaving #history must stop autoplay");
    await page.locator("[data-era='0']").click();
    await page.locator("#s10-snapshot-a").click();
    const pinnedEra = await page.locator("#s10-snapshot-slot-a").textContent();
    await page.locator("#s10-slider").fill("10");
    await page.locator("#s10-slider").dispatchEvent("input");
    assert.equal(await page.locator("#s10-snapshot-slot-a").textContent(), pinnedEra, "moving timeline must not mutate snapshot");
    await page.locator("#s10-snapshot-b").click();
    await page.locator("#s10-snapshot-compare").click();
    assert((await page.locator("#s10-snapshot-status").textContent()).includes("年代先後不等於"));
    assert.equal(await hasClue("s10-compare"), false, "S10 mere snapshot comparison must not award completion");
    await page.locator("#s10-case-source").selectOption("council");
    await page.locator("#s10-case-route").selectOption("draw");
    await page.locator("#s10-case-submit").click();
    assert.equal(await hasClue("s10-compare"), false, "S10 unsupported source and route must not complete");
    await page.locator("#s10-case-source").selectOption("edict");
    await page.locator("#s10-case-route").selectOption("separate");
    await page.locator("#s10-case-submit").click();
    assert.equal(await hasClue("s10-compare"), true, "S10 bounded exhibit repair must complete");
    await page.locator("#s10-snapshot-swap").click();
    assert.equal(await page.locator("#s10-snapshot-slot-b").textContent(), pinnedEra.replace(/^A｜/,"B｜"));
    await shots(page, "s10-dark");
    await shots(page, "visual-audit/s10-mobile-after");
    await axe(page, "dark s10");

    // S11 Interlocking Jigsaw & Parallel Variant Preservation
    await go(page, "branches");
    await page.locator("#vinaya-quorum-comparison > summary").click();
    for(const id of ["quorum-five-check","quorum-number-check"]) {
      const d=page.locator("#"+id);await d.locator("summary").click();
      assert(await d.locator("p").isVisible(),"quorum explanation readable");
      await d.locator("summary").click();
      assert(!(await d.locator("p").isVisible()),"quorum explanation reversible");
    }
    await page.locator("#vinaya-quorum-comparison > summary").click();
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional source reading cannot confer station completion");
    await page.locator("#vinaya-institutions > summary").click();
    for (const id of ["vinaya-check-purpose","vinaya-check-story","vinaya-check-money"]) {
      const details = page.locator("#"+id);
      assert.equal(await details.getAttribute("open"),null,"answer must initially be closed");
      await details.locator("summary").click();
      assert.notEqual(await details.getAttribute("open"),null,"source answer must be independently revealable");
      assert(await details.locator("p").isVisible(),"revealed source explanation must be readable");
      await details.locator("summary").click();
      assert.equal(await details.getAttribute("open"),null,"answer must be reversible");
      assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional reading must not award completion");
    }
    await page.locator("#vinaya-institutions > summary").click();
    await page.locator("#s11-money-start").click();
    assert(await page.locator("#s11-money-repair").isVisible(),"money repair visible");
    assert(await page.locator("#s11-money-repair-submit").isDisabled(),"empty choices cannot complete");
    await page.locator("#s11-money-repair-0").selectOption("all");
    await page.locator("#s11-money-repair-1").selectOption("graded");
    await page.locator("#s11-money-repair-2").selectOption("fund");
    await page.locator("#s11-money-repair-submit").click();
    assert((await page.locator("#s11-money-repair-feedback").textContent()).includes("2／3"),"overgeneralized money rule must fail");
    await page.locator("#s11-money-repair-0").selectOption("collective");
    await page.locator("#s11-money-repair-submit").click();
    assert((await page.locator("#s11-money-repair-feedback").textContent()).includes("3／3"),"bounded source-based repair succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional money repair cannot award main clue");
    await page.locator("#s11-money-reset").click();
    assert(!(await page.locator("#s11-money-repair").isVisible()),"money reset hides repair");
    await page.locator("#s11-money-start").click();
    assert(await page.locator("#s11-money-repair-submit").isDisabled(),"reset does not inherit choices");
    await page.locator("#s11-money-reset").click();
    await page.locator("#s11-sima-start").click();
    assert(await page.locator("#s11-sima-repair").isVisible(),"sima exercise visible");
    assert(await page.locator("#s11-sima-repair-submit").isDisabled(),"empty sima choices cannot complete");
    const simaText=await page.locator("#s11-sima-repair").textContent();
    assert(simaText.includes("方一拘盧舍")&&simaText.includes("河中有洲五處"),"fourth case compares the two directly checked source rows");
    for(const [i,k] of ["ignore","resolve","different","full"].entries())await page.locator("#s11-sima-repair-"+i).selectOption(k);
    await page.locator("#s11-sima-repair-submit").click();
    assert((await page.locator("#s11-sima-repair-feedback").textContent()).includes("2／4"),"unsafe cross-river and conflation of distinct boundary rules rejected");
    await page.locator("#s11-sima-repair-0").selectOption("bridge");
    await page.locator("#s11-sima-repair-3").selectOption("bounded");
    await page.locator("#s11-sima-repair-submit").click();
    assert((await page.locator("#s11-sima-repair-feedback").textContent()).includes("4／4"),"bounded sima exercise succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional sima exercise cannot confer main completion");
    await page.locator("#s11-sima-reset").click();
    assert(await page.locator("#s11-sima-repair").isHidden(),"sima exercise reversible");
    await page.locator("#s11-sima-start").click();
    assert(await page.locator("#s11-sima-repair-submit").isDisabled(),"sima reset cannot inherit answers");
    await page.locator("#s11-sima-reset").click();
    await page.locator("#s11-nuns-start").click();
    assert(await page.locator("#s11-nuns-repair").isVisible(),"nuns exercise visible");
    assert(await page.locator("#s11-nuns-repair-submit").isDisabled(),"empty nuns choices cannot complete");
    const nunsText=await page.locator("#s11-nuns-repair").textContent();
    assert(nunsText.includes("初一人")&&nunsText.includes("五百釋女")&&nunsText.includes("十比丘、十二比丘尼"),"actual rendered distinct materials appear");
    for(const [i,k] of ["same","variants","procedure","skip"].entries())await page.locator("#s11-nuns-repair-"+i).selectOption(k);
    await page.locator("#s11-nuns-repair-submit").click();
    assert((await page.locator("#s11-nuns-repair-feedback").textContent()).includes("2／4"),"conflated founding and unrestricted exception rejected");
    await page.locator("#s11-nuns-repair-0").selectOption("separate");
    await page.locator("#s11-nuns-repair-3").selectOption("exception");
    await page.locator("#s11-nuns-repair-submit").click();
    assert((await page.locator("#s11-nuns-repair-feedback").textContent()).includes("4／4"),"bounded nuns exercise succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional nuns exercise cannot confer main completion");
    await page.locator("#s11-nuns-reset").click();
    assert(await page.locator("#s11-nuns-repair").isHidden(),"nuns exercise reversible");
    await page.locator("#s11-nuns-start").click();
    assert(await page.locator("#s11-nuns-repair-submit").isDisabled(),"nuns reset cannot inherit answers");
    await page.locator("#s11-nuns-reset").click();
    await page.locator("#s11-formation-start").click();
    assert(await page.locator("#s11-formation-repair").isVisible(),"formation exercise visible");
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"empty formation choices cannot complete");
    const formationText=await page.locator("#s11-formation-repair").textContent();
    assert(formationText.includes("危難")&&formationText.includes("依法羯磨")&&formationText.includes("Thanissaro"),"formation exercise reads actual evidence and both interpretations");
    for(const [i,k] of ["absolute","invalid","late"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("0／3"),"three unsupported formation claims rejected");
    for(const [i,k] of ["exceptions","separate","bounded"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("3／3"),"bounded formation exercise succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional formation exercise cannot confer main completion");
    await page.locator("#s11-retreat-start").click();
    assert(await page.locator("#s11-formation-repair").isVisible(),"retreat mode reuses formation repair");
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"switch to retreat clears previous answers");
    const retreatText=await page.locator("#s11-formation-repair").textContent();
    assert(retreatText.includes("修闍多")&&retreatText.includes("我先不說八敬法")&&retreatText.includes("三由延內")&&retreatText.includes("越敬法"),"retreat mode reads distinct source evidence");
    for(const [i,k] of ["merge","date","same"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("0／3"),"three unsupported cross-tradition claims rejected");
    for(const [i,k] of ["separate","bounded","variant"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("3／3"),"bounded retreat exercise succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional retreat mode cannot confer main completion");
    await page.locator("#s11-invitation-start").click();
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"invitation switch clears previous choices");
    const invitationText=await page.locator("#s11-formation-repair").textContent();
    assert(invitationText.includes("白二羯磨")&&invitationText.includes("八難時不犯")&&invitationText.includes("十七日")&&invitationText.includes("吐羅難陀"),"invitation mode uses distinct source records");
    for(const [i,k] of ["copy","same","date"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("0／3"),"unsupported invitation claims rejected");
    for(const [i,k] of ["separate","variant","bounded"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("3／3"),"bounded invitation exercise succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional invitation mode cannot confer main completion");
    await page.locator("#s11-admonition-start").click();
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"admonition switch clears previous choices");
    const admonitionText=await page.locator("#s11-formation-repair").textContent();
    assert(admonitionText.includes("白二羯磨")&&admonitionText.includes("請不得")&&admonitionText.includes("第152事")&&admonitionText.includes("第126學處"),"admonition mode uses distinct source records");
    for(const [i,k] of ["copy","same","unify"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("0／3"),"unsupported admonition claims rejected");
    for(const [i,k] of ["separate","variant","bounded"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("3／3"),"bounded admonition exercise succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional admonition mode cannot confer main completion");
    await page.locator("#s11-training-start").click();
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"training switch clears previous answers");
    const trainingText=await page.locator("#s11-formation-repair").textContent();
    for(const token of ["Pc64","十八事","六隨法","屬和上尼羯磨","學法已滿不授近圓"])assert(trainingText.includes(token),"training exercise missing source distinction "+token);
    for(const [i,k] of ["skip","same","invalid"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("0／3"),"unsupported training claims rejected");
    for(const [i,k] of ["separate","variant","bounded"].entries())await page.locator("#s11-formation-repair-"+i).selectOption(k);
    await page.locator("#s11-formation-repair-submit").click();
    assert((await page.locator("#s11-formation-repair-feedback").textContent()).includes("3／3"),"bounded training exercise succeeds");
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","optional training mode cannot confer main completion");
    await page.locator("#s11-formation-start").click();
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"return to original mode clears retreat choices");
    assert((await page.locator("#s11-formation-repair").textContent()).includes("Thanissaro"),"original formation cases restored");
    await page.locator("#s11-retreat-start").click();
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"retreat mode can be replayed");
    await page.locator("#s11-formation-reset").click();
    assert(await page.locator("#s11-formation-repair").isHidden(),"formation exercise reversible");
    await page.locator("#s11-formation-start").click();
    assert(await page.locator("#s11-formation-repair-submit").isDisabled(),"formation reset cannot inherit answers");
    await page.locator("#s11-formation-reset").click();
    await page.locator("[data-jigsaw='han']").click();
    assert((await page.locator("#s11-match-progress").textContent()).includes("2／3"));
    assert((await page.locator("#s11-diff-txt").textContent()).includes("不完全一樣"));
    assert((await page.locator("#s11-diff-txt").textContent()).includes("得／不得"),"SA 34 variant must remain explicit");
    await page.locator("#s11-remove-last").click();
    assert((await page.locator("#s11-match-progress").textContent()).includes("1／3"));
    await page.locator("#s11-svg-han").focus();
    await page.keyboard.press("Enter");
    assert((await page.locator("#s11-match-progress").textContent()).includes("2／3"));
    await page.locator("[data-jigsaw='other']").click();
    assert((await page.locator("#s11-match-progress").textContent()).includes("3／3"));
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","placing pieces is not yet comparing them");
    await page.locator("#s11-compare").click();
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","opening comparison is not completing evidence judgments");
    await page.locator("#s11-read-0").selectOption("common");
    await page.locator("#s11-read-1").selectOption("common");
    await page.locator("#s11-read-2").selectOption("unknown");
    await page.locator("#s11-vinaya-0").selectOption("thera");
    await page.locator("#s11-vinaya-3").selectOption("sarva");
    await page.locator("#s11-verify-reading").click();
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"false","variant cannot be relabeled as common");
    await page.locator("#s11-read-1").selectOption("variant");
    await page.locator("#s11-verify-reading").click();
    assert.equal(await page.locator('[data-practice="11"]').getAttribute("data-completed"),"true");
    await page.locator("[data-trad='east']").click();
    assert((await page.locator("#s11-trad-out").textContent()).includes("法藏部"));
    await shots(page, "s11-dark");

    // S12 Three Monasteries, 1753 Maritime Relay & 729 Slabs (+ Zoom & Readout)
    await go(page, "south");
    await page.locator("#thai-act-1902 > summary").click();
    await page.locator("#thai-act-boundary-check > summary").click();
    assert(await page.locator("#thai-act-boundary-check p").isVisible(),"law boundary answer readable");
    await page.locator("#thai-act-boundary-check > summary").click();
    await page.locator("#thai-act-1902 > summary").click();
    assert.equal(await page.locator('[data-practice="12"]').getAttribute("data-completed"),"false","law reading cannot confer station completion");
    await checkVisibleImgs(page, "S12 kuthodaw/sri-lanka");
    await page.locator("[data-south='relay1753']").first().click();
    assert.equal(await page.locator("#s12-sea-arc").getAttribute("stroke-opacity"), "0.95");
    assert((await page.locator("#s12-inst-body").textContent()).includes("種姓"));
    assert(parseFloat(await page.locator("#s12-active-readout").evaluate(el => getComputedStyle(el).fontSize)) >= 16);
    await page.locator('[data-mapzoom="s12:2"]').click();
    assert(Number((await page.locator("#s12-atlas-svg").getAttribute("viewBox")).split(/\s+/)[2]) <= 405);
    await page.locator('[data-mappan-reset="s12"]').click();
    await page.locator("[data-south='amarapura1803']").click();
    assert((await page.locator("#s12-inst-body").textContent()).includes("1829"));
    await page.locator("#s12-snapshot-a").click();
    await page.locator("[data-south='mongkut1844']").click();
    assert((await page.locator("#s12-inst-body").textContent()).includes("師長見解"));
    assert.equal(await page.locator("#s12-sea-arc").getAttribute("stroke-opacity"),"0","1844 case cannot highlight 1753 route");
    assert((await page.locator("#s12-active-readout").textContent()).includes("此圖不定位該案"));
    assert.notEqual(await page.locator("#s12-pin-th").getAttribute("fill"),"#F0C779","1844 case cannot mark Ayutthaya");
    await page.locator("#s12-snapshot-b").click();
    assert((await page.locator("#s12-snapshot-slot-a").textContent()).includes("1829"));
    assert((await page.locator("#s12-snapshot-slot-b").textContent()).includes("1844"));
    assert.equal(await page.locator("#s12-snapshot-slot-b a").getAttribute("href"),"./history-research.html#e44");
    await page.locator("#s12-snapshot-compare").click();
    assert(await page.locator("#s12-repair-4").isVisible());
    assert(await page.locator("#s12-repair-5").isVisible());
    for(const [i,k] of ["ancient","ordination","writing","bounded","all","original"].entries()) await page.locator("#s12-repair-"+i).selectOption(k);
    await page.locator("#s12-repair-submit").click();
    assert.equal(await hasClue("s12-compare"),false,"new S12 claims must not be conflated");
    await page.locator("#s12-snapshot-swap").click();
    assert(await page.locator("#s12-repair").isHidden(),"changing new pair invalidates repair");
    await page.locator("#s12-snapshot-compare").click();
    assert(await page.locator("#s12-repair-submit").isDisabled(),"new pair does not inherit answers");
    for(const [i,k] of ["ancient","ordination","writing","bounded","recognized","interpretation"].entries()) await page.locator("#s12-repair-"+i).selectOption(k);
    assert(!(await page.locator("#s12-repair-submit").isDisabled()),"valid new pair can be checked");
    await page.locator("#s12-snapshot-clear").click();
    assert(await page.locator("#s12-repair").isHidden(),"clearing new pair removes repair");
    assert(await page.locator("#s12-snapshot-compare").isDisabled());
    await page.locator("[data-south='kuthodaw']").first().click();
    assert((await page.locator("#s12-out").textContent()).includes("729"));
    await page.locator("#s12-snapshot-a").click();
    await page.locator("[data-south='abhaya']").first().click();
    await page.locator("#s12-snapshot-b").click();
    assert((await page.locator("#s12-snapshot-slot-a").textContent()).includes("729"));
    assert((await page.locator("#s12-snapshot-slot-b").textContent()).includes("無畏山寺"));
    await page.locator("#s12-snapshot-compare").click();
    assert((await page.locator("#s12-snapshot-status").textContent()).includes("不同歷史現象"));
    assert.equal(await hasClue("s12-compare"),false,"S12 snapshots alone cannot complete");
    assert(await page.locator("#s12-repair-submit").isDisabled());
    for(const [i,k] of ["buddha","ordination","writing","destroy"].entries()) await page.locator("#s12-repair-"+i).selectOption(k);
    await page.locator("#s12-repair-submit").click();
    assert.equal(await hasClue("s12-compare"),false,"S12 conflated source claims cannot complete");
    await page.locator("#s12-snapshot-swap").click();
    assert(await page.locator("#s12-repair").isHidden(),"S12 changed comparison invalidates repair");
    await page.locator("#s12-snapshot-compare").click();
    for(const [i,k] of ["ancient","ordination","writing","bounded"].entries()) await page.locator("#s12-repair-"+i).selectOption(k);
    await page.locator("#s12-repair-submit").click();
    assert.equal(await hasClue("s12-compare"),true,"S12 bounded repair completes");
    await page.locator("[data-south='amarapura1803']").click();
    await page.locator("#s12-snapshot-clear").click();
    await page.locator("#s12-snapshot-a").click();
    await page.locator("[data-south='mongkut1844']").click();
    await page.locator("#s12-snapshot-b").click();
    await page.locator("#s12-snapshot-compare").click();
    assert(await page.locator("#s12-repair-submit").isDisabled(),"new pair starts without old answers");
    for(const [i,k] of ["ancient","ordination","writing","bounded","recognized","interpretation"].entries()) await page.locator("#s12-repair-"+i).selectOption(k);
    await page.locator("#s12-repair-submit").click();
    assert((await page.locator("#s12-repair-feedback").textContent()).includes("6／6"),"complete new pair must actually succeed");
    await page.locator("#s12-snapshot-clear").click();
    assert(await page.locator("#s12-repair").isHidden(),"completed new pair can be reset without inheriting choices");
    await shots(page, "s12-dark");

    // S13 Clickable SVG Thought Tree & Strict Doctrinal Precision
    await go(page, "mahayana");
    await page.locator(".tree-node[data-mahac='sunyata']").click();
    assert((await page.locator("#s13-seed-txt").textContent()).includes("無常") && (await page.locator("#s13-seed-txt").textContent()).includes("無我"));
    assert((await page.locator("#s13-bloom-txt").textContent()).includes("śūnyatā"));
    assert((await page.locator("#s13-seed-txt").textContent()).includes("SN35.85") && (await page.locator("#s13-bloom-txt").textContent()).includes("T1564"),"S13 source-linked concept feedback");
    await page.locator("#s13-empty-reading summary").click();
    assert(await page.locator("#s13-empty-reading").getAttribute("open")!==null,"S13 reading comparison opens");
    assert((await page.locator("#s13-empty-reading").textContent()).includes("我說即是無"));
    await page.locator("#s13-empty-reading summary").click();
    assert(await page.locator("#s13-empty-reading").getAttribute("open")===null,"S13 reading comparison is reversible");
    assert.equal(await hasClue("s13-pairs"),false,"source reading alone must not complete S13");
    await page.locator("#s13-fields-start").click();
    assert(await page.locator("#s13-fields-repair-submit").isDisabled(),"Buddha fields missing answers cannot submit");
    for(const [i,k] of ["same","all","measure","merge","ten"].entries()) await page.locator("#s13-fields-repair-"+i).selectOption(k);
    await page.locator("#s13-fields-repair-submit").click();
    assert((await page.locator("#s13-fields-repair-feedback").textContent()).includes("0／5"),"Buddha fields rejects conflated evidence");
    assert.equal(await hasClue("s13-pairs"),false,"Buddha fields wrong answers cannot award S13 clue");
    for(const [i,k] of ["time","bounded","text","version","separate"].entries()) await page.locator("#s13-fields-repair-"+i).selectOption(k);
    await page.locator("#s13-fields-repair-submit").click();
    assert((await page.locator("#s13-fields-repair-feedback").textContent()).includes("5／5"),"Buddha fields repair succeeds");
    assert.equal(await hasClue("s13-pairs"),false,"Buddha fields independent exercise must not award S13 clue");
    await page.locator("#s13-fields-reset").click();
    assert(await page.locator("#s13-fields-repair").isHidden(),"Buddha fields reset hides old answers");
    await page.locator("#s13-fields-start").click();
    assert(await page.locator("#s13-fields-repair-submit").isDisabled(),"Buddha fields restart clears answers");
    await page.locator("#s13-fields-reset").click();
    // S13 origin: obtain each independent material, then repair; no station credit.
    const originButton=k=>page.locator('[data-origin-card="'+k+'"]');
    assert(await page.locator("#s13-origin-start").isDisabled(),"origin empty dossier cannot start");
    for(const k of ["ugra","praty","harrison"]) await originButton(k).click();
    assert(await page.locator("#s13-origin-start").isDisabled(),"origin incomplete dossier cannot start");
    await originButton("drewes").focus(); await page.keyboard.press("Enter");
    assert.equal(await originButton("drewes").getAttribute("aria-pressed"),"true","origin keyboard selection");
    assert.equal(await page.locator("#s13-origin-tray .r83-snapshot-card").count(),4);
    assert((await page.locator("#s13-origin-tray").textContent()).includes("僅摘要導讀"),"origin abstract remains limited");
    await page.locator("#s13-origin-start").click();
    assert(await page.locator("#s13-origin-repair-submit").isDisabled(),"origin blank answers blocked");
    for(const [i,k] of ["allforest","profit","independent","verified"].entries()) await page.locator("#s13-origin-repair-"+i).selectOption(k);
    await page.locator("#s13-origin-repair-submit").click();
    assert((await page.locator("#s13-origin-repair-feedback").textContent()).includes("0／4"),"origin overclaims rejected");
    assert.equal(await hasClue("s13-pairs"),false,"origin wrong answer no clue");
    for(const [i,k] of ["both","bounded","analysis","guide"].entries()) await page.locator("#s13-origin-repair-"+i).selectOption(k);
    await page.locator("#s13-origin-repair-submit").click();
    assert((await page.locator("#s13-origin-repair-feedback").textContent()).includes("4／4"),"origin bounded claims succeed");
    assert.equal(await hasClue("s13-pairs"),false,"origin independent exercise no clue");
    await originButton("ugra").click();
    assert(await page.locator("#s13-origin-repair").isHidden(),"origin withdrawal revokes repair");
    assert(await page.locator("#s13-origin-start").isDisabled(),"origin withdrawal blocks restart");
    await originButton("ugra").click();
    await page.locator("#s13-origin-start").click();
    assert(await page.locator("#s13-origin-repair-submit").isDisabled(),"origin recollection clears old answers");
    await page.locator("#s13-origin-reset").click();
    assert.equal(await page.locator("#s13-origin-tray .r83-snapshot-card").count(),0,"origin clear all evidence");
    assert(await page.locator("#s13-origin-repair").isHidden(),"origin clear hides repair");
    assert(await page.locator("#s13-origin-start").isDisabled(),"origin clear blocks start");
    await page.locator("#s13-authority-start").click();
    assert(await page.locator("#s13-authority-repair-submit").isDisabled(),"authority missing answers cannot submit");
    for(const [i,k] of ["verbatim","same","external","two","merge"].entries()) await page.locator("#s13-authority-repair-"+i).selectOption(k);
    await page.locator("#s13-authority-repair-submit").click();
    assert((await page.locator("#s13-authority-repair-feedback").textContent()).includes("0／5"),"authority rejects conflated evidence");
    assert.equal(await hasClue("s13-pairs"),false,"authority wrong answers cannot award clue");
    for(const [i,k] of ["approval","variants","norm","parallel","locators"].entries()) await page.locator("#s13-authority-repair-"+i).selectOption(k);
    await page.locator("#s13-authority-repair-submit").click();
    assert((await page.locator("#s13-authority-repair-feedback").textContent()).includes("5／5"),"authority correct repairs succeed");
    assert.equal(await hasClue("s13-pairs"),false,"independent authority exercise cannot award S13 clue");
    await page.locator("#s13-authority-reset").click();
    assert(await page.locator("#s13-authority-repair").isHidden(),"authority reset hides answers");
    await page.locator("#s13-authority-start").click();
    assert(await page.locator("#s13-authority-repair-submit").isDisabled(),"authority restart clears answers");
    await page.locator("#s13-authority-reset").click();
    await page.locator("#s13-pair-add").click();
    assert(await page.locator("#s13-pair-compare").isDisabled());
    await page.locator(".tree-node[data-mahac='compassion']").click();
    await page.locator("#s13-pair-add").click();
    await page.locator("#s13-pair-compare").click();
    assert((await page.locator("#s13-pair-status").textContent()).includes("思想有歷史關聯"));
    assert.equal(await hasClue("s13-pairs"),false,"S13 comparing pairs alone cannot complete");
    assert(await page.locator("#s13-repair-submit").isDisabled());
    for(const [i,k] of ["early","early","early","later","same"].entries()) await page.locator("#s13-repair-"+i).selectOption(k);
    await page.locator("#s13-repair-submit").click();
    assert.equal(await hasClue("s13-pairs"),false,"S13 cannot promote later theory to early evidence");
    for(const [i,k] of ["later","early","early","later","bounded"].entries()) await page.locator("#s13-repair-"+i).selectOption(k);
    await page.locator("#s13-repair-submit").click();
    assert.equal(await hasClue("s13-pairs"),true,"S13 correctly classified roots and branches complete");
    await page.locator("[data-bvacana='trad']").click();
    await shots(page, "s13-dark");

    // S14 Texts (16 options + 4-step forensic folder + Heart Sutra flow & parallels)
    await go(page, "texts");
    assert.equal(await page.locator("#s14-text-select option").count(), 16);
    const catalogDetails=page.locator("#s14-catalog-desk details");
    assert.equal(await catalogDetails.count(),4,"S14 catalog four distinct cases");
    for(let i=0;i<4;i++){
      const detail=catalogDetails.nth(i), summary=detail.locator("summary");
      assert.equal(await detail.getAttribute("open"),null,"S14 catalog initially closed");
      await summary.click();
      assert.equal(await detail.getAttribute("open"),"","S14 catalog reveals bounded answer");
      await summary.focus(); await page.keyboard.press("Enter");
      assert.equal(await detail.getAttribute("open"),null,"S14 catalog keyboard closes answer");
    }
    assert.equal(await page.locator('#s14-catalog-desk a[href="./history-research.html#e103"]').count(),1,"S14 catalog exact primary source");
    assert.equal(await page.locator('#s14-catalog-desk a[href="./history-research.html#e104"]').count(),1,"S14 modern policy evidence target");
    assert.equal(await page.locator('#s14-catalog-desk a[href="https://cbeta.org/post/30674"]').count(),1,"S14 official policy link");
    const witnesses=page.locator("#s14-surangama-witness");
    assert.equal(await witnesses.locator("tbody tr").count(),5,"S14 five separate ancient materials");
    for(const item of await witnesses.locator("details").all()){
      assert.equal(await item.getAttribute("open"),null,"S14 witness starts closed");
      await item.locator("summary").click();
      assert.equal(await item.getAttribute("open"),"","S14 witness opens");
      await item.locator("summary").focus(); await page.keyboard.press("Enter");
      assert.equal(await item.getAttribute("open"),null,"S14 witness closes by keyboard");
    }
    for(const id of ["e105","e106","e107"])assert.equal(await witnesses.locator('a[href="./history-research.html#'+id+'"]').count(),1,"S14 source target "+id);

    await page.locator("#s14-text-select").selectOption("surangama");
    assert((await page.locator("#s14-desk-out").textContent()).includes("T945"));
    await page.locator("#s14-next-clue").click();
    assert((await page.locator("#s14-step-badge").textContent()).includes("步驟 2／4"));
    await page.locator("#s14-all-clues").click();
    assert((await page.locator("#s14-desk-out").textContent()).includes("Jia"));
    assert(await page.locator("#s14-submit-dossier").isDisabled(), "S14 overview must not complete dossier");
    await page.locator("[data-fstep='2']").click();
    await page.locator("[data-fstep='3']").click();
    assert(await page.locator("#s14-submit-dossier").isDisabled(),"four reads alone must not complete");
    await page.locator("[data-s14-evidence='1']").click();
    await page.locator("[data-s14-judgment='bounded']").click();
    await page.locator("#s14-submit-dossier").click();
    assert((await page.locator("#s14-dossier-receipt").textContent()).includes("沒有直接回答"));
    await page.locator("[data-s14-evidence='0']").click();
    await page.locator("[data-s14-judgment='over']").click();
    await page.locator("#s14-submit-dossier").click();
    assert((await page.locator("#s14-dossier-receipt").textContent()).includes("超出"));
    await page.locator("[data-s14-judgment='bounded']").click();
    await page.locator("#s14-submit-dossier").click();
    assert((await page.locator("#s14-dossier-progress").textContent()).includes("四步已逐項調閱"));
    assert((await page.locator("#s14-dossier-receipt").textContent()).includes("T945"));
    await page.locator("#s14-text-select").selectOption("platform");
    assert((await page.locator("#s14-desk-out").textContent()).includes("非孤例"));
    assert(await page.locator("#s14-submit-dossier").isDisabled(), "S14 another text must not inherit inspected steps");
    assert((await page.locator("#s14-flow-diagram").textContent()).includes("Attwood (2020"));
    await page.locator("[data-heart='nattier']").click();
    assert((await page.locator("#s14-heart-out").textContent()).includes("Attwood 2020"));
    await page.locator("[data-heartseg='seg3']").click();
    assert((await page.locator("#s14-p-skt").textContent()).includes("aprāptitvāt"));

    assert((await page.locator("#s14-p-t223").textContent()).includes("本段未見"),"S14 exact T223 segment limit");
    assert(await page.locator("#s14-heart-file").isDisabled(),"S14 scholarly segment not direct card");
    await page.locator("#s14-heart-reset").click();
    await page.locator("#s14-heart-verdict").selectOption("bounded");
    assert(await page.locator("#s14-heart-repair").isDisabled(),"S14 verdict without evidence cannot repair");
    for(const key of ["seg1","seg2"]){
      await page.locator('[data-heartseg="'+key+'"]').click();
      await page.locator("#s14-heart-file").click();
    }
    assert(await page.locator("#s14-heart-repair").isDisabled(),"S14 two cards cannot repair");
    await page.locator("[data-heartseg='seg5']").click();
    assert((await page.locator("#s14-p-t251").textContent()).includes("直接接是故空中無色"),"S14 omitted line exact");
    await page.locator("#s14-heart-file").focus(); await page.keyboard.press("Enter");
    assert((await page.locator("#s14-heart-file-count").textContent()).includes("3／3"),"S14 three unique direct cards");
    await page.locator("#s14-heart-verdict").selectOption("order");
    await page.locator("#s14-heart-repair").click();
    assert((await page.locator("#s14-heart-repair-out").textContent()).includes("展牌退回"),"S14 wrong inference rejected");
    await page.locator("#s14-heart-verdict").selectOption("bounded");
    await page.locator("#s14-heart-repair").click();
    assert((await page.locator("#s14-heart-repair-out").textContent()).includes("已修復展牌"),"S14 three cards support bounded repair");
    await page.locator("#s14-heart-file").click();
    assert(await page.locator("#s14-heart-repair").isDisabled(),"S14 removing evidence invalidates repair");
    assert(!(await page.locator("#s14-heart-repair-out").textContent()).includes("已修復展牌"),"S14 stale repair cleared");
    await page.locator("#s14-heart-reset").click();
    assert((await page.locator("#s14-heart-file-count").textContent()).includes("0／3"),"S14 reset isolated");

    const tS14 = Date.now();
    await page.locator("[data-heart='alt']").click();
    const s14AltTxt = await page.locator("#s14-heart-out").textContent();
    assert(s14AltTxt.includes("1987 年") && s14AltTxt.includes("2000 年不是第三個全新證據"));
    assert((await page.locator("#s14-flow-diagram").textContent()).includes("陀羅尼"));
    interactionLatencies.s14HeartSwitchMs = Date.now() - tS14;
    await shots(page, "s14-dark");
    await shots(page, "visual-audit/s14-mobile-after");

    // S15 China Courtyard Hotspots (6 zones)
    await go(page, "china");
    await checkVisibleImgs(page, "S15 china arrival");
    await page.locator("[data-cscene='food']").click();
    assert((await page.locator("#s15-visited-count").textContent()).includes("2／6"));
    assert((await page.locator("#s15-out").textContent()).includes("十世紀"));
    await page.locator("#s15-snapshot-a").click();
    await page.locator("[data-cscene='heir']").click();
    assert((await page.locator("#s15-visited-count").textContent()).includes("3／6"));
    await page.locator("#s15-snapshot-b").click();
    await page.locator("#s15-snapshot-compare").click();
    assert((await page.locator("#s15-snapshot-status").textContent()).includes("不同社會條件"));
    assert.equal(await hasClue("s15-adaptation"),false,"S15 comparing scenes alone cannot complete");
    assert(await page.locator("#s15-repair-submit").isDisabled());
    await page.locator("#s15-repair-0").selectOption("over");
    await page.locator("#s15-repair-1").selectOption("bounded");
    await page.locator("#s15-repair-submit").click();
    assert.equal(await hasClue("s15-adaptation"),false,"S15 later dietary rules cannot overwrite early sources");
    await page.locator("#s15-repair-0").selectOption("bounded");
    await page.locator("#s15-repair-submit").click();
    assert.equal(await hasClue("s15-adaptation"),true,"S15 two bounded exhibit repairs complete");
    await shots(page, "s15-dark");

    // S16 Physical 6-Book Case + Dual Open-Folio Comparison (Tiansheng & Dafan split cleanly!) (R8.1 P0 #4)
    await go(page, "chan");
    await checkVisibleImgs(page, "S16 chan");
    assert.equal(await page.locator("#chan [data-chan]").count(), 6, "S16 must have all 6 independent books");
    await page.locator("[data-s16target='A']").click();
    await page.locator("[data-chan='baolin']").click();
    assert.equal(await page.locator("[data-chan='baolin'].is-in-a").count(), 1);
    assert((await page.locator("#s16-a-meta").textContent()).includes("801"));
    await page.locator("[data-s16flip='a']").click();
    assert((await page.locator("#s16-a-meta").textContent()).includes("目前尚未取得可逐字核實原文"));
    assert((await page.locator("#s16-a-meta").textContent()).includes("亡佚"));
    await page.locator("[data-s16target='B']").click();
    await page.locator("[data-chan='tiansheng']").click();
    assert((await page.locator("#s16-b-meta").textContent()).includes("1029"));
    assert((await page.locator("#s16-b-meta").textContent()).includes("1036"));
    await page.locator("[data-s16flip='b']").click();
    assert((await page.locator("#s16-b-meta").textContent()).includes("世尊持華示眾。迦葉微笑。"));
    assert.equal(await page.locator("#s16-b-meta a[href*='X78n1553.xml']").count(),1);
    assert(await page.locator("#s16-submit-comparison").isDisabled(),"opening both books cannot complete");
    await page.locator("[data-s16-mark='a:0:absent']").click();
    await page.locator("[data-s16-mark='b:0:2']").click();
    await page.locator("[data-s16-limit='bounded']").click();
    await page.locator("#s16-submit-comparison").click();
    assert((await page.locator("#s16-comparison-result").textContent()).includes("需要修正"));
    await page.locator("[data-s16-mark='a:0:unknown']").click();
    await page.locator("[data-s16-limit='over']").click();
    await page.locator("#s16-submit-comparison").click();
    assert((await page.locator("#s16-comparison-result").textContent()).includes("超出"));
    await page.locator("[data-s16-limit='bounded']").click();
    await page.locator("#s16-submit-comparison").click();
    assert((await page.locator("#s16-comparison-result").textContent()).includes("對讀完成"));
    await page.locator("[data-chan='dafan']").click();
    assert.equal(await page.locator("#s16-submit-comparison").count(),0,"a replacement book must be opened and marked again");
    assert.equal(await page.locator("[data-chan='dafan'].is-in-b").count(), 1);
    assert((await page.locator("#s16-b-meta").textContent()).includes("疑偽爭議"));
    await page.locator("#s16-swap").click();
    assert.equal(await page.locator("[data-chan='dafan'].is-in-a").count(), 1);
    await shots(page, "s16-dark");
    await page.locator("#s16-clear-b").click();
    assert.equal(await page.locator("#s16-slot-b").isHidden(), true);
    await page.locator("#s16-reset").click();
    assert.equal(await page.locator("#s16-slot-b").isHidden(), false);

    // S17 Tibet Dual-Facet Historical/Faith Splitter + Peelable Layer + Zoom Map
    await go(page, "tibet");
    await checkVisibleImgs(page, "S17 samye");
    await page.locator("[data-s17focus='samye']").click();
    assert(parseFloat(await page.locator("#s17-active-readout").evaluate(el => getComputedStyle(el).fontSize)) >= 16);
    await page.locator('[data-mapzoom="s17:2"]').click();
    assert(Number((await page.locator("#s17-atlas-svg").getAttribute("viewBox")).split(/\s+/)[2]) <= 405);
    await page.locator('[data-mappan-reset="s17"]').click();
    await page.locator("[data-tibet-item='tb4']").click();
    await page.locator("[data-tarch='has_arch']").click();
    await page.locator("[data-tfaith='no_faith']").click();
    assert((await page.locator("#s17-result").textContent()).startsWith("待修正：信仰層"));
    assert(!(await page.locator("#s17-result").textContent()).includes("✓"));
    await page.locator("[data-tfaith='faith_present']").click();
    assert((await page.locator("#s17-result").textContent()).includes("✓ 拆解得非常清楚"));
    await page.locator("[data-tibet-item='tb1']").click();
    await page.locator("[data-tarch='has_arch']").click();
    await page.locator("[data-tfaith='no_faith']").click();
    assert((await page.locator("#s17-case-progress").textContent()).includes("2／4"));
    await page.locator("#s17-peel-toggle").click();
    assert.equal(await page.locator("#s17-layer-faith.is-peeled").count(), 1);
    await shots(page, "s17-dark");

    // S18 Politics & Archives (+ Live Bar Meters)
    await go(page, "politics");
    await checkVisibleImgs(page, "S18 india");
    await page.locator("[data-pol='war']").check();
    await page.locator("[data-pol='elite']").check();
    await page.locator("[data-pol='canon']").check();
    assert((await page.locator("#s18-out").textContent()).includes("只挑特定書目"));
    assert.equal(await page.locator("#s18-st-india").textContent(), "戰亂＋斷援重創");
    assert.equal(await page.locator("#s18-bar-india").evaluate(el => el.style.width), "12%");
    await shots(page, "s18-dark");
    await shots(page, "visual-audit/s18-mobile-after");
    await page.locator("#s18-reset").click();
    assert.equal(await page.locator("#s18-st-india").textContent(), "局部暫時保存");
    await page.locator("#s18-copy-shock").click();
    assert((await page.locator("#s18-copy-result").textContent()).includes("仍可查閱：沒有"));
    await page.locator("#s18-copy-undo").click();
    await page.locator("#s18-copy-send").click();
    assert((await page.locator("#s18-copy-budget").textContent()).includes("2／3"));
    await page.locator("#s18-copy-send").click();
    assert((await page.locator("#s18-copy-budget").textContent()).includes("2／3"), "duplicate copy must not consume budget");
    await page.locator("#s18-copy-shock").click();
    assert((await page.locator("#s18-copy-result").textContent()).includes("仍可查閱：甲卷"));
    assert((await page.locator("#s18-copy-result").textContent()).includes("已比較"));
    assert((await page.locator("#s18-copy-observations").textContent()).includes("2／3"));
    assert.equal(await hasClue("s18-archive"),false,"S18 saving one manuscript is not full rescue");
    assert(await page.locator("#s18-repair").isHidden());
    await page.locator("#s18-copy-undo").click();
    await page.locator("#s18-copy-book").selectOption("乙卷");
    await page.locator("#s18-copy-send").click();
    await page.locator("#s18-copy-book").selectOption("丙卷");
    await page.locator("#s18-copy-dest").selectOption("丙館");
    await page.locator("#s18-copy-send").click();
    assert((await page.locator("#s18-copy-budget").textContent()).includes("0／3"));
    await page.locator("#s18-copy-disaster").selectOption("乙館");
    await page.locator("#s18-copy-shock").click();
    assert((await page.locator("#s18-copy-observations").textContent()).includes("2／3"),"another archive loss cannot substitute for the same-event control");
    await page.locator("#s18-copy-undo").click();
    await page.locator("#s18-copy-disaster").selectOption("甲館");
    await page.locator("#s18-copy-shock").click();
    assert((await page.locator("#s18-copy-result").textContent()).includes("甲卷、乙卷、丙卷"));
    assert((await page.locator("#s18-copy-observations").textContent()).includes("3／3"));
    assert(await page.locator("#s18-repair").isVisible());
    assert(await page.locator("#s18-repair-submit").isDisabled());
    assert.equal(await hasClue("s18-archive"),false,"rescue without inference is incomplete");
    await page.locator("#s18-repair-0").selectOption("complete");
    await page.locator("#s18-repair-1").selectOption("authentic");
    await page.locator("#s18-repair-submit").click();
    assert((await page.locator("#s18-repair-feedback").textContent()).includes("0／2"));
    assert.equal(await hasClue("s18-archive"),false,"survival does not prove original authenticity");
    await page.locator("#s18-copy-undo").click();
    assert(await page.locator("#s18-repair").isHidden(),"undo clears active evidence answers");
    await page.locator("#s18-copy-shock").click();
    assert(await page.locator("#s18-repair-submit").isDisabled());
    assert.equal(await page.locator("#s18-repair-0").inputValue(),"");
    await page.locator("#s18-repair-0").selectOption("bounded");
    await page.locator("#s18-repair-1").selectOption("bounded");
    await page.locator("#s18-repair-submit").click();
    assert((await page.locator("#s18-repair-feedback").textContent()).includes("2／2"));
    assert.equal(await hasClue("s18-archive"),true,"same-event controls and bounded inference complete S18");
    await page.locator("#s18-copy-reset").click();
    assert((await page.locator("#s18-copy-budget").textContent()).includes("3／3"));
    assert((await page.locator("#s18-copy-observations").textContent()).includes("0／3"));
    assert(await page.locator("#s18-repair").isHidden());

    // S19 Japan 5-Stage Institutional Blueprint Slider + Buttons
    await go(page, "japan");
    await checkVisibleImgs(page, "S19 kyoto");
    await page.locator("[data-jpera='meiji']").click();
    assert((await page.locator("#s19-line-law").textContent()).includes("1872"));
    assert((await page.locator("#s19-out").textContent()).includes("強迫"));
    await page.locator("#s19-snapshot-a").click();
    await page.locator("#s19-slider").fill("1");
    await page.locator("#s19-slider").dispatchEvent("input");
    assert((await page.locator("#s19-era-badge").textContent()).includes("親鸞"));
    await page.locator("#s19-snapshot-b").click();
    assert((await page.locator("#s19-snapshot-slot-a").textContent()).includes("1872"));
    assert((await page.locator("#s19-snapshot-slot-b").textContent()).includes("親鸞"));
    await page.locator("#s19-snapshot-compare").click();
    assert((await page.locator("#s19-snapshot-status").textContent()).includes("不是宗派要求"));
    assert.equal(await hasClue("s19-compare"),false,"S19 comparison alone cannot complete");
    assert(await page.locator("#s19-repair-submit").isDisabled(),"S19 incomplete answers cannot submit");
    assert((await page.locator("#s19-repair").textContent()).includes("可爲勝手事"));
    assert.equal(await page.locator('#s19-repair a[href*="1000225880"]').count(),1);
    await page.locator("#s19-repair-0").selectOption("over");
    await page.locator("#s19-repair-1").selectOption("bounded");
    await page.locator("#s19-repair-2").selectOption("command");
    await page.locator("#s19-repair-submit").click();
    assert((await page.locator("#s19-repair-feedback").textContent()).includes("1／3"));
    assert.equal(await hasClue("s19-compare"),false,"S19 state permission is not a marriage mandate");
    await page.locator("#s19-snapshot-swap").click();
    assert(await page.locator("#s19-repair").isHidden(),"S19 changed saved evidence must invalidate active answers");
    await page.locator("#s19-snapshot-compare").click();
    assert(await page.locator("#s19-repair-submit").isDisabled());
    assert.equal(await page.locator("#s19-repair-0").inputValue(),"");
    await page.locator("#s19-repair-0").selectOption("bounded");
    await page.locator("#s19-repair-1").selectOption("bounded");
    await page.locator("#s19-repair-2").selectOption("permission");
    await page.locator("#s19-repair-submit").click();
    assert((await page.locator("#s19-repair-feedback").textContent()).includes("3／3"));
    assert.equal(await hasClue("s19-compare"),true,"S19 two bounded comparisons and law repair complete");
    await shots(page, "s19-dark");

    // S20 Women Ordination Relay Map (.map-place-grid + Zoom + >=16px Readout)
    await go(page, "women");
    assert.equal(await page.locator("#s20-arc-nanjing, #s20-arc-revival").count(),0,"S20 must not draw unverified routes or imply an unbroken lineage");
    assert((await page.locator("#s20-route-limit").textContent()).includes("432／434"));
    assert.equal(await page.locator('#s20-route-limit a[href="./history-research.html#c20-002"]').count(),1);
    await page.locator(".map-place-grid [data-wrelay='nanjing']").click();
    assert((await page.locator("#s20-active-readout").textContent()).includes("抵達／重受"));
    const relayText = await page.locator("#s20-relay-out").textContent();
    assert(["429 年","432 年","433 年","434 年"].every(s=>relayText.includes(s)));
    await page.locator(".map-place-grid [data-wrelay='bhutan']").click();
    assert.equal(await page.locator("#s20-baton").getAttribute("cx"), "259.3");
    assert((await page.locator("#s20-relay-out").textContent()).includes("265"));
    assert(parseFloat(await page.locator("#s20-active-readout").evaluate(el => getComputedStyle(el).fontSize)) >= 16);
    await page.locator('[data-mapzoom="s20:2"]').click();
    assert(Number((await page.locator("#s20-atlas-svg").getAttribute("viewBox")).split(/\s+/)[2]) <= 405);
    await page.locator('[data-mappan-reset="s20"]').click();
    assert((await page.locator("#women .split-facets").textContent()).includes("本派"));
    await page.locator("#s20-order-check").click();
    assert((await page.locator("#s20-order-status").textContent()).includes("還未排對"));
    await page.locator('[data-relay-order="early"] [data-move="up"]').click();
    await page.locator('[data-relay-order="nanjing"] [data-move="up"]').click();
    await page.locator('[data-relay-order="nanjing"] [data-move="up"]').click();
    await page.locator('[data-relay-order="revival96"] [data-move="up"]').click();
    await page.locator("#s20-order-check").click();
    assert((await page.locator("#s20-order-status").textContent()).includes("年代排列完成"));
    assert.equal(await hasClue("s20-chronology"),false,"S20 dates alone cannot complete the practice");
    assert(await page.locator("#s20-repair-submit").isDisabled(),"S20 unanswered evidence repair must be disabled");
    const wrong20=["same","chain","everyone","sum"];
    for(let i=0;i<wrong20.length;i++)await page.locator("#s20-repair-"+i).selectOption(wrong20[i]);
    await page.locator("#s20-repair-submit").click();
    assert((await page.locator("#s20-repair-feedback").textContent()).includes("0／4"));
    assert.equal(await hasClue("s20-chronology"),false);
    await page.locator('[data-relay-order="early"] [data-move="down"]').click();
    assert(await page.locator("#s20-repair").isHidden(),"S20 changing the arrangement must clear evidence answers");
    await page.locator('[data-relay-order="early"] [data-move="up"]').click();
    await page.locator("#s20-order-check").click();
    assert(await page.locator("#s20-repair-submit").isDisabled());
    const right20=["variant","bounded","bounded","report"];
    for(let i=0;i<right20.length;i++)await page.locator("#s20-repair-"+i).selectOption(right20[i]);
    await page.locator("#s20-repair-submit").click();
    assert((await page.locator("#s20-repair-feedback").textContent()).includes("4／4"));
    assert.equal(await hasClue("s20-chronology"),true);
    await shots(page, "visual-audit/s20-mobile-dark");

    // S21 Modern & Taiwan Photo Synchronizer Slider
    await go(page, "modern");
    await checkVisibleImgs(page, "S21 taiwan");
    await page.locator("[data-modclaim='mindfulness']").click();
    assert((await page.locator("#s21-mod-out").textContent()).includes("不適"));
    await page.locator("#s21-slider").fill("3");
    await page.locator("#s21-slider").dispatchEvent("input");
    assert.equal(await page.locator("[data-twphoto='modern'].is-active").count(), 1);
    await page.locator("[data-photo-select='postwar']").click();
    await page.locator("#s21-place-historical").click();
    assert((await page.locator("#s21-photo-status").textContent()).includes("組織創立年代不是照片拍攝年代"));
    assert.equal(await page.locator("#s21-bin-historical button").count(),0);
    await page.locator("#s21-place-modern").click();
    for (const k of ["qing","jp"]) {
      await page.locator("[data-photo-select='"+k+"']").click();
      await page.locator("#s21-place-historical").click();
    }
    await page.locator("[data-photo-select='modern']").click();
    await page.locator("#s21-place-modern").click();
    assert((await page.locator("#s21-photo-status").textContent()).includes("4／4"));
    assert.equal(await hasClue("s21-photo"),false,"S21 photo categories alone cannot complete the practice");
    assert(await page.locator("#s21-repair-submit").isDisabled());
    const wrong21=["founded","education","founded","finance"];
    for(let i=0;i<wrong21.length;i++)await page.locator("#s21-repair-"+i).selectOption(wrong21[i]);
    await page.locator("#s21-repair-submit").click();
    assert((await page.locator("#s21-repair-feedback").textContent()).includes("0／4"));
    assert.equal(await hasClue("s21-photo"),false);
    await page.locator("#s21-bin-modern button").first().click();
    assert.equal(await page.locator("#s21-bin-modern button").count(),1);
    assert(await page.locator("#s21-repair").isHidden(),"S21 retrieving a photo must clear all repair answers");
    await page.locator("#s21-place-modern").click();
    assert(await page.locator("#s21-repair-submit").isDisabled());
    for(let i=0;i<4;i++)await page.locator("#s21-repair-"+i).selectOption("bounded");
    await page.locator("#s21-repair-submit").click();
    assert((await page.locator("#s21-repair-feedback").textContent()).includes("4／4"));
    assert.equal(await hasClue("s21-photo"),true);
    await shots(page, "s21-dark");
    await page.locator("#s21-photo-reset").click();
    assert(await page.locator("#s21-repair").isHidden());
    assert.equal(await page.locator("#s21-bin-modern button, #s21-bin-historical button").count(),0);

    // S22 Honest Telemetry Check on Fresh Direct Visit + Full QR/Card Check
    const freshCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "zh-TW" });
    const fp = await freshCtx.newPage();
    await fp.goto(base + "#lab");
    await fp.waitForFunction(() => !document.querySelector("#lab").hidden);
    assert.equal(await fp.locator("#s22-visited-stat").textContent(), "1／22 關", "Direct jump to #lab must report 1/22 visited, NEVER 22/22");
    assert.equal(await fp.locator("#s22-interacted-stat").textContent(), "0 項", "Direct jump to #lab must report 0 interacted");
    assert.equal(await fp.locator("#hud-track-fill").evaluate(el => el.style.width), "0%", "Direct jump to #lab must have 0% task progress bar");
    // Check internal overflow, not only document scrollWidth: a clipped QR is unusable.
    for (const width of [320, 360, 390, 768, 1440]) {
      await fp.setViewportSize({width, height:844});
      const qrLayout = await fp.evaluate(() => {
        const row = document.querySelector("#lab .qr-share-row");
        const box = row.querySelector(".qr-box"), canvas = box.querySelector("canvas"), caption = box.querySelector("small");
        const r = row.getBoundingClientRect(), b = box.getBoundingClientRect(), c = canvas.getBoundingClientRect();
        return {rowLeft:r.left,rowRight:r.right,boxLeft:b.left,boxRight:b.right,canvasLeft:c.left,canvasRight:c.right,canvasWidth:c.width,captionWidth:caption.clientWidth,captionScroll:caption.scrollWidth};
      });
      assert(qrLayout.boxLeft >= qrLayout.rowLeft - 1 && qrLayout.boxRight <= qrLayout.rowRight + 1, `S22 QR box clips at ${width}px: ${JSON.stringify(qrLayout)}`);
      assert(qrLayout.canvasLeft >= qrLayout.boxLeft - 1 && qrLayout.canvasRight <= qrLayout.boxRight + 1 && qrLayout.canvasRight <= width + 1 && qrLayout.canvasWidth >= 120, `S22 QR canvas clips/shrinks excessively at ${width}px`);
      assert(qrLayout.captionScroll <= qrLayout.captionWidth + 1, `S22 QR caption overflows at ${width}px`);
    }
    await fp.setViewportSize({width:390,height:844});
    await fp.locator("#s22-qr-inline").scrollIntoViewIfNeeded();
    await fp.screenshot({path:`${output}/visual-audit/s22-qr-mobile.png`,fullPage:false});
    await freshCtx.close();

    await go(page, "lab");
    assert.equal(await page.locator("#hud-step-pill").textContent(), "位置｜第 22／22 站");
    assert.equal(await page.locator("#station-sticky-bar").isHidden(), true);
    assert(await page.locator("#s22-license-card").isVisible(), "S22 license card missing");
    assert(await page.locator("#s22-tickets .ticket-card").count() >= 1, "S22 reflection ticket not recorded from S01 trap");
    assert.equal(await page.locator("#share-include-notes").isChecked(), false, "Share privacy checkbox must default unchecked");
    await page.locator("#s22-strata-expand-all").click();
    assert.equal(await page.locator(".s22-strata[open]").count(), 5);
    await page.locator("#s22-strata-collapse").click();
    assert.equal(await page.locator(".s22-strata[open]").count(), 0);
    const cluesBeforeReload = await page.locator("#s22-clues-stat").textContent();
    await page.reload();
    await page.waitForFunction(() => !document.querySelector("#lab").hidden);
    assert.equal(await page.locator("#s22-clues-stat").textContent(), cluesBeforeReload, "Reload must not duplicate clue count");

    // Real mathematical pixel-sample decode of #s22-qr-inline canvas -> exact expected env URL
    const isPreviewEnv = !!publicPreviewUrl || (await page.locator("html").getAttribute("data-channel")) === "candidate-preview";
    const decodedQrUrl = await page.evaluate(() => {
      const c = document.getElementById("s22-qr-inline");
      if (!c) return null;
      const ctx = c.getContext("2d");
      const w = c.width, total = 33 + 4; // V4=33 + 2+2 quiet
      const cell = w / total;
      const img = ctx.getImageData(0, 0, w, w).data;
      const isDark = (r, col) => {
        const px = Math.floor((col + 2 + 0.5) * cell);
        const py = Math.floor((r + 2 + 0.5) * cell);
        return img[(py * w + px) * 4] < 128 ? 1 : 0;
      };
      const N = 33;
      const m = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, col) => isDark(r, col)));
      // Reconstruct func mask for V4 (33x33)
      const func = Array.from({ length: N }, () => new Uint8Array(N));
      const markRect = (r0, c0, r1, c1) => { for (let r = Math.max(0, r0); r <= Math.min(N - 1, r1); r++) for (let col = Math.max(0, c0); col <= Math.min(N - 1, c1); col++) func[r][col] = 1; };
      markRect(0, 0, 8, 8); markRect(0, N - 8, 8, N - 1); markRect(N - 8, 0, N - 1, 8);
      markRect(24, 24, 28, 28);
      for (let i = 0; i < N; i++) { func[6][i] = 1; func[i][6] = 1; }
      func[25][8] = 1;
      // Read 15-bit format info from top-left
      const tlC = [0, 1, 2, 3, 4, 5, 7, 8, 8, 8, 8, 8, 8, 8, 8];
      const tlR = [8, 8, 8, 8, 8, 8, 8, 8, 7, 5, 4, 3, 2, 1, 0];
      let fmt = 0;
      for (let i = 0; i < 15; i++) fmt = (fmt << 1) | m[tlR[i]][tlC[i]];
      const rawFmt = fmt ^ 0x5412;
      const maskId = (rawFmt >> 10) & 7;
      const maskFn = [
        (r, col) => (r + col) % 2 === 0, (r) => r % 2 === 0, (_r, col) => col % 3 === 0,
        (r, col) => (r + col) % 3 === 0, (r, col) => (Math.floor(r / 2) + Math.floor(col / 3)) % 2 === 0,
        (r, col) => ((r * col) % 2 + (r * col) % 3) === 0, (r, col) => (((r * col) % 2 + (r * col) % 3) % 2) === 0,
        (r, col) => (((r + col) % 2 + (r * col) % 3) % 2) === 0
      ][maskId];
      // Extract unmasked zig-zag stream
      const stream = [];
      let dir = -1, row = N - 1, col = N - 1;
      while (col > 0) {
        if (col === 6) col--;
        while (row >= 0 && row < N) {
          for (let dx = 0; dx < 2; dx++) {
            const cc = col - dx;
            if (!func[row][cc]) stream.push(m[row][cc] ^ (maskFn(row, cc) ? 1 : 0));
          }
          row += dir;
        }
        dir = -dir; row += dir; col -= 2;
      }
      // Verify GF(256) RS syndrome === 0 across 100 codewords
      const cws = [];
      for (let i = 0; i < 100; i++) {
        let v = 0;
        for (let b = 0; b < 8; b++) v = (v << 1) | stream[i * 8 + b];
        cws.push(v);
      }
      const exp = new Uint8Array(256), log = new Uint8Array(256);
      let x = 1;
      for (let i = 0; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
      const gfMul = (a, b) => (a && b) ? exp[(log[a] + log[b]) % 255] : 0;
      for (let s = 0; s < 20; s++) {
        let syn = 0;
        for (const cw of cws) syn = gfMul(syn, exp[s]) ^ cw;
        if (syn !== 0) return "BAD_SYNDROME_" + s;
      }
      // Decode Byte mode payload
      const mode = (cws[0] >> 4) & 0xf;
      const len = ((cws[0] & 0xf) << 4) | ((cws[1] >> 4) & 0xf);
      if (mode !== 4) return "BAD_MODE_" + mode;
      const outBytes = [];
      for (let i = 0; i < len; i++) {
        outBytes.push(((cws[i + 1] & 0xf) << 4) | ((cws[i + 2] >> 4) & 0xf));
      }
      return new TextDecoder().decode(new Uint8Array(outBytes));
    });
    validateQrExpectedUrl(isPreviewEnv, decodedQrUrl);

    await page.locator("#download-license-png").click();
    await page.waitForFunction(() => {
      const img = document.querySelector("#license-preview");
      return img && !img.hidden && img.src.startsWith("data:image/png") && img.complete && img.naturalWidth >= 800;
    });
    assert.equal(await page.locator("#save-license-file").isVisible(), true);
    await checkVisibleImgs(page, "S22 license PNG");
    await shots(page, "visual-audit/s22-license-desktop");
    await page.locator("#audit-case").selectOption({ value: "拈花微笑是否有早期文獻？" });
    await page.locator("#load-case").click();
    await page.locator("#s22-custom-claim").fill("自訂查證測試條目");
    const auditChecks = await page.locator(".audit-check").all();
    await auditChecks[0].check();
    assert.equal(await hasClue("s22-checks"), false, "one checkbox is not seven-step practice");
    for (const c of auditChecks.slice(1)) await c.check();
    assert.equal(await hasClue("s22-dossier"), false, "seven note checkboxes do not complete evidence practice");
    await page.locator("#s22-custom-claim").fill("另一項自訂查證");
    assert.equal(await page.locator(".audit-check:checked").count(), 0, "new claim must not inherit checklist");
    for (const c of auditChecks) await c.check();
    assert((await page.locator("#audit-status").textContent()).includes("7／7"));
    await page.reload();
    assert.equal(await page.locator(".audit-check:checked").count(), 7);
    const tS22 = Date.now();
    await page.locator("#copy-notes").click();
    await page.waitForFunction(() => document.querySelector("#copy-status").textContent.length > 0);
    interactionLatencies.s22CopyNotesMs = Date.now() - tS22;
    assert((await page.locator("#notes-output").inputValue()).includes("非真偽評分"));
    await page.locator("#reset-audit").click();
    assert.equal(await page.locator(".audit-check:checked").count(), 0);
    assert.equal(await page.locator("#s22-nine-risk tbody tr").count(),9);
    await page.locator("#s22-dossier-start").click();
    assert.equal(await page.locator("#s22-dossier-stage").isVisible(),false,"missing initial judgment cannot start");
    for(const c of await page.locator("[data-dossier-first]").all()) await c.selectOption("support");
    await page.locator("#s22-dossier-start").click();
    assert.equal(await page.locator("#s22-dossier-next").isDisabled(),true,"cannot skip unopened card");
    const correct=["history","history","limit","doctrine","limit","effect","doctrine"];
    for(let i=0;i<7;i++){
      await page.locator("#s22-dossier-open").click();
      if(i===0){await page.locator("[data-dossier-desk='effect']").click();assert.equal(await page.locator("#s22-dossier-next").isDisabled(),true);}
      await page.locator("[data-dossier-desk='"+correct[i]+"']").click();
      assert.equal(await page.locator("#s22-dossier-file li").count(),i+1);
      if(i<6)assert.equal(await hasClue("s22-dossier"),false);
      await page.locator("#s22-dossier-next").click();
    }
    for(const c of await page.locator("[data-dossier-final]").all())await c.selectOption("support");
    for(const [i,val] of ["0","3","5"].entries())await page.locator("[data-dossier-reason='"+i+"']").selectOption(val);
    await page.locator("#s22-dossier-submit").click();
    assert.equal(await hasClue("s22-dossier"),false,"unsupported guarantee cannot complete");
    for(const [i,val] of ["unknown","conflict","unknown"].entries())await page.locator("[data-dossier-final='"+i+"']").selectOption(val);
    await page.locator("[data-dossier-reason='2']").selectOption("2");
    await page.locator("#s22-dossier-submit").click();
    assert.equal(await hasClue("s22-dossier"),false,"correct verdicts with unrelated archaeological reason cannot complete");
    assert((await page.locator("#s22-dossier-status").textContent()).includes("實際有效性"));
    await page.locator("[data-dossier-reason='2']").selectOption("");
    await page.locator("#s22-dossier-submit").click();
    assert.equal(await hasClue("s22-dossier"),false,"missing reason cannot complete");
    await page.locator("[data-dossier-reason='2']").selectOption("5");
    await page.locator("#s22-dossier-submit").click();
    assert.equal(await hasClue("s22-dossier"),true);
    assert(await page.locator("#s22-dossier-notebook").isVisible());
    const dossierNote=await page.locator("#s22-dossier-note").inputValue();
    for(const required of ["歷史真實性","教義一致性","實際有效性","初判：","複判：","七份已歸檔證據","兩份不同回饋","https://suttacentral.net/an3.65"])assert(dossierNote.includes(required),"dossier notebook missing "+required);
    await shots(page,"visual-audit/s22-dossier-complete");
    await page.locator("[data-dossier-case='bairat']").click();
    assert.equal(await page.locator("#s22-dossier-file li").count(),0,"new case cannot inherit evidence");
    assert.equal(await page.locator("#s22-dossier-initial").isVisible(),true);
    assert.equal(await page.locator("#s22-dossier-final").isVisible(),false);
    assert.equal(await page.locator("[data-dossier-first]").first().inputValue(),"");
    assert.equal(await page.locator("#s22-dossier-notebook").isVisible(),false,"a different case must not inherit the notebook");
    await page.locator("[data-dossier-case='kalama']").click();
    assert((await page.locator("#s22-dossier-note-label").textContent()).includes("先前"));
    assert.equal(await page.locator("#s22-dossier-note").inputValue(),dossierNote);
    assert.equal(await page.locator("[data-case-record]").count(),12);
    assert.equal(await page.locator("[data-case-record] [data-case-card]").count(),84);
    assert.equal(await page.locator("[data-case-record] [data-case-axis]").count(),36);
    const dossierMatrix=[["sole-lineage",["unknown","conflict","unknown"],0,375],["teacher-authority",["unknown","conflict","unknown"],0,376],["canon-inclusion",["unknown","conflict","unknown"],0,377],["secret-scripture",["unknown","unknown","unknown"],0,378],["superpower-authority",["unknown","conflict","unknown"],0,379],["paid-karma",["unknown","unknown","unknown"],0,380],["universal-vegan",["conflict","conflict","unknown"],1,381],["doubt-karma",["unknown","conflict","unknown"],0,382],["reduce-harm",["support","support","unknown"],0,383],["oldest-correct",["unknown","conflict","unknown"],0,384]];
    for(const [key,verdict,historyReason,line] of dossierMatrix){
      await page.locator("#s22-case-picker").selectOption(key);
      assert.equal(await page.locator("#s22-dossier-file li").count(),0);
      assert.equal(await page.locator("#s22-dossier-notebook").isVisible(),false);
      for(const c of await page.locator("[data-dossier-first]").all())await c.selectOption("unknown");
      await page.locator("#s22-dossier-start").click();
      for(const desk of ["history","history","limit","doctrine","limit","effect","limit"]){
        await page.locator("#s22-dossier-open").click();
        await page.locator("[data-dossier-desk='"+desk+"']").click();
        assert.equal(await page.locator("#s22-dossier-next").isDisabled(),false);
        await page.locator("#s22-dossier-next").click();
      }
      for(const [i,val] of verdict.entries())await page.locator("[data-dossier-final='"+i+"']").selectOption(val);
      for(const [i,val] of [String(historyReason),"3","4"].entries())await page.locator("[data-dossier-reason='"+i+"']").selectOption(val);
      await page.locator("#s22-dossier-submit").click();
      assert.equal(await page.locator("#s22-dossier-notebook").isVisible(),false,"unrelated interest card cannot support practical effect");
      await page.locator("[data-dossier-reason='2']").selectOption("5");
      await page.locator("#s22-dossier-submit").click();
      assert(await page.locator("#s22-dossier-notebook").isVisible());
      const note=await page.locator("#s22-dossier-note").inputValue();
      assert(note.includes("問題：")&&note.includes("src-discern-l"+String(line).padStart(4,"0"))&&note.includes("七份已歸檔證據"));
    }
    assert((await page.locator("#s22-dossier-count").textContent()).includes("11／12"));
    await Promise.all([page.waitForNavigation({waitUntil:"domcontentloaded"}),page.locator("#s22-clear-journey").click()]);
    await page.waitForFunction(()=>document.documentElement.classList.contains("enhanced"));
    assert.equal(await page.locator("#s22-clues-stat").textContent(), "0 條");
    assert.equal(await page.locator("#s22-custom-claim").inputValue(),"");
    assert.equal(await page.locator(".audit-check:checked").count(),0);
    assert.equal(await page.locator("#hud-completion").textContent(),"練習 0／22");
    await shots(page, "s22-dark");

    // Library NFKC + 0-result + pills + 42 cards + return
    await go(page, "library");
    await page.locator("#source-search").fill("ＡＮ ３.６５");
    assert(await page.locator("[data-source]:not([hidden])").count() > 0);
    await page.locator("#source-search").fill("不存在之關鍵字XYZ");
    assert.equal(await page.locator("[data-source]:not([hidden])").count(), 0);
    assert((await page.locator("#source-count").textContent()).includes("找不到跟"));
    await page.locator("[data-filter='阿育王']").click();
    assert(await page.locator("[data-source]:not([hidden])").count() > 0);
    await page.locator("#clear-search").click();
    assert.equal(await page.locator("[data-source]:not([hidden])").count(), expectedSources);
    await shots(page, "library");
    await axe(page, "dark library");

    await go(page, "four");
    assert.equal(await page.locator("#evidence [data-report-table='T07']").count(),1,"T07 must be inside S08");
    // The source-library doorway belongs to the outer comparison, not its nested cases.
    const fourComparison = page.locator("#four details.story-more").filter({has: page.locator("p.small > a[href='#s-four']")});
    assert.equal(await fourComparison.count(),1,"S01 source-library comparison must be unique");
    if (!(await fourComparison.evaluate(el=>el.open))) await fourComparison.locator(":scope > summary").click();
    assert(await fourComparison.evaluate(el=>el.open),"S01 comparison must open");
    const witnessCases = page.locator("#s01-chinese-witness-check > details.story-more");
    assert.equal(await witnessCases.count(),3,"S01 must have three independent witness cases");
    for (const [index, question, evidence] of [
      [0,"第四位一定是單一上座","T0006 第四類原文為"],
      [1,"古代查證就是先排斥說錯的人","趣使其人入經承律"],
      [2,"同名《大般涅槃經》都在講四依","相同書名不是相同文本"]
    ]) {
      const dossier = witnessCases.nth(index);
      const summary = dossier.locator(":scope > summary");
      assert((await summary.textContent()).includes(question));
      if (await dossier.evaluate(el=>el.open)) await summary.click();
      assert.equal(await dossier.evaluate(el=>el.open),false);
      const answer = dossier.locator(":scope > p");
      assert.equal(await answer.isVisible(),false,"Closed witness answer must not be visible");
      await summary.click();
      assert(await answer.isVisible(),"Witness answer must become visible");
      assert((await answer.textContent()).includes(evidence));
      for (let other=0; other<await witnessCases.count(); other++) {
        if(other!==index) assert.equal(await witnessCases.nth(other).evaluate(el=>el.open),false,"Opening one witness must not open another");
      }
      if(index===2){
        assert.equal(await answer.locator("a[href='./history-research.html#e02']").count(),1);
        assert.equal(await answer.locator("a[href='./history-research.html#e04d']").count(),1);
        assert((await answer.textContent()).includes("T01.195c05–196a14") && (await answer.textContent()).includes("T12.401b25–401c18"));
      }
      await summary.click();
      assert.equal(await answer.isVisible(),false,"Witness answer must close");
      assert(await fourComparison.evaluate(el=>el.open),"Nested case must not close its parent");
    }
    const fourSourceDoor = fourComparison.locator(":scope > p.small > a[href='#s-four']");
    assert.equal(await fourSourceDoor.count(),1);
    await fourSourceDoor.click();
    await page.waitForFunction(() => !document.querySelector("#library").hidden);
    assert.equal(await page.locator("#source-back").getAttribute("href"), "#four");
    await page.locator("#source-back").click();
    await page.waitForFunction(() => !document.querySelector("#four").hidden);

    // Bad hash fallback
    await page.goto(base + "#nonexistent-hash");
    await page.waitForFunction(() => !document.querySelector("#route-notice").hidden && !document.querySelector("#top").hidden);

    // Font 16px shrink check + preset 24px/28px + dark->light check
    await page.locator(".settings summary").click();
    await page.locator("#fontDown").click();
    await page.locator("#fontDown").click();
    assert((await page.locator("#font-status").textContent()).includes("16px"));
    await inspect(page, "16px dark 390px top", 56);
    await page.locator("[data-fpreset='24']").click();
    assert((await page.locator("#font-status").textContent()).includes("24px"));
    await page.locator("[data-fpreset='28']").click();
    assert((await page.locator("#font-status").textContent()).includes("28px"));
    await page.locator(".settings summary").click();
    await go(page, "four");
    await shots(page, "station-dark-large");
    await axe(page, "dark large s01");

    await page.locator(".settings summary").click();
    await page.locator("#theme").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    await go(page, "library");
    await axe(page, "light library");

    // Reset to default dark 20px cleanly before matrix loop
    await page.locator(".settings summary").click();
    await page.locator("#theme-reset").click();
    await page.locator("[data-fpreset='20']").click();
    await page.locator(".settings summary").click();
  }

  // 4. Full Matrix Loop: matrixStations x 7 widths x 2 themes (dark default first) x 2 font scales (20px & 28px)
  await page.goto(base);
  await page.waitForFunction(() => document.documentElement.classList.contains("enhanced"));
  for (const theme of ["dark", "light"]) {
    const curTheme = await page.locator("html").getAttribute("data-theme");
    if (curTheme !== theme) {
      await page.locator(".settings summary").click();
      await page.locator("#theme").click();
      await page.locator(".settings summary").click();
    }
    for (const targetFont of ["20px", "28px"]) {
      const curStatus = await page.locator("#font-status").textContent();
      if (!curStatus.includes(targetFont)) {
        await page.locator(".settings summary").click();
        const btn = targetFont === "28px" ? "#fontUp" : "#fontDown";
        for (let k = 0; k < 4; k++) await page.locator(btn).click();
        assert((await page.locator("#font-status").textContent()).includes(targetFont));
        await page.locator(".settings summary").click();
      }
      for (const w of WIDTHS) {
        await page.setViewportSize({ width: w, height: 900 });
        const mh = w <= 430 ? 56 : 64;
        const targets = (batchEnv === "0" && theme === "dark" && targetFont === "28px")
          ? ["top", ...matrixStations, "library"]
          : matrixStations;
        for (const id of targets) {
          await go(page, id);
          await inspect(page, `${id} ${w}px ${targetFont} ${theme}`, mh);
          if (matrixStations.includes(id)) layoutCellsVerified++;
        }
      }
    }
  }
  console.log(`PASS layout matrix batch=${batchEnv}: ${layoutCellsVerified} station cells verified across 7 widths x 2 themes x 2 font scales`);

  // Ensure dark / 20px / 390px before zoom/print/research checks
  await page.setViewportSize({ width: 390, height: 844 });
  if ((await page.locator("html").getAttribute("data-theme")) !== "dark") {
    await page.locator(".settings summary").click();
    await page.locator("#theme-reset").click();
    await page.locator(".settings summary").click();
  }
  if (!(await page.locator("#font-status").textContent()).includes("20px")) {
    await page.locator(".settings summary").click();
    await page.locator("[data-fpreset='20']").click();
    await page.locator(".settings summary").click();
  }

  if (runFullInteractiveAndShots) {
    // Browser Zoom & Reflow Checks:
    // 1) CSS Reflow at 640px (1280px@200% equivalent) & 720px viewport (explicitly separated from CDP zoom)
    await page.setViewportSize({ width: 640, height: 900 });
    await go(page, "texts");
    await inspect(page, "css-reflow-640px-proxy texts", 64);
    await page.setViewportSize({ width: 720, height: 900 });
    await go(page, "lab");
    await inspect(page, "css-reflow-720px-proxy lab", 64);

    // 2) Real Chromium CDP 200% browser scale zoom (separate from viewport reflow)
    let pageScaleFactor2xCdp = "NOT_APPLICABLE_NO_CDP_ON_WEBKIT";
    if (engine === "chromium") {
      await page.setViewportSize({ width: 1280, height: 900 });
      const cdp = await context.newCDPSession(page);
      await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
      await go(page, "evidence");
      await inspect(page, "real-cdp-200pct-zoom evidence", 64);
      await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
      await cdp.detach();
      pageScaleFactor2xCdp = "PASS_CDP_PAGE_SCALE_2X_ONLY";
    }

    // 3) Dedicated visual captures across flagship stations (Desktop 1280 before/after + 28px dark) + representative animation video recording
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(base);
    await page.waitForFunction(() => document.documentElement.classList.contains("enhanced"));
    await page.screenshot({ path: `${output}/visual-audit/hero-desktop-dark.png`, fullPage: false });
    for (const [stId, fnBefore, fnAfter] of [
      ["four", async () => {}, async () => { await page.locator("[data-visitor='v3']").click(); await page.locator("[data-vaction='check']").click(); await page.locator("[data-s01case='caseA']").click(); await page.locator("#s01-ev-sutta summary").click(); await page.locator("#s01-ev-vinaya summary").click(); await page.locator("[data-s01judge='align']").click(); }],
      ["drum", async () => { await page.locator("#reset-drum").click(); }, async () => { await page.locator("#patch").click(); await page.locator("#patch").click(); await page.locator("#patch").click(); }],
      ["kalama", async () => {}, async () => { await page.locator("[data-kalama-npc='n8']").click(); await page.locator("#s04-flip-clue").click(); await page.locator("[data-assasa='a2']").click(); }],
      ["rahula", async () => { await page.locator("[data-basin='full']").click(); }, async () => { await page.locator("[data-basin='flipped']").click(); await page.locator("[data-mirror='during']").click(); }],
      ["evidence", async () => { await page.locator("[data-artifact='lumbini']").click(); }, async () => { await page.locator("[data-spot='line2_budha']").click(); await checkVisibleImgs(page, "visual lumbini"); }],
      ["transmission", async () => { await page.locator("#s09-reset").click(); }, async () => { await page.locator("[data-txmode='whisper']").click(); await page.locator("#s09-next-person").click(); await page.locator("#s09-next-person").click(); }],
      ["history", async () => { await page.locator("[data-era='0']").click(); }, async () => { await page.locator("#s10-slider").fill("10"); await page.locator("#s10-slider").dispatchEvent("input"); }],
      ["branches", async () => { await page.locator("#s11-reset").click(); }, async () => { await page.locator("[data-jigsaw='han']").click(); }],
      ["mahayana", async () => {}, async () => { await page.locator(".tree-node[data-mahac='sunyata']").click(); }],
      ["texts", async () => { await page.locator("[data-heartseg='seg1']").click(); }, async () => { await page.locator("#s14-next-clue").click(); await page.locator("[data-heartseg='seg3']").click(); await page.locator("[data-heart='nattier']").click(); }],
      ["chan", async () => { await page.locator("#s16-reset").click(); }, async () => { await page.locator("[data-s16target='A']").click(); await page.locator("[data-chan='baolin']").click(); await page.locator("[data-s16target='B']").click(); await page.locator("[data-chan='dafan']").click(); }],
      ["tibet", async () => {}, async () => { await page.locator("[data-tibet-item='tb4']").click(); await page.locator("[data-tarch='has_arch']").click(); await page.locator("[data-tfaith='faith_present']").click(); await page.locator("#s17-peel-toggle").click(); }],
      ["politics", async () => { await page.locator("#s18-reset").click(); }, async () => { await page.locator("[data-pol='war']").check(); await page.locator("[data-pol='copy']").check(); }],
      ["women", async () => { await page.locator("[data-wrelay='early']").first().click(); }, async () => { await page.locator("[data-wrelay='bhutan']").first().click(); }]
    ]) {
      await go(page, stId);
      await fnBefore();
      await inspect(page, `desktop-1280-before ${stId}`, 64);
      await page.locator(`#${stId} .play`).first().evaluate(el => el.scrollIntoView({ block: "start" }));
      await page.screenshot({ path: `${output}/visual-audit/${stId}-desktop-before.png`, fullPage: false });
      await fnAfter();
      await inspect(page, `desktop-1280-after ${stId}`, 64);
      await page.locator(`#${stId} .play`).first().evaluate(el => el.scrollIntoView({ block: "start" }));
      await page.screenshot({ path: `${output}/visual-audit/${stId}-desktop-after.png`, fullPage: false });
    }
    // Real 390x844 Mobile Curated Adventure End-to-End Video Recording (Home -> 7 Curated Stops -> Settlement Preview PNG)
    const vidCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: "zh-TW",
      recordVideo: { dir: `${output}/videos`, size: { width: 390, height: 844 } }
    });
    const vp = await vidCtx.newPage();
    await vp.goto(base);
    await vp.waitForFunction(() => document.documentElement.classList.contains("enhanced"));
    await vp.waitForTimeout(450);
    await vp.locator("#start-curated").click();
    await vp.waitForFunction(()=>!document.querySelector("#four").hidden);
    const verifyCurated = async (n,station) => {
      assert.equal(await vp.locator("#hud-completion").textContent(),"練習 "+n+"／7","curated full-practice counter");
      assert.equal(await vp.locator("#hud-track-fill").evaluate(el=>el.style.width),Math.round(n/7*100)+"%");
      if(station)assert.equal(await vp.locator('[data-practice="'+station+'"]').getAttribute("data-completed"),"true");
    };
    const advanceCurated = async id => {await vp.locator("#sticky-next-btn").click();await vp.waitForFunction(k=>!document.getElementById(k).hidden,id);};
    await verifyCurated(0);
    await vp.locator("[data-visitor='v2']").click();
    await vp.locator("[data-vaction='check']").click();
    await vp.locator("[data-s01case='caseA']").click();
    await vp.locator("#s01-ev-sutta summary").click();
    await vp.locator("#s01-ev-vinaya summary").click();
    await vp.locator("[data-s01judge='align']").click();
    await verifyCurated(1,"01");
    await advanceCurated("kalama");
    for(const k of ["n8","n7"]){
      await vp.locator("[data-kalama-npc='"+k+"']").click();
      await vp.locator("#s04-flip-clue").click();
      await vp.locator("#s04-weigh-harm").click();
      await vp.locator("[data-s04-decision='rush']").click();
      await vp.locator("[data-s04-decision='verify']").click();
      await vp.locator("#s04-pin-hold").click();
    }
    await vp.locator("#s04-board-compare").click();
    await verifyCurated(2,"04");
    await advanceCurated("evidence");
    await vp.locator("[data-spot='line2_budha']").click();
    await verifyCurated(2); // A single stone-inscription clue is not the full comparison.
    await vp.locator("#s08-snapshot-a").click();
    await vp.locator("[data-artifact='bhabra']").click();
    await vp.locator("#s08-snapshot-b").click();
    await vp.locator("#s08-snapshot-compare").click();
    await verifyCurated(2);
    await vp.locator("#s08-title-case").selectOption("0");
    await vp.locator("#s08-title-verdict").selectOption("disputed");
    await vp.locator("#s08-title-check").click();
    await vp.locator("#s08-title-case").selectOption("6");
    await vp.locator("#s08-title-verdict").selectOption("candidate");
    await vp.locator("#s08-title-check").click();
    await vp.locator("#s08-pair-0").selectOption("bounded");
    await vp.locator("#s08-pair-1").selectOption("bounded");
    await vp.locator("#s08-finish").click();
    await verifyCurated(3,"08"); // Must count actual route station 08, not 07.
    await advanceCurated("transmission");
    for(const mode of ["whisper","chorus"]){
      await vp.locator("[data-txmode='"+mode+"']").click();
      for(let k=0;k<4;k++)await vp.locator("#s09-next-person").click();
    }
    await vp.locator("#s09-compare-btn").click();
    await verifyCurated(3);
    await vp.locator("[data-s09-fragment='reflection']").click();
    await vp.locator("[data-s09-archive='separate']").click();
    await vp.locator("#s09-submit").click();
    await verifyCurated(4,"09");
    await advanceCurated("history");
    await vp.locator("#s10-snapshot-a").click();
    await vp.locator("#s10-slider").fill("10");
    await vp.locator("#s10-slider").dispatchEvent("input");
    await vp.locator("#s10-snapshot-b").click();
    await vp.locator("#s10-snapshot-compare").click();
    await verifyCurated(4);
    await vp.locator("#s10-case-source").selectOption("edict");
    await vp.locator("#s10-case-route").selectOption("separate");
    await vp.locator("#s10-case-submit").click();
    await verifyCurated(5,"10");
    await advanceCurated("texts");
    for(let k=0;k<3;k++)await vp.locator("#s14-next-clue").click();
    await verifyCurated(5);
    await vp.locator("[data-s14-evidence='1']").click();
    await vp.locator("[data-s14-judgment='bounded']").click();
    await vp.locator("#s14-submit-dossier").click();
    await verifyCurated(6,"14");
    await advanceCurated("chan");
    await vp.locator("[data-s16target='A']").click();
    await vp.locator("[data-chan='baolin']").click();
    await vp.locator("[data-s16flip='a']").click();
    await vp.locator("[data-s16target='B']").click();
    await vp.locator("[data-chan='tiansheng']").click();
    await vp.locator("[data-s16flip='b']").click();
    await verifyCurated(6);
    await vp.locator("[data-s16-mark='a:0:unknown']").click();
    await vp.locator("[data-s16-mark='b:0:2']").click();
    await vp.locator("[data-s16-limit='bounded']").click();
    await vp.locator("#s16-submit-comparison").click();
    await verifyCurated(7,"16");
    await advanceCurated("lab");
    await verifyCurated(7);
    const recorded=await vp.evaluate(()=>JSON.parse(localStorage.getItem("dhamma-history-stats")));
    assert.deepEqual([...recorded.completed].sort(),["01","04","08","09","10","14","16"]);
    assert((await vp.locator("#s22-persona-sub").textContent()).includes("完整練習 7／22"));
    await vp.locator("#download-license-png").click();
    await vp.waitForFunction(()=>!document.querySelector("#license-preview").hidden);
    await vp.locator("#license-preview").scrollIntoViewIfNeeded();
    await vp.screenshot({path:`${output}/visual-audit/s22-curated-seven-complete.png`,fullPage:false});
    await vp.waitForTimeout(1800);
    await vidCtx.close();

    // Dark + 28px spot captures on key upgraded stations (incl. S20 dark map 28px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator(".settings summary").click();
    await page.locator("#theme-reset").click();
    await page.locator("[data-fpreset='28']").click();
    await page.locator(".settings summary").click();
    for (const stId of ["four", "kalama", "rahula", "history", "texts", "chan", "women"]) {
      await go(page, stId);
      await inspect(page, `dark-28px-390 ${stId}`, 56);
      await page.screenshot({ path: `${output}/visual-audit/${stId}-dark-28px.png`, fullPage: false });
    }
    // Restore default dark 20px
    await page.locator(".settings summary").click();
    await page.locator("[data-fpreset='20']").click();
    await page.locator(".settings summary").click();
    console.log("ZOOM_CHECK_STATUS", JSON.stringify({ engine, cssReflow640px_1280at200pct: "PASS", cssReflow720px: "PASS", pageScaleFactor2x_CDP: pageScaleFactor2xCdp }));

    // Resume bookmark
    await go(page, "china");
    await page.goto(base);
    await page.waitForFunction(() => !document.querySelector("#resume").hidden);
    assert.equal(await page.locator("#resume-link").getAttribute("href"), "#china");
    await page.locator("#resume-link").click();
    await page.waitForFunction(() => !document.querySelector("#china").hidden);

    // All + Print
    await go(page, "all");
    assert.equal(await page.locator("[data-station]:not([hidden])").count(), 22);
    await page.emulateMedia({ media: "print" });
    await go(page, "four");
    assert.equal(await page.locator("#china").evaluate(e => getComputedStyle(e).display), "block");
    await page.emulateMedia({ media: "screen" });

    // Forced-colors + reduced-motion smoke check
    await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
    await go(page, "drum");
    await page.emulateMedia({ reducedMotion: "no-preference", forcedColors: "none" });

    // Research companion page checks (Default dark, wide 1440px, A01-A10 workbench, 22-chapter table, 42 sources, 95 URLs)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(resUrl);
    await page.waitForFunction(() => document.documentElement.classList.contains("enhanced"));
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark", "Research page MUST default to dark mode");
    const containerW = await page.locator("#four-authority .container").evaluate(el => el.getBoundingClientRect().width);
    assert(containerW >= 1280, `Research wide container expected >=1280px, got ${containerW}`);
    assert.equal(await page.locator("#four-authority [id^='four-unit-A']").count(), 10, "Research #four-authority must render all 10 units A01-A10");
    assert.equal(await page.locator("#chapter-recovery tbody tr").count(), 22, "Research #chapter-recovery must cover all 22 chapters");
    assert.equal(await page.locator("#source-restoration tr[data-input-unit]").count(),366);
    await page.goto(resUrl+"#src-discern-l0022");
    await page.waitForFunction(()=>document.querySelector("#src-discern-ch01").open);
    assert.equal(await page.locator("#src-discern-l0022").isVisible(),true);
    // A verified original-source unit exposes its own sources, even when a prior filter hides them.
    await page.goto(resUrl+"#src-discern-l0400");
    await page.waitForFunction(()=>document.querySelector("#src-discern-ch10").open);
    await page.locator('#src-discern-ch10 details.unit-audit summary').click();
    const rahulaAudit=page.locator('[data-reviewed-unit="SRC-DISCERN-L0400"]');
    assert.deepEqual(await rahulaAudit.locator("a[data-unit-evidence]").evaluateAll(as=>as.map(a=>[a.dataset.unitEvidence,a.getAttribute("href")])),[["E08","#e08"],["E11","#e11"]]);
    await page.locator("#res-search").fill("SF 245");
    assert.equal(await page.locator("#e08").isHidden(),true);
    await rahulaAudit.locator('a[data-unit-evidence="E08"]').click();
    await page.waitForFunction(()=>location.hash==="#e08" && document.activeElement?.id==="e08" && !document.getElementById("e08").hidden);
    assert.equal(await page.locator("#res-search").inputValue(),"");
    await page.goBack();
    await page.waitForFunction(()=>location.hash==="#src-discern-l0400" && document.querySelector("#src-discern-ch10").open && document.activeElement?.id==="src-discern-l0400");
    assert.equal(await page.locator("#src-discern-l0400").isVisible(),true);
    // Revisit the same source fragment after closing the chapter; keyboard activation must reopen and focus it.
    await page.goto(resUrl+"#src-discern-ch10");
    await page.waitForFunction(()=>document.activeElement?.id==="src-discern-ch10");
    await page.locator("#src-discern-ch10 > summary").click();
    assert.equal(await page.locator("#src-discern-ch10").evaluate(e=>e.open),false);
    const sourceTocLink=page.locator('nav[aria-label="原稿章節目錄"] a[href="#src-discern-ch10"]');
    const sourceTocDetails=sourceTocLink.locator("xpath=ancestor::details[1]");
    if(!await sourceTocDetails.evaluate(e=>e.open))await sourceTocDetails.locator("summary").click();
    await sourceTocLink.focus();
    await sourceTocLink.press("Enter");
    await page.waitForFunction(()=>document.querySelector("#src-discern-ch10").open && document.activeElement?.id==="src-discern-ch10");
    // Shared chapter: station 03 must not be silently redirected to station 22.
    await go(page,"teacher");
    const originLink=page.locator("#teacher .source-restoration-door a").filter({hasText:"實際用這套方法檢驗現代常見的佛教說法"});
    assert.equal(await originLink.count(),1);
    assert.equal(await originLink.getAttribute("href"),"./history-research.html?from=teacher#src-discern-ch09");
    await originLink.click();
    await page.waitForFunction(()=>document.querySelector("#src-discern-ch09").open);
    assert.equal(await page.locator("#src-discern-ch09 [data-source-origin-return]").getAttribute("href"),"./history.html#teacher");
    assert.equal(await page.locator("#src-discern-ch09 a[href='./history.html#lab']").count(),1,"canonical related-station link must remain");
    await page.locator("#src-discern-ch09 [data-source-origin-return]").click();
    await page.waitForFunction(()=>!document.querySelector("#teacher").hidden);
    await page.goto(resUrl+"?from=invalid#src-discern-ch09");
    assert.equal(await page.locator("[data-source-origin-return]").count(),0,"unknown origin must not generate a return route");
    await page.goto(resUrl);
    // Witness toggle + Term highlighter on #four-authority A06
    await page.locator("[data-pw-term='saṅgho']").click();
    assert(await page.locator("#four-authority mark.pw-term-hit").count() >= 1, "Term highlight must mark Pāli saṅgho matches");
    await page.locator("[data-pw-term='持律儀者']").click();
    assert(await page.locator("#four-authority mark.pw-term-hit").count() >= 1, "Term highlight must mark DA 2 verbatim 持律儀者");
    await page.locator("[data-pw-witness='da2-lzh']").click();
    assert.equal(await page.locator("[data-pw-col='da2-lzh']").first().isHidden(), true, "Witness toggle must hide active witness column");
    await page.locator("[data-pw-witness='da2-lzh']").click();
    assert.equal(await page.locator("[data-pw-col='da2-lzh']").first().isHidden(), false, "Witness toggle must show witness column again");
    await page.locator("[data-pw-witness='sf245-sa']").click();
    assert.equal(await page.locator("[data-pw-col='sf245-sa']").first().isHidden(), false, "Witness toggle must open optional SF 245 column");
    await page.locator("#four-unit-A06").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/visual-audit/research-dark-1440.png`, fullPage: false });
    const unitClaimTargets=await page.locator("#s01-parallel-workbench .pw-unit-labels .claim-tag").evaluateAll(links=>links.map(a=>{const r=a.getBoundingClientRect();return {href:a.getAttribute("href"),width:r.width,height:r.height};}));
    assert.equal(unitClaimTargets.length,10,"S01 all ten claim targets present");
    assert(unitClaimTargets.every(t=>t.width>=48 && t.height>=48),"S01 claim target below 48px: "+JSON.stringify(unitClaimTargets));
    await axe(page, "research dark 1440");

    await page.setViewportSize({ width: 390, height: 844 });
    await inspect(page, "research dark 390px", 56);
    await checkVisibleImgs(page, "research gallery dark");
    await page.locator("#four-unit-A06").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/visual-audit/research-dark-390.png`, fullPage: false });
    await shots(page, "research-dark");

    await page.goto(resUrl + "#c14-002");
    assert((await page.locator("#c14-002").textContent()).includes("T0223"));
    await page.goto(resUrl + "#legacy-urls");
    assert.equal(await page.locator("#legacy-urls tbody tr").count(), 95);
    await page.locator("#res-search").fill("SF 245");
    assert.equal(await page.locator("[data-evidence-card]:not([hidden])").count(), 1);
    // Matching citation must preserve the reader's filter.
    await page.locator("#c01-001 a.claim-tag[href='#e04']").click();
    await page.waitForFunction(() => location.hash === "#e04" && document.activeElement?.id === "e04");
    assert.equal(await page.locator("#res-search").inputValue(), "SF 245");
    assert.equal(await page.locator("#e04").isVisible(), true);
    assert.equal(await page.locator("[data-evidence-card]:not([hidden])").count(), 1);
    const matchingCitation=page.locator("#c01-001 a.claim-tag[href='#e04']");
    await matchingCitation.focus();
    await matchingCitation.press("Enter");
    await page.waitForFunction(()=>document.activeElement?.id==="e04");
    assert.equal(await page.locator("#res-search").inputValue(),"SF 245");
    assert.equal(await page.locator("[data-evidence-card]:not([hidden])").count(),1);
    // A hidden citation must remain reachable even with all filters active.
    await page.locator("#res-type").selectOption("R");
    await page.locator("#res-access").selectOption("CATALOG_ONLY");
    assert.equal(await page.locator("#e01").isHidden(), true);
    await page.locator("#c01-001 a.claim-tag[href='#e01']").click();
    await page.waitForFunction(() => location.hash === "#e01" && document.activeElement?.id === "e01");
    assert.equal(await page.locator("#e01").isVisible(), true);
    for (const selector of ["#res-search", "#res-type", "#res-access"]) assert.equal(await page.locator(selector).inputValue(), "");
    assert.equal(await page.locator("[data-evidence-card]:not([hidden])").count(), expectedSources);
    assert((await page.locator("#res-filter-status").textContent()).includes("E01"));
    // Clicking the very same fragment after filtering it out again must work.
    await page.locator("#res-search").fill("SF 245");
    assert.equal(await page.locator("#e01").isHidden(), true);
    await page.locator("#c01-001 a.claim-tag[href='#e01']").click();
    await page.waitForFunction(() => document.activeElement?.id === "e01" && !document.getElementById("e01").hidden);
    assert.equal(await page.locator("#res-search").inputValue(), "");
    // Unrelated hash navigation must not reset a filter.
    await page.locator("#res-search").fill("SF 245");
    await page.evaluate(() => { location.hash = "#c01-001"; });
    await page.waitForFunction(() => location.hash === "#c01-001");
    assert.equal(await page.locator("#res-search").inputValue(), "SF 245");
    await page.locator("#res-clear").click();
    assert.equal(await page.locator("[data-evidence-card]:not([hidden])").count(), expectedSources);
    // Every registered material tag must be selectable; compound tags match by token.
    const materialTags=await page.locator("[data-evidence-card]").evaluateAll(cards=>cards.flatMap(c=>c.dataset.type.split("/")));
    const materialOptions=await page.locator("#res-type option").evaluateAll(options=>options.map(o=>o.value).filter(Boolean));
    assert.deepEqual(materialOptions,["P1","P2","P3","P4","P5","A","R","H","E"]);
    assert([...new Set(materialTags)].every(tag=>materialOptions.includes(tag)),"Evidence type lacks filter option");
    for(const tag of materialOptions){
      await page.locator("#res-type").selectOption(tag);
      const visibleTypes=await page.locator("[data-evidence-card]:not([hidden])").evaluateAll(cards=>cards.map(c=>c.dataset.type));
      assert.equal(visibleTypes.length,materialTags.filter(t=>t===tag).length,"Filtered evidence count differs for "+tag);
      assert(visibleTypes.every(t=>t.split("/").includes(tag)),"Unexpected evidence type for "+tag);
    }
    await page.locator("#res-clear").click();
    assert.equal(await page.locator("[data-evidence-card]:not([hidden])").count(), expectedSources);
    assert((await page.locator(".hero .lead").textContent()).includes("項研究命題"));
    // Each registered related URL remains directly reachable on its own card, even without JavaScript.
    const actualExtraLinks = await page.locator("[data-evidence-card]").evaluateAll(cards=>cards.map(card=>({id:card.id, urls:[...card.querySelectorAll("a[data-extra-source]")].map(a=>a.getAttribute("href"))})));
    const expectedExtraLinks = EVIDENCE_ITEMS.map(item=>({id:item.id.toLowerCase(), urls:[...new Set(item.extraUrls || [])].filter(url=>url!==item.url && url!==item.altUrl)}));
    assert.deepEqual(actualExtraLinks,expectedExtraLinks,"Registered source link missing, duplicated or assigned to another card");
    const extraPanel = page.locator("#e02 details.source-extra");
    assert.equal(await extraPanel.getAttribute("open"),null);
    await extraPanel.locator("summary").click();
    assert.equal(await extraPanel.locator("a[data-extra-source]:visible").count(),expectedExtraLinks.find(e=>e.id==="e02").urls.length);
    assert.equal(await extraPanel.locator("a[data-extra-source][href*=\"T01n0006.xml\"]").count(),1);
    await extraPanel.locator("summary").click();
    await page.locator("#copy-bib").click();
    assert((await page.locator("#bib-copy-status").textContent()).includes(`${expectedSources} 筆`));
    const copiedBib = await page.locator("#bib-output").inputValue();
    for (const item of EVIDENCE_ITEMS) {
      const start = copiedBib.indexOf(item.id+". ");
      assert(start>=0,"Copied bibliography missing "+item.id);
      const entry = copiedBib.slice(start).split(/\n(?=E[0-9A-Z]+\. )/)[0];
      for (const url of new Set([item.altUrl,...(item.extraUrls||[])].filter(Boolean))) {
        assert(entry.includes(url),"Copied bibliography lost source URL for "+item.id+": "+url);
      }
    }
    await page.locator(".settings summary").click();
    await page.locator("#theme").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    await shots(page, "research-light");
    await axe(page, "research light");

    // Open real registered extra URLs at minimum width / maximum font in both themes.
    await page.setViewportSize({ width: 320, height: 900 });
    for (const theme of ["light", "dark"]) {
      if (await page.locator(".settings").getAttribute("open") === null) await page.locator(".settings summary").click();
      if (await page.locator("html").getAttribute("data-theme") !== theme) await page.locator("#theme").click();
      await page.locator("[data-fpreset='28']").click();
      if (await page.locator(".settings").getAttribute("open") !== null) await page.locator(".settings summary").click();
      assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
      assert.equal(await page.locator("html").getAttribute("data-font-scale"), "large");
      const summary = extraPanel.locator("summary");
      assert.equal(await extraPanel.getAttribute("open"), null);
      await summary.focus();
      await summary.press("Enter");
      assert.notEqual(await extraPanel.getAttribute("open"), null);
      const targets = await extraPanel.locator("a[data-extra-source]").evaluateAll(links => {
        const vw = document.documentElement.clientWidth;
        return links.map(a => {
          const r = a.getBoundingClientRect();
          return {width:r.width,height:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom,vw};
        });
      });
      assert.equal(targets.length, expectedExtraLinks.find(e => e.id === "e02").urls.length);
      assert(targets.every(t => t.width >= 48 && t.height >= 48 && t.left >= -1 && t.right <= t.vw + 1),
        "Additional source target is too small or clipped: " + theme + " " + JSON.stringify(targets));
      assert(targets.every((t,i) => i === 0 || t.top - targets[i-1].bottom >= 7.9),
        "Additional source targets lack 8px spacing");
      await extraPanel.scrollIntoViewIfNeeded();
      await page.screenshot({path:`${output}/visual-audit/research-extra-${theme}-320-28.png`,fullPage:false});
      await summary.press("Enter");
      assert.equal(await extraPanel.getAttribute("open"), null);
    }
    await page.setViewportSize({ width: 390, height: 844 });

    // Broken image fallback + StorageDenied defaults to dark context
    const secCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "zh-TW" });
    await secCtx.addInitScript(() => {
      const boom = () => { throw new DOMException("blocked", "SecurityError"); };
      Object.defineProperty(window, "localStorage", { get() { return { getItem: boom, setItem: boom, removeItem: boom }; } });
    });
    const secPage = await secCtx.newPage();
    secPage.on("pageerror", e => { errors.push("storage-ctx: " + e); });
    await secPage.route("**/img01-rummindei-inscription.jpg", route => route.abort());
    await secPage.goto(base + "#evidence");
    await secPage.waitForFunction(() => !document.querySelector("#evidence").hidden);
    await secPage.locator("#viewer-stage").scrollIntoViewIfNeeded();
    await secPage.waitForFunction(() => !document.querySelector("#viewer-fallback").hidden);
    assert.equal(await secPage.locator("html").getAttribute("data-theme"), "dark", "StorageDenied context MUST stay dark default");
    await secPage.locator(".settings summary").click();
    await secPage.locator("#theme").click();
    assert.equal(await secPage.locator("html").getAttribute("data-theme"), "light");
    await secCtx.close();

    // No-JS context on both HTML pages (MUST default dark & expose all 22 chapters without games)
    const no = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const np = await no.newPage();
    await np.goto(base);
    assert.equal(await np.locator("html").getAttribute("data-theme"), "dark", "No-JS public page MUST default dark");
    assert.equal(await np.locator("[data-station]").count(), 22);
    assert.equal(await np.locator("[data-source]").count(), expectedSources);
    assert.equal(await np.locator("[data-station][hidden]").count(), 0);
    await np.locator("#act-3 summary").click();
    assert(await np.locator("#act-3 a[href='#china']").isVisible());
    await np.screenshot({ path: `${output}/visual-audit/nojs-dark-390.png`, fullPage: false });
    await np.goto(resUrl);
    assert.equal(await np.locator("html").getAttribute("data-theme"), "dark", "No-JS research page MUST default dark");
    assert.equal(await np.locator("[data-evidence-card]").count(), expectedSources);
    await np.setViewportSize({ width: 320, height: 844 });
    const noJsExtra = np.locator("#e02 details.source-extra");
    await noJsExtra.locator("summary").click();
    const noJsLinks = await noJsExtra.locator("a[data-extra-source]").evaluateAll(links =>
      links.map(a => ({url:a.getAttribute("href"),height:a.getBoundingClientRect().height})));
    assert.deepEqual(noJsLinks.map(a=>a.url), expectedExtraLinks.find(e=>e.id==="e02").urls);
    assert(noJsLinks.every(a=>a.height>=48), "No-JS extra URL target below 48px");
    await noJsExtra.locator("summary").click();
    assert.equal(await noJsExtra.getAttribute("open"),null);
    // Native links remain operable without JS at narrow width.
    await np.locator("#src-discern-ch10 > summary").click();
    await np.locator("#src-discern-ch10 details.unit-audit summary").click();
    const auditSources=np.locator('[data-reviewed-unit="SRC-DISCERN-L0400"] a[data-unit-evidence]');
    const auditRects=await auditSources.evaluateAll(as=>as.map(a=>({id:a.dataset.unitEvidence,width:a.getBoundingClientRect().width,height:a.getBoundingClientRect().height})));
    assert.deepEqual(auditRects.map(a=>a.id),["E08","E11"]);
    assert(auditRects.every(a=>a.width>=48&&a.height>=48),"No-JS original-unit source link below 48px");
    await auditSources.filter({hasText:"E11"}).click();
    assert.equal(await np.evaluate(()=>location.hash),"#e11");
    assert.equal(await np.locator("#e11").isVisible(),true);
    await no.close();
  }

  assert.deepEqual(errors, [], "uncaught page errors");
  console.log("HISTORY_QA_SUMMARY " + JSON.stringify({
    engine,
    batch: batchEnv,
    failures: 0,
    stations: 22,
    layoutCellsVerified,
    sourceGroups: expectedSources,
    researchClaims: expectedClaims,
    coverageRows: covResult.totalRows,
    coverageStates: covResult.stateCounts,
    legacyUrlsAudited: legacyResult.total,
    legacyUrlDispositions: legacyResult.counts,
    perfSummary,
    interactionLatencies
  }));
} finally {
  if (context) {
    await context.tracing.stop({ path: output + "/trace.zip" }).catch(() => {});
    await context.close();
  }
  await browser.close();
  if (server) server.close();
}
