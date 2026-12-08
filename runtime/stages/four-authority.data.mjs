// Pure data for the four-authority stage: abstract pattern strips, labels and the
// scripture-derived strings. Every string marked (registry) is a literal snippet of a
// registry field of claim C01-001-R9-01 or its evidence (the scene test checks this).
// Everything else is modern adaptation, shown under the 「現代改編／示意」 label.
const fz = Object.freeze;

// Claimed source tags. Literal snippets of the claim `story` (registry).
export const SOURCES = fz(["buddha", "sangha", "elders", "elder"]);
export const SOURCE_LABEL = fz({
  buddha: "親聞佛陀",
  sangha: "親聞某處僧團",
  elders: "親聞多位通達經律者",
  elder: "親聞一位通達經律者",
});
// Witness-specific wording for the third and fourth source (claim `differences`, registry).
export const SOURCE_NOTE = fz({
  pali: fz({ elders: "明稱長老、持法、持律、持本母等", elder: "明稱長老、持法、持律、持本母等" }),
  da2: fz({ elders: "眾多／一比丘持法、持律、持律儀者", elder: "眾多／一比丘持法、持律、持律儀者" }),
});

export const SHELF_LABEL = fz({ jing: "經", lu: "律", fa: "法" });

// Witness arrangements. Pali (DN 16 + AN 4.180, ONE tradition family) checks against 經、律;
// DA 2 checks against 經、律、法. They are never merged and never counted as two families.
export const WITNESSES = fz(["pali", "da2"]);
export const WITNESS = fz({
  pali: fz({
    id: "pali",
    shelves: fz(["jing", "lu"]),
    toggleLabel: "DN 16 與 AN 4.180",
    evidence: fz([
      fz({ id: "E01-DN16-F", title: "《長部》DN 16〈大般涅槃經〉Mahāparinibbānasutta", locator: "DN 16:4.7–4.11；4.8.4–12 為聽取及兩種判斷" }),
      fz({ id: "E01-AN4.180-F", title: "《增支部》AN 4.180〈四大教法經〉Mahāpadesasutta", locator: "AN 4.180:1–9；2.5–10、3.4–9 為第一種來源的反面及正面處置" }),
    ]),
    independence: "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派",
  }),
  da2: fz({
    id: "da2",
    shelves: fz(["jing", "lu", "fa"]),
    toggleLabel: "《長阿含經》第2經",
    evidence: fz([
      fz({ id: "E02-DA2-F", title: "《長阿含經》第2經〈遊行經〉", locator: "T01 no.1, 17c01–18a22；17c03–14、14–26、26–18a09、18a09–22 四類" }),
    ]),
    independence: "與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者，形成順序仍有待查。",
  }),
});

// Literal registry snippet shown beside the third tray (claim `limitations`).
export const TRAY_LIMIT = "證據不足暫存、不發布冒稱原話的現代教學第三路是本作品設計，不是兩經另列的第三種處置";
export const TRAY_LABEL = "暫存（本作品設計）";

// ---- Abstract pattern strips (示意模型). A cell is a glyph id 0..5 (shape + colour). ----
export const GLYPHS = 6;
// Reference strips on the shelves.
export const SHELVES = fz({
  jing: fz([0, 3, 1, 4]),
  lu: fz([2, 5, 0, 3]),
  fa: fz([4, 1, 5, 2]),
});
const clone = (s, at, to) => s.map((v, i) => (i === at ? to : v));
// Five travellers (the fifth matches 經 and 律 but not 法). Whether a scroll matches is a property of its strips alone; the claimed
// source is only a tag and is assigned independently of the strips.
export const SCROLLS = fz([
  fz({ jing: SHELVES.jing, lu: SHELVES.lu, fa: SHELVES.fa }), // matches every shelf
  fz({ jing: SHELVES.jing, lu: fz(clone(SHELVES.lu, 2, 4)), fa: SHELVES.fa }), // 律 differs at cell 3
  fz({ jing: SHELVES.jing, lu: SHELVES.lu, fa: SHELVES.fa }), // matches every shelf
  fz({ jing: fz(clone(SHELVES.jing, 0, 5)), lu: SHELVES.lu, fa: SHELVES.fa }), // 經 differs at cell 1
  fz({ jing: SHELVES.jing, lu: SHELVES.lu, fa: fz(clone(SHELVES.fa, 3, 0)) }), // 經、律 match, 法 differs at cell 4
]);
// Initial claimed tags, deliberately not aligned with match/non-match.
export const DEFAULT_CLAIMS = fz(["sangha", "buddha", "elder", "elders", "sangha"]);

// Traveller look index per scroll (art lives in the view).
export const LOOKS = fz(["young-man", "elder-woman", "bearded-man", "girl", "porter-woman"]);

// Short locators for the arrangement toggle (literal prefixes of the registry locators).
export const LOCATOR_SHORT = fz({ pali: "DN 16:4.7–4.11 ／ AN 4.180:1–9", da2: "T01 no.1, 17c01–18a22" });

// Modern adaptation shown under 「現代改編／示意」: what 相應 is checked against, and what the strips are.
export const NOTE_CHECK = "示意：相應與否，是拿來和經、律本身核對（漢譯《長阿含經》另列法）；架上的圖樣條只是示意，不是經文。";
// Shown when a scroll's verdict differs between the two shelf arrangements (modern, labelled 示意).
export const DIFF_NOTE = "示意：這一卷的「法」那一條對不上。在只有經、律的排架上它對得上；在經、律、法三層的排架上它會被輕輕放到一旁。這是模型在展示「不把漢譯的法抹去」，不是說經文對同一句話下了不同的判決。";
