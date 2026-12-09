// Scene data for 七種方法 (claim C00-024-R9-01; witnesses E00-LEAKS-MN2, E00-LEAKS-MA10).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/leaks/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "leaks",
  title: "七種方法",
  claim: "C00-024-R9-01",
  witnessesShown: ["E00-LEAKS-MN2", "E00-LEAKS-MA10"],
  invite: "桌邊有七件工具和七個情境。把一件工具放到一個情境上，看看旁邊列出的登錄摘要。",
  verbLabel: "放",
  labels: ["工具板示意", "現代改編"],
  staticFrames: [
    { caption: "一張工作桌，桌上放著七件工具，下面排著七個情境的位置。（示意）" },
    { caption: "把一件工具放到一個情境的位置上，工具停在那一格。（示意）" },
    { caption: "換一個情境放同一件工具，工具移到另一格，摘要仍分開列出。（示意）" },
    { caption: "七件工具可以任意換放，畫面只呈現放好之後的摘要，不作判定。（示意）" },
    { caption: "工具與情境位置是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "七件工具一件一件放到情境的位置上，每放一件，旁邊就列出那件工具的登錄摘要和出處。工具可以收回再放，也可以換一個情境。畫面只呈現工具放在哪一格，不作判定。",
    // Verbatim copy of the registry limitations field.
    limits: "共同核心限兩條早期傳承直接核對的七類方法、基本知見、四諦與三結、六根防護、四資具、耐受、避險、不善念與七覺支；不把各本個別語句或排列當唯一順序。原經對出家人而說，並不要求一般人拒醫、挨餓或容忍虐待、危險。七類不是現代臨床療法、心理診斷或已證實療效，也不是遊戲分數或解脫認證。",
  },
  quotes: [
    { witness: "E00-LEAKS-MN2", field: "support", snippet: "七類斷漏逐類分說" },
    { witness: "E00-LEAKS-MA10", field: "support", snippet: "明列七斷漏法" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-LEAKS-MN2": "《中部》MN 2 Sabbāsavasutta（一切漏經）",
    "E00-LEAKS-MA10": "《中阿含經》第10經〈漏盡經〉",
  },
  // One registry summary per tool, kept verbatim from the claim leaksMethods entries and
  // never merged with another tool. label/body/diff are the full registry strings.
  toolCards: {
    see: {
      sourceId: "C00-024-R9-01",
      key: "see",
      labelField: "leaksMethods.label",
      bodyField: "leaksMethods.body",
      diffField: "leaksMethods.diff",
      label: "見｜看清問題",
      body: "兩本由過去、未來與自我見解的困局轉向如實知苦、起因、止息及道路，並說身見、疑、戒取三結斷除。現代查證同事心意的情境只借用停止無益臆測的方向，不等於四諦現觀或三結斷除。",
      diff: "漢譯另說初果、不墮惡法及最多七有；巴利此段未列。",
    },
    guard: {
      sourceId: "C00-024-R9-01",
      key: "guard",
      labelField: "leaksMethods.label",
      bodyField: "leaksMethods.body",
      diffField: "leaksMethods.diff",
      label: "護｜守住六根",
      body: "兩本均談眼、耳、鼻、舌、身、意防護，避免接觸後增長煩惱。",
      diff: "中阿含明說不淨觀，巴利此段只列如理反省及防護。",
    },
    use: {
      sourceId: "C00-024-R9-01",
      key: "use",
      labelField: "leaksMethods.label",
      bodyField: "leaksMethods.body",
      diffField: "leaksMethods.diff",
      label: "用｜妥善使用",
      body: "衣服遮身防寒熱；飲食支持身體與修行；住處休息、遮蔽；醫藥處理病苦。經文不是拒絕資具。",
      diff: "資具功能細目各有增省。",
    },
    endure: {
      sourceId: "C00-024-R9-01",
      key: "endure",
      labelField: "leaksMethods.label",
      bodyField: "leaksMethods.body",
      diffField: "leaksMethods.diff",
      label: "忍｜承受暫時不便",
      body: "兩本談寒熱、飢渴、蟲擾、不善言語及身體苦受等情形的忍耐，甚至述及危及生命的劇痛；是古代出家教誡。",
      diff: "巴利列難忍乃至危及生命的身體苦受；漢譯另有皮肉乾竭的強烈精進語句及惡聲捶杖。兩本亦另設避險和用藥的方法，不得把忍耐段改成一般人應忍受虐待或不就醫的指令。",
    },
    avoid: {
      sourceId: "C00-024-R9-01",
      key: "avoid",
      labelField: "leaksMethods.label",
      bodyField: "leaksMethods.body",
      diffField: "leaksMethods.diff",
      label: "離｜避開危險",
      body: "兩本均列惡象、馬、牛、狗、蛇與危險地形、不良交往等，教導避開，而非硬闖。",
      diff: "巴利另列木樁、荊棘、坑洞、懸崖及不宜的坐處與行處等；漢譯另列惡道、江河、深泉、山巖等。不把兩本細目合併成一份逐字相同清單。",
    },
    remove: {
      sourceId: "C00-024-R9-01",
      key: "remove",
      labelField: "leaksMethods.label",
      bodyField: "leaksMethods.body",
      diffField: "leaksMethods.diff",
      label: "除｜不再餵養害念",
      body: "兩本都說已生的欲念、恚念、害念應除去，不繼續放任。",
      diff: "巴利明說不容留已生的欲念、瞋念、害念，除去、止息，並總括反覆生起的不善法；漢譯以除斷捨離與不除則生煩惱憂慼表達。刪去訊息只是現代例子，不表示心念必然已止息。",
    },
    develop: {
      sourceId: "C00-024-R9-01",
      key: "develop",
      labelField: "leaksMethods.label",
      bodyField: "leaksMethods.body",
      diffField: "leaksMethods.diff",
      label: "修｜培養七覺支",
      body: "兩本均列念、擇法、精進、喜、輕安、定、捨七覺支，依遠離、離欲、止息而向出離。",
      diff: "漢譯用思惟及念、法、精進、喜、息、定、捨等詞；巴利用修習。",
    },
  },
  // Verbatim copy of the registry leaksFactorNote field (claim, not evidence).
  factorNote: {
    sourceId: "C00-024-R9-01",
    field: "leaksFactorNote",
    snippet: "兩本都將修習指向遠離、離欲、止息與出離。巴利首尾列完整方向，中間有省略；漢譯首尾說明方向，中間五項集中在同一行。這是經文列舉順序，不是七個必須逐級取得的果位；翻閱不等於完成修習。",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "工具板示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把工具拖到情境上放開，也可以按下面的按鈕先選工具、再選情境，兩種做法效果一樣。",
  // Modern situations only (labelled in the view). Shown in board order; the order is a design choice.
  situations: {
    s1: "滑手機時不斷看到想買的東西，視線停不下來。",
    s2: "寫好的訊息語氣很重，還沒有送出，停一下想想。",
    s3: "路上立了警示牌，前方封鎖，改走另一條路比較安全。",
    s4: "反覆猜測別人怎麼看自己，思緒越來越亂。",
    s5: "需要衣物、食物、休息空間和藥品來照顧身體。",
    s6: "天氣忽冷忽熱，身體不太舒服，還要把日常事務做完。",
    s7: "想培養專注和放鬆，一次只做一點，不求立刻完成。",
  },
  toolHeading: "工具：先選一件",
  sitHeading: "情境：再選一個放上去",
  sitNote: "下面七個情境是現代改編的示意例子，不是經文原句。工具可以放到任何一個情境，也可以收回換放，畫面只呈現登錄摘要，不作判定。",
  putOn: (sitLabel) => `放到：${sitLabel}`,
  retry: "收回所選工具",
  reset: "全部重來",
  pickup: "收回這個工具",
  startCaption: "七件工具放在桌上，七個情境的位置空著。先選一件工具，或直接把工具拖到一個情境上。",
  selectedCaption: (label) => `選好了：${label}。再選一個情境放上去，或把工具拖到情境上。`,
  placedCaption: (label, sitLabel) => `${label}放好在「${sitLabel}」上了。旁邊列出這件工具的登錄摘要。可以換一個情境，或收回再放。`,
  pickedUpCaption: (label) => `${label}收回來了，放在桌上。登錄摘要還在旁邊，可以再放回去。`,
  retryCaption: "所選的工具收回來了。再選一件工具放放看。",
  alreadyPlacedHere: "這件工具已經放在這個情境上了。想換一個情境，直接選另一個情境，或把工具拖過去。",
  alreadySelected: "這件工具已經選好了。再選一個情境放上去，或拖著工具放開。",
  nothingPlaced: "這件工具還沒有放上去，不用收回。先選一個情境放上去。",
  nothingSelected: "還沒有選工具。先選一件工具，或把工具拖到情境上。",
  droppedElsewhere: "工具還留在桌上，沒有放到情境上。按鈕，或把工具拖到一個情境的位置上放開。",
  resetCaption: "全部重來：工具都回到桌上，情境的位置都空著。",
  tryAnother: "再把另一件工具放到情境上看看。",
  allTriedCaption: "七件工具都放放看過了。往下看收束，摘要仍分開列出。",
  readoutTitle: "旁邊的登錄摘要",
  readoutEmpty: "選好工具或把工具放上去之後，這裡會列出該工具的登錄摘要和出處。",
  readoutSelected: (label) => `所選工具：${label}`,
  readoutPlaced: (label, sitLabel) => `${label}：放在「${sitLabel}」`,
  readoutNote: "工具與情境的放法可以任意換；每件工具的摘要分開列，不併成一句。",
  citeQuote: (witness, field) => `（登錄摘要，非經文逐字）｜命題 C00-024-R9-01｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C00-024-R9-01｜欄位：${field}`,
  citeTool: (field) => `（登錄摘要，非經文逐字）｜命題 C00-024-R9-01｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { place: "（輕輕放下的聲音）", pickup: "（輕輕拿起的聲音）" },
};
