// Scene data for 金銀戒條 (claim C11-008-R9-01; witnesses E11-MONEY-pali, E11-MONEY-dharm, E11-MONEY-mahi,
// E11-MONEY-sarva, E11-MONEY-maha, E11-MONEY-mula).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vinaya-money/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-money",
  title: "金銀戒條",
  claim: "C11-008-R9-01",
  witnessesShown: ["E11-MONEY-pali", "E11-MONEY-dharm", "E11-MONEY-mahi", "E11-MONEY-sarva", "E11-MONEY-maha", "E11-MONEY-mula"],
  invite: "把六份處理情形一份份放到桌上，逐份看它怎麼寫。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "桌邊的托盤上有六份紙條，每份紙條只寫一種處理情形。（示意）" },
    { caption: "把一份紙條放到桌上，紙條在桌面上攤開。（示意）" },
    { caption: "桌上一次只攤著一份紙條，其他紙條還留在托盤裡。（示意）" },
    { caption: "一份份輪流放到桌上看，六份都看過之後，逐本列在下面。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把紙條一份份放到桌上，桌上一次只攤著一份，紙條上的字句標明各自的出處。六份都放到桌上看過之後，下面分開列出，每份只標自己的出處，不併成一套。",
    // Verbatim copy of the registry differences field (apparatus, never reworded).
    differences: "巴利及四分、五分戒語也明列接受為自己存放、置地受或發心受。十誦戒本列自手取、使人取、教他取；根有律列自手捉或教他捉，並詳分指示與捉舉的犯相。僧祇廣律明文涉及貪著，另有病人使淨人畜而不貪著的條件。巴利指定段明列僧中捨與悔過、由在家人處理合宜物品且犯者不分享；四分列守園人或優婆塞及淨物處置，細節不可拼成一套共同程序。",
    // Verbatim copy of the registry limitations field.
    limits: "只核比丘律所列金銀戒指定段，並非六部廣律全部釋罪、所有淨人規定、現代僧團財務或宗教裁決；古代貨幣不能直接等同所有電子支付、法人帳戶或公用財物。畫面為現代虛構示意，不判實際個案、不認證宗教儀式或捐款合法性。",
  },
  quotes: [
    { witness: "E11-MONEY-pali", field: "support", snippet: "接受他人為自己放置的金銀貨幣" },
    { witness: "E11-MONEY-dharm", field: "support", snippet: "自手捉錢、金銀、教人捉、置地受" },
    { witness: "E11-MONEY-mahi", field: "support", snippet: "自捉金銀及錢、教人捉、人施亦受" },
    { witness: "E11-MONEY-sarva", field: "support", snippet: "自手取金銀、使人取、教他取" },
    { witness: "E11-MONEY-maha", field: "support", snippet: "自手捉生色、似色或使人捉舉" },
    { witness: "E11-MONEY-mula", field: "support", snippet: "自手捉金銀錢等、教人捉列捨墮" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "古代六傳承比丘律共同限制自己收取金銀及叫別人代取；代手不等於解除規範。" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E11-MONEY-pali": "比丘廣律第18捨墮戒 Rūpiyasikkhāpada",
    "E11-MONEY-dharm": "《四分律》卷8",
    "E11-MONEY-mahi": "《彌沙塞部和醯五分律》卷5 第30事",
    "E11-MONEY-sarva": "《十誦比丘波羅提木叉戒本》",
    "E11-MONEY-maha": "《摩訶僧祇律》卷10",
    "E11-MONEY-mula": "《根本說一切有部毘奈耶》卷21 第18學處",
  },
  // One registry summary per witness, kept in its own block and never merged with another witness.
  // Each snippet is a literal substring of that witness's `support` field, covering that witness's
  // handling wording exactly as the registry gives it.
  witnessCards: {
    "E11-MONEY-pali": { field: "support", snippet: "遺落物暫存以待物主另有不犯條件" },
    "E11-MONEY-dharm": { field: "support", snippet: "另有守園人或信樂優婆塞、淨物及施物不返還的處置" },
    "E11-MONEY-mahi": { field: "support", snippet: "戒語列自捉、使人捉、發心受，餘回指前一事" },
    "E11-MONEY-sarva": { field: "support", snippet: "相鄰條文另列以金銀買物及販賣" },
    "E11-MONEY-maha": { field: "support", snippet: "病人得使淨人畜，莫貪著；不可略去條件" },
    "E11-MONEY-mula": { field: "support", snippet: "另列十八類指示並區別教取與實際捉舉" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "桌面與托盤是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以按紙條鈕把紙條放到桌上，也可以把紙條鈕拖到桌面上放開，或直接點托盤裡的紙條，效果一樣。",
  cases: { pali: "南傳上座部", dharm: "法藏部", mahi: "化地部", sarva: "說一切有部", maha: "大眾部", mula: "根本說一切有部" },
  placeCase: (label) => `放到桌上：${label}`,
  retry: "收回這一份",
  reset: "全部重來",
  startCaption: "托盤上有六份紙條，桌面還空著。按一個紙條鈕，或點托盤裡的一份紙條。",
  placedCaption: (label) => `「${label}」的紙條放到桌上了，桌上只攤著這一份。`,
  completeCaption: "六份紙條都放到桌上看過了。往下看逐本的登錄摘要。",
  alreadyPlaced: (label) => `「${label}」的紙條已經在桌上了，不用再放一次。想收回，按「收回這一份」。`,
  droppedAway: "紙條鈕還沒有拖到桌面上。按紙條鈕，或直接點托盤裡的紙條，效果一樣。",
  retryCaption: "這一份收回托盤了，其他紙條還留在原位，已經看過的仍算看過。",
  resetCaption: "全部重來：六份紙條都回到托盤，桌面也空了。",
  nothingToRetry: "桌上現在沒有紙條可以收回。按一個紙條鈕放一份紙條到桌上。",
  tryOther: "再放下一份紙條到桌上看。",
  tableTitle: "桌上這一份",
  readoutTitle: "六份都看過之後：逐本登錄摘要",
  readoutEmpty: "六份紙條都放到桌上看過之後，這裡會列出命題摘要和逐本的字句。",
  readoutNote: "六本分開列，各本的字句只標自己的出處，不併成一套。桌面與托盤是現代改編的示意，只看紙條怎樣一份份放到桌上。",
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
  sound: { place: "（紙條輕放的聲音）" },
};
