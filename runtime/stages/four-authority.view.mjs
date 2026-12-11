// four-authority view (R11 contract v1): mount(el, ctx) -> { update(state, prev), dispose() }.
// Verb: 對照. There is no approve / reject control anywhere. All actions are real <button>s.
import scene from "../../content/scenes/four-authority.scene.mjs";
import { NOTE_CHECK, DIFF_NOTE, SOURCES, SOURCE_LABEL, SOURCE_NOTE, SHELF_LABEL, WITNESSES, WITNESS, LOCATOR_SHORT, TRAY_LABEL, TRAY_LIMIT, LOOKS } from "./four-authority.data.mjs";
import { entryOf, isComplete, compareStrip, toneFor, verdictOf } from "./four-authority.mjs";
import { puppetSVG, sceneSVG, reedsSVG, glyphSVG, miniScrollSVG, MARK_OK, MARK_GAP } from "./four-authority.art.mjs";
// This view plays procedural sound (ctx.audio.play), so the toolbar must offer the sound toggle.
export const usesAudio = true;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const strip = (cells, cls = "") => `<span class="fa-strip ${cls}">${cells.map((g) => `<span class="fa-cell">${glyphSVG(g)}</span>`).join("")}</span>`;
const FIELD_LABEL = { support: "欄位：支持", independence: "欄位：獨立性" };
// Registry locators are taken from WITNESS evidence (literal registry locators, never invented).
const locatorOf = (wid) => Object.values(WITNESS).flatMap((x) => x.evidence).find((e) => e.id === wid)?.locator || "";
const witnessCite = (key) => WITNESS[key].evidence.map((e) => `${e.id} ${e.locator}`).join("；");
const STATE_ICON = {
  waiting: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="4.5" fill="none" stroke="#2b2418" stroke-width="1.6" stroke-dasharray="2.4 2"/></svg>',
  kept: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="5" r="3.6" fill="#b5573a"/><path d="M8 8.4v5.2" stroke="#6b4a2b" stroke-width="1.8" stroke-linecap="round"/></svg>',
  dropped: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 6h11l-1.6 7.2H4.1z" fill="#c9a763" stroke="#6b4a2b" stroke-width="1.2"/></svg>',
  tray: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="2" y="8" width="12" height="4.6" rx="1" fill="#efe3c6" stroke="#8f6a38" stroke-width="1.4"/></svg>',
};
const zoneOf = (e) => (e.outcome === "kept" ? "kept" : e.outcome === "dropped" ? "dropped" : e.parked ? "tray" : "wait");
const ZONE_NAME = { kept: "受持", dropped: "捨棄", tray: TRAY_LABEL, wait: "等待對照" };

