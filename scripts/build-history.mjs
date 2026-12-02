import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { enhanceHistory, enhanceResearch, validateSourceCorpus } from "./data/source-restoration.mjs";
import { ACT1_STATIONS } from "./data/stations-act1.mjs";
import { ACT2_STATIONS, VINAYA_COMPARISON, COUNCIL_COMPARISON, SRI_LANKA_COMPARISON } from "./data/stations-act2.mjs";
import { ACT3_STATIONS, INDIA_DECLINE_EVIDENCE, MEAT_HISTORY_COMPARISON, ANCESTOR_OFFERING_COMPARISON, SPLIT_DATING_COMPARISON, BODHISATTVA_LAYER_COMPARISON, EMPTINESS_LAYER_COMPARISON, PARAMITA_LAYER_COMPARISON, BUDDHA_FIELDS_COMPARISON, DOCTRINE_LAYER_COMPARISON, AUTHORITY_LAYER_COMPARISON, ORIGIN_LAYER_COMPARISON, CATALOG_DOSSIER_COMPARISON, SURANGAMA_WITNESS_COMPARISON, HEART_WITNESS_COMPARISON } from "./data/stations-act3.mjs";
import { ACT4_STATIONS, JAPAN_LEGAL_COMPARISON, BHIKKHUNI_CHRONOLOGY_COMPARISON, BHIKKHUNI_EARLY_COMPARISON } from "./data/stations-act4.mjs";
import { EVIDENCE_ITEMS } from "./data/evidence-registry.mjs";
import { RESEARCH_SECTIONS, CLAIMS } from "./data/claims-registry.mjs";
import { FOUR_AUTHORITY_WITNESSES, FOUR_AUTHORITY_UNITS, EXTRA_PARALLELS, validatePrimarySourceIntegrity } from "./data/parallel-alignments.mjs";

const esc = s => String(s)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

// Synchronous first-paint boot script (prevents white flash; defaults cleanly to dark)
const THEME_BOOT_SCRIPT = `<script>(function(){try{var t=localStorage.getItem("dhamma-history-theme");var d=document.documentElement;if(t==="light"){d.dataset.theme="light";var mc=document.querySelector('meta[name="theme-color"]');if(mc)mc.content="#F8F5EE";}else{d.dataset.theme="dark";}var s=Number(localStorage.getItem("dhamma-history-size"));if(s>=16&&s<=28){d.style.setProperty("--base",s+"px");d.dataset.fontScale=s>=22?"large":"normal";}}catch(e){}})();</script>`;

function resolveSourceId(item, seenIds) {
  let id = item.legacyAnchor;
  if (seenIds.has(id)) {
    const map = {
      E02: "s-four-da2",
      E04: "s-fourmore-vinaya",
      E19: "s-mahayana"
    };
    id = map[item.id] || ("s-" + item.id.toLowerCase());
  }
  seenIds.add(id);
  return id;
}

function buildLibraryArticles() {
  const seen = new Set();
  const typeLabel = {
    P1: "跨傳承保存的早期經律",
    P2: "單一派別的古經",
    A: "真實石刻或古寫本",
    R: "現代歷史學者研究",
    E: "閱讀與認知研究"
  };
  return EVIDENCE_ITEMS.map(item => {
    const id = resolveSourceId(item, seen);
    const extraAnchor = id === "s-meat"
      ? `<span id="s-veg"></span>`
      : (id === "s-fogelin" ? `<span id="s-sen"></span>` : "");
    const accessLabel = {
      PRIMARY_CHECKED: "PRIMARY_CHECKED · 原典逐段查核",
      PARTIAL_WITNESS: "PARTIAL_WITNESS · 校本指定段落已讀（寫本未全核）",
      FULLTEXT_CHECKED: "FULLTEXT_CHECKED · 正文指定範圍已讀",
      ABSTRACT_ONLY: "ABSTRACT_ONLY · 僅讀摘要或編目",
      CATALOG_ONLY: "CATALOG_ONLY · 館藏目錄檢索"
    }[item.access] || "已記錄書目資料";
    return `<article class="evidence" id="${id}" data-source tabindex="-1">${extraAnchor}
      <p><span class="tag">${esc(typeLabel[item.type] || "資料來源")}</span> <span class="badge">${esc(accessLabel)}</span></p>
      <h3>${esc(item.title)}</h3>
      <p class="small"><strong>作者／編者：</strong>${esc(item.author)} · <strong>年代：</strong>${esc(item.year)} · <strong>精確定位：</strong>${esc(item.locator)}</p>
      <p>${esc(item.summary)}</p>
      <p class="small"><strong>它支持什麼：</strong>${esc(item.supports)} · <strong>但不能推論：</strong>${esc(item.doesNotSupport)}</p>
      <p class="small">關鍵詞：${esc(item.topics.join("、"))}</p>
      <div class="links">
        <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">前往原始館藏或公開網站</a>
        ${item.altUrl ? `<a href="${esc(item.altUrl)}" target="_blank" rel="noopener noreferrer">另一個平行參考網站</a>` : ""}
        <a href="./history-research.html#${esc(item.id.toLowerCase())}">到專業研究頁看原文與授權 →</a>
      </div>
    </article>`;
  }).join("\n");
}

