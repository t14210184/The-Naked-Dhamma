// Scene data for 身受心法 (claim C11-003-R9-01; witnesses E17-MN10, E17-MA98).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/mindfulness/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "mindfulness",
  title: "身受心法",
  claim: "C11-003-R9-01",
  witnessesShown: ["E17-MN10", "E17-MA98"],
  invite: "桌上放著四張卡。先翻開一張看看，再翻開另一張，讀一讀卡旁標出的登錄摘要。",
  verbLabel: "翻",
  labels: ["現代改編", "翻卡示意"],
  // One card per mindfulnessRows key of the claim. Each snippet is the row's `common` summary,
  // copied verbatim; the differences between the two witnesses stay in the differences field below.
  cards: [
    { id: "body", label: "身｜身體活動與構成", witness: "claim", field: "mindfulnessRows", snippet: "兩本皆觀察姿勢、日常活動、呼吸、身體構成、諸界與身後敗壞。古代不淨觀不等於否定身體照護。" },
    { id: "feeling", label: "受（覺）｜感受", witness: "claim", field: "mindfulnessRows", snippet: "辨識樂、苦與不苦不樂，不要求把苦感變成樂感。" },
    { id: "mind", label: "心｜心的狀態", witness: "claim", field: "mindfulnessRows", snippet: "辨識有欲、瞋、癡或無此狀態，以及定、不定、解脫、不解脫等。當下辨識不等於永久斷除。" },
    { id: "dhamma", label: "法｜修行中的條件", witness: "claim", field: "mindfulnessRows", snippet: "兩本共有五蓋、六處與結縛、七覺支；觀察生起、止息或培育，不是把任何外界物品叫作法念住。" },
  ],
  staticFrames: [
    { caption: "一張桌子，桌上分開放著四張卡，卡面都還沒翻開。（示意）" },
    { caption: "翻開一張卡，卡面轉過去，讀欄出現這張卡的登錄摘要和出處。（示意）" },
    { caption: "再翻開另一張，前一張轉回去，讀欄換成這一張的摘要。（示意）" },
    { caption: "四張卡都翻開讀過一次，往下看收束。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你一張一張翻開四張卡，把每張卡的登錄摘要讀完。翻開哪一張，哪一張的摘要就出現在讀欄；前一張轉回去，讀欄只留這一張的字句。卡片是現代改編的示意，本頁不測量心情，也不判定修習程度。",
    // Verbatim copy of the registry limitations field.
    limits: "本節只准入MN10／MA98具體交集；增壹阿含12.1正文已讀但部派歸屬不確定，不額外計家族。死屍與不淨觀保留為古代經文內容，非厭惡身體或停止照護的建議；不要求讀者實地觀屍。四界、六界屬古代觀察框架，不是現代物理學。虛構自修室只是辨識與留存記錄的示意；不測量讀者的心、不判定五蓋已永斷、不承諾修證。",
  },
  quotes: [
    { witness: "E17-MN10", field: "support", snippet: "譬喻穀物袋與解脫結語" },
    { witness: "E17-MA98", field: "support", snippet: "身觀多個練習與種子容器譬喻" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "共同教導觀察身、受、心、法" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E17-MN10": "《中部》MN 10 念住經",
    "E17-MA98": "《中阿含經》第98經〈念處經〉",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "翻卡示意",
  stageLabel: "翻卡面板是現代改編的示意圖，不是歷史重建。",
  panelLabel: "四張卡與讀欄",
  cardsLabel: "四張卡：按一張卡翻開，或拖到讀欄",
  readLabel: "讀欄",
  readEmpty: "把一張卡拖到這裡放開，或按卡片鈕，摘要會出現在這裡。",
  dragHint: "可以用手拖卡片到讀欄上放開，也可以按卡片鈕，效果一樣。",
  retry: "把這張翻回去",
  reset: "全部重來",
  startCaption: "四張卡都還沒翻開。按一張卡翻開，或把卡片拖到讀欄。",
  turnedCaption: (label) => `「${label}」翻開了。卡旁邊的出處寫著欄位和命題編號。`,
  alreadyTurned: (label) => `「${label}」已經翻開了。想看別張，按別張卡的鈕。`,
  droppedAway: "卡還在桌上，沒有翻開。按卡片鈕，或把卡拖到讀欄上放開。",
  readHint: "把卡片拖到讀欄上放開，或按卡片鈕，效果一樣。",
  retryCaption: "這一張翻回去了。翻開過的卡還記在下面的清單，可以再翻開。",
  resetCaption: "全部重來：四張卡都還沒翻開，讀欄空著。",
  nothingToRetry: "現在沒有翻開的那一張可以翻回去。按一張卡翻開，或把卡拖到讀欄。",
  tryOther: "再翻開另一張，一張一張看。",
  allCaption: "四張卡都翻開讀過了。往下看收束。",
  cardReading: "正在讀這一張",
  cardSeen: "翻開看過",
  cardUnopened: "還沒翻開",
  readoutTitle: "翻開過的卡",
  readoutEmpty: "翻開卡片之後，這裡會列出翻開過的卡。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "卡片和讀欄是現代改編的示意翻法。這裡只記錄你把哪張卡翻開讀過，不測量心情，也不判定修習程度。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  claimSource: "命題登錄",
  summaryMark: "（登錄摘要，非經文逐字）",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { turn: "（輕輕的翻卡聲）" },
};