export function mount(el, ctx) {
  const ac = new AbortController();
  const { signal } = ac;
  const root = document.createElement("div");
  root.className = "fa" + (ctx.reducedMotion ? " fa-calm" : "");
  root.dataset.faRoot = "";

  // The stylesheet is injected by the view so the stage works wherever it is mounted.
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.dataset.faCss = "loading";
  link.href = new URL("../../assets/v2/four-authority/four-authority.css", import.meta.url).href;
  link.addEventListener("load", () => { link.dataset.faCss = "ready"; root.dataset.faCss = "ready"; }, { signal });
  link.addEventListener("error", () => { link.dataset.faCss = "error"; root.dataset.faCss = "error"; }, { signal });
  document.head.appendChild(link);

  root.innerHTML = `
<ul class="fa-labels" aria-label="標示">${scene.labels.map((l) => `<li class="fa-label">${esc(l)}</li>`).join("")}</ul>
<p class="fa-invite" data-r="invite">${esc(scene.invite)}</p>
<section class="fa-stage" aria-label="渡口與架子">
  <div class="fa-scene" data-r="scene">${sceneSVG()}<div class="fa-scrollobj" data-r="scrollobj" aria-hidden="true"><div class="fa-so-rows" data-r="bands"></div></div></div>
  <div class="fa-rack" role="group" aria-label="架子：把卷軸拿來對照" data-r="shelves"><p class="fa-rack-title">渡口公告欄的架子（示意）</p>${reedsSVG()}</div>
</section>
<div class="fa-queue" role="group" aria-label="旅人（可隨時回頭看任何一位）" data-r="queue"></div>
<p class="fa-capline"><span class="fa-caplabel">現代改編／示意</span><span data-r="caption"></span></p>
<p class="fa-note"><span class="fa-caplabel">現代改編／示意</span>${esc(NOTE_CHECK)}</p>
<section class="fa-scroll" aria-label="旅人帶來的卷軸（示意模型）">
  <div class="fa-tag"><span class="fa-tag-k">卷軸上的來源標籤（旅人所說，示意）</span><strong class="fa-tag-v" data-r="tagv"></strong><span class="fa-tag-note" data-r="tagnote"></span></div>
  <p class="fa-state"><span class="fa-state-k">這一卷</span><span data-r="state"></span></p>
  <p class="fa-diffnote" data-r="diffnote" hidden></p>
  <button type="button" class="fa-btn fa-retag" data-act="retag" data-r="retag"></button>
</section>
<div class="fa-actions" role="group" aria-label="其他動作">
  <button type="button" class="fa-btn fa-btn-tray" data-act="park" data-r="park"></button>
  <button type="button" class="fa-btn" data-act="recheck" data-r="recheck">重新對照這一卷</button>
  <button type="button" class="fa-btn" data-act="reset">全部重來</button>
</div>
<p class="fa-trayline" data-r="trayline"></p>
<section class="fa-wit" aria-label="兩種排架">
  <p class="fa-wit-title">換看哪一種排架（兩個見證分開顯示，不合併）</p>
  <div class="fa-togs" role="group" aria-label="排架">${WITNESSES.map((w) => `<button type="button" class="fa-tog" data-act="witness" data-w="${w}" aria-pressed="false"><span class="fa-tog-a">${esc(WITNESS[w].toggleLabel)}</span><span class="fa-tog-b">${esc(LOCATOR_SHORT[w])}</span><span class="fa-tog-c">架上：${WITNESS[w].shelves.map((s) => SHELF_LABEL[s]).join("、")}</span></button>`).join("")}</div>
  <div class="fa-card" data-r="card"></div>
</section>
<section class="fa-board" aria-label="公告欄結果（只顯示，不可操作）">
  <p class="fa-board-title">公告欄（示意）</p>
  <div class="fa-zones">${["kept", "dropped", "tray"].map((z) => `<div class="fa-zone fa-zone-${z}" data-zone="${z}"><p class="fa-zone-title">${esc(ZONE_NAME[z])}</p><div class="fa-zone-items" data-items="${z}"></div></div>`).join("")}</div>
</section>
<section class="fa-closing" data-r="closing" hidden aria-label="結語"></section>`;
  el.appendChild(root);
  el.dataset.faMounted = "1";

  const q = (n) => root.querySelector(`[data-r="${n}"]`);
  const R = Object.fromEntries(["queue", "caption", "tagv", "tagnote", "bands", "scrollobj", "diffnote", "state", "retag", "card", "shelves", "park", "recheck", "trayline", "closing"].map((n) => [n, q(n)]));
  R.slot = root.querySelector("#fa-puppet-slot");
  R.togs = [...root.querySelectorAll('[data-act="witness"]')];
  R.items = Object.fromEntries(["kept", "dropped", "tray"].map((z) => [z, root.querySelector(`[data-items="${z}"]`)]));
  // TRAY_LIMIT is a literal snippet of the claim `limitations` field (see data.mjs); cite it here.
  R.trayline.innerHTML = `<strong>${esc(TRAY_LABEL)}</strong>：${esc(TRAY_LIMIT)}（登錄主張 ${esc(scene.claim)}｜欄位：限制（limitations）｜登錄摘要，非經文逐字）。`;

  let game = null;
  let puppetFor = -1;
  let shownKey = "";
  let closingKey = "";
  let cardKey = "";
  const itemEls = new Map();
  const game0 = ctx.getState().game;

  // ---- queue chips (persistent buttons) ----
  const n = game0.scrolls.length;
  for (let i = 0; i < n; i++) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "fa-chip"; b.dataset.act = "select"; b.dataset.i = String(i);
    b.innerHTML = `${puppetSVG(LOOKS[i % LOOKS.length], { avatar: true })}<span class="fa-chip-n">${i + 1}</span><span class="fa-chip-s"></span>`;
    R.queue.appendChild(b);
  }
  // ---- shelf buttons (persistent; 法 is hidden unless the DA 2 arrangement is shown) ----
  for (const s of ["jing", "lu", "fa"]) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "fa-shelf"; b.dataset.act = "compare"; b.dataset.shelf = s;
    b.innerHTML = `<span class="fa-shelf-head"><span class="fa-shelf-name">${SHELF_LABEL[s]}</span><span class="fa-shelf-verb">${esc(scene.verbLabel)}</span></span><span class="fa-strips"><span class="fa-strip fa-strip-ref">${game0.shelves[s].map((g) => `<span class="fa-cell">${glyphSVG(g)}<span class="fa-held" data-held hidden></span></span>`).join("")}</span></span>`;
    R.shelves.insertBefore(b, R.shelves.querySelector(".fa-rack-reeds"));
  }
  const shelfBtn = (s) => R.shelves.querySelector(`[data-shelf="${s}"]`);
  const chips = [...R.queue.children];

  const tagText = (g, i) => SOURCE_LABEL[g.claims[i]];
  const stateText = (g, w, i) => {
    const e = entryOf(g, i, w);
    const need = WITNESS[w].shelves.length;
    if (e.outcome === "kept") return "受持：全部對上，已釘上公告欄";
    if (e.outcome === "dropped") return "捨棄：有格對不上，輕輕放到一旁";
    if (e.parked) return TRAY_LABEL + "：先放著，之後可取回再對照（不是經文另列的處置）";
    return e.checked.length ? `已對照 ${e.checked.length}／${need} 個架子，繼續對照` : "還沒對照。這時只能對照，不能先表態";
  };
  const shelfResult = (g, i, s) => {
    const hit = compareStrip(g.scrolls[i][s], g.shelves[s]);
    return hit.match ? "每一格都對上" : `第${hit.diff.map((d) => d + 1).join("、")}格對不上`;
  };

  function describe(prev, g) {
    const w = g.witness, i = g.selected;
    const e = entryOf(g, i), pe = prev ? entryOf(prev, i, prev.witness) : null;
    const arrive = `第${i + 1}位旅人到了，卷軸的來源標籤寫著「${tagText(g, i)}」。`;
    if (!prev) return arrive + "先對照，再看結果。";
    const blankAll = [...WITNESSES].every((x) => g.boards[x].every((b) => b.outcome === null && !b.checked.length && !b.parked)) && g.witness === "pali" && g.selected === 0;
    const prevBlank = [...WITNESSES].every((x) => prev.boards[x].every((b) => b.outcome === null && !b.checked.length && !b.parked));
    if (blankAll && !prevBlank) return "重新開始：旅人回到渡口，卷軸也回到原來的樣子。";
    if (prev.witness !== w) return `改看「${WITNESS[w].toggleLabel}」的排架：${WITNESS[w].shelves.map((s) => SHELF_LABEL[s]).join("、")}。` + (w === "da2" ? "法這一層保留，不省略。" : "");
    if (prev.selected !== i) return arrive + (e.outcome ? `這一卷已有結果：${stateText(g, w, i)}。` : "");
    if (pe && e !== pe) {
      if (e.checked.length > pe.checked.length) {
        const s = e.checked[e.checked.length - 1];
        let t = `對照「${SHELF_LABEL[s]}」：${shelfResult(g, i, s)}。`;
        if (e.outcome === "kept") t += "全部對上，卷軸釘上公告欄。";
        if (e.outcome === "dropped") t += "卷軸輕輕放到一旁，沒有誰被責備。";
        return t;
      }
      if (e.parked && !pe.parked) return `先放進「${TRAY_LABEL}」。這是本作品的設計，不是兩經另列的第三種處置。`;
      if (!e.parked && pe.parked) return "從暫存取回，可以再對照。";
      if (!e.checked.length && !e.outcome && (pe.checked.length || pe.outcome)) return "這一卷重新對照。";
    }
    if (prev.claims !== g.claims) {
      const j = g.claims.findIndex((c, k) => c !== prev.claims[k]);
      return `第${j + 1}位旅人的來源標籤換成「${tagText(g, j)}」。卷軸的圖樣沒有變` + (entryOf(g, j).outcome ? "，結果也沒有變。" : "。");
    }
    return null;
  }

  function renderPuppet(g, prev) {
    const w = g.witness, i = g.selected, e = entryOf(g, i);
    if (puppetFor !== i || !R.slot.firstChild) {
      R.slot.innerHTML = puppetSVG(LOOKS[i % LOOKS.length]);
      puppetFor = i;
    }
    const svg = R.slot.firstChild;
    svg.classList.toggle("is-resolved", e.outcome !== null);
    svg.classList.toggle("mood-kept", e.outcome === "kept");
    svg.classList.toggle("is-dropped-pose", e.outcome === "dropped");
    const key = i + ":" + w;
    const arrived = key !== shownKey;
    shownKey = key;
    const so = R.scrollobj;
    for (const c of ["react-kept", "react-dropped", "react-hold", "react-offer"]) svg.classList.remove(c);
    if (arrived) so.classList.remove("handover", "away-kept", "away-dropped");
    const pe = prev && prev.selected === i && prev.witness === w ? entryOf(prev, i, w) : null;
    if (arrived && e.outcome === null) { void svg.getBoundingClientRect(); svg.classList.add("react-offer"); void so.offsetWidth; so.classList.add("handover"); }
    if (pe && pe !== e) {
      const cls = e.outcome === "kept" && pe.outcome === null ? "react-kept" : e.outcome === "dropped" && pe.outcome === null ? "react-dropped" : e.checked.length > pe.checked.length ? "react-hold" : "";
      if (cls) { void svg.getBoundingClientRect(); svg.classList.add(cls); }
      if (pe.outcome === null && e.outcome) { so.classList.remove("handover"); void so.offsetWidth; so.classList.add(e.outcome === "kept" ? "away-kept" : "away-dropped"); }
    }
  }

  function renderBands(g) {
    const w = g.witness, i = g.selected, e = entryOf(g, i);
    R.bands.innerHTML = WITNESS[w].shelves.map((s) => `<div class="fa-band${e.checked.includes(s) ? " is-lifted" : ""}">${strip(g.scrolls[i][s])}</div>`).join("");
    R.scrollobj.classList.toggle("is-gone", e.outcome !== null);
  }

  function renderShelves(g, replay) {
    const w = g.witness, i = g.selected, e = entryOf(g, i);
    for (const s of ["jing", "lu", "fa"]) {
      const b = shelfBtn(s);
      const on = WITNESS[w].shelves.includes(s);
      b.hidden = !on;
      if (!on) continue;
      const checked = e.checked.includes(s);
      const hit = checked ? compareStrip(g.scrolls[i][s], g.shelves[s]) : null;
      b.classList.toggle("is-done", checked);
      b.querySelector(".fa-strips").classList.toggle("fa-slide", replay === s && !ctx.reducedMotion);
      b.querySelectorAll("[data-held]").forEach((h, k) => {
        h.hidden = !checked;
        h.className = "fa-held" + (checked ? (hit.cells[k] ? " is-ok" : " is-gap") : "");
        h.innerHTML = checked ? glyphSVG(g.scrolls[i][s][k]) + (hit.cells[k] ? MARK_OK : MARK_GAP) : "";
      });
      const stat = checked ? shelfResult(g, i, s) : e.outcome ? "這一卷已有結果" : "尚未對照";
      b.setAttribute("aria-label", `${scene.verbLabel}「${SHELF_LABEL[s]}」架：把第${i + 1}位旅人的卷軸放上去對照。${stat}`);
    }
  }

  function renderBoard(g) {
    const w = g.witness;
    for (let i = 0; i < n; i++) {
      const z = zoneOf(entryOf(g, i, w));
      const cur = itemEls.get(i);
      if (z === "wait") { if (cur) { cur.el.remove(); itemEls.delete(i); } continue; }
      if (cur && cur.zone === z) continue;
      if (cur) cur.el.remove();
      const d = document.createElement("div");
      d.className = `fa-item is-${z}`;
      d.innerHTML = `${miniScrollSVG(z)}<span class="fa-item-n">${i + 1}</span>`;
      if (ctx.reducedMotion) d.style.animation = "none";
      R.items[z].appendChild(d);
      itemEls.set(i, { zone: z, el: d });
    }
    for (const z of ["kept", "dropped", "tray"]) {
      let empty = R.items[z].querySelector(".fa-empty");
      const has = R.items[z].querySelector(".fa-item");
      if (!has && !empty) { empty = document.createElement("span"); empty.className = "fa-empty"; empty.textContent = "（空）"; R.items[z].appendChild(empty); }
      if (has && empty) empty.remove();
    }
  }

  function renderClosing(g, justDone) {
    const w = g.witness;
    const done = isComplete(g, w);
    const key = done ? w : "";
    if (key === closingKey) return;
    closingKey = key;
    R.closing.hidden = !done;
    if (!done) { R.closing.innerHTML = ""; return; }
    const evs = WITNESS[w].evidence;
    const quotes = scene.quotes.filter((qq) => evs.some((e) => e.id === qq.witness));
    const claimLoc = evs.map((e) => `${e.id} ${e.locator}`).join("；");
    const claimQ = scene.claimQuotes.map((c) => `<blockquote>${esc(c.snippet)}<cite>登錄主張 ${esc(scene.claim)}｜欄位：${c.field === "story" ? "故事" : "差異"}（${esc(c.field)}）｜登錄摘要，非經文逐字｜${esc(claimLoc)}</cite></blockquote>`);
    const evQ = quotes.map((c) => `<blockquote>${esc(c.snippet)}<cite>證據 ${esc(c.witness)}｜${FIELD_LABEL[c.field]}（${esc(c.field)}）｜登錄摘要，非經文逐字｜${esc(locatorOf(c.witness))}</cite></blockquote>`);
    R.closing.innerHTML = `
<h3>你看到的</h3><p class="fa-closing-p"><span class="fa-caplabel">現代改編／示意</span>${esc(scene.closing.saw)}</p>
<h3>經文說的</h3>
${claimQ.filter((_, k) => scene.claimQuotes[k].snippet.includes("身分不能代替查驗")).join("")}
<details class="fa-more"><summary class="fa-btn">展開其餘經文引文與出處（${WITNESS[w].toggleLabel}）</summary>${claimQ.filter((_, k) => !scene.claimQuotes[k].snippet.includes("身分不能代替查驗")).join("")}${evQ.join("")}</details>
<h3>模型的限制</h3><p class="fa-closing-p">${esc(scene.closing.limits)}<span class="fa-cite">（登錄主張 ${esc(scene.claim)}｜欄位：限制（limitations）｜登錄摘要，非經文逐字）</span></p>`;
    if (justDone) ctx.announce("五位旅人都有了結果。結語出現在頁面下方：你看到的、經文說的、模型的限制。");
  }

  function renderCard(g) {
    const w = g.witness;
    if (cardKey === w) return;
    cardKey = w;
    const W = WITNESS[w];
    // W.independence is a literal snippet of each listed evidence item's `independence` field; cite ID+field here.
    const independenceCite = W.evidence.map((e) => `${esc(e.id)} ${FIELD_LABEL.independence}（independence）`).join("；");
    R.card.innerHTML = W.evidence.map((e) => `<p><strong>${esc(e.title)}</strong>${esc(e.locator)}</p>`).join("") +
      `<p>${esc(W.independence)}${w === "pali" ? "（合為一系，不算兩個）" : ""}<span class="fa-cite">（證據 ${independenceCite}｜登錄摘要，非經文逐字）</span></p><p>排架：${W.shelves.map((s) => SHELF_LABEL[s]).join("、")}</p>`;
  }

  function render(g, prev, replay) {
    const w = g.witness, i = g.selected, e = entryOf(g, i);
    root.dataset.witness = w; root.dataset.selected = String(i); root.dataset.outcome = e.outcome || "";
    root.dataset.complete = isComplete(g, w) ? "1" : "";
    const active = document.activeElement;
    for (const t of R.togs) t.setAttribute("aria-pressed", String(t.dataset.w === w));
    chips.forEach((c, k) => {
      const en = entryOf(g, k, w);
      const z = zoneOf(en);
      c.setAttribute("aria-current", String(k === i));
      c.querySelector(".fa-chip-s").innerHTML = STATE_ICON[z === "wait" ? "waiting" : z];
      c.dataset.zone = z;
      c.setAttribute("aria-label", `第${k + 1}位旅人。來源標籤「${tagText(g, k)}」。${ZONE_NAME[z] === "等待對照" ? "尚未有結果" : "目前：" + ZONE_NAME[z]}。${k === i ? "（目前這位）" : ""}`);
    });
    R.tagv.textContent = tagText(g, i);
    const note = SOURCE_NOTE[w][g.claims[i]];
    R.tagnote.textContent = note ? `此排架在登錄差異欄的摘要稱呼：${note}（命題 ${scene.claim} differences 欄，登錄摘要，非經文逐字；${witnessCite(w)}）` : "";
    renderBands(g);
    R.state.textContent = stateText(g, w, i);
    R.diffnote.hidden = !(e.outcome !== null && verdictOf(g.scrolls[i], "pali", g.shelves) !== verdictOf(g.scrolls[i], "da2", g.shelves));
    R.diffnote.textContent = R.diffnote.hidden ? "" : DIFF_NOTE;
    R.retag.textContent = "換個來源標籤（圖樣不變）";
    R.retag.setAttribute("aria-label", `換個來源標籤，目前是「${tagText(g, i)}」。卷軸的圖樣不會改變，結果也不會改變`);
    renderCard(g);
    renderShelves(g, replay);
    renderPuppet(g, prev);
    renderBoard(g);
    R.park.textContent = e.parked ? "從暫存取回" : TRAY_LABEL;
    R.park.setAttribute("aria-disabled", String(e.outcome !== null));
    R.recheck.setAttribute("aria-disabled", String(e.outcome === null && !e.checked.length && !e.parked));
    renderClosing(g, !!prev && isComplete(g, w) && !isComplete(prev, prev.witness) && prev.witness === w);
    if (active && active !== document.activeElement && root.contains(active)) active.focus({ preventScroll: true });
  }

  function say(text) { if (text) { R.caption.textContent = text; ctx.announce(text); } }

  function update(state) {
    const g = state.game;
    if (g === game) return;
    const prev = game;
    game = g;
    const text = describe(prev, g);
    const pe0 = prev && prev.selected === g.selected && prev.witness === g.witness ? entryOf(prev, g.selected) : null;
    const e0 = entryOf(g, g.selected);
    render(g, prev, pe0 && e0.checked.length > pe0.checked.length ? e0.checked[e0.checked.length - 1] : null);
    const e = entryOf(g, g.selected);
    if (prev && entryOf(prev, g.selected, prev.witness) !== e && prev.witness === g.witness && e.checked.length > entryOf(prev, g.selected).checked.length) {
      try { if (ctx.audio && ctx.audio.enabled) ctx.audio.play(toneFor(g)); } catch { /* audio is optional */ }
    }
    say(text);
  }

  function doCompare(s) {
    const g = ctx.getState().game, i = g.selected, e = entryOf(g, i);
    if (!WITNESS[g.witness].shelves.includes(s)) return;
    if (e.checked.includes(s)) { render(g, null, s); say(`「${SHELF_LABEL[s]}」已經對照過：${shelfResult(g, i, s)}。`); }
    else if (e.outcome !== null) say("這一卷已經有結果。想再對照一次，請按「重新對照這一卷」。");
    else ctx.dispatch({ type: "COMPARE", index: i, shelf: s });
  }

  root.addEventListener("click", (ev) => {
    const t = ev.target.closest("[data-act]");
    if (!t || !root.contains(t)) return;
    const g = ctx.getState().game, i = g.selected, e = entryOf(g, i);
    switch (t.dataset.act) {
      case "witness": ctx.dispatch({ type: "SET_WITNESS", witness: t.dataset.w }); break;
      case "select": ctx.dispatch({ type: "SELECT", index: Number(t.dataset.i) }); break;
      case "retag": ctx.dispatch({ type: "RETAG", index: i, source: SOURCES[(SOURCES.indexOf(g.claims[i]) + 1) % SOURCES.length] }); break;
      case "compare": doCompare(t.dataset.shelf); break;
      case "park":
        if (e.parked) ctx.dispatch({ type: "UNPARK", index: i });
        else if (e.outcome !== null) say("已有結果的卷軸不放暫存。想重來，請按「重新對照這一卷」。");
        else ctx.dispatch({ type: "PARK", index: i });
        break;
      case "recheck":
        if (e.outcome === null && !e.checked.length && !e.parked) say("這一卷還沒有對照過，不需要重來。");
        else ctx.dispatch({ type: "RECHECK", index: i });
        break;
      case "reset": ctx.dispatch({ type: "RESET" }); break;
      default: break;
    }
  }, { signal });

  // Optional accelerator: lift the scroll object and slide it onto a shelf. The shelf buttons
  // remain the real controls (tap or keyboard); this only dispatches the same COMPARE.
  const so = R.scrollobj;
  const shelfEls = [...R.shelves.querySelectorAll("[data-shelf]")];
  let drag = null, overShelf = null;
  // Hit-test visible shelves directly by bounding rect so WebKit pointer capture, dragged-element
  // transforms, and off-screen coordinates cannot swallow or nullify drop detection.
  const shelfAt = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    for (const b of shelfEls) {
      if (b.hidden || b.getClientRects().length === 0) continue;
      const r = b.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return b;
    }
    return null;
  };
  const setOver = (b) => { if (b === overShelf) return; if (overShelf) overShelf.classList.remove("is-over"); overShelf = b; if (b) b.classList.add("is-over"); };
  const pageCoords = (ev) => ({ x: ev.clientX, y: ev.clientY, px: ev.clientX + window.scrollX, py: ev.clientY + window.scrollY });
  so.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0 || so.classList.contains("is-gone")) return;
    const p = pageCoords(ev);
    drag = { startPX: p.px, startPY: p.py, lastX: p.x, lastY: p.y, lastPX: p.px, lastPY: p.py };
    try { so.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ }
    so.classList.remove("handover");
    so.classList.add("is-dragging");
  }, { signal });
  so.addEventListener("pointermove", (ev) => {
    if (!drag) return;
    const p = pageCoords(ev);
    drag.lastX = p.x;
    drag.lastY = p.y;
    drag.lastPX = p.px;
    drag.lastPY = p.py;
    so.style.transform = `translate(${p.px - drag.startPX}px, ${p.py - drag.startPY}px) rotate(-4deg)`;
    setOver(shelfAt(p.x, p.y));
  }, { signal });
  const endDrag = (ev, cancelled) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    try {
      if (so.hasPointerCapture && so.hasPointerCapture(ev.pointerId)) so.releasePointerCapture(ev.pointerId);
    } catch { /* ignore if pointerId is not captured */ }
    const hasCoords = Number.isFinite(ev.clientX) && Number.isFinite(ev.clientY)
      && !(ev.clientX === 0 && ev.clientY === 0 && (d.lastX !== 0 || d.lastY !== 0));
    const dropX = hasCoords ? ev.clientX : d.lastPX - window.scrollX;
    const dropY = hasCoords ? ev.clientY : d.lastPY - window.scrollY;
    const b = cancelled ? null : shelfAt(dropX, dropY);
    setOver(null);
    // Clear transform while .is-dragging (transition: none) is still active so WebKit snaps back
    // immediately instead of animating the scroll away under a subsequent drag.
    so.style.transform = "";
    void so.offsetWidth;
    so.classList.remove("is-dragging");
    if (b) doCompare(b.dataset.shelf);
  };
  so.addEventListener("pointerup", (ev) => endDrag(ev, false), { signal });
  so.addEventListener("pointercancel", (ev) => endDrag(ev, true), { signal });

  game = null;
  update(ctx.getState());
  // First paint caption comes from describe(null, g).
  return {
    update(state) { update(state); },
    dispose() {
      ac.abort();
      root.remove();
      link.remove();
      itemEls.clear();
      delete el.dataset.faMounted;
    },
  };
}