function buildHistoryHtml() {
  const allStations = [...ACT1_STATIONS, ...ACT2_STATIONS, ...ACT3_STATIONS, ...ACT4_STATIONS].join("\n");
  const libraryArticles = buildLibraryArticles();

  return `<!DOCTYPE html>
<html lang="zh-Hant-TW" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#101820">
  <title>這真的是佛陀說的嗎？｜數位佛教歷史展館｜看見更多</title>
  <meta name="description" content="預設深色暖光數位歷史博物館：透過真實史料、完整歷史故事與高互動展品探索兩千五百年佛教文獻與歷史發展；完全自由探索、免登入，附專業研究對讀工作台。">
  <link rel="canonical" href="https://t14210184.github.io/The-Naked-Dhamma/history.html">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="zh_TW">
  <meta property="og:site_name" content="看見更多｜The Naked Dhamma">
  <meta property="og:title" content="這真的是佛陀說的嗎？｜數位佛教歷史展館">
  <meta property="og:description" content="走過兩千多年的佛教史，看看一段話、一部經、一個傳承如何留下來。">
  <meta property="og:url" content="https://t14210184.github.io/The-Naked-Dhamma/history.html">
  <meta property="og:image" content="https://t14210184.github.io/The-Naked-Dhamma/social-history.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${THEME_BOOT_SCRIPT}
  <link rel="stylesheet" href="assets/history/history.css">
  <script defer src="assets/history/history.js"></script>
</head>
<body>
  <a class="skip" href="#main">直接跳到主要內容</a>
  <header class="header">
    <div class="container">
      <div class="bar">
        <a class="logo" href="./index.html">看見更多</a>
        <a class="top-link" href="#menu">地圖</a>
        <a class="top-link" href="#all">全展</a>
        <a class="top-link" href="./history-research.html">研究</a>
        <details class="settings" id="settings">
          <summary aria-label="設定字級大小、切換淺色或恢復深色與唸讀">設定</summary>
          <div class="settings-panel" role="group" aria-label="畫面閱讀設定">
            <p class="small">本展館預設採用高對比深色展廳；字級可切換 20px、24px 或 28px。</p>
            <div class="controls">
              <button type="button" id="fontDown" aria-label="把字縮小">字− </button>
              <button type="button" id="fontUp" aria-label="把字放大">字＋</button>
              <button type="button" data-fpreset="20">20px</button>
              <button type="button" data-fpreset="24">24px</button>
              <button type="button" data-fpreset="28">28px</button>
            </div>
            <div class="controls" style="margin-top:8px">
              <button type="button" id="theme" aria-pressed="true">切換暖紙淺色</button>
              <button type="button" id="theme-reset">恢復深色預設</button>
            </div>
            <p id="font-status" class="small" role="status" aria-live="polite">現在字級 20px</p>
            <p><button type="button" id="tts-toggle" aria-pressed="false" hidden>唸這頁給我聽</button></p>
            <p id="tts-status" class="small" role="status" aria-live="polite"></p>
            <p class="small"><a href="./index.html">系列首頁</a> · <a href="./merit.html">第二篇</a> · <a href="./history-research.html">專業研究頁</a> · <a href="#library">直接查經典來源</a></p>
          </div>
        </details>
      </div>
      <div class="progress" aria-hidden="true"><span id="reading"></span></div>
    </div>
  </header>

  <main id="main">
    <div id="journey-hud" class="journey-hud js-only" hidden aria-live="polite">
      <div class="container journey-hud-inner">
        <span class="journey-step-pill" id="hud-step-pill">位置｜第 01／22 站</span>
        <div class="journey-track" aria-hidden="true">
          <div class="journey-track-fill" id="hud-track-fill"></div>
          <span class="journey-walker" id="hud-walker">🚶</span>
        </div>
        <span class="journey-clue-pill" id="hud-clue-pill">實作 0 · 線索 0</span>
      </div>
    </div>
    <section id="top" class="hero" tabindex="-1">
      <div class="container">
        <div id="route-notice" class="note" role="status" aria-live="polite" hidden></div>
        <div id="resume" class="note" hidden>
          <p><strong>上次探索位置：</strong><a id="resume-link" href="#four">繼續上次探索</a> <button type="button" id="resume-close" class="small">清除匿名紀錄</button></p>
        </div>

        <div class="hero-card">
          <div class="hero-grid">
            <div class="hero-intro">
              <span class="kicker">數位歷史博物館 × 四幕 22 站完整紀錄</span>
              <h1>這真的是<em>佛陀說的嗎？</em></h1>
              <p class="lead">走過兩千多年的佛教史，看看一段話、一部經、一個傳承如何留下來。</p>
              <div class="hero-pills" aria-label="展館導覽說明">
                <span class="badge ok">精選 7 站路線</span>
                <span class="badge">22 站完整故事可不作答直讀</span>
                <span class="badge">免登入・不跨派別貶抑</span>
              </div>
            </div>
            <figure class="art" style="margin:0">
              <img src="assets/history/illustrations/hero-diorama.webp" width="960" height="720" alt="深邃微縮博物館聚光舞台上的古印度石柱、樹皮古卷與古典經書微縮模型（現代原創示意）" style="width:100%;height:auto;border-radius:16px;display:block">
              <figcaption>原創數位微縮展覽場景（實際古物照片收於第 08、12、16、17、18、19、21 站與研究庫）</figcaption>
            </figure>
            <div class="hero-action">
              <div class="button-row hero-primary-row">
                <a class="button hero-cta" id="start-curated" href="#four">開始探索（精選 7 站 ▶）</a>
              </div>
              <div class="hero-sec-links" aria-label="同級直接閱讀與查詢入口">
                <a href="#all" id="read-full-story">完整故事（直讀 22 章）</a>
                <a href="#menu">自由逛全 22 站</a>
                <a href="#library">直接查經典（42組來源）</a>
                <a href="./history-research.html">專業研究與原文對讀</a>
              </div>
            </div>
          </div>
        </div>

        <noscript>
          <div class="note"><p><strong>目前為無互動腳本靜態模式：</strong>全部 22 站歷史故事、原典比較表及 ${EVIDENCE_ITEMS.length} 組資料來源已全數維持深色模式展開在下方，您無須登入或開啟腳本即可順利完整閱讀。</p></div>
        </noscript>

        <section id="menu" class="menu" tabindex="-1" aria-label="全館四大區二十二站展覽總目錄">
          <h2>四大歷史展區（全 22 站，先看時代連結再挑展站）</h2>
          <p class="small">不一定要玩完整遊戲才能讀歷史！想快速走訪核心可點上方「開始探索（精選 7 站）」，或點「完整故事」一口氣從頭讀到尾，也能直接在下表挑有興趣的主題。</p>
          <div class="act-grid">
            <details class="act" id="act-1">
              <summary class="act-summary-card">
                <img class="act-thumb" src="assets/history/illustrations/act1-diorama.webp" width="640" height="640" loading="lazy" alt="A 區微縮展品：古印度磚塔、貝葉經典與銅水盆">
                <span class="act-summary-body">
                  <span class="act-num">A 區｜第 01–07 站</span>
                  <strong>佛陀留下的查證方法</strong>
                  <small>早期經典本身怎麼教人面對權威傳聞、老師品行、生活方向與「保護真實」？</small>
                </span>
              </summary>
              <ol class="station-list">
                <li><a href="#four"><span class="station-num">01</span><span>誰的話可以直接相信？</span><small>僧團與多位/一位長老的四大教法原意與實文比對</small></a></li>
                <li><a href="#drum"><span class="station-num">02</span><span>每次換一塊，還是原來的鼓嗎？</span><small>巴利木楔與漢譯牛皮兩個同源變異版本</small></a></li>
                <li><a href="#teacher"><span class="station-num">03</span><span>有名，還是值得信任？</span><small>沒有讀心術時如何長期觀察身口行止</small></a></li>
                <li><a href="#kalama"><span class="station-num">04</span><span>群組裡十種傳聞，怎麼判斷？</span><small>《伽藍經》全篇倫理與四種安穩（含 MA 16 差別）</small></a></li>
                <li><a href="#rahula"><span class="station-num">05</span><span>水盆、大象與鏡子</span><small>戒妄語故事、三時檢查與前 3 世紀拜拉特碑交叉</small></a></li>
                <li><a href="#direction"><span class="station-num">06</span><span>一種教導把生活帶往何處？</span><small>AN 8.53/7.83 生活檢驗尺與歷史測年界線</small></a></li>
                <li><a href="#truth"><span class="station-num">07</span><span>一張說法卡，證據改變後會怎樣？</span><small>MN 95 五依據、三個知識分類與移動重審</small></a></li>
              </ol>
            </details>

            <details class="act" id="act-2">
              <summary class="act-summary-card">
                <img class="act-thumb" src="assets/history/illustrations/act2-diorama.webp" width="640" height="640" loading="lazy" alt="B 區微縮展品：石柱坑道、白晝考古檯與樺樹皮捲軸">
                <span class="act-summary-body">
                  <span class="act-num">B 區｜第 08–12 站（連接至阿育王、大犍陀羅與跨海保存）</span>
                  <strong>歷史線索與早期共同思想</strong>
                  <small>跨越佛滅數百年斷層：阿育王碑銘、口傳結構、12 期時間地圖、核心教義與南傳整合。</small>
                </span>
              </summary>
              <ol class="station-list">
                <li><a href="#evidence"><span class="station-num">08</span><span>真正的古物會說什麼？</span><small>藍毘尼・拜拉特等四類石刻與樺樹皮真跡檢驗</small></a></li>
                <li><a href="#transmission"><span class="station-num">09</span><span>一句話傳過幾代會怎樣？</span><small>六步形成過程、集體背誦極限與十一項變化力</small></a></li>
                <li><a href="#history"><span class="station-num">10</span><span>兩千多年不是一條直線</span><small>事件驅動時間軸、佛陀生平證據與四次結集評估</small></a></li>
                <li><a href="#branches"><span class="station-num">11</span><span>不同傳承保存了哪些共同內容？</span><small>12 項早傳核心、古七部派與三大系統十維度比較</small></a></li>
                <li><a href="#south"><span class="station-num">12</span><span>同一座島上，曾有不同佛教傳統</span><small>三寺競爭、12c 統合、1753 跨海接力與緬甸 729 碑</small></a></li>
              </ol>
            </details>

            <details class="act" id="act-3">
              <summary class="act-summary-card">
                <img class="act-thumb" src="assets/history/illustrations/act3-diorama.webp" width="640" height="640" loading="lazy" alt="C 區微縮展品：絲路石窟群、山嶺卷軸與古寫經桌">
                <span class="act-summary-body">
                  <span class="act-num">C 區｜第 13–18 站（跨出印度進入多元區域文化與政經環境）</span>
                  <strong>傳承在不同環境中發展</strong>
                  <small>大乘思想形成、16 部經典疑偽考證、漢地適應、禪宗書架、雪域與戰火存活偏差。</small>
                </span>
              </summary>
              <ol class="station-list">
                <li><a href="#mahayana"><span class="station-num">13</span><span>思想如何長成新的枝葉？</span><small>九組大乘發展、空性釐清與歷史/信仰「佛說」</small></a></li>
                <li><a href="#texts"><span class="station-num">14</span><span>16 部文獻的身分調查</span><small>《心經》與《大品般若》比對、T945 與疑經錄</small></a></li>
                <li><a href="#china"><span class="station-num">15</span><span>印度僧人來到中國，生活會遇到什麼？</span><small>孝道、勞作與三淨肉到十世紀全面吃素</small></a></li>
                <li><a href="#chan"><span class="station-num">16</span><span>一朵花的故事，在哪一本書裡？</span><small>5 類典籍 A/B 比較工作台、殘卷提示與 1310 版區別</small></a></li>
                <li><a href="#tibet"><span class="station-num">17</span><span>哪些是歷史檔案，哪些屬信仰？</span><small>吐蕃王室、苯教雙向互動與可移層雙重檔案檢查</small></a></li>
                <li><a href="#politics"><span class="station-num">18</span><span>如果一座藏書館消失，歷史會少掉什麼？</span><small>11 大政治事件、印度衰退 7 因素與存活者偏差</small></a></li>
              </ol>
            </details>

            <details class="act" id="act-4">
              <summary class="act-summary-card">
                <img class="act-thumb" src="assets/history/illustrations/act4-diorama.webp" width="640" height="640" loading="lazy" alt="D 區微縮展品：暖色桌燈照耀翻開的研究典籍與放大鏡">
                <span class="act-summary-body">
                  <span class="act-num">D 區｜第 19–22 站（近代制度改革、臺灣本土與讀者自主查證）</span>
                  <strong>近現代、制度與自己查證</strong>
                  <small>日本明治佈告、亞洲女性傳戒接力、百年臺灣佛教，以及五層模型與旅行紀念冊。</small>
                </span>
              </summary>
              <ol class="station-list">
                <li><a href="#japan"><span class="station-num">19</span><span>為什麼有些日本僧侶可以成家？</span><small>親鸞、江戶寺請與 1872 撤銷刑罰時光剖面</small></a></li>
                <li><a href="#women"><span class="station-num">20</span><span>跨海傳戒如何接續？</span><small>深色高對比亞洲接力圖與雙方律學理由公平對讀</small></a></li>
                <li><a href="#modern"><span class="station-num">21</span><span>現代佛教，為何看起來如此不同？</span><small>7 種現代迷思對比、正念臨床限制與臺灣四期照</small></a></li>
                <li><a href="#lab"><span class="station-num">22</span><span>把查證方法帶回生活</span><small>五層模型、9 類質性舉證負擔、七步台與紀念冊</small></a></li>
              </ol>
            </details>
          </div>
        </section>
      </div>
    </section>

    <section id="quick" class="chapter theme-storybook" tabindex="-1">
      <div class="container prose-col">
        <span class="kicker">給只閱讀故事的訪客｜五個研究總結重點</span>
        <h2>不想玩任何小遊戲？一分鐘看懂全館核心發現</h2>
        <ol class="quick-list">
          <li><strong>古經本身就要求核對：</strong>從<a href="#four">第 01 站四大教法</a>到<a href="#kalama">第 04 站伽藍經</a>，原典都在提醒不能僅憑名氣或師門就跳過內容檢驗。</li>
          <li><strong>實物碑銘與寫本晚於佛陀數十年至數百年：</strong><a href="#evidence">第 08 站</a>可見阿育王石碑與犍陀羅古卷，中間依賴集體口傳與區域編修（<a href="#transmission">第 09 站</a>）。</li>
          <li><strong>沒有單一宗派能獨力證實逐字原音：</strong>三大傳統保存與發展各有所長，彼此平行校勘遠勝單派宣稱絕對正統（<a href="#branches">第 11 站</a>）。</li>
          <li><strong>後世演變不等於惡意偽造：</strong>大乘哲學、中國素食化、日本寺院法制與現代人間佛教多半回應當代歷史需求（<a href="#mahayana">第 13–21 站</a>）。</li>
          <li><strong>尊重宗教與查證事實並行不悖：</strong>把歷史檔案、哲學思考與超越經驗的宗教信仰分開看待（<a href="#truth">第 07 站</a>、<a href="#tibet">第 17 站</a>、<a href="#lab">第 22 站</a>）。</li>
        </ol>
        <div class="button-row">
          <a class="button" href="#all">展開閱讀完整 22 章歷史故事</a>
          <a class="button secondary" href="#four">進第 01 站開始體驗</a>
          <a class="button secondary" href="./history-research.html">打開學術專業研究頁</a>
        </div>
      </div>
    </section>

    ${allStations.replace(/^/, '<span id="all"></span>\n    ')}

    <section id="library" class="chapter theme-archive" tabindex="-1">
      <div class="container">
        <span class="kicker">直接查經典與歷史文獻庫｜共 ${EVIDENCE_ITEMS.length} 組結構化來源</span>
        <h2>古書、碑銘與現代歷史研究總目</h2>
        <p><a id="source-back" class="button secondary js-only" href="#four" hidden>← 回到剛才看的那一站</a></p>
        <p class="small">每一筆均誠實區分 <code>PRIMARY_CHECKED</code>（原典核對）、<code>FULLTEXT_CHECKED</code>（公開全文）、<code>PARTIAL_WITNESS</code>（校本指定段已讀、寫本未全核）、<code>ABSTRACT_ONLY</code>（僅讀摘要）與 <code>CATALOG_ONLY</code>。進 <a href="./history-research.html#bib">專業研究頁</a> 可對讀原文段落與複製書目。</p>
        <label class="js-only" for="source-search"><b>搜尋經名、作者或關鍵詞：</b>
          <input type="search" id="source-search" class="search" placeholder="例如：DN 16、伽藍經、阿育王、心經、禪宗、不丹、臺灣">
        </label>
        <div class="controls js-only" role="group" aria-label="熱門關鍵詞快速篩選">
          <button type="button" data-filter="四大教法">四大教法</button>
          <button type="button" data-filter="伽藍經">伽藍經</button>
          <button type="button" data-filter="阿育王">阿育王</button>
          <button type="button" data-filter="犍陀羅">樺樹皮手稿</button>
          <button type="button" data-filter="心經">心經</button>
          <button type="button" data-filter="禪宗">禪宗</button>
          <button type="button" data-filter="比丘尼">比丘尼</button>
          <button type="button" data-filter="臺灣">臺灣</button>
          <button type="button" id="clear-search">顯示全部</button>
        </div>
        <p id="source-count" class="small" role="status" aria-live="polite">目前顯示 ${EVIDENCE_ITEMS.length}／${EVIDENCE_ITEMS.length} 組資料。</p>
        ${libraryArticles}
        <nav class="station-nav" aria-label="資料來源底端導覽"><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四大展區</a><a class="button secondary" href="#lab">← 回到第 22 站</a><a class="button" href="./history-research.html">前往完整專業研究與原文對讀頁 →</a></div></nav>
      </div>
    </section>

    <div id="station-sticky-bar" class="station-sticky-bar js-only" hidden>
      <div class="container sticky-bar-inner">
        <a class="button secondary sticky-map-btn" href="#menu" aria-label="回到全館展區目錄">地圖</a>
        <a class="button secondary sticky-map-btn" id="sticky-prev-btn" href="#top" aria-label="回到上一站">上站</a>
        <button type="button" class="button sticky-next-btn" id="sticky-next-btn">下一站 ▶</button>
      </div>
    </div>
  </main>

  <footer class="footer">
    <div class="container">
      <p><strong>看見更多｜The Naked Dhamma</strong> · 第三篇《這真的是佛陀說的嗎？》數位歷史展館</p>
      <p class="small">本網站不採廣告追蹤亦不上傳個人閱讀筆記；所有歷史考證限於可見史料，不替代任何宗派宗教信仰或醫療建議。</p>
      <p><a href="./index.html">系列首頁</a><a href="./merit.html">第二篇：功德真相</a><a href="./history-research.html">專業研究與原文對讀</a><a href="https://github.com/t14210184/The-Naked-Dhamma" target="_blank" rel="noopener noreferrer">GitHub 原始碼</a><a href="https://github.com/t14210184/The-Naked-Dhamma/issues" target="_blank" rel="noopener noreferrer">勘誤與建議</a><a href="#top">回到頂端</a></p>
    </div>
  </footer>
</body>
</html>
`;
}

