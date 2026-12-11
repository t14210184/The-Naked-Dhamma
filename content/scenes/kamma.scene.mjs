// Scene data for 四例分開看 (claim C00-013-R9-01; witnesses E00-MN136, E00-MA171).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/kamma/scene.test.mjs against scripts/data, read-only.)
// Registry apparatus is rendered verbatim; the shared builder exempts exact registry text from the product-term scan.

export default {
  id: "kamma",
  title: "四例分開看",
  claim: "C00-013-R9-01",
  witnessesShown: ["E00-MN136", "E00-MA171"],
  invite: "四位畫中的人，行為與結果分開列出。一次觀察一位，看看四例怎樣分開。",
  verbLabel: "觀察",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "四位畫中的人站成一排，面前各有一張小卡，卡還沒有亮起來。（示意）" },
    { caption: "觀察一位畫中的人，這位畫中的人身旁亮起兩張小卡，周圍列出該例的登錄摘要。（示意）" },
    { caption: "換一位畫中的人觀察，另一位的卡暗下來，前一位的卡片還留在面前。（示意）" },
    { caption: "四位都觀察過了，每一位的行為卡與結果卡各自分開，不併成一句。（示意）" },
    { caption: "畫面是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "一次觀察一位畫中的人。被觀察的這位畫中的人面前，行為卡與結果卡分開亮出來，旁邊列出該例在登錄裡認可與不認可的整句。四位分開觀察，不把四例併成一句，也不由眼前結果倒推這個人過去做過什麼。",
    // Verbatim copy of the registry limitations field.
    limits: "不能從疾病、貧窮、受害或人生際遇反推某人做過惡事，不能據此宣稱天眼、再生、業報已獲科學驗證，也不能否定法律、醫療、社會及環境因素。經文沒有業力計分公式。現代送餐案例是虛構推理練習，只比較觀察與反例，不測量業報。",
  },
  quotes: [
    { witness: "E00-MN136", field: "support", snippet: "8–12四例及四種過度推論" },
    { witness: "E00-MA171", field: "support", snippet: "707a26–707c21四例與推論" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-MN136": "《中部》MN 136〈大業分別經〉",
    "E00-MA171": "《中阿含》第171經〈分別大業經〉",
  },
  // One registry judgment row per illustrated person, kept separate and never merged with another row.
  // Each snippet is a literal element of the claim kammaPresentation judgments, in registry row order.
  // The two witnesses list the rows in different orders; that difference stays in the registry
  // differences field (shown verbatim on the built page) and is not merged here.
  caseCards: {
    first: {
      sourceId: "C00-013-R9-01",
      field: "kammaPresentation.judgments",
      titleSnippet: "不善行 → 惡趣",
      acceptedSnippet: "經中所述個例；有不善行及其果報",
      rejectedSnippet: "所有行不善者必至惡趣",
    },
    second: {
      sourceId: "C00-013-R9-01",
      field: "kammaPresentation.judgments",
      titleSnippet: "不善行 → 善趣",
      acceptedSnippet: "經中所述個例（不代表善惡行沒有果報）",
      rejectedSnippet: "沒有不善行及果報；所有行不善者必至善趣",
    },
    third: {
      sourceId: "C00-013-R9-01",
      field: "kammaPresentation.judgments",
      titleSnippet: "善行 → 善趣",
      acceptedSnippet: "經中所述個例；有善行及其果報",
      rejectedSnippet: "所有行善者必至善趣",
    },
    fourth: {
      sourceId: "C00-013-R9-01",
      field: "kammaPresentation.judgments",
      titleSnippet: "善行 → 惡趣",
      acceptedSnippet: "經中所述個例（不代表善惡行沒有果報）",
      rejectedSnippet: "沒有善行及果報；所有行善者必至惡趣",
    },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手拖托盤上的卡到畫中的人面前放開，也可以按下面的按鈕，效果一樣。",
  people: { first: "第一位畫中的人", second: "第二位畫中的人", third: "第三位畫中的人", fourth: "第四位畫中的人" },
  observeFirst: "觀察第一位畫中的人",
  observeSecond: "觀察第二位畫中的人",
  observeThird: "觀察第三位畫中的人",
  observeFourth: "觀察第四位畫中的人",
  retry: "收起這一例",
  reset: "全部重來",
  trayLabel: "托盤",
  startCaption: "四位畫中的人站成一排，托盤上有四張小卡。先觀察一位看看。",
  observedCaption: (name) => `${name}面前亮起兩張小卡，旁邊列出該例的登錄摘要。`,
  alreadyFront: (name) => `正在看${name}這一例。想看別例，按另一位畫中的人的鈕。`,
  droppedAway: "卡還在托盤上，沒有放到畫中的人面前。按鈕，或把卡拖到畫中的人面前。",
  retryCaption: "這一例收起來了。已經觀察過的畫中的人還在，可以繼續看別例。",
  resetCaption: "全部重來：四例都還沒觀察過，托盤上的卡也回到原位。",
  nothingToRetry: "現在沒有亮起來的這一例，不用收。選一位畫中的人觀察。",
  tryOther: "再觀察另一位畫中的人，四例分開看。",
  allCaption: "四例都觀察過了。往下看收束。",
  readoutTitle: "分開列出的四例",
  readoutEmpty: "觀察過後，這裡會列出該例的登錄摘要和出處。",
  headingAccepted: "登錄列出的個例",
  headingRejected: "登錄列出的全稱斷言",
  readoutNote: "畫面裡的人與卡片是現代改編的示意。四例的摘要分開列，不併成一句；看見某一例的結果，不倒推這個人過去做過什麼。",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { observe: "（輕輕放下卡片的聲音）" },
};
