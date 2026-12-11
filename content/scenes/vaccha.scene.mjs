// Scene data for 六次追問 (claim C20-003-R9-01; witnesses E64-MN73, E64-SA964).
// Registry apparatus is rendered verbatim; the shared builder exempts exact registry text from the product-term scan.
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vaccha/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vaccha",
  title: "六次追問",
  claim: "C20-003-R9-01",
  witnessesShown: ["E64-MN73", "E64-SA964"],
  invite: "小路上有六站。按一站的問句往前走，看看登錄裡那一問的回覆。",
  verbLabel: "問",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "一條小路在畫面裡彎過去，路旁放著六張空卡。（示意）" },
    { caption: "把第一張問卡放到小路第一站，卡旁列出登錄摘要和欄位。（示意）" },
    { caption: "一站一站往前走，走到後面的站，前面站的卡還在路上。（示意）" },
    { caption: "收回剛才那一站的卡，卡回到卡池，其他站還在。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你一站一站往前走，每打開一問，只看那一問在兩本登錄裡各是怎樣寫的，兩本的文字分開列，不併成一句。走到最後一站，小路六站都打開過了，可以往下看差異和限制。",
    // Verbatim copy of the registry limitations field.
    limits: "限定共同對話、貪瞋癡的善不善、不同弟子成就、譬喻及婆蹉自身求道脈絡。出家男女漏盡及不還等是經典的解脫教說與敘事，不是現代人口統計、臨床實驗或證明來世與神通；不由此推論僧團所有制度完全平等，不把不同在家果位當成性別門檻。另一本《別譯雜阿含》198正文已讀，部派歸屬和獨立性未確認，單列PENDING；AN8.51同巴利家族且屬另一創立敘事，不作本對話第三見證。",
  },
  quotes: [
    { witness: "E64-MN73", field: "support", snippet: "明說眾多比丘尼於現法漏盡心解脫慧解脫" },
    { witness: "E64-SA964", field: "support", snippet: "246c12–16 比丘尼眾多漏盡" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "出家與在家男女都有朝向解脫的修行道路" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E64-MN73": "《中部》第73經 Mahāvacchasutta（大婆蹉經）",
    "E64-SA964": "《雜阿含經》第964經（婆蹉出家）",
  },
  // Verbatim copy of the registry differences field.
  differences: "巴利先問出家男女，再依性別分問在家修梵行及享欲樂者；雜阿含先問修梵行的在家男女，後問享欲樂的男女。巴利在兩類在家享欲者的答覆均說越疑、不再依賴他人，未指定該段男女各自的果位；雜阿含在男性答覆寫一來（斯陀含），女性寫入流（須陀洹），不能把這當作性別能力的最高限制。巴利是恆河向海，漢譯是大雨水流而下；兩本開場細節、數量措辭、婆蹉表示願等待的時長不同，修行所列神通等細節亦有差別。",
  // The six successive questions, in the claim dialogueHeaders order. Each label is the verbatim
  // dialogueHeaders.label for its key; each answer snippet is the verbatim segmentReadings answer
  // of that witness for that group, kept separate per witness and never merged into one sentence.
  questions: [
    {
      key: "monks",
      label: "比丘",
      answers: {
        "E64-MN73": { locator: "MN73:7.2–7.3", snippet: "不是只有一百至五百人，而有更多比丘於現法漏盡、心解脫與慧解脫。" },
        "E64-SA964": { locator: "SA964 T02.246c08–12", snippet: "不只一、二、三，乃至五百；有眾多比丘漏盡、不受後有。" },
      },
    },
    {
      key: "nuns",
      label: "比丘尼",
      answers: {
        "E64-MN73": { locator: "MN73:8.2–8.3", snippet: "不只一百至五百，而有更多比丘尼在現法自證無漏心解脫、慧解脫。" },
        "E64-SA964": { locator: "SA964 T02.246c12–16", snippet: "不只一、二、三，乃至五百；有眾多比丘尼於此法、律漏盡，不受後有。" },
      },
    },
    {
      key: "laymen-celibate",
      label: "在家修梵行的男性",
      answers: {
        "E64-MN73": { locator: "MN73:9.2–9.3", snippet: "眾多白衣修梵行的男弟子斷五下分結，於所生處般涅槃、不再返回。" },
        "E64-SA964": { locator: "SA964 T02.246c16–20", snippet: "眾多修梵行的優婆塞斷五下分結，成阿那含，不復還生此。" },
      },
    },
    {
      key: "laywomen-celibate",
      label: "在家修梵行的女性",
      answers: {
        "E64-MN73": { locator: "MN73:11.2–11.3", snippet: "眾多白衣修梵行的女弟子斷五下分結，於所生處般涅槃、不再返回。" },
        "E64-SA964": { locator: "SA964 T02.246c21–25", snippet: "眾多修梵行的優婆夷斷五下分結，成阿那含，不復還生此。" },
      },
    },
    {
      key: "laymen-house",
      label: "有家庭欲樂的男性",
      answers: {
        "E64-MN73": { locator: "MN73:10.2–10.3", snippet: "有眾多遵從教誡的在家男弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。" },
        "E64-SA964": { locator: "SA964 T02.246c26–247a02", snippet: "眾多有妻子及生活享受的優婆塞斷三結、貪瞋癡薄，得斯陀含（一來）；不能當作全部男性的上限。" },
      },
    },
    {
      key: "laywomen-house",
      label: "有家庭欲樂的女性",
      answers: {
        "E64-MN73": { locator: "MN73:12.2–12.3", snippet: "有眾多遵從教誡的在家女弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。" },
        "E64-SA964": { locator: "SA964 T02.247a02–08", snippet: "眾多有家庭生活及欲樂的優婆夷斷三結，得須陀洹（入流）；不能當作女性能力的上限。" },
      },
    },
  ],
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "小路是現代改編的示意圖，不是歷史重建。",
  panelLabel: "六問小路",
  cardsLabel: "問卡：按一張問卡往前走，或拖到小路站牌",
  boardLabel: "小路站牌",
  boardSub: "拖一張問卡到這裡放開，或按問卡鈕",
  dragHint: "可以用手拖問卡到站牌上放開，也可以按問卡鈕，效果一樣。問句要按順序，一站一站往前走。",
  retry: "收回這一站",
  reset: "全部重來",
  startCaption: "小路六站都還沒打開。按第一張問卡往前走，或把問卡拖到站牌。",
  askedCaption: (label) => `「${label}」這一問打開了。只看這一問的回覆，兩本分開列在下面。`,
  alreadyAsked: (label) => `「${label}」這一問已經打開了。想看下一問，按下一張問卡。`,
  outOfOrder: (label, nextLabel) => `還沒輪到「${label}」。要按順序，先問「${nextLabel}」。`,
  droppedAway: "問卡還在卡池，沒有放到站牌。按問卡鈕，或把問卡拖到站牌上放開。",
  boardHint: "把問卡拖到這塊站牌上放開，或按問卡鈕，效果一樣。",
  retryCaption: "剛才那一站收回了。已經打開過的站還記在下面的清單，可以再打開。",
  resetCaption: "全部重來：六站都還沒打開，問卡回到卡池。",
  nothingToRetry: "現在沒有剛打開的那一站可以收回。按一張問卡往前走，或把問卡拖到站牌。",
  tryOther: "再往前走一站，看看下一問。",
  allCaption: "六站都打開過了。往下看收束。",
  cardOnPath: "在小路上",
  cardInPool: "還在卡池",
  readoutTitle: "走過的站",
  readoutEmpty: "往前走之後，這裡會列出走過的站。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "小路和問卡是現代改編的示意走法。兩本的回覆分開列，不併成一句；這裡只跟著登錄裡的問句次序往前走。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  diffHeading: "兩本的差異",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  claimSource: "命題登錄",
  summaryMark: "（登錄摘要，非經文逐字）",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeEvidenceAnswer: (claimId, witness, locator) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：segmentReadings[].answer｜定位：${locator}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { ask: "（輕輕的放下聲）" },
};