const SECTION_GALLERIES = {
  "ashoka-inscriptions": [
    { src: "assets/history/evidence/img01-rummindei-inscription.jpg", w: 1280, h: 848, crop: "--ox:62%;--oy:42%;--zoom:1.85", title: "藍毘尼（倫明代）石柱銘文第2行局部分鏡", cap: "館藏 ASI 1896 · 婆羅米文第2行「Budha Sakyamunī」實物局部放大（Public Domain）。" },
    { src: "assets/history/evidence/img01-bhabra-edict.jpg", w: 1280, h: 711, crop: "--ox:48%;--oy:58%;--zoom:1.75", title: "拜拉特（Calcutta-Bairāt）碑銘第6行分鏡", cap: "CII Vol. I (1925) · 第6行提「Lāghulovāde」（羅睺羅妄語教誡）與七法門（Public Domain）。" },
    { src: "assets/history/evidence/img01-nigali-sagar.jpg", w: 960, h: 720, crop: "", title: "尼迦利薩格爾阿育王石柱", cap: "Nepal · 擴建拘那含佛塔記載（CC BY 2.0），見證前3世紀已有過去佛崇拜。" },
    { src: "assets/history/evidence/img01-sarnath-edict.jpg", w: 960, h: 715, crop: "", title: "鹿野苑僧團分裂詔令拓片", cap: "CII Vol. I (1925) · 顯示王權介入僧團秩序，不可直接當成第三次結集全細節實錄（Public Domain）。" }
  ],
  "gandhara-manuscripts": [
    { src: "assets/history/evidence/img02-gandhara-bl-or14915.jpg", w: 1280, h: 853, crop: "--ox:50%;--oy:45%;--zoom:1.8", title: "BL Or. 14915 part 31 樺樹皮佉盧文局部分鏡", cap: "大英圖書館 CC0 · 現存約1世紀前半葉實物寫本；另見 LOC 2018305008（Public Domain Mark 1.0，官網對自動請求回傳 HTTP 403 ACCESS_BLOCKED，須以官方連結開啟）。" }
  ],
  "theravada-history": [
    { src: "assets/history/evidence/img03-abhayagiri.jpg", w: 960, h: 530, crop: "", title: "無畏山寺大塔（Abhayagiri Vihāra）", cap: "Anuradhapura · 攝於2016（Nicolas Chadeville, CC BY 4.0，含近代修復）。" },
    { src: "assets/history/evidence/img04-jetavanaramaya.jpg", w: 960, h: 642, crop: "", title: "祇陀林寺大塔（Jetavanārāmaya）", cap: "Anuradhapura · 攝於2018（Nipuna Gamage, CC BY-SA 4.0）。" },
    { src: "assets/history/evidence/extra-kuthodaw-slab.jpg", w: 960, h: 1280, crop: "--ox:50%;--oy:38%;--zoom:1.65", title: "曼德勒固都陶碑林第729經碑局部刻文", cap: "UNESCO 世界記憶（CC BY-SA 3.0）· 1860–1868 刻成 729 塊三藏經文碑（另有第730塊建碑史誌碑）。" }
  ],
  "chan-lineages": [
    { src: "assets/history/evidence/img05-platform-sutra-1310.jpg", w: 960, h: 838, crop: "--ox:55%;--oy:45%;--zoom:1.7", title: "BnF Coréen 110 · 1310年高麗刊本局部分鏡", cap: "1310年刊本《壇經》文字細節（Public Domain，絕非敦煌 S.5475 替代件；IDP S.5475 受反爬蟲保護 ACCESS_BLOCKED）。" },
    { src: "assets/history/evidence/img06-bodhidharma-met.jpg", w: 960, h: 1281, crop: "", title: "MET 2015.300.71 · 達摩掛軸", cap: "雲谷等顏（16–17世紀），大都會藝術博物館 CC0 · 明示為後世藝術想像而非寫實肖像。" }
  ],
  "tibetan-lineages": [
    { src: "assets/history/evidence/extra-samye.jpg", w: 960, h: 640, crop: "", title: "西藏桑耶寺當代實景（2011）", cap: "Lark Ascending (Public Domain) · 對應約779年赤松德贊建寺脈絡，現存建築歷經多代重修。" }
  ],
  "india-decline": [
    { src: "assets/history/evidence/img07-nalanda.jpg", w: 960, h: 654, crop: "", title: "那爛陀大寺第五僧院遺址", cap: "UNESCO World Heritage · Sumitsurai (2023, CC BY-SA 4.0)。" },
    { src: "assets/history/evidence/img08-vikramashila.jpg", w: 960, h: 640, crop: "", title: "超戒寺遺址與倒伏石柱", cap: "ASI N-BR-2 · Spotplayerx (2021, CC BY-SA 4.0)。" }
  ],
  "taiwan-history": [
    { src: "assets/history/evidence/img09-longshan-1900s.jpg", w: 960, h: 730, crop: "", title: "艋舺龍山寺歷史照片（c.1895–1922）", cap: "清末至日初（Public Domain）· 見證觀音信仰與民間信仰共構。" },
    { src: "assets/history/evidence/img10-honganji-1932.jpg", w: 960, h: 657, crop: "", title: "臺北西本願寺臺灣別院（c.1932）", cap: "大橋捨三郎書刊圖版（Public Domain）· 日治時期內地宗派制度擴張。" },
    { src: "assets/history/evidence/img11-foguangshan.jpg", w: 960, h: 640, crop: "", title: "高雄佛光山當代實景", cap: "lumoplank (CC0) · 1967年創寺之當代人間佛教實景，非戰後初期原照。" },
    { src: "assets/history/evidence/img12-tzuchi-hospital.jpg", w: 960, h: 720, crop: "", title: "臺北慈濟醫院建築外觀（2011）", cap: "玄史生 (CC0) · 採建築外觀以免個人肖像隱私疑慮。" }
  ]
};

