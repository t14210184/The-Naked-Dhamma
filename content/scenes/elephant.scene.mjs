// AGY-NOTE: kept assertions — the e2e quarrel sequence still expects four cards and a tusk card reading exactly its single object, so the variant star sits beside (not inside) the card, with the variant note in the quarrel text; the drag test still expects at least four touched parts, now reached by resting or dwelling (pointerup-or-dwell counting in the view) rather than by sweeping past; the say box still lists the three tail answers in three rows, now under a non-speaker framing with one row per recorded answer, and the quarrel now draws one figure per recorded answer of the chosen witness.
// Scene data for 「紙屏後的大象」 (claim C00-010-R9-01; witnesses Ud 6.4 and DA30, kept as two separate lists).
// Scripture statements are literal snippets of registry fields (see tests/v2/elephant/scene.test.mjs).
// Everything else is modern adaptation and is shown under the label 「現代改編／示意」.
export default {
  id: "elephant",
  draft: true, // R11: validated and scanned by build-v2, not yet published (see runtime/R11_HANDOFF.md §4.2)
  title: "紙屏後的大象",
  claim: "C00-010-R9-01",
  witnessesShown: ["E00-UD6.4", "E00-DA30"],
  invite: "紙屏後面有一頭大象，屏上只開著一個小窗，每次只露出一小塊。點下方按鈕摸一處，或直接點紙屏上一處；拖動小窗只是可選的，拖到哪一處停下，就看那一處。拉一拉右上的繩子，紙屏就升起。",
  verbLabel: "摸一處",
  labels: ["示意模型", "藝術重建", "現代改編／示意"],
  staticFrames: [
    { caption: "現代改編／示意：一道紙屏立在牆前，後面有一頭大象；屏上只開一個小窗。" },
    { caption: "現代改編／示意：小窗移到象耳，小窗處只看得見耳朵。巴利 Ud 6.4 列「耳如簸箕」，漢譯 DA30 列「耳如箕」。" },
    { caption: "現代改編／示意：小窗移到象鼻。巴利 Ud 6.4 列「鼻如犁轅」，漢譯 DA30 列「鼻如曲轅」。兩個傳承的清單分開看，不合併。" },
    { caption: "現代改編／示意：每個人舉著自己摸到的一處，各說各的、彼此不聽；畫面沒有任何打鬥。" },
    { caption: "現代改編／示意：紙屏升起，整頭象一次看見；每個人原本都只碰到其中一處。" }
  ],
  closing: {
    saw: "你隔著紙屏，每次只看見一處，所以每一處都像另一樣東西；紙屏升起，整頭象才一起出現。一處不是整頭象。",
    limits: "共同的是局部接觸、錯將局部當全體與執見爭訟的譬喻，不證明古代國王事件確曾發生。視覺障礙與能否理解事物無必然關係；遊戲不是模擬視障者，不鼓勵戲弄或以身體差異羞辱他人。局部資料有待對照，不等於所有主張同樣正確。"
  },
  quotes: [
    { witness: "E00-UD6.4", field: "support", snippet: "九部位與爭鬥" },
    { witness: "E00-DA30", field: "support", snippet: "十部位及爭鬥" },
    { witness: "E00-UD6.4", field: "locator", snippet: "Ud 6.4:2–16、17–30、31–33" },
    { witness: "E00-DA30", field: "locator", snippet: "T01 no.1, 128a19–129a24；128c11–129a04故事" }
  ],
  // Claim-level snippets (registry claim fields, not tied to one witness).
  claimQuotes: [
    { field: "story", snippet: "有人摸頭，說像容器；摸耳的人說像簸箕；摸象鼻的人說像彎曲的犁轅；摸其他部位者另有回答" },
    { field: "story", snippet: "眾人互相否定，最後爭鬥" },
    { field: "story", snippet: "經文以此比喻那些執著局部見解、互相爭執而不理解教法的人" },
    { field: "differences", snippet: "不能合為同一清單" }
  ],
  related: []
};
