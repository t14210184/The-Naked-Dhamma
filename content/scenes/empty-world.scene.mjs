// Scene data for 世間空 (claim C13-004-R9-01; witnesses E77-SN35.85, E77-SA232).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/empty-world/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "empty-world",
  title: "世間空",
  claim: "C13-004-R9-01",
  witnessesShown: ["E77-SN35.85", "E77-SA232"],
  invite: "面前有六扇窗，窗簾都拉著，窗前各有一塊蓋板。先把一塊蓋板拖到窗上，或按按鈕打開窗，看看窗裡有什麼。",
  verbLabel: "開",
  labels: ["現代改編", "六窗示意"],
  staticFrames: [
    { caption: "六扇窗並排，窗簾都拉著，每扇窗前有一塊蓋板。（示意）" },
    { caption: "把蓋板拖到一扇窗上放開，簾子拉起，窗裡的圖案露出來。（示意）" },
    { caption: "一扇一扇打開，每扇窗裡的圖案不同；蓋板回到窗前，可以再拖。（示意）" },
    { caption: "六扇窗都開過之後，每扇窗旁會出現登錄摘要的字句和出處。（示意）" },
    { caption: "窗與蓋板是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "六扇窗一扇一扇打開：眼窗裡是一團顏色，耳窗旁有聲波的線條，鼻窗旁有氣味的曲線，舌窗旁有味道的熱氣，身窗旁有觸感的圓圈，意窗裡有思緒的線圈。每一扇窗旁的字句各自標明出處，寫著其中沒有可執為我所有的恆常主宰。",
    // Verbatim copy of the registry limitations field.
    limits: "共同命題只限指定經文的六處及經驗之空、我所空語境，不將空解成物質不存在、無須照顧自己或他人，亦不證成全部後世空論。下面的感官條件桌是明示虛構的簡化觀察模型，不是神經科學、哲學證明、實際禪修成就或醫療建議。",
  },
  quotes: [
    { witness: "E77-SN35.85", field: "support", snippet: "眼、色、眼識、眼觸及意觸因緣三受空於我、我所" },
    { witness: "E77-SA232", field: "support", snippet: "三受空、常恒不變易法空、我所空" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E77-SN35.85": "《相應部》SN 35.85 Suññatalokasutta",
    "E77-SA232": "《雜阿含經》第232經",
  },
  // One registry summary per sense window, kept on its own window and never merged with another window.
  // Each snippet is a literal substring of the named registry field (claim field or witness support field).
  windowCards: {
    eye: { sourceId: "C13-004-R9-01", field: "story", snippet: "引導他看眼、所見的色、眼識、眼觸與依接觸而起的感受" },
    ear: { sourceId: "E77-SA232", field: "support", snippet: "其餘五處亦復如是" },
    nose: { sourceId: "C13-004-R9-01", field: "differences", snippet: "耳鼻舌身意以亦復如是總括" },
    tongue: { sourceId: "C13-004-R9-01", field: "statement", snippet: "以六種感官及其經驗說明其中不應執取我與我所" },
    body: { sourceId: "C13-004-R9-01", field: "story", snippet: "苦、樂、不苦不樂的感受仍是經文正在討論的經驗" },
    mind: { sourceId: "E77-SN35.85", field: "support", snippet: "意觸因緣三受空於我、我所" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "六窗示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "也可以把窗前的蓋板拖到窗框上放開，按鈕的效果一樣。",
  windowNames: { eye: "眼窗", ear: "耳窗", nose: "鼻窗", tongue: "舌窗", body: "身窗", mind: "意窗" },
  openLabel: (name) => `打開${name}`,
  closeFront: "關上正在看的這一扇",
  reset: "全部重來",
  startCaption: "六扇窗的簾子都拉著。先打開一扇窗看看。",
  openedCaption: (name) => `${name}的簾子拉起來了，窗裡的圖案露出來。`,
  alreadyOpen: (name) => `${name}已經開著了。想看另一扇，按另一扇的按鈕，或把那塊蓋板拖到窗上。`,
  crossDrop: (name) => `這塊蓋板要放到${name}自己的窗上。把蓋板拖到${name}的窗框裡放開，或按「打開${name}」的按鈕。`,
  droppedOutside: "蓋板還沒有放到窗上。把蓋板拖到窗框裡放開，或按按鈕打開窗。",
  closedCaption: "這一扇關起來了。已經開過的窗還在下面清單裡，可以再打開看。",
  nothingToClose: "現在沒有正在看的窗，不用關。選一扇窗打開看看。",
  resetCaption: "全部重來：六扇窗的簾子都拉著，還沒有開過任何一扇。",
  tryOther: "再開一扇窗看看。",
  bothCaption: "六扇窗都開過了。往下看收束。",
  readoutTitle: "開過的窗旁的字句",
  readoutEmpty: "打開一扇窗之後，這裡會列出那扇窗旁的登錄摘要和出處。",
  readoutNote: "窗裡的圖案是現代改編的示意，不是測量，也不是經文的圖像。每扇窗的字句各自標明出處，不併成一句。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C13-004-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C13-004-R9-01｜欄位：${field}`,
  citeEvidence: (sourceId, field) => `（登錄摘要，非經文逐字）｜證據 ${sourceId}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  soundOpen: "（簾子拉起的輕聲）",
};
