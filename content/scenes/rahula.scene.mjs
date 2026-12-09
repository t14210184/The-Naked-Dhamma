// AGY-NOTE: 已依 X-1 校對報告（content/reviews/x1-ma14-water-vessel.md）及 scripts/data 不得改動之裁決更正：MN 61／MA 14 水器四詞取自 scripts/data/parallel-alignments.mjs EXTRA_PARALLELS rahula-reflection 原文（w1.original／w2.original）；T1442 四詞取自登錄摘要 E08B-T1442 support（非經文逐字）；T1442 顯示卷25（登錄書目作卷24，依X-1勘誤）。
// Scene data for "rahula" (claim C05-001-R9-01). Data only.
// quotes / claimQuotes / closing.limits are literal copies of registry fields; witnessInfo
// locators and MN61/MA14 titles likewise, except the T1442 title display (vol-25 erratum).
// (checked by tests/v2/rahula/scene.test.mjs). Everything else is 現代改編／示意 text.
export default {
  id: "rahula",
  draft: true, // R11: validated and scanned by build-v2, not yet published (see runtime/R11_HANDOFF.md §4.2)
  title: "羅睺羅：水器與明鏡",
  claim: "C05-001-R9-01",
  witnessesShown: ["E08-MN61", "E08-MA14", "E08B-T1442"],
  invite: "一個洗腳後的水器，一面可以舉起來的鏡子。按「傾」看水器一步步倒空，再舉鏡子「照」，在事前、進行中、事後各看一眼。",
  verbLabel: "傾　照",
  labels: ["示意模型", "藝術重建", "現代改編／示意"],
  // No-JS storyboard captions (all 現代改編／示意). Literal registry words sit inside 「」.
  staticFrames: [
    { caption: "現代改編／示意　第一格：水器擺在水盆旁。佛陀只以雙手出現，不畫臉。羅睺羅的紙偶坐在一旁看著。" },
    { caption: "現代改編／示意　第二格：《中部》MN 61 這一本的水器次序（原文，巴利；mn61:3.1–6.4；字面示意：置留、棄去、倒覆、翻起）是「ṭhapetvā、chaḍḍetvā、nikkujjitvā、ukkujjitvā」。" },
    { caption: "現代改編／示意　第三格：《中阿含經》第14經這一本的水器次序（原文；T01, no. 26, 436a19–436b12）是「瀉留少水、盡瀉棄、覆著地、發令仰」。" },
    { caption: "現代改編／示意　第四格：《根本說一切有部毘奈耶》卷25（登錄書目作卷24，依X-1勘誤）這一本的次序（證據 E08B-T1442 support 欄登錄摘要，非經文逐字；T23 no.1442, 760b16–761b17）是「留少水、瀉盡、傾側、覆地」，另有證據 E08B-T1442 support 欄登錄摘要，非經文逐字：「故意指錯路的個別緣起」，不與前兩本併成一串。" },
    { caption: "現代改編／示意　第五格：王象的比喻不在遊戲裡操作；它留在下方〈經文說的〉：「王象護鼻／連鼻也用的比喻」。偈的分布見差異欄（登錄摘要，非經文逐字）：「MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。」" },
    { caption: "現代改編／示意　第六格：舉起鏡子照三個時間點：事前、進行中、事後；三本的省察都落在身、語、意。" },
    { caption: "現代改編／示意　第七格：日常情境（杯子摔破）只是改編示意，沒有輸贏，也不做評判；已經發生的畫面，回頭看也不會被改寫。" }
  ],
  closing: {
    saw: "現代改編／示意：模型裡的水器按三本經律各自的次序一步步倒空，各自標在自己的書名下，不合併成同一本；《根本說一切有部毘奈耶》卷25（登錄書目作卷24，依X-1勘誤）的水器四詞只作登錄摘要示意；鏡子則在事前、進行中、事後各照一次，回頭看時，已經發生的畫面留在原處。",
    limits: "共同經律記載不是逐字歷史實錄，不證明業報已由科學證實或所有傳承完全一致。漢譯《中阿含》與根本說一切有部律的系譜關係複雜，保守不計作兩個完全獨立家族；藏譯及梵文殘片尚未校勘。出家規範的發露程序與現代人際道歉須分開。"
  },
  summaryLabel: "登錄摘要，不是經文原句",
  separateNote: "三本傳承在這裡的說法與次序不同，各自標在自己的書名下分開寫，不合併成同一本。",
  // place "play" quotes may appear on the stage; place "static" quotes live in L2 / no-JS only.
  quotes: [
    { witness: "E08-MN61", field: "support", snippet: "留少水、瀉盡、倒覆、翻仰", place: "play" },
    { witness: "E08B-T1442", field: "support", snippet: "留少水、瀉盡、傾側、覆地", place: "play" },
    { witness: "E08B-T1442", field: "support", snippet: "故意指錯路的個別緣起", place: "play" },
    { witness: "E08-MN61", field: "support", snippet: "即使戲笑也不故意妄語", place: "play" },
    { witness: "E08-MN61", field: "support", snippet: "照鏡、逐業省察三時", place: "play" },
    { witness: "E08-MA14", field: "support", snippet: "鏡喻與三業省察", place: "play" },
    { witness: "E08-MA14", field: "support", snippet: "水器、王象、戲笑妄言警告", place: "play" },
    { witness: "E08B-T1442", field: "support", snippet: "王象、明鏡及三時三業", place: "play" },
    { witness: "E08-MN61", field: "support", snippet: "王象護鼻／連鼻也用的比喻", place: "static" },
    { witness: "E08-MA14", field: "support", snippet: "口業依身業類推，意業依過去、未來、現在排列", place: "static" },
    { witness: "E08-MN61", field: "independence", snippet: "與漢譯兩本為不同早期傳承，非同部現代譯本；共同祖源未確定。", place: "static" },
    { witness: "E08-MA14", field: "independence", snippet: "與巴利上座部為不同早期傳承；與根本說一切有部律可能有系譜關聯，保守同組。", place: "static" },
    { witness: "E08B-T1442", field: "independence", snippet: "另一部廣律文本見證，與《中阿含》可能有共同系譜，不以漢譯數量推定完全獨立。", place: "static" }
  ],
  // Claim-level fields (claim statement/story/differences/limitations).
  claimQuotes: [
    { field: "differences", snippet: "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地，另有指錯佛陀住處的緣起。", use: "vessel-diff" },
    { field: "differences", snippet: "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰", use: "vessel-ma" },
    { field: "differences", snippet: "T1442 則為留少水、倒盡、傾側、覆地", use: "vessel-t1442" },
    { field: "differences", snippet: "另有指錯佛陀住處的緣起", use: "origin" },
    { field: "differences", snippet: "MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。", use: "static" },
    { field: "differences", snippet: "三本身語意的展開次序及事後處置並不逐字相同。", use: "mirror" },
    { field: "story", snippet: "提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質", use: "vessel" },
    { field: "story", snippet: "事前避免不善", use: "before" },
    { field: "story", snippet: "進行中停止", use: "during" },
    { field: "story", snippet: "事後檢查及防止再犯", use: "after" },
    { field: "story", snippet: "也繼續培養善行", use: "cultivate" },
    { field: "limitations", snippet: "出家規範的發露程序與現代人際道歉須分開。", use: "limits-mirror" }
  ],
  witnessInfo: {
    "E08-MN61": { title: "《中部》MN 61〈羅睺羅教誡〉", locator: "MN 61:2.1–18.5；水器3–6、王象7、明鏡8、身語意9–18", short: "MN 61" },
    "E08-MA14": { title: "《中阿含經》第14經〈羅云經〉", locator: "T01 no.26, 436a19–437b22；水器436a19–b12、王象b12–27、偈b27–c07、鏡喻及省察c07–437b10、結偈437b10–20", short: "MA 14" },
    "E08B-T1442": { title: "《根本說一切有部毘奈耶》卷25（登錄書目作卷24，依X-1勘誤）", locator: "T23 no.1442, 760b16–761b17；前因b16–29、水器760c01–21、王象及偈760c21–761a05、鏡喻與三業761a06–b09、結偈b10–14", short: "T1442" }
  },
  related: ["salt"]
};
