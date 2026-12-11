// Scene data for 四項任務 (claim C11-002-R9-01; witnesses E17-SN5611, E17-SA379).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/four-truths/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "four-truths",
  title: "四項任務",
  claim: "C11-002-R9-01",
  witnessesShown: ["E17-SN5611", "E17-SA379"],
  invite: "桌上有四塊牌和四個位置。把牌放到位置上看看，下面會出現登錄裡的文字。",
  verbLabel: "配",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "一隻輪子，四塊牌放在架子上，四個空位排成一列。（示意）", art: "wheel.svg" },
    { caption: "拿起一塊牌，放到其中一個空位上，牌就停在那裡。（示意）", },
    { caption: "四塊牌都放好之後，四個位置都有牌停著。（示意）" },
    { caption: "放錯位置也不會怎樣：下面照樣列出那個位置在登錄裡的文字。（示意）" },
    { caption: "牌與位置是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "四塊牌各停在一個空位上，下面逐項列出登錄裡的文字；牌放到的位置若不一樣，列出的就是那個位置的文字。畫面上只有牌的移動，沒有別的計算。",
    // Verbatim copy of the registry limitations field.
    limits: "准入限指定兩本共同的四諦、三轉十二行與敘事；不以本次對讀證明八正道完整定義、所有苦因、超自然事件、歷史逐字實錄或玩家已經解脫。轉輪只是查讀經文的操作，不是修證測驗。",
  },
  quotes: [
    { witness: "E17-SN5611", field: "support", snippet: "知、應知／斷／證／修與已完成" },
    { witness: "E17-SA379", field: "support", snippet: "應知、斷、作證、修" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E17-SN5611": "《相應部》SN 56.11 轉法輪經",
    "E17-SA379": "《雜阿含經》第379經 轉法輪經",
  },
  // The four positions and the four tiles. Every label and tile text is a literal substring of the
  // named claim field (story), captioned with the claim id and that field name wherever it is shown.
  truths: [
    { key: "suffering", label: "苦", taskText: "苦應充分認識" },
    { key: "origin", label: "苦的集起", taskText: "苦的集起應斷除" },
    { key: "cessation", label: "苦的止息", taskText: "苦的止息應親自證知" },
    { key: "path", label: "走向止息的道路", taskText: "走向止息的道路應修習" },
  ],
  truthClaimId: "C11-002-R9-01",
  truthField: "story",
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手拖架子上的牌到空位放開，也可以按下面的按鈕，效果一樣。先按一塊牌，再按一個位置，牌就會過去。",
  trayLabel: "架子",
  matLabel: "空位",
  startCaption: "架子上有四塊牌，下面排著四個空位。拖一塊牌過去，或先按牌再按位置。",
  // The view appends the citation (claim id + field from extras) to these captions, so the
  // rendered caption still carries 登錄摘要，非經文逐字｜命題 ...｜登錄欄位：story.
  placedCaption: (label, taskText) => `${label}。登錄寫：${taskText}`,
  mismatchedCaption: (label, placedText, ownText) => `${label}。你放的牌寫著「${placedText}」。登錄寫${label}是：${ownText}`,
  selectOwnCaption: (label, ownText) => `${label}。登錄寫：${ownText}`,
  alreadyThere: "那塊牌已經在那個位置上了。想換位置，把它拖到別的空位，或先選別的牌再按位置。",
  needTileFirst: "先選一塊牌，再按位置。牌在下面的按鈕列裡。",
  nothingPlaced: "還沒有牌放上去。選一塊牌，再選一個位置，或把牌拖過去。",
  droppedOff: "牌還沒有放到空位上。請拖到四個空位之一，或用下面的按鈕選牌再放。",
  retry: "收回重配",
  reset: "全部重來",
  retryHint: "把牌收回架子，再重新放到位置上。",
  retryCaption: "牌都收回架子了。再選一塊牌，放到位置上。",
  resetCaption: "全部重來：牌回到架子，四個位置都還空著。",
  tryOther: "再把別的牌放到別的位置看看。",
  allCaption: "四個位置都有牌了。往下看收束。",
  selectTaskLabel: (taskText) => `選牌：${taskText}`,
  placeLabel: (label) => `放到：${label}`,
  selectedHint: "牌面文字見下方說明。選好牌之後，按一個位置放過去。",
  quoteNote: "牌面與位置名稱是專案登錄中的摘要，不是經文逐字，也不是現代改編。完整故事與出處按「這段出自哪裡」。",
  readoutTitle: "示意情形：牌停在哪裡",
  readoutEmpty: "放下去之後，這裡會逐項列出登錄裡的文字。",
  readoutRow: (label, placedText) => `${label}：${placedText}`,
  readoutOwn: (label, ownText) => `登錄寫${label}是：${ownText}`,
  readoutAll: "四個位置都有牌了。往下看收束。",
  readoutNote: "牌的移動是現代改編的示意。這裡只呈現牌停在哪裡，不做別的計算。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字，也不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { placed: "（輕輕放下的聲音）" },
};