function renderSectionGallery(secId) {
  const items = SECTION_GALLERIES[secId];
  if (!items || !items.length) return "";
  return `<div class="research-gallery">${items.map(g => `
    <figure class="card-box" style="margin:0">
      <div class="${g.crop ? "crop-frame" : "artifact-stage"}"${g.crop ? ` style="${esc(g.crop)};min-height:auto"` : ` style="min-height:140px;margin:8px 0"`}>
        <img src="${esc(g.src)}" width="${g.w}" height="${g.h}" loading="lazy" alt="${esc(g.title + " — " + g.cap)}"${g.crop ? "" : ' style="width:100%;height:auto;border-radius:8px"'}>
      </div>
      <figcaption class="small"><strong>${esc(g.title)}：</strong>${esc(g.cap)}</figcaption>
    </figure>`).join("")}</div>`;
}

function renderSourceSeparatedBlock(cell, badgeHtml, hiddenAttr = "", extraAttr = "") {
  const kindLabel = {
    VERBATIM_CANON: "經文逐字原文",
    VERBATIM_DOCUMENT: "文獻逐字原文",
    SCHOLARLY_TRANSLITERATION: "文獻轉寫",
    PUBLISHED_TRANSLATION: "已出版譯文",
    RESEARCH_PARAPHRASE: "研究者意譯",
    RESEARCH_SUMMARY: "研究者摘要",
    UNOBTAINED_OR_FRAGMENT: "未取得或殘缺材料"
  }[cell.sourceKind] || cell.sourceKind;

  const accessCls = (cell.accessState === "PRIMARY_CHECKED" || cell.accessState === "FULLTEXT_CHECKED") ? "ok" : "warn";
  const origHtml = cell.original !== null
    ? `<p class="small" style="margin:6px 0 2px"><strong>${esc(kindLabel)}：</strong></p><blockquote class="pw-orig" data-pw-highlightable>${esc(cell.original)}</blockquote>`
    : `<p class="small pw-orig-missing" style="margin:6px 0 4px"><strong>經文原文：</strong>目前尚未取得可核實原文（存取狀態：<code>${esc(cell.accessState)}</code>）</p>`;
  const transHtml = cell.publishedTranslation
    ? `<p class="small"><strong>已出版譯文：</strong>${esc(cell.publishedTranslation)}</p>` : "";
  const paraHtml = cell.researchParaphrase
    ? `<p class="small"><strong>研究者意譯（譯註區別於原典）：</strong>${esc(cell.researchParaphrase)}</p>` : "";
  const sumHtml = cell.researchSummary
    ? `<p class="small"><strong>研究者摘要：</strong>${esc(cell.researchSummary)}</p>` : "";
  const concHtml = cell.conclusion
    ? `<p class="small"><strong>研究結論：</strong>${esc(cell.conclusion)}</p>` : "";

  return `
    <article class="pw-cell"${extraAttr} data-rel="${esc(cell.relation)}" data-source-kind="${esc(cell.sourceKind)}"${hiddenAttr}>
      <div class="pw-cell-meta">
        <span class="tag">${esc(cell.label || cell.sutraId)}</span>
        ${badgeHtml}
        <span class="badge ${accessCls}">${esc(cell.accessState)}</span>
      </div>
      <p class="small" style="margin:2px 0"><strong>經號與版本：</strong>${esc(cell.sutraId)}｜${esc(cell.edition)} · <strong>定位：</strong>${esc(cell.locator)} · <a href="${esc(cell.sourceUrl)}" target="_blank" rel="noopener noreferrer">來源入口 ↗</a></p>
      ${origHtml}
      ${transHtml}
      ${paraHtml}
      ${sumHtml}
      ${cell.note ? `<p class="small"><strong>差異／限制說明：</strong>${esc(cell.note)}</p>` : ""}
      ${concHtml}
    </article>`;
}

function renderS01ParallelWorkbench() {
  const relLabel = {
    PARALLEL: "平行相合",
    VARIANT: "用詞／基準異文",
    RELATED_NOT_PARALLEL: "架構不同（獨立條目，絕不硬併）",
    ABSENT_IN_CHECKED_SCOPE: "查核範圍內缺載／現代延伸"
  };

  const wButtons = FOUR_AUTHORITY_WITNESSES.map(w => `
    <button type="button" data-pw-witness="${esc(w.key)}" aria-pressed="${w.defaultVisible ? "true" : "false"}">${esc(w.label)} (${esc(w.lang)})</button>
  `).join("");

  const termButtons = ["bhagavato", "saṅgho", "和合眾僧", "sambahulā", "持律儀者", "mātṛkādharāḥ", "dharmatāṁ", "EA 28.5"].map(t => `
    <button type="button" data-pw-term="${esc(t)}" aria-pressed="false">標亮詞彙：${esc(t)}</button>
  `).join("");

  const unitJump = FOUR_AUTHORITY_UNITS.map(u => `
    <a class="claim-tag" href="#four-unit-${esc(u.unitId)}">${esc(u.unitId)}</a>
  `).join("");

  const unitsHtml = FOUR_AUTHORITY_UNITS.map(u => {
    let bodyGrid = "";
    if (Array.isArray(u.standaloneWitnesses)) {
      bodyGrid = u.standaloneWitnesses.map(sw => {
        const relTxt = relLabel[sw.relation] || sw.relation;
        return renderSourceSeparatedBlock(
          { ...sw, label: sw.sutraId },
          `<span class="badge">${esc(relTxt)}</span>`,
          "",
          ""
        );
      }).join("");
    } else {
      bodyGrid = FOUR_AUTHORITY_WITNESSES.map(w => {
        const cell = u.cells[w.key];
        const hiddenAttr = w.defaultVisible ? "" : " hidden";
        const relTxt = relLabel[cell.relation] || cell.relation;
        return renderSourceSeparatedBlock(
          { ...cell, label: w.label },
          `<span class="badge">${esc(relTxt)}</span>`,
          hiddenAttr,
          ` data-pw-col="${esc(w.key)}"`
        );
      }).join("");
    }

    return `
    <div class="pw-unit-card" id="four-unit-${esc(u.unitId)}" tabindex="-1">
      <div class="pw-unit-head">
        <div>
          <div class="pw-unit-labels"><span class="badge ok">${esc(u.unitId)}</span> <a class="claim-tag" href="#${esc(u.claimId.toLowerCase())}">${esc(u.claimId)}</a></div>
          <h4 style="margin:4px 0 0">${esc(u.heading)}</h4>
        </div>
        <button type="button" class="small js-only" data-copy-unit="#four-unit-${esc(u.unitId)}">複製本節網址</button>
      </div>
      <p class="small"><strong>單元導讀：</strong>${esc(u.glossZh)}</p>
      <div class="pw-witness-grid">${bodyGrid}</div>
    </div>`;
  }).join("\n");

  return `
  <div class="parallel-workbench" id="s01-parallel-workbench">
    <span class="kicker">S01｜P0 跨部派多語逐段平行對讀工作台（A01–A10 · 原文與譯註研究嚴格分欄）</span>
    <h3>四大教法：DN 16 / AN 4.180（巴利）、DA 2（漢譯）與 SF 245（吐魯番梵本）逐節對讀</h3>
    <p class="small prose-col">預設並讀 <strong>DN 16 巴利原典</strong> 與 <strong>DA 2 法藏部漢譯（經文逐字原文與譯註分離）</strong>；可自由加開 <strong>AN 4.180</strong> 與 <strong>SF 245 梵文校本節錄</strong>（<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_mahAparinirvANasUtra.htm" target="_blank" rel="noopener noreferrer">GRETIL Waldschmidt 校本第24章 ↗</a>；保留原節錄，尚非寫本逐字轉寫）。至於漢譯 <strong>《增壹阿含》EA 28.5</strong>、巴利律藏 <strong>Kd 6</strong> 與後世「四依」已獨立置於 <strong>A09</strong> 專用欄位，絕不寄放於 DN 16／DA 2 欄內。亦參 Anālayo &amp; Travagnin 論文（<a href="https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/assessingyinshun.pdf" target="_blank" rel="noopener noreferrer">Hamburg Open PDF ↗</a>）與印順書目（<a href="#e04c">E04C CATALOG_ONLY</a>）。</p>
    <div class="controls js-only" role="group" aria-label="選擇對讀版本">
      ${wButtons}
    </div>
    <div class="tab-row js-only" role="group" aria-label="同義詞與概念跨欄標亮">
      ${termButtons}
    </div>
    <div class="src-inline" aria-label="快速跳至 A01 至 A10 對齊單元">${unitJump}</div>
    <p id="pw-copy-status" class="small" role="status" aria-live="polite"></p>
    ${unitsHtml}
  </div>`;
}

