// Scene data for 意向 (claim C00-020-R9-01; witnesses E00-INTENT-AN663, E00-INTENT-MA111).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/intention/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "intention",
  title: "意向",
  claim: "C00-020-R9-01",
  witnessesShown: ["E00-INTENT-AN663", "E00-INTENT-MA111"],
  invite: "桌上有五個小盒，一次打開一個，讀裡面的字句，再打開下一個。",
  verbLabel: "打開",
  labels: ["示意模型", "現代改編"],
  // One point per thing the registry text asks to be understood about action:
  // arising, diversity, result, cessation, and the path to cessation.
  // Each snippet is quoted in the view on its own, one point at a time, under its
  // own claim/evidence caption; the two transmissions are never merged into one reading.
  points: [
    { id: "arising", label: "生起", witness: "claim", field: "story", snippet: "兩本都以接觸（漢譯更樂）為業生起的條件" },
    { id: "diversity", label: "差異", witness: "claim", field: "differences", snippet: "共同的起因、差異、止息和八正道骨架可以並讀" },
    { id: "result", label: "果報", witness: "claim", field: "story", snippet: "有何差異與果報" },
    { id: "cessation", label: "止息", witness: "claim", field: "story", snippet: "指出觸的止息與業的止息" },
    { id: "path", label: "通向止息之道", witness: "claim", field: "statement", snippet: "止息及通向止息之道" },
  ],
  staticFrames: [
    { caption: "桌上有五個沒有打開的小盒，盒面朝上，旁邊空著一塊地方可以打開。（示意）" },
    { caption: "打開一個小盒，盒蓋翻開，裡面只放著一張字條。（示意）" },
    { caption: "把打開的盒子收起，再打開另一個小盒，字條換成下一張。（示意）" },
    { caption: "五個盒子都打開過之後，盒蓋都可以收起，字條一句一句分開看。（示意）" },
    { caption: "盒子和字條是現代畫的示意，登錄摘要（非經文逐字）見下方出處與來源。（示意）" },
  ],
  closing: {
    saw: "你一次打開一個小盒，讀完這一張，把它收起，再打開下一張。五張都打開過之後，收束裡分開列出兩本的登錄摘要和限制，差異那一段照登錄字句列在清單上方，不併成一句。",
    // Verbatim copy of the registry limitations field.
    limits: "業果及不同趣向是宗教性文本主張，不是科學測得的分數，不能由一個捐款或一種意向推算全部果報。現代虛構案例只分開已作行為、意向與未來修正；完成更正不表示既有影響消失，更不表示遊戲證得漏盡。",
  },
  quotes: [
    { witness: "E00-INTENT-AN663", field: "support", snippet: "33.3–5 意向與身語意" },
    { witness: "E00-INTENT-MA111", field: "support", snippet: "600a23–26 思、已思業、更樂" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "意向與有意行為是重要內容" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-INTENT-AN663": "《增支部》6.63 Nibbedhikasutta",
    "E00-INTENT-MA111": "《中阿含經》第111經《達梵行經》",
  },
  // Verbatim copy of the registry differences field, rendered on its own with its caption.
  differences: "AN 6.63:33.3–5 明說意向為業並列身語意，果報分三時；中阿含111說「思、已思業」，果報分黑、白、黑白與不黑不白而盡業等類。共同的起因、差異、止息和八正道骨架可以並讀；不把三時與黑白等果報混成兩本共同分類，不把漢譯思／已思業當逐字巴利翻譯。",
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "小盒是現代改編的示意圖，不是歷史重建。",
  panelLabel: "小盒與打開的地方",
  cardsLabel: "小盒：按一個小盒鈕打開，或拖到打開的地方",
  boardLabel: "打開的地方",
  boardSub: "拖一個小盒到這裡放開，或按小盒鈕",
  dragHint: "可以用手拖小盒到打開的地方放開，也可以按小盒鈕，效果一樣。",
  nothingOpen: "還沒有打開著的格。按一個小盒鈕，或把小盒拖到打開的地方。",
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "小盒都還沒有打開。按一個小盒鈕打開，或把小盒拖到打開的地方。",
  openedCaption: (label) => `「${label}」打開了。字條上的字句標著出處欄位。`,
  alreadyOpened: (label) => `「${label}」已經打開著了。想看下一格，按另一個小盒鈕，或先收起這一格。`,
  droppedAway: "小盒還在桌上，沒有打開。按小盒鈕，或把小盒拖到打開的地方放開。",
  boardHint: "把小盒拖到這塊地方放開，或按小盒鈕，效果一樣。",
  retryCaption: "這一格收起來了。已經打開過的小盒還記在下面的清單，可以再打開看。",
  resetCaption: "全部重來：小盒都蓋起來了，還沒有打開任何一格。",
  nothingToRetry: "現在沒有打開著的那一格可以收起。按一個小盒鈕打開，或把小盒拖到打開的地方。",
  tryOther: "再打開另一格，一格一格看。",
  allCaption: "五格都打開過了。往下看收束。",
  pointOpenNow: "現在打開著",
  pointOpenedBefore: "打開過",
  pointNotOpened: "還沒有打開",
  readoutTitle: "打開過的小盒",
  readoutEmpty: "打開小盒之後，這裡會列出打開過的格。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  differencesHeading: "兩個版本的差異",
  readoutNote: "盒與字條是現代改編的示意擺法。一格打開時，其他格的字條不在眼前；這裡只逐格呈現登錄字句，不把兩本的分類併成一表。",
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
  sound: { open: "（輕輕打開的聲音）" },
};
