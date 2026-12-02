(() => {
  "use strict";
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const get = k => { try { return localStorage.getItem("dhamma-history-" + k); } catch { return null; } };
  const put = (k, v) => { try { if (v === null) localStorage.removeItem("dhamma-history-" + k); else localStorage.setItem("dhamma-history-" + k, v); } catch {} };

  root.classList.add("enhanced");

  let size = Number(get("size")) || 20;
  size = Math.min(28, Math.max(16, size));
  function applyFont() {
    root.style.setProperty("--base", size + "px");
    root.dataset.fontScale = size >= 22 ? "large" : "normal";
    const fs = $("#font-status");
    if (fs) fs.textContent = "現在字級 " + size + "px";
    put("size", size);
    all("[data-fpreset]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.fpreset) === size)));
  }
  $("#fontDown")?.addEventListener("click", () => { size = Math.max(16, size - 2); applyFont(); });
  $("#fontUp")?.addEventListener("click", () => { size = Math.min(28, size + 2); applyFont(); });
  all("[data-fpreset]").forEach(b => b.addEventListener("click", () => { size = Number(b.dataset.fpreset) || 20; applyFont(); }));

  function applyTheme(dark) {
    root.dataset.theme = dark ? "dark" : "light";
    const mc = document.querySelector("meta[name=theme-color]");
    if (mc) mc.content = dark ? "#101820" : "#F8F5EE";
    const tb = $("#theme");
    if (tb) {
      tb.setAttribute("aria-pressed", String(!dark));
      tb.textContent = dark ? "切換暖紙淺色" : "切回預設深色";
    }
    put("theme", dark ? "dark" : "light");
  }
  $("#theme")?.addEventListener("click", () => applyTheme(root.dataset.theme !== "dark"));
  $("#theme-reset")?.addEventListener("click", () => applyTheme(true));
  applyFont();
  const savedTheme = get("theme");
  applyTheme(savedTheme === "light" ? false : true);

  // S01 Multi-Witness Parallel Text Workbench (Toggle Witnesses + Term Highlighter + Copy Unit Link)
  const wBtns = all("[data-pw-witness]");
  wBtns.forEach(btn => btn.addEventListener("click", () => {
    const k = btn.dataset.pwWitness;
    const active = btn.getAttribute("aria-pressed") === "true";
    const activeCount = wBtns.filter(b => b.getAttribute("aria-pressed") === "true").length;
    if (active && activeCount <= 1) return; // Keep at least 1 witness visible
    const next = !active;
    btn.setAttribute("aria-pressed", String(next));
    all(`[data-pw-col="${k}"]`).forEach(el => { el.hidden = !next; });
  }));

  const originalsCache = new WeakMap();
  function applyTermHighlight(term) {
    all("[data-pw-highlightable]").forEach(el => {
      if (!originalsCache.has(el)) originalsCache.set(el, el.textContent);
      const raw = originalsCache.get(el) || "";
      el.textContent = "";
      if (!term) { el.textContent = raw; return; }
      const lowerRaw = raw.toLowerCase();
      const lowerTerm = term.toLowerCase();
      let idx = 0;
      let hit = lowerRaw.indexOf(lowerTerm, idx);
      if (hit === -1) { el.textContent = raw; return; }
      while (hit !== -1) {
        if (hit > idx) el.appendChild(document.createTextNode(raw.slice(idx, hit)));
        const mark = document.createElement("mark");
        mark.className = "pw-term-hit";
        mark.textContent = raw.slice(hit, hit + term.length);
        el.appendChild(mark);
        idx = hit + term.length;
        hit = lowerRaw.indexOf(lowerTerm, idx);
      }
      if (idx < raw.length) el.appendChild(document.createTextNode(raw.slice(idx)));
    });
  }

  let activeTerm = "";
  all("[data-pw-term]").forEach(btn => btn.addEventListener("click", () => {
    const t = btn.dataset.pwTerm;
    activeTerm = activeTerm === t ? "" : t;
    all("[data-pw-term]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pwTerm === activeTerm)));
    applyTermHighlight(activeTerm);
  }));

  all("[data-copy-unit]").forEach(btn => btn.addEventListener("click", async () => {
    const hash = btn.getAttribute("data-copy-unit") || "";
    const url = location.href.split("#")[0] + hash;
    const st = $("#pw-copy-status");
    try {
      await navigator.clipboard.writeText(url);
      if (st) st.textContent = "已複製穩定定位網址：" + url;
    } catch {
      if (st) st.textContent = "目前定位網址：" + url;
    }
  }));

  // Bibliography & Evidence filter
  const qInput = $("#res-search");
  const typeSel = $("#res-type");
  const accSel = $("#res-access");
  const evCards = all("[data-evidence-card]");
  const norm = s => s.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, "");

  function filterRes() {
    const q = norm(qInput?.value.trim() || "");
    const tp = typeSel?.value || "";
    const ac = accSel?.value || "";
    let shown = 0;
    evCards.forEach(c => {
      const okQ = !q || norm(c.textContent).includes(q);
      const okT = !tp || (c.dataset.type || "").split("/").includes(tp);
      const okA = !ac || (c.dataset.access || "") === ac;
      c.hidden = !(okQ && okT && okA);
      if (!c.hidden) shown++;
    });
    const stat = $("#res-filter-status");
    if (stat) stat.textContent = "顯示 " + shown + "／" + evCards.length + " 筆證據與書目。";
  }
  qInput?.addEventListener("input", filterRes);
  typeSel?.addEventListener("change", filterRes);
  accSel?.addEventListener("change", filterRes);
  function clearResFilters() {
    if (qInput) qInput.value = "";
    if (typeSel) typeSel.value = "";
    if (accSel) accSel.value = "";
    filterRes();
  }
  $("#res-clear")?.addEventListener("click", clearResFilters);

  // A direct citation is an explicit navigation request, not a search result.
  // Keep filters when the requested card already matches; otherwise reveal the
  // real card, announce the reset and move focus to the requested evidence.
  function revealEvidenceHash(hash = location.hash) {
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target?.matches("[data-evidence-card]")) return;
    if (target.hidden) {
      clearResFilters();
      const stat = $("#res-filter-status");
      if (stat) stat.textContent += " 已清除篩選以顯示指定證據 " + id.toUpperCase() + "。";
    }
    requestAnimationFrame(() => {
      if (location.hash !== hash || target.hidden) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    });
  }
  window.addEventListener("hashchange", () => revealEvidenceHash());
  window.addEventListener("pageshow", () => revealEvidenceHash());
  // Repeated activation of the current fragment may not fire hashchange.
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target?.closest?.("a[href^='#']");
    if (link && link.hash === location.hash && (!link.target || link.target === "_self")) {
      revealEvidenceHash(link.hash);
      revealSourceHash(link.hash);
    }
  });

  $("#copy-bib")?.addEventListener("click", async () => {
    const text = all("[data-bib-line]").map(el => {
      const card = el.closest("[data-evidence-card]");
      const related = [...new Set([...card.querySelectorAll("a[data-alt-source], a[data-extra-source]")].map(a => a.getAttribute("href")))];
      return [el.textContent.trim(), ...related.map(url => "另見：" + url)].join("\n");
    }).join("\n");
    const box = $("#bib-output");
    const st = $("#bib-copy-status");
    if (box) box.value = text;
    try {
      await navigator.clipboard.writeText(text);
      if (st) st.textContent = "已複製完整書目（" + all("[data-bib-line]").length + " 筆）。";
      if (box) box.hidden = true;
    } catch {
      if (box) { box.hidden = false; box.focus(); box.select(); }
      if (st) st.textContent = "無法自動複製；請手動選取下方書目文字。";
    }
  });

  all("img[data-fallback]").forEach(img => {
    img.addEventListener("error", () => {
      img.hidden = true;
      const fb = img.closest(".artifact-stage")?.querySelector(".img-fallback");
      if (fb) fb.hidden = false;
    });
  });

  filterRes();
  revealEvidenceHash();
  function revealSourceHash(hash = location.hash){
    let id;try{id=decodeURIComponent(hash.slice(1));}catch{return;}
    if(!id.startsWith("src-"))return;
    const target=document.getElementById(id);if(!target)return;
    const parent=target.closest("details.source-chapter");if(parent)parent.open=true;
    if(target.matches("details.source-chapter"))target.open=true;
    // Keep the canonical chapter return link and offer the actual incoming station separately.
    all("[data-source-origin-return]").forEach(a=>a.remove());
    const origin=new URLSearchParams(location.search).get("from");
    const stationIds=["four","drum","teacher","kalama","rahula","direction","truth","evidence","transmission","history","branches","south","mahayana","texts","china","chan","tibet","politics","japan","women","modern","lab"];
    const stationIndex=stationIds.indexOf(origin);
    if(parent&&stationIndex>=0){
      const back=document.createElement("a");back.dataset.sourceOriginReturn="true";
      back.className="button secondary";back.href="./history.html#"+origin;
      back.textContent="← 返回剛才的第 "+String(stationIndex+1).padStart(2,"0")+" 站";
      parent.querySelector(".source-chapter-body")?.prepend(back);
    }
    requestAnimationFrame(()=>{
      if(location.hash!==hash)return;
      if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"start"});
    });
  }
  window.addEventListener("hashchange",()=>revealSourceHash());
  window.addEventListener("pageshow",()=>revealSourceHash());
  revealSourceHash();
})();
