// Scene data for 五百結集 (claim C10-003-R9-01; witnesses E56-KD21, E56-T1428-FIRST, E56-T1421-FIRST).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/council-500/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "council-500",
  title: "五百結集",
  claim: "C10-003-R9-01",
  witnessesShown: ["E56-KD21", "E56-T1428-FIRST", "E56-T1421-FIRST"],
  invite: "桌上有三張誦集卡和一張限制卡。先把卡一張張放上桌，再翻開限制卡。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "桌上放著三張誦集卡和一張限制卡，畫中的人站在桌旁。（示意）" },
    { caption: "把巴利律的那張卡放上桌，卡片停在桌上。（示意）" },
    { caption: "把四分律和五分律的卡也放上桌，三張卡分開停著。（示意）" },
    { caption: "三張卡都放好後，翻開限制卡，卡面標明出處。（示意）" },
    { caption: "誦集卡是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "三張誦集卡一張張放上桌，卡片分開停著；最後翻開限制卡，卡面出現登錄摘要和出處。",
    // Verbatim copy of the registry limitations field.
    limits: "CORE只限三條古代律傳承共同記載的誦集、問答分工、小小戒未明、保留戒律的決議，以及富樓那保留意見。這是現存早期律藏的敘事，不是三份同時代會議錄或獨立目擊，不能證明人數、發言逐字、神異／證果記載為歷史事實，亦不能據此倒推後世全部藏經在同一會議已定稿。其餘律傳承與梵藏異本尚待逐段核對；不從異文判定某宗派全真或全假。",
  },
  quotes: [
    { witness: "E56-KD21", field: "support", snippet: "集經律，阿難入選與漏盡" },
    { witness: "E56-T1428-FIRST", field: "support", snippet: "王舍城集會、阿難受責、問優波離戒起因與阿難諸經；富羅那提出八事異議" },
    { witness: "E56-T1421-FIRST", field: "support", snippet: "王舍城問經律、四阿含與雜藏編排" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E56-KD21": "巴利律《小品・五百結集》Kd 21",
    "E56-T1428-FIRST": "《四分律》卷54〈五百集法毘尼〉",
    "E56-T1421-FIRST": "《五分律》卷30〈五百集法〉",
  },
  // The limitation card: one registry summary from the claim `statement` field, shown only after
  // every witness card has been laid on the table. The snippet is a literal substring of that field.
  limitCard: {
    sourceId: "C10-003-R9-01",
    field: "statement",
    snippet: "共同誦出經律，不等於所有異議消失或現存藏經當時已全部定稿",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手拖卡片到桌上放開，也可以按下面的按鈕，效果一樣。",
  cards: { "E56-KD21": "巴利律的卡", "E56-T1428-FIRST": "四分律的卡", "E56-T1421-FIRST": "五分律的卡" },
  layFirst: "放巴利律的卡上桌",
  laySecond: "放四分律的卡上桌",
  layThird: "放五分律的卡上桌",
  turnLimit: "翻開限制卡",
  retry: "收起卡片",
  reset: "全部重來",
  startCaption: "三張誦集卡還在桌邊，限制卡還沒有翻開。先放一張卡看看。",
  laidCaption: (name) => `${name}放上桌了。`,
  allLaidCaption: "三張卡都放上桌了。現在可以翻開限制卡。",
  limitCaption: "限制卡翻開了。卡面標明出處。往下看收束。",
  alreadyLaid: (name) => `${name}已經在桌上了。不用再放一次。`,
  limitTooEarly: "先把三張卡都放上桌，再翻開限制卡。",
  alreadyLimit: "限制卡已經翻開了。卡面在桌上看得到。",
  droppedOff: "卡還沒有放到桌上。按鈕，或把卡拖到桌子上。",
  retryCaption: "卡都收回到桌邊了。再一張張放上桌。",
  resetCaption: "全部重來：卡都回到桌邊，限制卡還沒有翻開。",
  nothingToRetry: "卡還在桌邊，不用收。放一張卡上桌看看。",
  tryNext: "再放另一張卡上桌。",
  readoutTitle: "桌上的卡",
  readoutEmpty: "放上桌之後，這裡會列出卡片的登錄摘要和出處。",
  readoutLimitTitle: "限制卡",
  readoutNote: "每張卡的摘要分開列，不併成一句。卡片也可以用拖曳放上桌，按鈕的效果相同。",
  citeQuote: (witness, field) => `（登錄摘要，非經文逐字）｜證據 ${witness}｜登錄欄位：${field}`,
  citeLimit: () => `（登錄摘要，非經文逐字）｜命題 C10-003-R9-01｜登錄欄位：statement`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { lay: "（卡片輕放的聲音）", turn: "（卡片輕翻的聲音）" },
};
