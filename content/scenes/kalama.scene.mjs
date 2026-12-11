// Scene data for 伽藍面板 (claim C04-001-R9-01; witnesses E07-AN3.65, E07-MA16).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/kalama/scene.test.mjs against scripts/data, read-only.)
export default {
  id: "kalama",
  title: "伽藍面板",
  claim: "C04-001-R9-01",
  witnessesShown: ["E07-AN3.65", "E07-MA16"],
  invite: "面板上有幾張卡片。先選一張，拖到一個托盤上，或按托盤鈕放下，看看那一邊的說明。",
  verbLabel: "試",
  labels: ["示意模型", "現代改編"],
  // One card per registry word. `tray` is the direction the named registry field places that word:
  // the first three words sit in the story sentence about greed, hatred and delusion leading to harm;
  // the last word sits in the story sentence about not doing evil and spreading goodwill to all sides.
  // Cards carry no invented speech: only the single registry word is shown as the card face.
  cards: [
    { id: "kill", label: "殺害", tray: "harm", witness: "claim", field: "story", snippet: "貪、瞋、癡覆蓋心時，人可能殺害" },
    { id: "steal", label: "偷取", tray: "harm", witness: "claim", field: "story", snippet: "人可能殺害、偷取" },
    { id: "lie", label: "說假話", tray: "harm", witness: "claim", field: "story", snippet: "行不當性行為或說假話" },
    { id: "kind", label: "慈、悲、喜、捨", tray: "ease", witness: "claim", field: "story", snippet: "修慈、悲、喜、捨遍及各方眾生" },
  ],
  staticFrames: [
    { caption: "面板上放著幾張卡片，旁邊有兩個托盤。卡片上的字取自登錄摘要，畫面是現代改編。（示意）" },
    { caption: "把一張卡片放到帶來傷害的托盤，看看那一邊的說明。（示意）" },
    { caption: "把另一張卡片放到不作惡的托盤，看看那一邊的說明。（示意）" },
    { caption: "卡片可以移回面板，再放到另一邊。每一次放置都可以重來。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把每張卡片都放到托盤上讀過說明，也把放錯邊的卡片移回面板再放一次。卡片上的字取自登錄摘要，每張卡片旁邊都寫了出處；收束裡三件事分開看，話語出處見下方。",
    // Verbatim copy of the registry limitations field.
    limits: "經文倫理與宗教推理不是一般命題真偽的科學判準，不證實或否定來世，也不保證不作惡者不遇疾病、災害或他人傷害。十項清單此次只見巴利，增省先後與其他見證待查。六箱案例為現代虛構，不是古經歷史或實驗結果。",
  },
  quotes: [
    { witness: "E07-AN3.65", field: "support", snippet: "貪瞋癡與四類傷害" },
    { witness: "E07-AN3.65", field: "independence", snippet: "非同一現代譯本" },
    { witness: "E07-MA16", field: "support", snippet: "貪恚癡、不作惡" },
    { witness: "E07-MA16", field: "independence", snippet: "非巴利現代譯本" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "貪瞋癡所引出的傷害、不作惡" },
    { field: "story", snippet: "不是自己喜歡的就是真理。" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E07-AN3.65": "《增支部》AN 3.65 Kesamuttisutta",
    "E07-MA16": "《中阿含》第16經〈伽藍經〉",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "面板是現代改編的示意圖，不是歷史重建。",
  panelLabel: "卡片與托盤面板",
  cardsLabel: "卡片：按一張卡片選取，或拖到托盤上",
  traysLabel: "托盤：把選取的卡片放下",
  trayHarm: "帶來傷害",
  trayEase: "不作惡",
  trayHarmSub: "這一邊的說明看傷害",
  trayEaseSub: "這一邊的說明看不作惡",
  selectCard: "選取這張卡片",
  returnCard: "移回面板",
  reset: "全部重來",
  startCaption: "卡片都在面板上。選一張卡片，拖到托盤上，或按托盤鈕放下。",
  selectedCaption: (label) => `已選取「${label}」。按一個托盤鈕放下，或把卡片拖到托盤上。`,
  alreadySelected: (label) => `「${label}」已經選取了。按一個托盤鈕放下，或拖到托盤上。`,
  noSelected: "還沒有選取卡片。先按一張卡片，或拖一張卡片到托盤上。",
  placedMatchHarm: (label) => `「${label}」放在帶來傷害的一邊：登錄摘要把這類行為放在貪瞋癡所引出的傷害一邊。`,
  placedMatchEase: (label) => `「${label}」放在不作惡的一邊：登錄摘要把這一邊放在不作惡與慈悲喜捨一邊。`,
  placedMismatch: (label) => `「${label}」放在這一邊：與登錄摘要所列方向不同。把卡片拖到另一邊，或按「移回面板」再放一次。`,
  alreadyPlaced: (label, trayLabel) => `「${label}」已經在${trayLabel}的一邊了。想換一邊，拖到另一邊，或按另一個托盤鈕。`,
  returnedCaption: (label) => `「${label}」移回面板了。再選一次放下，或拖到托盤上。`,
  nothingToReturn: (label) => `「${label}」還在面板上，不用移回。選取它再放下。`,
  resetCaption: "全部重來：卡片回到面板，托盤都還沒有放下東西。",
  tryOther: "再試一張卡片，拖到托盤上，或按托盤鈕放下。",
  allTriedCaption: "卡片都放過了。往下看收束。",
  placedState: (trayLabel) => `放在${trayLabel}的一邊`,
  unplacedState: "還在面板上",
  readoutTitle: "面板紀錄",
  readoutEmpty: "放下卡片之後，這裡會列出放過的卡片。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "卡片和托盤是現代改編的面板。卡片上的字句出處寫在每張卡片旁邊。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  claimSource: "命題登錄",
  summaryMark: "（登錄摘要，非經文逐字）",
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { harm: "（低低的放下聲）", ease: "（輕輕的放下聲）" },
};
