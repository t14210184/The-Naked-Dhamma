// Scene data for 亡者布施 (claim C00-009-R9-01; witnesses E00-AN10.177, E00-SA1041).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/dead/scene.test.mjs against scripts/data, read-only.)
// The table scene only sets the same offering beside one card at a time; it shows no place beyond the table.

export default {
  id: "dead",
  title: "亡者布施",
  claim: "C00-009-R9-01",
  witnessesShown: ["E00-AN10.177", "E00-SA1041"],
  invite: "桌上有一份布施的東西，旁邊有幾張卡。先把東西擺到一張卡旁看看，再擺到另一張卡旁比比看。",
  verbLabel: "擺",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "桌上放著一份布施的東西，旁邊有幾張卡，卡上沒有畫人。（示意）" },
    { caption: "把東西擺到一張卡旁：東西停在卡邊，對照列多出一列登錄摘要。（示意）" },
    { caption: "再把同一份東西擺到另一張卡旁：東西移到那張卡邊，前一列還留在對照列裡。（示意）" },
    { caption: "每張卡旁都擺過之後，對照列並排放著各列登錄摘要。（示意）" },
    { caption: "畫面是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "同一份布施的東西先後擺到每張卡旁，每擺一次，對照列就多一列登錄摘要；換到下一張卡，前一列仍留著。畫面只把東西擺在桌上的卡旁，沒有畫任何去處裡的景象。",
    // Verbatim copy of the registry limitations field.
    limits: "古代宗教世界觀不是科學確認的亡者去處、功德物流或付費保證。不評判喪親者是否做得夠；天界條文的版本矛盾亦不提供現代超自然證據。互動的文本比較只處理假設，另一個現代虛構交付桌只顯示物資能否送達，兩者互不證成。現實亡者去處與受益未知。",
  },
  quotes: [
    { witness: "E00-AN10.177", field: "support", snippet: "亡者受用條件、其他符合親族、施者施果與業行" },
    { witness: "E00-SA1041", field: "support", snippet: "入處餓鬼、其他親族知識、施者不失施果" },
  ],
  claimQuotes: [
    { claim: "C00-009-R9-01", field: "story", snippet: "兩本都說施者施果不失，但回答的條件不同", witnesses: ["E00-AN10.177", "E00-SA1041"] },
    { claim: "C00-009-R9-01", field: "differences", snippet: "同一傳承的校本差異不計新獨立見證；未核各原刊與手稿，不斷定異文起源，也不默補否定詞", witnesses: ["E00-AN10.177", "E00-SA1041"] },
  ],
  related: ["giving", "salt"],
};

// View-only additions. Not part of the frozen scene schema (named exports, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-AN10.177": "《增支部》AN10.177〈生聞經〉",
    "E00-SA1041": "《雜阿含》第1041經〈生聞經〉",
  },
};

// Per-beneficiary readout snippets. Every snippet is a literal substring of the named claim field;
// the view captions each one with the claim id, the real field name, and （登錄摘要，非經文逐字）.
// heaven carries both the variant wording and the story sentence that refuses a settled common answer.
export const beneficiaryRows = {
  hell: [{ field: "differences", snippet: "AN10.177:3–5明列地獄、畜生、人不適合" }],
  animal: [{ field: "differences", snippet: "AN10.177:3–5明列地獄、畜生、人不適合" }],
  human: [{ field: "differences", snippet: "AN10.177:3–5明列地獄、畜生、人不適合" }],
  hungry: [
    { field: "differences", snippet: "AN10.177:3–5明列地獄、畜生、人不適合，7段明列餓鬼境界可受用" },
    { field: "differences", snippet: "另區分餓鬼趣中的入處餓鬼" },
  ],
  heaven: [
    { field: "differences", snippet: "SA1041 T02.272b13–18另區分餓鬼趣中的入處餓鬼，未明列天界" },
    { field: "differences", snippet: "對應天界段作 na upakappati（不受益）" },
    { field: "story", snippet: "巴利天界句存在版本問題，不把它列為已確定的共同答案" },
  ],
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手拖桌上的東西到卡旁放開，也可以按下面的按鈕，效果一樣。",
  beneficiaries: { hell: "地獄", animal: "畜生", human: "人", hungry: "餓鬼", heaven: "天界" },
  placeHell: "擺到地獄卡旁",
  placeAnimal: "擺到畜生卡旁",
  placeHuman: "擺到人卡旁",
  placeHungry: "擺到餓鬼卡旁",
  placeHeaven: "擺到天界卡旁",
  retry: "收回東西",
  reset: "全部重來",
  trayLabel: "桌上的東西",
  startCaption: "桌上有一份布施的東西，旁邊有幾張卡，卡上沒有畫人。",
  placedCaption: (name) => `東西擺到${name}卡旁了。對照列多出一列登錄摘要。`,
  alreadyPlaced: (name) => `東西已經在${name}卡旁了。想換一張卡，直接按另一張卡的按鈕，或按「收回東西」。`,
  nothingToRetry: "東西還在桌上，不用收回。按一張卡的按鈕，把東西擺過去。",
  retryCaption: "東西收回桌上了。再擺到任何一張卡旁。",
  resetCaption: "全部重來：東西回到桌上，對照列清空了。",
  tryOther: "再擺到另一張卡旁比比看。",
  allCaption: "每張卡旁都擺過了。往下看收束。",
  readoutTitle: "對照列：登錄摘要並排",
  readoutEmpty: "擺下去之後，這裡會列出登錄摘要。",
  readoutAll: "每張卡旁都擺過了。各列並排在上方，可以逐列對照出處。",
  readoutNote: "每列都是登錄欄位的摘要片段，不是經文逐字；完整故事與出處見下方。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要片段，不是經文逐字，也不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { place: "（輕輕放下的聲音）" },
};
