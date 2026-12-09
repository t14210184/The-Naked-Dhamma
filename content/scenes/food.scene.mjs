// Scene data for 受食三查 (claim C15-002-R9-01; witnesses E23-KD6, E23-T1428, E23-T1435).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/food/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "food",
  title: "受食三查",
  claim: "C15-002-R9-01",
  witnessesShown: ["E23-KD6", "E23-T1428", "E23-T1435"],
  invite: "桌上有一個碗。逐項查：有沒有見到、有沒有聽聞、有沒有理由懷疑。碗裡的東西沒有變。",
  verbLabel: "查",
  labels: ["現代改編", "三查示意"],
  staticFrames: [
    { caption: "桌上放著一個碗，碗旁有三張問題卡，卡片還沒有翻開。（示意）" },
    { caption: "翻開第一張卡，卡上畫著一隻眼睛的圖案，碗裡的東西沒有變。（示意）" },
    { caption: "翻開第二張卡，卡上畫著幾道聲紋的圖案，碗裡的東西沒有變。（示意）" },
    { caption: "翻開第三張卡，卡上畫著一個問號，碗裡的東西沒有變。（示意）" },
    { caption: "卡面是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "碗放在桌上沒有變。三張問題卡逐張翻開：先看有沒有見到，再看有沒有聽聞，最後看有沒有理由懷疑。三項都查過了，往下看收束裡分開列出的登錄摘要與限制。",
    // Verbatim copy of the registry limitations field.
    limits: "CORE限三早期律傳承共有的受食條件與巴利律／四分律共有的師子將軍故事骨架。未見、未聞、未疑不等於證明供應鏈無殺生；其他禁食種類、戒律與例外須分別核對。這是古代出家受食規範，不是現代消費倫理、營養建議、對全部佛教徒的飲食命令，也不保證福報。個人選擇素食可與此並存；不以此裁判宗派。未確認其他部派完整相應段落，不宣稱窮盡。",
  },
  quotes: [
    { witness: "E23-KD6", field: "support", snippet: "佛陀禁止明知為己殺的肉，列見聞疑三項" },
    { witness: "E23-T1428", field: "support", snippet: "街上傳為佛僧殺牛的指稱" },
    { witness: "E23-T1435", field: "support", snippet: "可信人轉述、無屠賣或自死且主人可能殺生等疑因" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E23-KD6": "巴利律《大品・藥犍度》Kd 6",
    "E23-T1428": "《四分律》卷42及卷末三法",
    "E23-T1435": "《十誦律》藥法及調達相關段",
  },
  // One registry summary per check, kept on its own card and never merged with another card.
  // Each snippet is a literal substring of the named witness's `support` field.
  checkCards: {
    seen: { sourceId: "E23-KD6", field: "support", snippet: "佛陀禁止明知為己殺的肉，列見聞疑三項" },
    heard: { sourceId: "E23-T1428", field: "support", snippet: "街上傳為佛僧殺牛的指稱" },
    suspected: { sourceId: "E23-T1435", field: "support", snippet: "可信人轉述、無屠賣或自死且主人可能殺生等疑因" },
  },
  // Verbatim copy of the registry differences field.
  differences: "巴利律 Kd6 另記將軍令人尋找現成肉，明知故食為突吉羅；《四分律》列可信轉述、供食者習性與家中跡象等疑因，並另禁大祀處肉；《十誦律》也列可信人、當地來源與主人行為等疑因，另禁某些祭祀肉。巴利 MN55 是耆婆詢問的另一敘事（同一巴利傳承），並列為如來或弟子殺生的五項不善因緣，不當作第二個部派或將其逐句套入師子故事。",
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "三查示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把問題卡拖到碗上放開，也可以按下面的按鈕，效果一樣。",
  checkSeen: "查有沒有見到",
  checkHeard: "查有沒有聽聞",
  checkSuspected: "查有沒有理由懷疑",
  retry: "收起這一張",
  reset: "全部重來",
  retryHint: "把這一張收起來，已經查過的項目還在。",
  startCaption: "碗放在桌上，三張問題卡還沒有翻開。先翻一張查查。",
  seenCaption: "第一張卡翻開了，卡面標明出處。碗裡的東西沒有變。",
  heardCaption: "第二張卡翻開了，卡面標明出處。碗裡的東西沒有變。",
  suspectedCaption: "第三張卡翻開了，卡面標明出處。碗裡的東西沒有變。",
  alreadySeen: "這一張卡已經翻開了。想查另一項，按另一張卡的鈕，或把另一張卡拖到碗上。",
  alreadyHeard: "這一張卡已經翻開了。想查另一項，按另一張卡的鈕，或把另一張卡拖到碗上。",
  alreadySuspected: "這一張卡已經翻開了。想查另一項，按另一張卡的鈕，或把另一張卡拖到碗上。",
  droppedNotBowl: "卡還沒有拖到碗上。按鈕，或把卡拖到碗上放開，碗就是放下卡片的地方，效果一樣。",
  retryCaption: "這一張收起來了。已經查過的項目還在，可以繼續查另一項。",
  resetCaption: "全部重來：三張卡都還沒有翻開，碗還在桌上。",
  nothingToRetry: "現在沒有翻開的那一張，不用收。選一張卡翻開來查。",
  tryOther: "再翻開另一張卡查查。",
  allCaption: "三項都查過了。往下看收束。",
  readoutTitle: "三項查核的卡面",
  readoutEmpty: "翻開卡之後，這裡會列出該項的登錄摘要和出處。",
  headingSeen: "查有沒有見到",
  headingHeard: "查有沒有聽聞",
  headingSuspected: "查有沒有理由懷疑",
  readoutNote: "碗裡的東西不單獨決定去留；要逐項看卡面標明的出處。卡片也可以拖到碗上，按鈕的效果相同。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C15-002-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  differencesHeading: "版本差異",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  differencesNote: "以下照登錄欄位 differences 原字呈現，不改寫。",
  limitsNote: "以下照登錄欄位 limitations 原字呈現，不改寫。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { seen: "（卡片輕翻的聲音）", heard: "（卡片輕翻的聲音）", suspected: "（卡片輕翻的聲音）" },
};
