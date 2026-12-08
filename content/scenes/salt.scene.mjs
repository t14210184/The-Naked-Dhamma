// Scene data for 鹽與水 (claim C00-011-R9-01; witnesses E00-AN3.100, E00-MA11).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/salt/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "salt",
  title: "鹽與水",
  claim: "C00-011-R9-01",
  witnessesShown: ["E00-AN3.100", "E00-MA11"],
  invite: "同一份鹽。先倒進一小杯水看看，再倒進大河看看。",
  verbLabel: "倒",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "一份鹽，旁邊有一小杯水，還有一條大河。畫中的人想喝水。（示意）" },
    { caption: "把這份鹽倒進小杯水：水變混濁，畫中的人嘗了一口，皺眉，喝不下。（示意）" },
    { caption: "把同一份鹽倒進大河：鹽在水流裡散開，水還是清的，畫中的人照常喝水。（示意）" },
    { caption: "同一份鹽，放進少水與大水，結果不同。這是示意畫面，不是測量。（示意）" },
    { caption: "鹽水是比喻，經文原句見下方出處。（示意）" },
  ],
  closing: {
    saw: "同一份鹽，倒進小杯水，水變混濁、變鹹，畫中的人皺眉喝不下；倒進大河，鹽散在水流裡，畫中的人照常喝水。示意模型的算式只在比較：相同的鹽量，除以不同的水量，結果不同。",
    // Verbatim copy of the registry limitations field.
    limits: "古經的鹽水譬喻不是業力的物理模型；不以水量或濃度換算功德，不把捐款說成取消既有傷害或法律責任。不用古代財勢不平等的譬喻合理化特權。圖解的現代濃度僅用來比較相同鹽量在不同水量下的數學結果，不是測量河水、味覺或飲水安全。",
  },
  quotes: [
    { witness: "E00-AN3.100", field: "support", snippet: "受報與修習條件、鹽塊與恆河" },
    { witness: "E00-MA11", field: "support", snippet: "修身戒心慧、壽命短長、少水恆河" },
  ],
  related: ["drum"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-AN3.100": "《增支部》AN 3.100〈鹽塊經〉",
    "E00-MA11": "《中阿含》第11經〈鹽喻經〉",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  pourCup: "倒進小杯水",
  pourRiver: "倒進大河",
  retry: "再試一次",
  reset: "全部重來",
  retryHint: "把鹽放回碟子，再選一個容器。",
  saltLabel: "鹽（一份）",
  cupLabel: "小杯水",
  riverLabel: "大河",
  startCaption: "一份鹽放在碟子裡，旁邊有一小杯水，還有一條大河。",
  cupCaption: "鹽倒進小杯水：水變混濁，畫中的人嘗了一口，皺起眉頭，喝不下。",
  riverCaption: "同一份鹽倒進大河：鹽在水流裡散開，水還是清的，畫中的人照常喝水。",
  alreadyCup: "鹽已經在小杯水裡了。想換一個容器，直接按另一個倒的鈕，或按「再試一次」。",
  alreadyRiver: "鹽已經在大河裡了。想換一個容器，直接按另一個倒的鈕，或按「再試一次」。",
  retryCaption: "鹽放回碟子了。再選一個容器倒倒看。",
  resetCaption: "全部重來：鹽回到碟子，兩個容器都還沒試。",
  tryOther: "再試另一個容器，比一比。",
  bothCaption: "兩個容器都試過了。往下看收束。",
  readoutTitle: "示意模型：同一份鹽的算式",
  readoutEmpty: "倒下去之後，這裡會列出相同鹽量的算式。",
  readoutSalt: "鹽量：一份（兩邊相同）",
  readoutRow: (name, water, conc) => `${name}：鹽一份 ÷ 水 ${water} 份 → 相對濃度 ${conc}`,
  readoutCompare: (ratio) => `相同的鹽，在小杯裡的相對濃度是大河裡的 ${ratio} 倍（模型設定的水量比）。`,
  nothingToRetry: "鹽還在碟子裡，不用放回。選一個容器倒倒看。",
  readoutNote: "水量是模型自訂的相對大小，不是經文的數字，也不是量過的河水。這裡只做數學比較。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的原句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { cup: "（輕輕的水聲，鹽沉到杯底）", river: "（水流聲，鹽被帶走）" },
};