function renderExtraParallelForSection(secId) {
  const blocks = EXTRA_PARALLELS.filter(x => x.sectionId === secId);
  if (!blocks.length) return "";
  const relText = {
    PARALLEL: "跨傳承平行相合",
    VARIANT: "存在明顯架構或用字異文",
    ABSENT_IN_CHECKED_SCOPE: "查核範圍內未載",
    PRIMARY_PENDING: "待核對（未冒稱已完對讀）",
    RELATED_NOT_PARALLEL: "相關議題・非平行文本"
  };
  return blocks.map(b => `
  <div class="parallel-workbench">
    <span class="kicker">§6.2 指定跨版本平行對讀｜<a href="#${esc(b.claimId.toLowerCase())}">${esc(b.claimId)}</a></span>
    <h3>${esc(b.heading)}</h3>
    <p class="small prose-col"><strong>核對與授權範圍：</strong>${esc(b.honestyNote)}</p>
    ${b.rows.map(r => `
      <div class="pw-unit-card">
        <div class="pw-unit-head">
          <strong>${esc(r.unit)}</strong>
          <span class="badge">${esc(relText[r.rel] || r.rel)}</span>
        </div>
        <div class="pw-witness-grid">
          ${renderSourceSeparatedBlock({ ...r.w1, relation: r.rel }, "", "", "")}
          ${renderSourceSeparatedBlock({ ...r.w2, relation: r.rel }, `<span class="badge">${esc(relText[r.rel] || r.rel)}</span>`, "", "")}
        </div>
      </div>`).join("")}
  </div>`).join("");
}

// Keep additional registered source URLs reachable without mixing access depths.
function extraSourceUrls(item) {
  return [...new Set(item.extraUrls || [])].filter(url => url !== item.url && url !== item.altUrl);
}
function renderExtraSourceLinks(item) {
  const urls = extraSourceUrls(item);
  return urls.length ? `<details class="source-extra"><summary>其他原典與研究來源（${urls.length} 筆）</summary><ul class="small">${urls.map(url => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-extra-source>${esc(url)}</a></li>`).join("")}</ul><p class="small">附加網址僅供追溯；各來源的查證深度與限制仍以本卡說明為準。</p></details>` : "";
}

function buildResearchHtml(rightsRows, legacyRows, covRows) {
  const evById = new Map(EVIDENCE_ITEMS.map(e => [e.id, e]));
  const accessBadge = acc => {
    const map = {
      PRIMARY_CHECKED: ["ok", "PRIMARY_CHECKED · 原典逐段查核"],
      PARTIAL_WITNESS: ["warn", "PARTIAL_WITNESS · 校本指定段落已讀（寫本未全核）"],
      FULLTEXT_CHECKED: ["ok", "FULLTEXT_CHECKED · 正文指定範圍已讀"],
      ABSTRACT_ONLY: ["warn", "ABSTRACT_ONLY · 摘要／目錄驗證"],
      CATALOG_ONLY: ["warn", "CATALOG_ONLY · 館藏目錄索引"]
    };
    const [cls, txt] = map[acc] || ["", acc];
    return `<span class="badge ${cls}">${esc(txt)}</span>`;
  };

  const sectionHtml = RESEARCH_SECTIONS.map(sec => {
    const secClaims = CLAIMS.filter(c => c.researchAnchor === "#" + sec.id);
    const secEv = EVIDENCE_ITEMS.filter(e => sec.evidenceIds.includes(e.id));
    const s01Bench = sec.id === "four-authority" ? renderS01ParallelWorkbench() : "";
    const extraBench = renderExtraParallelForSection(sec.id);

    const claimEssays = secClaims.map(c => {
      const evList = (c.evidenceIds || []).map(eid => evById.get(eid)).filter(Boolean);
      const locators = evList.map(e => `${e.id}: ${e.locator}`).join("；") || "見下方專區書目";
      const excerptsHtml = evList.length
        ? `<ul class="small" style="margin:6px 0;padding-left:1.2em">${evList.map(e => `<li><strong>${esc(e.id)}（${esc(e.lang)} · <code>${esc(e.access)}</code>）：</strong>「${esc(e.excerpt)}」</li>`).join("")}</ul>`
        : "<p class='small'>無直接引文</p>";
      const bibHtml = evList.length
        ? `<ul class="small" style="margin:6px 0;padding-left:1.2em">${evList.map(e => `<li><a href="#${esc(e.id.toLowerCase())}">${esc(e.id)}</a>. ${esc(e.author)} (${esc(e.year)}). ${esc(e.title)}. ${esc(e.locator)}. [<code>${esc(e.access)}</code>] <a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.url)}</a></li>`).join("")}</ul>`
        : "<p class='small'>見下方書目總表</p>";

      return `
      <article class="card-box" id="${esc(c.id.toLowerCase())}" style="margin:16px 0" tabindex="-1">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">
          <p style="margin:0"><span class="tag">${esc(c.id)}</span> <span class="badge">站 ${String(c.station).padStart(2, "0")}</span> <span class="badge">${esc(c.type)}</span> <span class="badge ok">結論：${esc(c.assessment)}</span></p>
          <button type="button" class="small js-only" data-copy-unit="#${esc(c.id.toLowerCase())}">複製命題網址</button>
        </div>
        <h3>${esc(c.plain)}</h3>
        <div class="research-grid-2">
          <div class="pw-cell">
            <h4>1. 研究問題、史料脈絡與直接定位</h4>
            <p class="small"><strong>可檢驗命題：</strong>${esc(c.proposition)}</p>
            <p class="small"><strong>個別材料與出處定位：</strong>${esc(locators)}</p>
            ${excerptsHtml}
          </div>
          <div class="pw-cell">
            <h4>2. 支持、反證、替代假說與依賴邊界</h4>
            <p class="small"><strong>直接支持：</strong>${esc(c.directSupport)}</p>
            <p class="small"><strong>版本差異／反證張力：</strong>${esc(c.counterEvidence)}</p>
            <p class="small"><strong>來源獨立性與替代解釋：</strong>${esc(c.dependency)}｜${esc(c.alternatives)}</p>
          </div>
        </div>
        <div class="note" style="margin:8px 0">
          <p class="small" style="margin:0"><strong>3. 成立範圍與誠實研究限制：</strong><strong>結論：</strong>${esc(c.assessment)} · <strong>成立範圍：</strong>${esc(c.scope)} · <strong>研究限制：</strong>${esc(c.limitations)} · <strong>未解問題：</strong>${esc(c.openQuestions)}</p>
        </div>
        <details class="story-more">
          <summary>展開命題 ${esc(c.id)} 完整十項學術審查附錄＆書目入口</summary>
          ${bibHtml}
          <div class="table-wrap"><table role="table"><caption>${esc(c.id)} 十項可重現審查附錄</caption><thead><tr><th>審查維度</th><th>核查結論與依據</th></tr></thead><tbody>
            <tr><th data-label="1. 研究問題">1. 研究問題</th><td data-label="依據">${esc(c.proposition)}</td></tr>
            <tr><th data-label="2. 定位">2. 個別材料定位</th><td data-label="依據">${esc(locators)}</td></tr>
            <tr><th data-label="3. 原文短引">3. 原文／短引與存取深度</th><td data-label="依據">${excerptsHtml}</td></tr>
            <tr><th data-label="4. 異文">4. 版本差異</th><td data-label="依據">${esc(c.counterEvidence)}</td></tr>
            <tr><th data-label="5. 書目">5. 書目與官連</th><td data-label="依據">${bibHtml}</td></tr>
            <tr><th data-label="6. 推導">6. 推導方式</th><td data-label="依據">${esc(c.reason)}</td></tr>
            <tr><th data-label="7. 反證">7. 支持與反證</th><td data-label="依據">支持：${esc(c.directSupport)}；反證：${esc(c.counterEvidence)}</td></tr>
            <tr><th data-label="8. 依賴性">8. 獨立與依賴</th><td data-label="依據">${esc(c.dependency)}</td></tr>
            <tr><th data-label="9. 替代假說">9. 替代假說</th><td data-label="依據">${esc(c.alternatives)}</td></tr>
            <tr><th data-label="10. 結論邊界">10. 結論與不確定性</th><td data-label="依據">${esc(c.assessment)}｜範圍：${esc(c.scope)}｜限制：${esc(c.limitations)}｜未解：${esc(c.openQuestions)}</td></tr>
          </tbody></table></div>
        </details>
        <div class="src-inline">
          <a class="claim-tag" href="./history.html${esc(c.publicAnchor)}">← 返回大眾展館（第 ${String(c.station).padStart(2, "0")} 站）</a>
          ${c.evidenceIds.map(eid => `<a class="claim-tag" href="#${esc(eid.toLowerCase())}">證據 ${esc(eid)}</a>`).join("")}
        </div>
      </article>`;
    }).join("\n");

    return `<section class="research-sec wide" id="${esc(sec.id)}" tabindex="-1"><div class="container">
      <div class="kicker">第 ${String(sec.station).padStart(2, "0")} 站研究專區 · 錨點 #${esc(sec.id)}</div>
      <h2>${esc(sec.title)}</h2>
      <p><a class="button secondary" href="./history.html${esc(sec.publicAnchor)}">← 回到大眾展館現場（${esc(sec.publicAnchor)}）</a></p>
      ${renderSectionGallery(sec.id)}
      ${s01Bench}
      ${extraBench}${sec.id === "early-core" ? "\n"+VINAYA_COMPARISON : ""}${sec.id === "councils" ? "\n"+COUNCIL_COMPARISON : ""}${sec.id === "theravada-history" ? "\n"+SRI_LANKA_COMPARISON : ""}${sec.id === "japan-institutions" ? "\n"+JAPAN_LEGAL_COMPARISON : ""}${sec.id === "bhikkhuni-history" ? "\n"+BHIKKHUNI_EARLY_COMPARISON+"\n"+BHIKKHUNI_CHRONOLOGY_COMPARISON : ""}${sec.id === "india-decline" ? "\n"+INDIA_DECLINE_EVIDENCE : ""}${sec.id === "food-vinaya" ? "\n"+MEAT_HISTORY_COMPARISON : ""}${sec.id === "china-adaptation" ? "\n"+ANCESTOR_OFFERING_COMPARISON : ""}${sec.id === "mahayana-origins" ? "\n"+SPLIT_DATING_COMPARISON+"\n"+BODHISATTVA_LAYER_COMPARISON+"\n"+EMPTINESS_LAYER_COMPARISON+"\n"+PARAMITA_LAYER_COMPARISON+"\n"+BUDDHA_FIELDS_COMPARISON+"\n"+DOCTRINE_LAYER_COMPARISON+"\n"+AUTHORITY_LAYER_COMPARISON+"\n"+ORIGIN_LAYER_COMPARISON : ""}${sec.id === "heart-sutra-origin" ? "\n"+HEART_WITNESS_COMPARISON : ""}${sec.id === "surangama-origin" ? "\n"+CATALOG_DOSSIER_COMPARISON+"\n"+SURANGAMA_WITNESS_COMPARISON : ""}
      ${claimEssays || `<p class="note">本專區為研究方法與綜述總覽；引用來源：${secEv.map(e => `${e.id} ${esc(e.title)}`).join("；")}。</p>`}
      ${secEv.length ? `<p class="small"><strong>對應關鍵證據群：</strong>${secEv.map(e => `<a href="#${esc(e.id.toLowerCase())}">${esc(e.id)}（${esc(e.title.slice(0, 26))}…）</a>`).join(" · ")}</p>` : ""}
    </div></section>`;
  }).join("\n");

  const chRecoveryRows = covRows.filter(r => /^CH\d{2}$/.test(r.input_id)).map(r => `
    <tr>
      <th data-label="章節">${esc(r.input_id)} (${esc(r.locator)})</th>
      <td data-label="原始重點與處置"><span class="badge">${esc(r.disposition)}</span> <span class="badge ok">${esc(r.verification_state)}</span><br><span class="small">${esc(r.source_summary)}</span></td>
      <td data-label="差異與修正理由"><span class="small">${esc(r.reason)}</span></td>
      <td data-label="大眾＆研究對照入口"><a href="./history.html${esc(r.public_anchor)}">大眾頁 ${esc(r.public_anchor)}</a> · <a href="${esc(r.research_anchor)}">研究 ${esc(r.research_anchor)}</a><br><span class="small">${esc(r.claim_ids)}</span></td>
    </tr>
  `).join("\n");

  const rightsTableRows = rightsRows.map(r => `
    <tr>
      <th data-label="編號／主題">${esc(r.asset_id)} (${esc(r.topic_id)}) · ${esc(r.subject)}</th>
      <td data-label="狀態／授權">${esc(r.status)} · ${esc(r.allowed_use)}</td>
      <td data-label="館藏與對象年代">${esc(r.collection)} (${esc(r.accession_or_locator)}) · ${esc(r.object_date_and_basis)}</td>
      <td data-label="支持與限制">${esc(r.supports)}（限制：${esc(r.limitations)}）· <a href="${esc(r.original_item_URL)}" target="_blank" rel="noopener noreferrer">官方／館藏條目</a></td>
    </tr>
  `).join("\n");

  const bibCards = EVIDENCE_ITEMS.map(item => `
    <article class="evidence" id="${esc(item.id.toLowerCase())}" data-evidence-card data-type="${esc(item.type)}" data-access="${esc(item.access)}" tabindex="-1">
      <p><span class="tag">${esc(item.id)}</span> <span class="tag">${esc(item.type)}</span> ${accessBadge(item.access)}</p>
      <h3>${esc(item.title)}</h3>
      <p data-bib-line>${esc(item.id)}. ${esc(item.author)} (${esc(item.year)}). ${esc(item.title)}. ${esc(item.locator)}. [檢索: ${esc(item.retrieved)}; 驗證狀態: ${esc(item.access)}]. ${esc(item.url)}</p>
      <blockquote cite="${esc(item.url)}">${esc(item.excerpt)}<cite>引文／摘要（${esc(item.lang)}）· 權利：${esc(item.rights)}</cite></blockquote>
      <p><strong>本研究運用：</strong>${esc(item.summary)}</p>
      <p class="small"><strong>支持範圍：</strong>${esc(item.supports)}<br><strong>不可據以推論：</strong>${esc(item.doesNotSupport)}</p>
      <div class="links">
        <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">主要線上來源</a>
        ${item.altUrl ? `<a href="${esc(item.altUrl)}" target="_blank" rel="noopener noreferrer" data-alt-source>平行／館藏連結</a>` : ""}
        <a href="./history.html#${esc(item.legacyAnchor)}">見大眾頁來源卡</a>
      </div>
      ${renderExtraSourceLinks(item)}
    </article>
  `).join("\n");

  return `<!DOCTYPE html>
