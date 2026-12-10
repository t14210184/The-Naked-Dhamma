// Scene data for 七百結集 (claim C10-003-R9-02; witnesses E56-KD22, E56-T1428-SECOND, E56-T1421-SECOND).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/council-700/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "council-700",
  title: "七百結集",
  claim: "C10-003-R9-02",
  witnessesShown: ["E56-KD22", "E56-T1428-SECOND", "E56-T1421-SECOND"],
  invite: "編輯桌上有十項要逐項核查。按「查」，一項一項看三本怎麼記，限制卡一直看得到。",
  verbLabel: "查",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "編輯桌上有十個空格和一枚核查籌，畫中的人站在桌旁。（示意）" },
    { caption: "把核查籌移到第一個空格，空格亮起來。（示意）" },
    { caption: "一項一項往下查，三欄字句分開停著。（示意）" },
    { caption: "查到第十項，桌上的空格都留下了痕跡。（示意）" },
    { caption: "核查籌與空格是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "核查籌一項一項移過十個空格，三欄字句分開列著，每欄都標明出處；限制卡一直看得到，沒有被收起來。",
    // Verbatim copy of the registry limitations field.
    limits: "CORE限三本共同的毘舍離十事爭議、耶舍拒收金銀、依律逐項核查及七百結集敘事骨架。佛滅百年與七百人為傳本文字，不等於獨立斷代、精確人口記錄或根本分裂原因已證實。互動是今日整理不同古代記載的虛構編輯桌，不作現代財務、寺院制度或個案律學裁決；金錢規範的適用範圍仍須讀具體戒條。其餘律傳承、古寫本與歷史旁證仍待核。",
  },
  quotes: [
    { witness: "E56-KD22", field: "support", snippet: "存鹽首項、金銀末項" },
    { witness: "E56-T1428-SECOND", field: "support", snippet: "兩指抄食先問、十事皆不合律" },
    { witness: "E56-T1421-SECOND", field: "support", snippet: "鹽薑共宿首問、逐項下籌" },
  ],
  related: ["council-500"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E56-KD22": "巴利律《小品・七百結集》Kd 22",
    "E56-T1428-SECOND": "《四分律》卷54〈七百集法毘尼〉",
    "E56-T1421-SECOND": "《五分律》卷30〈七百集法〉",
  },
  // Ten sequential walkthrough steps over the registry summaries (labelled 步 in the view, not ten
  // one-to-one numbered rules), one snippet per witness kept in its own column and never merged with
  // the other columns. Every snippet is a literal substring of that witness's `support` field.
  points: [
    { "E56-KD22": "毘舍離十事", "E56-T1428-SECOND": "十事次序", "E56-T1421-SECOND": "十事及盛鉢水求施" },
    { "E56-KD22": "布薩集金錢", "E56-T1428-SECOND": "布薩日供養及分金銀", "E56-T1421-SECOND": "盛鉢水求施" },
    { "E56-KD22": "耶舍拒領", "E56-T1428-SECOND": "耶舍拒受與說明", "E56-T1421-SECOND": "耶舍拒受且不轉施" },
    { "E56-KD22": "耶舍拒領、兩方各四人", "E56-T1428-SECOND": "兩方平當人", "E56-T1421-SECOND": "試圖爭取長老支持、兩方各四人" },
    { "E56-KD22": "離婆多問一切去", "E56-T1428-SECOND": "別處及大眾中核查", "E56-T1421-SECOND": "逐項下籌" },
    { "E56-KD22": "存鹽首項", "E56-T1428-SECOND": "兩指抄食先問", "E56-T1421-SECOND": "鹽薑共宿首問" },
    { "E56-KD22": "金銀末項", "E56-T1428-SECOND": "十事次序、布薩日供養及分金銀", "E56-T1421-SECOND": "金銀不淨" },
    { "E56-KD22": "十事判決", "E56-T1428-SECOND": "十事皆不合律", "E56-T1421-SECOND": "逐項下籌、金銀不淨" },
    { "E56-KD22": "十事判決、七百結集", "E56-T1428-SECOND": "十事皆不合律、七百結集", "E56-T1421-SECOND": "金銀不淨、七百結集" },
    { "E56-KD22": "存鹽首項、金銀末項", "E56-T1428-SECOND": "兩指抄食先問、十事皆不合律", "E56-T1421-SECOND": "鹽薑共宿首問、逐項下籌" },
  ],
  // A registry warning from the claim `differences` field, shown all the time with the columns: the three
  // records are not forced into ten word-for-word matching rules. The snippet is a literal substring.
  diffNote: {
    sourceId: "C10-003-R9-02",
    field: "differences",
    snippet: "不將三本強拼為十個逐字對應的現代規則",
  },
  // The limitation card: one registry summary from the claim `limitations` field, always readable
  // (never gated behind progress). The snippet is a literal substring of that field.
  limitCard: {
    sourceId: "C10-003-R9-02",
    field: "limitations",
    snippet: "金錢規範的適用範圍仍須讀具體戒條",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把核查籌拖到桌上放開，也可以按下面的鈕，效果一樣。",
  cards: { "E56-KD22": "巴利律這一欄", "E56-T1428-SECOND": "四分律這一欄", "E56-T1421-SECOND": "五分律這一欄" },
  checkNext: "查下一項",
  retry: "收起重查",
  reset: "全部重來",
  startCaption: "十個空格都還空著，核查籌還在托盤上。先查一項看看。",
  checkedCaption: (n) => `查到第${n}項了。`,
  completeCaption: "十項都查完了。往下看收束，限制卡一直看得到。",
  alreadyComplete: "十項都查完了，核查籌已經走到最後一個空格。想重來，按「全部重來」。",
  retryCaption: "都收回去了。再一項一項查。",
  resetCaption: "全部重來：空格都空著，核查籌回到托盤。",
  nothingToRetry: "還沒有查任何一項，不用收。先查一項看看。",
  droppedOff: "核查籌還沒有放到桌上。按鈕，或把籌拖到桌子上。",
  tryNext: "再查下一項，三欄分開看。",
  readoutTitle: "逐項核查的紀錄",
  readoutEmpty: "查下去之後，這裡會一項一項列出三欄字句和出處。",
  pointHeading: (n) => `第${n}步`,
  limitTitle: "限制卡（一直看得到）",
  diffTitle: "三本怎麼對照",
  readoutNote: "十步依序走過三本的登錄摘要，步次只是核查順序，不是十條一對一的現代規則。每欄字句分開列，不併成一句。核查也可以用拖曳，按鈕的效果相同。",
  citeQuote: (witness, field) => `（登錄摘要，非經文逐字）｜證據 ${witness}｜登錄欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C10-003-R9-02｜登錄欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { check: "（核查籌輕放的聲音）", finish: "（核查籌輕放的聲音）" },
};
