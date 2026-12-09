// Pure data for the elephant stage (no DOM, no clock, no random).
// Every answer text below is a literal snippet of claim C00-010-R9-01 `differences`.
// Ud 6.4 and DA30 are kept as two separate lists: the registry says they cannot be merged.
export const WITNESSES = Object.freeze({
  pali: Object.freeze({ id: "E00-UD6.4", tag: "巴利 Ud 6.4", title: "《小部・自說經》Ud 6.4〈外道經第一〉", locator: "Ud 6.4:2–16、17–30、31–33" }),
  han: Object.freeze({ id: "E00-DA30", tag: "漢譯 DA30", title: "《長阿含》第30經〈世記經・龍鳥品〉", locator: "T01 no.1, 128a19–129a24；128c11–129a04故事" })
});
export const WITNESS_KEYS = Object.freeze(["pali", "han"]);

// Each answer carries the registry field its text is taken from (`field`); the view
// captions a row from that per-answer field, and shows 白話改寫 when no field is recorded.
const a = (text, obj, loc, field) => Object.freeze({ text, obj, loc, field });
// Segment locators below are verbatim from the evidence registry elephantReading segments.
// If a locator is missing in the data, the view shows 段落定位待核 rather than inventing one.
export const LOCATOR_PENDING = "段落定位待核";
export const locatorLabel = (answer, witness) => {
  const seg = answer && answer.loc ? String(answer.loc) : "";
  const wit = witness && witness.locator ? String(witness.locator) : "";
  if (seg && wit) return `${seg}；${wit}`;
  return seg || wit || LOCATOR_PENDING;
};

// Order = front (trunk) to back (tail). `label` is the touch verb target shown on the tag.
// cx,cy = where the lit window rests (stage user units). `tip` is a modern, neutral hint.
export const PARTS = Object.freeze([
  { id: "trunk", label: "象鼻", short: "鼻", cx: 48, cy: 166, pali: [a("鼻如犁轅", "犁轅", "Ud 6.4:24.2", "differences")], han: [a("鼻如曲轅", "曲轅", "T01.128c23–24", "differences")] },
  { id: "tusk", label: "象牙", short: "牙", cx: 84, cy: 158, pali: [a("牙如樁（本電子校本 khīlo，其他校本異讀）", "樁", "Ud 6.4:23.2", "differences")], han: [a("牙如杵", "杵", "T01.128c24", "differences")] },
  { id: "head", label: "象頭", short: "頭", cx: 80, cy: 90, pali: [a("頭如罐", "罐", "Ud 6.4:21.2", "differences")], han: [a("頭如鼎", "鼎", "T01.128c25", "differences")] },
  { id: "ear", label: "象耳", short: "耳", cx: 146, cy: 104, pali: [a("耳如簸箕", "簸箕", "Ud 6.4:22.2", "differences")], han: [a("耳如箕", "箕", "T01.128c24–25", "differences")] },
  { id: "body", label: "身側", short: "身", cx: 206, cy: 106, pali: [a("身如倉", "倉", "Ud 6.4:25.2", "differences")], han: [a("背如丘阜", "丘阜", "T01.128c25–26", "differences"), a("腹如壁", "壁", "T01.128c26", "differences")] },
  { id: "foreleg", label: "前腿", short: "前腿", cx: 150, cy: 184, pali: [a("足如柱", "柱", "Ud 6.4:26.2", "differences")], han: [a("膊如柱", "柱", "T01.128c27", "differences"), a("跡如臼", "臼", "T01.128c28", "differences")] },
  { id: "hindleg", label: "後腿", short: "後腿", cx: 250, cy: 166, pali: [a("大腿如臼", "臼", "Ud 6.4:27.2", "differences")], han: [a("䏶如樹", "樹", "T01.128c27", "differences")] },
  { id: "tail", label: "象尾", short: "尾", cx: 268, cy: 124, pali: [a("尾如杵", "杵", "Ud 6.4:28.2", "differences"), a("尾端如掃帚", "掃帚", "Ud 6.4:29.2", "differences")], han: [a("尾如絙", "絙", "T01.128c28", "differences")] }
].map(p => Object.freeze({ ...p, pali: Object.freeze(p.pali), han: Object.freeze(p.han) })));

export const PART_IDS = Object.freeze(PARTS.map(p => p.id));
export const partById = id => PARTS.find(p => p.id === id) || null;
// Most the quarrel panel draws (screen space): the first four recorded answers, one figure per answer.
export const QUARREL_MAX = 4;

// Modern adaptation notes (always shown under 「現代改編／示意」).
export const MODEL_NOTE = "部位名稱只是放在最接近的位置，不代表兩個傳承的部位一一對應；紙屏、燈籠與人物都是現代插畫。";
