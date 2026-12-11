// Scene data for 國王問修行成果 (claim C00-018-R9-01; witnesses E00-FRUIT-DN2, E00-FRUIT-DA27).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/fruit/scene.test.mjs against scripts/data, read-only.)
// Registry apparatus is rendered verbatim; the shared builder exempts exact registry text from the product-term scan.

export default {
  id: "fruit",
  title: "國王問修行成果",
  claim: "C00-018-R9-01",
  witnessesShown: ["E00-FRUIT-DN2", "E00-FRUIT-DA27"],
  invite: "國王要先後問幾個問題。按順序問，每一步都會顯現出來。",
  verbLabel: "問",
  labels: ["現代改編", "問答示意"],
  staticFrames: [
    { caption: "月夜裡，一張桌上放著四張問題卡，旁邊有樹影。（示意）" },
    { caption: "先問第一個問題，第一張卡放到桌上第一個位置。（示意）" },
    { caption: "再按順序問下一個問題，第二張卡接著放到第二個位置。（示意）" },
    { caption: "接著問到漏盡的那一步，前面問過的卡仍留在桌上。（示意）" },
    { caption: "最後問到國王承認過錯的那一步，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "問題卡按順序放到桌上的四個位置：每一張放下，那一步的登錄摘要就出現在卡旁，標明命題與欄位；前面放下的卡仍留在原處。全部問完之後，才看收束。",
    // Verbatim copy of the registry limitations field.
    limits: "這是古代經典中的國王與修行敘事，不是現代奴役、工作、租稅或出家待遇的法律承諾，不保證任何出家者受人禮敬；三明、漏盡、法眼淨是經中宗教修行概念，不是科學驗證或遊戲成就。本批只准入已核的共同故事與修行指向，不將兩本外的全文、禪定細目或六師異文合併。操作是經中假設問答的視覺改編。",
  },
  quotes: [
    { witness: "E00-FRUIT-DN2", field: "support", snippet: "僕役、納稅務農居士出家與王禮敬" },
    { witness: "E00-FRUIT-DA27", field: "support", snippet: "僮使、寄居客民出家與王迎禮請坐" },
  ],
  related: ["king"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-FRUIT-DN2": "《長部》第2經 Sāmaññaphalasutta（沙門果經）",
    "E00-FRUIT-DA27": "《長阿含經》第27經《沙門果經》",
  },
  // One registry summary per step, revealed in story order and never merged across steps.
  // Every snippet is a literal substring of the claim `story` field, in story order:
  // servant first, then the dependent, then onward to the ending of the taints, then the confession.
  stepCards: {
    servant: { sourceId: "C00-018-R9-01", field: "story", snippet: "王家僕役看見國王享樂，後來出家修道。王還會把他叫回去服役嗎？王答不會，反而會起身、禮敬、請坐。" },
    dependent: { sourceId: "C00-018-R9-01", field: "story", snippet: "另一個與王有經濟從屬關係的人出家，王也如此相待。王同意這是現世可見的成果。" },
    deeper: { sourceId: "C00-018-R9-01", field: "story", snippet: "經文進一步指向漏盡智證。" },
    confession: { sourceId: "C00-018-R9-01", field: "story", snippet: "最後王承認自己殺害依法治國的父王，請求接受悔過。佛接受其悔過；王離開後，佛說若未殺父，本可當場得法眼淨。承認過錯與改變今後的行為很重要，但不等於已造成的傷害及障礙從未發生。" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "問答示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把問題卡拖到桌上的位置放開，也可以按下面的按鈕，效果一樣。",
  askServant: "問僕役那一步",
  askDependent: "問另一位那一步",
  askDeeper: "問漏盡那一步",
  askConfession: "問最後那一步",
  retry: "收起正在看的那一步",
  reset: "全部重來",
  startCaption: "桌上有四張問題卡，還沒問任何一步。先問第一步看看。",
  servantCaption: "第一步的卡放到第一個位置了。卡旁的登錄摘要標明出處。",
  dependentCaption: "第二步的卡放到第二個位置了。卡旁的登錄摘要標明出處。",
  deeperCaption: "第三步的卡放到第三個位置了。卡旁的登錄摘要標明出處。",
  confessionCaption: "第四步的卡放到第四個位置了。卡旁的登錄摘要標明出處。",
  alreadyServant: "第一步已經問出來了。想看下一步，按下一個問題的鈕。",
  alreadyDependent: "第二步已經問出來了。想看下一步，按下一個問題的鈕。",
  alreadyDeeper: "第三步已經問出來了。想看下一步，按下一個問題的鈕。",
  alreadyConfession: "第四步已經問出來了。四步都問完了，往下看收束，或按「全部重來」再問一次。",
  outOfOrder: "還沒輪到那一步。問題要按順序問，先問前面那一步。",
  crossSlot: "卡要放到自己的位置。把卡拖到它那一步的位置上放開，或按對應的那一步的鈕。",
  droppedOutside: "卡還沒放到桌上的位置上。按對應的鈕，或把卡拖到一個位置上放開。",
  retryCaption: "正在看的那一步收起來了。已經問過的步驟還在，繼續按順序問下一個。",
  resetCaption: "全部重來：桌上還沒有放下的卡。",
  nothingToRetry: "現在沒有正在看的那一步，不用收。按順序問一個問題。",
  tryNext: "再按順序問下一個問題。",
  allCaption: "四個問題都問出來了。往下看收束。",
  readoutTitle: "桌上四個位置的字句",
  readoutEmpty: "問出來之後，這裡會列出那一步的登錄摘要和出處。",
  headingServant: "第一個位置",
  headingDependent: "第二個位置",
  headingDeeper: "第三個位置",
  headingConfession: "第四個位置",
  trackNote: "四個位置按先後分開列，不併成一句。卡片也可以用拖曳放下，按鈕的效果相同。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C00-018-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C00-018-R9-01｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { servant: "（卡片輕放的聲音）", dependent: "（卡片輕放的聲音）", deeper: "（卡片輕放的聲音）", confession: "（卡片輕放的聲音）" },
};