<html lang="zh-Hant-TW" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#101820">
  <title>這真的是佛陀說的嗎？｜學術研究、多語原典對讀與書目詳頁｜看見更多</title>
  <meta name="description" content="預設深色專業研究工作台：巴利／漢譯／梵本逐段對讀（A01–A10）、${CLAIMS.length}項命題正反證據、原始22章恢復對照表、實物影像權審與${EVIDENCE_ITEMS.length}筆書目。">
  <link rel="canonical" href="https://t14210184.github.io/The-Naked-Dhamma/history-research.html">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="zh_TW">
  <meta property="og:site_name" content="看見更多｜The Naked Dhamma">
  <meta property="og:title" content="這真的是佛陀說的嗎？｜專業研究與多語對讀工作台">
  <meta property="og:description" content="逐句原典平行對讀、版本差異、學術反證、實物影像權審與 277 列來源覆蓋清冊。">
  <meta property="og:url" content="https://t14210184.github.io/The-Naked-Dhamma/history-research.html">
  <meta property="og:image" content="https://t14210184.github.io/The-Naked-Dhamma/social-history-research.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${THEME_BOOT_SCRIPT}
  <link rel="stylesheet" href="assets/history/history.css">
  <script defer src="assets/history/research.js"></script>
</head>
<body>
  <a class="skip" href="#main">跳到主要內容</a>
  <header class="header">
    <div class="container">
      <div class="bar">
        <a class="logo" href="./index.html">看見更多</a>
        <a class="top-link" href="./history.html">展館</a>
        <a class="top-link" href="#four-authority">對讀</a>
        <a class="top-link" href="#chapter-recovery">22章</a>
        <a class="top-link" href="#bib">書目</a>
        <details class="settings" id="settings">
          <summary aria-label="設定字級與配色">設定</summary>
          <div class="settings-panel" role="group" aria-label="閱讀顯示設定">
            <div class="controls">
              <button type="button" id="fontDown" aria-label="縮小文字">字−</button>
              <button type="button" id="fontUp" aria-label="放大文字">字＋</button>
              <button type="button" data-fpreset="20">20px</button>
              <button type="button" data-fpreset="24">24px</button>
              <button type="button" data-fpreset="28">28px</button>
            </div>
            <div class="controls" style="margin-top:8px">
              <button type="button" id="theme" aria-pressed="true">切換暖紙淺色</button>
              <button type="button" id="theme-reset">恢復深色預設</button>
            </div>
            <p id="font-status" class="small" role="status" aria-live="polite">字級 20px</p>
            <p class="small"><a href="./index.html">首頁</a> · <a href="./merit.html">第二篇</a> · <a href="./history.html">大眾展館</a></p>
          </div>
        </details>
      </div>
    </div>
  </header>

  <main id="main">
    <section class="hero" tabindex="-1"><div class="container">
      <span class="kicker">第三篇專業伴隨頁 · 預設高對比深色研究工作台</span>
      <h1>研究方法、<em>多語原文對讀</em>與完整書目</h1>
      <p class="lead prose-col">本頁收錄 ${CLAIMS.length} 項研究命題及其正反證據、S01 A01–A10 及全館跨語平行文獻工作台、原始 22 章保護恢復總表、${rightsRows.length} 筆實物權利審計及 ${EVIDENCE_ITEMS.length} 組結構化書目。</p>
      <div class="button-row">
        <a class="button" href="./history.html">回到大眾探索館</a>
        <a class="button secondary" href="#four-authority">跳到 S01 原文對讀 (A01–A10)</a>
        <a class="button secondary" href="#chapter-recovery">原始 22 章對照矩陣</a>
        <a class="button secondary" href="#image-rights">實物圖片授權表</a>
        <a class="button secondary" href="#legacy-urls">v1.1 95 連結追查</a>
        <a class="button secondary" href="#bib">全部書目（${EVIDENCE_ITEMS.length} 組）</a>
      </div>
    </div></section>

    <section class="research-sec wide" id="overview-standards" tabindex="-1"><div class="container">
      <h2>三軸證據分級、狀態盤點與四大公平準則</h2>
      <div class="grid">
        <article class="card-box">
          <h3>三軸證據評級標準</h3>
          <ul class="small">
            <li><strong>軸一｜材料性質：</strong>P1 跨傳承早期經律共見（同源分化非完全獨立）／ P2 單一部派 ／ P3 律藏論藏 ／ P4 大乘與後期 ／ P5 註釋語錄 ／ A 實物碑銘檔案 ／ R 學術研究 ／ H 歷史制度與傳承史 ／ E 教育心理。</li>
            <li><strong>軸二｜支持程度：</strong>極強 · 強 · 中 · 弱 · 無法證明 · 目前未知（不給予虛構統計百分比）。</li>
            <li><strong>軸三｜實際查證深度：</strong><code>PRIMARY_CHECKED</code>（原典核對）、<code>FULLTEXT_CHECKED</code>（正文指定範圍已讀，詳各證據限制）、<code>PARTIAL_WITNESS</code>（校本指定段已讀、寫本未全核）、<code>ABSTRACT_ONLY</code>（僅讀摘要編目）、<code>CATALOG_ONLY</code>。全清冊 ${covRows.length} 列誠實區分各狀態。</li>
          </ul>
        </article>
        <article class="card-box">
          <h3>四大跨宗派對等準則</h3>
          <ul class="small">
            <li><strong>古老 ≠ 逐字佛說：</strong>共有核心反映早期架構，不等於當場逐字錄音。</li>
            <li><strong>晚出 ≠ 蓄意造假：</strong>後世系統化與地方適應不應輕率貼作惡意詐欺。</li>
            <li><strong>跨傳承相同 ≠ 完全獨立：</strong>部派文獻屬同源分岐證詞，非完全獨立目擊者。</li>
            <li><strong>史學 ≠ 宗教真偽與醫療處方：</strong>史料分析不能驗證超越經驗信仰或代替醫療。</li>
          </ul>
        </article>
      </div>
      <div class="note">
        <h3>第二輪／R8 實文勘誤與資料存取界線紀實</h3>
        <ul class="small">
          <li><strong>EA 28.5 (T02, 652b13–653a18)：</strong>講「東南西北四方來僧與契經、律、阿毘曇、戒」，不混入 DN 16 四權威轉述者。</li>
          <li><strong>《心經》T0223 vs T0250/T0251：</strong>「度一切苦厄」不在 T0223〈習應品〉；Attwood (2021) 22點與 Nattier (1992) 仍為 <code>ABSTRACT_ONLY</code>，福井 (1987/1994/2000) 為 <code>CATALOG_ONLY</code>。</li>
          <li><strong>CH03 修正・固都陶・不丹・T945：</strong>碑銘寫本晚於佛陀數十年至數百年；729 經碑（＋1 誌碑）；2025 不丹官方 265 位（媒體約 270 位）；T945 嚴區別 T642。</li>
          <li><strong>技術封鎖（ACCESS_BLOCKED）≠ 版權禁止：</strong>LOC 2018305008 與 BL IDP S.5475 改附官方入口，絕不拿 1310 高麗刻本當敦煌本替身。</li>
        </ul>
      </div>
    </div></section>

    <section class="research-sec wide" id="chapter-recovery" tabindex="-1"><div class="container">
      <div class="kicker">R8 保護基準稽核｜源於 docs/HISTORY_COVERAGE.tsv（單一資料庫來源）</div>
      <h2>原始研究報告 22 章內容保護、修正與雙向定位對照</h2>
      <p class="small prose-col">全覆蓋清冊計 <strong>${covRows.length} 列</strong>（${covRows.filter(r=>r.input_id.startsWith("SRC-")).length} 個底稿逐單元定位及 ${covRows.filter(r=>!r.input_id.startsWith("SRC-")).length} 筆既有歷史對應紀錄，兩者重疊，不是獨立樣本或已核證數量）；下表直接展示原報告第 1 章至第 22 章在大眾故事館與研究工作台的實際對應與誠實狀態。</p>
      <div class="table-wrap"><table role="table"><caption>原始《佛教史證據分析.txt》第 1–22 章恢復與核對總表</caption><thead><tr><th>原報告章節</th><th>處置／實際驗證狀態與重點</th><th>差異與修正理由</th><th>對應大眾與研究位置</th></tr></thead><tbody>
        ${chRecoveryRows}
      </tbody></table></div>
    </div></section>

    ${sectionHtml}

    <section class="research-sec wide" id="image-rights" tabindex="-1"><div class="container">
      <div class="kicker">實物與檔案影像透明稽核 · ${rightsRows.length} 筆紀錄</div>
      <h2>歷史實物影像來源、權利授權與證明界線</h2>
      <p class="small">絕不用 AI 生成圖像冒充真實文物。凡可合法嵌入之照片均經 SHA-256 驗證；技術封鎖誠實標為 <code>ACCESS_BLOCKED</code> 並提供官連。</p>
      <div class="table-wrap"><table role="table"><caption>歷史證據圖像與權利稽核表</caption><thead><tr><th>編號與主題</th><th>授權與狀態</th><th>館藏／年代基礎</th><th>證明範圍與限制</th></tr></thead><tbody>
        ${rightsTableRows}
      </tbody></table></div>
    </div></section>

    <section class="research-sec wide" id="legacy-urls" tabindex="-1"><div class="container">
      <div class="kicker">v1.1 外部連結逐條稽核 · 共 ${legacyRows.length} 個不重複網址</div>
      <h2>原版 95 個外部 HTTPS 連結去向總表</h2>
      <div class="table-wrap"><table role="table"><caption>v1.1 舊版連結處理清冊（${legacyRows.length} 列）</caption><thead><tr><th>原網址／歸屬證據</th><th>處理決定</th><th>現用網址或替代目標</th><th>2026-11-28 查核／說明</th></tr></thead><tbody>
        ${legacyRows.map(u => `<tr>
          <th data-label="原網址">${`<code>${esc(u.legacy_url)}</code>`}<br><span class="small">${esc(u.evidence_id)}</span></th>
          <td data-label="處理"><span class="badge">${esc(u.disposition)}</span></td>
          <td data-label="現目標">${u.v2_target_url && u.v2_target_url.startsWith("http") ? `<a href="${esc(u.v2_target_url)}" target="_blank" rel="noopener noreferrer">${esc(u.v2_target_url)}</a>` : `<code>${esc(u.v2_target_url || "—")}</code>`}</td>
          <td data-label="理由"><code>${esc(u.http_check_20261128)}</code> · ${esc(u.rationale)}</td>
        </tr>`).join("\n")}
      </tbody></table></div>
    </div></section>

    <section class="research-sec wide" id="bib" tabindex="-1"><div class="container">
      <div class="kicker">完整可查核證據與書目總表 · 共 ${EVIDENCE_ITEMS.length} 筆</div>
      <h2>篩選原典與學術文獻</h2>
      <p class="small">同一筆材料可有多個分類；材料類型不代表已完成原典或全文核對。請搭配查證深度篩選。若某類目前沒有材料，結果會顯示 0 筆。</p>
      <div class="grid">
        <div>
          <label class="js-only" for="res-search"><b>搜尋書目或原典號：</b>
            <input type="search" id="res-search" class="search" placeholder="例如：DN 16、SF 245、Allon、Kieschnick、2025">
          </label>
        </div>
        <div class="controls js-only">
          <label for="res-type"><b>材料類型：</b>
            <select id="res-type">
              <option value="">全部類型</option>
              <option value="P1">P1 跨傳承早期經律</option>
              <option value="P2">P2 單部派早期經律</option>
              <option value="P3">P3 律藏與論藏</option>
              <option value="P4">P4 大乘與後期文獻</option>
              <option value="P5">P5 註釋與語錄</option>
              <option value="A">A 考古、碑銘與館藏</option>
              <option value="R">R 學術研究與書目</option>
              <option value="H">H 歷史制度與傳承史</option>
              <option value="E">E 教育與心理研究</option>
            </select>
          </label>
          <label for="res-access"><b>查證深度：</b>
            <select id="res-access">
              <option value="">全部等級</option>
              <option value="PRIMARY_CHECKED">PRIMARY_CHECKED</option>
              <option value="FULLTEXT_CHECKED">FULLTEXT_CHECKED</option>
              <option value="ABSTRACT_ONLY">ABSTRACT_ONLY</option>
              <option value="PARTIAL_WITNESS">PARTIAL_WITNESS</option>
              <option value="CATALOG_ONLY">CATALOG_ONLY</option>
            </select>
          </label>
          <button type="button" id="res-clear">重設篩選</button>
          <button type="button" id="copy-bib">複製完整書目</button>
        </div>
      </div>
      <p id="res-filter-status" class="small" role="status" aria-live="polite">顯示 ${EVIDENCE_ITEMS.length}／${EVIDENCE_ITEMS.length} 筆證據與書目。</p>
      <p id="bib-copy-status" class="small" role="status" aria-live="polite"></p>
      <textarea id="bib-output" rows="8" hidden readonly aria-label="完整書目純文字複製區"></textarea>
      ${bibCards}
      <nav class="station-nav" aria-label="研究頁底部導覽"><div class="button-row"><a class="button" href="./history.html">回到大眾探索館</a><a class="button secondary" href="./history.html#lab">前往第 22 站查證工作台</a><a class="button secondary" href="./index.html">系列首頁</a></div></nav>
    </div></section>
  </main>

  <footer class="footer">
    <div class="container">
      <p><strong>看見更多｜The Naked Dhamma</strong> · 第三篇研究與多語原典對讀伴隨頁</p>
      <p class="small">核查檢索基準日：2026-11-28。凡標示 <code>ABSTRACT_ONLY</code>／<code>CATALOG_ONLY</code> 者皆誠實保留待閱限制。</p>
      <p><a href="./index.html">系列首頁</a><a href="./merit.html">第二篇：功德真相</a><a href="./history.html">大眾探索館</a><a href="https://github.com/t14210184/The-Naked-Dhamma" target="_blank" rel="noopener noreferrer">GitHub 原始碼</a><a href="https://github.com/t14210184/The-Naked-Dhamma/issues" target="_blank" rel="noopener noreferrer">勘誤與建議（Issues）</a></p>
    </div>
  </footer>
