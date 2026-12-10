// Scene data for 五類觀察窗 (claim C11-002-R9-02; witnesses E17-SN2259, E17-SA34, E17-DG-VIN, E17-MAHI-VIN, E17-MSV-VIN).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/anatta/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "anatta",
  title: "五類觀察窗",
  claim: "C11-002-R9-02",
  witnessesShown: ["E17-SN2259", "E17-SA34", "E17-DG-VIN", "E17-MAHI-VIN", "E17-MSV-VIN"],
  invite: "一格一格打開觀察窗，每次只看一格。先按一格牌，或把牌拖到窗上。",
  verbLabel: "開",
  labels: ["示意模型", "現代改編"],
  // One tile per aggregate word in the registry aggregateNames list, in registry order.
  // The claim snippet is a literal substring of the claim `statement` field that names the tile.
  // `witnessQuotes` lists, per witness, a literal substring of that witness `support` field that
  // also names the tile. Witnesses whose support text does not name the tile are left out of
  // that window; nothing is merged and no witness text is rewritten.
  aggregates: [
    {
      id: "form",
      label: "色",
      witness: "claim",
      field: "statement",
      snippet: "色、受、想、行、識五類身心經驗",
      witnessQuotes: [
        { witness: "E17-SN2259", field: "support", snippet: "色等非我、若是我則不致病苦且可隨意控制" },
        { witness: "E17-DG-VIN", field: "support", snippet: "色無我、不能隨意令色如此，受想行識同" },
        { witness: "E17-MSV-VIN", field: "support", snippet: "五蘊無我與疾苦、不能隨意作色" },
      ],
    },
    {
      id: "feeling",
      label: "受",
      witness: "claim",
      field: "statement",
      snippet: "受、想、行、識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察。",
      witnessQuotes: [
        { witness: "E17-SA34", field: "support", snippet: "五受陰如實觀察與解脫" },
        { witness: "E17-DG-VIN", field: "support", snippet: "色無我、不能隨意令色如此，受想行識同" },
        { witness: "E17-MAHI-VIN", field: "support", snippet: "無常苦非我三問，受想行識亦如是" },
      ],
    },
    {
      id: "perception",
      label: "想",
      witness: "claim",
      field: "statement",
      snippet: "想、行、識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察。",
      witnessQuotes: [
        { witness: "E17-DG-VIN", field: "support", snippet: "色無我、不能隨意令色如此，受想行識同" },
        { witness: "E17-MAHI-VIN", field: "support", snippet: "無常苦非我三問，受想行識亦如是" },
      ],
    },
    {
      id: "formation",
      label: "行",
      witness: "claim",
      field: "statement",
      snippet: "行、識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察。",
      witnessQuotes: [
        { witness: "E17-DG-VIN", field: "support", snippet: "色無我、不能隨意令色如此，受想行識同" },
        { witness: "E17-MAHI-VIN", field: "support", snippet: "無常苦非我三問，受想行識亦如是" },
      ],
    },
    {
      id: "consciousness",
      label: "識",
      witness: "claim",
      field: "statement",
      snippet: "識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察。",
      witnessQuotes: [
        { witness: "E17-DG-VIN", field: "support", snippet: "色無我、不能隨意令色如此，受想行識同" },
        { witness: "E17-MAHI-VIN", field: "support", snippet: "無常苦非我三問，受想行識亦如是" },
      ],
    },
  ],
  staticFrames: [
    { caption: "木板上放著幾格牌，牌上只有一字，畫面是現代改編。（示意）" },
    { caption: "把一格牌拖到觀察窗上放開，窗裡列出登錄摘要和欄位。（示意）" },
    { caption: "再打開另一格，窗只開一格，剛才那格還記在下面的清單裡。（示意）" },
    { caption: "收起窗裡這一格，其他看過的格還記在清單裡。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把牌一格一格拖到窗上，或按牌上的鈕打開窗，窗每次只開一格。收起這一格之後，看過的牌還記在下面的清單裡。窗裡的字句分開列出，各自標明出處，不併成一句話。",
    // Verbatim copy of the registry limitations field.
    limits: "准入限五本共同的五類、無常、苦、非我之問答、如實觀察及解脫敘事。控制論證及詳細分類留作分本對讀，不宣稱現存SA34已校正。非我不等於身體不存在、放棄自我照護或否認個人責任；虛構茶杯案只是觀察條件和記錄的示意，不驗證非我、不判定修證，也不把五蘊當成五個固定器官。",
  },
  quotes: [
    { witness: "E17-SN2259", field: "support", snippet: "色等非我、若是我則不致病苦且可隨意控制" },
    { witness: "E17-SA34", field: "support", snippet: "現存開首「不得／得」與巴利等本反向" },
    { witness: "E17-DG-VIN", field: "support", snippet: "無常苦變易問答及非我等關係、內外時空觀、厭患不著而解脫" },
    { witness: "E17-MAHI-VIN", field: "support", snippet: "內外與過未現皆如實見非我，厭離無染而解脫" },
    { witness: "E17-MSV-VIN", field: "support", snippet: "無可取、無怖畏而證圓寂，四人解脫、世間六阿羅漢" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E17-SN2259": "《相應部》SN 22.59 無我相經",
    "E17-SA34": "《雜阿含經》第34經",
    "E17-DG-VIN": "《四分律》鹿野苑教導段",
    "E17-MAHI-VIN": "《彌沙塞部和醯五分律》鹿野苑教導段",
    "E17-MSV-VIN": "《根本說一切有部毘奈耶破僧事》",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "牌格與觀察窗是現代改編的示意圖，不是歷史重建。",
  panelLabel: "牌格與觀察窗",
  tilesLabel: "牌格：按一格打開窗，或拖到觀察窗",
  windowLabel: "觀察窗",
  windowSub: "拖一格牌到這裡放開，或按牌上的鈕",
  dragHint: "可以用手拖牌格到觀察窗上放開，也可以按牌格上的按鈕，效果一樣。",
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "牌都在板上。按一格牌打開窗，或把牌拖到窗上。",
  openedCaption: (label) => `「${label}」這一格開在窗裡了。窗裡的字句分開列出，各自標明出處。`,
  reopenedCaption: (label) => `「${label}」又開在窗裡了。看過的格還記在下面的清單裡。`,
  alreadyOpen: (label) => `「${label}」已經開在窗裡這一格了。想看別格，按別格的牌，或把別格拖到窗上。`,
  droppedAway: "牌還在板上，窗沒有開。按牌上的鈕，或把牌拖到窗上放開。",
  windowHint: "把牌拖到這個窗上放開，或按牌上的鈕，效果一樣。",
  retryCaption: "窗收起來了。看過的格還記在下面的清單裡，可以再打開。",
  resetCaption: "全部重來：窗收起來了，牌都還沒有打開。",
  nothingToRetry: "現在窗裡沒有開著這一格，不用收。按一格牌打開窗，或把牌拖到窗上。",
  tryOther: "再開另一格，一格一格看。",
  allCaption: "五格都看過一遍了。往下看收束。",
  tileOpen: "窗裡這一格",
  tileSeen: "看過了",
  tileClosed: "還沒打開",
  readoutTitle: "看過的格",
  readoutEmpty: "打開窗之後，這裡會列出看過的格。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "牌和窗是現代改編的擺法。窗每次只開一格，字句分開列，不併成一句；這裡只呈現打開了哪一格，不判定修證。",
  windowEmpty: "窗還沒有開。按一格牌，或把牌拖到窗上。",
  windowHeading: (label) => `「${label}」這一格`,
  windowNote: "這裡只放登錄文字裡寫到這一格的傳本摘要，寫不到這一格的傳本不在這裡出現；全部傳本的出處見下方原典出處。",
  closingTitle: "收束",
  seeClosing: "看收束",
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
  sound: { open: "（輕輕的開窗聲）" },
};
