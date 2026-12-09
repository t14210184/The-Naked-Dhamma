// View for the elephant scene. Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// The view never mutates state; it only calls ctx.dispatch. All DOM, timers and listeners are removed by dispose().
import scene from "../../content/scenes/elephant.scene.mjs";
import { PARTS, partById, WITNESSES, QUARREL_MAX, MODEL_NOTE, locatorLabel } from "./elephant.data.mjs";
import { MIN_TO_ARGUE } from "./elephant.mjs";
import { stageSvg, figureSvg, FIGURE, CORD, W, PAPER_Y0, PAPER_Y1, HOLE_R } from "./elephant.art.mjs";
import { CSS } from "./elephant.style.mjs";

const REST = Object.freeze({ cx: 150, cy: 124 });
const DWELL_MS = 250;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function mount(el, ctx) {
  const doc = el.ownerDocument, win = doc.defaultView;
  const still = () => !!(ctx.reducedMotion || ctx.comfort === true || ctx.comfort?.on === true || !!(ctx.comfort && typeof ctx.comfort === "object" && ctx.comfort.on) || doc.documentElement.classList.contains("comfort") || (win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches));
  const comfortOn = () => ctx.comfort === true || ctx.comfort?.on === true || !!(ctx.comfort && typeof ctx.comfort === "object" && ctx.comfort.on) || doc.documentElement.classList.contains("comfort");
  const style = doc.createElement("style");
  style.setAttribute("data-ele-style", "");
  style.textContent = CSS;
  const root = doc.createElement("div");
  root.className = "ele";
  root.dataset.screen = "down";
  if (still()) root.dataset.still = "";
  if (comfortOn()) root.dataset.comfort = "";
  root.innerHTML = `
    <ul class="ele-labels" aria-label="圖像說明">${scene.labels.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
    <div class="ele-main"><div class="ele-stage" data-role="stage">${stageSvg({ label: "紙屏後有一頭大象，屏上只開一個小窗" })}</div><div class="ele-say" data-role="say"></div></div>
    <div class="ele-parts" role="group" aria-label="${esc(scene.verbLabel)}">${PARTS.map(p => `<button type="button" data-act="look" data-part="${p.id}" aria-pressed="false" aria-label="摸${esc(p.label)}">摸${esc(p.label)}</button>`).join("")}</div>
    <div class="ele-actions">
      <button type="button" data-act="argue">讓大家各說各的</button>
      <button type="button" data-act="lift">拉開紙屏</button>
      <button type="button" data-act="reset">重新開始</button>
    </div>
    <p class="ele-hint" data-role="hint"></p>
    <section class="ele-q" data-role="quarrel" hidden aria-label="現代改編：各說各的">
      <span class="q-label">現代改編／示意</span>
      <h3>各說各的</h3>
      <p data-role="qtext"></p>
      <div class="ele-people" data-role="people"></div>
      <div class="ele-witness" role="group" aria-label="用哪一個傳承的說法">${Object.entries(WITNESSES).map(([k, w]) => `<button type="button" data-act="witness" data-w="${k}" aria-pressed="false">${esc(w.tag)}</button>`).join("")}</div>
    </section>
    <section class="ele-closing" data-role="closing" hidden aria-label="結語"></section>`;
  el.append(style, root);

  const $ = s => root.querySelector(s);
  const stage = $('[data-role="stage"]'), svg = $(".ele-svg"), say = $('[data-role="say"]'), hint = $('[data-role="hint"]');
  const quarrel = $('[data-role="quarrel"]'), people = $('[data-role="people"]'), qtext = $('[data-role="qtext"]'), closing = $('[data-role="closing"]');
  const moveEls = [...svg.querySelectorAll(".ele-hole,.ele-ring,.ele-glowpos,.ele-pointer")];
  const partEls = new Map([...svg.querySelectorAll(".p")].map(n => [n.dataset.part, n]));
  const marks = svg.querySelector(".ele-lifted-marks"), figHead = svg.querySelector(".ele-person .fig-head");
  const armL = svg.querySelector(".ele-person .arm-l"), armR = svg.querySelector(".ele-person .arm-r");
  const btn = (act, part) => root.querySelector(`button[data-act="${act}"]${part ? `[data-part="${part}"]` : ""}`);
  const argueBtn = btn("argue"), liftBtn = btn("lift"), resetBtn = btn("reset");

  const timers = new Set(), offs = [];
  let disposed = false, shown = null, posKey = "", dragging = false, cur = { x: REST.cx, y: REST.cy };
  const on = (t, type, fn, opts) => { t.addEventListener(type, fn, opts); offs.push(() => t.removeEventListener(type, fn, opts)); };
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!disposed) fn(); }, ms); timers.add(id); return id; };
  let dwellTimer = null, dwellPart = null;
  const clearDwell = () => { if (dwellTimer !== null) { clearTimeout(dwellTimer); dwellTimer = null; } dwellPart = null; };
  const scheduleDwell = part => {
    if (dwellPart === part && dwellTimer !== null) return;
    clearDwell(); dwellPart = part;
    dwellTimer = setTimeout(() => { dwellTimer = null; const p = dwellPart; dwellPart = null; if (!disposed && p) ctx.dispatch({ type: "LOOK", part: p }); }, DWELL_MS);
  };

  // ---- helpers ---------------------------------------------------------------------------------------
  function setWindow(cx, cy) {
    const k = cx + "," + cy;
    if (k === posKey) return;
    posKey = k; cur = { x: cx, y: cy };
    for (const n of moveEls) n.style.transform = `translate(${cx}px,${cy}px)`;
    aimArm(cx, cy);
  }
  function aimArm(cx, cy) {
    const right = cx >= FIGURE.x + 20 * FIGURE.scale;
    const sx = FIGURE.x + (right ? FIGURE.shoulderR[0] : FIGURE.shoulderL[0]) * FIGURE.scale, sy = FIGURE.y + 27 * FIGURE.scale;
    const dx = cx - sx, dy = cy - sy, len = Math.hypot(dx, dy) || 1;
    let phi = (Math.atan2(-dx / len, dy / len) * 180) / Math.PI;
    phi = right ? Math.max(-155, Math.min(-25, phi)) : Math.min(155, Math.max(25, phi));
    const at = shown;
    (right ? armR : armL).style.transform = at || cx !== REST.cx ? `rotate(${phi.toFixed(1)}deg)` : "";
    (right ? armL : armR).style.transform = "";
  }
  // Caption from the registry field the row's own text is taken from (answer.field);
  // a row with no recorded registry field is a modern paraphrase, never 登錄摘要.
  const sourceCaption = a => a && a.field ? `${a.field}（登錄摘要，非經文逐字）` : "白話改寫";
  const witnessBen = k => (k === "pali" ? "巴利本" : "漢譯本");
  const sayHtml = (at, up) => {
    if (up) return `<p class="who">現代改編／示意</p><p class="say-title">紙屏升起，整頭象一次看見。</p>`;
    if (!at) return `<p class="who">現代改編／示意</p><p class="say-title">${esc(scene.invite)}</p>`;
    const p = partById(at);
    const rows = k => WITNESSES[k] && p[k].map(a => `<li data-witness="${k}" data-part="${p.id}"><span class="tag">${esc(WITNESSES[k].tag)}</span><span class="ele-loc">${esc(locatorLabel(a, WITNESSES[k]))}</span><q>「${esc(a.text)}」</q><span class="src">${esc(scene.claim)}｜${esc(sourceCaption(a))}</span></li>`).join("");
    // R-25: one touch target, but the Pali answer and the Han answer(s) are shown as two
    // separate labelled lines (巴利本 / 漢譯本); proximity of the touch target does not
    // present any answer as shared between the two traditions.
    return `<p class="who">現代改編／示意：這一處附近，兩個傳承各自記載：</p><p class="witness-line" data-witness-line="pali">巴利本</p><ul data-witness-group="pali">${rows("pali")}</ul><p class="witness-line" data-witness-line="han">漢譯本</p><ul data-witness-group="han">${rows("han")}</ul><p class="say-note">兩個傳承各列各的，不由一人代言；每一個回答分開看，不合併。同一觸摸位置只是就近示意，不代表兩本的部位一一對應。</p>`;
  };
  const answerLine = at => { const p = partById(at); return ["pali", "han"].map(k => `${witnessBen(k)}（${WITNESSES[k].tag}）記載：${p[k].map(a => `「${a.text}」`).join("、")}`).join("。") + "。"; };
  const quarrelEntries = g => { const out = []; for (const id of g.seen) { const p = partById(id); for (const a of p[g.witness]) out.push({ p, a }); } return out; };

  function peopleHtml(g) {
    return quarrelEntries(g).slice(0, QUARREL_MAX).map((e, i) => {
      const { p, a } = e;
      const star = g.witness === "pali" && p.id === "tusk" ? `<span class="ele-card-star">＊</span>` : "";
      const caption = p[g.witness].length > 1 ? a.text.split("如")[0] : p.label;
      return `<figure class="ele-pers ${i % 2 ? "flip" : ""}"><div class="ele-card">${esc(a.obj)}</div>${star}<div class="ele-turnaway">${figureSvg()}</div><figcaption>摸${esc(caption)}</figcaption></figure>`;
    }).join("");
  }
  function closingHtml(g) {
    const names = g.seen.map(id => partById(id).label);
    const mine = names.length ? `你隔著紙屏摸過：${names.join("、")}。` : "你沒有隔著紙屏摸，直接拉開了它。";
    const claimSrc = ["pali", "han"].map(k => { const w = WITNESSES[k]; return `${w.tag} ${w.title}，${locatorLabel(null, w)}`; }).join("；");
    const cq = scene.claimQuotes.map(q => `<blockquote>「${esc(q.snippet)}」<span class="src">${esc(scene.claim)}｜${esc(q.field)}（登錄摘要，非經文逐字）｜命題說明（本站整理，非經文）｜來源：${esc(claimSrc)}</span></blockquote>`).join("");
    const wit = ["pali", "han"].map(k => {
      const w = WITNESSES[k], q = scene.quotes.find(x => x.witness === w.id && x.field === "support");
      return `<p class="wit"><strong>${esc(w.tag)}</strong>${esc(w.title)}，${esc(w.locator)}${q ? `；證據 ${esc(q.witness)}｜登錄欄位：${esc(q.field)}（登錄摘要，非經文逐字）｜證據 support 欄（登錄摘要，非經文逐字）｜定位 ${esc(w.locator)}：「${esc(q.snippet)}」` : ""}</p>`;
    }).join("");
    return `<h3>你看到的</h3><p class="who">現代改編／示意</p><p>${esc(scene.closing.saw)}</p><p>${esc(mine)}</p>
      <h3>經文說的</h3>${cq}${wit}
      <h3>模型的限制</h3><p>${esc(scene.closing.limits)}</p><p class="note">現代改編／示意：${esc(MODEL_NOTE)}</p>`;
  }

  // WebKit does not (re)start CSS animations on SVG descendants of a group that was display:none
  // when styles resolved, even after the group is shown again. Restart idle motion whenever a part
  // becomes visible (screen lifted or a part shown) so Safari/iPhone moves like other engines.
  const IDLE_SEL = ".p .flap,.p .sway,.p .swish,.p .breath,.p .lid";
  function kickIdle() {
    if (still()) return;
    for (const el of root.querySelectorAll(IDLE_SEL)) {
      el.style.animation = "none";
      void el.getBoundingClientRect();
      el.style.animation = "";
    }
  }
  function showPart(at) {
    for (const [id, n] of partEls) n.classList.toggle("on", id === at);
    if (at) kickIdle();
  }
  function renderMarks(g) {
    marks.innerHTML = g.seen.map(id => { const p = partById(id); return `<circle cx="${p.cx}" cy="${p.cy - 24}" r="4.6"></circle>`; }).join("");
  }
  const MODERN_PREFIX = "現代改編／示意：";
  function announceFor(g, p) {
    if (!p) return "";
    if (g.seen.length === 0 && p.seen.length > 0) return MODERN_PREFIX + "重新開始。紙屏放下，小窗回到中間。";
    if (g.at !== p.at && g.at) return MODERN_PREFIX + `這一處附近，兩個傳承各自記載。${answerLine(g.at)}`;
    if (g.screen !== p.screen) return MODERN_PREFIX + (g.screen === "up" ? "紙屏升起，整頭象一次看見。每個人原本都只摸到一處。" : "紙屏放回，小窗又只露出一小塊。");
    if (g.argued !== p.argued) return MODERN_PREFIX + (g.argued ? "大家各說各的，每個人只說自己摸到的一處。沒有任何打鬥。" : "回到紙屏的小窗。");
    if (g.witness !== p.witness) return MODERN_PREFIX + `各說各的改用${WITNESSES[g.witness].tag}的說法。`;
    return "";
  }

  // ---- render ----------------------------------------------------------------------------------------
  function update(state, prev) {
    if (disposed) return;
    const g = state.game, pg = prev && prev.game;
    const screenChanged = root.dataset.screen !== g.screen;
    root.dataset.screen = g.screen;
    root.dataset.argued = g.argued ? "1" : "0";
    if (comfortOn()) root.dataset.comfort = ""; else delete root.dataset.comfort;
    if (still()) root.dataset.still = ""; else delete root.dataset.still;
    if (g.at) root.dataset.at = g.at; else delete root.dataset.at;

    const target = g.at ? partById(g.at) : null;
    const prevAt = shown;
    const moved = target ? target.id !== prevAt : prevAt !== null;
    shown = g.at;
    if (!dragging) setWindow(target ? target.cx : REST.cx, target ? target.cy : REST.cy);
    if (g.screen === "down" && moved && !still() && !dragging) {
      showPart(null);
      root.setAttribute("data-flying", "");
      for (const t of timers) { clearTimeout(t); timers.delete(t); }
      later(() => { showPart(shown); root.removeAttribute("data-flying"); }, 380);
    } else {
      for (const t of timers) { clearTimeout(t); timers.delete(t); }
      root.removeAttribute("data-flying");
      showPart(g.at);
    }
    if (screenChanged && g.screen === "up") kickIdle();
    if (moved && figHead && !still()) { figHead.classList.remove("react"); void root.offsetWidth; figHead.classList.add("react"); }
    svg.setAttribute("aria-label", target ? `紙屏後有一頭大象，小窗現在露出${target.label}` + (g.screen === "up" ? "；紙屏已升起" : "") : "紙屏後有一頭大象，屏上只開一個小窗");

    say.innerHTML = sayHtml(g.at, g.screen === "up");
    for (const p of PARTS) {
      const b = btn("look", p.id);
      b.setAttribute("aria-pressed", String(g.at === p.id));
      b.classList.toggle("seen", g.seen.includes(p.id));
    }
    renderMarks(g);

    const canArgue = g.seen.length >= MIN_TO_ARGUE;
    argueBtn.dataset.act = g.argued ? "calm" : "argue";
    argueBtn.textContent = g.argued ? "回到小窗" : "讓大家各說各的";
    argueBtn.setAttribute("aria-disabled", String(!g.argued && !canArgue));
    hint.textContent = !g.argued && !canArgue ? `先摸到${MIN_TO_ARGUE}處以上，才有人可以各說各的。` : "";
    liftBtn.dataset.act = g.screen === "up" ? "lower" : "lift";
    liftBtn.textContent = g.screen === "up" ? "放回紙屏" : "拉開紙屏";

    quarrel.hidden = !g.argued;
    if (g.argued) {
      people.innerHTML = peopleHtml(g);
      qtext.textContent = `每個人舉著自己摸到的一處（${WITNESSES[g.witness].tag}的說法，一個回答一位人物、一張卡），各說各的、彼此不聽。畫面沒有打鬥。` + (quarrelEntries(g).length > QUARREL_MAX ? `畫面只畫最先的${QUARREL_MAX}個回答。` : "") + (g.witness === "pali" && g.seen.includes("tusk") ? "＊樁（本電子校本 khīlo，其他校本異讀）。" : "");
      for (const b of root.querySelectorAll('button[data-act="witness"]')) b.setAttribute("aria-pressed", String(b.dataset.w === g.witness));
    }
    closing.hidden = g.screen !== "up";
    if (g.screen === "up") closing.innerHTML = closingHtml(g);

    const msg = announceFor(g, pg);
    if (msg && pg) ctx.announce(msg);
  }

  // ---- input: one delegated click listener (buttons), plus optional tap/drag on the paper ------------------
  on(root, "click", e => {
    const b = e.target.closest && e.target.closest("button[data-act]");
    if (!b || !root.contains(b)) return;
    const a = b.dataset.act;
    if (a === "look") ctx.dispatch({ type: "LOOK", part: b.dataset.part });
    else if (a === "witness") ctx.dispatch({ type: "SET_WITNESS", witness: b.dataset.w });
    else if (a === "argue") { if (b.getAttribute("aria-disabled") === "true") ctx.announce(`現代改編／示意：先摸到${MIN_TO_ARGUE}處以上，才有人可以各說各的。`); else ctx.dispatch({ type: "ARGUE" }); }
    else if (a === "calm") ctx.dispatch({ type: "CALM" });
    else if (a === "lift") ctx.dispatch({ type: "LIFT" });
    else if (a === "lower") ctx.dispatch({ type: "LOWER" });
    else if (a === "reset") ctx.dispatch({ type: "RESET" });
  });

  const nearest = (cx, cy) => { let best = null, bd = Infinity; for (const p of PARTS) { const d = (p.cx - cx) ** 2 + (p.cy - cy) ** 2; if (d < bd) { bd = d; best = p; } } return best; };
  const toUnits = e => { const r = svg.getBoundingClientRect(); const k = W / (r.width || W); return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
  let press = null;
  const inCord = u => u.x >= CORD.x0 && u.x <= CORD.x1 && u.y >= CORD.y0 && u.y <= CORD.y1;
  const clampX = x => Math.max(HOLE_R + 14, Math.min(W - HOLE_R - 14, x)), clampY = y => Math.max(PAPER_Y0 + HOLE_R + 2, Math.min(PAPER_Y1 - HOLE_R - 2, y));
  const endDrag = () => { if (!dragging) return; clearDwell(); dragging = false; svg.removeAttribute("data-dragging"); const g = ctx.getState().game, t = g.at && partById(g.at); posKey = ""; setWindow(t ? t.cx : REST.cx, t ? t.cy : REST.cy); showPart(g.at); root.removeAttribute("data-flying"); };
  on(stage, "pointerdown", e => {
    if (e.button > 0) return;
    clearDwell();
    const u = toUnits(e);
    if (u.y < PAPER_Y0 - 14 || u.y > PAPER_Y1 + 6) return;
    const distWin = Math.hypot(u.x - cur.x, u.y - cur.y);
    const cordHit = inCord(u) && distWin > HOLE_R + 8;
    const grab = distWin <= HOLE_R + 8 && !cordHit;
    press = { id: e.pointerId, sx: e.clientX, sy: e.clientY, drag: false, cord: cordHit, grab };
  });
  on(stage, "pointermove", e => {
    if (!press || press.id !== e.pointerId || press.cord) return;
    const moved = Math.hypot(e.clientX - press.sx, e.clientY - press.sy);
    if (!press.drag && (press.grab ? moved > 3 : Math.abs(e.clientX - press.sx) > 8 && Math.abs(e.clientX - press.sx) > Math.abs(e.clientY - press.sy))) {
      press.drag = true; dragging = true; svg.setAttribute("data-dragging", "");
      try { stage.setPointerCapture(e.pointerId); } catch {}
    }
    if (press.drag) {
      const u = toUnits(e), p = nearest(u.x, u.y);
      // the lit opening follows the finger; the part under it is the nearest one
      // whole viewBox units: engines differ in sub-pixel client-to-SVG mapping, the opening need not
      const x = Math.round(clampX(u.x)), y = Math.round(clampY(u.y));
      cur = { x, y }; posKey = x + "," + y;
      for (const n of moveEls) n.style.transform = `translate(${x}px,${y}px)`;
      ctx.dispatch({ type: "LOOK", part: p.id, preview: true });
      showPart(ctx.getState().game.at);
      scheduleDwell(p.id);
    }
  });
  on(stage, "pointerup", e => {
    if (!press || press.id !== e.pointerId) return;
    const was = press; press = null;
    try { stage.releasePointerCapture(e.pointerId); } catch {}
    if (was.drag) { const u2 = toUnits(e); ctx.dispatch({ type: "LOOK", part: nearest(u2.x, u2.y).id }); endDrag(); return; }
    const u = toUnits(e);
    if (was.cord) { ctx.dispatch({ type: ctx.getState().game.screen === "up" ? "LOWER" : "LIFT" }); return; }
    ctx.dispatch({ type: "LOOK", part: nearest(u.x, u.y).id });
  });
  on(stage, "pointercancel", () => { press = null; endDrag(); });

  update(ctx.getState(), null);

  return {
    update,
    dispose() {
      if (disposed) return;
      disposed = true;
      clearDwell();
      for (const t of timers) clearTimeout(t);
      timers.clear();
      while (offs.length) offs.pop()();
      root.remove();
      style.remove();
    }
  };
}