</body>
</html>
`;
}

function parseTsv(path) {
  const lines = readFileSync(path, "utf8").trim().split(/\r?\n/);
  const headers = lines[0].split("\t");
  return lines.slice(1).map(line => {
    const cols = line.split("\t");
    const obj = {};
    headers.forEach((h, i) => { obj[h] = cols[i] ?? ""; });
    return obj;
  });
}

function auditHtml(label, html) {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) throw new Error(`${label} duplicate IDs: ${dup.join(", ")}`);
  const idSet = new Set(ids);
  const broken = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(x => !idSet.has(x));
  if (broken.length) throw new Error(`${label} broken internal anchors: ${[...new Set(broken)].join(", ")}`);
  const leaks = html.match(/(turn\d+search|<Cite\b|<AsyncImage|TODO:|整間廟|三位專家|左頁｜|右頁｜)/g);
  if (leaks) throw new Error(`${label} leaked forbidden/stale markers: ${leaks.slice(0, 5).join(", ")}`);
  return idSet;
}

validatePrimarySourceIntegrity();
const covRows = parseTsv("docs/HISTORY_COVERAGE.tsv");
const rightsRows = parseTsv("docs/HISTORY_IMAGES_RIGHTS.tsv");
const legacyRows = parseTsv("docs/HISTORY_LEGACY_URLS.tsv");
const sourceCorpus = JSON.parse(readFileSync("inputs/research-corpus.json", "utf8"));
const historyHtml = enhanceHistory(buildHistoryHtml(), sourceCorpus, covRows.length).replace(/[ \t]+$/gm, "");
const researchHtml = enhanceResearch(buildResearchHtml(rightsRows, legacyRows, covRows), sourceCorpus, covRows.length, covRows).replace(/[ \t]+$/gm, "");
validateSourceCorpus(sourceCorpus, historyHtml, researchHtml, readFileSync("docs/HISTORY_COVERAGE.tsv", "utf8"));

const hIds = auditHtml("history.html", historyHtml);
const rIds = auditHtml("history-research.html", researchHtml);

const expectedLegacy = [
  "s-four","s-fourmore","s-drum","s-teacher","s-kalama","s-rahula","s-direction","s-truth",
  "s-core","s-meat","s-ashoka","s-scroll","s-allon","s-baums","s-buddha","s-council",
  "s-fogelin","s-sen","s-gethin","s-heart","s-attribution","s-filial","s-veg","s-chan",
  "s-tibet","s-japan","s-nuns","s-modern","s-tw","s-lib"
];
const missingLegacy = expectedLegacy.filter(id => !hIds.has(id));
if (missingLegacy.length) throw new Error("Missing legacy #s-* anchors: " + missingLegacy.join(", "));
const stationCount = (historyHtml.match(/data-station="/g) || []).length;
if (stationCount !== 22) throw new Error("Expected 22 stations, got " + stationCount);

const toResearch = [...historyHtml.matchAll(/href="\.\/history-research\.html#([^"]+)"/g)].map(m => m[1]).filter(x => !rIds.has(x));
if (toResearch.length) throw new Error("Broken links to history-research.html: " + [...new Set(toResearch)].join(", "));
const toPublic = [...researchHtml.matchAll(/href="\.\/history\.html#([^"]+)"/g)].map(m => m[1]).filter(x => !hIds.has(x));
if (toPublic.length) throw new Error("Broken links to history.html: " + [...new Set(toPublic)].join(", "));

const claimSet = new Set(CLAIMS.map(c => c.id));
const evAccessMap = new Map(EVIDENCE_ITEMS.map(e => [e.id,e.access]));
const evIdSet = new Set(evAccessMap.keys());
const evFiles = readdirSync("assets/history/evidence").filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
for (const f of evFiles) {
  const rel = "assets/history/evidence/" + f;
  if (!rightsRows.some(r => r.local_file === rel)) throw new Error("Unregistered evidence file: " + rel);
}
for (const r of rightsRows) {
  if (!r.asset_id || !r.status || !r.claim_ids) throw new Error("Incomplete rights row: " + JSON.stringify(r));
  for (const cid of r.claim_ids.split(",")) {
    if (!claimSet.has(cid.trim())) throw new Error(`Rights ${r.asset_id} unknown claim ${cid}`);
  }
  if (r.status === "EMBEDDED") {
    if (!r.local_file || !/^[0-9a-f]{64}$/.test(r.file_SHA256)) throw new Error(`Rights ${r.asset_id} missing file or SHA256`);
  }
  if (r.status === "ACCESS_BLOCKED" && /RIGHTS_DENIED/i.test(r.allowed_use)) {
    throw new Error(`Rights ${r.asset_id} conflates ACCESS_BLOCKED with RIGHTS_DENIED`);
  }
}
for (const html of [historyHtml, researchHtml]) {
  for (const imgTag of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\bwidth="/.test(imgTag[0]) || !/\bheight="/.test(imgTag[0]) || !/\balt="/.test(imgTag[0])) {
      throw new Error("<img> missing width/height/alt: " + imgTag[0]);
    }
  }
}

if (covRows.length < 244) throw new Error("Expected >= 244 coverage rows, got " + covRows.length);
const seenInputIds = new Set();
const allowedStates = new Set(["SEMANTIC_VERIFIED", "INVENTORY_ONLY", "PRIMARY_PENDING", "INSUFFICIENT_DATA", "ACCESS_LIMITED", "RIGHTS_EXCEPTION"]);
const seenStates = new Set();
for (const row of covRows) {
  if (!row.input_id || seenInputIds.has(row.input_id)) throw new Error("Duplicate or empty input_id: " + row.input_id);
  seenInputIds.add(row.input_id);
  if (!allowedStates.has(row.verification_state)) throw new Error(`Coverage ${row.input_id} invalid state ${row.verification_state}`);
  seenStates.add(row.verification_state);
  const pub = row.public_anchor.replace(/^#/, "");
  const res = row.research_anchor.replace(/^#/, "");
  if (!hIds.has(pub)) throw new Error(`Coverage ${row.input_id} invalid public_anchor #${pub}`);
  if (!rIds.has(res)) throw new Error(`Coverage ${row.input_id} invalid research_anchor #${res}`);
  const unassigned=row.input_id.startsWith("SRC-")&&row.verification_state==="INVENTORY_ONLY"&&!row.claim_ids&&!row.evidence_ids;
  if(!unassigned){
    for(const cid of row.claim_ids.split(","))if(!claimSet.has(cid.trim()))throw new Error("Coverage "+row.input_id+" unknown claim "+cid);
    for(const eid of row.evidence_ids.split(",")){
      if(!evIdSet.has(eid.trim()))throw new Error("Coverage "+row.input_id+" unknown evidence "+eid);
      if(row.verification_state==="SEMANTIC_VERIFIED"&&!["PRIMARY_CHECKED","FULLTEXT_CHECKED"].includes(evAccessMap.get(eid.trim())))throw new Error("Coverage "+row.input_id+": SEMANTIC_VERIFIED cannot rely on non-primary/non-fulltext evidence ("+eid.trim()+")");
    }
  }
}
if (seenStates.size < 3) throw new Error("Coverage matrix must reflect diverse verification states, got: " + [...seenStates].join(", "));

