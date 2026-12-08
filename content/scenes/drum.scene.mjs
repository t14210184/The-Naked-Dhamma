// 古鼓工坊 scene (data only). Claim C02-001-R9-01. Text written here is modern adaptation (現代改編／示意);
// every quote snippet is checked by scripts/build-v2.mjs against the registry field it names.
export default {
  id: "drum",
  title: "古鼓工坊",
  claim: "C02-001-R9-01",
  witnessesShown: ["E05-SN20.7", "E05-SA1258"],
  invite: {
    intact: "敲敲這面古鼓。",
    cracked: "鼓裂了。修修看？",
    patched: "再敲一下，看看有什麼不同。",
  },
  verbLabel: "敲、補、再敲",
  labels: ["現代改編／示意", "藝術重建", "聲音：現代示意", "修鼓的人（現代設計）"],
  // Two repair lines, each bound to its own witness. Never merged into one event.
  lines: [
    { id: "peg", label: "木楔線", witness: "E05-SN20.7", material: "木楔" },
    { id: "hide", label: "牛皮線", witness: "E05-SA1258", material: "牛皮" },
  ],
  staticFrames: [
    { caption: "完好的古鼓（藝術重建）。", art: "frame-1.svg" },
    { caption: "敲了幾下，鼓面裂開（裂紋是示意）。", art: "frame-2.svg" },
    { caption: "木楔線：每補一處，原來的木板就換成一排木楔，最後只剩木楔的組合。", art: "frame-3.svg" },
    { caption: "牛皮線：每補一處，就多纏一圈牛皮；最後皮剝落，只剩聚木。", art: "frame-4.svg" },
  ],
  closing: {
    saw: "你在示意模型裡敲鼓、補鼓，看見原來的鼓一處一處被取代。",
    sawByLine: {
      peg: "你選了木楔線。每補一處，原來的木板就換成一排木楔，「原來的木頭」那條也一格格變短；補到最後，鼓只剩木楔的組合。木楔線的聲音沒有變——巴利本沒有說聲音，只說原來的木板全不見了。",
      hide: "你選了牛皮線。每補一處，鼓身就多纏一圈皮，「原來的樣子與聲音」那條一格格變短，鼓聲越來越遠（示意）；補到最後，皮剝落了，只剩聚木，鼓聲也不見了。",
    },
    limits: "補丁的次數、裂縫的位置、聲音的變化，都是這個模型的設定，不是經文裡的數字。木楔線和牛皮線出自兩本不同的經，細節不同；放在同一面鼓上操作只是方便比較，不表示它們記的是同一件事。鼓的圖是藝術重建；聲音是現代示意，非古代鼓聲重建；修鼓的人是現代設計的角色。",
  },
  quotes: [
    { witness: "E05-SN20.7", field: "support", snippet: "1.2–1.5 敘述鼓與木楔", line: "peg" },
    { witness: "claim", field: "differences", snippet: "巴利《相應部》以木楔修補，最後只剩木楔的組合，故事在舍衛城說出。", line: "peg" },
    { witness: "E05-SA1258", field: "support", snippet: "古鼓裂壞、牛皮修補、聚木", line: "hide" },
    { witness: "claim", field: "differences", snippet: "漢譯《雜阿含》以牛皮包鼓，原有美聲不再，後來皮剝落而只剩聚木；開場在鹿野苑，另強調緣起與修身、戒、心、慧。", line: "hide" },
    { witness: "claim", field: "differences", snippet: "這些版本特有細節不能合併為共有。", line: "both" },
  ],
  legacy: [
    { href: "../history.html#drum", label: "舊版頁面：古鼓譬喻（history.html#drum）" },
    { href: "../history-research.html#drum-parallels", label: "舊版研究頁：古鼓平行對讀（history-research.html#drum-parallels）" },
  ],
  related: ["salt"],
};
