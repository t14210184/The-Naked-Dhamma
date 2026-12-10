// Scene data for 安居後的邀請 (claim C11-015-R9-01; witnesses E50-PALI, E50-DHARM, E50-MAHI, E50-SARVA, E50-MAHA, E50-MULA).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/vinaya-pavarana/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-pavarana",
  title: "安居後的邀請",
  claim: "C11-015-R9-01",
  witnessesShown: ["E50-PALI", "E50-DHARM", "E50-MAHI", "E50-SARVA", "E50-MAHA", "E50-MULA"],
  invite: "木板牆上有六格面板。開一格看看，裡面寫著那一位傳承在登錄摘要裡的說法。",
  verbLabel: "開",
  labels: ["現代改編", "分格示意"],
  staticFrames: [
    { caption: "一面木板牆上有六格可以打開的面板，面板都關著。（示意）" },
    { caption: "把一格面板打開，裡面的紙條寫著該傳承的登錄摘要。（示意）" },
    { caption: "一格一格打開，每格的摘要各自標明出處，不併成同一句。（示意）" },
    { caption: "六格都打開了，出處與登錄欄位分開看。（示意）" },
    { caption: "開面板是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "六格面板一格一格打開，每格裡的紙條各自寫著一位傳承在登錄摘要中的說法，標明證據編號與登錄欄位。格與格的字句分開，不併成一句；全部打開後往下看收束。",
    // Verbatim copy of the registry differences field.
    differences: "巴利、十誦及根本說一切有部指定戒條明列二部僧；四分、五分指定戒條著重向比丘僧請求三事；摩訶僧祇律指定第八敬法段明列二眾及代表作法，不是相同的獨立波逸提條。四分律的代表、同行、十四／十五日、遣信與危難例外，摩訶僧祇律的翌日、十六／十七日及越敬法，不能合成一套共同日期與罪責。",
    // Verbatim copy of the registry limitations field.
    limits: "只准入安居後邀請見聞疑的共同制度；不宣稱創立故事、規範日期、罪級或全部例外皆共有。見聞疑是原典所列的請舉事項，不等於現代事實認定或每一項都已證明過失；下方圖書室是明示虛構的查證練習，不是自恣儀式或當代律學裁決。未讀完根有回指釋罪、僧祇獨立相應戒條及梵藏平行本。",
  },
  quotes: [
    { witness: "E50-PALI", field: "support", snippet: "明列安居後向二部僧，以所見、所聞、所疑三種情形自恣" },
    { witness: "E50-DHARM", field: "support", snippet: "安居後向比丘僧說三事自恣" },
    { witness: "E50-MAHI", field: "support", snippet: "安居竟不從比丘僧請見聞疑罪為波逸提" },
    { witness: "E50-SARVA", field: "support", snippet: "未在二部僧中求三事自恣" },
    { witness: "E50-MAHA", field: "support", snippet: "安居竟二眾中受自恣" },
    { witness: "E50-MULA", field: "support", snippet: "學處明列安居後二部眾見聞疑三事作隨意（自恣）" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E50-PALI": "《巴利律》比丘尼波逸提57（Apavāraṇāsikkhāpada）",
    "E50-DHARM": "《四分律》比丘尼戒指定段",
    "E50-MAHI": "《五分律》比丘尼戒指定段",
    "E50-SARVA": "《十誦律》比丘尼第150事",
    "E50-MAHA": "《摩訶僧祇律》第八敬法指定段",
    "E50-MULA": "《根本說一切有部苾芻尼毘奈耶》第129學處",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "分格示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把桌上的紙條拖到一格面板上放開，也可以按下面的按鈕，效果一樣。",
  openPanel: (label) => `開${label}這一格`,
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "六格面板都關著，桌上放著一張紙條。開一格，或把紙條拖到一格面板上。",
  openedCaption: (label) => `${label}這一格打開了。紙條上的字句標明出處。`,
  alreadyOpened: "這一格已經打開了。想看別格，按別格的鈕，或把紙條拖到別格上。",
  droppedMiddle: "紙條還在桌上，沒有放到面板上。按鈕，或把紙條拖到一格面板上。",
  retryCaption: "最上面那一格收起來了。已經打開的格子還開著，可以繼續開別格。",
  resetCaption: "全部重來：六格面板都關起來了。",
  nothingToRetry: "現在沒有打開的這一格，不用收。開一格看看。",
  tryOther: "再開另一格比比看。",
  allCaption: "六格都打開了。往下看收束。",
  readoutTitle: "六格裡的字句",
  readoutEmpty: "打開一格之後，這裡會列出該格的登錄摘要和出處。",
  panelHeading: (label) => `這一格｜${label}`,
  readoutNote: "每格的字句分開列，不併成一句。紙條也可以用拖曳放到面板上，按鈕的效果相同。",
  citeQuote: (claimId, sourceId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  diffHeading: "傳本之間的差異",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { open: "（木板輕滑的聲音）" },
};