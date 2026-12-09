// Scene data for 真正的停下 (claim C00-015-R9-01; witnesses E00-MN86, E00-SA1077).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/angulimala/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "angulimala",
  title: "真正的停下",
  claim: "C00-015-R9-01",
  witnessesShown: ["E00-MN86", "E00-SA1077"],
  invite: "沿著這條路走，看看兩種停下有什麼不同。",
  verbLabel: "停",
  labels: ["時間軸示意", "現代改編"],
  staticFrames: [
    { caption: "一條路，畫中的人站在路口，腳印從左邊延伸過來。（示意）" },
    { caption: "走到第一個位置：腳印停在路中，畫中的人站住了。（示意）" },
    { caption: "走到第二個位置：畫中的人雙手放下，不再做出傷害的動作。（示意）" },
    { caption: "腳步停下與傷害停下，是路上的兩個不同位置。（示意）" },
    { caption: "兩種停下的分別，登錄摘要見下方出處標示（登錄摘要，非經文逐字）。（示意）" },
  ],
  closing: {
    saw: "畫中的人沿著路往前走。第一個停下，腳印停在路中，身體站住了。第二個停下，雙手放下，不再做出傷害的動作。兩種停下在畫面裡是分開的兩個位置。已經做過的事，畫面不會倒回去重演。",
    // Verbatim copy of the registry limitations field.
    limits: "神力、解脫及業報為早期經文敘事，不是歷史目擊紀錄或科學證明。不鼓勵一般人接近危險者，不以宗教故事推論刑事免責、被害者應原諒或難產可以不就醫。現代訊息板只呈現可觀察的停止傳播與更正，並非模擬傷害事件、業果或法律結論。",
  },
  quotes: [
    { witness: "E00-MN86", field: "support", snippet: "止害問答、出家與精勤修行" },
    { witness: "E00-SA1077", field: "support", snippet: "止息刀杖、捨惡出家" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-MN86": "《中部》第86經〈指鬘經〉",
    "E00-SA1077": "《雜阿含經》第1077經",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "時間軸示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  moveWalk: "走到腳步停下",
  moveHarm: "走到停止傷害",
  back: "回到起點",
  reset: "全部重來",
  walkLabel: "腳步停下",
  harmLabel: "停止傷害",
  startLabel: "起點",
  startCaption: "畫中的人站在路口，腳印從左邊延伸過來，路上有兩個停下的位置。",
  walkCaption: "走到第一個位置：腳印停在路中，畫中的人站住了。身體停住，還不是傷害停下。",
  harmCaption: "走到第二個位置：畫中的人雙手放下，不再做出傷害的動作。傷害停下了，身體也站住了。",
  alreadyWalk: "已經在腳步停下的位置了。想看另一個位置，直接按另一個鈕，或按「回到起點」。",
  alreadyHarm: "已經在停止傷害的位置了。想看另一個位置，直接按另一個鈕，或按「回到起點」。",
  backCaption: "回到起點了。看過的位置還記著，可以再走過去看看。",
  resetCaption: "全部重來：回到起點，兩個位置都還沒看過。",
  tryOther: "再走到另一個位置，比一比。",
  bothCaption: "兩個位置都看過了。往下看收束。",
  nothingToBack: "還在起點，不用回到起點。選一個位置走過去。",
  timelineLabel: "時間軸",
  timelineHint: "也可以拖撥時間軸到兩個位置。按鈕和鍵盤可以走到同樣的位置。",
  readoutTitle: "時間軸示意：兩個停下的位置",
  readoutEmpty: "走到一個位置之後，這裡會記下看過哪個停下。",
  walkRow: "腳步停下：腳印停在路中，身體站住",
  harmRow: "停止傷害：雙手放下，不再傷害",
  readoutCompare: "腳步停下只是站住身體；停止傷害是停住行為。畫面把兩者分開在兩個位置。",
  readoutNote: "位置是現代時間軸的畫法，幫助分開兩種停下，不是經文的時間測量。已經發生的事不會倒回去。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "登錄摘要",
  limitsHeading: "限制說明",
  saidNote: "以下是專案登錄中的摘要，不是現代改編，也不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `出處：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { walk: "（輕輕的腳步聲，然後停下）", harm: "（安靜下來，風聲輕輕）" },
};
