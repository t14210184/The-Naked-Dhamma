// Scene data for 分給大家 (claim C00-008-R9-01; witnesses E00-AN3.57, E00-SA95).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/giving/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "giving",
  title: "分給大家",
  claim: "C00-008-R9-01",
  witnessesShown: ["E00-AN3.57", "E00-SA95"],
  invite: "托盤上有幾份東西。分一份給面前的人看看，再全部留給自己比比看。",
  verbLabel: "分",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "托盤上有幾份東西，畫中的人站在托盤後面，面前有三個人。（示意）" },
    { caption: "把一份東西分給左邊的人：東西移到他面前。（示意）" },
    { caption: "把東西全留在自己的碗裡：碗裡放滿，面前的人面前沒有東西。（示意）" },
    { caption: "一份一份分出去：三個人面前各有一份東西。（示意）" },
    { caption: "畫面是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "東西留在畫中人自己的碗裡，碗裡放滿，面前三個人面前都沒有東西；東西一份一份分出去，三個人面前各有一份東西。畫面只呈現東西去了哪裡。",
    // Verbatim copy of the registry limitations field.
    limits: "宗教果益不是捐款報酬率。不以外貌、職銜推定證悟，不替機構背書；餘食譬喻不是現代餵野生動物或處理廚餘指示。互動只呈現物資可否交付，不計功德。",
  },
  quotes: [
    { witness: "E00-AN3.57", field: "support", snippet: "否認排他布施與三障" },
    { witness: "E00-SA95", field: "support", snippet: "求證、否認排他布施與二障" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-AN3.57": "《增支部》AN3.57〈婆蹉經〉",
    "E00-SA95": "《雜阿含》第95經",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手拖托盤上的東西到人面前放開，也可以按下面的按鈕，效果一樣。",
  people: { first: "左邊的人", second: "中間的人", third: "右邊的人" },
  giveFirst: "分給左邊的人",
  giveSecond: "分給中間的人",
  giveThird: "分給右邊的人",
  hoard: "全部留給自己",
  retry: "收回重分",
  reset: "全部重來",
  retryHint: "把東西放回托盤，再重新分，或全部留給自己。",
  trayLabel: "托盤",
  ownBowlLabel: "自己的碗",
  startCaption: "托盤上有幾份東西。畫中的人站在托盤後面，面前有三個人。",
  givenCaption: (name) => `${name}面前多了一份東西。`,
  hoardCaption: "東西全留在自己的碗裡，托盤空了，面前的人面前沒有東西。",
  allGivenCaption: "三個人面前都有了一份東西。",
  alreadyGiven: (name) => `${name}面前已經有一份了。不用再分一次。`,
  alreadyHoard: "東西已經全在自己的碗裡了。想分出去，先按「收回重分」。",
  hoardAfterGiven: "已經分出去東西了。想全部留給自己，先按「收回重分」。",
  nothingToRetry: "托盤上東西還在，不用收回。選一位分給他，或全部留給自己。",
  retryCaption: "東西放回托盤了。再分給別人，或全部留給自己。",
  resetCaption: "全部重來：東西回到托盤，還沒有分出去，也沒有留給自己。",
  tryOther: "再分給另一位，或全部留給自己比比看。",
  bothCaption: "分享與留存都試過了。往下看收束。",
  readoutTitle: "示意情形：東西去了哪裡",
  readoutEmpty: "分下去之後，這裡會列出東西去了哪裡。",
  readoutOwn: "自己：東西全在自己的碗裡",
  readoutRow: (name) => `${name}：面前有一份`,
  readoutAll: "三個人面前都有了東西。畫面只呈現東西去了哪裡。",
  readoutBoth: "分享與留存都試過了，可以比一比，也可以往下看收束。",
  readoutNote: "畫面裡的人與東西是現代改編的示意。這裡只呈現東西能否交付，不計算任何回報。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的原句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { give: "（輕輕放下的聲音）", hoard: "（碗輕碰的聲音）" },
};