if (legacyRows.length !== 95) throw new Error("Expected 95 legacy URL rows, got " + legacyRows.length);
const seenLegacyUrls = new Set();
const allowedDispositions = new Set(["KEPT", "RESTORED", "REPLACED_EQUIVALENT", "EXCLUDED_MIRROR_OR_REDUNDANT"]);
for (const u of legacyRows) {
  if (!u.legacy_url || seenLegacyUrls.has(u.legacy_url)) throw new Error("Duplicate/empty legacy_url: " + u.legacy_url);
  seenLegacyUrls.add(u.legacy_url);
  if (!allowedDispositions.has(u.disposition)) throw new Error(`Legacy URL invalid disposition: ${u.disposition}`);
  if (u.evidence_id !== "SITE" && !evIdSet.has(u.evidence_id)) throw new Error(`Legacy URL unknown evidence_id: ${u.evidence_id}`);
}

writeFileSync("history.html", historyHtml, "utf8");
writeFileSync("history-research.html", researchHtml, "utf8");

const gz = buf => gzipSync(buf).length;
const cssBuf = readFileSync("assets/history/history.css");
const jsBuf = readFileSync("assets/history/history.js");
const rjsBuf = readFileSync("assets/history/research.js");
const hBuf = Buffer.from(historyHtml, "utf8");
const rBuf = Buffer.from(researchHtml, "utf8");
const landingGz = gz(hBuf) + gz(cssBuf) + gz(jsBuf);

console.log(JSON.stringify({
  built: true,
  stations: stationCount,
  librarySources: EVIDENCE_ITEMS.length,
  legacyAnchorsVerified: expectedLegacy.length,
  researchSections: RESEARCH_SECTIONS.length,
  claims: CLAIMS.length,
  coverageRowsVerified: covRows.length,
  coverageStates: [...seenStates],
  legacyUrlsVerified: legacyRows.length,
  rightsRows: rightsRows.length,
  sizes: {
    historyHtmlBytes: hBuf.length,
    historyHtmlGzip: gz(hBuf),
    historyCssGzip: gz(cssBuf),
    historyJsGzip: gz(jsBuf),
    landingColdCompressedBytes: landingGz,
    researchHtmlBytes: rBuf.length,
    researchHtmlGzip: gz(rBuf),
    researchJsGzip: gz(rjsBuf)
  }
}, null, 2));
if (landingGz > 500 * 1024) throw new Error("Landing compressed payload exceeds 500 KiB: " + landingGz);
