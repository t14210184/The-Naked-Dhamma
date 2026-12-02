(() => {
  "use strict";
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const allNodes = s => [...document.querySelectorAll(s)];
  const get = k => { try { return localStorage.getItem("dhamma-history-" + k); } catch { return null; } };
  const put = (k, v) => { try { if (v === null) localStorage.removeItem("dhamma-history-" + k); else localStorage.setItem("dhamma-history-" + k, v); } catch {} };
  const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.add("enhanced");

  // Font & Theme
  const stations = allNodes("[data-station]");
  // Preserve the actual originating station, even when multiple stations share a source chapter.
  // The static href remains a normal readable anchor with JS disabled.
  for(const station of stations)for(const a of station.querySelectorAll('a[href^="./history-research.html#src-"]')){
    const href=a.getAttribute("href"),hash=href.slice(href.indexOf("#"));
    a.setAttribute("href","./history-research.html?from="+encodeURIComponent(station.id)+hash);
  }
  const views = [$("#top"), $("#quick"), ...stations, $("#library")].filter(Boolean);
  let size = Number(get("size")) || 20;
  size = Math.min(28, Math.max(16, size));

  function applyFont() {
    root.style.setProperty("--base", size + "px");
    root.dataset.fontScale = size >= 22 ? "large" : "normal";
    const fs = $("#font-status");
    if (fs) fs.textContent = "現在字級 " + size + "px";
    allNodes("[data-fpreset]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.fpreset) === size)));
    put("size", size);
  }
  $("#fontDown")?.addEventListener("click", () => { size = Math.max(16, size - 2); applyFont(); });
  $("#fontUp")?.addEventListener("click", () => { size = Math.min(28, size + 2); applyFont(); });
  allNodes("[data-fpreset]").forEach(b => b.addEventListener("click", () => {
    const val = Number(b.dataset.fpreset);
    if (val >= 16 && val <= 28) { size = val; applyFont(); }
  }));

  function applyTheme(dark, persist = true) {
    root.dataset.theme = dark ? "dark" : "light";
    const mc = document.querySelector("meta[name=theme-color]");
    if (mc) mc.content = dark ? "#101820" : "#F8F5EE";
    const tb = $("#theme");
    if (tb) {
      tb.setAttribute("aria-pressed", String(dark));
      tb.textContent = dark ? "切換暖紙淺色" : "切回預設深色";
    }
    if (persist) put("theme", dark ? "dark" : "light");
  }
  $("#theme")?.addEventListener("click", () => applyTheme(root.dataset.theme !== "dark", true));
  $("#theme-reset")?.addEventListener("click", () => { put("theme", null); applyTheme(true, false); });
  applyFont();
  applyTheme(get("theme") === "light" ? false : true, false);

  // Optional speech reader (OFF by default)
  const ttsBtn = $("#tts-toggle"), ttsStatus = $("#tts-status");
  if (ttsBtn && "speechSynthesis" in window) {
    ttsBtn.hidden = false;
    const stopSpeech = () => {
      try { window.speechSynthesis.cancel(); } catch {}
      ttsBtn.setAttribute("aria-pressed", "false");
      ttsBtn.textContent = "唸這頁給我聽";
      if (ttsStatus) ttsStatus.textContent = "已停止唸讀。";
    };
    ttsBtn.addEventListener("click", () => {
      if (window.speechSynthesis.speaking) { stopSpeech(); return; }
      const activeView = views.find(v => !v.hidden) || $("#top");
      const text = (activeView?.innerText || "").replace(/\s+/g, " ").slice(0, 2400);
      if (!text) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-TW";
      u.rate = 0.92;
      u.onend = stopSpeech;
      u.onerror = stopSpeech;
      ttsBtn.setAttribute("aria-pressed", "true");
      ttsBtn.textContent = "停止唸讀";
      if (ttsStatus) ttsStatus.textContent = "正在幫您唸出目前畫面的故事。";
      window.speechSynthesis.speak(u);
    });
    window.addEventListener("hashchange", () => { if (window.speechSynthesis.speaking) stopSpeech(); });
  }

  // Resume bookmark
  const resume = $("#resume"), resumeLink = $("#resume-link");
  let backSource = null;
  function resumeUpdate() {
    if (!resume || !resumeLink) return;
    const saved = stations.find(s => s.id === get("last"));
    resume.hidden = !saved;
    if (saved) {
      resumeLink.href = "#" + saved.id;
      resumeLink.textContent = "繼續第 " + String(saved.dataset.station).padStart(2, "0") + " 關：" + saved.querySelector("h2").textContent;
    }
  }
  $("#resume-close")?.addEventListener("click", () => { put("last", null); resumeUpdate(); });

  // Library search & filter
  const search = $("#source-search"), cards = allNodes("[data-source]");
  const norm = s => s.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, "")
    .replace(/[蓝经释译传证觉伽罗门禅藏华严净]/g, x => ({
      "蓝": "藍", "经": "經", "释": "釋", "译": "譯", "传": "傳", "证": "證",
      "觉": "覺", "伽": "伽", "罗": "羅", "门": "門", "禅": "禪", "藏": "藏",
      "华": "華", "严": "嚴", "净": "淨"
    }[x] || x));
  function filterSources() {
    if (!search) return;
    const q = norm(search.value.trim());
    let n = 0;
    cards.forEach(c => {
      c.hidden = !!q && !norm(c.textContent).includes(q);
      if (!c.hidden) n++;
    });
    const sc = $("#source-count");
    if (sc) {
      sc.textContent = n === 0
        ? "找不到跟「" + search.value.trim() + "」有關的資料（代表這裡沒收進這幾個字，不是說歷史上不存在喔）。"
        : "目前顯示 " + n + "／" + cards.length + " 組資料。";
    }
  }
  search?.addEventListener("input", filterSources);
  allNodes("[data-filter]").forEach(b => b.addEventListener("click", () => {
    if (!search) return;
    search.value = b.dataset.filter;
    filterSources();
  }));
  $("#clear-search")?.addEventListener("click", () => {
    if (!search) return;
    search.value = "";
    filterSources();
  });

  // External hook for stopping S10 map autoplay when leaving #history
  let stopS10Auto = () => {};
  let renderLicense = () => {};

  // Each full practice has one exact completion event. Merely opening a source
  // or collecting a partial clue must never be counted as a completed practice.
  const PRACTICE_RULES = {
    "01":["s01-compare","選一位來客，打開兩份經律證據，再判斷他的說法。"],
    "02":["s02-drum","走完兩種古鼓修補方式，比較原典異文，再把三塊展牌修復到各自的證據範圍。"],
    "03":["s03-observe","把三期可見言行、傳聞與內心推測分開，對照名利前後，再修正你的後續決策。"],
    "04":["s04-pin","找兩位居民，各試走先信與先查兩條路，檢視後果並留存比較。"],
    "05":["s05-mirror","走完事前預防與事後補救兩條路，再依巴利原典修復四張身口意省察展牌。"],
    "06":["s06-dir","試走八組方向中的一例與七項方向中的一例，各自體驗兩條路，並比較無法判定經書年代的反例。"],
    "07":["s07-sort","把四張卡分到合適的抽屜；收到新資料後親手調整分類。"],
    "08":["s08-compare","選兩件不同文物，修正兩則展牌，並正確判斷一項較強候選及一項爭議碑銘題名。"],
    "09":["s09-relay","走完耳語、合誦，比較終點，再修復殘句並分開保存異文。"],
    "10":["s10-compare","保存兩段不同年代，從律藏、石刻與編年傳統中挑出可用證據，修正結集展牌及地圖路線。"],
    "11":["s11-compare","拼入三組文獻，辨別共有、異文與取得缺口，再分類至少兩部不同律藏。"],
    "12":["s12-compare","比較兩份制度史料，再把三張檔案配對至可支持的歷史主張，修正過度推論。"],
    "13":["s13-pairs","收錄兩組思想，替早期材料與後世理論重新貼上正確展牌，辨別歷史與信仰問題。"],
    "14":["s14-dossier","選一部文獻，調閱四步資料，剪取切題證據並修正過度推論，留下有限結論。"],
    "15":["s15-adaptation","保存兩處生活場景，再分辨各自早期規範與在地改變，修復過度推論。"],
    "16":["s16-chan","翻開兩本不同的書，標記各見證本的相關原句或缺失，再判斷證據界線。"],
    "17":["s17-split","至少正確分開兩份案例的歷史檔案與信仰層。"],
    "18":["s18-archive","比較甲館失書的無複本、部分救援、三卷全存三種結果；最後修復歷史推論。"],
    "19":["s19-compare","保存兩個不同時代，核對法律、宗派與生活的證據界線，再修復三塊展牌。"],
    "20":["s20-chronology","排列四份受戒歷史檔案，再依四份材料分辨史料能證明什麼與不能證明什麼。"],
    "21":["s21-photo","檢視四張照片的拍攝資訊、分入兩個證據盤，再修復四張超出影像證據範圍的展牌。"],
    "22":["s22-dossier","先記下三種初判，再拆開、歸檔七份證據，最後為三個複判各配適切證據。"]
  };
  const COMPLETION_BY_CLUE = Object.fromEntries(Object.entries(PRACTICE_RULES).map(([n,v]) => [v[0],n]));
  // Source HTML uses data-station="1"–"22"; stored v3 practice IDs are padded.
  function practiceNumber(raw) { const n=Number(raw); return Number.isInteger(n)&&n>=1&&n<=22?String(n).padStart(2,"0"):null; }
  // Earlier unversioned completions no longer prove the current station requirements.
  // Global Guided Journey HUD & Detective License Telemetry
  const stats = (() => {
    try {
      const raw = JSON.parse(get("stats") || "{}");
      return {
        visited: new Set((Array.isArray(raw.visited) ? raw.visited : []).map(practiceNumber).filter(Boolean)),
        completed: new Set(Number(raw.ruleVersion) >= 3
          ? (Array.isArray(raw.completed) ? raw.completed : []).map(practiceNumber).filter(n=>n&&(n!=="22"||Number(raw.ruleVersion)>=5)&&(!["14","16"].includes(n)||Number(raw.ruleVersion)>=6)&&(!["03","04"].includes(n)||Number(raw.ruleVersion)>=7)&&(n!=="06"||Number(raw.ruleVersion)>=8)&&(!["08","11"].includes(n)||Number(raw.ruleVersion)>=9)&&(n!=="09"||Number(raw.ruleVersion)>=10)&&(n!=="10"||Number(raw.ruleVersion)>=11)&&(!["12","13","15"].includes(n)||Number(raw.ruleVersion)>=12)&&(n!=="19"||Number(raw.ruleVersion)>=13)&&(!["20","21"].includes(n)||Number(raw.ruleVersion)>=14)&&(n!=="18"||Number(raw.ruleVersion)>=15)&&(n!=="02"||Number(raw.ruleVersion)>=16)&&(n!=="05"||Number(raw.ruleVersion)>=17))
          : []),
        clues: new Set((Array.isArray(raw.clues) ? raw.clues : []).filter(k => k!=="s22-checks" && (k!=="s22-dossier"||Number(raw.ruleVersion)>=5) && (Number(raw.ruleVersion) >= 10 || k!=="s09-relay") && (Number(raw.ruleVersion)>=11 || k!=="s10-compare") && (Number(raw.ruleVersion)>=12 || !["s12-compare","s13-pairs","s15-adaptation"].includes(k)) && (Number(raw.ruleVersion)>=6 || !["s14-dossier","s16-chan"].includes(k)) && (Number(raw.ruleVersion)>=7 || !["s03-observe","s04-pin"].includes(k)) && (k!=="s06-dir"||Number(raw.ruleVersion)>=8) && (Number(raw.ruleVersion)>=9 || !["s08-compare","s11-compare"].includes(k)) && (k!=="s19-compare"||Number(raw.ruleVersion)>=13)&&(Number(raw.ruleVersion)>=14||!["s20-chronology","s21-photo"].includes(k))&&(k!=="s18-archive"||Number(raw.ruleVersion)>=15)&&(k!=="s02-drum"||Number(raw.ruleVersion)>=16)&&(k!=="s05-mirror"||Number(raw.ruleVersion)>=17))),
        check: new Set((Array.isArray(raw.check) ? raw.check : []).filter(k => k !== "s22-checks" && (k!=="s22-dossier"||Number(raw.ruleVersion)>=5) && (Number(raw.ruleVersion)>=7 || !["s03","s04"].includes(k)) && (k!=="s19"||Number(raw.ruleVersion)>=13)&&(k!=="s05"||Number(raw.ruleVersion)>=17))),
        arch: new Set((Array.isArray(raw.arch) ? raw.arch : []).filter(k=>(k!=="s10"||Number(raw.ruleVersion)>=11)&&(!["s12","s15"].includes(k)||Number(raw.ruleVersion)>=12)&&(!["s20","s21"].includes(k)||Number(raw.ruleVersion)>=14)&&(k!=="s18"||Number(raw.ruleVersion)>=15))),
        text: new Set((Array.isArray(raw.text) ? raw.text : []).filter(k => (Number(raw.ruleVersion)>=12 || k!=="s13") && (Number(raw.ruleVersion) >= 10 || k!=="s09") && (Number(raw.ruleVersion)>=6 || !["s14","s16"].includes(k)) && (k!=="s02"||Number(raw.ruleVersion)>=16))),
        faith: new Set((Array.isArray(raw.faith) ? raw.faith : []).filter(k=>k!=="s06"||Number(raw.ruleVersion)>=8)),
        tickets: raw.tickets && typeof raw.tickets === "object" ? raw.tickets : {}
      };
    } catch {
      return { visited: new Set(), completed: new Set(), clues: new Set(), check: new Set(), arch: new Set(), text: new Set(), faith: new Set(), tickets: {} };
    }
  })();

  let currentView = $("#top");
  let currentAll = false;
  const CURATED_ROUTE = ["four", "kalama", "evidence", "transmission", "history", "texts", "chan"];
  // Resolve route station numbers from the actual sections, not a hand-maintained
  // second list (the old list accidentally counted 07 instead of 08).
  const CURATED_NUMBERS = CURATED_ROUTE.map(id => practiceNumber(stations.find(s => s.id === id)?.dataset.station)).filter(Boolean);
  let journeyMode = get("mode") === "curated" ? "curated" : "free";
  function setJourneyMode(mode) { journeyMode = mode === "curated" ? "curated" : "free"; put("mode",journeyMode); }
  const practiceBriefs = [];
  for (const station of stations) {
    const n=practiceNumber(station.dataset.station), rule=PRACTICE_RULES[n], play=station.querySelector(".play");
    if (!rule || !play) continue;
    const panel=document.createElement("div");
    panel.className="practice-brief js-only"; panel.dataset.practice=n;
    const top=document.createElement("div"); top.className="practice-brief-top";
    const label=document.createElement("strong"); label.textContent="本關探索任務（可跳過）";
    const state=document.createElement("span"); state.className="practice-brief-state"; state.setAttribute("role","status");
    top.append(label,state);
    const hint=document.createElement("p"); hint.textContent=rule[1];
    panel.append(top,hint); play.before(panel); practiceBriefs.push({n,panel,state});
  }
  const progressLabel=document.createElement("span"); progressLabel.id="hud-completion"; progressLabel.className="journey-completion";
  $("#hud-track-fill")?.parentElement?.after(progressLabel);
  function refreshPracticeBriefs(all) {
    for(const {n,panel,state} of practiceBriefs) {
      const done=stats.completed.has(n);
      panel.dataset.completed=String(done); panel.hidden=!!all;
      const msg=done?"已完成練習":"尚未完成";
      if(state.textContent!==msg)state.textContent=msg;
    }
  }
  const CLUE_LABELS = {
    "s01-compare": "門口查證原則：不看身分先比對經律",
    "s02-drum": "兩種古鼓譬喻：修補方式不同，提醒傳承改變",
    "s05-mirror": "行為反省：預防傷害與事後修正不可混為一談",
    "s08-compare": "考古資料比較：文物年代、照片年代與可證範圍",
    "s13-pairs": "早期思想與後來哲學系統的雙層對照",
    "s15-adaptation": "文化適應：分辨早期已有的做法與後來制度改變",
    "s18-archive": "異地抄本保存實驗：現存文獻不等於曾經全部文獻",
    "s10-compare": "歷史地圖：並行發展不等於一條師承線",
    "s12-compare": "南傳制度的三寺並立與跨國受戒史料比較",
    "s19-compare": "日本寺院：國家法令與宗派戒律分層比較",
    "s20-chronology": "女眾受戒：分清四個歷史階段及傳承限制",
    "s21-photo": "臺灣照片：拍攝年代不等於組織創立年代",
    "s03-observe": "長時間言行觀察（不靠臆測內心）",
    "s04-pin": "伽藍經天平：先擱置單一傳聞再檢驗結果",
    "s06-dir": "生活檢驗尺與歷史測年分開看",
    "s07-sort": "四張證據卡分類與取得新資料後的修正",
    "s11-compare": "三組早期文獻的共同核心、異文與證據缺口",
    "s07-t1": "三個誠實抽屜：未驗證的說法歸信仰",
    "s07-t2": "藍毘尼石柱屬於找得到實物的證據",
    "s07-t3": "沒有誕生年份紀錄就老實放「還不知道」",
    "s07-t4": "證據出現後誠實更新抽屜位置",
    "s09-relay": "口傳殘句修復與異文保存",
    "s11-pali": "《無我相經》巴利文早期傳本",
    "s11-han": "《無我相經》巴利本與漢譯《雜阿含》互拼",
    "s11-other": "犍陀羅與梵藏各古本平行與異文保留",
    "s13-sunyata": "區分無常、無我與中觀空性哲學",
    "s14-dossier": "古經身分四步驟檔案查證",
    "s16-chan": "雙文獻比對：《寶林傳》《景德傳燈錄》《天聖廣燈錄》",
    "s17-split": "雪域歷史檔案與宗教信仰雙層分離",
    "s22-dossier": "七份證據歸檔與三軸複判"
  };

  function formatClueLabel(cid) {
    if (CLUE_LABELS[cid]) return CLUE_LABELS[cid];
    if (cid.startsWith("s08-lumbini")) return "藍毘尼阿育王石柱銘文（前3世紀實物）";
    if (cid.startsWith("s08-bhabra")) return "拜拉特石刻推薦七法門（含羅睺羅教誡）";
    if (cid.startsWith("s08-nigali")) return "尼迦利石柱擴建過去佛塔史料";
    if (cid.startsWith("s08-sarnath")) return "鹿野苑防僧團分裂王權詔令拓片";
    if (cid.startsWith("s08-gandhara")) return "大犍陀羅樺樹皮兩千歲寫本真跡";
    if (cid.startsWith("s13-")) return "大乘思想多重交織樹狀線索";
    return "歷史探索實證線索";
  }

  function pulseClueHud() {
    const cp = $("#hud-clue-pill");
    if (!cp || reducedMotion()) return;
    cp.classList.remove("clue-pop");
    void cp.offsetWidth;
    cp.classList.add("clue-pop");
  }

  let stickyPrevTarget = "";
  let stickyNextTarget = "kalama";

  function updateHud(view = currentView, all = currentAll) {
    const hud = $("#journey-hud");
    const stickyBar = $("#station-sticky-bar");
    const stickyPrev = $("#sticky-prev-btn");
    const stickyBtn = $("#sticky-next-btn");
    const stNum = Number(view?.dataset?.station || 0);
    const showHud = !!stNum && !all;
    refreshPracticeBriefs(all);
    if (hud) hud.hidden = !showHud;
    if (stickyBar) stickyBar.hidden = !showHud || view?.id === "lab";
    if (!showHud) return;

    const cIdx = CURATED_ROUTE.indexOf(view.id);
    const inCurated = journeyMode === "curated" && cIdx >= 0;
    const curatedSummary = journeyMode === "curated" && view.id === "lab";
    const stepVal = inCurated ? (cIdx + 1) : stNum;
    const interactedCount = stats.check.size + stats.arch.size + stats.text.size + stats.faith.size;
    const eligible = inCurated || curatedSummary ? CURATED_NUMBERS : Object.keys(PRACTICE_RULES);
    const reached = eligible.filter(n => stats.completed.has(n));
    const pct = Math.round(reached.length / eligible.length * 100);
    progressLabel.textContent = "練習 " + reached.length + "／" + eligible.length;
    progressLabel.title = "僅計完成的互動練習，不代表閱讀或學術驗收";

    const sp = $("#hud-step-pill"), tf = $("#hud-track-fill"), wk = $("#hud-walker"), cp = $("#hud-clue-pill");
    if (sp) sp.textContent = curatedSummary ? "精選路線結算" : inCurated ? ("位置｜精選 " + stepVal + "／7 站") : ("位置｜第 " + String(stNum).padStart(2, "0") + "／22 站");
    if (tf) {
      tf.style.width = pct + "%";
      if (tf.parentElement) tf.parentElement.title = "目前路線中已完成的練習：" + reached.length + "／" + eligible.length + "（不等於全部閱讀或學術驗收）";
    }
    if (wk) wk.style.left = Math.max(4, Math.min(94, pct)) + "%";
    if (cp) cp.textContent = "實作 " + interactedCount + " · 線索 " + stats.clues.size;

    if (stickyPrev) {
      let prevId = "";
      if (inCurated && cIdx > 0) prevId = CURATED_ROUTE[cIdx - 1];
      else if (!inCurated) {
        const navLinks = [...view.querySelectorAll(".station-nav a.button")];
        const prevA = navLinks.find(a => a.textContent.includes("上一站") || a.textContent.includes("上一關") || a.textContent.includes("←"));
        if (prevA) prevId = (prevA.getAttribute("href") || "").replace(/^#/, "");
      }
      stickyPrevTarget = prevId;
      stickyPrev.hidden = !prevId || prevId === "top";
      if (prevId) stickyPrev.setAttribute("href", "#" + prevId);
    }

    if (stickyBtn) {
      if (inCurated) {
        const nextId = cIdx < CURATED_ROUTE.length - 1 ? CURATED_ROUTE[cIdx + 1] : "lab";
        stickyNextTarget = nextId;
        stickyBtn.textContent = nextId === "lab" ? "領取探索紀念卡 ▶" : "繼續下一站 ▶";
      } else {
        const nextHref = view.querySelector(".station-nav a.button:last-child")?.getAttribute("href") || "#lab";
        stickyNextTarget = nextHref.replace(/^#/, "");
        stickyBtn.textContent = stickyNextTarget === "lab" ? "前往結算工作台 ▶" : "繼續下一站 ▶";
      }
    }
  }

  function saveStats() {
    put("stats", JSON.stringify({
      ruleVersion: 17,
      visited: [...stats.visited],
      completed: [...stats.completed],
      clues: [...stats.clues],
      check: [...stats.check],
      arch: [...stats.arch],
      text: [...stats.text],
      faith: [...stats.faith],
      tickets: stats.tickets
    }));
    updateHud();
    renderLicense();
  }

  function recordSkill(dim, key, clueId) {
    if (!stats[dim]) return;
    const cid = clueId || (dim + ":" + key);
    const isNew = !stats.clues.has(cid);
    stats[dim].add(key);
    stats.clues.add(cid);
    const practice = COMPLETION_BY_CLUE[cid];
    if (practice) stats.completed.add(practice);
    saveStats();
    if (isNew) pulseClueHud();
  }

  function recordTicket(id, stationLabel, questionTitle, pickedText, truthText, detailText) {
    stats.tickets[id] = { id, stationLabel, questionTitle, pickedText, truthText, detailText };
    saveStats();
  }

  function resetStationTransientUi(view) {
    if (!view) return;
    view.querySelectorAll(".result[data-tone]").forEach(r => r.removeAttribute("data-tone"));
  }

  $("#sticky-prev-btn")?.addEventListener("click", ev => {
    if (stickyPrevTarget) {
      ev.preventDefault();
      location.hash = "#" + stickyPrevTarget;
    }
  });
  $("#sticky-next-btn")?.addEventListener("click", () => {
    if (stickyNextTarget) location.hash = "#" + stickyNextTarget;
  });

  $("#start-curated")?.addEventListener("click", ev => {
    ev.preventDefault();
    setJourneyMode("curated");
    location.hash = "#" + CURATED_ROUTE[0];
  });

  allNodes(".station-list a, #menu a[href^='#'], #quick a[href^='#']").forEach(a => {
    a.addEventListener("click", () => { setJourneyMode("free"); });
  });

  // Routing
  const routeNotice = $("#route-notice");
  function route(scroll = true) {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ""; }
    const all = id === "all";
    let target = id ? document.getElementById(id) : null;
    if (routeNotice) {
      if (id && !all && !target && id !== "main") {
        routeNotice.hidden = false;
        routeNotice.textContent = "找不到這個位置的標籤，先帶您回到故事館首頁地圖。";
      } else {
        routeNotice.hidden = true;
      }
    }
    if (!target && !all) target = $("#top");
    let view = views.find(v => v === target || v.contains(target)) || $("#top");
    if (id === "main") view = $("#top");
    if (view.dataset.station && journeyMode === "curated" && !CURATED_ROUTE.includes(view.id) && view.id !== "lab") {
      setJourneyMode("free");
    }
    currentView = view;
    currentAll = all;
    if (view.id !== "history" && !all) stopS10Auto();
    if (target?.matches("[data-source]") && search) { search.value = ""; filterSources(); }
    views.forEach(v => { v.hidden = !all && v !== view; });
    resetStationTransientUi(view);
    const settings = $("#settings");
    if (settings) settings.open = false;
    if (view.dataset.station) {
      put("last", view.id);
      const bar = $("#reading");
      if (bar) bar.style.width = (Number(view.dataset.station) / 22 * 100) + "%";
      backSource = view.id;
      stats.visited.add(practiceNumber(view.dataset.station));
      saveStats();
    } else {
      const bar = $("#reading");
      if (bar) bar.style.width = all ? "100%" : "0%";
      updateHud(view, all);
    }
    if (view.id === "lab" || all) renderLicense();
    if (view.id === "top") {
      resumeUpdate();
      if (backSource) {
        const details = $(".station-list a[href='#" + backSource + "']")?.closest("details");
        if (details) details.open = true;
      }
    }
    const sb = $("#source-back");
    if (sb) {
      const src = backSource && stations.find(s => s.id === backSource);
      sb.hidden = !src || view.id !== "library";
      if (src) {
        sb.href = "#" + src.id;
        sb.textContent = "← 回到第 " + String(src.dataset.station).padStart(2, "0") + " 關繼續玩";
      }
    }
    if (scroll) {
      const focusTarget = all ? ($("#all")?.nextElementSibling || view) : (target || view);
      if (target && !all && target !== view) target.scrollIntoView();
      else window.scrollTo(0, 0);
      focusTarget?.focus?.({ preventScroll: true });
    }
  }
  window.addEventListener("hashchange", () => route(true));
  route(false);
  resumeUpdate();

  // Image failure graceful message
  allNodes("img[data-fallback]").forEach(img => {
    img.addEventListener("error", () => {
      img.hidden = true;
      const box = img.parentElement?.querySelector(".img-fallback");
      if (box) box.hidden = false;
    });
  });

  // Generic multiple-choice helper (inside optional collapsible extras)
  allNodes("button[data-feedback]").forEach(b => {
    b.addEventListener("click", () => {
      const out = document.getElementById(b.getAttribute("aria-controls"));
      const box = b.closest("[role=group]");
      if (!out || !box) return;
      box.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      out.textContent = b.dataset.feedback;
    });
  });

  // S01: Four Visitors Interactive Gate + Multi-Stage State Machine + Evidence-First Workbench (R8.1)
  (() => {
    const contexts = {
      canon: {
        kind: "古代故事｜依早期經典改編",
        v1: { lbl: "1. 親自聽佛說的來客", sub: "「我當面從世尊聽受！」", tag: "1. 親自聽說的來客", quote: "第一位來客說：「這是我從佛陀親自聽來的教法，這是法、這是律、這是導師教誡！」", ok: "不能直接照收，也不必先起嗔否定；要記清楚詞句，放到經（Sutta）與律（Vinaya）面前核對。" },
        v2: { lbl: "2. 某處合住僧團所傳", sub: "「某處有長老的僧團這樣持誦！」", tag: "2. 來自某處合住僧團（saṅgha）的來客", quote: "第二位來客說：「這段教法是某處由長老與和合僧眾共同組成的僧團所公認傳誦的！」", ok: "合住僧團（saṅgha）的共識一樣不能跳過核對步驟，仍需放進經與律裡逐字查驗。" },
        v3: { lbl: "3. 多位通達經律長老", sub: "「多位通達經律者一致這樣教！」", tag: "3. 多位長老（sambahulā therā）共同傳承的來客", quote: "第三位來客說：「好幾位熟讀經典、熟悉出家規矩的長老都這樣教！」", ok: "多位長老一致傳誦，依然不是直接放行的免檢票；照樣要先翻閱經與律證據再判斷。" },
        v4: { lbl: "4. 一位通達經律長老", sub: "「一位多聞持法持律的長老這樣說！」", tag: "4. 推舉一位通達經律長老的來客", quote: "第四位來客說：「我親自跟一位熟讀經典、懂得戒律的長老學到這句話！」", ok: "單憑一位長老聲望同樣不能省略程序，必須比對經與律後再下判斷。" }
      },
      modern: {
        kind: "現代虛構｜群組裡流傳的名師語錄",
        v1: { lbl: "1. 群組「親耳轉述」", sub: "「我昨晚親自聽老師這樣講！」", tag: "現代模擬 1｜群組轉傳親耳聽見", quote: "群友在訊息寫道：「昨晚講座我就在現場親耳聽到老師這樣說！」（虛構教學案例）", ok: "就算轉述者人在現場，也可能記錯脈絡或斷章取義；還是要先打開原典與紀錄查對。" },
        v2: { lbl: "2. 整個讀書會背書", sub: "「我們整個共修團體都這樣流傳！」", tag: "現代模擬 2｜整個共修團體集體背書", quote: "朋友說：「我們整個讀書會與和合團體幾十個人都一致認定這張語錄！」（虛構教學案例）", ok: "很多人一起這樣念或共信，依然不代表它合乎古經記載，一樣要點開證據逐字比對。" },
        v3: { lbl: "3. 數位資深版主一致推薦", sub: "「幾位很資深的前輩合議認可！」", tag: "現代模擬 3｜多位資深前輩共同推薦", quote: "論壇貼文說：「多位讀過很多部大經、整理筆記的資深長輩都共同核准這段說法！」（虛構教學案例）", ok: "多位前輩共同推薦時，依然要親自打開原始經典證據核對，不拿頭銜取代證據。" },
        v4: { lbl: "4. 單一名家講者名義", sub: "「某位很通曉經律的大講者這樣解釋！」", tag: "現代模擬 4｜推舉一位著名講者權威", quote: "群組轉貼：「流量大師說過！有一百萬人追蹤呢，還需要查嗎？」（虛構教學案例）", ok: "再敬重講者，也應該親自核對原始出處與條文邊界再下判斷。" }
      }
    };
    const cases = {
      caseA: {
        title: "案卷甲",
        claim: "待查宣稱（案卷甲）：「身體、感受等身心經驗，不是能任意掌控的永恆自我。」",
        sutta: "巴利《相應部》SN 22.59 §2.1 原文：“Rūpaṁ, bhikkhave, anattā.（本館意譯：色身非我。）此經接著逐一討論身心五蘊。可從漢譯《雜阿含》SA 34 另作對讀。",
        vinaya: "本案是教義宣稱，不是特定違戒行為，不能假造戒條來證明無我。DN 16 §4.8.5 原文：Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte osāretabbāni, vinaye sandassetabbāni.（本館意譯：記清字句，對照經與律。）",
        linksS: [["SN 22.59 原典","https://suttacentral.net/sn22.59/pli/ms#2.1"],["SA 34 對讀入口","https://suttacentral.net/sa34"]], linksV: [["DN 16 查證規則","https://suttacentral.net/dn16/pli/ms#4.8.5"]],
        expected: "align",
        note: "SN 22.59 支持非我的方向；這是教義相容性練習，不表示每個字都是佛陀原話。"
      },
      caseB: {
        title: "案卷乙",
        claim: "待查宣稱（案卷乙）：「只要繳錢供養並宰殺牲畜獻祭，就算平時欺騙害人，也能靠儀式一次買斷惡業。」",
        sutta: "巴利《相應部》SN 42.6 §5.5 原文：api nu sā puthusilā mahato janakāyassa āyācanahetu vā thomanahetu vā pañjalikā anuparisakkanahetu vā ummujjeyya vā uplaveyya vā thalaṁ vā uplaveyyā”ti?（本館意譯：眾人祈求，能讓沉石浮出水面嗎？）經中以沉石譬喻行為及後果，不支持以祈禱取代自己的行為。",
        vinaya: "巴利比丘律波逸提第61條 §1.16.1 原文：“Yo pana bhikkhu sañcicca pāṇaṁ jīvitā voropeyya, pācittiyan”ti.（本館意譯：比丘故意殺害生命，犯波逸提。）此條是出家戒，不直接判處在家人；另須比較在家倫理及業報教導。",
        linksS: [["SN 42.6 原典","https://suttacentral.net/sn42.6/pli/ms#5.5"]], linksV: [["比丘波逸提61 原典","https://suttacentral.net/pli-tv-bu-vb-pc61/pli/ms#1.16.1"]],
        expected: "conflict",
        note: "核對 SN 42.6 與比丘律波逸提61後，應冷靜放下，不採信「花錢殺牲抵罪」的說法。"
      },
      caseC: {
        title: "案卷丙",
        claim: "待查宣稱（案卷丙）：「網路圖卡印著佛陀名號說：『每個月圓夜面朝東方喝溫水能延年二十歲』，但未附任何經名與卷頁。」",
        sutta: "虛構圖卡沒有經名、原語、譯者或段落。本遊戲未提供可核對原文；不能聲稱已搜尋完所有佛典，也不能證明這句話不存在。",
        vinaya: "本案沒有可辨識的戒律出處。喝溫水本身與證明延壽二十年是不同主張；沒有違戒證據並不表示此說是佛說。",
        linksS: [["查詢經典","https://suttacentral.net/"]], linksV: [["DN 16 查證方法","https://suttacentral.net/dn16"]],
        expected: "insufficient",
        note: "因為沒有可核對的早期經律出處，誠實標記「證據不足、暫不歸入佛說」是正確做法；你也可以隨時切回其他案卷修改判斷。"
      }
    };

    const STATE_LABEL = {
      UNTOUCHED: "尚未聽取",
      HEARD: "已站前陳述",
      PROPOSED: "暫時猜想，尚未核實",
      EVIDENCE_VIEWED: "正查經律原文",
      COMPLETED: "查證完成 ✓"
    };
    const newContextState = () => ({ vState: { v1: "HEARD", v2: "UNTOUCHED", v3: "UNTOUCHED", v4: "UNTOUCHED" }, vAction: { v1: null, v2: null, v3: null, v4: null }, completedVisitors: new Set() });
    let states = { canon: newContextState(), modern: newContextState() };
    let curCtx = "canon", curV = "v1", curCase = null;
    let { vState, vAction, completedVisitors } = states.canon;
    const selectContext = key => { curCtx = key; ({ vState, vAction, completedVisitors } = states[key]); };
    let suttaDrawerOpened = false, vinayaDrawerOpened = false, didCaseJudge = false;

    const kindEl = $("#s01-scene-kind"), vText = $("#s01-visitor-text"), vOut = $("#s01-result"), vCount = $("#s01-progress");
    const badge = $("#s01-stage-badge"), stamp = $("#s01-desk-stamp");
    const slipCard = $("#s01-slip-card"), tSut = $("#s01-tray-sutta"), tVin = $("#s01-tray-vinaya");
    const tSutTxt = $("#s01-tray-sutta-txt"), tVinTxt = $("#s01-tray-vinaya-txt");
    const evSutta = $("#s01-ev-sutta"), evVinaya = $("#s01-ev-vinaya"), judgeOut = $("#s01-judge-out");

    const clearEvidence = () => {
      curCase = null; suttaDrawerOpened = false; vinayaDrawerOpened = false; didCaseJudge = false;
      if (evSutta) evSutta.open = false;
      if (evVinaya) evVinaya.open = false;
      allNodes("[data-s01case],[data-s01judge]").forEach(x => x.setAttribute("aria-pressed", "false"));
      for (const id of ["#s01-case-sutta","#s01-case-vinaya"]) { const el = $(id); if (el) el.textContent = "先選一張待查說法。"; }
      if ($("#s01-case-claim")) $("#s01-case-claim").textContent = "選一張說法紙條，翻開兩份證據，再決定你會怎麼處理。";
      if (judgeOut) judgeOut.textContent = "這次尚未查閱證據。";
    };
    const paintEvidence = (id, text, links) => {
      const el = $(id); if (!el) return;
      el.textContent = text;
      for (const [label,url] of links || []) {
        const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = label;
        el.append(document.createElement("br"), a);
      }
    };
    const bothDrawersRead = () => Boolean(curCase && suttaDrawerOpened && vinayaDrawerOpened);
    const maybeCompleteVisitor = () => {
      if (vAction[curV] === "check" && bothDrawersRead() && didCaseJudge) {
        vState[curV] = "COMPLETED";
        completedVisitors.add(curV);
        recordSkill("check", "s01", "s01-compare");
      }
    };

    const renderV = (actText) => {
      const ctx = contexts[curCtx] || contexts.canon;
      const v = ctx[curV] || ctx.v1;
      if (kindEl) kindEl.textContent = ctx.kind;
      $("#four .s01-visitor-stage")?.setAttribute("data-context", curCtx);
      $("#four .story-stage")?.setAttribute("data-active-visitor",curV);
      allNodes("[data-s01ctx]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.s01ctx === curCtx)));
      ["v1", "v2", "v3", "v4"].forEach(k => {
        if ($("#s01-lbl-" + k)) $("#s01-lbl-" + k).textContent = ctx[k].lbl;
        if ($("#s01-sub-" + k)) $("#s01-sub-" + k).textContent = ctx[k].sub;
        const st = vState[k];
        const chk = $("#s01-chk-" + k);
        if (chk) chk.textContent = st === "COMPLETED" ? "已查 ✓" : st === "PROPOSED" ? "未核實" : st === "EVIDENCE_VIEWED" ? "查閱中" : st === "HEARD" ? "待回應" : "未談";
        const fig = $("#s01-fig-" + k);
        if (fig) {
          fig.classList.toggle("is-active", k === curV);
          fig.dataset.state = st;
          fig.setAttribute("aria-pressed",String(k===curV));
          fig.setAttribute("aria-label","請"+ctx[k].lbl+"上前");
        }
        const figst = $("#s01-figst-" + k);
        if (figst) figst.textContent = STATE_LABEL[st] || st;
      });
      allNodes("[data-visitor]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.visitor === curV)));
      allNodes("[data-vaction]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.vaction === vAction[curV])));
      if (vText) vText.textContent = v.quote;
      if (badge) badge.textContent = "目前站在桌前：" + v.tag;
      if (stamp && actText) stamp.textContent = actText;

      const deskActive = vAction[curV] === "check" || vState[curV] === "EVIDENCE_VIEWED" || vState[curV] === "COMPLETED";
      tSut?.classList.toggle("is-active", deskActive || suttaDrawerOpened);
      tVin?.classList.toggle("is-active", deskActive || vinayaDrawerOpened);
      if (tSutTxt) tSutTxt.textContent = suttaDrawerOpened ? "✓ 已開啟「經」原文證據抽屜核對" : deskActive ? "紙條已送盤：請選案卷並展開下方 2a 公認經法抽屜" : "等待將來客字句放上經律查證台…";
      if (tVinTxt) tVinTxt.textContent = vinayaDrawerOpened ? "✓ 已開啟「律」與版本邊界抽屜核對" : deskActive ? "紙條已送盤：請同時展開下方 2b 戒律與範圍抽屜" : "等待核對戒行原則與證據範圍…";

      evSutta?.classList.toggle("is-viewed", suttaDrawerOpened);
      evVinaya?.classList.toggle("is-viewed", vinayaDrawerOpened);

      if (vCount) {
        const readStr = !curCase ? "尚未挑案卷" : bothDrawersRead() ? "經律雙抽屜均已核對 ✓" : "已讀：" + (suttaDrawerOpened ? "經✓ " : "經✕ ") + (vinayaDrawerOpened ? "律✓" : "律✕");
        vCount.textContent = "完成實文核對與下判斷來客：" + completedVisitors.size + "／4 位 · 雙抽屜進度：" + readStr;
      }
    };

    const promoteToEvidenceStage = () => {
      vAction[curV] = "check";
      if (vState[curV] !== "COMPLETED") vState[curV] = "EVIDENCE_VIEWED";
      const ctx = contexts[curCtx] || contexts.canon;
      if (vOut) {
        vOut.dataset.tone = "good";
        vOut.textContent = "步驟 2 已解鎖！" + ctx[curV].ok + " 請在下方挑一宗案卷（甲／乙／丙），親自打開「2a 公認經典」與「2b 戒律原則」雙抽屜後再做結論。";
      }
      if (slipCard && !reducedMotion() && slipCard.animate) slipCard.animate([{transform:"translateY(0)",opacity:1},{transform:"translateY(8px)",opacity:.65},{transform:"translateY(0)",opacity:1}],{duration:360,easing:"ease-out"});
      renderV(vState[curV] === "COMPLETED" ? "這位來客曾完成一宗查證" : "紙條已送到查證桌，打開兩份證據再決定");
    };

    allNodes("[data-s01ctx]").forEach(b => b.addEventListener("click", () => {
      const next = b.dataset.s01ctx === "modern" ? "modern" : "canon";
      if (next !== curCtx) { selectContext(next); clearEvidence(); }
      if(vState[curV]==="UNTOUCHED")vState[curV]="HEARD";
      renderV("已切換情境：" + (curCtx === "canon" ? "古代原典記載" : "現代教學模擬"));
    }));

    allNodes("[data-visitor]").forEach(b => b.addEventListener("click", () => {
      if (curV !== b.dataset.visitor) { curV = b.dataset.visitor; clearEvidence(); }
      if (vState[curV] === "UNTOUCHED") vState[curV] = "HEARD";
      if (vOut) {
        vOut.dataset.tone = "";
        vOut.textContent = "輪到這位客人站到桌前！可以先選擇回應，即使先直覺點頭或斥回，也能隨時改送下方經律查證台（只有親自核對雙抽屜才算查完）。";
      }
      renderV("階段：聽取來客陳述（" + STATE_LABEL[vState[curV]] + "）");
    }));

    allNodes("[data-vaction]").forEach(b => b.addEventListener("click", () => {
      const act = b.dataset.vaction;
      const ctx = contexts[curCtx] || contexts.canon;
      if (act === "believe") {
        clearEvidence();
        vAction[curV] = "believe";
        vState[curV] = "PROPOSED";
        completedVisitors.delete(curV);
        if (vOut) {
          vOut.dataset.tone = "rethink";
          vOut.textContent = "你先選擇「相信身分」——這只算暫時猜想（不會標記為已查 ✓）！四大教法提醒「勿即讚歎」，隨時可以改選「送經律查證台」重新核對。";
        }
        recordTicket("s01-believe", "第 01 關・四大教法", "聽到親見或長老僧團轉述，能直接省略比對嗎？", "直接相信來客並收下（尚未比對經律）", "四大教法規則是『勿即讚歎、勿即斥責』，必須先比對公認經（Sutta）與律（Vinaya）。", ctx[curV].ok);
        renderV("進度：暫憑身分相信（尚未查證，未過關）");
      } else if (act === "reject") {
        clearEvidence();
        vAction[curV] = "reject";
        vState[curV] = "PROPOSED";
        completedVisitors.delete(curV);
        if (vOut) {
          vOut.dataset.tone = "rethink";
          vOut.textContent = "你先選擇「直接斥回」——同樣不會標記為已查 ✓！規則提醒「既不立刻讚歎，也不立刻斥責」，可以改把字句送經律工作台檢查。";
        }
        renderV("進度：暫憑直覺斥回（尚未查證，未過關）");
      } else {
        promoteToEvidenceStage();
      }
    }));

    slipCard?.addEventListener("dragstart", ev => {
      slipCard.classList.add("is-dragging");
      try { ev.dataTransfer.setData("text/plain", curV); } catch {}
    });
    slipCard?.addEventListener("dragend", () => slipCard.classList.remove("is-dragging"));
    slipCard?.addEventListener("click", () => promoteToEvidenceStage());
    slipCard?.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); promoteToEvidenceStage(); } });
    for (const key of ["v1","v2","v3","v4"]) {
      const actor = $("#s01-fig-"+key);
      if (!actor) continue;
      actor.setAttribute("role","button"); actor.tabIndex = 0;
      const choose = () => document.querySelector('[data-visitor="'+key+'"]')?.click();
      actor.addEventListener("click",choose);
      actor.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();choose();}});
    }
    [tSut, tVin].forEach(tray => {
      tray?.addEventListener("dragover", ev => { ev.preventDefault(); tray.classList.add("is-active"); });
      tray?.addEventListener("drop", ev => { ev.preventDefault(); promoteToEvidenceStage(); });
      tray?.addEventListener("click", () => promoteToEvidenceStage());
      tray?.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); promoteToEvidenceStage(); } });
    });

    allNodes("[data-s01case]").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.s01case, c = cases[k];
      if (!c) return;
      curCase = k;
      suttaDrawerOpened = false;
      vinayaDrawerOpened = false;
      didCaseJudge = false;
      if (evSutta) evSutta.open = false;
      if (evVinaya) evVinaya.open = false;
      allNodes("[data-s01case]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      allNodes("[data-s01judge]").forEach(x => x.setAttribute("aria-pressed", "false"));
      if ($("#s01-case-claim")) $("#s01-case-claim").textContent = c.claim;
      paintEvidence("#s01-case-sutta", c.sutta, c.linksS);
      paintEvidence("#s01-case-vinaya", c.vinaya, c.linksV);
      if (judgeOut) judgeOut.textContent = "已載入" + c.title + "！請先親自點開上方 2a（公認經典）與 2b（戒律原則）兩個抽屜閱讀，再於下方選擇你的結論。";
      renderV("進度：已載入" + c.title + "（待開啟經律雙抽屜）");
    }));

    const onDrawerToggle = () => {
      if (!curCase) return;
      if (evSutta?.open) suttaDrawerOpened = true;
      if (evVinaya?.open) vinayaDrawerOpened = true;
      if (vAction[curV] === "check" && vState[curV] !== "COMPLETED") vState[curV] = "EVIDENCE_VIEWED";
      if (judgeOut) {
        judgeOut.textContent = bothDrawersRead()
          ? "✓ 你已親手閱讀完「經」與「律」兩個證據抽屜，現在可以選擇下方結論（也可隨時修改答案）！"
          : "已查看部分證據；請確認 2a 經典與 2b 戒律兩個抽屜都已點開閱讀。";
      }
      renderV(bothDrawersRead() ? "進度：雙證據抽屜已閱，可下判斷" : "進度：尚缺另一項證據抽屜");
    };
    evSutta?.addEventListener("toggle", onDrawerToggle);
    evVinaya?.addEventListener("toggle", onDrawerToggle);

    allNodes("[data-s01judge]").forEach(b => b.addEventListener("click", () => {
      const pick = b.dataset.s01judge;
      if (!curCase || !cases[curCase]) {
        if (judgeOut) judgeOut.textContent = "請先挑一宗案卷（甲／乙／丙），再翻閱經律抽屜！";
        return;
      }
      if (!bothDrawersRead()) {
        if (judgeOut) judgeOut.textContent = "尚未閱讀完畢：請先親自點開上面 2a（公認經典）與 2b（戒律原則）兩個抽屜，不要略過原文就直接作答！";
        return;
      }
      if (vAction[curV] !== "check") {
        // User inspected case drawers directly, record visitor action cleanly as checking on the desk
        vAction[curV] = "check";
      }
      allNodes("[data-s01judge]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const c = cases[curCase];
      const matched = pick === c.expected;
      didCaseJudge = matched;
      if (judgeOut) {
        judgeOut.textContent = (matched ? "✓ 你做出了與證據一致的判斷：" : "你可以隨時修改這項判斷，對照看看原因：") + c.note;
      }
      if (matched) maybeCompleteVisitor();
      else { vState[curV] = "EVIDENCE_VIEWED"; completedVisitors.delete(curV); }
      renderV(matched ? "查證完成：已按這組證據做出判斷 ✓" : "已提出判斷，仍可返回證據重新比較");
    }));

    $("#s01-reset")?.addEventListener("click", () => {
      states = { canon: newContextState(), modern: newContextState() };
      selectContext("canon"); curV = "v1"; clearEvidence();
      if (evSutta) evSutta.open = false;
      if (evVinaya) evVinaya.open = false;
      allNodes("[data-vaction],[data-s01case],[data-s01judge]").forEach(x => x.setAttribute("aria-pressed", "false"));
      if ($("#s01-case-claim")) $("#s01-case-claim").textContent = "步驟 1：點上方「案卷甲／乙／丙」檢視具體待查宣稱（按鈕不預告答案，請自行比對下方的經典與戒律原文）。";
      if ($("#s01-case-sutta")) $("#s01-case-sutta").textContent = "尚未挑選待查案卷。";
      if ($("#s01-case-vinaya")) $("#s01-case-vinaya").textContent = "尚未挑選待查案卷。";
      if (vOut) { vOut.dataset.tone = ""; vOut.textContent = "先挑來客並選擇回應方式；即使先猜「相信」或「斥回」，也隨時可以改送經律工作台親自查對！"; }
      if (judgeOut) judgeOut.textContent = "未看過上面經（2a）與律（2b）兩個原文抽屜前，系統不會讓你直接過關，也不會扣分或羞辱，隨時能重新查改。";
      renderV("階段：已重設，從第一位來客重新檢查");
    });
    renderV("階段：等待選擇回應或放上查證台");
  })();

  // S02: Ancient Drum Workshop (+ Undo #unpatch)
  (() => {
    let mode = "pali", step = 0, soundOn = false;
    const completed = new Set();
    let compareButton = null, compareNote = null, repair = null;
    function compareDrums() {
      if (!compareButton || !compareNote) return;
      compareButton.disabled = completed.size !== 2;
      compareNote.textContent = "已操作至終點：" + completed.size + "／2 種修補方式。";
    }
    const patches = allNodes(".drum-patch"), status = $("#drum-status"), patch = $("#patch"), unpatch = $("#unpatch"), soundBtn = $("#drum-sound");
    function beep(pitch, damp) {
      if (!soundOn) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ctx = new AC(), osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(pitch, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(Math.max(45, pitch * 0.45), ctx.currentTime + (damp ? 0.14 : 0.34));
        g.gain.setValueAtTime(0.18, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (damp ? 0.15 : 0.35));
        osc.connect(g); g.connect(ctx.destination);
        osc.onended = () => { ctx.close().catch(() => {}); };
        ctx.resume().catch(() => {});
        osc.start(); osc.stop(ctx.currentTime + 0.36);
      } catch {}
    }
    function drum() {
      if (!patch || !status) return;
      const pali = mode === "pali", max = pali ? patches.length : 2;
      patches.forEach((p, i) => p.classList.toggle("visible", pali && i < step));
      const body = $("#drum-body"), leather = $("#leather"), peel = $("#leather-peel");
      if (body) body.setAttribute("fill-opacity", pali ? String(Math.max(0.15, 1 - step * 0.17)) : (step >= 2 ? "0.2" : "1"));
      if (leather) leather.setAttribute("opacity", String(!pali && step >= 1 ? 1 : 0));
      if (peel) peel.setAttribute("opacity", String(!pali && step >= 2 ? 1 : 0));
      patch.disabled = step >= max;
      if (unpatch) unpatch.disabled = step <= 0;
      $("#mode-pali")?.setAttribute("aria-pressed", String(pali));
      $("#mode-han")?.setAttribute("aria-pressed", String(!pali));
      const dm = $("#drum-mode");
      if (dm) dm.textContent = pali
        ? "故事 A（補新木片）：每裂開一次就塞進一塊新木頭，原木越來越少。"
        : "故事 B（改繃牛皮）：裂開後改用牛皮繃緊纏補，聲音卻再也不像從前響亮。";
      if (pali) {
        status.textContent = step ? ("已經塞入第 " + step + "／5 塊新木片。" + (step === 5 ? "整面鼓幾乎找不回原本那塊木頭，只剩一排木片補丁了！" : "看得出原鼓木色正一塊塊消失。")) : "還沒有動手修補，原木鼓身看得到一條裂痕。";
      } else {
        status.textContent = step === 0 ? "剛拿到鼓（這版說本來敲一聲可以傳幾十里遠！）。"
          : (step === 1 ? "步驟 1／2：用牛皮把鼓面緊緊纏補一圈，雖然補起來了，美妙響聲卻再也回不來。" : "步驟 2／2：日子一久牛皮整片脫落爛掉，地上只剩下碎掉的木堆！");
      }
    }
    function resetComparison() { repair?.reset(); compareDrums(); }
    $("#mode-pali")?.addEventListener("click", () => { mode = "pali"; step = 0; drum(); resetComparison(); });
    $("#mode-han")?.addEventListener("click", () => { mode = "han"; step = 0; drum(); resetComparison(); });
    patch?.addEventListener("click", () => {
      step = Math.min(mode === "pali" ? 5 : 2, step + 1);
      drum();
      beep(mode === "pali" ? 160 - step * 12 : 95, step > 0);
      if (step === (mode === "pali" ? 5 : 2)) completed.add(mode);
      resetComparison();
    });
    unpatch?.addEventListener("click", () => {
      if (step > 0) { step--; drum(); resetComparison(); }
    });
    $("#reset-drum")?.addEventListener("click", () => { step = 0; completed.clear(); drum(); resetComparison(); });
    if (status) {
      const panel = document.createElement("div");
      panel.className = "r83-workbench js-only";
      panel.innerHTML = '<strong>兩面鼓的修補紀錄</strong><p id="s02-compare-note" role="status"></p><button type="button" id="s02-compare" disabled>把兩面鼓並排比較</button><p class="small"><a href="./history-research.html#drum-parallels">先查看 SN 20.7 與雜阿含1258 原典對讀</a></p>';
      status.after(panel);
      compareButton = panel.querySelector("#s02-compare");
      compareNote = panel.querySelector("#s02-compare-note");
      repair = createEvidenceRepair({
        id:"s02-repair",anchor:panel,title:"博物館收到三張混淆的展牌，請你修復",
        intro:"你已親手走過兩種修鼓過程。現在回到古經：將木楔、牛皮與共同警示分開歸檔，避免把教學動畫當成歷史證據。每張展牌都能重選。",
        onSolved:()=>recordSkill("text","s02","s02-drum")
      });
      const sourceOptions=[["pali","巴利《相應部》SN 20.7"],["han","漢譯《雜阿含經》1258"],["both","兩版逐字相同"]];
      const repairCases=[
        {prompt:"展牌甲｜木楔與原鼓木",material:"SN 20.7 §§1.2–1.5：原鼓木消失，只剩木楔拼組（現代意譯）。請將這段敘事放回正確的見證本。",options:sourceOptions,answer:"pali",why:"巴利版本的材料是逐次加入的木楔；不能把漢譯的牛皮、聲徹四十里拼進這段巴利原文。"},
        {prompt:"展牌乙｜聲音與牛皮",material:"《雜阿含經》1258（T02.345b03–08）：「好聲、美聲、深聲，徹四十里」；後有牛皮纏縛、剝落及聚木敘事。",options:sourceOptions,answer:"han",why:"所列鼓聲與牛皮敘事出自漢譯見證本。文獻記載不是古鼓音量的獨立實測。"},
        {prompt:"展牌丙｜我們究竟證明了什麼？",material:"兩版都以鼓的變化提醒後人可能不再重視甚深教法，修補材料及敘事卻不同。遊戲的五塊木楔、兩步牛皮與模擬鼓聲是現代教學設計。",options:[["all","證明某一宗派所有經典都被竄改"],["rate","動畫五次修補就是歷史上的變造次數"],["bounded","保存共同警示與異文；最早版本及實際改動史仍待證"]],answer:"bounded",why:"共同母題與異文可比較，但不能由譬喻或遊戲數量確定何者最早、真實竄改次數或整體宗派正誤。"}
      ];
      compareButton.addEventListener("click", () => {
        if (completed.size !== 2) return;
        compareNote.textContent = "一面慢慢換掉木片，另一面用牛皮修補後又脫落。兩個譬喻的敘事細節不同，不能把它們拼成一段原文；共同的警示是傳承內容可能逐步改變。";
        repair.show(repairCases);
      });
      compareDrums();
    }
    soundBtn?.addEventListener("click", () => {
      soundOn = !soundOn;
      soundBtn.setAttribute("aria-pressed", String(soundOn));
      soundBtn.textContent = soundOn ? "鼓聲示範：已開啟（只是模擬音色）" : "鼓聲示範：目前靜音";
    });
    drum();
  })();

  // S03: Teacher Diary Across 3 Timepoints + Visible vs Hearsay vs Blackbox Separation
  (() => {
    const pages = {
      early: {
        badge: "📅 第一頁｜剛認識前兩週",
        title: "看起來簡單樸素、講課也很清楚",
        metrics: "👀 看得到的：每天穿很樸素、說話輕聲細語。<br>❓ 還看不到的：沒看過他生氣、遇到錢或被人批評會怎麼樣。",
        visLog: "已累積 1／3 期日常觀察，目前樣本仍太短。",
        hearsayLog: "群眾聽聞：「大家都稱讚新來的法師很有學問。」",
        quote: "「才相處兩個禮拜，課講得很順，可是他平常真的都這樣嗎？」"
      },
      famous: {
        badge: "📅 第二頁｜紅起來捐款變多之後",
        title: "人前很溫和，私下對問問題的人發火",
        metrics: "👀 看得到的：舞台上還是笑咪咪，但私下被看到責罵發問的學生、開口要求高額捐款。<br>⚖️ 線索改變了：前面好印象不代表後面不用看！",
        visLog: "已累積 2／3 期：面對名利出現言行落差，必須列入記錄！",
        hearsayLog: "名氣傳聞：「粉絲說那些被罵的人都是福報不夠。」（不可當成事實！）",
        quote: "「奇怪，有錢跟名氣進來之後，怎麼跟兩個禮拜前不太一樣？」"
      },
      critic: {
        badge: "📅 第三頁｜被人公開抓出引用錯誤時",
        title: "坦白承認講錯了並向對方說謝謝",
        metrics: "👀 看得到的：沒生氣、沒叫粉絲去罵人，當場認錯修正。<br>🔍 還是記得分寸：這只能證明他願意改錯，依然不能猜測他心裡有沒有完全開悟。",
        visLog: "已累積 3／3 期：可見言行出現悔改，但內心黑盒依然不打開猜測。",
        hearsayLog: "外頭傳聞仍兩極，此時應以長期直接言行記錄為準、不憑單方流言判生死。",
        quote: "「他被挑毛病的時候能這麼平靜道歉，這部分滿值得敬佩，不過還是繼續觀察最穩妥。」"
      }
    };
    let cur = "early";
    const diary = new Map();
    const observations={
      early:[["visible","親眼看見：這兩週的課堂上，老師語氣柔和、衣著簡樸。"],["hearsay","朋友說老師從不收紅包，但我尚未見到相關情況。"],["mind","既然他如此樸素，他必然已完全解脫。"]],
      famous:[["hearsay","粉絲說被責罵的學生福報不足。"],["mind","他一定只為名利而來，內心絕無善意。"],["visible","我在教室看見他責罵發問者，並開口要求高額捐款。"]],
      critic:[["mind","這次他道歉，所以我能確定他此後永遠不生氣。"],["visible","我看見他被指出引文錯誤後當場道歉並修正。"],["hearsay","其他人轉述他私下從來不認錯，但我不在現場。"]]
    };
    const choices=new Map();
    const sOut = $("#s03-stage-text"), jOut = $("#s03-judge-result");
    const bEl = $("#s03-time-badge"), tEl = $("#s03-scene-title"), mEl = $("#s03-scene-metrics"), visEl = $("#s03-vis-log"), hearEl = $("#s03-hearsay-log");
    const renderS = () => {
      const p = pages[cur];
      allNodes("[data-tstage]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tstage === cur)));
      if (bEl) bEl.textContent = p.badge;
      if (tEl) tEl.textContent = p.title;
      if (mEl) mEl.innerHTML = p.metrics;
      if (visEl) visEl.textContent = p.visLog;
      if (hearEl) hearEl.textContent = p.hearsayLog;
      if (sOut) sOut.textContent = p.quote;
    };
    allNodes("[data-tstage]").forEach(b => b.addEventListener("click", () => {
      cur = b.dataset.tstage;
      allNodes("[data-tjudge]").forEach(x => x.setAttribute("aria-pressed", "false"));
      if (jOut) jOut.textContent = "翻到這一頁了，點下面按鈕記錄你現在對「可見行為」的判斷！";
      renderS();renderDiary();
    }));
    allNodes("[data-tjudge]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-tjudge]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const j = b.dataset.tjudge;
      $("#s03-box-visible")?.classList.toggle("is-active", j !== "mind");
      $("#s03-box-blackbox")?.classList.toggle("is-active", j === "mind");
      if (!jOut) return;
      if (j === "mind") {
        jOut.dataset.tone = "rethink";
        jOut.textContent = "再看看另一個可能｜超過我們能看得到的範圍囉！人的內心境界不是看表面幾件事就能打開黑盒斷言的。";
        recordTicket("s03-mind", "第 03 關・老師觀察筆記", "看過表面幾次表現，能直接打開黑盒斷言他人內心境界嗎？", "可以，看得出他的內心修證高度", "內在悟境不在外人能直接檢驗的可見事實範圍。", "我們只能觀察看得到的長期言行與倫理表現，不能隨便宣布誰已經開悟。");
      } else if (j === "insufficient") {
        jOut.dataset.tone = "good";
        jOut.textContent = cur === "early"
          ? "✨ 找到重要線索｜很準！相處才兩週資料太少，故事裡本來就說要長時間慢慢觀察才算數。"
          : "✨ 找到重要線索｜很公道！當線索還不夠時，留下觀察記錄而不亂下定論最誠實。";
        // A single judgment is not a completed multi-period observation.
      } else {
        jOut.dataset.tone = "good";
        jOut.textContent = cur === "famous"
          ? "✨ 找到重要線索｜記下這些實際看得到的行為：紅起來之後出現貪心或發脾氣，正是這則故事最提醒我們留意的時刻。"
          : "✨ 找到重要線索｜你看得很仔細！記下看得到的言行、又不斷言人家的心靈境界，就是最踏實的態度。";
        // A single judgment is not a completed multi-period observation.
      }
    }));
    $("#s03-reset")?.addEventListener("click", () => {
      cur = "early"; diary.clear(); choices.clear(); renderDiary();
      allNodes("[data-tjudge]").forEach(x => x.setAttribute("aria-pressed", "false"));
      $("#s03-box-visible")?.classList.add("is-active");
      $("#s03-box-blackbox")?.classList.remove("is-active");
      if (jOut) jOut.textContent = "筆記本重設完成，從第一頁重新翻起。";
      renderS();
    });
    const diaryPanel = document.createElement("div");
    diaryPanel.className = "r83-workbench js-only";
    diaryPanel.innerHTML = '<strong>三期觀察筆記簿</strong><p>你是受邀協助社區挑選老師的讀者。三頁是虛構日記，不是佛世紀錄。先將每張材料分入正確抽屜，再決定是否推薦。</p><div id="s03-sort-cards"></div><div class="r83-controls"><button type="button" id="s03-diary-save">歸檔這頁材料</button></div><div id="s03-diary-list" class="r83-order-list"></div><button type="button" id="s03-diary-review" disabled>比較三期觀察</button><div id="s03-followup" hidden><p><strong>社區要你立刻在海報上替老師背書，你如何回覆？</strong></p><div class="controls" role="group" aria-label="後續決策"><button type="button" data-s03-followup="certify">最後一次道歉了，替他保證已完全覺悟</button><button type="button" data-s03-followup="bounded">列出已見言行，要求澄清矛盾並持續觀察</button></div></div><p id="s03-diary-status" role="status"></p>';
    jOut?.after(diaryPanel);
    const dList=diaryPanel.querySelector("#s03-diary-list"),dStatus=diaryPanel.querySelector("#s03-diary-status"),dReview=diaryPanel.querySelector("#s03-diary-review"),sortCards=diaryPanel.querySelector("#s03-sort-cards"),followup=diaryPanel.querySelector("#s03-followup");
    const categories={visible:"直接觀察",hearsay:"他人轉述",mind:"超出證據的內心推論"};
    function renderDiary(){
      followup.hidden=true;
      sortCards.replaceChildren(...observations[cur].map(([kind,statement],i)=>{
        const row=document.createElement("div");row.className="r83-snapshot-card";
        const label=document.createElement("label"),sel=document.createElement("select");
        const p=document.createElement("p");p.textContent=statement;
        label.htmlFor="s03-sort-"+i;label.textContent="材料 "+(i+1)+" 的類別";
        sel.id=label.htmlFor;sel.dataset.s03Sort=String(i);
        sel.append(new Option("尚未分類",""),...Object.entries(categories).map(([key,value])=>new Option(value,key)));
        const saved=choices.get(cur)||[];sel.value=saved[i]||"";
        sel.addEventListener("change",()=>{const values=choices.get(cur)||["","",""];values[i]=sel.value;choices.set(cur,values);if(diary.has(cur)){diary.delete(cur);renderDiary();}});
        row.append(p,label,sel);return row;
      }));
      dList.replaceChildren(...Object.keys(pages).map(k=>{
        const entry=document.createElement("div");entry.className="r83-snapshot-card";
        const heading=document.createElement("strong");heading.textContent=pages[k].badge;entry.append(heading);
        const detail=document.createElement("p");detail.textContent=diary.get(k)||"尚未歸檔";entry.append(detail);return entry;
      }));
      dReview.disabled=diary.size!==3;dStatus.textContent="已收錄 "+diary.size+"／3 期；傳聞不計為直接觀察。";
    }
    diaryPanel.querySelector("#s03-diary-save").addEventListener("click",()=>{
      const expected=observations[cur],actual=choices.get(cur)||[];
      const errors=expected.flatMap(([kind],i)=>actual[i]===kind?[]:[i+1]);
      if(errors.length){dStatus.textContent="材料 "+errors.join("、")+" 尚未分對。直接看到的行為、他人說法、對內心的推論，是三種不同的資料。";return;}
      diary.set(cur,expected.find(x=>x[0]==="visible")[1]);renderDiary();
    });
    dReview.addEventListener("click",()=>{
      if(diary.size!==3)return;
      followup.hidden=false;
      dStatus.textContent="已比對三期：良好初印象、後來可見的失當言行、以及認錯修正都應保留。社區正在等你的後續決策。";
    });
    for(const b of followup.querySelectorAll("[data-s03-followup]"))b.addEventListener("click",()=>{
      if(diary.size!==3||followup.hidden)return;
      if(b.dataset.s03Followup!=="bounded"){
        dStatus.textContent="假設後果：海報上的保證超出所知範圍，其他人可能把你的觀察誤認成覺悟認證。仍可修正回覆。";return;
      }
      dStatus.textContent="已比對三期並修正回覆：社區能看見名利前後的矛盾、認錯事實及尚待觀察處。這不保證老師已覺悟。依 MN 47:2.1、7.3–10.8 的觀察方向改編（另見 MA 186）。";
      recordSkill("check","s03","s03-observe");
    });
    renderDiary();
    renderS();
  })();

  // S04: Game A (10 Villagers) + Game B (4 Hypothetical Worlds)
  (() => {
    const npcs = {
      n1: { tag: "1. 愛講古的村口阿伯（世代口傳）", quote: "村口阿伯笑著說：「我們從祖父那時候就是這樣一直講下來的，還能錯嗎？」", clue: "【打開線索】口述記憶有時候真的保存了老祖先的生活智慧；可是口耳相傳好幾代，也可能漏字或混進後來的事。", scale: "⚖️ 放上天平：光靠「大家都一直這樣講」不能直接確定對錯，還要看照這樣做會不會帶來貪心、怒氣或傷害別人。" },
      n2: { tag: "2. 謹慎的大廟小師兄（一代傳一代）", quote: "小師兄說：「這套方法是我師公傳給師父、代代一脈單傳下來的規矩！」", clue: "【打開線索】代代交接通常代表有系統的訓練；但哪怕是有歷史的傳統，流傳中仍可能改寫。", scale: "⚖️ 放上天平：「傳了十代」不自動等於完全沒出錯，還是要看實際讓人更善良還是更愛爭吵。" },
      n3: { tag: "3. 熱心的茶館老闆娘（大家都在轉傳）", quote: "老闆娘倒茶說：「整條街跟聊天群組都在轉傳這句名言，沒聽過就落伍啦！」", clue: "【打開線索】瘋狂轉傳有時反映熱門關心，但也最容易「一人傳一句」變成走樣消息。", scale: "⚖️ 放上天平：一百萬人轉傳跟這句話是不是真的、對人有沒有好處，其實是兩回事！" },
      n4: { tag: "4. 認真的捧書先生（古書有寫）", quote: "書生翻開書本：「你別不信，我手裡這本古老書卷上真的白紙黑字這樣寫！」", clue: "【打開線索】書上寫著代表有文字來源；但書也會經過抄錯、翻譯差異或不同年代整理，還得對別本跟看脈絡。", scale: "⚖️ 放上天平：「書上寫了」是很好的開始，但仍不能停止檢查它造成的行為結果。" },
      n5: { tag: "5. 聰明的年輕辯論員（邏輯推理很通）", quote: "辯論員自信說：「你聽我的前提一、二、三推下去，邏輯完美無缺對吧？」", clue: "【打開線索】思考有條理能幫忙抓矛盾！但如果最開始的前提本身就錯了，越合邏輯反而帶人錯得越遠。", scale: "⚖️ 放上天平：講起來順耳有條理只是線索，還要看實際做出來的結果怎麼樣。" },
      n6: { tag: "6. 精明的市集算帳人（看過例子就類推）", quote: "算帳人敲算盤：「我遇過三次這種事都長一樣，所以第四次一定也是這樣！」", clue: "【打開線索】從經驗找規律很有用，但把少數例子直接套用到全部情況，很容易漏掉例外。", scale: "⚖️ 放上天平：類推幫我們猜想，但之後一樣要看是不是真的讓人減苦不害人。" },
      n7: { tag: "7. 愛動腦筋的學生（自己想通）", quote: "學生興奮跑來：「我昨晚散步突然把所有人生大事想通成一套圓滿理論！」", clue: "【打開線索】自己想得很通順不代表世界現實跟那套想法長得一模一樣。", scale: "⚖️ 放上天平：想像完整還要經得起日常生活跟明理人的檢驗。" },
      n8: { tag: "8. 直爽的挑水大姊（剛好符合我原本想法）", quote: "大姊點頭說：「這一位講的跟我想的完全一樣！不用再比了，我就選這個！」", clue: "【打開線索】碰到跟自己胃口一樣的看法會特別開心——但危險就在這裡：人最容易「剛好順我意就當成真理」。", scale: "⚖️ 放上天平：我喜歡 ≠ 這是對的！越順耳的說法越要問自己有沒有助長私心偏見。" },
      n9: { tag: "9. 穿體面長袍的大講者（有風度學問）", quote: "穿長袍的先生微笑：「看我的氣質、頭銜跟說話風範，我是騙人的人嗎？」", clue: "【打開線索】態度莊重會讓人安心；但口才好、看起來體面的人，也可能教錯方向。", scale: "⚖️ 放上天平：外表風度跟這句話是否叫人更少貪氣是兩件事。" },
      n10: { tag: "10. 敬愛老師的忠實徒弟（是我敬重的師父）", quote: "徒弟恭敬說：「他平常對我們那麼好、又是我的老師，他說的話我就照收！」", clue: "【打開線索】感謝用心教導的好老師非常可貴；但好老師也希望學生看清楚道理，而不是閉眼全收。", scale: "⚖️ 放上天平：尊重老師和替自己做的選擇負起責任，一點都不衝突！" }
    };
    const keys = Object.keys(npcs);
    let curN = "n1";
    const pinned = new Set(), readClue = new Set(), weighed = new Set();
    const scenarios={
  "n1": [
    "阿伯傳說某口井一直安全，村裡今天要用它煮飯。",
    "你未查水質便宣布安全，有人飲用後不適，原因還不明。",
    "你先暫緩飲用、尋找水質資料與替代水源，避免把古老傳聞當保證。"
  ],
  "n2": [
    "小師兄說祖傳規定每戶都要交同一筆費用。",
    "你未問清用途便催繳，有困難的家庭被排斥。",
    "你查看現行規則、詢問用途與量力選擇，尊重傳統但不逼迫。"
  ],
  "n3": [
    "茶館群組轉傳一名鄰居偷拿物品的消息。",
    "你直接轉傳，鄰居的名聲受損；後來才知道失物可能放在別處。",
    "你先不轉傳，查失物與當事人說明，避免散播尚未證實的指控。"
  ],
  "n4": [
    "古書的一句話被拿來要求每個人都捐出所有積蓄。",
    "你只看一句就催大家捐款，有家庭無法支應日常需要。",
    "你核對經名、完整段落與其他版本，保留對適用範圍的判斷。"
  ],
  "n5": [
    "辯論員推論只要是外村人就比較不可信。",
    "你接受錯誤前提，合作機會消失，還助長歧視。",
    "你先查前提與個別事實，不讓形式完整的推理取代證據。"
  ],
  "n6": [
    "算帳人見三筆捐款帳都對，便認定全年度沒有任何問題。",
    "你取消其餘檢查，尚未發現的差異被忽略。",
    "你擴大查對不同期間並尋找例外，不把三次成功當成全部。"
  ],
  "n7": [
    "學生自認想通宇宙法則，說失去工作的人都是自己想錯了。",
    "你依他的理論責備失業者，忽略實際困難，對方不再求助。",
    "你詢問工作狀況與實際需求，不讓一套自認合理的理論取代同理與查證。"
  ],
  "n8": [
    "大姊很喜歡一句『我喜歡就一定正確』的格言。",
    "你以喜好替格言背書，討論中開始排斥不同看法。",
    "你保留喜好，另外檢查說法來源與實踐是否造成傷害。"
  ],
  "n9": [
    "講者衣著體面、口才很好，請你替一項神奇療效作保。",
    "你因氣質便宣稱療效可靠，有人可能延誤正規求助。",
    "你拒絕作無證據的療效保證，核對來源並提醒求助合格專業人員。"
  ],
  "n10": [
    "敬重的老師請徒弟不要再問一筆公共捐款的用途。",
    "你因尊敬而停止核對，其他人無法了解公共款項去向。",
    "你保持禮貌、提出具體問題並要求透明紀錄，尊重不等於放棄查證。"
  ]
};
    const decisions=new Map(),lastDecision=new Map();
    const nTag = $("#s04-speaker-tag"), nQuote = $("#s04-npc-quote"), nOut = $("#s04-clue-out"), savedBadge = $("#s04-saved-badge");
    const renderNpc = () => {
      const info = npcs[curN];
      allNodes("[data-kalama-npc]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.kalamaNpc === curN)));
      if (nTag) nTag.textContent = "目前走到廣場中間：" + info.tag;
      if (nQuote) nQuote.textContent = info.quote;
      if (savedBadge) savedBadge.textContent = "已放進「先保留不亂定案」板：" + pinned.size + "／10 則";
      $("#s04-flip-clue")?.setAttribute("aria-pressed", String(readClue.has(curN)));
      $("#s04-weigh-harm")?.setAttribute("aria-pressed", String(weighed.has(curN)));
      $("#s04-pin-hold")?.setAttribute("aria-pressed", String(pinned.has(curN)));
      renderDecision();
    };
    allNodes("[data-kalama-npc]").forEach(b => b.addEventListener("click", () => {
      curN = b.dataset.kalamaNpc;
      if (nOut) nOut.textContent = "聽完這個人說的話了！按下方按鈕打開線索或放上天平量一量。";
      renderNpc();
    }));
    $("#s04-flip-clue")?.addEventListener("click", e => {
      e.currentTarget.setAttribute("aria-pressed", "true");
      readClue.add(curN);
      if (nOut) nOut.textContent = npcs[curN].clue;
      renderBoard();
    });
    $("#s04-weigh-harm")?.addEventListener("click", e => {
      e.currentTarget.setAttribute("aria-pressed", "true");
      weighed.add(curN);
      if (nOut) nOut.textContent = npcs[curN].scale;
      renderBoard();
    });
    $("#s04-pin-hold")?.addEventListener("click", e => {
      pinned.add(curN);
      e.currentTarget.setAttribute("aria-pressed", "true");
      if (savedBadge) savedBadge.textContent = "已放進「先保留不亂定案」板：" + pinned.size + "／10 則";
      if (nOut) nOut.textContent = "✓ 記下這條線索先擱著！目前已經留待查對 " + pinned.size + "／10 位居民的話。";
      renderBoard();
    });
    $("#s04-next-npc")?.addEventListener("click", () => {
      curN = keys[(keys.indexOf(curN) + 1) % keys.length];
      if (nOut) nOut.textContent = "換下一位街坊站上來講他的理由了！";
      renderNpc();
    });
    const board=document.createElement("div");board.className="r83-workbench js-only";
    board.innerHTML='<strong>街坊傳聞留存板</strong><p>十位居民各有一個虛構的生活決定。試走兩種行動、回看各自後果，再收錄比較；模擬不是實際結果或經文逐字故事。</p><div id="s04-decision"><h4 id="s04-decision-scene"></h4><div class="controls" role="group" aria-label="試走兩條路"><button type="button" data-s04-decision="rush">先依這個理由採取行動</button><button type="button" data-s04-decision="verify">回到決定前，查證再行動</button></div><p id="s04-decision-result" class="note" role="status"></p><p id="s04-decision-progress" class="small"></p></div><div id="s04-board-list" class="r83-order-list"></div><button type="button" id="s04-board-compare" disabled>比較已檢視的傳聞</button><p id="s04-board-status" role="status"></p>';
    nOut?.after(board);
    const bList=board.querySelector("#s04-board-list"),bStatus=board.querySelector("#s04-board-status"),bCompare=board.querySelector("#s04-board-compare");
    const readyKeys=()=>[...pinned].filter(k=>readClue.has(k)&&weighed.has(k)&&decisions.get(k)?.size===2);
    function renderDecision(){
      const scenario=scenarios[curN],choice=lastDecision.get(curN),tried=decisions.get(curN)||new Set();
      board.querySelector("#s04-decision-scene").textContent=scenario[0];
      board.querySelector("#s04-decision-result").textContent=choice?"假設後果："+scenario[choice==="rush"?1:2]:"還沒有採取行動。";
      board.querySelector("#s04-decision-progress").textContent="本居民已試走 "+tried.size+"／2 條路。可回到決定前試另一條。";
      for(const b of board.querySelectorAll("[data-s04-decision]"))b.setAttribute("aria-pressed",String(b.dataset.s04Decision===choice));
    }
    for(const b of board.querySelectorAll("[data-s04-decision]"))b.addEventListener("click",()=>{
      const choice=b.dataset.s04Decision,tried=decisions.get(curN)||new Set();
      tried.add(choice);decisions.set(curN,tried);lastDecision.set(curN,choice);renderDecision();renderBoard();
    });
    function renderBoard(){
      bList.replaceChildren(...[...pinned].map(k=>{
        const row=document.createElement("div");row.className="r83-snapshot-card";
        const head=document.createElement("strong");head.textContent=npcs[k].tag;
        const msg=document.createElement("p");msg.textContent=npcs[k].quote+"｜"+(readClue.has(k)?"已開線索":"待開線索")+"；"+(weighed.has(k)?"已檢視結果":"待檢視結果")+"；試走 "+(decisions.get(k)?.size||0)+"／2 條路";
        const remove=document.createElement("button");remove.type="button";remove.textContent="取回這張傳聞";
        remove.addEventListener("click",()=>{pinned.delete(k);renderNpc();renderBoard();});
        row.append(head,msg,remove);return row;
      }));
      bCompare.disabled=readyKeys().length<2;
      bStatus.textContent="已留存 "+pinned.size+" 則，其中 "+readyKeys().length+" 則已查線索、檢視並試走兩條路。";
    }
    bCompare.addEventListener("click",()=>{
      const keys=readyKeys();if(keys.length<2)return;
      bStatus.textContent="比較完成："+keys.map(k=>npcs[k].tag+"：先信時 "+scenarios[k][1]+"；先查時 "+scenarios[k][2]).join("｜")+"。這些是假設的決策後果；AN 3.65:4.1–4.3 的原則並非否定傳統，而是不能單憑一項理由，並檢查不善、傷害與智者評價。";
      recordSkill("check","s04","s04-pin");
    });
    renderBoard();renderNpc();

    const worlds = {
      a1: { badge: "假設世界 1／4｜假如有下輩子，好壞也有報應", title: "阿明幫助鄰居，心安理得走下去", scene: "🌤️ <strong>眼前生活：</strong>街坊喜歡他，每天睡得安穩。<br>🚶 <strong>未來路徑：</strong>照這假設，不傷人的人走到未來也會走向好地方。", txt: "世界 1：如果真的有死後世界和善惡報應，阿明因為平常不害人、心裡善良，死後也能安心。（這只是故事裡的假設安慰，不用來證明真有來世！）" },
      a2: { badge: "假設世界 2／4｜假如根本沒有下輩子，也沒有報應", title: "沒有天堂獎賞，阿明今天依然過得好好的！", scene: "🏡 <strong>眼前生活：</strong>今天在村裡不怨恨、少紛爭。<br>😌 <strong>當下收穫：</strong>鄰居喜歡跟他做朋友，根本不用等到死後才划算。", txt: "世界 2：就算下輩子與報應不存在，阿明放掉嫉妒怨氣，光是在今天這輩子就過得平靜受尊重！" },
      a3: { badge: "假設世界 3／4｜假如做壞事會帶來不好的後果", title: "不害人的阿明，自然避開作惡招來的麻煩", scene: "🛡️ <strong>真實人際：</strong>不說謊、不欺騙，少惹上報復與眾叛親離。<br>🌿 <strong>心裡狀態：</strong>不用每天怕東窗事發。", txt: "世界 3：如果做壞事真會招來苦果——阿明沒去害人，當然避開了做惡帶來的苦頭！" },
      a4: { badge: "假設世界 4／4｜假如做壞事不會帶來這種惡果", title: "就算做壞事都不挨罰，阿明還是選擇乾淨清白", scene: "✨ <strong>乾淨的心：</strong>不靠害怕挨罰才做個好人！<br>💛 <strong>人際信任：</strong>問心無愧、不用躲躲藏藏。", txt: "世界 4：就算在一個做壞事不挨罰的世界，阿明現在心裡也乾乾淨淨。（再次提醒：善良並不保證人永遠免於天災病痛或別人的惡意，重點是問心無愧。）" }
    };
    allNodes("[data-assasa]").forEach(b => b.addEventListener("click", () => {
      const w = worlds[b.dataset.assasa] || worlds.a1;
      allNodes("[data-assasa]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if ($("#s04-world-badge")) $("#s04-world-badge").textContent = w.badge;
      if ($("#s04-world-title")) $("#s04-world-title").textContent = w.title;
      if ($("#s04-world-scene")) $("#s04-world-scene").innerHTML = w.scene;
      if ($("#s04-assasa-out")) $("#s04-assasa-out").textContent = w.txt;
    }));
  })();

  // S05: Basin + Natural Elephant + Highlighted Mirror Triptych
  (() => {
    const bOut = $("#s05-basin-out"), water = $("#basin-water"), surface = $("#basin-surface"), bowl = $("#basin-bowl"), drops = $("#basin-drops"), puddle = $("#basin-puddle"), lbl = $("#basin-svg-label");
    const states = {
      full: { y: 66, h: 86, surfY: 66, surfOp: 0.88, flip: false, drop: 0, pud: 0, lbl: "盆裡原本裝滿乾淨的水", txt: "銅盆剛洗完腳、裡面還裝滿水。請照故事順序點點看下面的按鈕！" },
      little: { y: 124, h: 28, surfY: 124, surfOp: 0.8, flip: false, drop: 1, pud: 0.45, lbl: "只剩下淺淺一點水", txt: "1. 倒掉一些水：師父指著幾乎倒空的小盆問小羅睺羅：「故意說謊卻不知羞恥的人，修行就只剩這麼一點點水！」" },
      empty: { y: 152, h: 0, surfY: 152, surfOp: 0, flip: false, drop: 0.7, pud: 0.85, lbl: "裡頭水全倒乾了", txt: "2. 把水全部倒光：連剩下那一點也潑出去了——「故意說謊不認錯，等於把好意全都倒光。」" },
      flipped: { y: 152, h: 0, surfY: 152, surfOp: 0, flip: true, drop: 0, pud: 0.9, lbl: "盆口朝下蓋在石地上", txt: "3. 把盆子倒過來：空盆倒扣在石地上，什麼都裝不進去。" },
      upright: { y: 152, h: 0, surfY: 152, surfOp: 0, flip: false, drop: 0, pud: 0.9, lbl: "翻回來還是空空的盆", txt: "4. 把盆子翻回來：裡面依然空空如也！人若執意欺瞞，表面翻正也裝不進真修養。" }
    };
    allNodes("[data-basin]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-basin]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const st = states[b.dataset.basin] || states.full;
      if (water) { water.setAttribute("y", String(st.y)); water.setAttribute("height", String(st.h)); }
      if (surface) { surface.setAttribute("cy", String(st.surfY)); surface.setAttribute("opacity", String(st.surfOp)); }
      if (bowl) bowl.setAttribute("transform", st.flip ? "rotate(180 150 108)" : "");
      if (drops) drops.setAttribute("opacity", String(st.drop));
      if (puddle) puddle.setAttribute("opacity", String(st.pud));
      if (lbl) lbl.textContent = st.lbl;
      if (bOut) bOut.textContent = st.txt;
    }));

    const elBadge = $("#s05-el-badge"), elOut = $("#s05-el-out");
    const elSteps = {
      look: { badge: "目前聚焦：看清楚這頭真實的亞洲大象", txt: "MN 61:7.1 以王象前後足、身體、頭、耳、牙與尾投入戰鬥，卻保護長鼻的情境作比喻；圖中的大象只是現代插畫。" },
      protect: { badge: "目前聚焦：插畫示意捲進象牙後面；原典只說護著長鼻", txt: "MN 61:7.1–8 的敘事中，馴象者先認為牠還未捨命；當牠連長鼻也投入，馴象者認為牠已捨命而無所不為。原文並未指定鼻子捲在哪裡，也不是動物行為學定律。" },
      meaning: { badge: "目前聚焦：這跟說話誠實有什麼關係？", txt: "MN 61:7.9–11 用此比喻警示故意說謊而不知羞愧的危險，並教導即使開玩笑也不故意說假話；不是說每次失言都必然造成所有惡行。" }
    };
    allNodes("[data-elstep]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-elstep]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const e = elSteps[b.dataset.elstep] || elSteps.look;
      if (elBadge) elBadge.textContent = e.badge;
      if (elOut) elOut.textContent = e.txt;
    }));

    const mTag = $("#s05-mirror-tag"), mOut = $("#s05-mirror-out");
    const mZones = { before: $("#s05-mz-before"), during: $("#s05-mz-during"), after: $("#s05-mz-after") };
    const mTexts = {
      before: { tag: "故事定格：左邊畫面｜準備講出口前先照一下", txt: "【做之前先想一想】小安差點把同學的糗事發到班群，拿起鏡子停一秒：「會害別人受傷嗎？」決定先不說，省下傷害。" },
      during: { tag: "故事定格：中間畫面｜話講到一半看見朋友臉色不對", txt: "【正在做時察覺到不對】講到一半看到朋友神情慌了，立刻像中間畫面這樣急剎車停下，不硬把傷害講完！" },
      after: { tag: "故事定格：右邊畫面｜做錯之後主動跟朋友道歉修補", txt: "【做錯了之後怎麼辦】若話已經傷到別人，就像右邊畫面這樣坦白向受影響的人認錯更正、不再重犯。" }
    };
    const setMirror = (k) => {
      allNodes("[data-mirror]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.mirror === k)));
      Object.entries(mZones).forEach(([zk, el]) => el?.classList.toggle("is-focus", zk === k));
      const m = mTexts[k] || mTexts.before;
      if (mTag) mTag.textContent = m.tag;
      if (mOut) mOut.textContent = m.txt;
    };
    allNodes("[data-mirror]").forEach(b => b.addEventListener("click", () => setMirror(b.dataset.mirror)));
    const scenario=document.createElement("div");scenario.className="r83-workbench js-only";
    scenario.innerHTML='<strong>如果群組裡正要轉傳同學的糗事</strong><p>下面是現代虛構情境，不是經文原句，也不預測所有人的感受。你的選擇會決定故事走到哪一步。</p><div id="s05-story-log" class="r83-order-list"></div><div id="s05-story-actions" class="r83-controls"></div><button type="button" id="s05-story-rewind">重來，比較另一條路</button><p id="s05-story-status" role="status"></p>';
    mOut?.after(scenario);
    const storyLog=scenario.querySelector("#s05-story-log"),storyActions=scenario.querySelector("#s05-story-actions"),storyStatus=scenario.querySelector("#s05-story-status");
    let stage=0, path=[], prevention=false, repair=false;
    // Third witness: independent textual comparison, never awards the station clue.
    const witnessQuestion=$("#s05-vinaya-question");
    if(witnessQuestion){
      const start=document.createElement("button");
      start.type="button";start.id="s05-witness-start";start.className="small js-only";
      start.textContent="親手修復第三傳本的三張展牌";
      witnessQuestion.after(start);
      const witnessRepair=createEvidenceRepair({
        id:"s05-witness-repair",anchor:start,title:"三份文獻，三張不能混用的展牌",
        intro:"閱讀上方三份傳本，核對材料後修復展牌。此獨立查證練習不計第05站完成，可反覆重做。",
        onSolved:()=>{}
      });
      const witnessCases=[
        {prompt:"展牌一｜展出的水盆第四步應標為哪個版本？",material:"根本說一切有部律 T23.760c：傾側至地，接著覆之于地。MN 61／MA 14 則保留倒覆後翻仰的對照。",options:[["same","三本的最後兩個動作完全相同"],["variant","分開記錄：傾側、覆地與倒覆、翻仰"],["replace","以漢譯廣律覆蓋巴利與中阿含的文字"]],answer:"variant",why:"共同的妄語教誡不代表每個動作相同；應保存各傳本的異文。"},
        {prompt:"展牌二｜羅怙羅受教的結尾就是正式制戒嗎？",material:"T23.761b17：「此是緣起，尚未制戒。」後文法手苾芻事件，T23.762b01 才列故妄語波逸底迦。",options:[["already","羅怙羅故事結束時已制戒"],["one","把法手與羅怙羅兩個故事當成同一事件"],["separate","分開教誡緣起及其後的制戒敘事"]],answer:"separate",why:"廣律明示尚未制戒；兩段是傳本文學中的敘事層次，不能據此裁定實際年代。"},
        {prompt:"展牌三｜三份文獻和碑銘能支持多強的結論？",material:"T23.761b01–09 明列三時觀察三業；MN 61／MA 14 保存相近教誡。拜拉特碑銘第5–6行只指涉羅睺羅妄語教誡題旨。",options:[["identical","四份材料證明現存故事逐字出自佛陀"],["none","存在異文就等於沒有共同教誡"],["bounded","共同倫理教誡有文獻佐證；逐字原貌、傳承依存與歷史事件仍須另查"]],answer:"bounded",why:"文本共同核心、文獻間依存及碑銘能證明的範圍必須分開。"}
      ];
      start.addEventListener("click",()=>witnessRepair.show(witnessCases));
    }
    // MN 61 source-specific self-check; summaries, not invented quotations.
    const sourceRepair=createEvidenceRepair({
      id:"s05-source-repair",anchor:scenario,title:"把三面鏡子的展牌修好",
      intro:"比較兩條生活路線後，依巴利《中部》MN 61 的指定段落判斷原典要求；生活故事並不等於經文中的僧團程序。",
      onSolved:()=>{if(stage===3&&prevention&&repair){recordSkill("check","s05","s05-mirror");storyStatus.textContent="兩條路與四張原典展牌都已完成：事前預防、做中停止、事後修正，以及身口意的不同處置。";}}
    });
    const sourceCases=[
      {prompt:"展牌一｜話說到一半，發現正在傷害別人",material:"MN 61:12.1–6、13.1–6：事前反省欲作的語行；進行中若發現有害，應停止該語行。",options:[["finish","既然已經開始，必須說完"],["stop","事前避免；進行中發現有害就停止"],["wait","只需要等事後再反省"]],answer:"stop",why:"事前不作與做中停止是不同時點的處置；不是只靠事後道歉。"},
      {prompt:"展牌二｜傷人的行為已經做完",material:"MN 61:11.6–7、14.6–7：有害身行或語行，向導師或有智慧的同修發露、說明並在未來防護。",options:[["disclose","如實發露、說明，防止再犯"],["erase","只要道歉就能抹去已發生的所有後果"],["conceal","不必承認，當作沒發生"]],answer:"disclose",why:"經文要求身、語行的發露與未來防護；現代道歉是應用，不保證後果消失。"},
      {prompt:"展牌三｜只有內心生起有害的念頭",material:"MN 61:17.6–7：有害意行應知其不善、厭離並防護；此段未重複身語行向師長或同修發露的措辭。",options:[["same","三種事後程序逐字一樣"],["ignore","沒有說出口就完全不須省察"],["mind","辨識不善的意行，厭離並防止再犯"]],answer:"mind",why:"身、口、意都要省察，但巴利本在事後處置上有具體區別。"},
      {prompt:"展牌四｜檢查之後，確定這次行為善且無害",material:"MN 61:11.8–10、14.8–10、17.8–10：已做的身口意善行，應歡喜並持續學習善法。",options:[["quit","所有行為都應停止，不論善惡"],["cultivate","繼續培育無害善行，並保持反省"],["guarantee","這證明好人永遠不會遭遇任何傷害"]],answer:"cultivate",why:"省察不是一律停止；正向培育也不保證免除所有外在傷害。"}
    ];
    function story(){
      storyLog.replaceChildren(...path.map(t=>{const p=document.createElement("p");p.className="r83-snapshot-card";p.textContent=t;return p;}));
      storyActions.replaceChildren();
      function choose(id,text,action){const b=document.createElement("button");b.type="button";b.id="s05-story-"+id;b.textContent=text;b.addEventListener("click",action);storyActions.append(b);}
      if(stage===0){
        setMirror("before");storyStatus.textContent="第一面鏡：動手前。還能選擇不轉傳。";
        choose("hold","先停住，不轉傳",()=>{path.push("先問這則訊息會不會傷害別人，決定不轉傳。");prevention=true;stage=3;story();});
        choose("send","先按下轉傳",()=>{path.push("訊息已轉傳；在這個情境中，朋友看到後表示不舒服。");stage=1;story();});
      }else if(stage===1){
        setMirror("during");storyStatus.textContent="第二面鏡：看見朋友的反應，仍可停止擴大傷害。";
        choose("stop","停止轉傳並嘗試撤回",()=>{path.push("停止後續轉傳；已被看到的訊息不一定能收回。");stage=2;story();});
        choose("continue","繼續把話說完",()=>{path.push("更多人看到訊息；朋友在此情境中仍感到受傷。");stage=2;story();});
      }else if(stage===2){
        setMirror("after");storyStatus.textContent="第三面鏡：已發生的事情不能靠假裝沒發生抹除。";
        choose("apologize","承認錯誤、道歉與更正",()=>{path.push("向受影響的人道歉、澄清並承諾避免再犯；不能要求對方立即原諒。");repair=true;stage=3;story();});
        choose("deny","不處理這件事",()=>{path.push("沒有採取補救；後果可能繼續存在。");stage=3;story();});
      }else{
        storyStatus.textContent=prevention&&repair?"兩條路都已經歷：預防與事後修正各有作用，不能互相替代。":"這條故事結束了。重來走另一條路，看看事前與事後能做的事情有何不同。";
        if(prevention&&repair){storyStatus.textContent+=" 接著依原典修復四張展牌。";sourceRepair.show(sourceCases);}
      }
    }
    scenario.querySelector("#s05-story-rewind").addEventListener("click",()=>{sourceRepair.reset();stage=0;path=[];story();});
    story();
    $("#s05-mirror-redo")?.addEventListener("click", () => {
      setMirror("before");
      if (mOut) mOut.textContent = "🔄 重新模擬「換作還沒開口前」：下一次類似的話要講出口前，先照鏡子問一次「會不會傷到自己或朋友？」就能從源頭少一次傷口！";
    });
  })();

  // S06: Two Lifestyle Paths + Live Trail & Backpack Meter
  (() => {
    const badge = $("#s06-path-badge"), pBadge = $("#s06-pack-badge"), out = $("#s06-dir-out");
    const calmTxt = $("#s06-calm-txt"), heavyTxt = $("#s06-heavy-txt");
    const colCalm = $("#s06-col-calm"), colHeavy = $("#s06-col-heavy");
    let currentDirection=null;
    const cases = {
      d1: { calm: true, b: "🚶 旅人腳步：走上左邊清爽森林路", pb: "行囊負擔：輕快（少執著 🌿）", cTxt: "不藏私分享正確知識、讓人少怕少貪，背包越背越輕！", hTxt: "目前無多餘負擔。提醒：這把尺看的是「心情方向」，不猜經書年代。", t: "【不藏私分享正確知識】這條路讓人越走越輕快：不誇大不索求，心裡更安定。" },
      d2: { calm: false, b: "🏋️ 旅人腳步：被拉往右邊背金袋的累人陡坡", pb: "行囊負擔：象徵性增加（貪憂包袱）", cTxt: "這個選擇讓人更擔心、想花錢買安心或更想要好處。", hTxt: "⚠️ 警告：越鼓勵囤積或用恐懼推銷，背上的包袱越重，正偏離減苦方向！", t: "【一直推銷花錢改運法會】只會增加慾望、焦慮和執著，跟經典建議的清減方向正好相反。" },
      d3: { calm: true, b: "🚶 旅人腳步：走在左邊踏實不誇張的小路", pb: "行囊負擔：剛剛好（知足常樂 ✓）", cTxt: "正當工作養家照顧彼此，合情合理又不給人添麻煩！", hTxt: "沒有沉重貪愛。經典反對的是被貪心綁死，不是否定正常謀生。", t: "【認真工作養家、量力幫助人】在家人踏實工作生活完全健康；經典要檢查的是有沒有陷入無止境貪求。" },
      d_counter: { calm: false, b: "⚠️ 小心看走眼的陷阱！", pb: "儀表提醒：外表與書本年代都無法這樣判斷", cTxt: "「看起來很簡樸」不等於心裡沒貪心或沒驕傲！", hTxt: "⚠️ 關鍵警示：不能靠這八個方向去鑑定「哪部佛經是公元前寫的」！", t: "就算有人穿得很破舊、住深山，也不代表他內心真的不貪不氣；而且這八個生活方向只能量「身心健康」，絕對不能拿來鑑定「這部佛經是不是公元前寫的」！" }
    };
    allNodes("[data-dir]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-dir]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const dirKey = b.dataset.dir;
      currentDirection=dirKey;
      const c = cases[dirKey] || cases.d1;
      if (badge) badge.textContent = c.b;
      if (pBadge) pBadge.textContent = c.pb;
      if (calmTxt) calmTxt.textContent = c.cTxt;
      if (heavyTxt) heavyTxt.textContent = c.hTxt;
      colCalm?.classList.toggle("is-active", c.calm);
      colHeavy?.classList.toggle("is-active", !c.calm);
      if (out) {
        out.dataset.tone = (dirKey === "d2" || dirKey === "d_counter") ? "rethink" : "good";
        out.textContent = c.t;
      }
      if (dirKey === "d2" || dirKey === "d_counter") {
        recordTicket(
          "s06-trap",
          "第 06 關・生活方式檢驗",
          "生活檢驗尺可以用來鑑定「古經寫於何時」或只看外表嗎？",
          dirKey === "d2" ? "點選了鼓勵花錢買安心的重包袱路線" : "以為看人穿得樸素或用生活八尺就能猜經書年代",
          "生活方向盤只能看是否少貪少怨，不能拿來測經典寫作年代。",
          c.t
        );
      }
      refreshTrail();
    }));
    const trail=document.createElement("div");trail.className="r83-workbench js-only";
    trail.innerHTML='<strong>把生活決定放進旅途紀錄</strong><p>選擇上方例子再收錄。每個例子只計一次，沒有虛構的業力或心情分數。</p><div id="s06-trail-list" class="r83-order-list"></div><div class="r83-controls"><button type="button" id="s06-trail-add" disabled>收錄這個例子</button><button type="button" id="s06-trail-undo" disabled>取回最後一例</button><button type="button" id="s06-trail-compare" disabled>比較生活與史料判斷</button></div><p id="s06-trail-status" role="status"></p>';
    out?.after(trail);
    const trailKeys=[],trailList=trail.querySelector("#s06-trail-list"),trailStatus=trail.querySelector("#s06-trail-status");
    let trailCompared=false;
    const workshop=$("#s06-directions-workshop"),workshopSelect=$("#s06-workshop-case");
    const directionRecords=Object.fromEntries(allNodes("[data-s06-direction]").map(el=>[el.dataset.s06Direction,{
      group:el.dataset.s06Group,title:el.querySelector("[data-direction-title]").textContent,
      quote:el.querySelector("[data-direction-quote]").textContent,source:el.querySelector("[data-direction-source]"),
      scene:el.querySelector("[data-direction-scene]").textContent,
      actions:Object.fromEntries(["rush","reflect"].map(k=>[k,{label:el.querySelector("[data-direction-choice='"+k+"']").textContent,effect:el.querySelector("[data-direction-effect='"+k+"']").textContent}]))
    }]));
    const triedDirections=new Map(),lastDirection=new Map();
    function doneFor(group){return Object.keys(directionRecords).filter(k=>directionRecords[k].group===group&&triedDirections.get(k)?.size===2);}
    function refreshWorkshop(){
      const key=workshopSelect.value,rec=directionRecords[key],last=lastDirection.get(key);
      if(!rec)return;
      const link=document.createElement("a");link.href=rec.source.href;link.textContent=rec.source.textContent;link.target="_blank";link.rel="noopener noreferrer";
      const quote=document.createElement("code");quote.lang="pi";quote.textContent=rec.quote;
      $("#s06-workshop-source").replaceChildren(link,document.createTextNode(" · "),quote);
      $("#s06-workshop-scene").textContent=rec.scene;
      for(const b of workshop.querySelectorAll("[data-s06-action]")){const k=b.dataset.s06Action;b.textContent=rec.actions[k].label;b.setAttribute("aria-pressed",String(last===k));}
      $("#s06-workshop-effect").textContent=last?"假設後果："+rec.actions[last].effect:"試走一條路，再回到岔路口嘗試另一種。";
      $("#s06-workshop-progress").textContent="本情境 "+(triedDirections.get(key)?.size||0)+"／2 路；八組已完成 "+doneFor("eight").length+"／8，七項已完成 "+doneFor("seven").length+"／7；年代反例 "+(trailCompared?"已比較":"尚未比較")+"。";
      $("#s06-workshop-check").disabled=!(doneFor("eight").length&&doneFor("seven").length&&trailCompared);
    }
    workshopSelect.addEventListener("change",()=>{$("#s06-workshop-result").textContent="";refreshWorkshop();});
    for(const b of workshop.querySelectorAll("[data-s06-action]"))b.addEventListener("click",()=>{
      const k=workshopSelect.value,choice=b.dataset.s06Action,tried=triedDirections.get(k)||new Set();
      tried.add(choice);triedDirections.set(k,tried);lastDirection.set(k,choice);$("#s06-workshop-result").textContent="";refreshWorkshop();
    });
    $("#s06-workshop-check").addEventListener("click",()=>{
      if($("#s06-workshop-check").disabled)return;
      const examples=[doneFor("eight")[0],doneFor("seven")[0]].map(k=>{const rec=directionRecords[k];return rec.title+"："+rec.actions.rush.effect+"／"+rec.actions.reflect.effect;});
      $("#s06-workshop-result").textContent="已完成有限比較："+examples.join("；")+"。AN 8.53 與 AN 7.83 是不同修行方向；不能由生活模擬推論經書年代或證明任何果位。";
      recordSkill("faith","s06","s06-dir");
    });
    function refreshTrail(){
      trailList.replaceChildren(...trailKeys.map(k=>{const p=document.createElement("p");p.className="r83-snapshot-card";p.textContent=cases[k].t;return p;}));
      trail.querySelector("#s06-trail-add").disabled=!currentDirection||trailKeys.includes(currentDirection);
      trail.querySelector("#s06-trail-undo").disabled=!trailKeys.length;
      trail.querySelector("#s06-trail-compare").disabled=!(trailKeys.includes("d_counter")&&(trailKeys.includes("d1")||trailKeys.includes("d3")));
      trailStatus.textContent="已收錄 "+trailKeys.length+" 種情境。請比較一個生活例子與無法推定經書年代的反例。";
    }
    trail.querySelector("#s06-trail-add").addEventListener("click",()=>{if(currentDirection&&!trailKeys.includes(currentDirection)){trailKeys.push(currentDirection);trailCompared=false;}refreshTrail();refreshWorkshop();});
    trail.querySelector("#s06-trail-undo").addEventListener("click",()=>{trailKeys.pop();trailCompared=false;refreshTrail();refreshWorkshop();});
    trail.querySelector("#s06-trail-compare").addEventListener("click",()=>{if(trail.querySelector("#s06-trail-compare").disabled)return;trailCompared=true;trailStatus.textContent="善待他人是倫理及生活方向的問題；經典年代須用文獻與歷史證據判定，不能靠外表或主觀感受。接著完成兩種經文方向的岔路練習。";refreshWorkshop();});
    refreshTrail();refreshWorkshop();
  })();

  // S07: direct manipulation of evidence cards; new evidence never auto-answers.
  (() => {
    const items = {
      t1: { label:"卡片 1：預知樂透", text:"卡片 1｜有人聲稱師父能預知下一期樂透號碼，但沒有公開可核對紀錄。", rec:"belief", why:"這是尚未被公開證據支持的說法，不等於已證實或已證偽。" },
      t2: { label:"卡片 2：藍毘尼阿育王柱", text:"卡片 2｜古代石柱銘文記錄阿育王到訪藍毘尼，並指出這是釋迦牟尼出生地。", rec:"supported", why:"有可查的碑銘與年代；它支持當時已有這項認定，不提供佛陀確切出生日期。" },
      t3: { label:"卡片 3：佛陀出生年日", text:"卡片 3｜佛陀究竟在哪一年、哪一天出生？", rec:"unknown", why:"現存資料不足以判定確切年月日，保留未知是合理結論。" },
      t4: { label:"卡片 4：靜坐研究（模擬）", text:"卡片 4｜朋友說每天靜坐十分鐘能減少焦慮。目前只有朋友轉述。", rec:"belief", why:"朋友的經驗值得聽，但尚不足以確定普遍效果。" }
    };
    let cur="t1", newEvidence=false;
    const solved=new Set(), placed={};
    const card=$("#s07-item-text"), out=$("#s07-result"), sim=$("#s07-sim-evidence");
    const drawers={belief:$("#s07-dr-belief"),supported:$("#s07-dr-supported"),unknown:$("#s07-dr-unknown")};
    const lists={belief:$("#s07-list-belief"),supported:$("#s07-list-supported"),unknown:$("#s07-list-unknown")};
    const expected=()=>cur==="t4"&&newEvidence?"supported":items[cur].rec;
    function render(){
      for(const [cat,el] of Object.entries(lists)){
        if(!el)continue; el.textContent="";
        const ids=Object.keys(placed).filter(id=>placed[id]===cat);
        if(!ids.length)el.textContent="（空）";
        ids.forEach(id=>{
          const chip=document.createElement("span");chip.className="s07-file-chip";chip.textContent=items[id].label;chip.draggable=true;
          chip.addEventListener("dragstart",ev=>{ev.stopPropagation();ev.dataTransfer?.setData("text/plain","dhamma-card:"+id);});
          el.append(chip);
        });
        drawers[cat]?.classList.toggle("is-active",placed[cur]===cat);
      }
      allNodes("[data-epitem]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.epitem===cur)));
      allNodes("[data-epcat]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.epcat===placed[cur])));
      if(card)card.textContent=cur==="t4"&&newEvidence?"卡片 4｜教學模擬：假設一項有對照組的公開研究支持特定參與者焦慮改善；結果仍受樣本與研究方法限制。":items[cur].text;
      if(sim){sim.hidden=cur!=="t4";sim.disabled=newEvidence;sim.textContent=newEvidence?"已收到模擬研究，請親手搬卡":"打開新研究信封（教學模擬）";}
      if($("#s07-sorted-count"))$("#s07-sorted-count").textContent=solved.size+"／4 已收妥";
    }
    function place(cat){
      if(!drawers[cat])return;
      placed[cur]=cat;
      const ok=cat===expected(), finished=ok&&(cur!=="t4"||newEvidence);
      if(finished)solved.add(cur);else solved.delete(cur);
      const why=cur==="t4"&&newEvidence?"模擬的公開研究增加有限支持，不證明對每個人都有效；資料出現後可以更改分類。":items[cur].why;
      if(out){out.dataset.tone=ok?"good":"rethink";out.textContent=(ok?"✓ 放得很對！":"先保留這個選擇，再看看證據：")+why+(cur==="t4"&&!newEvidence?" 現在打開新研究信封。":"");}
      render();
      if(!reducedMotion()&&drawers[cat]?.animate)drawers[cat].animate([{transform:"translateY(-4px)",boxShadow:"0 0 0 3px var(--gold)"},{transform:"translateY(0)",boxShadow:"none"}],{duration:420,easing:"ease-out"});
      if(finished) {
        recordSkill("faith","s07-"+cur,"s07-"+cur);
        if(solved.size===4) {
          recordSkill("check","s07","s07-sort");
          if(out)out.textContent += " 四份資料已比較完成，包含新證據出現後的分類修正。";
        }
      }
      else if(!ok)recordTicket("s07-drawer","第 07 關・三個誠實抽屜",items[cur].text,"放到與現有證據不符的抽屜","分類應依目前證據，而非身分或喜好。",why);
    }
    allNodes("[data-epitem]").forEach(b=>b.addEventListener("click",()=>{cur=b.dataset.epitem;render();if(out){out.dataset.tone="";out.textContent="把手上的卡拖到抽屜；手機也可直接點抽屜。";}}));
    allNodes("[data-epcat]").forEach(b=>b.addEventListener("click",()=>place(b.dataset.epcat)));
    card?.addEventListener("dragstart",ev=>{ev.dataTransfer?.setData("text/plain","dhamma-card:"+cur);card.classList.add("is-dragging");});
    card?.addEventListener("dragend",()=>card.classList.remove("is-dragging"));
    for(const [cat,el] of Object.entries(drawers)){
      if(!el)continue;
      el.tabIndex=0;el.setAttribute("role","button");el.setAttribute("aria-label","放入"+el.querySelector("strong")?.textContent);
      el.addEventListener("click",()=>place(cat));
      el.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();place(cat);}});
      el.addEventListener("dragover",ev=>{ev.preventDefault();el.classList.add("is-drop-target");});
      el.addEventListener("dragleave",()=>el.classList.remove("is-drop-target"));
      el.addEventListener("drop",ev=>{ev.preventDefault();el.classList.remove("is-drop-target");const data=ev.dataTransfer?.getData("text/plain")||"";if(data.startsWith("dhamma-card:")&&Object.hasOwn(items,data.slice(12))){cur=data.slice(12);place(cat);}});
    }
    sim?.addEventListener("click",()=>{if(cur!=="t4"||newEvidence)return;newEvidence=true;solved.delete("t4");render();if(out){out.dataset.tone="";out.textContent="新線索到了！卡片仍留在原抽屜。讀完模擬研究，請親手移到合適的位置。這不是真實臨床試驗。";}});
    $("#s07-reset")?.addEventListener("click",()=>{cur="t1";newEvidence=false;solved.clear();Object.keys(placed).forEach(k=>delete placed[k]);render();if(out){out.dataset.tone="";out.textContent="所有卡片已拿回桌面，可以重新分類。";}});
    render();
  })();

  // S08: Museum Archaeological Epigraphy Magnifier (NO overlays over text; verified Hultzsch/Salomon positions only!)
  (() => {
    const artifacts = {
      lumbini: {
        src: "assets/history/evidence/img01-rummindei-inscription.jpg",
        alt: "1896年印度考古調查局拍攝的藍毘尼阿育王石柱五行婆羅米文石刻近照",
        objDate: "文物年代：約西元前 249 年（阿育王在位第 20 年銘文）",
        photoDate: "影像來源：1896 年 ASI 檔案照（依館藏縮圖縮放檢視，未塗改原字）",
        archive: "https://commons.wikimedia.org/wiki/File:Rummindei_Ashoka_inscription.jpg",
        obs: "五行清晰石刻全圖（文字上方不覆蓋任何標籤遮罩）：共 5 排由左至右書寫的古代婆羅米文。",
        limit: "證據範圍：證實前 3 世紀已認定這裡是釋迦牟尼佛誕生地並獲減稅；沒寫出生哪一年或走七步神話。",
        spots: [
          {
            id: "full", label: "五行全景（100%）", zoom: 1, x: 0, y: 0,
            title: "藍毘尼石柱五整行全景（Hultzsch 1925 轉寫）",
            translit: "第 1–5 行涵蓋國王親訪紀年、誕生地宣告及村落減稅令。",
            plain: "點右側其他按鈕可直接推近第 1 行、第 2 行「釋迦牟尼誕生於此」或第 3–5 行減稅紀錄。"
          },
          {
            id: "line1", label: "第 1 行｜國王第 20 年", zoom: 1.8, x: 10, y: 78,
            title: "第 1 行（上方最整齊那排文字）",
            translit: "devānaṃpiyena piyadasina lājina vīsati-vasābhisitena",
            plain: "意思是「天愛喜見王（阿育王）接受灌頂登基滿二十年時…」——替這通命令提供了明確王室年代基準。"
          },
          {
            id: "line2_budha", label: "第 2 行右側｜「釋迦牟尼佛誕生於此」★", zoom: 2.1, x: -72, y: 38,
            title: "第 2 行中右段關鍵句：hida budhe jāte sakyamunī ti",
            translit: "（左半 atana āgāca mahīyite）｜中右：hida budhe jāte sakyamunī ti",
            plain: "意思是「（國王親自前來禮敬），因為佛陀・釋迦牟尼就誕生在這裡」！這是考古史上最著名的佛陀歷史存在核心刻字之一。"
          },
          {
            id: "line4_tax", label: "第 3–5 行｜立柱與減稅至八分之一", zoom: 1.75, x: 6, y: -56,
            title: "第 3–5 行（下半部三行較鬆散的收尾字行）",
            translit: "luṃmini-gāme ubalike kaṭe aṭha-bhāgiye ca",
            plain: "寫明在「藍毘尼村」豎立石柱並刻石為記，免除原本額外的稅賦與徭役，農業貢稅減輕成只繳八分之一（aṭha-bhāgiye）。"
          }
        ]
      },
      bhabra: {
        src: "assets/history/evidence/img01-bhabra-edict.jpg",
        alt: "1925年Hultzsch《阿育王碑銘》刊印的加爾各答－拜拉特八行石刻拓片（附左側行號 2, 4, 6, 8）",
        objDate: "文物年代：約西元前 3 世紀阿育王刻石",
        photoDate: "影像來源：1925 年 Hultzsch 印刷拓片圖版（頁邊附官方行號 2,4,6,8，未塗改字跡）",
        archive: "https://commons.wikimedia.org/wiki/File:Ashoka_Inscriptions_Calcutta_Bairat_rock_inscription.jpg",
        obs: "拓片共 8 行，圖版左右兩側原本就印著行號「2、4、6、8」方便學者定位。",
        limit: "證據範圍：證實前 3 世紀王室公開推薦七部法門（含第 05 關羅睺羅妄語教誡）給僧俗反覆學習；不證明今日全部尼柯耶已定型。",
        spots: [
          {
            id: "full", label: "完整八行拓片（100%）", zoom: 1, x: 0, y: 0,
            title: "加爾各答－拜拉特全版（八行完整拓印）",
            translit: "頁緣原本印有 2、4、6、8 數字標出偶數行位置，絕非事後人工猜測位置。",
            plain: "國王在這裡列出七段特別值得出家與在家人常聽常思惟的經典名目。"
          },
          {
            id: "line6_rahula", label: "第 5–6 行｜羅睺羅妄語教誡 ★", zoom: 1.7, x: 0, y: -42,
            title: "對齊左緣印刷標號「6」的那一列文字",
            translit: "Lāghulo- / vāde musā-vādaṁ adhigichya bhagavatā Budhena bhāsite",
            plain: "碑文第5–6行有羅睺羅妄語教誡的題旨，支持前3世紀已有相關教法；不直接證明第05關水盆、大象故事或全文字句已定型。"
          }
        ]
      },
      nigali: {
        src: "assets/history/evidence/img01-nigali-sagar.jpg",
        alt: "尼泊爾尼迦利薩格爾斷裂阿育王石柱表面四行婆羅米文實景照片",
        objDate: "文物年代：約西元前 249 年（在位第 14 年擴建・第 20 年刻碑）",
        photoDate: "影像來源：2018 年實地攝影（CC BY 2.0，依網路顯示尺寸縮放）",
        archive: "https://commons.wikimedia.org/wiki/File:Nigali_Sagar_Ashokan_inscription.jpg",
        obs: "石柱表面因橫向裂痕與斜角攝影，呈現四排清楚石刻；右側斜裂部分字跡風化。",
        limit: "證據範圍：證實前 3 世紀已存在對「過去佛（拘那含佛）」佛塔的擴建崇拜；不證明過去佛神話為史實。因石面彎曲磨損，僅提供整體放大檢視而不對單一模糊位置製造假熱點。",
        spots: [
          {
            id: "full", label: "石柱四行全景（100%）", zoom: 1, x: 0, y: 0,
            title: "尼迦利薩格爾四行全碑（2018 實景）",
            translit: "Hultzsch 轉寫涵蓋第 14 年將「拘那含佛（Budhasa Konākamanasa）」佛塔擴大兩倍，第 20 年親至禮拜。",
            plain: "這根柱子告訴我們：兩千兩百多年前的佛教徒已經相信「在釋迦牟尼之前還出現過更早的佛」。"
          },
          {
            id: "closeup", label: "整體局部放大（140%）", zoom: 1.4, x: 0, y: 0,
            title: "整體清晰放大檢視（不猜測個別磨損單字位置）",
            translit: "第 1–4 行橫貫柱身中下段，跨過中央裂痕。",
            plain: "可以自行用上方左右移動鍵細看石材表面鑿刻痕跡；為避免誤導，本展品不替風化邊緣標出未核實單字座標框。"
          }
        ]
      },
      sarnath: {
        src: "assets/history/evidence/img01-sarnath-edict.jpg",
        alt: "1925年印行的鹿野苑阿育王石柱告示拓片，上方破損下方五行清晰",
        objDate: "文物年代：約西元前 3 世紀鹿野苑石柱斷片",
        photoDate: "影像來源：1925 年 Hultzsch 版印拓片（公版圖版）",
        archive: "https://commons.wikimedia.org/wiki/File:Sarnath_pillar_inscription.jpg",
        obs: "上方前 3 行嚴重殘缺，第 4 至第 10 行保存相對清晰（右側留有 4, 6, 8, 10 行號）。",
        limit: "證據範圍：證明國王用行政規定阻止僧團分裂；不能單獨證明後代歷史書記載的第三次結集開會細節。",
        spots: [
          {
            id: "full", label: "完整拓片全覽（100%）", zoom: 1, x: 0, y: 0,
            title: "鹿野苑防分裂敕令拓片",
            translit: "下方完整行段載明任何人不得分裂僧伽，違者需令穿白衣並遷離住處。",
            plain: "呈現古代世俗政權曾親自出手管理出家僧團秩序。"
          },
          {
            id: "closeup", label: "下半完整行段放大（150%）", zoom: 1.5, x: 0, y: -32,
            title: "對焦下半部第 6–10 行文字帶",
            translit: "對應右側印刷行號 6、8、10 一帶的完整官文書寫格式。",
            plain: "這段落記錄王權處理內部紛爭的實際罰則（未對個別殘缺字元做推測性單點標記）。"
          }
        ]
      },
      gandhara: {
        src: "assets/history/evidence/img02-gandhara-bl-or14915.jpg",
        alt: "大英圖書館收藏的約西元一世紀犍陀羅語佉盧文樺樹皮手稿六片殘卷",
        objDate: "文物年代：約西元 1 世紀（研究歸屬多指向法藏部早期書卷）",
        photoDate: "影像來源：大英圖書館 CC0 高清數位典藏縮放版",
        archive: "https://www.loc.gov/item/2018305008/",
        obs: "由左至右並排六片捲曲褐黃色樺樹皮條，上寫從右向左讀的古老佉盧文（Kharoṣṭhī）。",
        limit: "證據範圍：人類目前手邊拿得到實物測年的最古老書寫佛經群之一；但仍晚於歷史佛陀數百年，且僅是局部殘片。",
        spots: [
          {
            id: "full", label: "六片樺皮全景（100%）", zoom: 1, x: 0, y: 0,
            title: "大英圖書館 BL Or. 14915 樺樹皮六段殘卷全圖",
            translit: "佉盧文古文字學與材料斷代（Richard Salomon 等）指向約西元 1 世紀前半葉。",
            plain: "在這些脆弱的兩千歲天然樹皮上，已能看見早期佛教阿含類文本與本生敘事片段。"
          },
          {
            id: "closeup", label: "放大觀察樺皮纖維與墨跡（160%）", zoom: 1.6, x: 0, y: 0,
            title: "放大細看千年樹皮纖維與古老黑墨水（不猜測個別斷簡文字）",
            translit: "本站依據公開目錄呈現整片材質與整體時代意義，不使用 AI 猜讀殘破字跡。",
            plain: "美國國會圖書館亦藏有同類犍陀羅多佛經寫本（因網站設定防自動化擷取未直接抓圖，請點下方藍框連結前往官方典藏頁面）。"
          }
        ]
      }
    };

    let curA = "lumbini", zoom = 1, px = 0, py = 0, activeSpot = "full", showTrace = false;
    const img = $("#viewer-img"), fb = $("#viewer-fallback");
    const objDate = $("#viewer-obj-date"), phoDate = $("#viewer-photo-date");
    const infoObs = $("#viewer-obs"), infoLim = $("#viewer-limit"), zStat = $("#viewer-zoom-status");
    const hotspotsDiv = $("#viewer-hotspots");
    const spTitle = $("#viewer-spot-title"), spTranslit = $("#viewer-spot-translit"), spPlain = $("#viewer-spot-plain");
    const archLink = $("#viewer-archive-link");
    const traceLayer = $("#viewer-trace-layer"), tracePill = $("#viewer-trace-pill"), traceToggle = $("#viewer-toggle-overlay");

    const syncTrace = () => {
      if (traceLayer) traceLayer.hidden = !showTrace;
      if (traceToggle) {
        traceToggle.setAttribute("aria-pressed", String(showTrace));
        traceToggle.textContent = showTrace ? "隱藏轉寫提示標籤（看完整原碑）" : "顯示轉寫提示對照條";
      }
      const a = artifacts[curA];
      const sp = a?.spots?.find(s => s.id === activeSpot) || a?.spots?.[0];
      if (tracePill && sp) tracePill.textContent = sp.translit;
    };

    const applyTransform = () => {
      if (img) img.style.transform = `translate(${px}px, ${py}px) scale(${zoom})`;
      if (zStat) zStat.textContent = "目前縮放：" + Math.round(zoom * 100) + "%" + (zoom === 1 ? "（完整原圖）" : "（局部放大細節）");
      $("#viewer-fullview")?.setAttribute("aria-pressed", String(zoom === 1));
    };

    const selectSpot = (spotId, byUser = false) => {
      const a = artifacts[curA];
      const sp = a.spots.find(s => s.id === spotId) || a.spots[0];
      activeSpot = sp.id;
      zoom = sp.zoom; px = sp.x; py = sp.y;
      if (spTitle) spTitle.textContent = sp.title;
      if (spTranslit) spTranslit.textContent = sp.translit;
      if (spPlain) spPlain.textContent = sp.plain;
      allNodes("#viewer-hotspots button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.spot === activeSpot)));
      applyTransform();
      syncTrace();
      if (byUser) recordSkill("arch", "s08-" + curA, "s08-" + curA + "-" + sp.id);
    };

    const renderArtifact = (byUser = false) => {
      const a = artifacts[curA];
      if (!a || !img) return;
      allNodes("[data-artifact]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.artifact === curA)));
      if (objDate) objDate.textContent = a.objDate;
      if (phoDate) phoDate.textContent = a.photoDate;
      if (infoObs) infoObs.textContent = a.obs;
      if (infoLim) infoLim.textContent = a.limit;
      if (archLink) archLink.href = a.archive;
      if (img.getAttribute("src") !== a.src) {
        img.decoding = "async";
        img.hidden = false;
        if (fb) fb.hidden = true;
        img.alt = a.alt;
        img.src = a.src;
      }
      if (hotspotsDiv) {
        hotspotsDiv.innerHTML = a.spots.map(s =>
          `<button type="button" data-spot="${s.id}" aria-pressed="${s.id === a.spots[0].id}">${s.label}</button>`
        ).join("");
        allNodes("#viewer-hotspots button").forEach(b => b.addEventListener("click", () => selectSpot(b.dataset.spot, true)));
      }
      selectSpot(a.spots[0].id, byUser);
    };

    traceToggle?.addEventListener("click", () => { showTrace = !showTrace; syncTrace(); });
    allNodes("[data-artifact]").forEach(b => b.addEventListener("click", () => { curA = b.dataset.artifact; renderArtifact(true); }));
    $("#viewer-fullview")?.addEventListener("click", () => { zoom = 1; px = 0; py = 0; activeSpot = "full"; applyTransform(); });
    $("#viewer-zoom-in")?.addEventListener("click", () => { zoom = Math.min(2.4, +(zoom + 0.4).toFixed(1)); applyTransform(); });
    $("#viewer-zoom-out")?.addEventListener("click", () => { zoom = Math.max(1, +(zoom - 0.4).toFixed(1)); if (zoom === 1) { px = 0; py = 0; } applyTransform(); });
    $("#viewer-pan-left")?.addEventListener("click", () => { px += 28; applyTransform(); });
    $("#viewer-pan-right")?.addEventListener("click", () => { px -= 28; applyTransform(); });
    renderArtifact();
    const titleCases=allNodes("#s08-title-source-table tbody tr").map(row=>({
      title:row.querySelector("th").textContent,
      summary:row.querySelector("[data-s08-title-summary]").textContent,
      strength:row.dataset.s08TitleStrength,
      links:[...row.querySelectorAll("a")]
    }));
    const artifactClaims={"lumbini":["藍毘尼石柱","前3世紀王室記錄此地為佛陀誕生處，並給予稅務優惠。","因此可確定佛陀出生當年與每個誕生神話。"],"bhabra":["拜拉特碑銘","前3世紀已有七項被推薦的教法題名，包含羅睺羅妄語教誡。","因此現存七部經的每個字都是佛世錄音。"],"nigali":["尼迦利薩格爾石柱","王室擴建拘那含佛塔，反映當時紀念活動。","因此已實驗證明所有過去佛傳記。"],"sarnath":["鹿野苑分裂詔令","王權曾處理僧團分裂與秩序。","因此已證明王權重寫了全部經典。"],"gandhara":["犍陀羅樺皮寫本","存世古寫本能見當時書寫與傳承痕跡。","因此可由單張殘片補寫全部佛世經文。"]};
    const titleDone=new Set();
    const titlePicker=$("#s08-title-case"), titleVerdict=$("#s08-title-verdict"), titleFeedback=$("#s08-title-feedback");
    const judgments=$("#s08-judgments"), pairFields=$("#s08-pair-fields"), pairFeedback=$("#s08-pair-feedback");
    let comparedPair=null;
    function showTitle(){
      const t=titleCases[Number(titlePicker.value)];
      $("#s08-title-evidence").textContent=t.title+"｜"+t.summary;
      const links=$("#s08-title-links");
      links.replaceChildren();
      t.links.forEach((link,i)=>{if(i)links.append(" · ");links.append(link.cloneNode(true));});
      titleVerdict.value="";titleFeedback.textContent="";
    }
    titlePicker.addEventListener("change",showTitle);
    $("#s08-title-check").addEventListener("click",()=>{
      const idx=Number(titlePicker.value), t=titleCases[idx];
      if(titleVerdict.value!==t.strength){titleFeedback.textContent="尚未通過：題名相近不是現存經文唯一或逐字相同的證據。再看這一項的候選及限制。";return;}
      titleDone.add(idx);titleFeedback.textContent="查核正確："+t.summary;
      $("#s08-title-progress").textContent="正確查核題名："+titleDone.size+"／7";
    });
    showTitle();
    function resetPair(){comparedPair=null;judgments.hidden=true;pairFields.replaceChildren();pairFeedback.textContent="";}
    function reviewPair(a,b){
      resetPair();comparedPair=[a,b];judgments.hidden=false;
      comparedPair.forEach((key,i)=>{
        const data=artifactClaims[key],box=document.createElement("div");
        box.className="r83-snapshot-card";
        const label=document.createElement("label");label.htmlFor="s08-pair-"+i;label.textContent=(i?"B｜":"A｜")+data[0];
        const select=document.createElement("select");select.id=label.htmlFor;
        for(const [val,txt] of [["","選擇展牌"],...(i?[["over",data[2]],["bounded",data[1]]]:[["bounded",data[1]],["over",data[2]]])]){
          const opt=document.createElement("option");opt.value=val;opt.textContent=txt;select.append(opt);
        }
        box.append(label,select);pairFields.append(box);
      });
    }
    $("#s08-finish").addEventListener("click",()=>{
      if(!comparedPair||[0,1].some(i=>$("#s08-pair-"+i)?.value!=="bounded")){
        pairFeedback.textContent="兩則展牌都必須在各自文物可支持的證據範圍內。";return;
      }
      if(!["candidate","disputed"].every(k=>[...titleDone].some(i=>titleCases[i].strength===k))){
        pairFeedback.textContent="再正確查核至少一項較強候選與一項爭議題名。";return;
      }
      pairFeedback.textContent="完成：已按兩件不同文物修正展牌，並區分碑銘題名的不同對應強度。";
      recordSkill("arch","s08","s08-compare");
    });
    createSnapshotBench({
      anchor:$("#evidence .play"),id:"s08-snapshot",title:"文物檔案雙欄鑑識桌",
      intro:"選兩件文物並保存。每份檔案同時記錄文物年代、影像年代、實際觀察、證據限制與原始館藏；不是用今天拍的照片直接證明兩千年前每一件事。",
      items:Object.fromEntries(Object.entries(artifacts).map(([k,a])=>[k,{title:a.alt,lines:[a.objDate,a.photoDate,a.obs,a.limit],source:a.archive}])),
      readKey:()=>curA,
      onChange:resetPair,
      onCompare:(a,b)=>{reviewPair(a,b);return "兩份文物的年代、影像與可支持主張不同。即使文物古老，也不代表所有後世故事都已得到考古證實。請繼續修正兩則展牌與碑銘題名。";}
    });
  })();

  // S09: Step-by-Step Unified Sentence Oral Transmission Lab (Allon 2022 PMC8789374 + Wynne 2004)
  (() => {
    const BASE_SENTENCE = "先想想，這件事會不會傷害別人。";
    const modes = {
      whisper: {
        name: "模式一｜一個人悄悄傳話",
        steps: [
          { link: "剛講完原句", badge: "目前字詞對照：原句完整", html: "先想想，這件事會不會傷害別人。", note: "第 1 人講出起始示範句（現代教學模擬，非古經逐字引文）。" },
          { link: "簡化字詞", badge: "字詞變化：略去「這件事」", html: "先想想<del class='diff-del'>，這件事</del>會不會傷到別人。", note: "傳給第 2 人時，單憑個人記憶開始漏掉中間代名詞、用語簡化。" },
          { link: "漏掉關鍵標準", badge: "⚠️ 語意變形：不見「先想想」", html: "<del class='diff-del'>先想想，這件事會不會</del><ins class='diff-ins'>不要</ins>傷害別人。", note: "第 3 人直接簡化成口號「不要傷害別人」，原本要大家主動檢驗反思的條件漏掉了！" },
          { link: "語氣繼續改寫", badge: "字詞擴散：加進日常口頭語", html: "<ins class='diff-ins'>大家平常</ins>不要<ins class='diff-ins'>故意去</ins>傷害別人。", note: "第 4 人照自己的說話習慣重新講一遍，又離原本句型更遠一些。" },
          { link: "意思完全走樣", badge: "❌ 終點結果：核心反思已失落", html: "<ins class='diff-ins'>聽說照自己覺得好的做就好，</ins>別找人麻煩。", note: "到第 5 人，完全變成反過來合理化「只要我喜歡就好」——正像把經典誤傳走樣的耳語效果！" }
        ],
        summary: "【一個人悄悄傳話結果】靠個人記憶一對一轉述，經過幾關容易漏字或變成完全相反的意思！古代僧團傳承不能簡化成這種耳語遊戲，切換「模式二」看看！"
      },
      chorus: {
        name: "模式二｜一大群人定期一起合誦對詞",
        steps: [
          { link: "領誦定調", badge: "目前字詞對照：原句完整", html: "先想想，這件事會不會傷害別人。", note: "第 1 位長老／前輩用固定韻律帶領僧團齊聲定句。" },
          { link: "集體跟念 ✓", badge: "集體背誦穩定 ✓", html: "先想想，這件事會不會傷害別人。", note: "第 2 組幾十個人同時發音對拍，誰忘記或念錯字馬上聽出來！" },
          { link: "漏字被即時揪出 ✓", badge: "⚠️ 第 3 人漏字 → 合誦當場救回！", html: "先想想，<ins class='diff-ins'>這件事（旁人合唱提醒補回✓）</ins>會不會傷害別人。", note: "就像 Alexander Wynne (2004) 指出的合唱團校對效果：有人剛漏掉「這件事」，旁邊同伴立刻用集體聲調幫他拉回來！" },
          { link: "繼續合誦複核 ✓", badge: "核對保持一致 ✓", html: "先想想，這件事會不會傷害別人。", note: "第 4 組定期布薩集會再次互對文句；同時若該團共同採用了一組標準公式，合誦也會一起把該共同異文定型保留下來。" },
          { link: "核心架構穩住 ✓", badge: "✓ 終點結果：重點骨架沒走樣", html: "先想想，這件事會不會傷害別人。", note: "總結（Allon 2022 PMC8789374）：集體合誦可能減少個人記憶誤差，也可能使共同採用的異文穩定流傳；此示範不測量古代傳承錯誤率。" }
        ],
        summary: "【大家一起合誦結果】因為靠群體固定對詞互相牽制，核心原則完整保住了（同時部派共同編定進去的整齊套語也會一起穩固傳承）！"
      },
      translate: {
        name: "模式三｜翻譯成不同國家的語言",
        steps: [
          { link: "示範起點", badge: "現代假設原句", html: BASE_SENTENCE, note: "這是虛構的現代教學句，不是重建的古印度原語。" },
          { link: "假設第一次轉譯", badge: "詞義切角微調", html: "先<ins class='diff-ins'>思察</ins>，此行<del class='diff-del'>會不會傷害別人</del><ins class='diff-ins'>是否損惱他者</ins>。", note: "假設譯者改用另一組詞彙；這不是實際中亞傳播路線的重建。" },
          { link: "模擬文言改寫", badge: "漢字語法節奏化", html: "先<ins class='diff-ins'>自思惟：身口之行</ins>，寧損他不？", note: "這裡模擬文言語法的變化，並非取自真實漢譯佛典。" },
          { link: "另一種假設譯法", badge: "用詞及範圍改變", html: "常<ins class='diff-ins'>自觀察彼所作事</ins>，為損己損他耶？", note: "示範譯法加入了自他兩方面；實際平行經的共同內容須另外核對，不能由此虛構順序。" },
          { link: "現代白話重讀", badge: "詞義隨時代再解讀", html: "「先想想，這件事會不會傷害別人。」（<ins class='diff-ins'>現代人常直覺只當心理課</ins>）", note: "第 5 站到現代讀者面前，雖然核心勸善不害仍在，卻極易帶入現代文化濾鏡去讀古詞！" }
        ],
        summary: "【跨語言翻譯機制】即使沒有人想改經，只要跨過不同語言和文化習慣，字詞邊界與隱含意思就會悄悄位移（Allon 2022 對比巴、漢、犍、藏實例）。"
      },
      expand: {
        name: "模式四｜為教學好背慢慢增補套語",
        steps: [
          { link: "簡短核心", badge: "示範簡短句型", html: "先想想，這件事會不會傷害別人。", note: "這是現代教學用起點，不能假稱歷史上較早。" },
          { link: "套用標準重複格式", badge: "+ 擴充為三業固定套語", html: "先想想，<ins class='diff-ins'>這個身體的舉動、嘴巴說的話、心裡想的事</ins>，會不會傷害別人。", note: "第 2 步加上常見的「身・口・意」公式化套語（Mark Allon 2022 指出定型公式助記憶也讓人把短句撐整齊）。" },
          { link: "補進對稱排比詞", badge: "+ 正反害己害人整齊對照", html: "先想想，身口意這件事，會不會<ins class='diff-ins'>傷害自己、</ins>傷害別人<ins class='diff-ins'>、還同時傷害兩邊</ins>？", note: "第 3 步變成整齊的三重排比句型！很多後人看到句子好對仗就誤以為「這一定最早親口一字不差這樣念」。" },
          { link: "接進法數清單", badge: "+ 模擬教義分類整編", html: "身口意三行不傷害己他，<ins class='diff-ins'>並與經、律、以及後來編定的論典條目互相對讀</ins>。", note: "這是模擬新增分類，不能據此斷定《增壹阿含》28.5 的阿毘曇用語何時形成。" },
          { link: "研究核心結論 ✓", badge: "保守核心與增補並存 ✓", html: "〔核心保留：〕先想想會不會傷害別人＋〔示範整理：整齊排比與分類增補〕", note: "雙重結論缺一不可：團體合誦留住了大架構，但念得超級整齊不代表句句都是最早原本！" }
        ],
        summary: "【集體背誦與局部增補並存】正因為僧團喜歡用標準公式與分類來整理教學，「核心穩定」跟「細節整齊化擴編」往往是一起發生的（PMC8789374）。"
      }
    };
    let curM = "whisper", stepIdx = 0;
    const inspected = new Map(Object.keys(modes).map(k => [k, new Set()]));
    let relayProgress = null;
    let fragment = "", archive = "", deskDone = false;
    const variant = "先想想，這件事會不會故意傷害別人。";
    const fragments = {command:"不要",reflection:"先想想，這件事會不會",permission:"只要自己喜歡就可以"};
    const deskReady = () => inspected.get("whisper").size === 5 && inspected.get("chorus").size === 5 && !$("#s09-compare-box")?.hidden;
    function renderDesk() {
      const desk = $("#s09-desk");
      if (!desk) return;
      desk.hidden = !deskReady();
      const assembled = (fragments[fragment] || fragments.command) + "傷害別人。";
      $("#s09-assembled").textContent = "甲本修復稿：" + assembled;
      $("#s09-archive-out").textContent = archive === "overwrite" ? "甲本：" + variant + "｜乙本：原甲本內容已被覆蓋" : archive === "separate" ? "甲本：" + assembled + "｜乙本：" + variant : "尚未決定如何保存兩本。";
      allNodes("[data-s09-fragment]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.s09Fragment === fragment)));
      allNodes("[data-s09-archive]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.s09Archive === archive)));
      if (deskDone) $("#s09-desk-status").textContent = "已修復並分存兩種讀法。這只是示範句的復原，不是判定古經原貌。";
    }
    function updateRelayProgress() {
      inspected.get(curM).add(stepIdx);
      if (relayProgress) relayProgress.textContent = "已查看傳話紀錄：耳語 " + inspected.get("whisper").size + "／5、合誦 " + inspected.get("chorus").size + "／5。兩種都讀完，再打開終點比較，進入修復桌。";
      renderDesk();
    }
    const pill = $("#s09-mode-pill"), diffBadge = $("#s09-diff-badge");
    const sentBox = $("#s09-heard-sentence"), diffView = $("#s09-diff-view"), noteBox = $("#s09-step-note"), out = $("#s09-out");
    const persons = allNodes(".relay-person");

    const renderRelay = () => {
      const m = modes[curM], s = m.steps[stepIdx];
      updateRelayProgress();
      allNodes("[data-txmode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.txmode === curM)));
      if (pill) pill.textContent = `${m.name}（目前：第 ${stepIdx + 1}／5 人）`;
      if (diffBadge) diffBadge.textContent = s.badge;
      if (sentBox) sentBox.innerHTML = `第 ${stepIdx + 1} 站記憶：<span style="font-weight:750">${s.html}</span>`;
      if (diffView) {
        diffView.textContent = "";
        const bLbl = document.createElement("strong");
        bLbl.textContent = "起點原句對照：";
        diffView.append(bLbl, document.createTextNode(BASE_SENTENCE + " ｜ 本站變化：" + s.link));
      }
      if (noteBox) noteBox.textContent = s.note;
      if (out) out.textContent = stepIdx >= 4 ? m.summary : s.note;
      persons.forEach((el, i) => {
        el.classList.toggle("is-current", i === stepIdx);
        el.classList.toggle("is-visited", i <= stepIdx);
        el.setAttribute("aria-pressed", String(i === stepIdx));
        const stEl = $("#s09-st-" + i);
        if (stEl) stEl.textContent = i <= stepIdx ? m.steps[i].link : "還沒輪到";
      });
      const prevBtn = $("#s09-prev-person");
      if (prevBtn) prevBtn.disabled = stepIdx <= 0;
      const nextBtn = $("#s09-next-person");
      if (nextBtn) {
        nextBtn.disabled = stepIdx >= 4;
        nextBtn.textContent = stepIdx >= 4 ? "已傳到終點第 5 人 ✓" : "傳給下一個人 →";
      }
    };
    allNodes("[data-txmode]").forEach(b => b.addEventListener("click", () => { curM = b.dataset.txmode; stepIdx = 0; renderRelay(); }));
    persons.forEach(pEl => pEl.addEventListener("click", () => { stepIdx = Number(pEl.dataset.ridx) || 0; renderRelay(); }));
    $("#s09-prev-person")?.addEventListener("click", () => {
      if (stepIdx > 0) { stepIdx--; renderRelay(); }
    });
    $("#s09-next-person")?.addEventListener("click", () => {
      if (stepIdx < 4) { stepIdx++; renderRelay(); }
    });
    $("#s09-reset")?.addEventListener("click", () => {
      inspected.forEach(s => s.clear()); curM = "whisper"; stepIdx = 0;
      fragment = ""; archive = ""; deskDone = false;
      $("#s09-compare-box").hidden = true;
      $("#s09-compare-btn").setAttribute("aria-pressed", "false");
      $("#s09-desk-status").textContent = "請先修復殘句，再決定如何保存異文。";
      renderRelay();
    });
    $("#s09-compare-btn")?.addEventListener("click", e => {
      const box = $("#s09-compare-box");
      if (!box) return;
      const show = box.hidden;
      box.hidden = !show;
      e.currentTarget.setAttribute("aria-pressed", String(show));
      renderDesk();
    });
    allNodes("[data-s09-fragment]").forEach(b => b.addEventListener("click", () => {
      if (!deskReady()) return;
      fragment = b.dataset.s09Fragment; deskDone = false;
      $("#s09-desk-status").textContent = "已更換片段；請檢查修復結果。";
      renderDesk();
    }));
    allNodes("[data-s09-archive]").forEach(b => b.addEventListener("click", () => {
      if (!deskReady()) return;
      archive = b.dataset.s09Archive; deskDone = false;
      $("#s09-desk-status").textContent = "已調整保存方式；可再修改。";
      renderDesk();
    }));
    $("#s09-submit")?.addEventListener("click", () => {
      if (!deskReady()) return;
      if (fragment !== "reflection") {
        $("#s09-desk-status").textContent = "尚未復原：請用兩條傳話紀錄的共同起點，找回先反思是否傷人的問題，而不是改成命令或許可。";
        return;
      }
      if (archive !== "separate") {
        $("#s09-desk-status").textContent = "尚未完成保存：若用乙本覆蓋甲本，就失去比較兩種讀法的機會。請分開保存。";
        return;
      }
      deskDone = true;
      recordSkill("text", "s09", "s09-relay");
      if (relayProgress) relayProgress.textContent = "比較線索已取得：修復殘句、保留異文；集體一致不能單獨證明原文。";
      renderDesk();
    });
    if (out) {
      relayProgress = document.createElement("p");
      relayProgress.id = "s09-inspected";
      relayProgress.className = "r83-progress js-only";
      relayProgress.setAttribute("role", "status");
      out.after(relayProgress);
    }
    renderRelay();
  })();

  // Shared inside-viewport map zoom & pan controller (R8.1 S10/S12/S17/S20)
  function createMapZoomController(key, baseW, baseH) {
    const svg = document.getElementById(`${key}-atlas-svg`);
    let zoom = 1, focusX = baseW / 2, focusY = baseH / 2;
    let panX = 0, panY = 0;

    const readableLabels = () => {
      if (!svg || svg.getBoundingClientRect().width <= 0) return;
      svg.querySelectorAll(".map-label").forEach(label => {
        const matrix = label.getScreenCTM();
        const scale = matrix ? Math.hypot(matrix.c, matrix.d) : 0;
        const px = parseFloat(getComputedStyle(label).fontSize) * scale;
        label.classList.toggle("label-too-small", !Number.isFinite(px) || px < 16);
      });
    };
    const applyViewBox = () => {
      if (!svg) return;
      const w = baseW / zoom, h = baseH / zoom;
      if (zoom <= 1) {
        svg.setAttribute("viewBox", `0 0 ${baseW} ${baseH}`);
        svg.classList.remove("is-zoomed");
        panX = 0; panY = 0;
      } else {
        const vx = Math.max(0, Math.min(baseW - w, focusX - w / 2 + panX));
        const vy = Math.max(0, Math.min(baseH - h, focusY - h / 2 + panY));
        svg.setAttribute("viewBox", `${vx.toFixed(1)} ${vy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
        svg.classList.add("is-zoomed");
      }
      allNodes(`[data-mapzoom^="${key}:"]`).forEach(btn => {
        const z = Number(btn.dataset.mapzoom.split(":")[1]);
        btn.setAttribute("aria-pressed", String(z === zoom));
      });
      readableLabels();
    };

    allNodes(`[data-mapzoom^="${key}:"]`).forEach(btn => btn.addEventListener("click", () => {
      zoom = Number(btn.dataset.mapzoom.split(":")[1]) || 1;
      panX = 0; panY = 0;
      applyViewBox();
    }));

    allNodes(`[data-mappan-reset="${key}"]`).forEach(btn => btn.addEventListener("click", () => {
      zoom = 1; panX = 0; panY = 0; focusX = baseW / 2; focusY = baseH / 2;
      applyViewBox();
    }));

    allNodes(`[data-maplabels="${key}"]`).forEach(btn => btn.addEventListener("click", () => {
      if (!svg) return;
      const showAll = svg.classList.toggle("show-all-labels");
      btn.setAttribute("aria-pressed", String(showAll));
      btn.textContent = showAll ? "收起圖面標籤" : "顯示圖面標籤";
      readableLabels();
    }));

    if (svg) {
      if (typeof ResizeObserver !== "undefined") new ResizeObserver(readableLabels).observe(svg);
      readableLabels();
      let dragging = false, startX = 0, startY = 0, origPanX = 0, origPanY = 0;
      svg.addEventListener("pointerdown", ev => {
        if (zoom <= 1 || ev.target?.closest?.(".map-pin")) return;
        dragging = true; startX = ev.clientX; startY = ev.clientY; origPanX = panX; origPanY = panY;
        try { svg.setPointerCapture(ev.pointerId); } catch {}
      });
      svg.addEventListener("pointermove", ev => {
        if (!dragging) return;
        const rect = svg.getBoundingClientRect();
        if (!rect.width) return;
        const scaleX = (baseW / zoom) / rect.width;
        const scaleY = (baseH / zoom) / Math.max(1, rect.height);
        panX = origPanX - (ev.clientX - startX) * scaleX;
        panY = origPanY - (ev.clientY - startY) * scaleY;
        applyViewBox();
      });
      const endDrag = () => { dragging = false; };
      svg.addEventListener("pointerup", endDrag);
      svg.addEventListener("pointercancel", endDrag);
    }

    return {
      setFocus(cx, cy) { focusX = cx; focusY = cy; panX = 0; panY = 0; applyViewBox(); },
      setZoom(z) { zoom = z; panX = 0; panY = 0; applyViewBox(); },
      reset() { zoom = 1; panX = 0; panY = 0; focusX = baseW / 2; focusY = baseH / 2; applyViewBox(); }
    };
  }


  // A shared, reversible two-slot comparison tool. Only an explicit capture copies
  // the selected record; changing a source selection does not mutate pinned evidence.
  function createSnapshotBench({ anchor, id, title, intro, items, readKey, onCompare, onChange }) {
    if (!anchor) return;
    const panel = document.createElement("section");
    panel.className = "r83-workbench js-only";
    panel.setAttribute("aria-labelledby", id + "-title");
    const heading = document.createElement("h3");
    heading.id = id + "-title"; heading.textContent = title;
    const instruction = document.createElement("p");
    instruction.textContent = intro;
    const grid = document.createElement("div"); grid.className = "r83-snapshot-grid";
    const controls = document.createElement("div"); controls.className = "r83-controls";
    const status = document.createElement("p"); status.id = id + "-status"; status.setAttribute("role", "status");
    const slots = [null, null];
    const button = (suffix, text, action) => {
      const b = document.createElement("button"); b.type = "button"; b.id = id + "-" + suffix; b.textContent = text;
      b.addEventListener("click", action); controls.append(b); return b;
    };
    const capture = (side) => {
      const key = readKey();
      if (!Object.hasOwn(items, key)) { status.textContent = "請先選擇一份資料，再保存。"; return; }
      if (slots[1-side] === key) { status.textContent = "另一格已保存同一筆資料，請選一份不同的材料。"; return; }
      slots[side] = key;
      render("已將目前資料保存到 " + (side ? "B" : "A") + "；原本的選取可繼續改變。");
    };
    button("a","保存在 A",() => capture(0));
    button("b","保存在 B",() => capture(1));
    button("swap","交換 A／B",() => { slots.reverse(); render("已交換兩份資料的位置。"); });
    button("clear","清空比較盤",() => { slots[0] = slots[1] = null; render("兩格已清空。"); });
    const compare = button("compare","比較兩份資料",() => {
      if (slots.some(k => k === null)) return;
      status.textContent = onCompare(slots[0], slots[1], items[slots[0]], items[slots[1]]);
    });
    function render(message) {
      grid.replaceChildren(...slots.map((key,i) => {
        const card = document.createElement("div");
        card.className = "r83-snapshot-card"; card.id = id + "-slot-" + (i ? "b" : "a");
        const h = document.createElement("strong"); h.textContent = (i ? "B｜" : "A｜") + (key === null ? "等待保存" : items[key].title); card.append(h);
        if (key !== null) for (const line of items[key].lines) {
          const p = document.createElement("p"); p.textContent = line; card.append(p);
        }
        if (key !== null && items[key].source) {
          const a=document.createElement("a"); a.href=items[key].source; a.textContent="查閱該文物來源"; a.target="_blank"; a.rel="noopener noreferrer"; card.append(a);
        }
        return card;
      }));
      compare.disabled = slots.some(k => k === null);
      status.textContent = message;
      onChange?.();
    }
    panel.append(heading,instruction,controls,grid,status);
    anchor.after(panel);
    render("先選一筆資料，存入 A；再選不同資料存入 B。");
  }

  // S10: Event-Driven Natural Earth Map Explorer (Distinct places, documented routes ONLY, clickable pins, mobile zoom & readout)
  (() => {
    const s10Map = createMapZoomController("s10", 800, 500);
    const pts = {
      lumbini: [198, 205.9], magadha: [215.3, 228.3], gandhara: [88.6, 133.2],
      anuradhapura: [171.2, 418.8], bhutan: [259.3, 204.6], samye: [274.4, 185.2],
      dunhuang: [303.8, 65.1], mandalay: [317.1, 267.1], ayutthaya: [358.7, 351.6],
      changan: [436.7, 130.4], nanjing: [528.4, 154.9], taipei: [554, 232.9], kyoto: [686.2, 122.1]
    };
    const pinDetails = {
      lumbini: { name: "藍毘尼（尼泊爾南部）", txt: "藍毘尼（尼泊爾南部）：約前 249 年阿育王立柱銘文直接點名為「釋迦牟尼佛出生地」。限度：無當年確切生日年份檔案。", href: "./history-research.html#ashoka-inscriptions" },
      magadha: { name: "摩揭陀／那爛陀", txt: "摩揭陀（前 5 世紀王舍城等沙門活動帶）vs 那爛陀（西元 5–12 世紀磚造大寺遺址）：地理位置相近但時期差近千年！", href: "./history-research.html#chronology" },
      gandhara: { name: "大犍陀羅", txt: "大犍陀羅地區（巴基斯坦／阿富汗北部一帶）：保存西元前 1 世紀至後數世紀最早可測年樺樹皮佛經實物（含 Split 大乘般若殘卷）。", href: "./history-research.html#ashoka-inscriptions" },
      anuradhapura: { name: "斯里蘭卡（阿努拉德普勒／康提）", txt: "斯里蘭卡（早期阿努拉德普勒大寺／無畏山／祇陀林 → 18 世紀康提王國）：早期保存完整巴利三藏；經歷 1165 年統合與 1753 年康提王朝跨海請泰國重新授戒。", href: "./history-research.html#theravada-history" },
      bhutan: { name: "不丹王國", txt: "不丹王國（2022／2025 年）：由不丹官方與尼眾基金會主辦大型比丘尼授戒（2025 年 11 月公布來自 14 國共 265 位）。絕不用西藏桑耶寺替代此地標！", href: "./history-research.html#bhikkhuni-history" },
      samye: { name: "西藏桑耶寺", txt: "西藏桑耶寺（約 779 年吐蕃赤松德贊王室建立）：印度論典與密續系統傳入雪域的重要歷史起點。", href: "./history-research.html#tibetan-lineages" },
      dunhuang: { name: "敦煌莫高窟", txt: "敦煌莫高窟藏經洞：保存九至十世紀以前唐代禪宗《壇經》早本與眾多漢藏寫本，與後代印本差很大。", href: "./history-research.html#flower-sermon" },
      mandalay: { name: "緬甸曼德勒", txt: "緬甸曼德勒固都陶碑林：1860–1868 年敏東王刻成 729 塊大理石巴利三藏經碑（另加 1 塊建碑記事碑）。", href: "./history-research.html#theravada-history" },
      ayutthaya: { name: "泰國阿瑜陀耶", txt: "泰國阿瑜陀耶：1753 年應斯里蘭卡國王邀請派僧團搭船跨海重建失斷的比丘受戒脈絡（暹羅派）。", href: "./history-research.html#theravada-history" },
      changan: { name: "長安（西安）", txt: "長安（西安）：四至七世紀鳩摩羅什、玄奘等大型國家譯場中心，翻出大量阿含與大乘典籍。", href: "./history-research.html#heart-sutra-origin" },
      nanjing: { name: "建康（南京）", txt: "建康（南京）：《比丘尼傳》僧果傳記429／433年尼眾抵達；慧果傳記432年五人重受，寶賢傳記434年南林寺重受。抵達與重受不可混為同日，三傳同出一部後世僧傳。", href: "./history-research.html#c20-002" },
      taipei: { name: "臺灣現場", txt: "臺灣現場：經歷清代民俗交融、1895–1945 日治轉折與戰後人間佛教教育醫療發展（佛光山創於 1967；慈濟 2011 實景照）。", href: "./history-research.html#buddhist-modernism" },
      kyoto: { name: "日本京都", txt: "日本京都等處：13 世紀親鸞開創成家先例、江戶檀家制與 1872 年撤除僧侶婚食刑禁，與東南亞無單一共同連線。", href: "./history-research.html#japan-institutions" }
    };
    const periods = [
      { time: "西元前 600–400 年", title: "北印恆河流域｜歷史上的佛陀誕生與教學", active: ["lumbini", "magadha"], p1: pts.lumbini, p2: pts.magadha, routes: [], meta: "地點：藍毘尼・摩揭陀｜證據：後世碑銘地名與阿含/尼柯耶共有核心｜不確定性：確切生卒年無當代文件", note: "確定有位喬達摩在北印度教導離苦方法；但當時無文字存世，生卒年份至今在研究界仍有長短紀年之爭。" },
      { time: "西元前 400–300 年", title: "摩揭陀一帶｜僧團集體背誦與早期分家", active: ["magadha"], p1: pts.magadha, routes: [], meta: "地點：摩揭陀王舍城一帶｜人物/物件：早年出家僧團合誦｜不確定性：各派對第一次結集及根本分裂原因說法彼此不同", note: "各組靠合誦維持結構並出現規矩討論；此時摩揭陀是前 5–4 世紀聚落帶，不可誤混為千年後的那爛陀磚造大學。" },
      { time: "西元前 268–232 年左右", title: "孔雀帝國境內至斯里蘭卡交流｜阿育王石柱實證", active: ["lumbini", "anuradhapura"], p1: pts.lumbini, p2: pts.anuradhapura, routes: [], meta: "地點：藍毘尼（石柱）・斯里蘭卡（編年史傳承）｜實證：阿育王碑銘｜不確定性：斯里蘭卡早期使者年代多仰賴後出編年史；石柱沒有航線記錄", note: "石柱記阿育王紀念佛陀生處；斯里蘭卡使團事蹟主要見後出的編年傳統。兩者不能拼成已知航線，本期不畫路線。" },
      { time: "西元前 300–100 年", title: "北印各地與海島｜區域分化並存在先於單一書本前", active: ["magadha", "gandhara", "anuradhapura"], p1: pts.gandhara, p2: pts.anuradhapura, routes: [], meta: "地點：印度多區、犍陀羅、斯里蘭卡並行｜物件：口傳各部派｜不確定性：十八部名單在各家書本互相矛盾，不畫偽造直連箭頭", note: "各地距離遠又以口傳為主，逐漸分出不同部派（此時並行分頭演變，彼此並非單向一條線接棒）。" },
      { time: "西元前 100–西元 200 年", title: "大犍陀羅｜人類手邊最古老的實物寫本出現了！", active: ["gandhara", "magadha"], p1: pts.gandhara, p2: pts.magadha, routes: [], meta: "地點：大犍陀羅｜實證：BL Or.14915、LOC 2018305008、Split 般若樺皮校準值74 CE（兩段區間見S13）｜不確定性：早期寫本仍晚於佛陀數百年", note: "科學測年顯示早期大乘般若殘卷與阿含同在此乾燥西北地區保存下來（濕熱南亞同時期貝葉多半已腐毀）。" },
      { time: "西元 100–500 年", title: "印度・斯里蘭卡・長安｜多語言翻譯與大哲學書並行", active: ["gandhara", "dunhuang", "changan", "anuradhapura"], p1: pts.changan, p2: pts.anuradhapura, routes: [{ d: `M${pts.gandhara[0]} ${pts.gandhara[1]} Q195 62 ${pts.dunhuang[0]} ${pts.dunhuang[1]} Q370 92 ${pts.changan[0]} ${pts.changan[1]}`, col: "#E9C47F" }], meta: "地點：西域絲路→長安（羅什譯經）、斯里蘭卡並進｜證據：漢譯藏經與巴利註釋｜不確定性：中亞許多原語寫本僅存殘片", note: "絲路將不同西北印度部派的阿含經與大乘經典帶進長安譯場；同一時期斯里蘭卡也完成大部頭巴利註釋書，彼此獨立進行。" },
      { time: "西元 429–664 年", title: "五世紀南京抵達／重受記載・629–664 玄奘取經譯場", active: ["anuradhapura", "nanjing", "changan"], p1: pts.nanjing, p2: pts.anuradhapura, routes: [], meta: "地點：五世紀斯里蘭卡與南京；七世紀玄奘與長安｜未核實際航線，兩事件不能連成師承路徑", note: "《比丘尼傳》記429／433年尼眾抵達、432／434年不同重受記載；未核確切航線與逐代師承。兩百餘年後的唐初，玄奘赴印度取經並於長安主持國家譯場（譯《心經》T251 等），兩事年代不同。" },
      { time: "西元 779–1036 年", title: "西藏桑耶寺與唐宋中原｜吐蕃建寺、敦煌藏經與宋版印刷", active: ["samye", "dunhuang", "changan"], p1: pts.samye, p2: pts.dunhuang, routes: [{ d: `M${pts.magadha[0]} ${pts.magadha[1]} Q246 196 ${pts.samye[0]} ${pts.samye[1]}`, col: "#F4A79B" }], meta: "地點：吐蕃桑耶寺（約 779）、敦煌古寫本、開封《開寶藏》｜實證：桑耶寺碑、敦煌遺書與宋代書目", note: "西藏由王室邀請印度師長建桑耶寺譯經（橘點）；同時期中國經歷滅佛後，北宋刻成木板大藏經（綠點），北印與中原並行推進。" },
      { time: "西元 1000–1300 年", title: "斯里蘭卡統合與北印那爛陀衰退｜兩地反差同時發生", active: ["magadha", "anuradhapura"], p1: pts.magadha, p2: pts.anuradhapura, routes: [], meta: "地點：北印那爛陀／超戒寺遺址 vs 斯里蘭卡三寺統合｜注意：已過千年不再視同早年王舍城｜不確定性：那爛陀衰退涵蓋七股因素", note: "北印那爛陀磚造大寺因戰火與疏離百姓而沒落；幾乎同世紀斯里蘭卡王權卻統合三座大寺建立強勢大寺機構——兩地各有歷史邏輯，互不相連。" },
      { time: "西元 1200–1600 年", title: "東南亞跟日本｜各自在地深耕定型（絕非同一條傳播線！）", active: ["ayutthaya", "kyoto"], p1: pts.ayutthaya, p2: pts.kyoto, routes: [], meta: "地點：東南亞王室上座部 vs 日本京都親鸞／諸宗派｜⚠️ 故意不畫連接線：兩地各自發展，無單線承接證據！", note: "東南亞確立巴利語傳統的同時，日本也正長出淨土真宗等在地制度。因為兩地沒有直接制度承接路線，本圖刻意維持兩個獨立光點而不連成偽路線！" },
      { time: "西元 1753–1872 年", title: "1753 泰國赴康提跨海受戒・1868 緬甸刻經・1872 日本解禁", active: ["ayutthaya", "anuradhapura", "mandalay", "kyoto"], p1: pts.ayutthaya, p2: pts.anuradhapura, routes: [{ d: `M${pts.ayutthaya[0]} ${pts.ayutthaya[1]} Q282 405 ${pts.anuradhapura[0]} ${pts.anuradhapura[1]}`, col: "#A5E0C7" }], meta: "聚焦連線：僅 1753 泰國阿瑜陀耶→斯里蘭卡康提王國有真實跨海授戒文獻（橘線起→綠點終）；緬甸刻 729 碑與日本解禁僅作同世紀獨立點位", note: "1753 年斯里蘭卡康提王國（Kandy）因比丘斷缺請泰國阿瑜陀耶高僧跨海重建戒脈；下個世紀緬甸王刻完 729 塊大理石碑、日本明治政府取消僧侶婚食刑罰。" },
      { time: "西元 1900 年至今", title: "現代臺灣與不丹（2022／2025）｜百年轉型與當代女性受戒", active: ["taipei", "bhutan"], p1: pts.bhutan, p2: pts.taipei, routes: [], meta: "地點：不丹（2022 授 144 位、2025 公布來自 14 國 265 位；準確定位不丹座標）& 臺灣百年｜不畫單向箭頭", note: "近現代佛教轉向公共醫療與教育；同時 2022／2025 年不丹舉辦跨國大型比丘尼授戒（本版地圖已精確標在真實不丹位置，不再借用桑耶寺！）。" }
    ];

    const slider = $("#s10-slider"), prev = $("#s10-prev"), next = $("#s10-next"), playBtn = $("#s10-autoplay"), lblToggle = $("#s10-labels-toggle");
    const outTime = $("#s10-time"), outTitle = $("#s10-title"), outInfo = $("#s10-info"), outMeta = $("#s10-meta-line");
    const dot = $("#s10-map-dot"), dot2 = $("#s10-map-dot2"), ring = $("#s10-map-ring"), dynRoutes = $("#s10-dynamic-routes");
    const svg = $("#s10-atlas-svg"), pinBody = $("#s10-pin-body"), pinLink = $("#s10-pin-link"), readout = $("#s10-active-readout");
    let idx = 0, timer = null;

    stopS10Auto = () => {
      if (timer) { clearInterval(timer); timer = null; }
      if (playBtn) { playBtn.setAttribute("aria-pressed", "false"); playBtn.textContent = "▶ 沿時間軸播放"; }
    };

    const showPinInfo = (k) => {
      const pd = pinDetails[k];
      if (!pd) return;
      allNodes("#history .map-place-chip[data-pin]").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.pin === k)));
      if (pinBody) pinBody.textContent = pd.txt;
      if (pinLink) pinLink.href = pd.href;
      if (readout) readout.innerHTML = `<strong>目前地圖焦點：${pd.name}</strong>｜${pd.txt}（現代海岸線底圖，無直證者不連線）`;
      if (pts[k]) s10Map.setFocus(pts[k][0], pts[k][1]);
    };

    const render = () => {
      const e = periods[idx];
      if (!e) return;
      if (slider) slider.value = String(idx);
      if (outTime) outTime.textContent = e.time + "（第 " + (idx + 1) + "／12 站）";
      if (outTitle) outTitle.textContent = e.title;
      if (outInfo) outInfo.textContent = e.note;
      if (outMeta) outMeta.textContent = e.meta;
      if (dot) { dot.setAttribute("cx", String(e.p1[0])); dot.setAttribute("cy", String(e.p1[1])); }
      if (ring) { ring.setAttribute("cx", String(e.p1[0])); ring.setAttribute("cy", String(e.p1[1])); }
      if (dot2) {
        if (e.p2) { dot2.setAttribute("cx", String(e.p2[0])); dot2.setAttribute("cy", String(e.p2[1])); dot2.setAttribute("opacity", "1"); }
        else dot2.setAttribute("opacity", "0");
      }
      if (dynRoutes) {
        dynRoutes.innerHTML = e.routes.map(r =>
          `<path d="${r.d}" fill="none" stroke="${r.col}" stroke-opacity="0.92" stroke-width="3.5" stroke-dasharray="8 5"/>`
        ).join("");
      }
      allNodes("#s10-atlas-svg .map-pin").forEach(g => {
        const isAct = e.active.includes(g.dataset.pin);
        g.classList.toggle("is-active-pin", isAct);
      });
      if (prev) prev.disabled = idx <= 0;
      if (next) next.disabled = idx >= periods.length - 1;
      allNodes("[data-era]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.era) === idx)));
      showPinInfo(e.active[0]);
    };

    allNodes("#s10-atlas-svg .map-pin").forEach(g => {
      const handle = () => showPinInfo(g.dataset.pin);
      g.addEventListener("click", handle);
      g.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); handle(); } });
    });
    allNodes("#history .map-place-chip[data-pin]").forEach(c => {
      c.addEventListener("click", () => showPinInfo(c.dataset.pin));
    });
    lblToggle?.addEventListener("click", () => {
      if (!svg) return;
      const showAll = svg.classList.toggle("show-all-labels");
      lblToggle.setAttribute("aria-pressed", String(showAll));
      lblToggle.textContent = showAll ? "收起非當期地名（手機版）" : "顯示圖面全部地名";
    });
    slider?.addEventListener("input", () => { stopS10Auto(); idx = Number(slider.value); render(); });
    prev?.addEventListener("click", () => { stopS10Auto(); if (idx > 0) { idx--; render(); } });
    next?.addEventListener("click", () => { stopS10Auto(); if (idx < periods.length - 1) { idx++; render(); } });
    allNodes("[data-era]").forEach(b => b.addEventListener("click", () => { stopS10Auto(); idx = Number(b.dataset.era); render(); }));
    playBtn?.addEventListener("click", () => {
      if (timer) { stopS10Auto(); return; }
      if (reducedMotion()) { idx = (idx + 1) % periods.length; render(); return; }
      playBtn.setAttribute("aria-pressed", "true");
      playBtn.textContent = "⏸ 暫停播放";
      timer = setInterval(() => {
        idx = (idx + 1) % periods.length;
        render();
        if (idx === periods.length - 1) stopS10Auto();
      }, 2400);
    });
    render();
    const challenge = document.createElement("div");
    challenge.className = "r83-workbench js-only";
    challenge.hidden = true;
    challenge.setAttribute("role", "region");
    challenge.setAttribute("aria-labelledby", "s10-case-title");
    challenge.innerHTML = '<h3 id="s10-case-title">修復歷史展館的兩塊錯誤展牌</h3><p id="s10-case-pair" class="note"></p><p>館員打算把石柱、結集故事、地圖線當成同一份證據。先找對材料，再替地圖刪除無直接路線證據的連線。</p><div class="r83-snapshot-grid"><div class="r83-snapshot-card"><strong>材料甲：王權命令</strong><p>鹿野苑碑銘 D–H：破僧者穿白衣、住非僧居處。</p><a href="https://polyglotta.uio.no/index.php?page=fulltext&amp;vid=377&amp;view=fulltext" target="_blank" rel="noopener noreferrer">查碑銘校錄</a></div><div class="r83-snapshot-card"><strong>材料乙：結集故事</strong><p>Kd21 與四分律：大迦葉問優波離戒律起因；不是當年會議錄。</p><a href="https://suttacentral.net/pli-tv-kd21" target="_blank" rel="noopener noreferrer">查巴利律</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T1428" target="_blank" rel="noopener noreferrer">查四分律 T1428</a></div></div><p><label for="s10-case-source">展牌一：要證明前3世紀王權曾命令處置破僧，應保存哪份材料？</label></p><select id="s10-case-source"><option value="">請選擇</option><option value="council">乙：把結集故事當王權現場公文</option><option value="edict">甲：石刻政令，但不能證明執行或會議細節</option></select><p><label for="s10-case-route">展牌二：石柱與後代使團傳統能否拼成精確航線？</label></p><select id="s10-case-route"><option value="">請選擇</option><option value="draw">直接畫確定路線</option><option value="separate">保留獨立地點、編年傳統與未知路線</option></select><button type="button" id="s10-case-submit">修復展牌及路線</button><p id="s10-case-feedback" class="result" role="status"></p>';
    const resetCase = () => {
      challenge.hidden = true;
      challenge.querySelector("#s10-case-source").value = "";
      challenge.querySelector("#s10-case-route").value = "";
      challenge.querySelector("#s10-case-feedback").textContent = "";
    };
    let pairCompared = false;
    challenge.querySelector("#s10-case-submit").addEventListener("click", () => {
      if (!pairCompared || challenge.hidden) return;
      const a=challenge.querySelector("#s10-case-source").value, b=challenge.querySelector("#s10-case-route").value;
      const feedback=challenge.querySelector("#s10-case-feedback");
      if (a!=="edict" || b!=="separate") {
        feedback.textContent = (a!=="edict" ? "展牌一仍混淆政令與後代敘事。 " : "展牌一已修正。 ") + (b!=="separate" ? "航線沒有直接證據，請保留未知。" : "展牌二已修正。");
        return;
      }
      feedback.textContent = "兩塊展牌已修復：行政命令不等於已執行的結集，傳承紀錄不等於精確航線。你保存的是有限的歷史證據，不是宗派真偽判決。";
      recordSkill("arch","s10","s10-compare");
    });
    createSnapshotBench({
      anchor: outMeta?.parentElement, id: "s10-snapshot", title: "把兩段歷史放在同一張桌上",
      intro: "移動年代滑桿，保存兩個不同時段。畫面資料各自固定，不因滑桿移動而變成另一個時代。",
      items: Object.fromEntries(periods.map((p,i) => [String(i), {title:p.time,lines:[p.title,p.note,p.meta]}])),
      readKey: () => String(idx),
      onCompare: (a,b) => {
        resetCase(); pairCompared=true; challenge.hidden=false;
        challenge.querySelector("#s10-case-pair").textContent = "已保存："+periods[Number(a)].time+" ／ "+periods[Number(b)].time+"。現在修正另一組歷史證據的錯誤展牌。";
        return "兩個時段的地點、史料與限制可以並列觀察。年代先後不等於單一師徒或傳播路線；請完成下方展牌修復。";
      },
      onChange: () => { pairCompared=false; resetCase(); }
    });
    document.getElementById("s10-snapshot-title")?.parentElement.after(challenge);
  })();

  // S11: Authentic Interlocking Jigsaw + Cross-Language Variant Matcher
  (() => {
    const pieces = {
      pali: { match: "SN 22.59 逐蘊（色、受、想、行、識）提問「無常者是苦，非我非我所」，結構極清晰。", diff: "【巴利文保留特點】逐蘊重複問答，現存巴利文本也保留省略號；不能說每段均完整展開。" },
      han: { match: "與巴利本同樣直指「色等五陰無常故苦、非我非我所」並能離貪解脫——兩塊主幹緊密扣合 ✓！", diff: "【古代漢譯 SA 34 差異】兩本措辭不完全一樣：漢譯末尾用「無所取故無所著」等語；T02.7c15–18 的得／不得讀文也與巴利段義表面有異，須保留，不擅改文字。" },
      other: { match: "RS22.02 r.19–24 保存無常、苦、變易與不應認為我的問答，r.25–28 接續厭離與解脫。梵文另有多個平行來源。", diff: "【其他古本缺口邊界】RS22.02 未載其他傳本常見的過去、未來、現在等五蘊分類段（§16–17）；是傳本差異或抄寫遺漏，仍不能確定。補復文字不是殘卷墨跡，藏文亦未全校。" }
    };
    const snapped = new Set(["pali"]);
    const mTxt = $("#s11-match-txt"), dTxt = $("#s11-diff-txt"), prog = $("#s11-match-progress");
    let compareJigsaw=null;
    const renderJig = (key) => {
      if (key) snapped.add(key);
      allNodes("[data-jigsaw]").forEach(b => b.setAttribute("aria-pressed", String(snapped.has(b.dataset.jigsaw))));
      if (prog) prog.textContent = "目前拼入比較盤：" + snapped.size + "／3 群早年文獻";
      if (compareJigsaw) compareJigsaw.disabled = snapped.size !== 3;
      if(snapped.size!==3)$("#s11-reading-workbench").hidden=true;
      const hanPath = $("#s11-svg-han path"), otherPath = $("#s11-svg-other path");
      if (hanPath) hanPath.setAttribute("fill-opacity", snapped.has("han") ? "0.28" : "0.08");
      if (otherPath) otherPath.setAttribute("fill-opacity", snapped.has("other") ? "0.28" : "0.08");
      if ($("#s11-svg-han-st")) $("#s11-svg-han-st").textContent = snapped.has("han") ? "SA 34 · 已拼合對應（存異文） ✓" : "SA 34 · 等待拼入";
      if ($("#s11-svg-other-st")) $("#s11-svg-other-st").textContent = snapped.has("other") ? "殘卷／《大事》／律夾敘 · 已補界線 ✓" : "犍陀羅／梵文／藏本（等待檢查）";
      if (key && pieces[key]) {
        if (mTxt) mTxt.textContent = pieces[key].match;
        if (dTxt) dTxt.textContent = pieces[key].diff;
      }
    };
    const jigButtons = allNodes("[data-jigsaw]"), slots = allNodes(".jigsaw-slot");
    const jigNote = document.createElement("p");
    jigNote.id = "s11-action-status";
    jigNote.className = "r83-progress js-only";
    jigNote.setAttribute("role", "status");
    jigNote.textContent = "把經卷拖到對應拼圖位置；手機也可直接點下方經卷。拼合只表示可比較，不代表逐字相同。";
    prog?.parentElement?.after(jigNote);
    let draggedPiece = null;
    function placePiece(key) {
      if (!Object.hasOwn(pieces, key)) return;
      renderJig(key);
      recordSkill("text", "s11", "s11-" + key);
      jigNote.textContent = snapped.size === 3 ? "三組文獻已入盤。請注意共同核心、異文與殘卷缺口是三件不同的事。" : "經卷已放入比較盤；請看下方對應內容與限制。";
    }
    jigButtons.forEach(b => {
      b.draggable = true;
      b.addEventListener("click", () => placePiece(b.dataset.jigsaw));
      b.addEventListener("dragstart", ev => {
        draggedPiece = b.dataset.jigsaw;
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = "move";
          ev.dataTransfer.setData("text/plain", draggedPiece);
        }
        slots.forEach(g => g.classList.toggle("r83-drop-ready", g.dataset.piece === draggedPiece));
      });
      b.addEventListener("dragend", () => { draggedPiece = null; slots.forEach(g => g.classList.remove("r83-drop-ready")); });
    });
    slots.forEach(g => {
      g.addEventListener("click", () => placePiece(g.dataset.piece));
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", "查看或拼入 " + (g.dataset.piece === "pali" ? "巴利文" : g.dataset.piece === "han" ? "古代漢譯" : "其他古本"));
      g.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); placePiece(g.dataset.piece); } });
      g.addEventListener("dragover", ev => { if (draggedPiece) ev.preventDefault(); });
      g.addEventListener("drop", ev => {
        ev.preventDefault();
        if (!draggedPiece) return;
        if (draggedPiece !== g.dataset.piece) {
          jigNote.textContent = "這個位置對應另一個傳本。請將經卷移到同名位置，不能用一份文獻冒充另一份。";
          return;
        }
        placePiece(draggedPiece);
      });
    });
    const takeBack = document.createElement("button");
    takeBack.type = "button";
    takeBack.id = "s11-remove-last";
    takeBack.textContent = "取回最後放入的經卷";
    $("#s11-reset")?.after(takeBack);
    compareJigsaw=document.createElement("button");compareJigsaw.type="button";compareJigsaw.id="s11-compare";compareJigsaw.textContent="比較三組文獻";compareJigsaw.disabled=true;
    takeBack.after(compareJigsaw);
    compareJigsaw.addEventListener("click",()=>{
      if(snapped.size!==3)return;
      jigNote.textContent="三組文獻已入盤。請到下方原文工作台辨認共有、異文與缺口，並查核律藏歸屬。";
      $("#s11-reading-workbench").hidden=false;
    });
    const passageAnswers=["common","variant","unknown"], passageNotes=["兩本均以色無常、苦而不應執我為核心；問答措辭並不完全相同。","此漢譯現存讀文的『得／不得』與巴利段義表面相反。保留原字；尚未逐校其他底本與校記，不自行判定原因。","目錄、殘片與完整平行原文的取得程度不同。保持未知，不冒稱逐字一致。"], vinayaAnswers=["thera","dharm","mahi","sarva","maha","mula"];
    $("#s11-verify-reading").addEventListener("click",()=>{
      if(snapped.size!==3||$("#s11-reading-workbench").hidden)return;
      const out=$("#s11-reading-feedback");
      const wrong=passageAnswers.findIndex((v,i)=>$("#s11-read-"+i).value!==v);
      if(wrong>=0){out.textContent="第"+(wrong+1)+"組原文仍需查核："+passageNotes[wrong];return;}
      const picked=vinayaAnswers.map((v,i)=>({v,i,actual:$("#s11-vinaya-"+i).value})).filter(x=>x.actual);
      const bad=picked.find(x=>x.actual!==x.v);
      if(bad){out.textContent="第"+(bad.i+1)+"部律藏的歸屬尚未正確，請重新查閱來源索引。";return;}
      if(picked.length<2){out.textContent="請至少正確分類兩部不同律藏。";return;}
      out.textContent="完成：三組文字證據辨識正確，且已整理 "+picked.length+"／6 部律藏。這不是六部全文校勘的證明。";
      recordSkill("text","s11","s11-compare");
    });
    takeBack.addEventListener("click", () => {
      const last = [...snapped].filter(k => k !== "pali").pop();
      if (!last) { jigNote.textContent = "目前只有巴利文基準件。"; return; }
      snapped.delete(last);
      renderJig(null);
      if (mTxt) mTxt.textContent = pieces.pali.match;
      if (dTxt) dTxt.textContent = "比較盤已取回一件，尚存的文獻不代表當年全部文獻。";
      jigNote.textContent = "已取回經卷，可以再拼入其他版本。歷史取得過的線索不重複計算。";
    });
    $("#s11-reset")?.addEventListener("click", () => {
      snapped.clear(); snapped.add("pali");
      jigNote.textContent = "比較盤已重設；拖放或直接點擊經卷重新比較。";
      if (mTxt) mTxt.textContent = pieces.pali.match;
      if (dTxt) dTxt.textContent = "各本問答細節不同；大犍陀羅僅殘片、藏見律夾敘，絕非單一原本。";
      renderJig(null);
    });

    // Optional institutional exhibit: use actual rendered source rows, never award the main station clue.
    const moneyStart=$("#s11-money-start"), moneyReset=$("#s11-money-reset");
    const moneyRepair=createEvidenceRepair({
      id:"s11-money-repair",anchor:moneyStart?.parentElement,title:"財物展牌修復桌",
      intro:"比較六份律藏資料。這個獨立練習不替代既有第11站完成條件。",
      onSolved:()=>{}
    });
    const moneyMaterial=key=>Array.from(document.querySelectorAll("#money-source-"+key+" td")).map(td=>td.textContent).join("｜");
    moneyStart?.addEventListener("click",()=>{
      const options=[["collective","僧中捨並依程序處置，犯者不得分"],["graded","依財物類型、多寡及淨人情況分別處理"],["fund","大量捨物可入無盡物，但用途受限"],["all","所有傳承一律同規，任意代收都無罪"]];
      moneyRepair.show([
        {prompt:"展牌甲｜五分律的捨物如何處理？",material:moneyMaterial("mahi"),options,answer:"collective",why:"第30事回指第29事，並有僧中捨、白二羯磨及不分給犯者的條件。"},
        {prompt:"展牌乙｜十誦律的不同財物都同罪嗎？",material:moneyMaterial("sarva"),options,answer:"graded",why:"指定條文依金銀與其他幣材及多寡分別處理；較輕罪並非無犯。"},
        {prompt:"展牌丙｜大眾部的公用財物沒有任何限制嗎？",material:moneyMaterial("maha"),options,answer:"fund",why:"捨物不返還、不分配，並列無盡物利息的用途限制，不能用來證明任意個人代收。"}
      ]);
    });
    moneyReset?.addEventListener("click",()=>moneyRepair.reset());

    const simaStart=$("#s11-sima-start"),simaReset=$("#s11-sima-reset");
    const simaRepair=createEvidenceRepair({
      id:"s11-sima-repair",anchor:simaStart?.parentElement,title:"結界事件修復桌",
      intro:"替古寺的四個虛構情境修復展牌，依旁邊實際原典摘要判讀。這不是執行真正羯磨，也不替代第11站原完成條件。",
      onSolved:()=>{}
    });
    const simaMaterial=key=>Array.from(document.querySelectorAll("#sima-source-"+key+" td")).map(td=>td.textContent).join("｜");
    simaStart?.addEventListener("click",()=>{
      simaRepair.show([
        {prompt:"事件甲｜洪水隔斷兩座寺院，無常設船橋。可以因人數足夠而跨河結共同布薩界嗎？（巴利律）",material:simaMaterial("pali"),options:[["ignore","照原計畫跨河，忽略交通"],["bridge","先撤回跨河方案，查符合船橋及其他條件的作法"],["vote","人數足夠即可"]],answer:"bridge",why:"Kd2:7.2敘述僧人及衣鉢遭水沖，禁止無相應交通條件的跨河結界；本案缺條件，不可宣稱共同結界成立。"},
        {prompt:"事件乙｜新界圖與未解除的舊界重疊。整理檔案時應如何標記？（五分律）",material:simaMaterial("mahi"),options:[["overlay","以新圖覆蓋舊界就算完成"],["resolve","暫不認定新界成立；先確認舊界、解界及重新結界程序"],["count","只要到場人多就不用查"]],answer:"resolve",why:"五分卷18明記相入不成；合併兩住處須先解本界，再依法結共界。不能靠新圖消除舊界。"},
        {prompt:"事件丙｜有人把所有律藏的大界上限都標成三由旬。百一羯磨能支持嗎？",material:simaMaterial("mula"),options:[["same","全部相同，統一成一個公里數"],["different","保留兩瑜膳那半及其他傳本各自界量，不直接換成固定公里"],["date","較短就一定較早"]],answer:"different",why:"T24.467c12–28列兩瑜膳那半；不能用某本界量替代其他文本，更不能單憑不同數字推定年代。"},
        {prompt:"事件丁｜檔案員把十誦未結界的方一拘盧舍與已作法界混為一談，還把僧祇跨河規則當成所有律藏通則。如何修復？",material:simaMaterial("sarva")+"｜"+simaMaterial("maha"),options:[["full","已核全卷，兩種規則完全相同"],["bounded","區分未結界與作法界，保留各本跨河條件及指定核對範圍"],["none","把方一拘盧舍列為所有傳承的上限"]],answer:"bounded",why:"十誦 T23.159a17–22 指未結界；158b07–17 另列作法界。僧祇 T22.295b12–17 明列跨河三處、河中有洲五處。核對指定段不等於整卷校勘，更不能把不同傳承規則混同。"}
      ]);
    });
    simaReset?.addEventListener("click",()=>simaRepair.reset());

    const nunsStart=$("#s11-nuns-start"),nunsReset=$("#s11-nuns-reset");
    const nunsRepair=createEvidenceRepair({
      id:"s11-nuns-repair",anchor:nunsStart?.parentElement,title:"比丘尼文獻修復桌",
      intro:"你是展館檔案員，請修正四張混用了不同傳本的展牌；這是文本比較，不是現代授戒裁決，也不替代第11站原完成條件。",
      onSolved:()=>{}
    });
    const nunsMaterial=(...keys)=>keys.map(key=>Array.from(document.querySelectorAll("#nuns-source-"+key+" td")).map(td=>td.textContent).join("｜")).join("｜");
    nunsStart?.addEventListener("click",()=>{
      nunsRepair.show([
        {prompt:"展牌甲｜所有律藏都說只有大愛道一人受八法即受具？",material:nunsMaterial("sarva","mula"),options:[["same","全部只限第一人"],["separate","分存十誦初一人與根有五百釋女的不同記載"],["history","兩本即證實全部事件"]],answer:"separate",why:"T23.410a23 限初一人；T24.351c01–09 記大世主及五百釋女。異文是文本事實，不是事件全貌。"},
        {prompt:"展牌乙｜八敬法的順序、內容可以統一成一張不標傳承的表嗎？",material:nunsMaterial("maha","sarva","mula"),options:[["merge","任選一套覆蓋其他傳本"],["variants","保留僧祇第四法、十誦第七法、根有第一法的差異"],["date","順序不同就必然是晚出"]],answer:"variants",why:"僧祇涉及先受食床褥、十誦第七法問經律論需許可、根有第一法求近圓，不能混成逐字相同的規範。"},
        {prompt:"展牌丙｜根有八敬法的創立敘事，可以直接替代百一羯磨的通常程序嗎？",material:nunsMaterial("mula"),options:[["founding","只受八法即可取代所有後續作法"],["procedure","區分尼僧淨行本法與二部共授，保留十比丘十二比丘尼的指定程序"],["modern","用古代人數認證今天任何儀式"]],answer:"procedure",why:"T24.462b23–463a14 另述本法、二部集會、學法及定數；創立敘事不等於常態程序，更不是現代認證。"},
        {prompt:"展牌丁｜危難時的使受具，表示可以不經僧團程序而一律遠端受戒？",material:nunsMaterial("maha","sarva"),options:[["skip","遇危難可以省去全部僧團作法"],["exception","保留危難及使受具條件，不取消兩眾作法"],["all","任何遠端儀式都合乎全部律藏"]],answer:"exception",why:"僧祇 T22.474a03–b29 指危難情況，先尼僧受具再依比丘僧遣使程序；十誦另列遣使及道路障礙。不外推現代效力。"}
      ]);
    });
    nunsReset?.addEventListener("click",()=>nunsRepair.reset());

    const formationStart=$("#s11-formation-start"),formationReset=$("#s11-formation-reset");
    const formationRepair=createEvidenceRepair({
      id:"s11-formation-repair",anchor:formationStart?.parentElement,title:"戒條形成史修復桌",
      intro:"你是古寺檔案員，請分清故事、規範、例外、罪責與歷史推論。可切換巴利形成史、跨傳承安居案、安居後自恣案與半月教誡案；切換即清空本輪選擇，均不替代第11站原完成條件。",
      onSolved:()=>{}
    });
    const formationMaterial=n=>Array.from(document.querySelectorAll("#formation-source-pc"+n+" td")).map(td=>td.textContent).join("｜");
    formationStart?.addEventListener("click",()=>{
      formationRepair.show([
        {prompt:"案卷甲｜把無比丘處安居的敬法印成沒有任何例外的正式戒條，可以嗎？",material:formationMaterial(56),options:[["absolute","一律不許，沒有例外"],["exceptions","保存Pc56的定義與不犯條件"],["none","既有例外便刪掉戒條"]],answer:"exceptions",why:"Pc56:2.2列比丘離去、危難等情況；例外不等於取消一般規範。"},
        {prompt:"案卷乙｜授戒者因未完成二年六法而犯波逸提，就能直接裁定所有羯磨非法嗎？",material:formationMaterial(63),options:[["invalid","一律非法"],["separate","分開授戒者罪責與羯磨是否依法"],["always","一律有效"]],answer:"separate",why:"Pc63:2.2.1–3明列依法羯磨仍有波逸提；不可把個人罪責與羯磨分類混同，也不能認證現代儀式。"},
        {prompt:"案卷丙｜個別制戒與八敬法有重疊，是否已證實全部八敬法後增？",material:formationMaterial(61)+"｜"+formationMaterial(63)+"｜"+($("#formation-study-a")?.textContent||"")+"｜"+($("#formation-study-b")?.textContent||""),options:[["late","已證實全部後增"],["original","已證實全部逐字原說"],["bounded","保留部分條文發展及原則後續具體化兩種解釋"]],answer:"bounded",why:"相似規範與故事差異值得研究，但Pc63敘事已提二年六法；無著2018也保留不確定性，另一律學解釋是後續具體化。沒有獨立年代證據。"}
      ]);
    });
    const retreatMaterial=(...keys)=>keys.map(key=>Array.from(document.querySelectorAll("#retreat-source-"+key+" td")).map(td=>td.textContent).join("｜")).join("｜");
    $("#s11-retreat-start")?.addEventListener("click",()=>{
      formationRepair.show([
        {prompt:"雨季案甲｜你收到兩張展牌：修闍多因舊識離開住處、尼眾無處受教誡。印刷廠想合併成同一個佛世故事，應如何修復？",material:retreatMaterial("sarva","dharm"),options:[["merge","兩個故事一定是同一件事"],["separate","分存十誦與四分的敘事，只比較相關規範"],["discard","故事不同就把全部戒條丟棄"]],answer:"separate",why:"十誦T23.339b07–21記修闍多；四分T22.766b10–c02記教誡、諮詢困難。共有戒條議題不等於同一事件。"},
        {prompt:"雨季案乙｜五分和根有都提及先前規範。檔案員因此填上八敬法的確切制定年份，你會怎麼處理？",material:retreatMaterial("mahi","mula"),options:[["date","兩本證明確切佛世年份"],["late","兩本證明八敬法全部後增"],["bounded","保存先前規範的敘事回指，撤回確切年代結論"]],answer:"bounded",why:"五分89a26–27回指八敬法，根有1009a05–08回指世尊的規範；這可容許原則先於個別制戒的解釋，但不是獨立年代證據。"},
        {prompt:"雨季案丙｜安居途中比丘離去，路上又有危難。可以把僧祇的通結界、巴利的不犯清單和其他律本合成一條 通用規則嗎？",material:retreatMaterial("pali","maha","dharm"),options:[["same","統一所有律本的罪級及例外"],["variant","保存巴利及四分的例外與僧祇第七敬法的不同程序"],["none","指定段未列者一律視為沒有例外"]],answer:"variant",why:"僧祇T22.475c26–476a12稱越敬法並列三由延內結界等程序；巴利Pc56:2.2及四分各列不犯。本輪未核僧祇獨立波逸提平行條，不可把指定段當成各本通則。"}
      ]);
    });
    const invitationMaterial=(...keys)=>keys.map(key=>Array.from(document.querySelectorAll("#invitation-source-"+key+" td")).map(td=>td.textContent).join("｜")).join("｜");
    $("#s11-invitation-start")?.addEventListener("click",()=>{
      formationRepair.show([
        {prompt:"自恣案甲｜印刷員把四分律代表羯磨及陪伴人數貼到五分律。如何修復？",material:invitationMaterial("dharm","mahi"),options:[["copy","直接照搬四分程序"],["separate","分存四分代表程序與五分請見聞疑罪"],["ignore","刪除五分戒條"]],answer:"separate",why:"四分T22.766a06–19明列代表羯磨及陪伴；五分T22.89b17–19明列請罪及不犯條件，未在該條明列代表作法。"},
        {prompt:"自恣案乙｜四分十四／十五日和僧祇十六／十七日，能否印成共同日期與罪級？",material:invitationMaterial("dharm","maha"),options:[["same","統一日期及罪級"],["variant","分存日期與程序，並標示僧祇越敬法"],["no","兩本日期不同就否定自恣制度"]],answer:"variant",why:"四分766a24–b08與僧祇476a12–b11保存不同程序及日期；僧祇指定段是第八敬法，非已核獨立波逸提條。"},
        {prompt:"自恣案丙｜五分和根有的故事回指先前規範，是否就能填上佛世確切立法年？",material:invitationMaterial("mahi","mula","pali","sarva"),options:[["date","已證明確切年代"],["late","已證明全部八敬法晚出"],["bounded","保留文本回指、共同規範與未知形成日期"]],answer:"bounded",why:"五分89b14–15與根有1009a20–23均回指規範；這支持文本比較及可能先有一般原則的解釋，不是獨立可定年的外部證據。"}
      ]);
    });
    const admonitionMaterial=(...keys)=>keys.map(key=>Array.from(document.querySelectorAll("#admonition-source-"+key+" td")).map(td=>td.textContent).join("｜")).join("｜");
    $("#s11-admonition-start")?.addEventListener("click",()=>{
      formationRepair.show([
        {"prompt":"四分的代表羯磨可以直接填進五分戒條嗎？","options":[["copy","直接移入"],["separate","分列四分程序與五分條文"],["ignore","兩者都略過"]],"answer":"separate","why":"四分 T22.765a11–c13 另有代表程序，五分 T22.90a21–b01 自有規範與例外。",material:admonitionMaterial("dharm","mahi")},
        {"prompt":"十誦第151事與第152事應如何呈現？","options":[["same","合併同一罪條"],["variant","分列求教誡與受教誡，保留各自例外"],["none","只列巴利"]],"answer":"variant","why":"十誦兩事分立，第152事的患病例外不可逕移至第151事；巴利 Pc59 另有自身條文。",material:admonitionMaterial("sarva","pali")},
        {"prompt":"能否從僧祇敬法程序直接推出與根有完全相同的罪級？","options":[["unify","全部等同"],["absent","當作沒有教誡制度"],["bounded","保留共同制度，未核罪條與回指留待核"]],"answer":"bounded","why":"本次核的是僧祇第六敬法程序與根有第126、127學處；不同文本範圍不應冒充同一罪級。",material:admonitionMaterial("maha","mula")}
      ]);
    });
    const trainingMaterial=(...keys)=>keys.map(key=>Array.from(document.querySelectorAll("#training-source-"+key+" td")).map(td=>td.textContent).join("｜")).join("｜");
    $("#s11-training-start")?.addEventListener("click",()=>{
      formationRepair.show([
        {...{"prompt":"受戒檔案甲｜巴利與五分的受戒人已學滿二年，是否可跳過僧團許可？","options":[["skip","只看年數，直接授具"],["separate","分查學滿、實學與各自羯磨"],["all","一律用同一種羯磨"]],"answer":"separate","why":"巴利 Pc63、Pc64 和五分 T22.92a06–23 分立學戒完成與僧團許可。"},material:trainingMaterial("pali","mahi")},
        {...{"prompt":"受戒檔案乙｜十誦與根有的六法、僧祇的十八事，可全部改成巴利六法嗎？","options":[["same","全部改成巴利六法"],["variant","保留各本列項和程序差異"],["delete","刪去不一致的材料"]],"answer":"variant","why":"十誦 T23.329c02–04、僧祇 T22.535a22–b08、根有 T23.1005a03–19 保存不同規範。"},material:trainingMaterial("sarva","maha","mula")},
        {...{"prompt":"受戒檔案丙｜只看到某位授戒師犯戒，就能直接宣布所有受戒無效嗎？","options":[["invalid","全部無效"],["valid","全部有效"],["bounded","保留各本罪責及回指，暫不裁定現代效力"]],"answer":"bounded","why":"四分 T22.756c17–24 與巴利 Pc63、Pc64 區分程序與罪責；根有、五分另有不同規範及未追讀的回指。"},material:trainingMaterial("dharm","pali","mula","mahi")}
      ]);
    });
    formationReset?.addEventListener("click",()=>formationRepair.reset());


    const tOut = $("#s11-trad-out");
    const info = {
      south: "南傳保存了一整套完整的巴利語早期經律，但經歷過十二世紀統合與十八世紀外援傳戒，並非原封不動兩千年；也不等於其他傳統的祖先。",
      east: "漢傳保存法藏部《四分律》與不同翻譯家的四阿含經，後加入印度大乘經典並深耕中華文化，形成豐富層次。",
      tibet: "藏傳帶走根本說一切有部律與眾多八世紀後印度大寺院論著，保留大量梵文已燒毀遺產，也發展出密續與政教制度。",
      lost: "當年至少存在過十幾個古代派別（說一切有部、大眾部等）後來消失——不能拿現存三條河假裝當年就只有這三種聲音！"
    };
    allNodes("[data-trad]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-trad]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (tOut) tOut.textContent = info[b.dataset.trad] || info.south;
    }));
    renderJig(null);
  })();

  // Bounded exhibit repair: the reader must match each claim to its own evidence.
  // Comparing records alone never confers a practice completion.
  function createEvidenceRepair({ id, anchor, title, intro, onSolved }) {
    const panel=document.createElement("section");
    panel.className="r83-workbench js-only"; panel.id=id; panel.hidden=true;
    const heading=document.createElement("h3"); heading.id=id+"-title"; heading.textContent=title;
    panel.setAttribute("aria-labelledby",heading.id);
    const description=document.createElement("p");description.textContent=intro;
    const cards=document.createElement("div");cards.className="r83-order-list";
    const submit=document.createElement("button");submit.type="button";submit.id=id+"-submit";submit.textContent="修復展牌並檢查";
    const feedback=document.createElement("p");feedback.id=id+"-feedback";feedback.setAttribute("role","status");
    let active=[],ready=false;
    function reset(){active=[];ready=false;panel.hidden=true;cards.replaceChildren();feedback.textContent="";submit.disabled=true;}
    function show(cases){
      reset();active=cases.map((c,i)=>{
        const card=document.createElement("div");card.className="r83-snapshot-card";
        const h=document.createElement("label");h.htmlFor=id+"-"+i;h.textContent=c.prompt;
        const material=document.createElement("p");material.textContent=c.material;
        const select=document.createElement("select");select.id=id+"-"+i;select.style.maxWidth="100%";
        const blank=document.createElement("option");blank.value="";blank.textContent="選擇可支持的解讀";select.append(blank);
        for(const [value,label] of c.options){const option=document.createElement("option");option.value=value;option.textContent=label;select.append(option);}
        const result=document.createElement("p");result.className="small";result.id=id+"-"+i+"-result";
        select.addEventListener("change",()=>{result.textContent="";feedback.textContent="";submit.disabled=active.some(a=>!a.select.value);});
        card.append(h,material,select,result);cards.append(card);
        return {c,select,result};
      });ready=true;panel.hidden=false;submit.disabled=true;
    }
    submit.addEventListener("click",()=>{
      if(!ready||panel.hidden||!active.length||active.some(a=>!a.select.value))return;
      let correct=0;
      for(const {c,select,result} of active){const ok=select.value===c.answer;if(ok)correct++;result.textContent=(ok?"已修復：":"仍待修正：")+c.why;}
      if(correct!==active.length){feedback.textContent="已修復 "+correct+"／"+active.length+" 塊展牌；請依證據界線重新配對。";return;}
      feedback.textContent="展牌修復完成："+correct+"／"+active.length+"，保留各份史料的支持範圍。";onSolved();
    });
    panel.append(heading,description,cards,submit,feedback);anchor?.after(panel);reset();return {show,reset};
  }

  // S12: Independent Sri Lankan Monasteries, Institutional 1753 Maritime Relay & Myanmar 729 Slabs (+ Zoom & Readout)
  (() => {
    const s12Map = createMapZoomController("s12", 800, 380);
    const sOut = $("#s12-out"), arc = $("#s12-sea-arc"), sl = $("#s12-pin-sl"), mm = $("#s12-pin-mm"), th = $("#s12-pin-th");
    const instTi = $("#s12-inst-title"), instBd = $("#s12-inst-body"), readout = $("#s12-active-readout");
    const pinXY = { sl: [254, 312], mm: [403, 157], th: [446, 244] };
    let activeSouth = null;
    const items = {
      maha: { p: "sl", arcOp: "0.3", place: "斯里蘭卡大寺派（Mahāvihāra）", title: "12 世紀統合與王權整備", body: "波羅迦羅摩巴胡一世主導將原三大中心統合整理並以大寺派規範為主；同時透過碑銘與海外行記仍看得見其餘系統史蹟。", txt: "【大寺派（Mahāvihāra）】五世紀編定巴利註釋，十二世紀獲王權統合確立今日南傳主流地位（歷史書雖常以其為主幹，但非唯一定見，無畏山與祇陀林實績仍可查證）。" },
      abhaya: { p: "sl", arcOp: "0.3", place: "斯里蘭卡無畏山寺（Abhayagiri）", title: "跨區域開放與行記佐證", body: "法顯等漢地求法僧記錄曾親見無畏山寺規模繁盛（見 Max Deeg 2024），證實古代錫蘭原本存在包容大乘的並立大寺系統。", txt: "【無畏山寺（Abhayagiri）】規模曾極為龐大（見下方真實大塔照片），且接納大乘與各地論義；十二世紀統合後機構被整併，其歷史記錄仍保存在漢文行記與遺址磚石裡。" },
      jeta: { p: "sl", arcOp: "0.3", place: "斯里蘭卡祇陀林寺（Jetavanārāmaya）", title: "三寺並立時代的建築遺存", body: "西元 3–4 世紀起建立巨大磚塔並形成獨立派別，至十二世紀統合後才消失於獨立機構體系。", txt: "【祇陀林寺（Jetavanārāmaya）】古代三大寺院中心之一（見下方真實遺址照片），現存外觀包含近代世界遺產修復工程，並非西元前三世紀原貌。" },
      relay1753: { p: "th", arcOp: "0.95", place: "泰國阿瑜陀耶 → 斯里蘭卡康提（1753）", title: "1753 跨海制度背景：律規定數、王室與後來的種姓限制", body: "1753 暹羅助康提復戒的日期見 Filliozat (2021) pp.44–45 所引研究；1756 書信及羯磨殘文則顯示後續外交與戒律傳遞。Borgland (2025) §5.2、§§14–21 所核1801緬甸僧王書信記首六人約1800年10月受具、第七人約1801年4月受具。1803返島結界傳戒與1814、1825政治承認及1829種姓權利爭議分開；1764王令原件未取回（見 C12-006）。", txt: "【1753 跨海受戒（暹羅 → 康提）】對照1756書信及1801緬甸僧王書信：跨境受戒制度可重建，但不代表整個佛教或全部經文曾經消失。" },
      amarapura1803: { p: "context", arcOp: "0", place: "斯里蘭卡巴拉皮提亞（1803–1829）", title: "受戒、宗派承認與種姓權利", body: "Malalgoda (1976) pp.97–99、148–149：1803 返島結界傳戒；1814 證書承認個人榮銜，1825 宗派承認是後來事件。1829呈請仍爭取種姓群體的宗教權利。原始檔案未取回。", txt: "【阿摩羅補羅派】建立其他受戒管道，不等於新宗派立即獲政治承認，也不代表所有種姓隔閡消失。", source: "./history-research.html#e43" },
      mongkut1844: { p: "context", arcOp: "0", place: "暹羅（1844 跨海書信）", title: "蒙固及法宗派的結界與受戒論辯", body: "Sīmāvicāraṇa（2011校訂），Letter 2 pp.32–33、35–38：加固受戒未直接載於律正文及註釋，作者以類推支持；重視水界，但羯磨文句及僧眾清淨另有條件。此為師長見解，不是佛世明文。", txt: "【1844 結界書信】近代律學解釋與1902國家僧團法不同；同一南傳制度內也有爭論。", source: "./history-research.html#e44" },
      kuthodaw: { p: "mm", arcOp: "0.3", place: "緬甸曼德勒固都陶碑林（729＋1 碑）", title: "十九世紀國家校訂石碑", body: "緬甸敏東王為防英緬戰爭導致抄本亡佚而大規模石刻保存（1860–1868 年，1871 年結集），反映十九世紀緬甸校勘水準，不等於西元前原本。", txt: "【緬甸 729 塊大石碑】固都陶碑林刻有整整 729 塊巴利三藏白色大理石經碑（另有 1 塊記錄建碑經過之紀念碑，總計常見誤寫成 730 塊經碑，實為 729 經碑＋1 記碑）。" }
    };
    allNodes("[data-south]").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.south;
      activeSouth = k;
      allNodes("[data-south]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.south === k)));
      const d = items[k] || items.maha;
      if (arc) arc.setAttribute("stroke-opacity", d.arcOp);
      if (sl) sl.setAttribute("fill", d.p === "sl" ? "#F0C779" : "#FAF7F0");
      if (mm) mm.setAttribute("fill", d.p === "mm" ? "#F0C779" : "#FAF7F0");
      if (th) th.setAttribute("fill", d.p === "th" ? "#F0C779" : "#FAF7F0");
      if (instTi) instTi.textContent = d.title;
      if (instBd) instBd.textContent = d.body;
      if (sOut) sOut.textContent = d.txt;
      if (readout) readout.innerHTML = d.p === "context" ? `<strong>目前案卷：${d.place}</strong>｜${d.title}；此圖不定位該案，不以1753航線代替。` : `<strong>目前地圖焦點：${d.place}</strong>｜${d.title}`;
      const pt = pinXY[d.p];
      if (pt) s12Map.setFocus(pt[0], pt[1]);
    }));
    let repair12;
    createSnapshotBench({
      anchor: instBd?.parentElement, id:"s12-snapshot", title:"把寺院與制度史料放上比較桌",
      intro:"點選古寺、跨國受戒、結界書信或刻經紀錄，再保存兩份不同材料。選擇新增近代案卷時，還須修復該案的證據界線。",
      items:Object.fromEntries(Object.entries(items).map(([k,v]) => [k,{title:v.place,lines:[v.title,v.body],source:v.source}])),
      readKey:() => activeSouth,
      onChange:()=>repair12?.reset(),
      onCompare:(a,b) => {
        const opts=[["ancient","古代多個中心並存"],["ordination","近代受戒重建"],["writing","近代文字保存"],["buddha","證明佛世逐字原本"]];
        const cases=[
          {prompt:"檔案甲｜無畏山寺遺址與行記",material:items.abhaya.body,options:opts,answer:"ancient",why:"古寺遺跡及行記支持寺院並存與交流；不能推論所有教義或典籍的命運。"},
          {prompt:"檔案乙｜1753 年跨海受戒",material:items.relay1753.body,options:opts,answer:"ordination",why:"跨國傳戒是制度重建證據，不等於文字重新創造或所有佛法消失。"},
          {prompt:"檔案丙｜729 塊巴利經碑",material:items.kuthodaw.body,options:opts,answer:"writing",why:"十九世紀刻經支持當時的保存工程，而非佛陀原話逐字證明。"},
          {prompt:"待修復的總展牌",material:"三寺制度在十二世紀統合後，部分獨立機構不再延續。",options:[["destroy","必然銷毀另兩寺全部典籍"],["unchanged","可證今日制度與古代完全一致"],["bounded","機構統合不等於全部文獻消失"]],answer:"bounded",why:"制度改變與文本保存是兩類史料問題，後者須另外追查。"}
        ];
        if([a,b].includes("amarapura1803"))cases.push({prompt:"新增案卷｜1814證書及1829呈請",material:items.amarapura1803.body,options:[["all","1803已取消所有種姓差異"],["recognized","1814只是個人榮銜承認，後續仍有權利爭議"],["same","赴緬受具與政治承認是同一事件"]],answer:"recognized",why:"1814證書有限範圍，1829仍有群體爭取權利；不能將受戒與政治承認混為一談。"});
        if([a,b].includes("mongkut1844"))cases.push({prompt:"新增案卷｜1844結界書信",material:items.mongkut1844.body,options:[["original","佛陀直接制定所有重受戒作法"],["state","1902國家法令本身"],["interpretation","近代師長的律學解釋，仍需區分經律明文"]],answer:"interpretation",why:"指定書信明述加固作法並非經律與註釋直接規定，且標明是己方師長見解。"});
        repair12.show(cases);
        return "古代多中心並存、後來制度統合、跨國補足受戒條件及刻經保存，是不同歷史現象。請替下方檔案修復展牌。";
      }
    });
    repair12=createEvidenceRepair({id:"s12-repair",anchor:$("#s12-snapshot-title")?.parentElement,title:"館藏主任：三份歷史檔案不能放錯架",intro:"展覽即將開幕，請把檔案歸入它真正能支持的歷史現象；再修正最後一則總展牌。",onSolved:()=>recordSkill("arch","s12","s12-compare")});
  })();

  // S13: Interactive SVG Thought Tree & Philosophy Accuracy
  (() => {
    const cOut = $("#s13-concept-out"), sTxt = $("#s13-seed-txt"), bTxt = $("#s13-bloom-txt");
    const concepts = {
      compassion: { s: "早年經藏已多次教人練習對一切眾生友善不害人（四無量心）。", b: "時期：全期貫穿｜大乘特別將慈悲拉成整條菩薩修行的最核心起點。", t: "「溫柔對人、不願傷害（慈悲）」：這顆種子最早在跨傳承古書裡就已經很清楚！" },
      bodhisattva: { s: "早年古書多用來指稱「還沒成佛前的喬達摩過去生事蹟」。", b: "時期：西元前後漸大化｜大乘鼓勵每位學員都可以立願走這條利人成佛之道。", t: "「發願幫大家的菩薩道」：名詞早就有，擴編成普遍理想則見於早期大乘流派。" },
      sunyata: { s: "無常、無我與緣起是早期重要教法。SN35.85／雜阿含232以六處及其經驗說我與我所空；SN12.15／雜阿含301以苦的集滅離有無二邊。", b: "《道行般若經》T224以幻喻談無著；《中論》T1564第15品援引迦旃延經，第24品以緣起、無定性、假名與中道展開śūnyatā（空性）論證。不是所有大乘空說都同一，也不能倒填早期經文。", t: "空性與早期無常、無我及緣起有關聯，但《中論》的完整論證不能視為早期經文原句。可在下方三份原典案卷核對。" },
      paramita: { s: "AN8.54談在家信戒施慧；MN21／中阿含193談逆境不瞋；SN45.8談正精進與四禪。這些不是同一組六度。", b: "《道行般若經》T224 434b03–20明列六項，436b09–11明說六度皆行；般若於其他五度中最尊。後世仍有不同清單，首次定型時間不由這幾段決定。", t: "早期已有相近實踐，後出般若經將它們放進六度架構。去下方查證桌分辨實踐、組合與目的，不把同一個詞當成同一套理論。" },
      fields: { s: "DN14／長阿含1敘過去六佛；DN26／長阿含6敘未來彌勒。MN115／中阿含181另有限制兩佛並出的表述，巴利本明示同一世界界域。", b: "《道行般若經》T224有餘佛國及三世諸佛；T362談他方現在佛。不同世界的文獻敘事不能等同一世界兩佛並出或天文實測。", t: "跨時間多佛與他方現在諸佛要分開。下方有原典對讀；現存材料不足以確定單線演變或最早出現時地。" },
      amitabha: { s: "已核早期多佛段落談過去、未來及同一世界的限制，並非西方阿彌陀淨土的完整敘事；沒有窮盡全藏作不存在證明。", b: "T362稱西方須摩題並說二十四願；T360稱安樂，所核願文含十念及排除條件；T366稱極樂並述執持名號一至七日、一心不亂。", t: "三份現存淨土經的名稱及往生條件必須分版本讀。所核原文不證最初形成地域、確切年代或實際往生。" },
      tathagata: { s: "早年重點在離貪斷苦實修，少談心裡本來具足圓滿佛性。", b: "時期：印度較後期大乘（約 3–5 世紀起）與東亞天台／華嚴／禪宗｜極強調眾生皆有成佛潛能（如來藏／佛性）。", t: "「人人本具佛性／如來藏」：屬較後期系統化展開的鼓勵性理論。" },
      yogacara: { s: "早年已有心念與六根觸境的基本認識分析。", b: "時期：約西元 4–5 世紀印度唯識學派（無著、世親等）｜寫成八識與認知轉依的精深心理哲學。", t: "「唯識心理學」：至西元 4–5 世紀方成形為嚴謹學派理論。" },
      trikaya: { s: "早年已有區別「老師血肉之身」與「他講的法」。", b: "時期：後世哲學統合期｜完整條理化出法身、報身、應化身三身理論。", t: "「佛的三種呈現身分」：是後世學者反思佛陀本質的系統整合論說。" }
    };
    // Independent evidence repair, does not award the S13 completion clue.
    // Independent S13 authority dossier; does not award a station clue.
    // S13 origin dossier: evidence must be collected before independent repair.
    const originDesk=$("#s13-origin-dossier");
    if(originDesk){
      const tray=$("#s13-origin-tray"),status=$("#s13-origin-status"),start=$("#s13-origin-start"),reset=$("#s13-origin-reset");
      const buttons=allNodes("#s13-origin-dossier [data-origin-card]");
      const sources={
        ugra:{title:"E99｜相關經典見證本",source:"T322 T12.19a20–24、19c08–14；T323 T12.28a18–25、30c03–07",body:"出家知足、閑居三昧與居家郁迦的肯定並存。相關漢譯不能當成兩次獨立人口調查。",link:"./history-research.html#e99"},
        praty:{title:"E100｜指定原典段落",source:"T418 T13.909b20–29、910b12–21",body:"比丘持戒與白衣五戒、八關齋、三昧；不為自己的福報而布施。規範不是實際財務帳簿。",link:"./history-research.html#e100"},
        harrison:{title:"E101｜研究指定正文",source:"Harrison 1987 pp.74–76、86",body:"文本樣本挑戰在家反僧單一起源說；研究者的解讀不是另一件獨立佛世文物。",link:"./history-research.html#e101"},
        drewes:{title:"E102｜僅摘要導讀",source:"Drewes 2010 公開摘要",body:"提供研究史及替代假說入口；未讀期刊全文，不可列入已核證清冊的直接依據。",link:"./history-research.html#e102"}
      };
      const cases=[
        {prompt:"展牌一｜出家與居家",material:sources.ugra.body,options:[["allforest","已證所有大乘創始者是森林僧"],["both","保留出家修行要求與居家郁迦的肯定"],["erase","只保留其中一種說法"]],answer:"both",why:"T322、T323有相關傳承；T323 30c03–07 的居家郁迦不可抹去，文本不能給出創始者人口比例。"},
        {prompt:"展牌二｜修行門檻與財務動機",material:sources.praty.body,options:[["profit","已證所有大乘寺院為營利而成立"],["none","已證所有寺院完全沒有利益動機"],["bounded","指定段可反駁一律降低修行要求的說法；歷史動機另需證據"]],answer:"bounded",why:"T418的修行與布施規範不同於實際社會行為；需要同時代的財物、贊助或制度材料。"},
        {prompt:"展牌三｜研究與原典的關係",material:sources.harrison.body,options:[["independent","研究引用經文便多了一個獨立古代見證"],["analysis","是對文本樣本的研究解讀，不能另計獨立古代證據"],["proof","已確定唯一大乘起源"]],answer:"analysis",why:"研究正文能支持學術史判斷，但不代替史料本身；仍須追查作者、讀者及制度背景。"},
        {prompt:"展牌四｜摘要的使用界線",material:sources.drewes.body,options:[["verified","摘要足以把原稿其餘因果全部核證"],["ignore","沒有全文，所以連研究入口也不能保留"],["guide","保留導讀，待取得全文才核查具體論證"]],answer:"guide",why:"E102 是摘要導讀，不是本案原稿 L391 的已核證直接依據；原稿 L393–395 的廣泛因果仍待研究。"}
      ];
      const selected=new Set();
      const repair=createEvidenceRepair({id:"s13-origin-repair",anchor:originDesk,title:"大乘起源展牌修復",intro:"使用已收錄材料的支持範圍，修正四張展牌。此獨立練習不授予第13站完成線索。",onSolved:()=>{}});
      function renderOrigin(){
        repair.reset();
        buttons.forEach(b=>b.setAttribute("aria-pressed",String(selected.has(b.dataset.originCard))));
        tray.replaceChildren(...Array.from(selected,key=>{
          const s=sources[key],card=document.createElement("div");card.className="r83-snapshot-card";
          const heading=document.createElement("strong");heading.textContent=s.title;
          const loc=document.createElement("p");loc.textContent=s.source;
          const body=document.createElement("p");body.textContent=s.body;
          const link=document.createElement("a");link.href=s.link;link.textContent="查看證據版本與限制";
          card.append(heading,loc,body,link);return card;
        }));
        start.disabled=selected.size!==Object.keys(sources).length;
        status.textContent="已收錄 "+selected.size+"／4 份材料。"+(start.disabled?"仍有材料未取得。":"可以修復展牌；任何材料變更都會撤回本次答案。");
      }
      buttons.forEach(b=>b.addEventListener("click",()=>{const key=b.dataset.originCard;if(!Object.hasOwn(sources,key))return;if(selected.has(key))selected.delete(key);else selected.add(key);renderOrigin();}));
      start.addEventListener("click",()=>{if(selected.size===Object.keys(sources).length)repair.show(cases);});
      reset.addEventListener("click",()=>{selected.clear();renderOrigin();buttons[0]?.focus();});
      renderOrigin();
    }

    const authorityStart=$("#s13-authority-start"),authorityReset=$("#s13-authority-reset");
    if(authorityStart&&authorityReset){
      const authorityRepair=createEvidenceRepair({id:"s13-authority-repair",anchor:$("#s13-authority-controls"),title:"佛語展牌修復：說者、認可與歷史證據",intro:"根據前面的原典對照修復五張展牌。每份材料只能支持自己所核範圍；不可把另一種證據移作歷史證明。",onSolved:()=>{}});
      const authorityCases=[
        {
          "prompt": "展牌一｜法樂比丘尼才是回答者",
          "material": "MN44:30.4–6 記述佛陀讚歎法樂比丘尼智慧，並說若由自己回答也會如此。",
          "options": [
            [
              "verbatim",
              "歷史佛陀逐字親答所有問句"
            ],
            [
              "approval",
              "文本中弟子答問獲佛陀認可"
            ],
            [
              "all",
              "所有後出經典均獲相同認可"
            ]
          ],
          "answer": "approval",
          "why": "把問答與認可者分開。此段不是現場錄音，也不授權其他任何文本。"
        },
        {
          "prompt": "展牌二｜兩份平行經的回報者",
          "material": "MN44 男居士 Visākha 轉述；MA210 稱毘舍佉優婆夷，由法樂比丘尼回報。",
          "options": [
            [
              "same",
              "兩本的角色和回報方式完全相同"
            ],
            [
              "erase",
              "刪除不同身分文字以免矛盾"
            ],
            [
              "variants",
              "保留角色與回報方式的異文"
            ]
          ],
          "answer": "variants",
          "why": "共同敘事不能取代具體異文；未取得獨立史料就不判定哪個角色是歷史事實。"
        },
        {
          "prompt": "展牌三｜大乘論書的十項殊勝",
          "material": "T1593 113c08、T1594 133a27 以十項殊勝等論證大乘佛語。",
          "options": [
            [
              "external",
              "已取得佛世的外部歷史證明"
            ],
            [
              "norm",
              "屬於論書內部的宗教權威論證"
            ],
            [
              "denial",
              "證明各種早期說法全部虛假"
            ]
          ],
          "answer": "norm",
          "why": "論書提出自身規範性理由，不能自動成為歷史親說的外部證據。"
        },
        {
          "prompt": "展牌四｜兩種如來藏漢譯",
          "material": "T666 說如來之藏常住不變；T667 說法性、法界、一切有情如來藏常恒不變。",
          "options": [
            [
              "same",
              "既有共同思想，逐字也完全相同"
            ],
            [
              "two",
              "兩譯是兩個佛世獨立目擊者"
            ],
            [
              "parallel",
              "保存共同意象及措辭差異"
            ]
          ],
          "answer": "parallel",
          "why": "兩部漢譯可能有共同傳承。此處限定已核段落，不做完整梵藏校勘。"
        },
        {
          "prompt": "展牌五｜同一論書的三身",
          "material": "T1593 113c03 用應身、化身，129c03 用受用身、變化身；T1594 149a19–20 亦明列後一組。",
          "options": [
            [
              "merge",
              "全部改成同一詞，不留段落"
            ],
            [
              "locators",
              "保留各譯本及段落的實際名稱"
            ],
            [
              "early",
              "可證完整三身在早期經藏已定型"
            ]
          ],
          "answer": "locators",
          "why": "同一漢譯內也有不同表述；詞彙和歷史形成層次都應分開。"
        }
      ];
      authorityStart.addEventListener("click",()=>authorityRepair.show(authorityCases));
      authorityReset.addEventListener("click",()=>{authorityRepair.reset();authorityStart.focus();});
    }

    const fieldStart=$("#s13-fields-start"),fieldReset=$("#s13-fields-reset");
    if(fieldStart&&fieldReset){
      const fieldRepair=createEvidenceRepair({id:"s13-fields-repair",anchor:$("#s13-fields-controls"),title:"佛國展牌修復：時間、世界與版本",intro:"你要在開館前修正五張錯置展牌。先讀上面的對照資料，再分清每份經文究竟支持什麼。",onSolved:()=>{}});
      const fieldCases=[
        {prompt:"展牌一｜過去佛與彌勒",material:"DN14／DA1列過去六佛及釋迦；DN26／DA6敘未來彌勒。",options:[["same","證明同一時刻不同佛國的佛"],["time","跨時間的多佛敘事"],["date","佛陀出生年代已測定"]],answer:"time",why:"過去、現在與未來是時間層次；此處並沒有給出多佛國同時存在的證明。"},
        {prompt:"展牌二｜一世界與其他世界",material:"MN115說同一世界界域兩佛不先不後並出不可；MA181說世中有二如來不可。",options:[["all","所有世界合計永遠只可能有一佛"],["identity","兩本每字完全相同"],["bounded","保留巴漢差異及所說世界範圍"]],answer:"bounded",why:"不能將巴利一世界的範圍擴成所有世界，或將其用語逐字套進漢本。"},
        {prompt:"展牌三｜夢見餘佛國",material:"T224 435b09–20敘夢境，440a02–10敘佛剎與三世諸佛。",options:[["measure","可當作現實宇宙測量紀錄"],["text","是佛國及修行的文獻敘事"],["first","已證首次創立佛國觀的日期"]],answer:"text",why:"文本可以證明敘事內容，不等於宗教事件或宇宙地理經實驗驗證。"},
        {prompt:"展牌四｜兩份大本",material:"T362 301a14明言二十四願；T360 268a26–28寫乃至十念及排除條件。",options:[["merge","把兩本併為一份同字同願文本"],["version","保留各傳本的願文與條件"],["prove","由此證明全部願文原字不變"]],answer:"version",why:"不同傳本的指定段須獨立保存；本次未逐願校完，不能定全部傳本演進。"},
        {prompt:"展牌五｜短本執持名號",material:"T366 347b09–17述善根福德因緣、執持名號一至七日、一心不亂；T360另有十念及排除條件。",options:[["ten","用T360十念代替T366的條文"],["effect","宣稱所有人往生結果已實證"],["separate","各依原文條件讀，不互相代換"]],answer:"separate",why:"讀到一種文本的修持承諾，不表示可以移植到另一部經或證實實際效果。"}
      ];
      fieldStart.addEventListener("click",()=>fieldRepair.show(fieldCases));
      fieldReset.addEventListener("click",()=>{fieldRepair.reset();fieldStart.focus();});
    }

    let selectedConcept=null;
    const pickNode = k => {
      const c = concepts[k];
      if (!c) return;
      selectedConcept=k;
      allNodes("[data-mahac]").forEach(el => {
        if (el.tagName === "BUTTON") el.setAttribute("aria-pressed", String(el.dataset.mahac === k));
        else el.querySelector("rect")?.setAttribute("stroke", el.dataset.mahac === k ? "var(--accent)" : "var(--line)");
      });
      if (sTxt) sTxt.textContent = c.s;
      if (bTxt) bTxt.textContent = c.b;
      if (cOut) cOut.textContent = c.t;
    };
    allNodes("[data-mahac]").forEach(el => {
      el.addEventListener("click", () => { pickNode(el.dataset.mahac); renderConceptLedger(); });
      if (el.tagName !== "BUTTON") {
        el.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pickNode(el.dataset.mahac); renderConceptLedger(); } });
      }
    });
    const ledger=document.createElement("div");ledger.className="r83-workbench js-only";
    ledger.innerHTML='<strong>思想樹的根與新枝：保留兩層</strong><p>選一個思想節點，再收錄它的早期基礎及後來發展。比較兩組之後，才能看見思想延續不代表完整體系自古存在。</p><div id="s13-pair-list" class="r83-order-list"></div><div class="r83-controls"><button type="button" id="s13-pair-add" disabled>收錄這組根與枝</button><button type="button" id="s13-pair-undo" disabled>取回最後一組</button><button type="button" id="s13-pair-compare" disabled>比較思想發展</button></div><p id="s13-pair-status" role="status"></p>';
    cOut?.after(ledger);
    const conceptKeys=[],pairList=ledger.querySelector("#s13-pair-list"),pairStatus=ledger.querySelector("#s13-pair-status");
    const repair13=createEvidenceRepair({id:"s13-repair",anchor:ledger,title:"思想樹修復：根與枝不能互換",intro:"最近收錄的兩組思想各有早期材料及後來體系。把四張展牌貼回正確年代，再修正共同結論。",onSolved:()=>recordSkill("text","s13","s13-pairs")});
    function renderConceptLedger(){
      repair13.reset();
      pairList.replaceChildren(...conceptKeys.map(k=>{const c=concepts[k],box=document.createElement("div");box.className="r83-snapshot-grid";for(const t of [["早期材料",c.s],["後來發展",c.b]]){const x=document.createElement("div");x.className="r83-snapshot-card";const h=document.createElement("strong");h.textContent=t[0];const p=document.createElement("p");p.textContent=t[1];x.append(h,p);box.append(x);}return box;}));
      ledger.querySelector("#s13-pair-add").disabled=!selectedConcept||conceptKeys.includes(selectedConcept);
      ledger.querySelector("#s13-pair-undo").disabled=!conceptKeys.length;
      ledger.querySelector("#s13-pair-compare").disabled=conceptKeys.length<2;
      pairStatus.textContent="已收錄 "+conceptKeys.length+" 組不同思想的發展對照。";
    }
    ledger.querySelector("#s13-pair-add").addEventListener("click",()=>{if(selectedConcept&&!conceptKeys.includes(selectedConcept))conceptKeys.push(selectedConcept);renderConceptLedger();});
    ledger.querySelector("#s13-pair-undo").addEventListener("click",()=>{conceptKeys.pop();renderConceptLedger();});
    ledger.querySelector("#s13-pair-compare").addEventListener("click",()=>{
      if(conceptKeys.length<2)return;
      const opts=[["early","早期材料或思想基礎"],["later","後來形成的完整體系"],["proof","足以證明佛陀逐字宣說"]];
      const cases=conceptKeys.slice(-2).flatMap((k,i)=>{
        const c=concepts[k];
        const root={prompt:"第 "+(i+1)+" 組｜待定位展牌",material:c.s,options:opts,answer:"early",why:"此處描述早期基礎或早期材料的界線，不等於後期完整理論。"};
        const branch={prompt:"第 "+(i+1)+" 組｜另一張展牌",material:c.b,options:opts,answer:"later",why:"這是後來的理論或制度發展，不能直接投射回佛陀在世時。"};
        return i===0?[branch,root]:[root,branch];
      });
      cases.push({prompt:"兩組思想共同結論",material:"早期思想與後期理論有承接、改寫或重新組合的可能。",options:[["same","有關聯就證明完整體系原樣存在"],["bounded","分別查歷史形成與宗教價值"],["fraud","較晚形成一律等於欺騙"]],answer:"bounded",why:"形成年代、思想承接及宗教價值必須分開研究。"});
      repair13.show(cases);
      pairStatus.textContent="思想有歷史關聯，不代表其後來的完整理論已見於佛陀時代；請先修復下方展牌。";
    });
    renderConceptLedger();
    const vOut = $("#s13-bvacana-out");
    allNodes("[data-bvacana]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-bvacana]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (vOut) vOut.textContent = b.dataset.bvacana === "hist"
        ? "【歷史學問法】問的是公元前五世紀喬達摩有沒有親口宣講這些系統理論。照實物測年與早期寫本，成套理論多數百年後形成。"
        : "【信徒傳統裡的精神共鳴】許多大乘傳統主張只要能減低執著與傷害、契合佛法真義即可尊為法脈——兩種問題問在不同層次上，不用拿來互罵。";
    }));
  })();

  // S14: 4-Step Forensic Dossier Workbench across all 16 Texts + Heart Sutra Side-by-Side
  (() => {
    const texts = {
      nikaya: {
        title: "巴利文四部早期大經集（長、中、相應、增支部）",
        steps: [
          "【步驟 1｜版本與經錄】南傳斯里蘭卡以巴利語保存（Mahāsaṅgīti／PTS 校勘版）；傳統稱前 1 世紀始以貝葉書寫，但現存貝葉古本年代遠晚於當時。",
          "【步驟 2｜文字比對】核心結構大量與中國四世紀末至五世紀翻成的漢譯《四阿含》對得上，為探索早期口傳教義骨幹的關鍵基礎之一。",
          "【步驟 3｜正反證據】(✓支持) 跨語平行度極高且核心減苦教義貫徹各派；(△限制) 編年史記載前 1 世紀書寫，但實物原件不存，現存整齊套語亦見標準化整編（溫宗堃 2010）。",
          "【步驟 4｜暫時判斷】屬於「現存最核心的早期口傳文本見證群」，但不能把它當作公元前五世紀現場錄音。"
        ]
      },
      agama: {
        title: "中國保存的四阿含經（長、中、雜、增壹）",
        steps: [
          "【步驟 1｜版本與經錄】東晉至劉宋年間（4–5 世紀，譯者如僧伽提婆、佛陀耶舍、求那跋陀羅等）自西域／印度多部派傳本譯出，現收 CBETA T01–T02。",
          "【步驟 2｜文字比對】多與巴利四部對應，卻分別來自法藏部、說一切有部等印度失傳原文系統（見 SA 1258 vs SN 20.7、MA 16 vs AN 3.65）。",
          "【步驟 3｜正反證據】(✓支持) 補上印度本土散佚的部派異文，戳破「巴利本＝唯一古版」錯覺；(△限制) 個別經如增壹阿含明顯帶有較晚期「阿毘曇／大乘化」增修特徵。",
          "【步驟 4｜暫時判斷】極珍貴的「非南傳系統早期平行經庫」，必須與巴利及犍陀羅寫本並讀對照。"
        ]
      },
      dhp: {
        title: "法句經（Dhammapada / 諸漢譯法句）",
        steps: [
          "【步驟 1｜版本與經錄】巴利文《法句》、西北大犍陀羅語《犀牛／法句樺樹皮古卷》、說一切有部梵文《Udānavarga》及支謙／法救漢譯各本（T210–T213）。",
          "【步驟 2｜文字比對】偈頌核心短短幾句高度相似，但篇目編排與每首詩背後「何時在何地向誰說」的故事卻大幅不同。",
          "【步驟 3｜正反證據】(✓支持) 韻文極早就廣泛傳唱跨越多語區（另有大犍陀羅千年真跡殘片）；(△限制) 今所見巴利《法句經注》故事背景晚好幾百年才編寫附會。",
          "【步驟 4｜暫時判斷】韻文核心年代甚古；但把旁注生動情節全當作佛陀當場紀實則過度推論。"
        ]
      },
      snp: {
        title: "經集（Suttanipāta，含義品與彼岸道品）",
        steps: [
          "【步驟 1｜版本與經錄】巴利《小部》中公認保留大量古拙韻文方言體（如〈義品〉Aṭṭhakavagga、〈彼岸道品〉Pārāyanavagga、〈犀牛角經〉）。",
          "【步驟 2｜文字比對】早年漢譯如《義足經》（T198）亦有對應漢本，且語言風格早於大量後代工整法數排比條目。",
          "【步驟 3｜正反證據】(✓支持) 多位語言學與歷史研究者視其核心章節為現存最古老層次之佛教偈頌群之一；(△限制) 同一部《經集》裡依然混編有較晚序言與不同時代篇什。",
          "【步驟 4｜暫時判斷】屬重要早期韻文集，仍應拆章檢視個別篇章年代而非整本書一口氣定早。"
        ]
      },
      diamond: {
        title: "金剛經（Vajracchedikā Prajñāpāramitā）",
        steps: [
          "【步驟 1｜版本與經錄】印度早期般若類短篇大乘經；漢譯首推姚秦鳩摩羅什譯（401–413 間，T235），另存玄奘、義淨等六種漢譯本、梵本、藏本及吉爾吉特古寫本。",
          "【步驟 2｜文字比對】強調破除「我相、人相、眾生相、壽者相」與「無住生心」，與早期無常無我思考一脈發展卻呈現嶄新大乘語言體系。",
          "【步驟 3｜正反證據】(✓支持) 確實出土印度與中亞多語早期寫本、思想影響極深；(△限制) 找不到公元前五世紀實物或早年阿含對應同經。",
          "【步驟 4｜暫時判斷】成熟印度早期大乘傑作（約西元前後以降發展成果），而非西元前五世紀現場筆錄。"
        ]
      },
      lotus: {
        title: "法華經（Saddharmapuṇḍarīka Sūtra）",
        steps: [
          "【步驟 1｜版本與經錄】印度早期核心大乘經典；漢譯存竺法護《正法華》（286 CE）及羅什《妙法蓮華經》（406 CE，T262），另有梵藏與克什米爾寫本。",
          "【步驟 2｜文字比對】學界文獻分析清楚看見今傳二十八品非一次寫成，部分品（如〈提婆達多品〉、〈普門品〉長行與重頌關係）在竺法護本與玄奘前後時代可見明顯層次增補。",
          "【步驟 3｜正反證據】(✓支持) 確實印證早期大乘多層累積增廣寫經史；(△限制) 主張一切教導都歸結一佛乘屬於宗派信仰詮釋框架。",
          "【步驟 4｜暫時判斷】極典型「多階段接力增編」的印度重要大乘經典。"
        ]
      },
      avatamsaka: {
        title: "華嚴經（Avataṃsaka Sūtra，六十／八十／四十華嚴）",
        steps: [
          "【步驟 1｜版本與經錄】東晉佛陀跋陀羅六十卷本（T278）、唐實叉難陀八十卷本（T279）、般若四十卷本（T293）與敦煌／藏文資料。",
          "【步驟 2｜文字比對】早期在印度原本各自獨立流通小部經典（如單行〈十地經〉Daśabhūmika、〈入法界品〉Gaṇḍavyūha），直到稍後（西域高昌／印度集成時期）才合併編為宏大部頭。",
          "【步驟 3｜正反證據】(✓支持) 現存單行梵文《十地經》《入法界品》可直接佐證分立後合編歷程；(△限制) 不見於任何前五世紀實證檔案。",
          "【步驟 4｜暫時判斷】「多經合一集大成」的大乘經典組合工程代表。"
        ]
      },
      amitabha: {
        title: "阿彌陀經（Sukhāvatīvyūha 短本，T366）",
        steps: [
          "【步驟 1｜版本與經錄】印度小本淨土經，鳩摩羅什漢譯（約 402 CE，T366）與玄奘《稱讚淨土佛攝受經》（T367）及梵藏通行本。",
          "【步驟 2｜文字比對】T366 346c10–16、347b09–17說西方極樂、少善根福德因緣不足、執持名號一至七日及一心不亂；已核早期多佛段落並非同一淨土敘事，未作全藏窮盡性排除。",
          "【步驟 3｜正反證據】T362、T360、T366各有西方佛國指定段；現存文獻不是佛世逐字紀錄。譯者、精確譯年、其他寫本及圖像證據需另核。",
          "【步驟 4｜暫時判斷】後出淨土信仰的重要經典。指定文本核查不確定初創地或年代，不驗證實際往生結果。"
        ]
      },
      sukh: {
        title: "無量壽經（大本 Sukhāvatīvyūha）",
        steps: [
          "【步驟 1｜版本與經錄】漢文一口氣存有五種現存不同漢譯（如支謙／支婁迦讖古本 T361/T362、題康僧鎧 T360、宋譯 T363 等）並存梵藏大本。",
          "【步驟 2｜文字比對】T362 301a14明說二十四願；T360 268a26–b02另核十念及排除條件、發菩提心等願文。完整願數清點、其他漢譯與年代順序仍待核。",
          "【步驟 3｜正反證據】現存兩種大本的指定段落可直接對讀，但不可由願數差異逕定單線增寫、方向、精確日期及作者；五本及梵藏全本尚未校完。",
          "【步驟 4｜暫時判斷】提供不同傳本比較的文獻材料；須逐願核對及研究經錄，區分譯本差異與歷史增編。"
        ]
      },
      heart: {
        title: "心經（僅約 260 字，現代學者激辯焦點）",
        steps: [
          "【步驟 1｜版本與經錄】現存玄奘譯本（649 CE 以降流行，T251）、題羅什譯《摩訶般若大明咒經》（T250，經錄署名爭議極大）、敦煌與日本梵本。",
          "【步驟 2｜文字比對】中段核心竟與早兩百年羅什 404 年譯出的龐大《大品般若經》（T223〈習應品〉）逐句重合，且通行梵本開頭還少了漢本的「度一切苦厄」（詳下表四段比對）！",
          "【步驟 3｜正反證據】(✓支持回譯論) Attwood 2020 論文整理 T223 重疊與 Sanskrit calque 痕跡（aprāptitvāt）；(✓反論與爭議) 福井文雅 1987/1994 與多位西方學者從陀羅尼儀軌傳統反對純回譯說，且 Attwood 2020 的『故意造作說』非學界共識。",
          "【步驟 4｜暫時判斷】本館誠實列為「學界高度激辯未定案」（且 1992 與 2021 兩篇論文受系統與付費限制未獲全本逐點檢閱）。"
        ]
      },
      surangama: {
        title: "楞嚴經（注意是唐代 T945，非羅什譯同名 T642！）",
        steps: [
          "【步驟 1｜版本與經錄】《大佛頂首楞嚴經》（10 卷，T945）於八世紀初唐代廣州譯場或本土圈出現；務必與早三百年鳩摩羅什從印度真翻出的《首楞嚴三昧經》（T642，2 卷）徹底分開！",
          "【步驟 2｜文字比對】T945 十卷包含大量中國本土陰陽、五行、相生氣化術語及丹道神仙脈絡，與早三百年印度三昧經 T642 內容完全不同。",
          "【步驟 3｜正反證據】(✓歷史疑點) 唐代《開元釋教錄》等早年紀錄曾質疑其傳譯始末，日本中國百年來多名學者判斷為漢地創作／改編；(✓平衡視角) 2022 Jin-Hua Jia 全文論文指出宰相房融等中土文人潤色跨文化譯場實況，反對簡化成一人惡意詐欺。",
          "【步驟 4｜暫時判斷】八世紀中國文化深度重鑄（或本土創寫＋外來框架）代表作，絕不可混淆為公元前印度原本。"
        ]
      },
      qixin: {
        title: "大乘起信論（T1666）",
        steps: [
          "【步驟 1｜版本與經錄】原本就謙稱「論」（後代論師哲學論文），自從沒冒稱佛陀當面宣說之「經」。傳統題印度馬鳴菩薩造、真諦譯（約 6 世紀）。",
          "【步驟 2｜文字比對】用「一心開二門（真如門・生滅門）」統合般若空性與如來藏系統，詞彙深刻貼合六世紀中國南北朝地論／攝論爭論！",
          "【步驟 3｜正反證據】(✓考據線索) 早在唐代智昇疑經錄及法經眾經目錄已存爭議；百年來望月信亨至 Jorgensen (2019) 多認係六世紀漢地哲學大作；(△限制) Jorgensen OUP 專書屬付費目錄未全讀，學界亦有保留討論。",
          "【步驟 4｜暫時判斷】高度疑似六世紀東亞佛學思想傑作（Buswell 視角：重視思想高度，不必只視為贗品）。"
        ]
      },
      yulanpen: {
        title: "盂蘭盆經（T685）",
        steps: [
          "【步驟 1｜版本與經錄】漢藏收錄，題西晉竺法護譯，至今卻找不回對應古代印度梵本或巴利平行完整故事；敦煌與漢地極盛。",
          "【步驟 2｜文字比對】寫目連尊者透過七月十五日眾僧自恣設百味供養，超度墮入餓鬼道的母親與七世父母——精準回應中國孝道與祭祖文化壓力！",
          "【步驟 3｜正反證據】(✓支持在地改寫線索) 太見於中亞與漢地生活習俗語法特徵；(△保留限制) 早年《餓鬼事》等印度故事亦有部分祭食救親意象。",
          "【步驟 4｜暫時判斷】極可能是吸收印度餓鬼救親架構後，在漢地與中亞文化氛圍下整理重塑而成的孝道名經。"
        ]
      },
      fumu: {
        title: "父母恩重難報經",
        steps: [
          "【步驟 1｜版本與經錄】唐宋以至於民間極流傳之漢文孝順經典（敦煌有極多講經圖文寫本）；《開元釋教錄》等古代中國正統經錄即已列入疑偽！",
          "【步驟 2｜文字比對】生動描寫十月懷胎之苦與中國傳統重孝報恩倫理細節，語言文字全呈典型六朝至唐代白話通俗風格。",
          "【步驟 3｜正反證據】(✓正宗經錄自檢) 不必等現代西方學者，古代中國編目錄的高僧自己早已清楚分出它屬於漢地本土撰述。",
          "【步驟 4｜暫時判斷】民間教化孝道的中國本土創寫佛經代表（見敦煌民俗影響極深）。"
        ]
      },
      platform: {
        title: "六祖壇經（中國祖師法語稱「經」的極具代表性傑作）",
        steps: [
          "【步驟 1｜版本與經錄】記錄唐代禪宗六祖惠能於韶州大梵寺說法；也是主流正藏體系中極具代表性以漢地祖師著述卻尊稱「經」的著作（注意：非孤例，尚有其他漢地本土撰述如《父母恩重經》等亦稱「經」）。",
          "【步驟 2｜文字比對】大英圖書館敦煌唐寫本（Or.8210/S.5475）僅一萬多字且故事簡樸；到 1310 年高麗木刻板（BnF Coréen 110）內容竟增加了將近一倍！",
          "【步驟 3｜正反證據】(✓版本對照確鑿) 比較敦煌唐本與元明宗寶通行本，明顯看見後世宗門陸續加進了大量公案問答與宗統細節。",
          "【步驟 4｜暫時判斷】唐代至宋元間不斷擴編成型的中國禪宗原典代表。"
        ]
      },
      tantras: {
        title: "佛教密續（金剛乘密教典籍）",
        steps: [
          "【步驟 1｜版本與經錄】雖早年經典已有少量保護咒（護衛經 Paritta），但系統化的本尊觀想、曼荼羅壇城、灌頂儀式與雙修象徵密續（如無上瑜伽續），約在西元 7 世紀起印度漸次大盛，後完整保留於藏文大藏經。",
          "【步驟 2｜文字比對】呈現中世紀印度宗教與宮廷封臣灌頂禮儀象徵，內容架構明顯晚於早年尼柯耶／阿含階段。",
          "【步驟 3｜正反證據】(✓研究共識) 考古碑銘與西藏翻譯年代確證其盛期在唐代以後中世紀印度；Wedemeyer (2012) 並指出其屬嚴謹大學院符號神學，非原始野蠻迷信。",
          "【步驟 4｜暫時判斷】中世紀印度文化與大學院佛教演進的重要晚期體系，非公元前五世紀歷史佛陀當場對面傳授紀錄。"
        ]
      }
    };

    const sel = $("#s14-text-select"), out = $("#s14-desk-out"), badge = $("#s14-step-badge");
    const stepBtns = allNodes("[data-fstep]");
    let curKey = "nikaya", stepIdx = 0, showAll = false;
    const seenSteps = new Set([0]);
    // Narrow reasoning exercises from existing case data, not new scholarly authentication.
    const dossierMissions = {
  "nikaya": [
    "有人把巴利經集說成佛世現場逐字記錄。",
    "哪份資料直接討論漢譯平行經的核心結構？",
    1,
    "跨語對照可提供早期核心教說線索，不證明今天每句都是原話。",
    "只要有跨語平行經，就能證明每句話皆原樣不變。"
  ],
  "agama": [
    "有人因漢譯年代較晚，就排除它作為早期佛教見證。",
    "哪份資料直接列出阿含與尼柯耶的平行經？",
    1,
    "漢譯可保存其他部派的古老傳承，仍需逐經比較。",
    "漢譯時間較晚，所以其中全部教說必定晚於巴利傳承。"
  ],
  "dhp": [
    "有人把偈頌與所有後附故事視為同一歷史層次。",
    "哪份資料比較偈頌與故事框架？",
    1,
    "韻文核心與故事背景須分層查證。",
    "韻文相似就證明所有故事背景是佛世實錄。"
  ],
  "snp": [
    "有人認定整部《經集》的全部章節同時成書。",
    "哪份資料同時提到古老韻文與混編限制？",
    2,
    "個別篇章可能保存古老層次，不宜把全書視為同一年代。",
    "一部書含早期偈頌，就代表全書所有篇章同時完成。"
  ],
  "diamond": [
    "有人把與無我相關的概念等同於同一部原始經典。",
    "哪份資料比較早期思想與本經的表述？",
    1,
    "思想有連續性，不等於文獻相同或同時形成。",
    "概念相關就證明這部經文逐字見於早期經集。"
  ],
  "lotus": [
    "有人認定現行《法華經》全部內容在一次事件中定型。",
    "哪份資料討論篇章與版本層次？",
    1,
    "版本及篇章差異值得分層研究，不能靠傳統敘事定出每一章年代。",
    "只要有古譯本，現行所有篇章的文字便一定同時形成。"
  ],
  "avatamsaka": [
    "有人把完整大部經與單行經的成書年代混為一談。",
    "哪份資料討論獨立流通的經典與集成？",
    1,
    "單行文獻與集成大部的形成需要分開考察。",
    "存在單行經，就能確定現行全套內容同時形成。"
  ],
  "amitabha": [
    "有人由古譯本直接推斷佛世逐字原話。",
    "哪份資料提供漢譯、梵藏版本的文獻定位？",
    0,
    "版本能提供流傳見證，不能直接證明佛世原話或宗教效果。",
    "古譯本的存在足以證明每個敘事都曾實際發生。"
  ],
  "sukh": [
    "有人說所有《無量壽經》版本的願數完全相同。",
    "哪份資料直接比較不同版本願數？",
    1,
    "所列異本的願數差異應逐本核對，不等於已確定每次編改原因。",
    "只要願數不同，就能斷定所有編譯者都有欺騙意圖。"
  ],
  "heart": [
    "有人只憑相似句便宣布《心經》來源爭議完全結案。",
    "哪份資料同時呈現回譯說與相反研究？",
    2,
    "相似文字可形成來源假說，但需正反論證；未讀全本的研究不冒稱已核。",
    "一處措辭相似，就能終結所有來源爭議並確定作者意圖。"
  ],
  "surangama": [
    "有人把《大佛頂首楞嚴經》T945 與《首楞嚴三昧經》T642 當成同一經。",
    "哪份資料直接辨別兩個經號與版本？",
    0,
    "應先確定所查經號與文本；同名不等於同一經，作者與形成過程另查。",
    "名稱相似，就能把兩部經的譯者、年代與證據全部互用。"
  ],
  "qixin": [
    "有人認定大乘論書的傳統署名已等於作者身分的直接證據。",
    "哪份資料列出作者歸屬爭議與研究取得限制？",
    2,
    "傳統署名與作者考證須分開，未取得全文的研究保留限制。",
    "傳統署名本身足以排除所有作者歸屬問題。"
  ],
  "yulanpen": [
    "有人認定中印故事只要有相似元素就是完全相同的文獻。",
    "哪份資料同時提到本地線索與印度相關故事？",
    2,
    "相似意象可供比較，不證明兩份完整故事的來源、年代完全相同。",
    "故事元素相似就證明完整文本逐字相同。"
  ],
  "fumu": [
    "有人把特定孝親經典的成書問題等同於否定所有孝親教說。",
    "哪份資料討論這部特定經典的經錄與寫本？",
    0,
    "判斷特定文本來源，不等於否定其他早期文獻的孝親教說。",
    "只要某部孝親文獻晚出，所有孝親教說便都不存在於早期佛教。"
  ],
  "platform": [
    "有人拿一幅後世刻本圖像當成敦煌原始寫本。",
    "哪份資料直接比較敦煌寫本與後代刻本？",
    1,
    "比較的是不同見證本；後世刻本不能替代未取得的原寫本。",
    "後世刻本與古寫本同名，就可互相替代原文查證。"
  ],
  "tantras": [
    "有人把早期護衛咒與完整密續制度視為同一歷史層次。",
    "哪份資料直接區分早期護衛經與系統化密續？",
    0,
    "早期與後期相關材料的形式、年代須分層，不由相似性推定全部同時存在。",
    "早期有護衛咒，就足以證明後來全部密續體系同時存在。"
  ]
};
    let dossierProgress = null, dossierSubmit = null, evidenceDesk = null;
    let selectedEvidence = null, selectedJudgment = null;
    function refreshDossierControls(){
      if(!evidenceDesk)return;
      evidenceDesk.hidden=seenSteps.size!==4;
      dossierSubmit.disabled=seenSteps.size!==4||selectedEvidence===null||selectedJudgment===null;
      for(const b of evidenceDesk.querySelectorAll("[data-s14-evidence]"))b.setAttribute("aria-pressed",String(Number(b.dataset.s14Evidence)===selectedEvidence));
      for(const b of evidenceDesk.querySelectorAll("[data-s14-judgment]"))b.setAttribute("aria-pressed",String(b.dataset.s14Judgment===selectedJudgment));
      evidenceDesk.querySelector("#s14-evidence-clip").textContent=selectedEvidence===null?"尚未剪取資料":texts[curKey].steps[selectedEvidence];
    }
    function resetEvidenceDesk(){
      selectedEvidence=null;selectedJudgment=null;
      if(!evidenceDesk)return;
      const m=dossierMissions[curKey];
      evidenceDesk.querySelector("#s14-mission").textContent=m[0];
      evidenceDesk.querySelector("#s14-focus").textContent=m[1];
      evidenceDesk.querySelector("[data-s14-judgment='bounded']").textContent=m[3];
      evidenceDesk.querySelector("[data-s14-judgment='over']").textContent=m[4];
      const buttons=evidenceDesk.querySelector("#s14-judgments");
      if(Object.keys(dossierMissions).indexOf(curKey)%2)buttons.prepend(buttons.querySelector("[data-s14-judgment='over']"));
      else buttons.prepend(buttons.querySelector("[data-s14-judgment='bounded']"));
      evidenceDesk.querySelector("#s14-dossier-receipt").textContent="";
      refreshDossierControls();
    }
    function updateDossier() {
      if (!showAll) seenSteps.add(stepIdx);
      refreshDossierControls();
      if (dossierProgress) dossierProgress.textContent = "此案已逐步調閱 " + seenSteps.size + "／4；展開總覽不等於逐步調閱。";
    }
    const stepNames = ["調閱版本・年代・語言・經錄", "比較實際文字與異文", "對照支持與相異證據", "蓋上具限制的暫時判斷"];

    const renderDesk = () => {
      const t = texts[curKey] || texts.nikaya;
      updateDossier();
      if (badge) badge.textContent = showAll ? `已展開全部 4 個調查步驟｜${t.title}` : `調查進度：步驟 ${stepIdx + 1}／4（${stepNames[stepIdx]}）`;
      stepBtns.forEach((b, i) => b.setAttribute("aria-pressed", String(showAll || i === stepIdx)));
      if (!out) return;
      if (showAll) {
        out.innerHTML = `<strong>${t.title}</strong><ul style="margin:6px 0 0;padding-left:1.3em">${t.steps.map(s => `<li>${s}</li>`).join("")}</ul>`;
      } else {
        out.innerHTML = `<strong>${t.title}</strong><p style="margin:6px 0 0">${t.steps[stepIdx]}</p>`;
      }
    };

    sel?.addEventListener("change", () => { curKey = sel.value; seenSteps.clear(); stepIdx = 0; showAll = false; resetEvidenceDesk(); renderDesk(); });
    stepBtns.forEach(b => b.addEventListener("click", () => { stepIdx = Number(b.dataset.fstep) || 0; showAll = false; renderDesk(); }));
    $("#s14-next-clue")?.addEventListener("click", () => { showAll = false; stepIdx = Math.min(3, stepIdx + 1); renderDesk(); });
    $("#s14-all-clues")?.addEventListener("click", () => { showAll = true; renderDesk(); });
    $("#s14-reset-desk")?.addEventListener("click", () => { seenSteps.clear(); stepIdx = 0; showAll = false; resetEvidenceDesk(); renderDesk(); });
    if (out) {
      const panel = document.createElement("div");
      panel.className = "r83-workbench js-only";
      panel.innerHTML = '<p id="s14-dossier-progress" role="status"></p><div id="s14-evidence-desk" hidden><h4>修復一份有問題的歷史說明</h4><p id="s14-mission"></p><p id="s14-focus"></p><div class="controls" role="group" aria-label="剪取切題資料"><button type="button" data-s14-evidence="0">剪取版本與經錄</button><button type="button" data-s14-evidence="1">剪取文字比對</button><button type="button" data-s14-evidence="2">剪取正反證據</button></div><p class="note" id="s14-evidence-clip" aria-live="polite"></p><p><strong>把原先過度推論改成能由資料支持的說明：</strong></p><div class="controls" id="s14-judgments" role="group" aria-label="修復結論"><button type="button" data-s14-judgment="bounded"></button><button type="button" data-s14-judgment="over"></button></div><p class="note" id="s14-dossier-receipt" role="status"></p></div><button type="button" id="s14-submit-dossier" disabled>檢查證據與收好修復筆記</button>';
      out.after(panel);
      dossierProgress = panel.querySelector("#s14-dossier-progress");
      dossierSubmit = panel.querySelector("#s14-submit-dossier");
      evidenceDesk=panel.querySelector("#s14-evidence-desk");
      for(const b of evidenceDesk.querySelectorAll("[data-s14-evidence]"))b.addEventListener("click",()=>{selectedEvidence=Number(b.dataset.s14Evidence);evidenceDesk.querySelector("#s14-dossier-receipt").textContent="";refreshDossierControls();});
      for(const b of evidenceDesk.querySelectorAll("[data-s14-judgment]"))b.addEventListener("click",()=>{selectedJudgment=b.dataset.s14Judgment;evidenceDesk.querySelector("#s14-dossier-receipt").textContent="";refreshDossierControls();});
      dossierSubmit.addEventListener("click", () => {
        if (seenSteps.size !== 4 || selectedEvidence===null || selectedJudgment===null) return;
        const m=dossierMissions[curKey],receipt=evidenceDesk.querySelector("#s14-dossier-receipt");
        if(selectedEvidence!==m[2]){receipt.textContent="這份資料雖有關聯，卻沒有直接回答案卷的查證問題。請重新剪取切題資料。";return;}
        if(selectedJudgment!=="bounded"){receipt.textContent="結論超出所剪取資料的證明範圍。請修正為有限說明。";return;}
        recordSkill("text", "s14", "s14-dossier");
        dossierProgress.textContent = "案卷四步已逐項調閱，已完成切題證據與有限結論。";
        receipt.textContent=texts[curKey].title+"｜所用資料："+texts[curKey].steps[selectedEvidence]+"｜修正："+m[3]+"（本案是研究練習，不是對經典真偽的認證。）";
      });
      resetEvidenceDesk();
    }
    renderDesk();

    const p223 = $("#s14-p-t223"), p250 = $("#s14-p-t250"), p251 = $("#s14-p-t251"), pSkt = $("#s14-p-skt");
    const segData = {
      seg1: {
        t223: "這一大段裡面<span class=\"parallel-diff\">找不到</span>「觀自在菩薩行深…度一切苦厄」這幾句開頭。",
        t250: "寫作「觀世音菩薩…照見<span class=\"parallel-diff\">五陰空</span>，<span class=\"parallel-diff\">度一切苦厄</span>」（題羅什譯，真實年代爭議仍存）。",
        t251: "寫作「觀自在菩薩…照見<span class=\"parallel-diff\">五蘊皆空</span>，<span class=\"parallel-diff\">度一切苦厄</span>」。",
        skt: "Nattier 2006日譯 pp.19–20 所引梵文小本未列度一切苦厄；本輪未全校梵本。"
      },
      seg2: {
        t223: "早兩百多年翻譯的這段已經寫著：<span class=\"parallel-diff\">「非色異空，非空異色，色即是空，空即是色；受想行識亦如是…無苦集滅道，亦無智亦無得」</span>——字句幾乎相合！",
        t250: "用字同樣緊緊貼著這套羅什 404 年翻譯的老句型（<span class=\"parallel-diff\">五陰</span>與舊式助詞）。",
        t251: "玄奘平日慣改舊譯（「陰」改「蘊」），但核心這段幾乎只微調虛字、強烈貼近羅什舊譯！",
        skt: "Nattier 2006日譯 pp.36–37 以不生等否定句式及其他梵文差異提出回譯論證；此欄是研究所引文字，不是本輪梵本寫本直讀。"
      },
      seg3: {
        t223: "T223 223a20–24 在無智亦無得之後續列果位與佛道；本段未見《心經》的以無所得故接句。",
        t250: "寫成「<span class=\"parallel-diff\">以無所得故</span>，依般若波羅蜜，心無罣礙」。",
        t251: "T251 848c13–15 接「以無所得故」與心無罣礙；此處斷句及梵文對應仍有研究爭議。",
        skt: "Attwood 2020 pp.159–163 轉述 Huifeng 比較：aprāptitvāt 與 anupalambhayogena 有差別，可能支持回譯／重新斷句；未獨立全校梵本。"
      },
      seg4: {
        t223: "T223 223a13–24 指定段未見此短咒，不表示整部《大品般若》沒有任何神咒內容。",
        t250: "書名直接叫《<span class=\"parallel-diff\">摩訶般若波羅蜜大明咒經</span>》，收束於神咒讚嘆。",
        t251: "將核心教義與「<span class=\"parallel-diff\">是大神咒…即說咒曰</span>」合併誦唸。",
        skt: "Nattier 日譯 pp.72–73 注47–48 討論福井陀羅尼與摘編說；未直接核福井原著。"
      },
      seg5: {
        t223: "223a16：是空法非過去、非未來、非現在。",
        t250: "847c16：保留三世空法句。",
        t251: "848c09–10：不增不減後直接接是故空中無色。",
        skt: "三漢文指定段的異讀已直接核對；不能僅憑多一行決定兩心經先後。"
      }
    };
    allNodes("[data-heartseg]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-heartseg]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const s = segData[b.dataset.heartseg];
      if (!s) return;
      if (p223) p223.innerHTML = s.t223;
      if (p250) p250.innerHTML = s.t250;
      if (p251) p251.innerHTML = s.t251;
      if (pSkt) pSkt.innerHTML = s.skt;
    }));


    // S14 Heart Sutra witness folder: only direct comparison cards; no station clue.
    const heartCards = {
      seg1: "起首：T223 223a10–24未見度一切苦厄；T250 847c10–11、T251 848c06–07有。",
      seg2: "核心：T223 223a13–14、T250 847c13–14為非色異空；T251 848c07–08為色不異空。",
      seg5: "取捨：T223 223a16、T250 847c16保留三世空法；T251 848c09–10略去。"
    };
    const heartFolder = new Set();
    let heartCurrent = "seg1";
    const heartFile=$("#s14-heart-file"), heartReset=$("#s14-heart-reset"), heartCount=$("#s14-heart-file-count"), heartList=$("#s14-heart-file-list"), heartVerdict=$("#s14-heart-verdict"), heartRepair=$("#s14-heart-repair"), heartRepairOut=$("#s14-heart-repair-out");
    const heartClearResult=()=>{if(heartRepairOut)heartRepairOut.textContent="請採集三張證據並選擇有限結論，再修復展牌。";};
    const renderHeartFolder=()=>{
      if(!heartFile||!heartReset||!heartCount||!heartList||!heartVerdict||!heartRepair||!heartRepairOut)return;
      const direct=Object.prototype.hasOwnProperty.call(heartCards,heartCurrent), filed=heartFolder.has(heartCurrent);
      heartFile.disabled=!direct;
      heartFile.textContent=direct?(filed?"移除目前證據":"採集目前段落"):"此段不屬本案三張直接比較證據";
      heartFile.setAttribute("aria-pressed",String(filed));
      heartCount.textContent="已採集 "+heartFolder.size+"／3";
      heartList.replaceChildren();
      for(const text of heartFolder.size?[...heartFolder].map(k=>heartCards[k]):["尚無證據"]){
        const li=document.createElement("li");li.textContent=text;heartList.appendChild(li);
      }
      heartRepair.disabled=heartFolder.size!==3||!heartVerdict.value;
    };
    if(heartFile&&heartReset&&heartVerdict&&heartRepair&&heartRepairOut&&heartCount&&heartList){
      allNodes("[data-heartseg]").forEach(btn=>btn.addEventListener("click",()=>{heartCurrent=btn.dataset.heartseg;renderHeartFolder();}));
      heartFile.addEventListener("click",()=>{
        if(!Object.prototype.hasOwnProperty.call(heartCards,heartCurrent))return;
        if(heartFolder.has(heartCurrent))heartFolder.delete(heartCurrent);else heartFolder.add(heartCurrent);
        heartClearResult();renderHeartFolder();
      });
      heartReset.addEventListener("click",()=>{heartFolder.clear();heartVerdict.value="";heartClearResult();renderHeartFolder();});
      heartVerdict.addEventListener("change",()=>{heartClearResult();renderHeartFolder();});
      heartRepair.addEventListener("click",()=>{
        if(heartFolder.size!==3||!heartVerdict.value)return;
        const v=heartVerdict.value;
        heartRepairOut.textContent=v==="bounded"?"已修復展牌：三份漢文指定段有重疊、用詞和取捨差異；回譯方向另需梵漢比較。這不是作者及年代的最後裁決。":v==="order"?"展牌退回：多保留一行不等於成書較早，須另查年代見證。":"展牌退回：共同語句不能確認唯一作者或動機。";
      });
      renderHeartFolder();
    }

    const hOut = $("#s14-heart-out"), hFlow = $("#s14-flow-diagram");
    const hFlows = {
      trad: "路徑示意：古印度梵文母本 →（直接翻譯）→ 漢譯《心經》（T251 / T250）",
      nattier: "路徑示意：羅什漢譯《大品》（404 CE, T223） → 中國編纂漢文精要節本 → 回譯／改寫為今本《心經》梵文本",
      alt: "路徑示意：陀羅尼與般若核心摘本並存傳統（多路徑競合，學界對回譯與「故意造作說」仍無單一共識）"
    };
    const hTexts = {
      trad: "【傳統一直認為的說法：印度原本寫好 → 玄奘翻成中文】困難點是：這樣很難解釋為什麼《心經》最有名那段跟早兩百多年羅什翻的大經字句幾乎一樣，也解釋不了為什麼通行梵文原本缺了開頭的「度一切苦厄」。",
      nattier: "【先在中國整理再回譯的看法】有研究者對字句發現《心經》中段跟早兩百多年翻譯的《大品般若經》幾乎一樣，連古文裡一處特別的詞「以無所得故」轉成梵文時也留下一樣的小疙瘩（Attwood 2020 完整論文看得出這些文字證據；1992英文原刊仍受限但2006公開日譯指定段已讀，2021只有摘要及22節目錄）。另外要分開：有些學者覺得這只是當時常見的重點摘錄，另一位學者個人則推論部分舊本可能屬故意托名——這點學者間還在吵，沒有定論！",
      alt: "【日本學者的不同反對意見】福井文雅早在 1987 年（比 Nattier 1992 還早五年！）就出版專書考察印度與漢地般若神咒傳統；1994 年也曾針對回譯說提出反對論文；2000 年把 1987 年那本書修訂擴編再版（所以 2000 年不是第三個全新證據）。因這批日文專書我們目前只查到圖書館書目、還沒讀過全書，這場學術辯論目前完全沒有誰一家獨勝的最後結論。"
    };
    allNodes("[data-heart]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-heart]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (hFlow) hFlow.textContent = hFlows[b.dataset.heart] || hFlows.trad;
      if (hOut) hOut.textContent = hTexts[b.dataset.heart] || "";
    }));
  })();

  // S15: Interactive Village Courtyard Hotspots & Cultural Shift Explorer (6 zones)
  (() => {
    const visited = new Set(["filial"]);
    let currentScene="filial";
    const out = $("#s15-out"), badge = $("#s15-scene-badge"), cnt = $("#s15-visited-count"), bTxt = $("#s15-before-txt"), aTxt = $("#s15-after-txt");
    const scenes = {
      filial: {
        b: "目前探索現場：1. 家族祠堂與父母",
        before: "早期《善生經》本就教人五事孝敬父母；出家人走「離家遊行」路線。",
        after: "為回應儒家「無後為大」質疑，發展出「出家回向七世父母」與盂蘭盆追思法會。",
        t: "【孝親與家族】其實最早的印度古經早就重視照顧父母；面對中國家族傳統後，更加發展出祭祖孝親與報恩法會。"
      },
      heir: {
        b: "目前探索現場：2. 香火宗族與出家倫理",
        before: "古印度把出家視為超越血脈宗族、依合住僧團傳法。",
        after: "在華人宗法文化下面對「不孝有三，無後為大」張力，出現強調「大孝釋迦、報親恩於法界」的孝道詮釋重塑。",
        t: "【不孝與宗法張力】在高度重視傳宗接代的華人家族倫理下，佛教社群大量發展出結合家庭紀念的倫理敘事。"
      },
      work: {
        b: "目前探索現場：3. 寺院菜園與耕種",
        before: "古印度早期出家戒律限制挖土與損害植物；食物多依托缽或應邀接受施主供養，並非只有每天出門托缽一種方式。",
        after: "遭中國批評「不耕而食」後，逐步形成寺院自給自足的莊園耕種與「一日不作，一日不食」農禪制度。",
        t: "【托缽 vs 自耕農禪】從主要仰賴在家施主供養的出家理想，在中國社會的經濟與制度壓力下，部分寺院發展農禪自耕傳統。"
      },
      blessing: {
        b: "目前探索現場：4. 祈福超度與民間法會",
        before: "早年經典重視個人離貪、持戒與正念觀察苦的止息，不以超薦儀式代替倫理實修。",
        after: "結合華人祖先祭祀與喪葬需求，發展出放焰口、水陸法會與盂蘭盆等龐大民間追薦儀軌（並形成《父母恩重難報經》等在地作品）。",
        t: "【祖先祭祀與儀軌適應】法會與超薦深植華人民間生活，正反映宗教進入他文化後的功能轉換，需與公元前早年形態分開辨識。"
      },
      food: {
        b: "目前探索現場：5. 齋堂三餐與全素",
        before: "巴利《中部》MN 55 說明不見、不聞、不疑為自己而殺的三淨肉；巴利律藏《大品》Kd 6 另列不得食用的特定肉類，兩處來源不可混稱為同一經文。",
        after: "到中國後結合大乘不殺生經典與六世紀梁武帝強力推動，一路演變至約十世紀才成為漢傳全面素食規矩。",
        t: "【三淨肉到十世紀全面素食】早年印度律藏本來就允許三淨肉；十世紀後全面吃全素是漢傳自己的重要發展，不可反過去批評守三淨肉的南傳比丘。"
      },
      state: {
        b: "目前探索現場：6. 官府禮制與叢林",
        before: "古印度早期沙門團體雖偶受王室護持（如阿育王），多半不替皇室編戶與發度牒。",
        after: "進入帝國官僚強大的中國後，形成度牒發放、皇帝設僧錄官及十方大叢林清規體系。",
        t: "【官府禮制與制度重編】出家名額、度牒管制與「拜不拜王者」爭辯，反映佛教走進中央集權帝國後的結構調適。"
      }
    };
    allNodes("[data-cscene]").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.cscene;
      currentScene=k;
      visited.add(k);
      allNodes("[data-cscene]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const s = scenes[k] || scenes.filial;
      if (cnt) cnt.textContent = visited.size + "／6";
      if (badge) badge.textContent = s.b;
      if (bTxt) bTxt.textContent = s.before;
      if (aTxt) aTxt.textContent = s.after;
      if (out) out.textContent = s.t;
    }));
    let repair15;
    const claims={
      filial:["中國佛教的報恩法會證明早期佛教不重視父母。","早期已重視父母，後來法會是另可追溯的在地發展。"],
      heir:["家族倫理上的爭議足以證明出家制度沒有改變。","宗法壓力促進孝道詮釋，不能把後來詮釋當作古印度原樣。"],
      work:["中國寺院農耕證明古印度僧團一向要求自行種植糧食。","早期供養及挖土戒條與後來農禪、寺產制度應分開。"],
      blessing:["後來追薦儀式一律是早期戒定慧的替代品。","早期修行目標與各地追薦儀式須分別研究，不一概否定其宗教價值。"],
      food:["漢傳全面素食能證明巴利 MN 55 從未允許三淨肉。","MN 55 三淨肉、Kd 6 特定肉類限制及漢傳後來素食制度應分開。"],
      state:["後來的度牒證明佛世已有中國的僧官制度。","王室護持與後來中國的度牒、僧官管理是不同制度。"]
    };
    createSnapshotBench({
      anchor:out,id:"s15-snapshot",title:"文化改變前後的對照",
      intro:"到兩處不同的村莊場景收集紀錄，例如家族與齋堂。保存時保留早期已存在的做法與後來適應，不能只留下改變的一半。",
      items:Object.fromEntries(Object.entries(scenes).map(([k,s])=>[k,{title:s.b,lines:["早期："+s.before,"後來："+s.after]}])),
      readKey:()=>currentScene,
      onChange:()=>repair15?.reset(),
      onCompare:(a,b)=>{
        const cases=[a,b].map((key,i)=>{
          const s=scenes[key],c=claims[key],opts=[["over",c[0]],["bounded",c[1]],["erase","只保留後來制度，刪去早期材料"]];
          if(i===1)opts.reverse();
          return {prompt:s.b,material:"早期："+s.before+"　後來："+s.after,options:opts,answer:"bounded",why:c[1]};
        });
        repair15.show(cases);
        return "不同社會條件使制度與儀式產生適應；請按兩處場景的材料修正展牌，不把後期發展冒充佛世制度。";
      }
    });
    repair15=createEvidenceRepair({id:"s15-repair",anchor:$("#s15-snapshot-title")?.parentElement,title:"村莊公告欄：替兩個生活現場修正說法",intro:"每個場景都有早期規範及後來制度。挑選能保留兩者差異的說明。",onSolved:()=>recordSkill("arch","s15","s15-adaptation")});
  })();

  // S16: Physical 6-Book Case + Dual Open-Folio Comparison Workbench (splits Tiansheng & Dafan!) (R8.1 P0 #4)
  (() => {
    const books = {
      early_agama: {
        title: "1. 早期《阿含經》與巴利尼柯耶",
        composedDate: "約公元前 5 至前 1 世紀口傳結集整理",
        publishedDate: "漢譯 4–5 世紀譯出；現代 CBETA / PTS 校訂本",
        witnessDate: "大犍陀羅寫本前1–3c；斯里蘭卡完整巴利寫本主要較晚",
        juanLocator: "巴利四部尼柯耶（SN / MN / DN / AN）及漢譯四阿含（T01–T02，已檢索目錄與代表卷頁）",
        verifiedExcerpt: "DN 16 (dn16:4.8) 與 DA 2 (T01, 17c–18a) 載大迦葉等事蹟及四大教法查證條文；已核對處未載「靈鷲山舉花、唯迦葉微笑」定型故事。",
        missingMaterial: "口傳時期多部派亡佚異本與僅剩殘片之部分犍陀羅／梵文平行寫本未全數存世。",
        judgment: "早期已檢索核心經藏尚未定型收錄拈花微笑情節，但不能單憑未收錄便武斷推論歷史上從未發生任何無言相契教學。"
      },
      dunhuang: {
        title: "2. 唐代敦煌《壇經》古寫本（Or.8210 / S.5475）",
        composedDate: "約 8 世紀（唐代中期整理定型，約 780 CE 前後）",
        publishedDate: "手寫卷子時代無刊印本；1310 高麗木刻本已大幅增訂改寫",
        witnessDate: "9–10 世紀敦煌封存唐五代古寫本（藏大英圖書館）",
        juanLocator: "大英圖書館 IDP Or.8210 / S.5475《南宗頓教最上大乘摩訶般若波羅蜜經六祖惠能大師於韶州大梵寺施法壇經》一卷（與 BnF P.2004 等 1310 版迥異）",
        verifiedExcerpt: null,
        missingMaterial: "IDP 官方數位化頁面設有反機器人安全保護，站內未嵌入原始寫真與人工逐行對勘全文；下方 BnF 1310 年照片係後來高麗木刻擴寫本。",
        judgment: "學界綜述確認敦煌早本《壇經》字數僅約宋元本一半左右，未見後代整套定型靈山拈花公案；誠實保留 IDP 掃描原卷逐行對讀限制。"
      },
      baolin: {
        title: "3. 西元 801 年《寶林傳》（現存殘卷）",
        composedDate: "西元 801 年（唐貞元十七年，智炬著）",
        publishedDate: "原書十卷，部分刊本傳流日本及朝鮮並有零散重刊",
        witnessDate: "今存殘卷本（缺數卷，非完整十卷完本）",
        juanLocator: "《雙峰山曹侯溪寶林傳》十卷本（今主要存卷 1–5 與卷 8 等殘篇；數卷亡佚）",
        verifiedExcerpt: null,
        missingMaterial: "原書亡佚卷帙已不可得，亦尚未在本館開源環境取得經逐葉核校的《寶林傳》殘卷電子定本全文。",
        judgment: "研究綜述（McRae / SEP）記載《寶林傳》系統建構二十八祖西天付法世系，現存部分未見定型「拈花微笑」敘事；因原書殘缺，必須誠實避免把「現存未見」當成「亡佚卷中絕對不存在」。"
      },
      jingde: {
        title: "4. 西元 1004 年《景德傳燈錄》",
        composedDate: "西元 1004 年（北宋景德元年道原纂，楊億等刪定）",
        publishedDate: "北宋官修進呈後頒行入藏",
        witnessDate: "宋元明清各版大藏經及大正藏 T51, no. 2076",
        juanLocator: "CBETA T51, no. 2076（全三十卷完整傳世；卷一「第一祖摩訶迦葉」傳法段）",
        verifiedExcerpt: "在 CBETA 大正藏全目與禪宗研究比對範圍（SEP / 釋惠敏 2013）中，《景德傳燈錄》詳載西天二十八祖傳法頌與迦葉接法事蹟，尚未定型載入「世尊舉花示眾」公案。",
        missingMaterial: "北宋 1004 年前尚未入官修藏經的私人筆記與地方手抄燈錄未必盡收於此書。",
        judgment: "1004 年三十卷完整官方大家譜仍缺該情節，對「北宋初期以後方定型流布」提供了最關鍵的時間下限對照！"
      },
      tiansheng: {
        title: "5. 《天聖廣燈錄》（1029 編成／1036 刊行）",
        composedDate: "西元 1029 年（北宋天聖七年，駙馬都尉李遵勗編纂）",
        publishedDate: "約西元 1036 年（北宋景祐三年正式刊行）",
        witnessDate: "卍新纂續藏 X78, no. 1553 等歷代刻本",
        juanLocator: "卍續藏 X78, no. 1553 卷二（釋迦牟尼佛／摩訶迦葉段）",
        verifiedExcerpt: null,
        missingMaterial: "未直接下載核對卍續藏 X78 逐字標點原掃描版全文，本欄位依釋惠敏 (2013《正觀》65 期) 與 SEP《Chan Buddhism》書目報告整理。",
        judgment: "目前已核對書目研究一致指向：1029 編成、1036 刊行的《天聖廣燈錄》首度在大型官紳刊刻燈錄裡完整定型出現「靈山舉花、迦葉微笑」公案；「編成 vs 刊行」年份必須分開記明。"
      },
      dafan: {
        title: "6. 《大梵天王問佛決疑經》（宋以後爭議文獻）",
        composedDate: "成書年代與編者於宋以後備受疑偽爭議（遠晚於《天聖廣燈錄》或後出依託系統）",
        publishedDate: "宋以後至明清日本流傳多種《拈花品》鈔刻本",
        witnessDate: "卍新纂續藏本（一卷或三卷系統，近代方收入《續藏》等目錄）",
        juanLocator: "《大梵天王問佛決疑經・拈花品》（歷代隋唐經錄皆不載；CBETA / CBC@ 書目列疑偽爭議）",
        verifiedExcerpt: null,
        missingMaterial: "本經無古印度梵本、無敦煌唐寫本，隋唐五代經錄（含《開元釋教錄》）皆無著錄；目前僅依學界書目分類綜述（釋惠敏 2013），未取得全本異本實頁對勘。",
        judgment: "切勿與《天聖廣燈錄》混為同一本書！其雖常被後人當成「拈花源頭經證」，但成書明顯極晚且不見早期印度或唐代譯錄，屬後世宗教思想或文學編撰而非前五世紀口傳古經。"
      }
    };

    // R8.2: directly checked CBETA witnesses, not research summaries.
    const verifiedBooks = {
  "jingde": [
    {
      "label": "《景德傳燈錄》",
      "locator": "T51 no. 2076 p. 205b27–29",
      "quote": "吾以清淨法眼涅槃妙心實相無相微妙正法將付於汝。汝當護持。并勅阿難副貳傳化無令斷絕。",
      "url": "https://github.com/cbeta-git/xml-p5/blob/master/T/T51/T51n2076.xml",
      "meaning": "此段記有迦葉護持法與阿難助傳；未敘述花或微笑。"
    }
  ],
  "tiansheng": [
    {
      "label": "《天聖廣燈錄》",
      "locator": "X78 no. 1553 p. 428c02–05",
      "quote": "如來在靈山說法。諸天献華。世尊持華示眾。迦葉微笑。",
      "url": "https://github.com/cbeta-git/xml-p5/blob/master/X/X78/X78n1553.xml",
      "meaning": "多出了靈山、持華與微笑的細節。"
    }
  ],
  "dafan": [
    {
      "label": "《決疑經》X26 本",
      "locator": "X01 no. 26 p. 418c18–21",
      "quote": "爾時世尊即拈奉獻□色婆羅華。瞬目揚眉。示諸大眾。是時大眾。默然毋措。□□有迦葉□□破顏微笑",
      "url": "https://github.com/cbeta-git/xml-p5/blob/master/X/X01/X01n0026.xml",
      "meaning": "新增瞬目揚眉與大眾默然。□是原版缺字，不自行猜補。"
    },
    {
      "label": "《決疑經》X27 本",
      "locator": "X01 no. 27 p. 442a07–12",
      "quote": "於時長老摩訶迦葉。見佛拈華示眾佛事。即今廓然。破顏微笑。佛即告言是也。我有正法眼藏涅槃妙心。實相無相微妙法門。不立文字。教外別傳。",
      "url": "https://github.com/cbeta-git/xml-p5/blob/master/X/X01/X01n0027.xml",
      "meaning": "本版明寫不立文字與教外別傳。兩本不能合併成一段原文。"
    }
  ]
};
    Object.assign(books.jingde, { juanLocator: "T51 no. 2076 p. 205b27–29", verifiedExcerpt: null, judgment: "所核段落記有付法與阿難助傳，未敘持華微笑；不能由局部缺載推出歷史上絕無此事。" });
    Object.assign(books.tiansheng, { juanLocator: "X78 no. 1553 p. 428c02–05", verifiedExcerpt: null, missingMaterial: "已取得指定 CBETA 電子版段落，未逐頁校對原刻掃描。", judgment: "所核段落明載持華、迦葉微笑；1036 年刊行與1029 年編成須分開，不能確定故事首次口傳時間。" });
    Object.assign(books.dafan, { juanLocator: "X01 no. 26 p. 418c18–21；X01 no. 27 p. 442a07–12", verifiedExcerpt: null, missingMaterial: "已取得兩種 CBETA 指定段落；X26 有缺字，仍未取得可確定作者、初稿與成書年代的早期見證。", judgment: "兩本皆出現拈華微笑，卻有不同細節；不立文字、教外別傳在 X27 原文可見。不可由後出文本倒推佛世實錄。" });
    books.early_agama.verifiedExcerpt = null;
    const opened = new Set();
    let targetSlot = "A", slotA = "early_agama", slotB = "tiansheng";
    const flipState = { a: false, b: false };
    const cnt = $("#s16-opened-count"), out = $("#s16-out"), slotBCard = $("#s16-slot-b"), matrixEl = $("#s16-diff-matrix");

    // Work on actual witness clauses rather than counting opened books.
    const comparisonPanel=document.createElement("div");
    comparisonPanel.className="r83-workbench js-only";
    comparisonPanel.hidden=true;
    matrixEl?.after(comparisonPanel);
    let activePair="", markGroups=[], selectedLimit=null;
    const featurePattern=/(?:持華示眾|拈華示眾|拈奉獻|迦葉[^。]*微笑|破顏微笑)/u;
    const comparisonLimit="只能說明所核段落有無相關措辭；原文未取得保留未知，不能證明佛世事件發生或不存在。";
    function renderEvidenceComparison(){
      const pair=slotB&&slotA!==slotB&&flipState.a&&flipState.b?slotA+"|"+slotB:"";
      comparisonPanel.hidden=!pair;
      if(pair===activePair)return;
      activePair=pair;markGroups=[];selectedLimit=null;comparisonPanel.replaceChildren();
      if(!pair)return;
      const heading=document.createElement("h4");heading.textContent="在見證本上留下拈華、持華或迦葉微笑的查證標記";
      const intro=document.createElement("p");intro.textContent="每個版本單獨判斷。點取原句；若所核段落不含此線索，標記該段未見；無原文則保留未知，不可用研究摘要替代原句。";
      comparisonPanel.append(heading,intro);
      const grid=document.createElement("div");grid.className="r83-snapshot-grid";
      for(const [slot,key] of [["a",slotA],["b",slotB]]){
        const card=document.createElement("div");card.className="r83-snapshot-card";
        const title=document.createElement("h4");title.textContent=slot.toUpperCase()+"｜"+books[key].title;card.append(title);
        const witnesses=verifiedBooks[key]||[];
        for(const [idx,w] of (witnesses.length?witnesses:[null]).entries()){
          const group=document.createElement("div");group.setAttribute("role","group");group.setAttribute("aria-label",w?w.label+" "+w.locator:books[key].title+" 取得狀態");
          const label=document.createElement("p");label.textContent=w?w.label+"｜"+w.locator:"尚未取得可逐字核實的指定段落";group.append(label);
          if(w){const link=document.createElement("a");link.href=w.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="核對 CBETA 原文";group.append(link);}
          const options=document.createElement("div");options.className="controls";group.append(options);
          const clauses=w?(w.quote.match(/[^。！？]+[。！？]?/g)||[w.quote]):[];
          const found=clauses.map((c,i)=>featurePattern.test(c)?String(i):null).filter(x=>x!==null);
          const expected=w?(found.length?found:["absent"]):["unknown"];
          const entry={slot,idx,label:label.textContent,expected,choice:null,buttons:[],choices:{}};
          const add=(value,caption)=>{
            const b=document.createElement("button");b.type="button";b.textContent=caption;b.dataset.s16Mark=slot+":"+idx+":"+value;
            b.setAttribute("aria-pressed","false");entry.choices[value]=caption;entry.buttons.push(b);
            b.addEventListener("click",()=>{entry.choice=value;for(const x of entry.buttons)x.setAttribute("aria-pressed",String(x===b));refresh();});
            options.append(b);
          };
          clauses.forEach((c,i)=>add(String(i),c));
          add("absent","所核段落未見這類措辭");
          add("unknown","未取得原文，無法判定");
          markGroups.push(entry);card.append(group);
        }
        grid.append(card);
      }
      comparisonPanel.append(grid);
      const prompt=document.createElement("p");prompt.textContent="這些標記最多可以支持什麼結論？";comparisonPanel.append(prompt);
      const limits=document.createElement("div");limits.className="controls";limits.setAttribute("role","group");limits.setAttribute("aria-label","判斷證據範圍");
      for(const [value,caption] of [["over","某一版本未見記載，就能斷定佛世絕無此事。"],["bounded",comparisonLimit]]){
        const b=document.createElement("button");b.type="button";b.dataset.s16Limit=value;b.textContent=caption;b.setAttribute("aria-pressed","false");limits.append(b);
        b.addEventListener("click",()=>{selectedLimit=value;for(const x of limits.querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b));refresh();});
      }
      comparisonPanel.append(limits);
      const submit=document.createElement("button");submit.type="button";submit.id="s16-submit-comparison";submit.textContent="核對標記，留下對讀筆記";comparisonPanel.append(submit);
      const result=document.createElement("p");result.id="s16-comparison-result";result.className="note";result.setAttribute("role","status");comparisonPanel.append(result);
      function refresh(){submit.disabled=selectedLimit===null||markGroups.some(g=>g.choice===null);result.textContent="已標記 "+markGroups.filter(g=>g.choice!==null).length+"／"+markGroups.length+" 個見證本或取得狀態。";}
      submit.addEventListener("click",()=>{
        if(submit.disabled)return;
        if(markGroups.every(g=>g.expected.includes("unknown"))){result.textContent="兩本都沒有可逐字核實的段落。請至少選一本有原文見證的書，才能完成原文對讀。";return;}
        const errors=markGroups.filter(g=>!g.expected.includes(g.choice));
        if(errors.length){result.textContent="需要修正："+errors.map(g=>g.label).join("；")+"。請區分相關原句、所核段落未見與尚未取得。";return;}
        if(selectedLimit!=="bounded"){result.textContent="結論超出證據範圍，局部未見不等於歷史上不存在。";return;}
        recordSkill("text","s16","s16-chan");
        result.textContent="對讀完成｜"+markGroups.map(g=>g.label+"："+g.choices[g.choice]).join("；")+"｜"+comparisonLimit;
      });
      refresh();
    }
    const buildMetaList = (b, flipped, key) => {
      const witnesses = verifiedBooks[key] || [];
      const origLine = witnesses.length
        ? witnesses.map(w => `<li class="s16-evidence-leaf"><strong>${w.label} · ${w.locator}</strong><blockquote>${w.quote}</blockquote><p>${w.meaning}</p><a class="src" href="${w.url}" target="_blank" rel="noopener noreferrer">查看 CBETA 原文</a></li>`).join("")
        : `<li><strong>已核對原文／範圍：</strong><em>目前尚未取得可逐字核實原文全文（依公開目錄與研究綜述報告）</em></li>`;
      if (!flipped) {
        return `
          <li><strong>書名：</strong>${b.title}</li>
          <li><strong>成書年代：</strong>${b.composedDate}</li>
          <li><strong>刊行年代：</strong>${b.publishedDate}</li>
          <li><strong>現存見證本年代：</strong>${b.witnessDate}</li>
          <li><strong>具體卷頁定位：</strong>${b.juanLocator}</li>
        `;
      }
      return `
        ${origLine}
        <li><strong>缺失或受限材料：</strong>${b.missingMaterial}</li>
        <li><strong>研究判斷及限制：</strong>${b.judgment}</li>
      `;
    };

    const renderBook = (prefix, key, label) => {
      const b = books[key];
      if (!b) return;
      if ($("#s16-" + prefix + "-tag")) $("#s16-" + prefix + "-tag").textContent = label;
      if ($("#s16-" + prefix + "-title")) $("#s16-" + prefix + "-title").textContent = b.title;
      const metaEl = $("#s16-" + prefix + "-meta");
      if (metaEl) metaEl.innerHTML = buildMetaList(b, flipState[prefix], key);
      const flipBtn = document.querySelector(`[data-s16flip="${prefix}"]`);
      if (flipBtn) {
        flipBtn.setAttribute("aria-pressed", String(flipState[prefix]));
        flipBtn.textContent = flipState[prefix] ? "📘 翻回封面與年代卷頁卡" : "📖 翻到內頁檢視原文與缺失";
      }
    };

    const renderDesk = () => {
      if (cnt) cnt.textContent = opened.size + "／6";
      allNodes("[data-s16target]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.s16target === targetSlot)));
      allNodes("[data-chan]").forEach(b => {
        const k = b.dataset.chan;
        const inA = k === slotA, inB = k === slotB;
        b.classList.toggle("is-in-a", inA);
        b.classList.toggle("is-in-b", !inA && inB);
        b.setAttribute("aria-pressed", String(inA || inB));
        const tag = $("#s16-tag-" + k);
        if (tag) tag.textContent = inA && inB ? "同時在 A / B" : inA ? "已在比較欄 A" : inB ? "已在比較欄 B" : "書架上";
      });
      renderBook("a", slotA, slotB ? "比較欄 A" : "單獨檢閱 A");
      if (slotB && books[slotB]) {
        if (slotBCard) slotBCard.hidden = false;
        renderBook("b", slotB, "比較欄 B");
        if (matrixEl) {
          matrixEl.textContent = slotA === slotB ? "你拿了同一本書，換一本才有比較價值。" : !flipState.a || !flipState.b ? "任選兩冊、翻開內頁：找一找不同文獻的實際措辭。" : "兩冊已攤開。請在下面逐本標記原文線索或取得限制，翻頁本身不等於完成比較。";
        }
        if (out) out.textContent = `桌上有 ${books[slotA].title} 與 ${books[slotB].title}。拖一本書到左右桌面，或先選桌面再點書；翻開內頁才算完成檢閱。`;
      } else {
        if (slotBCard) slotBCard.hidden = true;
        if (matrixEl) matrixEl.innerHTML = `<strong>單一文獻精讀模式：</strong>目前只抽出 <u>${books[slotA].title}</u>（成書：${books[slotA].composedDate}）。點選「下一步抽書放入：右側比較台 B」可隨時加開第二本書對讀。`;
        if (out) out.textContent = `目前僅單獨檢閱：【${books[slotA].title}】。`;
      }
      renderEvidenceComparison();
    };

    allNodes("[data-s16target]").forEach(b => b.addEventListener("click", () => {
      targetSlot = b.dataset.s16target === "B" ? "B" : "A";
      renderDesk();
    }));
    allNodes("[data-s16flip]").forEach(b => b.addEventListener("click", () => {
      const slot = b.dataset.s16flip === "b" ? "b" : "a";
      flipState[slot] = !flipState[slot];
      const key = slot === "a" ? slotA : slotB;
      if (key && flipState[slot]) opened.add(key);
      renderDesk();
      if (flipState[slot] && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) $("#s16-" + slot + "-meta")?.animate?.([{opacity:.35,transform:"translateX(7px)"},{opacity:1,transform:"translateX(0)"}],{duration:220});
    }));
    const placeBook = (k, slot) => {
      if (!Object.hasOwn(books,k)) return;
      if (slot === "B") { if (slotB !== k) flipState.b = false; slotB = k; }
      else { if (slotA !== k) flipState.a = false; slotA = k; }
      targetSlot = slot;
      renderDesk();
    };
    allNodes("[data-chan]").forEach(b => {
      b.draggable = true;
      b.addEventListener("dragstart", e => e.dataTransfer?.setData("text/plain", "dhamma-book:" + b.dataset.chan));
      b.addEventListener("click", () => placeBook(b.dataset.chan, targetSlot));
    });
    for (const slot of ["A", "B"]) {
      const table = $("#s16-slot-" + slot.toLowerCase());
      table?.addEventListener("dragover", e => { e.preventDefault(); });
      table?.addEventListener("drop", e => {
        e.preventDefault();
        const value = e.dataTransfer?.getData("text/plain") || "";
        if (value.startsWith("dhamma-book:")) placeBook(value.slice(12), slot);
      });
    }
    $("#s16-swap")?.addEventListener("click", () => {
      if (!slotB) return;
      [slotA, slotB] = [slotB, slotA];
      [flipState.a, flipState.b] = [flipState.b, flipState.a];
      renderDesk();
    });
    $("#s16-clear-b")?.addEventListener("click", () => {
      slotB = null;
      targetSlot = "A";
      renderDesk();
    });
    $("#s16-reset")?.addEventListener("click", () => {
      slotA = "early_agama"; slotB = "tiansheng"; targetSlot = "A";
      flipState.a = false; flipState.b = false;
      opened.clear();
      renderDesk();
    });
    renderDesk();
  })();

  // S17: Dual-Facet Tibet Historical/Faith Clue Splitter + Peelable Visual Layers + Zoomable Map
  (() => {
    const s17Map = createMapZoomController("s17", 800, 300);
    const s17Readout = $("#s17-active-readout");
    allNodes("[data-s17focus]").forEach(b => b.addEventListener("click", () => {
      const f = b.dataset.s17focus;
      allNodes("[data-s17focus]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (f === "india") {
        s17Map.setFocus(346, 176);
        if (s17Readout) s17Readout.innerHTML = "<strong>目前地圖焦點：北印度大寺群（7 世紀以後）</strong>｜那爛陀與超戒寺等大學院為印度後期中觀／因明與成熟密續的重要發源端。";
      } else {
        s17Map.setFocus(412, 128);
        if (s17Readout) s17Readout.innerHTML = "<strong>目前地圖焦點：西藏桑耶寺（約 779 年）</strong>｜赤松德贊王室建寺與同期石碑，保存大量日後印度毀佚的論典藏譯。";
      }
    }));
    const items = {
      tb1: {
        label: "題目 1：「西元 779 年吐蕃國王支持建立了桑耶寺，現場留有同時期石碑記載建寺與法脈確立。」",
        archTxt: "歷史檔案與考古層：桑耶寺建築與同時期王室石刻碑銘留有明確紀年紀錄（779 CE）。",
        faithTxt: "宗教與文學詮釋層：後世傳記常加上降伏神魔的敘事；這層意義歸宗教文學，不替代石碑紀年。",
        recArch: "has_arch", recFaith: "no_faith",
        why: "✓ 拆解準確！桑耶寺石碑與王室建築年代有現場石刻和檔案直接支持，這項歷史史實不靠宗教信仰才能成立（至於後世伴隨的神異降魔敘事才另歸宗教文學／信仰）。"
      },
      tb2: {
        label: "題目 2：「西藏用藏文保存了好大批印度本土後來燒毀找不到的古老佛學論著與密教文獻。」",
        archTxt: "歷史檔案與考古層：甘珠爾／丹珠爾確存大量譯文，並可與現存尼泊爾／中亞梵文殘片互證對讀。",
        faithTxt: "宗教與文學詮釋層：至於密續法門是否為公元前釋迦牟尼親自面對面密傳，則屬宗派內信心議題，非中世紀譯史本身。",
        recArch: "has_arch", recFaith: "no_faith",
        why: "✓ 拆解準確！藏文甘珠爾／丹珠爾裡真找得到大部譯典，還常能跟零碎梵文出土殘片對讀——這是實實在在的文獻保存檔案（但密續是否佛陀當場親傳則屬信仰／歷史演變另題）。"
      },
      tb3: {
        label: "題目 3：「十一世紀起藏傳伏藏傳統記載『蓮花生大士早把秘密經卷埋於土地或心中待幾百年後挖掘』，但薩迦班智達曾公開批評部分伏藏。」",
        archTxt: "歷史檔案與考古層：伏藏文獻遲至十一世紀後才集中見諸記載，且歷史上確曾受薩迦班智達等人公開質疑（有文字限制與時代落差）。",
        faithTxt: "宗教與文學詮釋層：相信秘密伏藏乃八世紀蓮師跨越時空預藏並由伏藏師依神聖加持開啟，屬於不可被考古證實亦非單純科學否證之宗教信仰。",
        recArch: "late_record", recFaith: "faith_present",
        why: "✓ 拆解精確！這種「既有 11 世紀以來才記載出土的宗派歷史檔案，又有無法實證的神聖預藏秘密心識信念」的複雜主題，正該分成：出土文字較晚且存在教內批評（檔案限制）＋ 對預藏祕密啟示之信任（信仰層）！"
      },
      tb4: {
        label: "題目 4：「『活佛轉世與 1792 清廷金瓶掣籤制度』——那位被尋訪出來的孩子，真的就是前世同一位心識人物再生嗎？」",
        archTxt: "歷史檔案與考古層：十三世紀噶瑪巴起發展轉世制度、明清政教往來及 1792 年金瓶掣籤均屬有大量文書依據的制度史實。",
        faithTxt: "宗教與文學詮釋層：『這位孩子就是前世同一位上師心識輪迴轉生』屬於超驗的心識信仰領域，檔案與歷史科學完全無法證明或推翻。",
        recArch: "has_arch", recFaith: "faith_present",
        why: "✓ 完全正確！這就是最不能硬塞進單一箱子的典型！『十三世紀噶瑪巴起發展轉世制度、1792 年乾隆制定金瓶掣籤』完全是有據可查的政教歷史檔案（左邊）；『心識前世再生實有』則是考古與科學儀器完全無法證實也無法推翻的宗教信仰（右邊）！"
      }
    };
    let cur = "tb1", pickArch = null, pickFaith = null, peeled = false;
    const solved=new Set();
    let progress=null;
    const tText = $("#s17-item-text"), tOut = $("#s17-result"), archTxt = $("#s17-layer-arch-txt"), faithTxt = $("#s17-layer-faith-txt");
    const faithCard = $("#s17-layer-faith"), peelBtn = $("#s17-peel-toggle");
    const renderLayers = () => {
      const d = items[cur];
      if (archTxt) archTxt.textContent = d.archTxt;
      if (faithTxt) faithTxt.textContent = d.faithTxt;
      if (faithCard) faithCard.classList.toggle("is-peeled", peeled);
      if (peelBtn) {
        peelBtn.setAttribute("aria-pressed", String(peeled));
        peelBtn.textContent = peeled ? "合回「檔案層 × 信仰層」對照視圖" : "把右層宗教詮釋掀開，單看下方檔案底層";
      }
    };
    const evalPair = () => {
      if (!pickArch || !pickFaith || !tOut) return;
      const d = items[cur];
      const ok = pickArch === d.recArch && pickFaith === d.recFaith;
      const detail=d.why.replace(/^✓\s*[^！!]*[！!]\s*/,"");
      if (ok) {
        solved.add(cur);
        tOut.textContent="✓ 拆解得非常清楚！"+detail;
        if(solved.size>=2)recordSkill("faith","s17","s17-split");
      } else {
        solved.delete(cur);
        const wrong=[pickArch!==d.recArch?"檔案層":null,pickFaith!==d.recFaith?"信仰層":null].filter(Boolean);
        tOut.textContent="待修正："+wrong.join("、")+"。"+detail;
        recordTicket("s17-split-"+cur, "第 17 關・雙面線索分離器", d.label, "「檔案有無」或「信仰詮釋」分類與史料記載還沒對齊", "跨區史料檔案與宗派信仰意義應各自獨立評估，不互相當成另一邊的替代品。", d.why);
      }
      if(progress)progress.textContent="已完成 "+solved.size+"／4 份雙層案例；至少兩份不同案例才取得比較線索。";
    };
    peelBtn?.addEventListener("click", () => { peeled = !peeled; renderLayers(); });
    allNodes("[data-tibet-item]").forEach(b => b.addEventListener("click", () => {
      cur = b.dataset.tibetItem;
      pickArch = null; pickFaith = null;
      allNodes("[data-tibet-item]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      allNodes("[data-tarch],[data-tfaith]").forEach(x => x.setAttribute("aria-pressed", "false"));
      if (tText) tText.textContent = items[cur].label;
      if (tOut) tOut.textContent = "請同時選定左邊「檔案狀態」與右邊「是否含信仰成分」來拆解這題！";
      renderLayers();
    }));
    allNodes("[data-tarch]").forEach(b => b.addEventListener("click", () => {
      pickArch = b.dataset.tarch;
      allNodes("[data-tarch]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      evalPair();
    }));
    allNodes("[data-tfaith]").forEach(b => b.addEventListener("click", () => {
      pickFaith = b.dataset.tfaith;
      allNodes("[data-tfaith]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      evalPair();
    }));
    progress=document.createElement("p");progress.id="s17-case-progress";progress.className="r83-progress js-only";progress.setAttribute("role","status");progress.textContent="已完成 0／4 份雙層案例。";
    tOut?.after(progress);
    renderLayers();
  })();

  // S18: Vanishing Libraries Sandbox (+ Live Qualitative Bar Meters)
  (() => {
    const out = $("#s18-out"), stIn = $("#s18-st-india"), stSl = $("#s18-st-sl"), stCn = $("#s18-st-china"), stDh = $("#s18-st-dunhuang");
    const bIn = $("#s18-bar-india"), bSl = $("#s18-bar-sl"), bCn = $("#s18-bar-china"), bDh = $("#s18-bar-dunhuang");
    const vIn = $("#s18-val-india"), vSl = $("#s18-val-sl"), vCn = $("#s18-val-china"), vDh = $("#s18-val-dunhuang");
    const setSt = (el, cls, txt) => { if (el) { el.className = "badge " + cls; el.textContent = txt; } };
    const setBar = (bar, valEl, pct, txt) => {
      if (bar) bar.style.width = pct + "%";
      if (valEl) valEl.textContent = txt;
    };
    function calc() {
      const checks = allNodes("[data-pol]:checked").map(c => c.dataset.pol);
      const war = checks.includes("war"), elite = checks.includes("elite"), canon = checks.includes("canon"), copy = checks.includes("copy");
      const msg = [];
      if (war) msg.push("戰火或拆廟讓木造藏書庫遭殃");
      if (elite) msg.push("大寺太仰賴王室土地卻疏遠民間，贊助換人就變脆弱");
      if (canon) msg.push("朝廷《開寶藏》只挑特定書目刻版（沒挑上的書更易流失）");
      if (copy) msg.push("多抄複本、刻石與跨國翻譯大幅救回了古書");

      if (war && elite) { setSt(stIn, "warn", "戰亂＋斷援重創"); setBar(bIn, vIn, 12, "雙重脆化（低存留條件）"); }
      else if (war) { setSt(stIn, "warn", "戰火摧毀風險"); setBar(bIn, vIn, 26, "高度脆弱"); }
      else if (elite) { setSt(stIn, "", "少掉民間支持"); setBar(bIn, vIn, 45, "依賴菁英單線風險"); }
      else { setSt(stIn, "ok", "局部暫時保存"); setBar(bIn, vIn, copy ? 78 : 60, "尚稱穩定"); }

      if (copy) { setSt(stSl, "ok", "抄傳與跨區救回"); setBar(bSl, vSl, war ? 68 : 88, "跨區接力修復"); }
      else if (war) { setSt(stSl, "warn", "海島單點也脆危"); setBar(bSl, vSl, 30, "單點危機高"); }
      else { setSt(stSl, "", "看條件變化"); setBar(bSl, vSl, 52, "未開跨區複本"); }

      if (canon && copy) { setSt(stCn, "ok", "刻藏＋石經雙重護身"); setBar(bCn, vCn, 92, "刻藏與石經並行（未收者仍失）"); }
      else if (canon) { setSt(stCn, "ok", "挑進正典書單得救"); setBar(bCn, vCn, 68, "入藏者留存・未入藏者易失"); }
      else if (war) { setSt(stCn, "warn", "沒進書單恐失傳"); setBar(bCn, vCn, 22, "木刻與散本雙失風險"); }
      else { setSt(stCn, "", "零散抄本流傳"); setBar(bCn, vCn, 44, "零星流傳"); }

      if (copy) { setSt(stDh, "ok", "沙漠封洞＋外地留存"); setBar(bDh, vDh, 90, "乾燥封存＋跨區抄本"); }
      else { setSt(stDh, "", "無複本一燒全無"); setBar(bDh, vDh, war ? 18 : 38, "無異地複本風險"); }

      if (out) out.textContent = msg.length
        ? "目前看到：" + msg.join("；") + "。所以後人看得到的古書，永遠只是當年存在過的一部分！"
        : "勾選右側歷史條件，看古代的書有多不容易才活到今天。";
    }
    allNodes("[data-pol]").forEach(c => c.addEventListener("change", calc));
    $("#s18-reset")?.addEventListener("click", () => { allNodes("[data-pol]").forEach(c => { c.checked = false; }); calc(); });
    calc();

    // Deterministic, explicitly fictional archival preservation experiment.
    // Individual manuscript identity survives only while at least one copy exists.
    const mount = $("#politics .play");
    if (mount) {
      const board = document.createElement("section");
      board.className = "r83-workbench js-only";
      board.setAttribute("aria-labelledby", "s18-copy-title");
      board.innerHTML = '<h3 id="s18-copy-title">藏書救援：你只有三次抄寫機會</h3><p>這是虛構的三館三卷實驗，不是古代史料或損失機率。甲館原有三份不同經卷，乙、丙館起初沒有複本。任務：用同一個甲館消失事件，分別保留零卷、部分經卷、全部三卷，觀察保存策略改變了哪些材料能被後人看見。最後修復展牌。你只有三次抄寫機會，反覆抄同一卷不等於保存更多種文獻。</p><p id="s18-copy-budget" class="r83-progress"></p><div id="s18-copy-grid" class="r83-copy-grid"></div><p id="s18-copy-observations" class="r83-progress" role="status"></p><div class="r83-controls"><label>要抄的經卷 <select id="s18-copy-book"><option value="甲卷">甲卷</option><option value="乙卷">乙卷</option><option value="丙卷">丙卷</option></select></label><label>存入哪一館 <select id="s18-copy-dest"><option value="乙館">乙館</option><option value="丙館">丙館</option><option value="甲館">甲館</option></select></label><button type="button" id="s18-copy-send">抄寫一份複本</button></div><div class="r83-controls"><label>模擬哪一館失去藏書 <select id="s18-copy-disaster"><option value="甲館">甲館</option><option value="乙館">乙館</option><option value="丙館">丙館</option></select></label><button type="button" id="s18-copy-shock">模擬藏書消失</button><button type="button" id="s18-copy-undo" disabled>復原上一步</button><button type="button" id="s18-copy-reset">重新開局</button></div><p id="s18-copy-result" class="result" role="status"></p>';
      mount.append(board);
      const q = id => board.querySelector("#s18-copy-" + id);
      const books = ["甲卷", "乙卷", "丙卷"], places = ["甲館", "乙館", "丙館"];
      const initial = () => ({ sites: { "甲館": [...books], "乙館": [], "丙館": [] }, budget: 3, lostSite: null });
      let state = initial(), history = [], observations = new Map();
      const repair = createEvidenceRepair({id:"s18-repair",anchor:board,title:"文獻館重新開幕：修復歷史展牌",intro:"現在用你親手觀察的三種結果，辨別文獻留存、文獻形成與歷史事實。這是虛構實驗，不是古代資料統計。",onSolved:()=>recordSkill("arch","s18","s18-archive")});
      function offerRepair(){
        if(state.lostSite!=="甲館"||surviving().length!==3||observations.size!==3)return;
        repair.show([
          {prompt:"存活者偏差",material:"同一甲館消失：無複本："+observations.get("none")+"；部分救援："+observations.get("partial")+"；全部救援："+observations.get("full")+"。",options:[["complete","只要今天找得到某一卷，就能證明古代只有這一卷。"],["bounded","現存材料受到保存方式影響；不能由存留集合反推全部原始內容。"],["false","只要藏書遺失，就能證明後來所有經典都是偽造。"]],answer:"bounded",why:"本實驗只改變保存安排，未改變原來三卷曾經存在的設定；現存與原有範圍不能混同。"},
          {prompt:"複本與原文",material:"三卷都有異地複本，甲館消失後三卷仍可讀取；本模型未模擬抄寫異文、編輯或年代。",options:[["bounded","能保存更多卷，不代表複本逐字等同最初原本；還要做版本比對。"],["authentic","救回三卷便已證明三卷逐字由佛陀親說。"],["rate","本次救回比例就是古代佛典實際留存率。"]],answer:"bounded",why:"存在、文字一致性、年代與歷史歸屬是不同問題；虛構試驗不能當成歷史統計。"}
        ]);
      }
      const surviving = () => books.filter(b => places.some(p => state.sites[p].includes(b)));
      function renderCopies(message) {
        q("budget").textContent = "剩餘抄寫機會：" + state.budget + "／3；現在仍有複本的不同經卷：" + surviving().length + "／3";
        q("observations").textContent = "同一災害實驗：" + observations.size + "／3。無複本：" + (observations.get("none")||"待試") + "；部分救援：" + (observations.get("partial")||"待試") + "；全部救援：" + (observations.get("full")||"待試") + "。";
        q("grid").replaceChildren(...places.map(p => {
          const item = document.createElement("div");
          item.className = "r83-copy-site";
          const heading = document.createElement("strong");
          heading.textContent = p + (state.lostSite === p ? "（藏書已消失）" : "");
          item.append(heading);
          books.forEach(b => {
            const book = document.createElement("span");
            const exists = state.sites[p].includes(b);
            book.className = "r83-copy-book" + (exists ? " is-present" : "");
            book.textContent = b + (exists ? " · 存" : " · 無");
            item.append(book);
          });
          return item;
        }));
        q("send").disabled = !state.budget || !!state.lostSite;
        q("shock").disabled = !!state.lostSite;
        q("undo").disabled = history.length === 0;
        q("result").textContent = message;
      }
      const remember = () => history.push(JSON.parse(JSON.stringify(state)));
      q("send").addEventListener("click", () => {
        const b = q("book").value, p = q("dest").value;
        if (!state.budget || state.lostSite || !books.includes(b) || !places.includes(p)) return;
        if (state.sites[p].includes(b)) { renderCopies(p + "已經有" + b + "；沒有消耗抄寫機會，請選另一館或另一卷。"); return; }
        if (!surviving().includes(b)) return;
        remember();
        state.sites[p].push(b);
        state.budget--;
        renderCopies(b + "已新增一份異地複本。現在可再分散其他經卷，或模擬藏書消失。");
      });
      q("shock").addEventListener("click", () => {
        const p = q("disaster").value;
        if (state.lostSite || !places.includes(p)) return;
        remember();
        state.sites[p] = [];
        state.lostSite = p;
        const remain = surviving(), lost = books.filter(b => !remain.includes(b));
        repair.reset();
        if (p === "甲館") {
          const kind = remain.length===0 ? "none" : remain.length===books.length ? "full" : "partial";
          observations.set(kind, remain.length+"／3卷（"+(remain.join("、")||"沒有")+"）");
        }
        const compared = observations.size >= 2;
        renderCopies(p + "藏書消失。仍可查閱：" + (remain.join("、") || "沒有") + "；已無任何複本：" + (lost.join("、") || "沒有") + "。" + (compared ? "已比較不同保存結果。": "") + (p!=="甲館"?" 此次是另一館的災害，不列入同一甲館的對照。":observations.size===3?" 三個對照已取得；以三卷全存的結果修復歷史展牌。":" 復原後改變抄寫安排，取得尚缺的對照。"));
        offerRepair();
      });
      q("undo").addEventListener("click", () => {
        if (!history.length) return;
        state = history.pop();
        repair.reset();
        renderCopies("已復原上一個操作；可保留本輪觀察，改變抄寫決策再比較。");
      });
      q("reset").addEventListener("click", () => {
        state = initial(); history = []; observations.clear(); repair.reset();
        renderCopies("新開局：三份原卷都在甲館，本輪對照已清除。");
      });
      renderCopies("先試不抄寫就讓甲館消失，再復原並留下異地複本。請保留部分及全部救援兩種結果。");
    }
  })();

  // S19: 5-Stage Single-Temple Cross-Section Timeline (#s19-slider + Law/Vinaya Sync)
  (() => {
    const out = $("#s19-out"), eb = $("#s19-era-badge"), et = $("#s19-era-title"), slider = $("#s19-slider");
    const dMed = $("#s19-d-med"), dRes = $("#s19-d-res"), dFam = $("#s19-d-fam"), dAdm = $("#s19-d-admin");
    const lnLaw = $("#s19-line-law"), lnVin = $("#s19-line-vinaya");
    const order = ["india", "shinran", "edo", "meiji", "modern"];
    const eras = {
      india: {
        b: "⏳ 時代一｜兩千多年前古印度", ti: "離開家庭生活、僧產公有、靠集會自律",
        med: "大殿坐禪講經", res: "獨身清修僧寮", fam: "（不傳子孫私產）", adm: "合住僧團自治",
        law: "古印度王室可護持或規範僧團秩序，尚無近現代國家全面登錄寺院戶籍法。",
        vinaya: "律藏規範離家獨身；廟產屬公有（saṅgha），不採親子血緣繼承。",
        t: "古印度出家理想是離開原生家庭獨身清修、廟產屬公有，並不傳給親生子女。"
      },
      shinran: {
        b: "⏳ 時代二｜13 世紀親鸞開創先例", ti: "淨土真宗「非僧非俗」與公開成家傳承",
        med: "念佛道場空間", res: "住持生活住宅", fam: "公開成家與血緣法嗣", adm: "道場家族傳承",
        law: "鐮倉幕府時期宗派多元，尚非全體全國寺院皆走同一家族傳承制。",
        vinaya: "親鸞以在家身分信仰生活突破律藏獨身框架；天台、禪宗等主流寺刹仍多持出家規。",
        t: "十三世紀親鸞開創淨土真宗公開成家與世襲住持先例，這發生在明治維新前六百年！"
      },
      edo: {
        b: "⏳ 時代三｜江戶幕府「寺請制／檀家制」", ti: "寺院兼作國家戶籍登記與祖先喪葬據點",
        med: "檀家法會與葬儀", res: "住持專職居所", fam: "地方家寺維持傳繼", adm: "戶籍／寺請行政櫃台",
        law: "德川幕府嚴密推行寺請制度，規定人民必隸屬寺院並登錄戶口、防禁基督教。",
        vinaya: "名義戒律與現實生活並存：部分寺院事實上形成類似家族事業運作結構。",
        t: "江戶時代透過「寺請制」把寺院跟百姓家族戶口綁定，許多地方寺院因此需要固定後代接班管理。"
      },
      meiji: {
        b: "⏳ 時代四｜1868 神佛分離 × 1872 太政官 133 號佈告", ti: "重點：國家准許婚食等行為，不是強迫每個人結婚！",
        med: "宗教建築改組", res: "住持生活民法化", fam: "娶妻吃肉刑禁解除", adm: "近代神佛分離管制",
        law: "1868 年推動神佛分離（並波及廢佛毀釋）；明治五年四月二十五日（1872）太政官第133號布告，據國立國會圖書館參考資料庫所引《法令全書》：「自今僧侶肉食妻帯蓄髪等可爲勝手事」。這是國家准許，不是宗派戒律正文。",
        vinaya: "國家法令的准許不等於宗派修改戒律，更不等於每一間寺院的實際行為。",
        t: "1872 年明治政府准許僧侶肉食、妻帶、蓄髮等，而不是強迫所有日本僧人結婚！法令原件影像本次未取得，展館所引為圖書館轉錄。"
      },
      modern: {
        b: "⏳ 時代五｜當代日本寺院現場的真實多樣性", ti: "家族世襲住持寺院與嚴格獨身修道院／尼眾並存",
        med: "現代講堂與坐禪", res: "住持家眷住宅／僧堂並存", fam: "多數男子寺院走世襲傳承", adm: "法人與檀家營運",
        law: "戰後憲法保障政教分離；多數寺院依宗教法人法及家產制度延續。",
        vinaya: "曹洞宗大本山永平寺訓練期間與不少日本比丘尼僧團仍嚴守獨身清規——不可把全部日本佛教徒一概而論！",
        t: "今天的日本同時看得到「代代相傳的家族住持寺院」與「嚴格獨身的本山道場及比丘尼僧眾」，切忌以偏概全。"
      }
    };
    let currentEra = "india";
    const setEra = (k) => {
      const idx = Math.max(0, order.indexOf(k));
      const key = order[idx];
      currentEra = key;
      const e = eras[key];
      allNodes("[data-jpera]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.jpera === key)));
      if (slider) slider.value = String(idx);
      if (eb) eb.textContent = e.b;
      if (et) et.textContent = e.ti;
      if (dMed) dMed.textContent = e.med;
      if (dRes) dRes.textContent = e.res;
      if (dFam) dFam.textContent = e.fam;
      if (dAdm) dAdm.textContent = e.adm;
      if (lnLaw) lnLaw.textContent = e.law;
      if (lnVin) lnVin.textContent = e.vinaya;
      if (out) out.textContent = e.t;
    };
    slider?.addEventListener("input", () => setEra(order[Number(slider.value) || 0]));
    allNodes("[data-jpera]").forEach(b => b.addEventListener("click", () => setEra(b.dataset.jpera)));
    setEra("india");
    let repair19;
    const boundary19 = {
      india: ["古印度出家規範可以直接證明所有歷史寺院都從未有過私產。","律藏規範與僧團在各時代的實際財產、家庭生活是兩類問題，須另外找史料。"],
      shinran: ["親鸞的宗派傳統代表當時全日本僧侶都已結婚。","中世宗派的婚配與傳承不能外推至其他宗派；個人事蹟與家族制度也須分開。"],
      edo: ["有寺請制度就足以證明每座寺院住持都由子女接任。","國家管理制度與寺院家庭經營的關係仍需個別史料，不能單憑寺請制度推知全國世襲。"],
      meiji: ["國家准許婚食等行為就是所有宗派命令僧侶結婚。","國家法令的許可不等於宗派規範改變，也不能證明實際婚配比率。"],
      modern: ["一座寺院的家族經營或獨身修行就能代表現代日本全部寺院。","個別寺院實況不能推出全國比率；須查各宗派規範及具代表性的調查。"]
    };
    createSnapshotBench({
      anchor:out, id:"s19-snapshot", title:"寺院制度的時光對照",
      intro:"滑到兩個不同時代，將國家法律線、僧團規範及寺院生活固定在 A／B 格。再替兩份材料與一則真實法令修復展牌。",
      items:Object.fromEntries(order.map(k=>[k,{title:eras[k].b,lines:["國家法律："+eras[k].law,"宗派戒律："+eras[k].vinaya,"生活："+eras[k].ti]}])),
      readKey:()=>currentEra,
      onChange:()=>repair19?.reset(),
      onCompare:(a,b)=> {
        const cases=[a,b].map((key,i)=>{
          const e=eras[key], [over,bounded]=boundary19[key];
          const options=[["over",over],["bounded",bounded],["erase","只留下國家或宗派的單一說法，省略其他材料。"]];
          if(i===1)options.reverse();
          return {prompt:"展牌 "+(i===0?"A｜":"B｜")+e.b,material:"展館歷史概述（非全部原典已核）："+e.law+"　"+e.vinaya,options,answer:"bounded",why:bounded};
        });
        cases.push({prompt:"原始法令查證｜明治五年太政官第133號",material:"《法令全書》第五卷之一，明治五年四月二十五日（據國立國會圖書館參考資料庫轉錄）：自今僧侶肉食妻帯蓄髪等可爲勝手事。國立公文書館原件影像本次未取得。",options:[["command","下令所有僧侶必須結婚"],["permission","國家准許婚食等行為；不能推知宗派戒律、後續行政規則或所有人的實際選擇"],["unchanged","證明佛世律藏本來要求僧侶結婚"]],answer:"permission",why:"「可爲勝手事」表達許可，不是義務；歷史法令的支持範圍與實際宗教生活分開。"});
        repair19.show(cases);
        return "國家准許不是宗派要求所有人結婚。請根據已保存的兩個時代及法令，修復三塊展牌。";
      }
    });
    repair19=createEvidenceRepair({id:"s19-repair",anchor:$("#s19-snapshot-title")?.parentElement,title:"寺院展覽開幕前：三塊展牌等待修復",intro:"你是展覽編輯。先從史料找出能支持的結論，再處理訪客把國家許可誤解成宗派命令的說法。兩份概述並非逐字原典；法令須另看資料來源。",onSolved:()=>recordSkill("check","s19","s19-compare")});
    const sources19=document.createElement("p");
    sources19.className="small";
    sources19.append("查證入口：");
    for(const [href,label] of [
      ["https://crd.ndl.go.jp/reference/entry/index.php?id=1000225880&page=ref_view","《法令全書》第133號引文（神戶市立中央圖書館／國立國會圖書館資料庫）"],
      ["https://www.digital.archives.go.jp/item/1385781","國立公文書館原件目錄（太00493100-01000）"],
      ["./history-research.html#c19-001","研究命題與既有來源限制"]
    ]){
      const link=document.createElement("a");link.href=href;link.textContent=label;sources19.append(link,document.createTextNode("　"));
    }
    $("#s19-repair-title")?.after(sources19);
  })();

  // S20: Women Ordination Relay Map + Place Chips + Dual Viewpoint Scale + Zoom Readout
  (() => {
    const s20Map = createMapZoomController("s20", 800, 380);
    const rOut = $("#s20-relay-out"), baton = $("#s20-baton");
    const readout = $("#s20-active-readout");
    const pts = { early: [198, 140.9], nanjing: [528.4, 89.9], revival96: [215.3, 163.3], bhutan: [259.3, 139.6] };
    const focusTitle = { early: "古印度早期（恆河流域）", nanjing: "五世紀斯里蘭卡與南京（抵達／重受）", revival96: "鹿野苑／菩提伽耶（1996–98 年）", bhutan: "不丹王國（2022／2025 年）" };
    const relays = {
      early: "【早年記載與各派異文】早期經典記載女性出家一樣能修成大成就；至於要求尼眾從屬男眾的「八敬法」，研究各派古律的學者發現不同派別細節歧異，顯示可能經歷過後世增補演變。",
      nanjing: "【五世紀｜斯里蘭卡→南京】《比丘尼傳》僧果傳記 429 年尼眾抵達、433 年鐵薩羅等十一尼至，續記南林寺重受；慧果傳記 432 年五人重受，寶賢傳記 434 年南林寺重受。事件及日期須分辨，不把抵達日期當成所有重受戒的確定日期。",
      revival96: "【1996 鹿野苑／1998 菩提伽耶｜跨國合作復戒】當代南傳透過跨國請師幫忙（1998 年含臺灣佛光山等漢傳師長參與協助）舉辦復戒，但東南亞各國官方或宗派承認程度至今仍有差別。",
      bhutan: "【2022 與 2025 不丹大型授戒】2022 年不丹首度替 144 位女眾授具足戒；2025 年 11 月第二屆，主辦方公布來自 14 國共 265 位受戒（部分新聞寫近 270 位）。"
    };
    const setRelay = (k) => {
      allNodes("[data-wrelay]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.wrelay === k)));
      const pt = pts[k] || pts.early;
      if (baton) { baton.setAttribute("cx", String(pt[0])); baton.setAttribute("cy", String(pt[1])); }
      if (rOut) rOut.textContent = relays[k] || "";
      if (readout) readout.innerHTML = `<strong>目前地圖焦點：${focusTitle[k] || k}</strong>｜${relays[k] || ""}`;
      s20Map.setFocus(pt[0], pt[1]);
    };
    allNodes("[data-wrelay]").forEach(b => b.addEventListener("click", () => setRelay(b.dataset.wrelay)));
    const vOut = $("#s20-view-out");
    allNodes("[data-wview]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-wview]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (vOut) vOut.textContent = b.dataset.wview === "open"
        ? "支持跨派別協力恢復的一方指出：古戒本曾記錄特殊情況下的變通做法，《比丘尼傳》亦記五世紀斯里蘭卡尼眾來華及重受戒；該記載不能單獨證明逐代法脈未斷。"
        : "強調依本派舊律條嚴守的一方認為：既然該地本派原有尼眾傳承已中斷，就不能隨便拿別派戒規來替換算數——兩方各有依據，本館不代裁判誰對誰錯。";
    }));

    const relayHost = $("#women .play");
    if (relayHost) {
      const panel = document.createElement("section"); panel.className = "r83-workbench js-only";
      panel.innerHTML = '<h3>把四份受戒歷史檔案排回年代</h3><p>用上下移動把檔案排序。這是年代排列，不是一條從未中斷的傳承線；地圖及原有說明可隨時查閱。排完還須修復四份展牌，才能完成練習。</p><div id="s20-order-list" class="r83-order-list"></div><div class="r83-controls"><button type="button" id="s20-order-check">檢查年代順序</button><button type="button" id="s20-order-reset">重新打散</button></div><p id="s20-order-status" role="status"></p>';
      relayHost.append(panel);
      const list = panel.querySelector("#s20-order-list"), result = panel.querySelector("#s20-order-status");
      const chronological = ["early","nanjing","revival96","bhutan"];
      let ordering = ["bhutan","early","revival96","nanjing"];
      function renderOrder() {
        list.replaceChildren(...ordering.map((k,i) => {
          const row = document.createElement("div"); row.className = "r83-order-card"; row.dataset.relayOrder = k;
          const info = document.createElement("div");
          const name = document.createElement("strong"); name.textContent = (i+1) + ". " + focusTitle[k];
          const detail = document.createElement("p"); detail.textContent = relays[k]; info.append(name,detail);
          const ctr = document.createElement("div"); ctr.className = "r83-order-actions";
          for (const delta of [-1,1]) {
            const b = document.createElement("button"); b.type = "button"; b.textContent = delta < 0 ? "上移" : "下移";
            b.dataset.move = delta < 0 ? "up" : "down"; b.setAttribute("aria-label",(delta<0?"上移":"下移")+focusTitle[k]);
            b.disabled = i+delta<0 || i+delta>=ordering.length;
            b.addEventListener("click", () => {
              [ordering[i],ordering[i+delta]]=[ordering[i+delta],ordering[i]];
              renderOrder(); repair20.reset(); result.textContent = "已移動 " + focusTitle[k] + "。";
              const newRow = list.querySelector('[data-relay-order="'+k+'"]');
              const nextButton = newRow?.querySelector('button[data-move="'+b.dataset.move+'"]:not([disabled])') || newRow?.querySelector("button:not([disabled])");
              nextButton?.focus();
            });
            ctr.append(b);
          }
          row.append(info,ctr);return row;
        }));
      }
      const repair20=createEvidenceRepair({
        id:"s20-repair",anchor:panel,title:"傳承檔案室：四份材料，四種證據界線",
        intro:"展館即將開幕，四塊展牌被寫得太肯定。請依各案的材料種類修復；早期律文、後世僧傳、現代事件與當代律學認定不可互相替代。",
        onSolved:()=>recordSkill("arch","s20","s20-chronology")
      });
      const relayCases=[
        {prompt:"早期律藏｜不同版本的八敬法",material:"C11-012／E46：六傳承的敬法次序與受具程序存在差異。C20-003／E64：AN 8.51 肯定女性能證四果，MN 73 與 SA 964 記比丘尼漏盡；證果能力不等於所有制度規範相同。",options:[["same","各部律文字完全相同，故可確定佛世制定日期"],["variant","可比較各傳承保留的敘事與規範異文，不能直接確定形成日期"],["none","有異文就表示女性出家從未存在"]],answer:"variant",why:"異文提供傳承比較的材料，不能單獨裁定最初制定年代或當代律學效力。"},
        {prompt:"南京渡海傳戒｜三傳年代檔案",material:"C20-002／E62：同一部《比丘尼傳》記432年五人重受、433年十一尼至、434年南林寺重受。不能強行把不同事件併為一個日期。展館已直接核對指定三傳電子原文。",options:[["bounded","區分抵達與重受，保留三傳年代差異；不能以之證明所有中間世代"],["chain","兩個年代已足證其間每一代傳承無間斷"],["erase","後世史料一律沒有研究價值"]],answer:"bounded",why:"三傳同出一部僧傳，不是三件獨立同時代文書；各代師承與現代合律性另查。"},
        {prompt:"1996／1998 復戒｜跨國合作",material:"既有 C20-001／E28 收錄復戒研究與不同律學意見。復戒活動及其法律或宗派承認是不同問題。",options:[["everyone","有跨國活動就代表所有僧團都已承認"],["bounded","可研究跨國合作與受戒活動；各地各派的認定另查"],["never","仍有爭議就表示活動沒有發生"]],answer:"bounded",why:"事件發生與所有宗派是否承認，必須以各自證據判斷。"},
        {prompt:"不丹｜2025 年人數口徑",material:"既有 E28 登錄主辦方公布 14 國、265 位受戒；部分報導使用近 270 位。",options:[["sum","265 與近270應相加為兩場授戒"],["proof","受戒人數直接證明每一派律學均已一致"],["report","保留主辦方265位與媒體約數的不同口徑，不重複加總或外推承認"]],answer:"report",why:"精確公布值與媒體約數是同一事件的不同記述；不由人數推論各派法律或宗教認定。"}
      ];
      const sources20=document.createElement("p");sources20.className="small";
      for(const [href,label] of [["./history-research.html#c11-012","六傳承原典與異文（C11-012）"],["./history-research.html#c20-001","歷史與當代受戒史（C20-001）"],["./history-research.html#e28","E28 取得範圍"],["./history-research.html#c20-002","三傳年代對讀（C20-002）"],["./history-research.html#e62","固定原典（E62）"],["./history-research.html#c20-003","早期經典與女性解脫（C20-003）"],["./history-research.html#e64","巴漢原典（E64）"]]){
        const a=document.createElement("a");a.href=href;a.textContent=label;sources20.append(a,document.createTextNode("　"));
      }
      $("#s20-repair-title")?.after(sources20);
      panel.querySelector("#s20-order-check").addEventListener("click", () => {
        const wrong = ordering.findIndex((k,i)=>k!==chronological[i]);
        if(wrong>=0){repair20.reset();result.textContent="第 "+(wrong+1)+" 格還未排對；可回頭看每份檔案的年代，移動後再查。";return;}
        result.textContent="年代排列完成：早期文獻、5 世紀渡海、1990 年代復戒、2022／2025 不丹授戒。史料只證明不同事件，不能把空缺年代補成無間斷師承。";
        repair20.show(relayCases);
      });
      panel.querySelector("#s20-order-reset").addEventListener("click",()=>{ordering=["bhutan","early","revival96","nanjing"];renderOrder();repair20.reset();result.textContent="已重新打散。";});
      renderOrder();
      result.textContent="先看年代，再上下移動檔案。";
    }

  })();

  // S21: Taiwan Photo Synchronizer (#s21-slider) + Modern Myths
  (() => {
    const tOut = $("#s21-tw-out"), mOut = $("#s21-mod-out"), slider = $("#s21-slider");
    const order = ["qing", "jp", "postwar", "modern"];
    const eras = {
      qing: "【清代到近代早期】觀音菩薩、祖先祭祀跟地方神明常常同在一座廟裡（下方已標亮約百年前的艋舺龍山寺老照片！）。",
      jp: "【1895–1945 日本時代】日本宗派來臺設別院、推動教育與組織化運動（下方已標亮約 1932 年西本願寺臺灣別院老照片）。",
      postwar: "【1945 戰後重建與人間佛教】來臺法師建立規範傳戒、太虛與印順推動貼近人群的「人間佛教」（下方標亮當代佛光山實景，組織創於 1967，非戰後初期老照）。",
      modern: "【20 世紀後期至今的多元現場】解嚴後大型慈善、醫療與教育並起（下方已標亮 2011 臺北慈濟醫院外觀照，只拍建築不拍路人保護隱私）。"
    };
    const setTw = (k) => {
      const idx = Math.max(0, order.indexOf(k));
      const key = order[idx];
      allNodes("[data-twera]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.twera === key)));
      allNodes("[data-twphoto]").forEach(card => card.classList.toggle("is-active", card.dataset.twphoto === key));
      if (slider) slider.value = String(idx);
      if (tOut) tOut.textContent = eras[key] || "";
    };
    slider?.addEventListener("input", () => setTw(order[Number(slider.value) || 0]));
    allNodes("[data-twera]").forEach(b => b.addEventListener("click", () => setTw(b.dataset.twera)));
    const myths = {
      phil: "把佛教講成純哲學或心理學，是近百多年亞洲改革者面對西方科學跟殖民衝擊時重新定位出的樣子——早年古書照樣寫到諸天鬼神與宗教求解脫。",
      science: "古代修行思考有深刻的地方，但並不是早年每一條宇宙觀跟宗教信念都能交給現代自然科學實驗室驗證。",
      mindfulness: "抽離倫理的「現代正念」，近年心理研究提醒部分人不當或密集打坐可能出現強烈焦慮、恐懼或抽離等不適——身心生病請找正規醫生，勿當醫療替代品！",
      charity: "投入救災跟辦醫院是很了不起的現代實踐，但不能反過來以為兩千五百年前的印度托缽僧人也是開辦現代化醫院與大學運作。"
    };
    allNodes("[data-modclaim]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-modclaim]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (mOut) mOut.textContent = myths[b.dataset.modclaim] || "";
    }));

    const photoGrid = $("#s21-photo-grid");
    if (photoGrid) {
      const cards = [...photoGrid.querySelectorAll("[data-twphoto]")];
      const kinds = { qing:"historical", jp:"historical", postwar:"modern", modern:"modern" };
      const panel = document.createElement("section"); panel.className = "r83-workbench js-only";
      panel.innerHTML = '<h3>照片鑑識桌：別把新照片當舊證據</h3><p>從下方四張照片選一張，把它放進同時代歷史照片或當代實景的證據盤。可以回頭調閱拍攝資訊，隨時取回重放。四張都分對後，再修復展牌，判斷照片本身能支持的結論。</p><div class="r83-snapshot-grid" id="s21-photo-bins"><div class="r83-snapshot-card"><strong>同時代歷史照片</strong><div id="s21-bin-historical"></div></div><div class="r83-snapshot-card"><strong>當代實景／公共建築</strong><div id="s21-bin-modern"></div></div></div><div class="r83-photo-desk" id="s21-photo-selected"></div><div class="r83-controls"><button type="button" id="s21-place-historical">放入歷史照片盤</button><button type="button" id="s21-place-modern">放入當代實景盤</button><button type="button" id="s21-photo-reset">全部取回</button></div><p id="s21-photo-status" role="status"></p>';
      photoGrid.before(panel);
      const result = panel.querySelector("#s21-photo-status"), desk = panel.querySelector("#s21-photo-selected");
      const placed = new Map(), selections = new Map();
      let selected = "qing";
      const labelFor = k => cards.find(c=>c.dataset.twphoto===k)?.querySelector("h4")?.textContent || k;
      const repair21=createEvidenceRepair({
        id:"s21-repair",anchor:panel,title:"照片鑑識室：修復四張過度推論的展牌",
        intro:"四張照片都是歷史研究的材料，但一張建築照不會自動證明制度、財務或信仰。依拍攝日期、畫面與原始館藏入口，替每張展牌留下有限結論。",
        onSolved:()=>recordSkill("arch","s21","s21-photo")
      });
      const photoCases=[
        {prompt:"IMG09｜龍山寺前水池",material:"館內權利清冊：寺院創於1738年，照片約攝於1895–1922年；畫面呈現寺廟、水池等。",options:[["founded","是1738年創建當天的照片"],["bounded","是約1895–1922年的地方寺院場景；不能獨立證明全臺信仰結構"],["all","證明清代全臺所有寺院制度一致"]],answer:"bounded",why:"建廟日期不等於拍攝日期；單一場景不能代表全臺歷史。"},
        {prompt:"IMG10｜西本願寺臺灣別院",material:"館內權利清冊：大橋捨三郎書刊圖版，約1932年；照片顯示別院本堂。",options:[["all","可證全部日治僧侶均隸屬該宗派"],["education","可由建築外觀直接證明各校課程與所有女性教育活動"],["bounded","可支持日治時期該別院建築存在；教育與制度細節另查史料"]],answer:"bounded",why:"照片可呈現建築，但教育活動、制度及代表性需以其他資料查證。"},
        {prompt:"IMG11｜佛光山當代實景",material:"館內權利清冊：組織創於1967年；照片攝於2025-10-05之前，為當代園區，確切拍攝日未列。",options:[["bounded","支持當代園區的可見景象，不能冒充1967年或1945年初期照片"],["founded","組織創於1967年，因此照片也拍於1967年"],["all","證明兩千年前僧團的所有建築與制度完全相同"]],answer:"bounded",why:"照片年代、組織創立與古代制度需要三種不同的證據。"},
        {prompt:"IMG12｜臺北慈濟醫院外觀",material:"館內權利清冊：醫院2005年啟用，照片攝於2011-10-23；可見公共建築外觀。",options:[["finance","可從外觀判定醫院所有財務與醫療成果"],["bounded","支持2011年該公共建築外觀；服務成效、財務與其他團體的歷史需另查"],["ancient","證明早期僧團已經經營相同的現代醫院"]],answer:"bounded",why:"實景支持可見場景，不是財務報表、醫療研究或古代制度記錄。"}
      ];
      const sources21=document.createElement("p");sources21.className="small";
      for(const [href,label] of [["https://commons.wikimedia.org/wiki/File:Pond_before_the_Banka_Longshan_Temple.jpg","IMG09"],["https://commons.wikimedia.org/wiki/File:Honganji_Taiwan_Betsuin_(1932).jpg","IMG10"],["https://commons.wikimedia.org/wiki/File:Fo_Guang_Shan_-_FoGuangShan5227.jpg","IMG11"],["https://commons.wikimedia.org/wiki/File:Buddhist_Tzu_Chi_General_Hospital,_Taipei_Branch_20111023a.jpg","IMG12"],["./history-research.html#c21-002","臺灣佛教史研究與限制"]]){
        const a=document.createElement("a");a.href=href;a.textContent=label;sources21.append(a,document.createTextNode("　"));
      }
      $("#s21-repair-title")?.after(sources21);
      function showSelected() {
        const card = cards.find(c=>c.dataset.twphoto===selected);
        if(!card)return;
        const img=card.querySelector("img"), tag=card.querySelector(".tag");
        desk.replaceChildren();
        if(img) { const copy=img.cloneNode(false);copy.loading="lazy";copy.removeAttribute("style");desk.append(copy); }
        const p=document.createElement("p"); p.textContent=labelFor(selected)+"｜"+(tag?.textContent||"拍攝資訊待查");desk.append(p);
        for(const [k,b] of selections)b.setAttribute("aria-pressed",String(k===selected));
      }
      function showBins() {
        for(const kind of ["historical","modern"]){
          const bin=panel.querySelector("#s21-bin-"+kind);
          bin.replaceChildren(...[...placed].filter(([,v])=>v===kind).map(([k])=>{
            const b=document.createElement("button");b.type="button";b.textContent="取回："+labelFor(k);
            b.addEventListener("click",()=>{placed.delete(k);repair21.reset();selected=k;showBins();showSelected();selections.get(k)?.focus();result.textContent="已取回該照片。";});return b;
          }));
        }
      }
      for(const card of cards){
        const k=card.dataset.twphoto,b=document.createElement("button");b.type="button";b.dataset.photoSelect=k;b.textContent="送到鑑識桌";
        card.append(b);selections.set(k,b);
        b.addEventListener("click",()=>{selected=k;showSelected();result.textContent="已選取 "+labelFor(k)+"，請依拍攝年代及實際可證範圍放入證據盤。";desk.scrollIntoView({block:"nearest",behavior:"auto"});panel.querySelector("#s21-place-historical").focus({preventScroll:true});});
      }
      const place = kind => {
        if (kinds[selected]!==kind) { result.textContent="先讀照片拍攝資訊。組織創立年代不是照片拍攝年代；照片只能證明它所記錄的場景，不足以單獨證明整段歷史。";return; }
        const newlyPlaced=!placed.has(selected);
        placed.set(selected,kind);showBins();
        result.textContent="已放入："+labelFor(selected)+"（"+placed.size+"／4）。"+(placed.size===4?"兩張歷史照與兩張當代實景已分開；現代照片不可以倒推早期制度。":"可再選另一張照片。");
        if(placed.size===4&&newlyPlaced)repair21.show(photoCases);
      };
      panel.querySelector("#s21-place-historical").addEventListener("click",()=>place("historical"));
      panel.querySelector("#s21-place-modern").addEventListener("click",()=>place("modern"));
      panel.querySelector("#s21-photo-reset").addEventListener("click",()=>{placed.clear();repair21.reset();selected="qing";showBins();showSelected();result.textContent="全部取回，重新比較。";});
      showBins();showSelected();result.textContent="先查看拍攝資訊，再決定哪一盤適合它。";
    }

  })();

  // S22: Final Detective Desk, Commemorative Card & Environment-Aware Scannable QR PNG Share
  (() => {
    const isPreviewEnv = root.dataset.channel === "candidate-preview" || location.pathname.includes("/The-Naked-Dhamma-preview");
    const SITE_URL = isPreviewEnv
      ? "https://t14210184.github.io/The-Naked-Dhamma-preview/history.html"
      : "https://t14210184.github.io/The-Naked-Dhamma/history.html";
    const checks = allNodes(".audit-check"), sample = $("#audit-case"), customInput = $("#s22-custom-claim");
    let selected = "";
    const cases = {
      "拈花微笑是否有早期文獻？": "回第 16 關比對工作台：早年敦煌本還沒這段，一直到約 1029／1036 年北宋書裡才首次完整登場——晚出不減哲學意境，但非當場實錄！",
      "《伽藍經》是否叫人只相信自己？": "回第 04 關小鎮偵探：不是「喜歡就好」，還要看會不會讓人更貪、更氣、傷害別人以及明理人會不會稱讚！",
      "「佛陀曾說…」心靈語錄圖卡": "先問查得到哪部經嗎？查不到具體出處時，先收進「目前還不知道」最穩當！"
    };
    allNodes(".s22-strata").forEach((el, idx) => { if (idx === 0) el.open = true; });
    $("#s22-strata-expand-all")?.addEventListener("click", () => allNodes(".s22-strata").forEach(el => { el.open = true; }));
    $("#s22-strata-collapse")?.addEventListener("click", () => allNodes(".s22-strata").forEach(el => { el.open = false; }));

    // Pure-JS ISO/IEC 18004 Version 4-L (33x33) Deterministic Byte-Mode QR Encoder (n=100, k=80, ec=20)
    function buildQrMatrix(text) {
      const N = 33;
      const bytes = Array.from(new TextEncoder().encode(text));
      const exp = new Uint8Array(256), log = new Uint8Array(256);
      let x = 1;
      for (let i = 0; i < 255; i++) {
        exp[i] = x; log[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
      }
      const gfMul = (a, b) => (a && b) ? exp[(log[a] + log[b]) % 255] : 0;
      let gen = [1];
      for (let i = 0; i < 20; i++) {
        const next = new Array(gen.length + 1).fill(0);
        for (let j = 0; j < gen.length; j++) {
          next[j] ^= gen[j];
          next[j + 1] ^= gfMul(gen[j], exp[i]);
        }
        gen = next;
      }

      const bits = [];
      const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
      pushBits(0b0100, 4);
      pushBits(bytes.length, 8);
      for (const b of bytes) pushBits(b, 8);
      pushBits(0, Math.min(4, 80 * 8 - bits.length));
      while (bits.length % 8 !== 0) bits.push(0);
      let padIdx = 0;
      while (bits.length < 80 * 8) {
        pushBits(padIdx++ % 2 === 0 ? 0xEC : 0x11, 8);
      }

      const data = new Array(80);
      for (let i = 0; i < 80; i++) {
        let v = 0;
        for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
        data[i] = v;
      }
      const rem = [...data, ...new Array(20).fill(0)];
      for (let i = 0; i < 80; i++) {
        const factor = rem[i];
        if (factor) for (let j = 0; j <= 20; j++) rem[i + j] ^= gfMul(gen[j], factor);
      }
      const codewords = [...data, ...rem.slice(80)];
      const stream = [];
      for (const cw of codewords) for (let b = 7; b >= 0; b--) stream.push((cw >> b) & 1);

      const grid = Array.from({ length: N }, () => new Uint8Array(N));
      const func = Array.from({ length: N }, () => new Uint8Array(N));
      const setF = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) { grid[r][c] = v ? 1 : 0; func[r][c] = 1; } };

      const drawFinder = (r0, c0) => {
        for (let dr = -1; dr <= 7; dr++) {
          for (let dc = -1; dc <= 7; dc++) {
            const on = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
              (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
            setF(r0 + dr, c0 + dc, on ? 1 : 0);
          }
        }
      };
      drawFinder(0, 0);
      drawFinder(0, N - 7);
      drawFinder(N - 7, 0);

      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setF(26 + dr, 26 + dc, (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) ? 1 : 0);
        }
      }
      for (let i = 8; i <= N - 9; i++) {
        setF(6, i, i % 2 === 0 ? 1 : 0);
        setF(i, 6, i % 2 === 0 ? 1 : 0);
      }
      setF(4 * 4 + 9, 8, 1);

      const reserveFormat = () => {
        for (let i = 0; i <= 8; i++) {
          if (!func[8][i]) func[8][i] = 1;
          if (!func[i][8]) func[i][8] = 1;
        }
        for (let i = N - 8; i < N; i++) {
          if (!func[8][i]) func[8][i] = 1;
          if (i >= N - 7 && !func[i][8]) func[i][8] = 1;
        }
      };
      reserveFormat();

      let sIdx = 0, dir = -1, row = N - 1, col = N - 1;
      while (col > 0) {
        if (col === 6) col--;
        while (row >= 0 && row < N) {
          for (let dx = 0; dx < 2; dx++) {
            const c = col - dx;
            if (!func[row][c]) {
              grid[row][c] = sIdx < stream.length ? stream[sIdx++] : 0;
            }
          }
          row += dir;
        }
        dir = -dir;
        row += dir;
        col -= 2;
      }

      const maskFn = [
        (r, c) => (r + c) % 2 === 0,
        (r) => r % 2 === 0,
        (_r, c) => c % 3 === 0,
        (r, c) => (r + c) % 3 === 0,
        (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
        (r, c) => ((r * c) % 2 + (r * c) % 3) === 0,
        (r, c) => (((r * c) % 2 + (r * c) % 3) % 2) === 0,
        (r, c) => (((r + c) % 2 + (r * c) % 3) % 2) === 0
      ];

      const writeFormat = (mGrid, maskId) => {
        const d = (0b01 << 3) | maskId;
        let r = d << 10;
        for (let b = 14; b >= 10; b--) if ((r >> b) & 1) r ^= 0x537 << (b - 10);
        const fmt = ((d << 10) | r) ^ 0x5412;
        const tlC = [0, 1, 2, 3, 4, 5, 7, 8, 8, 8, 8, 8, 8, 8, 8];
        const tlR = [8, 8, 8, 8, 8, 8, 8, 8, 7, 5, 4, 3, 2, 1, 0];
        const brC = [8, 8, 8, 8, 8, 8, 8, N - 8, N - 7, N - 6, N - 5, N - 4, N - 3, N - 2, N - 1];
        const brR = [N - 1, N - 2, N - 3, N - 4, N - 5, N - 6, N - 7, 8, 8, 8, 8, 8, 8, 8, 8];
        for (let i = 0; i < 15; i++) {
          const bit = (fmt >> (14 - i)) & 1;
          mGrid[tlR[i]][tlC[i]] = bit;
          mGrid[brR[i]][brC[i]] = bit;
        }
      };

      const scoreMatrix = (m) => {
        let pen = 0, dark = 0;
        for (let r = 0; r < N; r++) {
          let runR = 1, runC = 1;
          for (let c = 0; c < N; c++) {
            dark += m[r][c];
            if (c > 0) {
              runR = m[r][c] === m[r][c - 1] ? runR + 1 : 1;
              if (runR === 5) pen += 3; else if (runR > 5) pen += 1;
              runC = m[c][r] === m[c - 1][r] ? runC + 1 : 1;
              if (runC === 5) pen += 3; else if (runC > 5) pen += 1;
            }
            if (r < N - 1 && c < N - 1 && m[r][c] === m[r + 1][c] && m[r][c] === m[r][c + 1] && m[r][c] === m[r + 1][c + 1]) pen += 3;
          }
        }
        pen += Math.abs(Math.round((dark * 100) / (N * N)) - 50) * 2;
        return pen;
      };

      let bestGrid = null, bestScore = Infinity;
      for (let mId = 0; mId < 8; mId++) {
        const cand = grid.map((rowArr, r) => rowArr.map((v, c) => (!func[r][c] && maskFn[mId](r, c)) ? (v ^ 1) : v));
        writeFormat(cand, mId);
        const sc = scoreMatrix(cand);
        if (sc < bestScore) { bestScore = sc; bestGrid = cand; }
      }
      return bestGrid;
    }

    const qrMatrix = buildQrMatrix(SITE_URL);
    function drawQrToCanvas(ctx, matrix, x, y, size) {
      const N = matrix.length, quiet = 2, total = N + quiet * 2;
      const cell = size / total;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = "#1b2420";
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (matrix[r][c]) {
            ctx.fillRect(Math.floor(x + (c + quiet) * cell), Math.floor(y + (r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
    }

    const inlineQr = $("#s22-qr-inline");
    if (inlineQr && inlineQr.getContext) {
      drawQrToCanvas(inlineQr.getContext("2d"), qrMatrix, 0, 0, inlineQr.width);
    }
    const qrCap = $("#s22-qr-caption");
    if (qrCap) qrCap.textContent = (isPreviewEnv ? "掃描開啟候選預覽版：" : "掃描開啟正式版：") + SITE_URL;

    const pickPersona = (visitedCount, clueCount) => {
      if (clueCount >= 8 || visitedCount >= 14) return "全能史料領航員 × 跨界對讀派";
      if (stats.arch.size >= stats.text.size && stats.arch.size > 0) return "古物放大鏡 × 石刻檔案派";
      if (stats.text.size >= 2) return "版本拆解師 × 文獻拼圖派";
      return "古印田野小偵探 × 證據查證派";
    };

    const drawRoundRect = (ctx, x, y, w, h, r) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    };

    const wrapLines = (ctx, text, maxW) => {
      const lines = [];
      let line = "";
      for (const ch of String(text || "")) {
        if (ctx.measureText(line + ch).width > maxW && line) {
          lines.push(line);
          line = ch;
        } else {
          line += ch;
        }
      }
      if (line) lines.push(line);
      return lines;
    };

    renderLicense = () => {
      const card = $("#s22-license-card");
      if (!card) return;
      const visitedCount = stats.visited.size;
      const clueCount = stats.clues.size;
      const interactedCount = stats.check.size + stats.arch.size + stats.text.size + stats.faith.size;
      const pTitle = $("#s22-persona-title"), pSub = $("#s22-persona-sub"), badge = $("#s22-clue-badge");
      if (pTitle) pTitle.textContent = pickPersona(visitedCount, clueCount);
      if (pSub) pSub.textContent = "已造訪 " + visitedCount + "／22 關 · 完整練習 " + stats.completed.size + "／22 關 · 單一線索、完整練習和造訪分開記錄，不換算能力或修行高低。";
      if (badge) badge.textContent = "已找到 " + clueCount + " 條線索";

      if ($("#s22-visited-stat")) $("#s22-visited-stat").textContent = visitedCount + "／22 關";
      if ($("#s22-interacted-stat")) $("#s22-interacted-stat").textContent = interactedCount + " 項";
      if ($("#s22-clues-stat")) $("#s22-clues-stat").textContent = clueCount + " 條";
      if ($("#s22-complete-stat")) $("#s22-complete-stat").textContent = stats.completed.size + "／22 站";

      const chipsEl = $("#s22-clue-chips");
      if (chipsEl) {
        chipsEl.textContent = "";
        if (!clueCount) {
          const emptyNote = document.createElement("span");
          emptyNote.className = "small";
          emptyNote.textContent = "還沒收集到特定關卡線索（試著點上面各關卡或下方工作台開始收集！）";
          chipsEl.appendChild(emptyNote);
        } else {
          [...stats.clues].forEach(cid => {
            const chip = document.createElement("span");
            chip.className = "clue-chip";
            chip.textContent = "✓ " + formatClueLabel(cid);
            chipsEl.appendChild(chip);
          });
        }
      }

      const list = $("#s22-tickets");
      if (list) {
        list.textContent = "";
        const items = Object.values(stats.tickets);
        if (!items.length) {
          const emptyCard = document.createElement("div");
          emptyCard.className = "ticket-card";
          const head = document.createElement("div");
          head.className = "ticket-head";
          const left = document.createElement("span");
          left.textContent = "探索小提醒｜目前尚未觸發迷思小陷阱";
          const right = document.createElement("span");
          right.textContent = "0 則反思小卡";
          head.append(left, right);
          const p = document.createElement("p");
          p.className = "small";
          p.textContent = "你在前面各關都非常謹慎！也可以試著回第 01、03、06 或 17 關故意點看看常見誤區，這裡會私下收錄成反思提醒。";
          emptyCard.append(head, p);
          list.appendChild(emptyCard);
        } else {
          items.slice(-4).forEach(tk => {
            const tc = document.createElement("div");
            tc.className = "ticket-card";
            const head = document.createElement("div");
            head.className = "ticket-head";
            const sLbl = document.createElement("span");
            sLbl.textContent = "值得複習｜" + tk.stationLabel;
            const badgeLbl = document.createElement("span");
            badgeLbl.textContent = "僅自己可見";
            head.append(sLbl, badgeLbl);

            const qEl = document.createElement("p");
            const qBold = document.createElement("strong");
            qBold.textContent = tk.questionTitle;
            qEl.appendChild(qBold);

            const pickEl = document.createElement("p");
            pickEl.className = "small";
            pickEl.textContent = "你當時試選：" + tk.pickedText;

            const truthEl = document.createElement("p");
            truthEl.className = "small";
            const tBold = document.createElement("strong");
            tBold.textContent = "原來史料是：";
            truthEl.append(tBold, document.createTextNode(tk.truthText));

            tc.append(head, qEl, pickEl, truthEl);
            list.appendChild(tc);
          });
        }
      }
    };

    let lastPngUrl = "";
    function renderDetectivePng() {
      const canvas = $("#license-canvas"), preview = $("#license-preview"), st = $("#license-status"), saveBtn = $("#save-license-file");
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext("2d");
      const W = 900, H = 1140;
      canvas.width = W;
      canvas.height = H;

      ctx.fillStyle = "#f8f5ee";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#c9d8cd";
      ctx.lineWidth = 4;
      drawRoundRect(ctx, 24, 24, W - 48, H - 48, 28);
      ctx.stroke();

      ctx.fillStyle = "#155b4c";
      drawRoundRect(ctx, 56, 56, W - 112, 238, 22);
      ctx.fill();

      const visitedCount = stats.visited.size;
      const clueCount = stats.clues.size;
      const persona = pickPersona(visitedCount, clueCount);

      ctx.fillStyle = "#efe6d4";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("《看見更多》｜這真的是佛陀說的嗎？探索紀念卡", 88, 114);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 38px sans-serif";
      ctx.fillText(persona, 88, 180);
      ctx.font = "23px sans-serif";
      ctx.fillStyle = "#e6f2ec";
      ctx.fillText("造訪 " + visitedCount + "／22 · 完整練習 " + stats.completed.size + "／22 · 線索 " + clueCount + " 條", 88, 240);

      // True exploration count pills (No fabricated ability scores)
      ctx.fillStyle = "#1b2420";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("這次帶回來的關鍵線索", 60, 348);

      const clueList = [...stats.clues].map(c => formatClueLabel(c));
      const shownClues = clueList.length ? clueList.slice(0, 4) : ["還沒從關卡收集線索，歡迎去第 01、04、08 關探險！"];
      let y = 376;
      shownClues.forEach(txt => {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#c9d8cd";
        ctx.lineWidth = 2;
        drawRoundRect(ctx, 56, y, W - 112, 64, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#155b4c";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText("✓  " + txt, 82, y + 40);
        y += 78;
      });

      // Default private reminder box: NEVER prints user mistakes unless #share-include-notes is explicitly checked
      const includeNotes = !!$("#share-include-notes")?.checked;
      const tickets = Object.values(stats.tickets);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#d8ded7";
      ctx.lineWidth = 2;
      drawRoundRect(ctx, 56, 706, W - 112, 168, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = includeNotes && tickets.length ? "#8b3a2e" : "#155b4c";
      drawRoundRect(ctx, 56, 706, 10, 168, 6);
      ctx.fill();

      ctx.fillStyle = "#1b2420";
      ctx.font = "bold 23px sans-serif";
      const boxTitle = (includeNotes && tickets.length) ? "自我提醒小卡" : "給下一位旅伴的查證原則";
      ctx.fillText(boxTitle, 88, 748);
      ctx.font = "21px sans-serif";
      const boxBody = (includeNotes && tickets.length)
        ? ("重點回顧（" + tickets[0].stationLabel + "）：" + tickets[0].truthText)
        : "不憑單一權威名號斷定真偽、把個人信仰與實物史料分層看待、未知之事老實保留「現在還不知道」。";
      wrapLines(ctx, boxBody, W - 170).slice(0, 3).forEach((ln, idx) => ctx.fillText(ln, 88, 790 + idx * 34));

      // Footer Invite & Genuine Offline Scannable QR Code
      ctx.fillStyle = "#155b4c";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("邀請朋友一起找出真相", 60, 940);
      ctx.fillStyle = "#475b55";
      ctx.font = "19px sans-serif";
      ctx.fillText(isPreviewEnv ? "掃描右側 QR Code 前往候選預覽網頁" : "掃描右側 QR Code 前往正式網頁", 60, 976);
      ctx.fillText("趣味探索紀念，絕不代表宗教修行或功德分數", 60, 1014);
      ctx.font = "15px sans-serif";
      ctx.fillText(SITE_URL, 60, 1052);

      drawQrToCanvas(ctx, qrMatrix, W - 216, 902, 160);

      lastPngUrl = canvas.toDataURL("image/png");
      if (preview) {
        preview.src = lastPngUrl;
        preview.hidden = false;
      }
      if (saveBtn) {
        saveBtn.href = lastPngUrl;
        saveBtn.hidden = false;
      }
      if (st) st.textContent = "✓ 探索紀念圖卡預覽已產生！可按「儲存 PNG 圖片」或「邀請朋友一起玩」。";
    }

    $("#download-license-png")?.addEventListener("click", renderDetectivePng);
    $("#share-include-notes")?.addEventListener("change", () => {
      if (lastPngUrl) renderDetectivePng();
    });

    $("#native-share-btn")?.addEventListener("click", async () => {
      const st = $("#license-status");
      const shareData = {
        title: "這真的是佛陀說的嗎？｜看見更多",
        text: "來玩這場跨越兩千五百年的歷史探索之旅，找找經典跟古物的真實線索！",
        url: SITE_URL
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          if (st) st.textContent = "✓ 已開啟系統分享面板！";
          return;
        } catch {}
      }
      try {
        await navigator.clipboard.writeText(SITE_URL);
        if (st) st.textContent = "✓ 已複製網站連結（" + SITE_URL + "），可以直接傳給朋友！";
      } catch {
        if (st) st.textContent = "分享連結：" + SITE_URL + "（可掃描上方 QR Code 或儲存預覽圖卡分享）";
      }
    });

    $("#s22-clear-journey")?.addEventListener("click", () => {
      stats.visited.clear();
      if (currentView?.dataset?.station) stats.visited.add(practiceNumber(currentView.dataset.station));
      stats.clues.clear();
      stats.completed.clear();
      stats.check.clear();
      stats.arch.clear();
      stats.text.clear();
      stats.faith.clear();
      stats.tickets = {};
      lastPngUrl = "";
      put("stats", null);
      put("last", null);
      selected="";
      if(sample)sample.value="";
      if(customInput)customInput.value="";
      checks.forEach(c=>{c.checked=false;});
      for(const k of ["checks","checks-v4","case","custom","dossier-notes-v5"])put(k,null);
      if($("#notes-output")){$("#notes-output").value="";$("#notes-output").hidden=true;}
      if($("#copy-status"))$("#copy-status").textContent="";
      if($("#share-include-notes"))$("#share-include-notes").checked=false;
      if ($("#license-preview")) $("#license-preview").hidden = true;
      if ($("#save-license-file")) $("#save-license-file").hidden = true;
      if ($("#license-status")) $("#license-status").textContent = "已清除本機旅程與查證筆記；重新開啟本頁以清空各關操作。";
      saveStats();
      location.reload();
    });


    // Read the same static evidence that non-JS visitors can read.
    if($("#s22-dossier")){
      const cases=Object.fromEntries(allNodes("[data-case-record]").map(el=>[el.dataset.caseRecord,{
        title:el.querySelector("[data-case-title]").textContent,
        claim:el.querySelector("[data-case-claim]").textContent,
        questions:[...el.querySelectorAll("[data-case-axis]")].map(x=>x.textContent),
        original:el.querySelector("[data-case-origin]")?.getAttribute("href")||"",
        expected:el.dataset.expected.split(","),
        reasons:el.dataset.reasons.split(";").map(row=>row.split(",").map(Number)),
        cards:[...el.querySelectorAll("[data-case-card]")].map(x=>({title:x.querySelector("[data-card-title]").textContent,text:x.querySelector("[data-card-text]").textContent,desk:x.dataset.desk,link:x.querySelector("[data-card-source]").getAttribute("href"),source:x.querySelector("[data-card-source]").textContent}))
      }]));
      const steps=allNodes("[data-dossier-progress]").map(el=>({name:el.querySelector("[data-step-name]").textContent,question:el.dataset.question,el}));
      const desks=Object.fromEntries(allNodes("[data-dossier-desk]").map(el=>[el.dataset.dossierDesk,el.querySelector("strong").textContent]));
      const names=["歷史真實性","教義一致性","實際有效性"], labels={support:"有足夠證據支持",unknown:"證據不足／保留",conflict:"與已查證據矛盾"};
      let key="kalama",initial=[],idx=0,opened=false,filed=false,files=[],done=false;
      const reasonInputs=allNodes("[data-dossier-reason]");
      let notes={};
      try { const raw=JSON.parse(get("dossier-notes-v5")||"{}"); if(raw&&typeof raw==="object") for(const k of Object.keys(cases)) if(typeof raw[k]==="string")notes[k]=raw[k]; } catch {}
      function showNotebook(previous=false){
        const note=notes[key]||"";
        $("#s22-dossier-notebook").hidden=!note;
        $("#s22-dossier-note").value=note;
        $("#s22-dossier-note-label").textContent=previous?"本案先前完成的筆記（不是本次練習已完成）。":"這是你本次的完整查證紀錄。只留在本機，不會自動加入分享圖卡。";
        $("#s22-dossier-copy-status").textContent="";
      }
      $("#s22-dossier-copy").addEventListener("click",async()=>{
        const value=$("#s22-dossier-note").value;
        if(!value)return;
        try{await navigator.clipboard.writeText(value);$("#s22-dossier-copy-status").textContent="完整筆記已複製。";}
        catch{$("#s22-dossier-note").focus();$("#s22-dossier-note").select();$("#s22-dossier-copy-status").textContent="請手動複製已選取的筆記。";}
      });
      const status=msg=>{$("#s22-dossier-status").textContent=msg;};
      const show=(id,b)=>{$(id).hidden=!b;};
      function reset(k=key){
        if(!cases[k])return;key=k;initial=[];idx=0;opened=false;filed=false;files=[];done=false;
        $("#s22-dossier-title").textContent=cases[key].title;$("#s22-dossier-claim").textContent=cases[key].claim;
        $("#s22-case-picker").value=key;
        allNodes("[data-dossier-axis-question]").forEach(x=>{x.textContent=cases[key].questions[Number(x.dataset.dossierAxisQuestion)]||"";});
        $("#s22-dossier-count").textContent="本機已完成案卷 "+Object.keys(notes).filter(k=>cases[k]&&notes[k]).length+"／"+Object.keys(cases).length+"；完成任一案只代表一項完整練習，不代表所有案卷已查證。";
        allNodes("[data-dossier-case]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.dossierCase===key)));
        allNodes("[data-dossier-first],[data-dossier-final]").forEach(x=>{x.value="";x.disabled=false;});
        steps.forEach(x=>{x.el.removeAttribute("data-filed");x.el.removeAttribute("aria-current");});
        $("#s22-dossier-file").replaceChildren();
        reasonInputs.forEach(el=>{el.replaceChildren(new Option("選出相關證據",""));el.disabled=false;});
        $("#s22-dossier-submit").disabled=false;showNotebook(true);
        show("#s22-dossier-initial",true);show("#s22-dossier-stage",false);show("#s22-dossier-final",false);show("#s22-dossier-card",false);
        status("這份案卷尚未完成。先留下三個暫時判斷。");
      }
      function renderStep(){
        opened=false;filed=false;
        $("#s22-dossier-progress").textContent="第 "+(idx+1)+"／7 份 · 已歸檔 "+files.length+" 份";
        $("#s22-dossier-step").textContent=steps[idx].name;$("#s22-dossier-question").textContent=steps[idx].question;
        steps.forEach((x,i)=>{if(i===idx)x.el.setAttribute("aria-current","step");else x.el.removeAttribute("aria-current");if(i<files.length)x.el.dataset.filed="true";else x.el.removeAttribute("data-filed");});
        $("#s22-dossier-open").disabled=false;$("#s22-dossier-next").disabled=true;
        allNodes("[data-dossier-desk]").forEach(x=>{x.disabled=false;x.removeAttribute("aria-pressed");});
        show("#s22-dossier-card",false);status("拆開封套，閱讀證據，再選主要證據桌。");
      }
      allNodes("[data-dossier-case]").forEach(x=>x.addEventListener("click",()=>reset(x.dataset.dossierCase)));
      $("#s22-case-picker").addEventListener("change",e=>reset(e.target.value));
      $("#s22-dossier-reset").addEventListener("click",()=>reset());
      $("#s22-dossier-start").addEventListener("click",()=>{
        const v=allNodes("[data-dossier-first]").map(x=>x.value);
        if(v.length!==3||v.some(x=>!labels[x])){status("三個問題各留下自己的初判，可以全部保留未知。");return;}
        initial=v;show("#s22-dossier-initial",false);show("#s22-dossier-stage",true);renderStep();$("#s22-dossier-open").focus();
      });
      $("#s22-dossier-open").addEventListener("click",()=>{
        if(initial.length!==3||opened||idx>=7)return;
        const c=cases[key].cards[idx];opened=true;
        $("#s22-dossier-card-title").textContent=c.title;$("#s22-dossier-card-text").textContent=c.text;
        const a=$("#s22-dossier-source");a.href=c.link;a.textContent=c.source;
        show("#s22-dossier-card",true);$("#s22-dossier-open").disabled=true;
        status("封套已開。判斷這份資料主要回答哪一個問題。");
      });
      allNodes("[data-dossier-desk]").forEach(b=>b.addEventListener("click",()=>{
        if(!opened||filed||idx>=7)return;const c=cases[key].cards[idx];
        if(b.dataset.dossierDesk!==c.desk){status("這張材料主要回答「"+desks[c.desk]+"」。再讀一次："+c.text);return;}
        filed=true;files.push(c);steps[idx].el.dataset.filed="true";
        allNodes("[data-dossier-desk]").forEach(x=>{x.disabled=true;x.setAttribute("aria-pressed",String(x===b));});
        const li=document.createElement("li");li.textContent=steps[idx].name+"｜"+c.title+" → "+desks[c.desk];$("#s22-dossier-file").append(li);
        $("#s22-dossier-next").disabled=false;status(idx===6?"七份證據已歸檔，進入複判。":"證據已歸檔。還有下一份材料，先不要急著下結論。");
      }));
      $("#s22-dossier-next").addEventListener("click",()=>{
        if(!filed||files.length!==idx+1)return;
        idx++;if(idx<7){renderStep();$("#s22-dossier-open").focus();return;}
        show("#s22-dossier-stage",false);show("#s22-dossier-final",true);
        $("#s22-dossier-before").textContent="你的初判："+initial.map((v,i)=>names[i]+"："+labels[v]).join("；");
        reasonInputs.forEach(el=>files.forEach((c,i)=>el.append(new Option(steps[i].name+"｜"+c.title,String(i)))));
        status("可根據新資料修正，也可以有理由地維持初判。");allNodes("[data-dossier-final]")[0].focus();
      });
      $("#s22-dossier-submit").addEventListener("click",()=>{
        if(done||files.length!==7||initial.length!==3)return;
        const v=allNodes("[data-dossier-final]").map(x=>x.value),reasons=reasonInputs.map(x=>x.value);
        if(v.length!==3||v.some(x=>!labels[x])||reasons.length!==3||reasons.some(x=>x===""||!files[Number(x)])){status("請分別複判三個問題，並各選一份實際看過的相關證據。");return;}
        const errs=v.flatMap((x,i)=>x===cases[key].expected[i]?[]:[names[i]+"：本案證據只支持「"+labels[cases[key].expected[i]]+"」"]);
        if(errs.length){status(errs.join("；")+"。不要把其中一種證據擴張到其他問題。");return;}
        const wrong=reasons.flatMap((x,i)=>cases[key].reasons[i].includes(Number(x))?[]:[names[i]+"：所選「"+files[Number(x)].title+"」不足以支持這個判斷。請重讀對應證據。"]);
        if(wrong.length){status(wrong.join("；"));return;}
        done=true;allNodes("[data-dossier-final]").forEach(x=>x.disabled=true);reasonInputs.forEach(x=>x.disabled=true);$("#s22-dossier-submit").disabled=true;
        const lines=["《看見更多》完整案卷查證筆記（教學練習，非真偽認證）",cases[key].title,"待查主張："+cases[key].claim,"","三項判斷與依據："];
        if(cases[key].original)lines.push("原研究主張："+new URL(cases[key].original,location.href).href);
        v.forEach((x,i)=>{const c=files[Number(reasons[i])];lines.push(names[i]+"｜問題："+cases[key].questions[i],"初判："+labels[initial[i]]+" → 複判："+labels[x],"依據："+c.title+"｜"+c.text,"來源："+c.source+" "+new URL(c.link,location.href).href);});
        lines.push("","七份已歸檔證據：");
        files.forEach((c,i)=>lines.push((i+1)+". "+steps[i].name+"｜"+c.title+"｜"+desks[c.desk],c.text,"來源："+c.source+" "+new URL(c.link,location.href).href));
        notes[key]=lines.join("\n");put("dossier-notes-v5",JSON.stringify(notes));showNotebook();
        $("#s22-dossier-count").textContent="本機已完成案卷 "+Object.keys(notes).filter(k=>cases[k]&&notes[k]).length+"／"+Object.keys(cases).length+"；完成任一案只代表一項完整練習，不代表所有案卷已查證。";
        recordSkill("check","s22-dossier","s22-dossier");
        status("案卷完成："+(v.some((x,i)=>x!==initial[i])?"你依證據修正了初判。":"你以七份資料重新檢驗並維持初判。")+"三項判斷均有相關證據；可複製完整筆記。這是完成練習，不是信仰評分。");
      });
      reset();
    }

    function audit() {
      if (!checks.length) return;
      const n = checks.filter(x => x.checked).length, as = $("#audit-status");
      const claimLabel = (customInput ? customInput.value : selected || "").trim();
      if (as) as.textContent = "目前進度：" + n + "／7" + (claimLabel ? " · 目前自查題目：" + claimLabel : "（僅本機備忘，不傳上網）");
      put("checks-v4", JSON.stringify(checks.map(x => x.checked)));
      put("case", selected);
      if (customInput) put("custom", customInput.value);
    }
    try {
      const saved = JSON.parse(get("checks-v4") || "[]");
      checks.forEach((c, i) => { c.checked = !!saved[i]; });
      selected = get("case") || "";
      if (sample && cases[selected]) {
        sample.value = selected;
        if ($("#case-status")) $("#case-status").textContent = cases[selected];
      }
      if (customInput) customInput.value = get("custom") || "";
    } catch {}
    customInput?.addEventListener("input", () => {
      checks.forEach(c => { c.checked = false; });
      audit();
    });
    checks.forEach(c => c.addEventListener("change", audit));
    $("#load-case")?.addEventListener("click", () => {
      if (!sample) return;
      selected = sample.value;
      if (customInput) customInput.value = selected;
      checks.forEach(c => { c.checked = false; });
      if ($("#case-status")) $("#case-status").textContent = cases[selected] || "自己在心裡想好要查的一句話，跟著左側清單檢查一遍！";
      audit();
    });
    $("#reset-audit")?.addEventListener("click", () => {
      selected = "";
      if (sample) sample.value = "";
      if (customInput) customInput.value = "";
      checks.forEach(c => { c.checked = false; });
      if ($("#case-status")) $("#case-status").textContent = "清單已清空，隨時可以拿來檢驗下一個聽來的故事。";
      const box = $("#notes-output");
      if (box) { box.hidden = true; box.value = ""; }
      if ($("#copy-status")) $("#copy-status").textContent = "";
      audit();
    });
    $("#copy-notes")?.addEventListener("click", async () => {
      const topic = (customInput ? customInput.value : selected || "").trim() || "自選主張";
      const lines = checks.map(c => (c.checked ? "[x] " : "[ ] ") + c.parentElement.textContent.trim());
      const out = "《看見更多》歷史偵探查證筆記（僅供個人備忘，非真偽評分）\n題目：" + topic + "\n" + lines.join("\n");
      const box = $("#notes-output"), st = $("#copy-status");
      if (box) { box.hidden = false; box.value = out; }
      try {
        await navigator.clipboard.writeText(out);
        if (st) st.textContent = "✓ 筆記已經複製進剪貼簿了，可以直接貼給朋友參考。";
      } catch {
        if (st) st.textContent = "已把純文字筆記顯示在下方框裡，請全選複製即可。";
      }
    });
    audit();
    renderLicense();
    updateHud();
  })();
})();
