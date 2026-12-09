// Scene data for 兩支箭 (claim C00-023-R9-01; witnesses E00-ARROWS-SN366, E00-ARROWS-SA470).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/two-arrows/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "two-arrows",
  title: "兩支箭",
  claim: "C00-023-R9-01",
  witnessesShown: ["E00-ARROWS-SN366", "E00-ARROWS-SA470"],
  invite: "哪一層是第一箭，哪一層是加上去的第二箭？兩張紙卡都分分看。",
  verbLabel: "分",
  labels: ["現代改編", "示意"],
  staticFrames: [
    { caption: "畫中的人站在畫面中央，旁邊有兩張紙卡，箭還沒放上。（示意）" },
    { caption: "把身體苦受的紙卡放進第一箭的位置：第一支箭在畫面裡出現。（示意）" },
    { caption: "把隨之增加憂愁、怨歎、哭泣及困亂的心苦的紙卡放進第二箭的位置：第二支箭在畫面裡出現。（示意）" },
    { caption: "兩個位置都放過之後，可以換一換再分。這是示意畫面，不是測量。（示意）" },
    { caption: "箭的分法來自登錄摘要（登錄摘要，非經文逐字），見下方出處。（示意）" },
  ],
  closing: {
    saw: "第一箭是身體苦受，第二箭是隨之增加憂愁、怨歎、哭泣及困亂的心苦。另一種描述裡，身體苦受仍在，沒有增加那一層心苦。畫面只幫你分清兩層，不量疼痛，也不代替醫療。",
    // Verbatim copy of the registry limitations field.
    limits: "這是對修行者的古代教誡與解脫敘述，不是臨床疼痛實驗或保證痛覺能減輕，也不是指有悲傷、疼痛、創傷或需要治療的人做錯了。經文不要求以忍痛取代醫療、不把第一箭歸咎受苦者，亦不等於所有心苦皆能立刻控制。現代示範只是讓讀者比較經文兩種描述；不是心理健康評量、診斷或果位判定。現查平行索引列SN36.6及SA470，其他語系見證未確認。",
  },
  quotes: [
    { witness: "E00-ARROWS-SN366", field: "support", snippet: "明分身受及心受；苦受後瞋恚、欲樂貪著、對不苦不樂受的無明" },
    { witness: "E00-ARROWS-SA470", field: "support", snippet: "正文以雙毒箭、一毒箭比較身受與心受，明列貪使、恚使、癡使及受的集滅味患離" },
  ],
  related: ["salt", "arrow"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-ARROWS-SN366": "《相應部》SN 36.6 Sallasutta（箭經）",
    "E00-ARROWS-SA470": "《雜阿含經》第470經〈箭〉",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  // Tile and slot labels are literal substrings of the claim/evidence registry text
  // (checked by tests/v2/two-arrows/scene.test.mjs); they are never presented as scripture verbatim.
  tileBody: "身體苦受",
  tileMind: "隨之增加憂愁、怨歎、哭泣及困亂的心苦",
  slotFirst: "第一箭",
  slotSecond: "第二箭",
  placeInto: (tile, slot) => `把${tile}放進${slot}`,
  retry: "再試一次",
  reset: "全部重來",
  retryHint: "把紙卡放回桌上，再選一張放進箭的位置。",
  startCaption: "桌上有兩張紙卡：身體苦受，和隨之增加憂愁、怨歎、哭泣及困亂的心苦。畫中的人還沒有箭。",
  placedCaption: (tile, slot) => `${tile}放進${slot}了。`,
  sortedCaption: "分好了：第一箭是身體苦受，第二箭是隨之增加憂愁、怨歎、哭泣及困亂的心苦。另一種描述裡，身體苦受仍在，沒有增加那一層心苦。",
  unsortedCaption: "兩個位置都有紙卡了。看看下方的登錄摘要，再換一換位置比一比。",
  alreadyPlaced: (tile, slot) => `${tile}已經在${slot}了。想換位置，按另一個放的位置，或按「再試一次」。`,
  retryCaption: "紙卡放回桌上了。再選一張放進箭的位置。",
  resetCaption: "全部重來：兩張紙卡都還沒放。",
  readoutTitle: "分好的兩層",
  readoutEmpty: "把紙卡放進去之後，這裡會列出分好的層次。",
  readoutRow: (tile, slot) => `${tile} → ${slot}`,
  readoutSorted: "分法和登錄描述相同（登錄摘要，非經文逐字）：第一層是先到的身體苦受，第二層是隨之增加的心苦。",
  readoutUnsorted: "再換一換：對照下方的登錄摘要，看看兩層各放哪裡（登錄摘要，非經文逐字）。",
  nothingToRetry: "紙卡還在桌上，不用放回。選一張放放看。",
  readoutNote: "這裡只幫你分清兩層：先到的身體苦受，和隨之增加的心苦。分法來自登錄摘要（登錄摘要，非經文逐字），不是測量，也不是評量。完整出處見下方。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "限制",
  saidNote: "以下是專案登錄欄位的摘要文字（登錄摘要，非經文逐字），不是現代改編，也不是經文逐字引文。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  quoteCaption: (claimId, witness, field, label) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜登錄欄位：${field}｜${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { place: "（輕輕的一聲）" },
};
