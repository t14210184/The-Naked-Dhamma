// Scene data for 兩端之間 (claim C13-004-R9-02; witnesses E78-SN12.15, E78-SA301).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/middle/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "middle",
  title: "兩端之間",
  claim: "C13-004-R9-02",
  witnessesShown: ["E78-SN12.15", "E78-SA301"],
  invite: "把標記移到兩邊看看，再一步一步看苦如何出現和消失。",
  verbLabel: "移",
  labels: ["示意模型", "現代改編"],
  // Four places the marker can stop: the two ends the registry text names, then the two steps of
  // the illustrative condition model （示意模型）: suffering arising with a condition present, and
  // suffering ceasing when the condition ceases. The steps only show appearing and disappearing;
  // they are not a proof and not the whole chain.
  stations: [
    { id: "exists", label: "一切有", witness: "claim", field: "statement", snippet: "不固守一切有或一切無" },
    { id: "arises", label: "苦聚生起", witness: "claim", field: "story", snippet: "以無明為條件的苦聚生起" },
    { id: "ceases", label: "苦聚止息", witness: "claim", field: "story", snippet: "以及無明止息的苦聚止息" },
    { id: "nothing", label: "一切無", witness: "claim", field: "differences", snippet: "明列一切有、一切無兩端；緣起鏈中有" },
  ],
  staticFrames: [
    { art: "track.svg", caption: "中間有一個標記，兩端各寫一種說法，標記還沒有移動。（示意）" },
    { caption: "把標記移到左邊的說法那端，說明寫著不執這一邊。（示意）" },
    { caption: "把標記移到右邊的說法那端，說明寫著不執這一邊。（示意）" },
    { caption: "沿步驟移動標記：條件在時苦出現，條件止時苦消失。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "標記移到左邊的說法，說明不執這一邊；移到右邊的說法，也說明不執這一邊，兩端都沒有定住。沿步驟看：條件在時苦出現，燈亮起；條件止時苦消失，燈熄滅。步驟只是示意，說明出現和消失的分別，不作證明。",
    // Verbatim copy of the registry limitations field.
    limits: "共同內容是兩傳承明載的正見、離有無二邊、苦的緣起與止息；不聲稱全部形上學問題已被回答、古代對話逐字可證或修行效果已經科學實驗證實。簡化模型只演示條件改變、出現與消失的區別，不把開關直接等同十二支緣起，也不宣稱能控制所有感受。",
  },
  quotes: [
    { witness: "E78-SN12.15", field: "support", snippet: "世間集滅、執取、苦的生滅、有無二邊與無明條件" },
    { witness: "E78-SA301", field: "support", snippet: "離二邊、此有故彼有及無明集滅" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "不固守一切有或一切無，觀察苦如何依條件生起與止息" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E78-SN12.15": "《相應部》SN 12.15 Kaccānagottasutta",
    "E78-SA301": "《雜阿含經》第301經〈迦旃延〉",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "標記和燈是現代改編的示意圖，不是歷史重建。",
  panelLabel: "標記與兩端",
  stationsLabel: "說法與步驟：按一顆鈕移到那裡，或拖標記到那顆鈕上",
  markerLabel: "標記",
  markerCentre: "標記在中間",
  markerAt: (label) => `標記在「${label}」`,
  markerTap: "拖著標記到下面的鈕上放開，或直接按那顆鈕，效果一樣。",
  dragHint: "可以用手拖標記到說法鈕上放開，也可以按說法鈕，效果一樣。",
  retry: "收回標記",
  reset: "全部重來",
  startCaption: "標記在中間。按一顆鈕，或拖著標記過去。",
  existsCaption: "標記停在左邊的說法那端。說明寫著不執這一邊，停一下再換個地方看。",
  nothingCaption: "標記停在右邊的說法那端。說明寫著不執這一邊，停一下再換個地方看。",
  arisesCaption: "標記移到看條件在的那一步：苦出現，燈亮起。",
  ceasesCaption: "標記移到看條件止的那一步：苦消失，燈熄滅。",
  alreadyThere: (label) => `標記已經在「${label}」那裡了。想看別處，按其他鈕，或拖標記過去。`,
  droppedAway: "標記沒有移到鈕上，還停在原處。按一顆說法鈕，或把標記拖到鈕上放開。",
  retryCaption: "標記收回中間了。去過的地方還記在下面的清單，可以再移過去。",
  resetCaption: "全部重來：標記回到中間，哪一端都還沒有去過。",
  nothingToRetry: "標記還在中間，不用收回。按一顆鈕，或把標記拖過去。",
  tryOther: "再移到別處看看，一處一處看。",
  bothEndsCaption: "兩端都去過了，兩邊都不執。再沿步驟看條件如何改變。",
  chainCaption: "條件的步驟看過了，苦出現又消失。再去兩端看看。",
  doneCaption: "兩端和步驟都看過了。往下看收束。",
  stationHere: "標記在這裡",
  stationVisited: "去過了",
  stationAway: "還沒有移到這裡",
  lampArises: "燈亮起：苦出現（示意模型）",
  lampCeases: "燈熄滅：苦消失（示意模型）",
  lampIdle: "燈沒有亮：只看標記停在哪裡",
  readoutTitle: "去過的地方",
  readoutEmpty: "移動標記之後，這裡會列出去過的地方。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "標記和燈是現代改編的示意，只看條件改變時出現與消失的分別，不作證明。",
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
  sound: { exists: "（輕輕的移動聲）", nothing: "（輕輕的移動聲）", arises: "（燈亮起的輕聲）", ceases: "（燈熄滅的輕聲）" },
};
