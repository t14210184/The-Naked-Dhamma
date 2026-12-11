// Scene data for 毒箭譬喻 (claim C00-003-R9-01; witnesses E00-MN63, E00-MA221).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/arrow/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "arrow",
  title: "毒箭譬喻",
  claim: "C00-003-R9-01",
  witnessesShown: ["E00-MN63", "E00-MA221"],
  invite: "畫中的人中了箭。先請醫者照護，還是先追問細節？兩個先後都試試看。",
  verbLabel: "先處理",
  labels: ["現代改編", "示意"],
  staticFrames: [
    { caption: "畫中的人中了箭，醫者在遠處等，問題還沒排開。（示意）" },
    { caption: "先照護：醫者走到畫中的人旁邊，追問細節的事在旁邊等。（示意）" },
    { caption: "先追問：問題的紙卡一張一張排開，請醫者的事在旁邊等。（示意）" },
    { caption: "同一個人，同樣的箭，先做的事不同，畫面的順序就不同。這是示意畫面，不是預測。（示意）" },
    { caption: "毒箭是譬喻（登錄摘要，非經文逐字），見下方出處。（示意）" },
  ],
  closing: {
    saw: "畫中的人中了箭。先請醫者，追問細節在旁邊等；先追問，問題排開，請醫者在旁邊等。同一個人、同樣的箭，先做的事不同，畫面的順序就不同。這裡只比較先後，不推測結果。",
    // Verbatim copy of the registry limitations field.
    limits: "所譬重點為修道目的，不是拒斥知識、醫學或科學調查；未作答不等於已證實或證偽其答案。故事中的延誤結局是古經敘事，不可當現代病情預測。真實中箭或穿刺傷須立即尋求緊急醫療，不自行拔除嵌入物。互動只演示先後次序，不演算傷亡。",
  },
  quotes: [
    { witness: "E00-MN63", field: "support", snippet: "鬘童子十問、未曾約定、毒箭延誤" },
    { witness: "E00-MA221", field: "support", snippet: "反問未曾約定、親友求醫及未答而命終" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-MN63": "《中部》第63經〈小摩羅迦經〉",
    "E00-MA221": "《中阿含》第221經〈箭喻經〉",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  orderTag: "先後次序",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  careFirst: "先請醫者照護",
  askFirst: "先追問細節",
  retry: "再試一次",
  reset: "全部重來",
  retryHint: "把先做的事放回旁邊，再選一個先後。",
  careLabel: "先請醫者",
  askLabel: "先追問細節",
  startCaption: "畫中的人中了箭，醫者在遠處等，問題還沒排開。",
  careCaption: "先請醫者：醫者走到畫中的人旁邊，追問細節的紙卡在旁邊等。",
  askCaption: "先追問：問題的紙卡一張一張排開，醫者還在遠處等。",
  alreadyCare: "已經是先請醫者了。想換一個先後，直接按另一個鈕，或按「再試一次」。",
  alreadyAsk: "已經是先追問了。想換一個先後，直接按另一個鈕，或按「再試一次」。",
  retryCaption: "先做的事放回旁邊了。再選一個先後試試看。",
  resetCaption: "全部重來：畫中的人中了箭，兩個先後都還沒試。",
  tryOther: "再試另一個先後，比一比。",
  bothCaption: "兩個先後都試過了。往下看收束。",
  readoutTitle: "先後次序：你先做了什麼",
  readoutEmpty: "選下去之後，這裡會列出你試過的先後。",
  readoutCare: "先請醫者照護：先做這件事",
  readoutAsk: "先追問細節：先做這件事",
  readoutBoth: "兩個先後都試過了：同一支箭，先做的事不同，畫面的順序就不同。",
  nothingToRetry: "還沒選先後，不用放回。選一個先後試試看。",
  readoutNote: "這裡只列出試過的先後次序，不推測結果，也不是醫療指示。真實受傷時立即尋求緊急醫療，細節見下方限制。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "限制與安全",
  saidNote: "以下是專案登錄欄位的摘要文字，不是經文逐字引文，也不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  quoteCaption: (claimId, witness, field, label) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜登錄欄位：${field}｜${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { care: "（輕輕的腳步聲，醫者走近）", ask: "（紙卡一張一張排開的聲音）" },
};
