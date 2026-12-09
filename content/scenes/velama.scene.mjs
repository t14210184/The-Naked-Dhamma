// Scene data for 大施的清單 (claim C00-002-R9-01; witnesses E00-AN9.20, E00-MA155).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// The two witnesses' gift lists and comparison summaries are kept separate and labelled by source;
// they are never merged into one combined list. (Checked by tests/v2/velama/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "velama",
  title: "大施的清單",
  claim: "C00-002-R9-01",
  witnessesShown: ["E00-AN9.20", "E00-MA155"],
  invite: "空席有兩張。先把大施的清單擺上桌，再把說明卡放旁邊看看。",
  verbLabel: "擺",
  labels: ["現代改編", "示意排版"],
  staticFrames: [
    { caption: "一張長桌，桌上左右各有一張空席，旁邊各留一張說明卡的位置。（示意）" },
    { caption: "把巴利本記的大施清單擺上左席，格子只畫器皿、牲畜、食物日用的輪廓。（示意）" },
    { caption: "把漢譯本記的清單擺上右席，兩席分開擺，不併成同一張清單。（示意）" },
    { caption: "在兩席旁邊各放一張比較說明卡，卡上標明登錄出處。（示意）" },
    { caption: "清單與比較卡都是登錄摘要的排版，經文原句見下方出處。（示意）" },
  ],
  closing: {
    saw: "一邊擺上巴利本的清單，另一邊擺上漢譯本的清單，兩邊分開擺；說明卡各放一張在旁邊。桌上只是把登錄摘要排成格子，格子的輪廓是現代畫的示意，不是經文裡的圖。",
    // Verbatim copy of the registry limitations field.
    limits: "數量、前世與果報為宗教文本敘事，非財產帳冊、科學實證或功德價格。不推定短時修習保證解脫或任意捐款保證財富。送餐案例僅示意可見交付方式，不測功德，不能用貧富推定德行。",
  },
  quotes: [
    { witness: "E00-AN9.20", field: "support", snippet: "隨藍大施及過去世，供養、僧房、三歸五戒慈心與無常想" },
    { witness: "E00-MA155", field: "support", snippet: "至心施、大施及過去世、四方僧房、三歸受戒" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (named exports, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-AN9.20": "《增支部》AN 9.20 Velāmasutta",
    "E00-MA155": "《中阿含》第155經〈須達哆經〉",
  },
  // The great-donation lists, one per witness, quoted from the claim record. The two lists differ
  // in the registry; they are laid out on separate seats and never combined into one list.
  giftLists: {
    pali: { sourceId: "C00-002-R9-01", field: "differences", snippet: "AN 9.20:4.3列金盤盛銀、銀盤盛金、銅盤盛金、象、車、牛、女子、床具與衣食" },
    ma: { sourceId: "C00-002-R9-01", field: "differences", snippet: "MA155 T01.677b09–21金銀鉢四類、象、馬、牛、女子及飲食等" },
  },
  // The registry-described comparisons, placed beside the lists. Shown as labelled register
  // summaries only: no numbers are computed from them and nothing is ranked.
  comparisons: {
    pali: { sourceId: "C00-002-R9-01", field: "differences", snippet: "AN9.20:6.1、7.1明列大施與一具見者、百具見者與一一來者" },
    ma: { sourceId: "C00-002-R9-01", field: "differences", snippet: "MA155 T01.677b21–678a05在多段明列前述施予及百位聖者作累加比較" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意排版",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  layPali: "擺出巴利本清單",
  layMa: "擺出漢譯本清單",
  placePali: "放上巴利本說明卡",
  placeMa: "放上漢譯本說明卡",
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "兩張空席。先擺出一邊的清單，看看格子裡的位置。",
  laidPaliCaption: "巴利本的清單擺上桌了。格子裡的輪廓只是示意，字句看下方的登錄摘要。",
  laidMaCaption: "漢譯本的清單擺上桌了。格子裡的輪廓只是示意，字句看下方的登錄摘要。",
  placedPaliCaption: "巴利本的說明卡放好了，放在清單旁邊。卡上的字句標明出處與欄位。",
  placedMaCaption: "漢譯本的說明卡放好了，放在清單旁邊。卡上的字句標明出處與欄位。",
  alreadyLaidPali: "巴利本的清單已經在桌上了。想看另一邊，按另一邊的擺出鈕。",
  alreadyLaidMa: "漢譯本的清單已經在桌上了。想看另一邊，按另一邊的擺出鈕。",
  alreadyPlacedPali: "巴利本的說明卡已經在旁邊了。想看另一邊，按另一邊的按鈕。",
  alreadyPlacedMa: "漢譯本的說明卡已經在旁邊了。想看另一邊，按另一邊的按鈕。",
  placeFirstPali: "先擺出巴利本的清單，再把說明卡放到旁邊。",
  placeFirstMa: "先擺出漢譯本的清單，再把說明卡放到旁邊。",
  retryCaption: "這一格收起來了。清單和說明卡還在桌上，可以繼續擺。",
  resetCaption: "全部重來：兩張空席，說明卡都還沒放。",
  nothingToRetry: "現在沒有擺起來的這一格，不用收。選一個清單擺出來。",
  hintAfterLay: "再把說明卡放到旁邊，或擺出另一邊的清單。",
  hintAfterPlace: "再擺出另一邊的清單，把另一張說明卡放好。",
  completeCaption: "兩邊的清單和說明卡都齊了。往下看收束。",
  readoutTitle: "桌上的清單與說明卡",
  readoutEmpty: "擺出來之後，這裡會列出登錄摘要的字句和出處。",
  listNote: "清單字句逐字照登錄摘要顯示。摘要裡列在施物中的身分，只留在文字裡，不做成可以點選的格子。",
  listHeading: "清單（登錄摘要）",
  compareHeading: "旁邊的說明卡（登錄摘要）",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜${sourceId}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { lay: "（輕輕的擺放聲）", place: "（卡片輕放的聲音）" },
};
