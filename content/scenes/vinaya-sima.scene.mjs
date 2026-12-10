// Scene data for 畫出界域 (claim C11-011-R9-01; witnesses E11-SIMA-pali, E11-SIMA-dharm, E11-SIMA-mahi,
// E11-SIMA-sarva, E11-SIMA-maha, E11-SIMA-mula).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vinaya-sima/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-sima",
  title: "畫出界域",
  claim: "C11-011-R9-01",
  witnessesShown: ["E11-SIMA-pali", "E11-SIMA-dharm", "E11-SIMA-mahi", "E11-SIMA-sarva", "E11-SIMA-maha", "E11-SIMA-mula"],
  invite: "在平面圖上把四個角柱一個一個標出來，畫出一個簡單的界域，再逐本看登錄摘要。",
  verbLabel: "標",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "一張平面圖，圖上有幾間小屋和四根角柱，角柱還沒有標出來。（示意）" },
    { caption: "點圖上的一根角柱，角柱換了顏色，邊線還沒有接上。（示意）" },
    { caption: "把四根角柱都標出來，四邊的線接成一個完整的框。（示意）" },
    { caption: "界域畫出來後，下面逐本列出登錄摘要，各本分開看。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把四根角柱逐一標出來，邊線一段一段接上，四根都標好之後，平面圖上出現一個完整的框。框出現之後，下面逐本列出登錄摘要，每一本的字句都標明自己的出處，分開看，不併成一句。",
    // Verbatim copy of the registry differences field (apparatus, never reworded).
    differences: "巴利與五分列三由旬；十誦已作法界列一至十拘盧舍，而未作法的空處另列方一拘盧舍；根有百一羯磨列兩瑜膳那半。四分所核段未列共同的三由旬上限，另有不失衣界的常橋條件。巴利跨河界列常船或常橋；五分禁止把河湖海結作界並列水中自然界；大眾部記河水、河洲三處或五處作法及避難界；根有另列不得相涉、重結及圍界例外。這些不能合併為一套統一作法。",
    // Verbatim copy of the registry limitations field.
    limits: "限各本指定律文及根有羯磨文獻，不是全部律制、法律地籍、產權、現代受戒或羯磨效力認證。古代長度不作固定現代換算；交通例外不作實際涉水安全建議。地圖為現代虛構平面示意，只展示圖層、相涉及比較證據，不施作宗教儀式。",
  },
  quotes: [
    { witness: "E11-SIMA-pali", field: "support", snippet: "共同住處、共同布薩，以界相及僧團作法界定" },
    { witness: "E11-SIMA-dharm", field: "support", snippet: "四方界相、一住處一說戒" },
    { witness: "E11-SIMA-mahi", field: "support", snippet: "界量至三由旬；不唱四方界相、兩界相入等不成" },
    { witness: "E11-SIMA-sarva", field: "support", snippet: "唱四方界相，作共住一布薩界" },
    { witness: "E11-SIMA-maha", field: "support", snippet: "河水三處、河中有洲五處作羯磨" },
    { witness: "E11-SIMA-mula", field: "support", snippet: "以界標作同住長淨界，另列解大界及小界場程序" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "六個古代律藏傳承以界域組織僧團共同作法；改界、相涉與交通有各本規定。" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E11-SIMA-pali": "巴利律 布薩犍度 Kd2",
    "E11-SIMA-dharm": "《四分律》卷35",
    "E11-SIMA-mahi": "《彌沙塞部和醯五分律》卷18",
    "E11-SIMA-sarva": "《十誦律》卷22",
    "E11-SIMA-maha": "《摩訶僧祇律》大正藏卷8",
    "E11-SIMA-mula": "《根本說一切有部百一羯磨》",
  },
  // One registry summary per witness, kept in its own block and never merged with another witness.
  // Each snippet is a literal substring of that witness's `support` field, covering that witness's
  // changing / overlapping / travel wording exactly as the registry gives it.
  witnessCards: {
    "E11-SIMA-pali": { field: "support", snippet: "界量至三由旬；跨河須有常船或常橋；解除程序與禁止後界相涉、覆蓋明列" },
    "E11-SIMA-dharm": { field: "support", snippet: "欲改廣狹先解前界，合二住處亦各先解。820a22–25 是不失衣界的隔急流河常橋條件" },
    "E11-SIMA-mahi": { field: "support", snippet: "二住處欲共同布薩等先各解本界，再共結。河湖海不得結作界，水中另列自然界條件" },
    "E11-SIMA-sarva": { field: "support", snippet: "欲縮廣先捨本界。未結界的聚落及空處另有規定；空處方一拘盧舍" },
    "E11-SIMA-maha": { field: "support", snippet: "避難可在指定三由旬內另設共同布薩界，繼續移動先捨先界；突發危難有另條" },
    "E11-SIMA-mula": { field: "support", snippet: "未解前界不得重結、不得相涉入，圍界有指定例外" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "平面圖是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以按角柱鈕標出角柱，也可以把角柱鈕拖到圖上的同名角柱上放開，或直接點圖上的角柱，效果一樣。",
  posts: { nw: "左上角柱", ne: "右上角柱", se: "右下角柱", sw: "左下角柱" },
  markPost: (label) => `標${label}`,
  retry: "收回這一根",
  reset: "全部重來",
  startCaption: "平面圖上四根角柱都還沒有標出來。按一個角柱鈕，或點圖上的一根角柱。",
  markedCaption: (label) => `「${label}」標好了，圖上這根角柱換了顏色。`,
  completeCaption: "四根角柱都標好了，邊線接成一個完整的框。往下看逐本的登錄摘要。",
  alreadyMarked: (label) => `「${label}」已經標好了。不用再標一次。想收回，按「收回這一根」。`,
  droppedAway: "角柱鈕還沒有拖到圖上的角柱上。按角柱鈕，或直接點圖上的角柱，效果一樣。",
  retryCaption: "這一根收回去了，其他角柱還標著，邊線也還在畫面上的位置不變。",
  resetCaption: "全部重來：四根角柱都收回去了，框也消失了。",
  nothingToRetry: "現在沒有剛標好的這一根可以收回。按一個角柱鈕標出一根角柱。",
  tryOther: "再標下一根角柱。",
  readoutTitle: "界域畫出來之後：逐本登錄摘要",
  readoutEmpty: "四根角柱都標好之後，這裡會列出命題摘要和逐本的字句。",
  readoutNote: "六本分開列，各本的字句只標自己的出處，不併成一套。平面圖是現代改編的示意，只看角柱與邊線怎樣畫出來。",
  statementHeading: "命題摘要",
  witnessHeading: (label) => label,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "登錄說的",
  diffHeading: "各本之間的差異（登錄原文）",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  summaryMark: "（登錄摘要，非經文逐字）",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { mark: "（角柱輕放的聲音）" },
};
