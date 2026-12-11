// Scene data for 半月教誡，請求與接受 (claim C11-016-R9-01;
// witnesses E51-PALI, E51-DHARM, E51-MAHI, E51-SARVA, E51-MAHA, E51-MULA).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vinaya-ovada/scene.test.mjs against scripts/data, read-only.)
// One verb: separate the request card from the acceptance card on a half-month calendar strip.
// Request rows are the registry wording that carries a seeking word （詢問／求／乞／請）; acceptance rows
// are the registry wording that carries 「受」. A tradition with no such wording on a card is left out
// of that card rather than given an invented line, and the two cards are never merged.

export default {
  id: "vinaya-ovada",
  title: "半月教誡，請求與接受",
  claim: "C11-016-R9-01",
  witnessesShown: ["E51-PALI", "E51-DHARM", "E51-MAHI", "E51-SARVA", "E51-MAHA", "E51-MULA"],
  invite: "日曆條上有請求格和接受格。先把請求卡分到請求格，再把接受卡分到接受格；兩張卡分開看。",
  verbLabel: "分",
  labels: ["現代改編", "雙格示意"],
  // One entry per card the player can separate onto the calendar strip. Each witness row is bound
  // to that witness alone through the evidence `support` field; rows are shown one per witness,
  // never merged across witnesses or across the request/acceptance cards.
  cards: [
    {
      id: "request", label: "請求卡", slotLabel: "請求格",
      witnesses: [
        { witness: "E51-PALI", field: "support", snippet: "每半月須向比丘僧詢問布薩" },
        { witness: "E51-DHARM", field: "support", snippet: "另列半月不求教授" },
        { witness: "E51-MAHI", field: "support", snippet: "制半月不乞教誡師為波逸提" },
        { witness: "E51-SARVA", field: "support", snippet: "第151事制半月不求教誡為波夜提" },
        { witness: "E51-MAHA", field: "support", snippet: "半月布薩日可由一切尼僧或遣使問布薩、請教誡" },
        { witness: "E51-MULA", field: "support", snippet: "第126學處制半月求教授" },
      ],
    },
    {
      id: "acceptance", label: "接受卡", slotLabel: "接受格",
      // Only the two transmissions whose registry wording carries 「受」 appear here, matching the
      // claim differences field: 四分及十誦另分求與受的戒條. The other transmissions are not given
      // invented acceptance lines; they stay on the request card and in the verbatim differences.
      witnesses: [
        { witness: "E51-DHARM", field: "support", snippet: "先述不往受教授" },
        { witness: "E51-SARVA", field: "support", snippet: "第152事另制無病不往受教誡為波夜提" },
      ],
    },
  ],
  staticFrames: [
    { art: "calendar.svg", caption: "一條日曆條，條上有請求格和接受格，中間放著兩張卡。（示意）" },
    { caption: "把請求卡分到請求格，卡停在左邊的格子，格旁列出登錄字句和出處。（示意）" },
    { caption: "把接受卡分到接受格，接受卡停在右邊的格子，兩張卡不疊在一起。（示意）" },
    { caption: "請求格與接受格分開，兩格旁的字句各自標明出處，不併成一句。（示意）" },
    { caption: "卡片與日曆條是現代改編的示意，登錄摘要（非經文逐字）見下方出處。（示意）" },
  ],
  closing: {
    saw: "請求卡分到請求格，接受卡分到接受格，兩張卡分開停著。卡分到格之後，旁邊會列出該格的登錄字句和出處，兩格的字句不併在一起。畫面裡的日曆條只是現代改編的示意格子，不是古代程序的重現。",
    // Verbatim copy of the registry limitations field.
    limits: "只准入可核的定期求教誡共同規範，個別程序與故事作異文。尚未讀完僧祇獨立相應罪條、根有回指釋罪、其他梵藏見證。此處的現代虛構共學聯絡模型不執行古代教誡、羯磨，不判斷罪責、現代性別權利或律學效力。",
  },
  quotes: [
    { witness: "E51-PALI", field: "support", snippet: "每半月須向比丘僧詢問布薩" },
    { witness: "E51-DHARM", field: "support", snippet: "另列半月不求教授" },
    { witness: "E51-MAHI", field: "support", snippet: "制半月不乞教誡師為波逸提" },
    { witness: "E51-SARVA", field: "support", snippet: "第151事制半月不求教誡為波夜提" },
    { witness: "E51-MAHA", field: "support", snippet: "半月布薩日可由一切尼僧或遣使問布薩、請教誡" },
    { witness: "E51-MULA", field: "support", snippet: "第126學處制半月求教授" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "定期提出請求，與實際接受教誡不是同一件事" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E51-PALI": "《巴利律》比丘尼波逸提59",
    "E51-DHARM": "《四分律》比丘尼戒指定段",
    "E51-MAHI": "《五分律》比丘尼戒指定段",
    "E51-SARVA": "《十誦律》比丘尼第151、152事",
    "E51-MAHA": "《摩訶僧祇律》第六敬法指定段",
    "E51-MULA": "《根本說一切有部苾芻尼毘奈耶》第126、127學處",
  },
  // Verbatim copy of the registry differences field. Rendered word for word in the closing;
  // never reworded, and never used to merge the two cards into one rule.
  apparatus: {
    differences: "共同的是半月向比丘僧求教誡相關制度；巴利及僧祇所讀段把布薩詢問與教誡聯繫在一起，四分及十誦另分求與受的戒條，五分所讀段著重乞教誡師，根有第126學處求教授、第127學處作長淨分開。代表、日期、無師、病與危難等規定應分本；不得把所有例外移入每一部律。",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "雙格示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  panelLabel: "卡片與日曆條",
  cardsLabel: "卡片：按一張卡分到對應的格子，或拖到格子",
  stripLabel: "日曆條：請求格與接受格",
  dragHint: "可以用手拖卡片到對應的格子放開，也可以按卡片鈕，效果一樣。",
  slotHint: "把對應的卡拖到這裡放開，或按卡片鈕",
  slotEmpty: "這格還空著",
  slotFilled: "這張卡在這格",
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "兩張卡都在中間，日曆條兩格都空著。按一張卡分到格子，或把卡拖到格子。",
  requestCaption: "請求卡分到請求格了。格旁的字句逐行標明出處。",
  acceptanceCaption: "接受卡分到接受格了。格旁的字句逐行標明出處。",
  alreadyRequest: "請求卡已經在請求格了。想看另一格，按另一張卡的鈕。",
  alreadyAcceptance: "接受卡已經在接受格了。想看另一格，按另一張卡的鈕。",
  crossRequest: "請求卡不能放到接受格。請求與接受分開，一卡一格；想放請求卡，按請求卡的鈕，或把請求卡拖到請求格。",
  crossAcceptance: "接受卡不能放到請求格。請求與接受分開，一卡一格；想放接受卡，按接受卡的鈕，或把接受卡拖到接受格。",
  droppedMiddle: "卡還在中間，沒有分到格子。按卡片鈕，或把卡拖到對應的格子上。",
  retryCaption: "這一格先收起來了。已經分好的卡還在格子上，可以繼續分另一張卡。",
  resetCaption: "全部重來：兩張卡回到中間，兩格都還空著。",
  nothingToRetry: "現在沒有分起來的這一格，不用收。選一張卡分到格子。",
  tryOther: "再把另一張卡分到另一格。",
  bothCaption: "兩格都分好了。往下看收束。",
  cardInMiddle: "還在中間",
  cardOnStrip: "已分到格子",
  readoutTitle: "兩格上的字句",
  readoutEmpty: "分到格子之後，這裡會列出該格的登錄摘要和出處。",
  headingRequest: "請求格的字句",
  headingAcceptance: "接受格的字句",
  acceptanceNote: "接受格只放登錄字句裡有「受」一行的傳承；沒有這一行的傳承不補字句，差異說明在收束裡逐字列出。",
  readoutNote: "兩格的字句分開列，不併成一句。卡片也可以用拖曳分到格子，按鈕的效果相同。",
  differencesHeading: "差異說明",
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
  sound: { request: "（卡片輕放的聲音）", acceptance: "（卡片輕放的聲音）" },
};
