// Act 4 (Stations 19–22): Single Temple Time Slider, P0 Dark Women Relay Map, Taiwan Photo Scrubber & Passport Workbench (R8)
import { ASIA_LAND_PATH, ASIA_LAKES_PATH, ASIA_PLACES } from "./asia-map-data.mjs";

const p = ASIA_PLACES;

export const JAPAN_LEGAL_COMPARISON = "<details class=\"story-deep\" id=\"s19-law-comparison\"><summary>查證三個時間點：法令許可與宗派戒律是不是同一回事？</summary><div class=\"story-body\"><p><strong>德川時代：</strong>淨土真宗僧侶已有婚配傳統（Pham 2011，頁116）。不能說是1872年才開始。</p><p><strong>1872年：</strong>第133號布告准許婚食、蓄髮等行為，不是強迫結婚。<a href=\"https://crd.ndl.go.jp/reference/entry/index.php?id=1000225880&amp;page=ref_view\">圖書館核對《法令全書》的參考事例1000225880</a>。</p><p><strong>1878／1884年：</strong>Pham（頁118、128–129）指出，1878年通知區分國家與宗派內規，1884年曹洞宗仍禁婚。<a href=\"https://otani.repo.nii.ac.jp/record/8059/files/EB42-2_OCR_11.pdf#page=2\">公開研究原文</a>。</p><p>核證界線：法令為圖書館轉錄，論文為文字核讀；兩者原件／頁面影像尚未取回。實際婚配比率仍未知。</p></div></details>";

export const BHIKKHUNI_EARLY_COMPARISON = "<details class=\"story-deep\" id=\"s20-early-witness\"><summary>打開早期經典：能否證果，與僧團制度是否相同？</summary><div class=\"story-body\"><p><strong>AN 8.51 §§9.5–10.1：</strong>阿難詢問女性出家後能否證得四果，佛陀肯定其能力；接續段落才談大愛道接受八敬法與受具足戒。兩項問題不可混同。<a href=\"https://suttacentral.net/an8.51\">巴利原典</a></p><p><strong>MN 73 §§8.2–8.3：</strong>婆蹉詢問是否有比丘尼漏盡而得心解脫、慧解脫；答覆記多於五百名。<a href=\"https://suttacentral.net/mn73\">巴利原典</a></p><p><strong>SA 964（T02 246c12–16）：</strong><q>不但一、二、三比丘尼，乃至五百，有眾多比丘尼於此法、律盡諸有漏，乃至不受後有。</q> <a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c12\">漢譯原典</a></p><p>查證結論：巴漢文本共同記載女性解脫，但數量措辭不完全相同；經文不是獨立人口統計，不能直接證明古代所有受戒規定的形成時間或現代律學效力。<a href=\"./history-research.html#c20-003\">命題與限制 C20-003</a>／<a href=\"./history-research.html#e64\">固定電子來源 E64</a></p></div></details>";
export const BHIKKHUNI_CHRONOLOGY_COMPARISON = "<details class=\"story-deep\" id=\"s20-ordination-chronology\"><summary>打開三份僧傳：433 年抵達，不等於同年完成重受戒</summary><div class=\"story-body\"><p>寶唱《比丘尼傳》卷二，三傳皆出於同一部後世僧傳。先比較文本所說的事件，再討論年代。</p><p><strong>慧果傳｜元嘉九年（432）：</strong>記五人從僧伽跋摩重受具戒；並記慧果元嘉十年卒。<a href=\"https://cbetaonline.dila.edu.tw/zh/T50n2063_p0937b25\">T50.937b25–c06</a>。</p><p><strong>僧果傳｜元嘉六年（429）、十年（433）：</strong>難提載師子國尼眾來宋都；十年鐵薩羅等十一尼至，續記南林寺三百餘人重受。不能把抵達年份直接當成所有重受戒的確定日期。<a href=\"https://cbetaonline.dila.edu.tw/zh/T50n2063_p0939c12\">T50.939c12–24</a>。</p><p><strong>寶賢傳｜元嘉十一年（434）：</strong>記南林寺壇重受，且說「非謂先受不得」。<a href=\"https://cbetaonline.dila.edu.tw/zh/T50n2063_p0941a17\">T50.941a17–22</a>。</p><p>核證界線：三傳可能涉及不同重受事件；不強行統一日期，不把三傳當作三件獨立同時代文書，不據此判定所有後世法脈連續與當代合律性。<a href=\"https://github.com/cbeta-org/xml-p5/blob/dbdea41071e1e260ad84b72faefd4587333cf76d/T/T50/T50n2063.xml\">CBETA 2026.R2 固定電子原文</a>；<a href=\"./history-research.html#c20-002\">命題 C20-002</a>。</p></div></details>";

export const ACT4_STATIONS = [
  // S19: Single Temple Cross-Section Time Slider (5 Periods x 5 Social Domains + Law vs Vinaya Lines)
  `<section id="japan" class="chapter theme-documentary" data-station="19" tabindex="-1"><div class="container">
    <div class="kicker">第 19 關｜日本寺院制度百年變化 · 法律撤除刑罰 ≠ 改寫佛陀戒律</div>
    <h2>為什麼有些日本僧侶可以成家？</h2>
    <p class="story-lead">「日本和尚都能結婚生小孩嗎？」其實日本不同宗派做法並不相同，這也不是明治時期一紙法令強迫大家結婚，而是從古印度出家理想、中世親鸞成家、江戶戶籍統治到 1872 年撤除國家刑罰，長達數百年的法制與社會重塑！</p>

    <div class="play">
      <span class="scene-label-tag">同一寺院五領域時光剖面器（拉動滑桿或切換時期，對照國家法律線 vs 宗派戒律線）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:12px">
            <div class="stage-top-bar" style="border-radius:10px;margin-bottom:10px">
              <span class="badge ok" id="s19-era-badge">時期 1／5｜早期印度出家理想</span>
              <span class="badge" id="s19-era-title">獨身遊行・團體公產・自治守律</span>
            </div>

            <div class="drawer-bank" style="margin:0">
              <div class="drawer-box is-active"><strong>🧘 禪修與教導</strong><p class="small" id="s19-d-med">以修習戒定慧、解脫輪迴為重心；與一般世俗職業區隔。</p></div>
              <div class="drawer-box"><strong>🏯 住所與寺院傳承</strong><p class="small" id="s19-d-res">僧團共住精舍，廟產屬常住僧團共有，不以親生血緣繼承。</p></div>
              <div class="drawer-box"><strong>👨‍👩‍👧 婚姻與家庭</strong><p class="small" id="s19-d-fam">遵守出家離欲獨身理想，未娶妻生子。</p></div>
              <div class="drawer-box"><strong>📜 戶籍行政與喪葬角色</strong><p class="small" id="s19-d-admin">未承擔國家戶籍登記官役；與政權保持一定自主距離。</p></div>
            </div>

            <div class="parallel-grid" style="margin-top:10px">
              <div class="parallel-card"><h4>⚖️ 國家法律線</h4><p class="small" id="s19-line-law">古印度王室可護持或規範僧團秩序，尚無近現代國家全面登錄寺院戶籍法。</p></div>
              <div class="parallel-card"><h4>☸️ 宗派戒律與修行線</h4><p class="small" id="s19-line-vinaya">律藏規範離家獨身；直到今天，日本仍同時存在娶妻世襲寺院與嚴持獨身清規／比丘尼道場，不可一概而論！</p></div>
            </div>
          </div>
        </div>

        <div class="play-split-side">
          <label class="js-only" for="s19-slider"><b>拉動日本寺院制度演變時間軸（1 → 5 期）：</b></label>
          <input class="js-only" id="s19-slider" type="range" min="0" max="4" value="0">
          <div class="tab-row js-only" role="group" aria-label="切換日本寺院演變五時期">
            <button type="button" data-jpera="india" aria-pressed="true">1. 古印度理想</button>
            <button type="button" data-jpera="shinran" aria-pressed="false">2. 13c 親鸞先例</button>
            <button type="button" data-jpera="edo" aria-pressed="false">3. 江戶寺請／戶籍制</button>
            <button type="button" data-jpera="meiji" aria-pressed="false">4. 1868神佛・1872撤除刑罰</button>
            <button type="button" data-jpera="modern" aria-pressed="false">5. 當代家族寺院與多樣性</button>
          </div>
          <p id="s19-out" class="result" role="status" aria-live="polite">古印度出家理想是離開原生家庭獨身清修，不傳親生血脈。請往後切換到 1868 神佛分離與 1872 太政官第 133 號佈告，看懂國家法規和宗派戒律怎麼分叉！</p>

          <figure class="card-box" style="margin-top:12px">
            <span class="tag">現代京都寺院建築照（非古代婚姻證明）</span>
            <img src="assets/history/evidence/extra-kyoto-shinran.jpg" width="960" height="1280" loading="lazy" alt="京都六角堂親鸞堂屋簷上的鬼瓦與紋飾實景照片" style="width:100%;max-height:220px;object-fit:cover;border-radius:8px;display:block">
            <figcaption class="small" style="margin-top:6px">京都頂法寺親鸞堂屋瓦實景僅作建築參照，不能單憑這張照片證明日本僧侶制度與法律條文。</figcaption>
          </figure>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>兩個容易講錯的地方：1872 撤銷刑罰 ≠ 修改全部戒律，也不叫「強制結婚」</h3>
      <p>淨土真宗早在 13 世紀親鸞時期即開娶妻食肉先例；江戶幕府藉「寺請制度」要求家戶歸屬特定寺院登記戶口並綁定喪葬經濟；1868 年明治神佛分離衝擊寺院地位，而 <strong>1872 年（太政官第 133 號佈告）只是廢除國家刑法對僧侶婚食的處罰</strong>，並未強制結婚——今日日本仍有守獨身戒的禪宗、律宗或尼眾修道院。</p>
    </div>

    <div class="story-narrative">
      <h3>原報告第 15 章完整對照表｜早期印度僧團理想 vs 日本部分傳統與近代演變</h3>
      <div class="table-wrap"><table data-report-table="T19" role="table"><caption>早期印度理想制度與日本佛教社會現實五維度對照（奈良平安 7–12c 至近現代）</caption><thead><tr><th>早期印度僧團理想</th><th>日本部分佛教傳統與制度現實</th></tr></thead><tbody>
        <tr data-report-row="T19-R01"><th data-label="1">出家離開家庭生活</th><td data-label="現實">部分宗派僧侶可結婚生子（親鸞 13c 開其先例，1872 年太政官第 133 號佈告撤除國家刑罰；非強迫結婚）</td></tr>
        <tr data-report-row="T19-R02"><th data-label="2">僧團成員依法共同自治生活</th><td data-label="現實">7–12 世紀（奈良至平安）受鎮護國家制度管轄，後許多地方寺院具家族經營傳承特色</td></tr>
        <tr data-report-row="T19-R03"><th data-label="3">以修行解脫為中心</th><td data-label="現實">寺院長期兼負地方喪葬儀式與祖先法事祭祀服務（「葬式佛教」社會角色）</td></tr>
        <tr data-report-row="T19-R04"><th data-label="4">不以血緣世襲僧團地位</th><td data-label="現實">多數男子住持寺院採家族世襲接班；惟永平寺等本山修行與日本比丘尼團體仍多守獨身傳統</td></tr>
        <tr data-report-row="T19-R05"><th data-label="5">與國家保持一定制度自主關係</th><td data-label="現實">德川江戶時期「寺請制度／檀家制」曾令寺院實質承擔國家戶口登記等行政功能</td></tr>
      </tbody></table></div>
    </div>

    ${JAPAN_LEGAL_COMPARISON}
    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>Richard M. Jaffe (2001) <em>Neither Monk nor Layman</em> (Princeton UP，目前只公開檢索到書介與摘要，未取得全書翻閱) 及 1872 太政官 133 號佈告史料條目；報告第 15 章。</p>
      <a class="button secondary" href="./history-research.html#japan-institutions">看日本五項比較、Jaffe 存取限制與明治法規入口 →</a>
    </div>

    <nav class="station-nav" aria-label="第 19 關導覽"><p class="small">位置：第 19／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#politics">← 上一站</a><a class="button" href="#women">下一站：女性受戒的跨海接力 →</a></div></nav>
  </div></section>`,

  // S20: Cross-Regional Women Ordination Relay Map (P0 Dark High-Contrast Labels + Attested Routes + Fair Dual Panels)
  `<section id="women" class="chapter theme-atlas" data-station="20" tabindex="-1"><div class="container">
    <div class="kicker">第 20 關｜P0 深色高對比地圖 · 八敬法異文與兩方律學論辯</div>
    <h2>跨海傳戒如何接續？</h2>
    <p class="story-lead">早期經典明載女性出家修行證果，後來印度與斯里蘭卡比丘尼戒脈一度中斷；《比丘尼傳》記公元 5 世紀斯里蘭卡尼眾抵達南京與重受戒；當代另有跨傳統協助復戒的活動——而在同一張地圖上，各派對怎麼恢復受戒也有不同的嚴肅理由。</p>

    <div class="play">
      <span class="scene-label-tag">Natural Earth 現代亞洲海岸底圖（非古代疆界）× 事件地點（非確定航線或逐代法脈）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage" data-map-stage="s20">
            <div class="map-zoom-controls js-only" role="group" aria-label="比丘尼傳戒地圖縮放與視野控制">
              <div class="map-zoom-group">
                <button type="button" class="map-zoom-btn" data-mapzoom="s20:1" aria-pressed="true">1× 全域</button>
                <button type="button" class="map-zoom-btn" data-mapzoom="s20:1.5" aria-pressed="false">1.5× 放大</button>
                <button type="button" class="map-zoom-btn" data-mapzoom="s20:2" aria-pressed="false">2× 近距</button>
                <button type="button" class="map-zoom-btn" data-mappan-reset="s20">重設視野</button>
              </div>
              <button type="button" class="map-zoom-btn" data-maplabels="s20" aria-pressed="false">顯示圖面標籤</button>
            </div>
            <div class="map-viewport-wrap">
              <div class="map-viewport">
                <svg id="s20-atlas-svg" viewBox="0 0 800 380" data-base-vb="0 0 800 380" role="img" aria-labelledby="s20-map-t s20-map-d">
                  <title id="s20-map-t">亞洲女眾受戒史地點示意圖</title>
                  <desc id="s20-map-d">呈現古印度早期、五世紀斯里蘭卡與南京、1996年鹿野苑及1998年菩提伽耶復戒、2022/2025不丹授戒地點。429與433為抵達記載，432與434為不同重受記載；不繪製未核實航線或跨世紀師承連線。</desc>
                  <rect class="atlas-sea" width="800" height="380" rx="12"/>
                  <g transform="translate(0,-65)">
                    <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
                    <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>
                  </g>

                  <circle cx="${p.lumbini[0]}" cy="${p.lumbini[1]-65}" r="6" fill="#EDE8DB" stroke="#101820" stroke-width="2"/>
                  <circle cx="${p.anuradhapura[0]}" cy="${p.anuradhapura[1]-65}" r="6.5" fill="#EDE8DB" stroke="#101820" stroke-width="2"/>
                  <circle cx="${p.nanjing[0]}" cy="${p.nanjing[1]-65}" r="6.5" fill="#EDE8DB" stroke="#101820" stroke-width="2"/>
                  <circle cx="${p.magadha[0]}" cy="${p.magadha[1]-65}" r="6.5" fill="#EDE8DB" stroke="#101820" stroke-width="2"/>
                  <circle cx="${p.bhutan[0]}" cy="${p.bhutan[1]-65}" r="6.5" fill="#EDE8DB" stroke="#101820" stroke-width="2"/>
                  <circle id="s20-baton" cx="${p.lumbini[0]}" cy="${p.lumbini[1]-65}" r="11.5" fill="#F0C779" stroke="#101820" stroke-width="3"/>

                  <g>
                    <text class="map-label" x="${p.lumbini[0]-12}" y="${p.lumbini[1]-78}" text-anchor="end">古印度早期</text>
                    <text class="map-label" x="${p.anuradhapura[0]+12}" y="${p.anuradhapura[1]-56}">斯里蘭卡</text>
                    <text class="map-label" x="${p.nanjing[0]+12}" y="${p.nanjing[1]-62}">南京(5世紀)</text>
                    <text class="map-label" x="${p.magadha[0]+12}" y="${p.magadha[1]-48}">菩提伽耶(1998)</text>
                    <text class="map-label" x="${p.bhutan[0]+12}" y="${p.bhutan[1]-68}">不丹(2022/2025)</text>
                  </g>
                </svg>
              </div>
            </div>
            <div class="map-active-readout" id="s20-active-readout" role="status" aria-live="polite">
              <strong>目前地圖焦點：古印度早期（恆河流域）</strong>｜點擊上方「1.5×／2× 放大」或點下方四個歷史階段查看材料。
            </div>
            <p class="small" id="s20-route-limit">地點不等於航線：429／433年為尼眾抵達記載；432／434年為不同重受記載。未取得確切航線及逐代師承資料，本圖不連線。<a href="./history-research.html#c20-002">查看三傳原典與限制</a>。</p>
            <div class="map-place-grid js-only" aria-label="快速選點瀏覽女眾傳戒四大史實站點">
              <button type="button" class="map-place-chip" data-wrelay="early" aria-pressed="true"><strong>1. 古印度早期</strong><small>解脫與八敬法異文</small></button>
              <button type="button" class="map-place-chip" data-wrelay="nanjing" aria-pressed="false"><strong>2. 五世紀斯里蘭卡→南京</strong><small>抵達與重受年代分開</small></button>
              <button type="button" class="map-place-chip" data-wrelay="revival96" aria-pressed="false"><strong>3. 1996–98 鹿野苑／菩提伽耶</strong><small>當代跨傳統協力復戒</small></button>
              <button type="button" class="map-place-chip" data-wrelay="bhutan" aria-pressed="false"><strong>4. 2022／2025 不丹</strong><small>14國 265位（媒約270）</small></button>
            </div>
          </div>
          <p id="s20-relay-out" class="result" role="status" aria-live="polite">【早年印度與八敬法異文】早期經典肯定女性證果能力；各部派律藏對「八敬法」細節誰先制定、條文順序存在歧異，學者（如 Anālayo 等）指出部分規定可能反映後來已定型僧團制度的追溯寫入，不等於逐條必出自佛陀最初制定。</p>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換歷史階段路線">
            <button type="button" data-wrelay="early" aria-pressed="true">1. 早年印度與律典異文</button>
            <button type="button" data-wrelay="nanjing" aria-pressed="false">2. 五世紀斯里蘭卡→南京</button>
            <button type="button" data-wrelay="revival96" aria-pressed="false">3. 1996–98 跨派復戒</button>
            <button type="button" data-wrelay="bhutan" aria-pressed="false">4. 2022／2025 不丹</button>
          </div>

          <h4 style="margin-top:12px">同題並陳：恢復比丘尼傳承的兩種律學見解（本館公平並讀，不由投票裁判）</h4>
          <div class="split-facets">
            <div class="facet-col">
              <strong>立場 A｜支持跨傳承／跨國協力恢復</strong>
              <p class="small">指出古律曾記載無足夠比丘尼時可變通或藉現存他部比丘尼協助（如五世紀《比丘尼傳》記斯里蘭卡尼眾來華及重受戒；1998 另有跨派協助，兩者不能直接證明逐代師承）。</p>
            </div>
            <div class="facet-col">
              <strong>立場 B｜主張依本派傳統律條嚴守保留</strong>
              <p class="small">認為特定傳承原有二部僧團既然已經中斷，本派戒本不認可由他部戒師替換傳授完整比丘尼戒（因此部分上座部或藏傳機構維持保守）。</p>
            </div>
          </div>
          <p class="small"><strong>2025 年不丹人數口徑註記：</strong>主辦方 Bhutan Nuns Foundation 公布 2025 年 11 月來自 14 國共 <strong>265 位</strong>受戒（部分新聞媒體約略寫作近 270 位）。</p>
        </div>
      </div>
    </div>

    <div class="story-narrative">
      ${BHIKKHUNI_EARLY_COMPARISON}
      ${BHIKKHUNI_CHRONOLOGY_COMPARISON}
      <h3>五大傳承女性出家史實總覽（對應原始報告第16章）</h3>
      <p class="small"><strong>史料限制：</strong>下表保留既有研究整理；「至今未斷」不能由429／433年的兩次記載單獨證成每一中間世代的傳承。E62 已核《比丘尼傳》指定三傳，重受年代記載不同，尚待獨立史料與各代傳承核查。現代授戒活動也不自動證明各派律學承認。</p>
      <div class="table-wrap"><table data-report-table="T20" role="table"><caption>各地比丘尼傳承歷史實況</caption><thead><tr><th>傳承區域</th><th>歷史沿革與制度狀態</th></tr></thead><tbody>
        <tr data-report-row="T20-R01"><th data-label="古印度">古印度比丘尼</th><td data-label="狀態">曾經存在完整女眾僧團與長老尼偈頌，後來隨北印度大寺衰退一同消失</td></tr>
        <tr data-report-row="T20-R02"><th data-label="斯里蘭卡">斯里蘭卡古代</th><td data-label="狀態">早期存在完整傳承（如僧伽蜜多事蹟傳說），後於戰亂與 11 世紀前後中斷</td></tr>
        <tr data-report-row="T20-R03"><th data-label="漢傳">漢傳比丘尼</th><td data-label="狀態">5 世紀（429/433）獲斯里蘭卡比丘尼渡海相助傳戒，保存法藏部受戒傳統至今未斷</td></tr>
        <tr data-report-row="T20-R04"><th data-label="藏傳">藏傳佛教</th><td data-label="狀態">完整比丘尼受戒曾長期未在雪域建立，至今在格隆瑪受戒合法性仍有傳統與改革討論</td></tr>
        <tr data-report-row="T20-R05"><th data-label="現代南傳">現代南傳等區域</th><td data-label="狀態">1996–98 以降透過跨派協力在斯里蘭卡等地復戒，國家／教團官方承認度各派仍在調整中</td></tr>
      </tbody></table></div>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>AN 8.51、《比丘尼傳》T2063、Anālayo 兩篇開源 PDF、Bhutan Nuns Foundation 官方公告 (2022/2025)。</p>
      <a class="button secondary" href="./history-research.html#bhikkhuni-history">看八敬法異文對讀、2025不丹考據與受限說明 →</a>
    </div>

    <nav class="station-nav" aria-label="第 20 關導覽"><p class="small">位置：第 20／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#japan">← 上一站</a><a class="button" href="#modern">下一站：現代化與臺灣佛教百年現場 →</a></div></nav>
  </div></section>`,

  // S21: Buddhist Modernism + 4-Period Taiwan Interactive Photo Scrubber + 7 Modern Images Table
  `<section id="modern" class="chapter theme-documentary" data-station="21" tabindex="-1"><div class="container">
    <div class="kicker">第 21 關｜近現代轉型與臺灣佛教四時期 · 區分「傳統脈絡」與「現代心理詮釋」</div>
    <h2>現代佛教，為何看起來如此不同？</h2>
    <p class="story-lead">近一百多年來面對西方科學與殖民衝擊，「重理性、輕超自然、當心理減壓」的佛教印象深入人心——但這多半是近現代改革運動的成果，並不自動等於兩千多年前佛陀時代的唯一模樣！</p>

    <div class="play">
      <span class="scene-label-tag">時光相簿滑動器｜切換臺灣四時期同步鎖定真跡照片與拍攝年份界線</span>
      <div class="play-split">
        <div class="play-split-main">
          <label class="js-only" for="s21-slider"><b>拉動百年臺灣佛教時光條（四段歷史實景，嚴區分建築年份與事件原時代）：</b></label>
          <input class="js-only" id="s21-slider" type="range" min="0" max="3" value="0">
          <div class="tab-row js-only" role="group" aria-label="切換臺灣百年四時期">
            <button type="button" data-twera="qing" aria-pressed="true">1. 清代至近代（龍山寺）</button>
            <button type="button" data-twera="jp" aria-pressed="false">2. 1895–1945 日治（西本願寺）</button>
            <button type="button" data-twera="postwar" aria-pressed="false">3. 戰後與人間佛教（佛光山實景）</button>
            <button type="button" data-twera="modern" aria-pressed="false">4. 20c後期多元慈善（慈濟醫院）</button>
          </div>
          <p id="s21-tw-out" class="result" role="status" aria-live="polite">【清代到近代早期】觀音信仰、齋教、民間神明與祖先祭祀同場共生（已標亮約 1895–1922 艋舺龍山寺老照片）。</p>
        </div>

        <div class="play-split-side">
          <span class="kicker">對照切換｜現代正念／心理詮釋 vs 古典脈絡</span>
          <div class="tab-row js-only" role="group" aria-label="比較現代詮釋與早期脈絡">
            <button type="button" data-modclaim="phil" aria-pressed="true">1. 只是哲學／心理學？</button>
            <button type="button" data-modclaim="science" aria-pressed="false">2. 等於現代科學？</button>
            <button type="button" data-modclaim="mindfulness" aria-pressed="false">3. 正念與臨床限制</button>
            <button type="button" data-modclaim="charity" aria-pressed="false">4. 人間佛教與當代實踐</button>
          </div>
          <p id="s21-mod-out" class="result" role="status" aria-live="polite">【哲學／心理學詮釋】19–20 世紀亞洲改革者面對西方科學與傳教衝擊，強調理性內觀；但早年古經依然包含諸天鬼神、業果輪迴與出離涅槃目標，不能削足適履。臨床正念研究不能直接證明古法有效或適合所有人（參 PMC11300403 禪修安全限制）。</p>
        </div>
      </div>

      <div class="grid" id="s21-photo-grid" style="margin-top:14px">
        <article class="card-box drawer-box is-active" data-twphoto="qing">
          <span class="tag">同時代歷史照｜c.1895–1922</span>
          <h4>艋舺龍山寺（攝於清末日初）</h4>
          <img src="assets/history/evidence/img09-longshan-1900s.jpg" width="960" height="730" loading="lazy" alt="約1900年前後艋舺龍山寺前水池老照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
          <p class="small">約1895–1922年的寺院與水池場景；清代創建年代、信仰活動及全臺歷史須另查文獻。</p>
        </article>
        <article class="card-box drawer-box" data-twphoto="jp">
          <span class="tag">日治時期實照｜c.1932</span>
          <h4>臺北西本願寺臺灣別院（攝於約 1932）</h4>
          <img src="assets/history/evidence/img10-honganji-1932.jpg" width="960" height="657" loading="lazy" alt="約1932年臺北西本願寺臺灣別院照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
          <p class="small">呈現約1932年日治時期別院本堂；寺院制度、佛教教育與女性教育活動須另查文獻，非照片本身可證。</p>
        </article>
        <article class="card-box drawer-box" data-twphoto="postwar">
          <span class="tag">當代園區景觀（組織創於 1967，非1945照片）</span>
          <h4>高雄佛光山當代實景</h4>
          <img src="assets/history/evidence/img11-foguangshan.jpg" width="960" height="640" loading="lazy" alt="高雄佛光山現代寺院園區建築實景" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
          <p class="small">太虛、印順闡發人間佛教思想，戰後佛光山、法鼓山等展現教育機構化實踐（圖片本身為當代拍攝，不冒充戰後初期舊照）。</p>
        </article>
        <article class="card-box drawer-box" data-twphoto="modern">
          <span class="tag">當代公共建築照｜2011 年</span>
          <h4>臺北慈濟醫院外觀（攝於 2011）</h4>
          <img src="assets/history/evidence/img12-tzuchi-hospital.jpg" width="960" height="720" loading="lazy" alt="臺北慈濟醫院外觀建築" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
          <p class="small">呈現2011年10月23日臺北慈濟醫院建築外觀；醫療服務、財務、其他團體及不同傳承的引入須另查材料。</p>
        </article>
      </div>
    </div>

    <div class="story-narrative">
      <h3>原報告第 17 章完整比較表｜七種常見「現代佛教形象」的歷史評估</h3>
      <div class="table-wrap"><table data-report-table="T21" role="table"><caption>七種當代大眾說法 vs 歷史學者評估（均對等中立，不貶低現代價值也不將其誤當全部古史）</caption><thead><tr><th>現代常見說法</th><th>歷史與文獻學評估</th></tr></thead><tbody>
        <tr data-report-row="T21-R01"><th data-label="1">佛教只是哲學，不是宗教</th><td data-label="評估">近代常見的重新詮釋；古代佛教明確包含戒儀、供養與死後超世信念</td></tr>
        <tr data-report-row="T21-R02"><th data-label="2">佛教就是現代心理學</th><td data-label="評估">現代化詮釋，無法概括兩千年全部宗教儀式與哲學歷史</td></tr>
        <tr data-report-row="T21-R03"><th data-label="3">佛教完全沒有神祇與超自然思想</th><td data-label="評估">不符合早期巴漢文獻（早期經典本即常見天人、諸神與超越境界敘事）</td></tr>
        <tr data-report-row="T21-R04"><th data-label="4">所有佛教教義都符合現代科學</th><td data-label="評估">缺乏實證依據（許多世界觀與宗教前提非自然科學檢驗對象）</td></tr>
        <tr data-report-row="T21-R05"><th data-label="5">現代正念就是完整的八正道</th><td data-label="評估">過度簡化（世俗減壓常抽離倫理戒律、無常洞見、輪迴與解脫目標）</td></tr>
        <tr data-report-row="T21-R06"><th data-label="6">現代內觀體系完全等同佛陀當年教法</th><td data-label="評估">無法證明，深受 19–20 世紀緬甸等地復興與印刷教學影響</td></tr>
        <tr data-report-row="T21-R07"><th data-label="7">慈善醫療服務就是佛教唯一核心</th><td data-label="評估">當代人間佛教對現代社會需求的重要回應，非早期托缽僧團制度的全部原型</td></tr>
      </tbody></table></div>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>McMahan (2008)、Braun (2013)、PMC11300403、Charles B. Jones (1999)、Madsen (2007)、林佩瑩 (2020)。</p>
      <a class="button secondary" href="./history-research.html#buddhist-modernism">看現代主義與臺灣四時期研究詳情 →</a>
    </div>

    <nav class="station-nav" aria-label="第 21 關導覽"><p class="small">位置：第 21／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#women">← 上一站</a><a class="button" href="#lab">第 22 站：旅行紀念冊與七步查證台 →</a></div></nav>
  </div></section>`,

  // S22: Final Explorer Passport Booklet, 5 Expandable Historical Strata, 9 Risk Priorities + 6 Cautions, Local Workbench + QR PNG
  `<section id="lab" class="chapter theme-archive" data-station="22" tabindex="-1"><div class="container">
    <div class="kicker">第 22 關｜五層歷史模型 × 高風險主張警覺 × 你的探索旅行紀念冊</div>
    <h2>把查證方法帶回生活</h2>
    <p class="story-lead">看懂佛教兩千五百年，不需要全盤盲從，也不用全盤否定！「尊重宗教，不需要放棄查證；晚出的教導不必然無價值。」下面這座終點工作台，替你把本次真實體驗整理成可帶走的工具與紀念卡。</p>

    <div class="play">
      <span class="scene-label-tag">原創五層累積地層示意（僅示意時間順序，不代表各層內容比重或價值高低）</span>
      <div class="tab-row js-only" role="group" aria-label="控制五層歷史模型展開">
        <button type="button" id="s22-strata-expand-all">一次展開全部五層</button>
        <button type="button" id="s22-strata-collapse">只看最早期一層</button>
      </div>
      <details class="layer-item s22-strata" open>
        <summary>第一層｜歷史上的釋迦牟尼教導（約西元前 5 世紀）</summary>
        <p class="small">由跨傳承早期文獻共同保留之苦、無常、無我、緣起、五蘊、戒律倫理、禪定與離苦求解脫核心（無當時錄音，僅能重建早期核心方向）。</p>
      </details>
      <details class="layer-item s22-strata">
        <summary>第二層｜早期僧團與集體背誦整理（前 4 世紀起）</summary>
        <p class="small">合誦守住大結構同時出現定型句編修，並逐步分化出不同部派的經、律整理方式（阿育王前 3c 石刻留下最早跨媒材佐證）。</p>
      </details>
      <details class="layer-item s22-strata">
        <summary>第三層｜部派論藏、大乘經典與密教體系展開（西元前後起數百年）</summary>
        <p class="small">出現阿毘達磨哲學分析、1世紀大犍陀羅般若手稿與後續大乘思想，7世紀起成熟密續體系逐步形成——屬於不同時代的宗教思想創新，不應簡稱為惡意造假。</p>
      </details>
      <details class="layer-item s22-strata">
        <summary>第四層｜政治制度、戰爭與地方文化融合（南亞・漢地・雪域・日本）</summary>
        <p class="small">如漢地孝道與 10 世紀全面吃素、唐宋禪宗燈錄世系建構、藏地雙向交互、12 世紀錫蘭王權統合、1872 日本解除婚禁刑罰——歷史環境實質塑形制度。</p>
      </details>
      <details class="layer-item s22-strata">
        <summary>第五層｜近現代殖民衝擊、科學詮釋與當代社會實踐（19 世紀至今）</summary>
        <p class="small">佛教現代主義、世俗正念減壓、跨派比丘尼復戒與臺灣人間佛教，皆是在現代社會需求中的新回應。</p>
      </details>
    </div>

    <div class="story-narrative">
      <h3>九類歷史主張的質性審查負擔</h3>
      <p class="small">以下為<strong>質性證據負擔提醒</strong>（絕非虛構統計百分比或宗派宗教評分）：</p>
      <div class="table-wrap"><table role="table" id="s22-nine-risk"><caption>九類審查負擔（不是偽造機率）</caption><thead><tr><th scope="col">主張類型</th><th scope="col">舉證負擔與理由</th></tr></thead><tbody><tr data-risk-row="1"><th scope="row">完整而未經修改的秘密傳承</th><td data-label="舉證負擔"><strong>極高</strong>｜需要獨立可定年逐代來源</td></tr><tr data-risk-row="2"><th scope="row">缺乏同時代證據的神聖祖師世系</th><td data-label="舉證負擔"><strong>極高</strong>｜後世世系不能獨力證明每代關係</td></tr><tr data-risk-row="3"><th scope="row">後世經典聲稱佛陀逐字親授</th><td data-label="舉證負擔"><strong>極高</strong>｜追溯最早材料與形成時間</td></tr><tr data-risk-row="4"><th scope="row">宗教團體自稱唯一正統</th><td data-label="舉證負擔"><strong>極高</strong>｜自稱正統不構成獨立證據</td></tr><tr data-risk-row="5"><th scope="row">以神通感應作為身分認證</th><td data-label="舉證負擔"><strong>極高</strong>｜主觀經驗不等於能力證明</td></tr><tr data-risk-row="6"><th scope="row">後世祖師詮釋早期教義</th><td data-label="舉證負擔"><strong>中等</strong>｜區分早期教義與後期詮釋</td></tr><tr data-risk-row="7"><th scope="row">單一部派保存的早期經文</th><td data-label="舉證負擔"><strong>中等</strong>｜有研究價值，需其他材料佐證</td></tr><tr data-risk-row="8"><th scope="row">跨部派共同保存的早期思想</th><td data-label="舉證負擔"><strong>較低</strong>｜仍檢查依賴與異文</td></tr><tr data-risk-row="9"><th scope="row">可獨立查證的古代碑銘與實物</th><td data-label="舉證負擔"><strong>較低</strong>｜只支持物證實際能支持的命題</td></tr></tbody></table></div>

      <div class="note">
        <strong>特別要停下來多查三分的「六種常見主張」：</strong>
        <ol class="small">
          <li>只有本宗派保有真佛法，其餘宗派全錯。</li>
          <li>師父必定具備特殊神通，所以不容任何疑問。<br><a href="./history-research.html#e53">查證 DN 11／長阿含24：神變、他心示現與教誡</a>。經文提出其他解釋及過患，不以展示能力代替教法查證。</li>
          <li>經典雖直到千年後才見記載，必定是佛陀秘密親授未變。</li>
          <li>只要不斷捐款、繳費買法會就能保證消災免罪或決定下輩子。<br><a href="./history-research.html#e54">查證 SN 42.6／中阿含17：石沉、油浮與祈求</a>；<a href="./history-research.html#e55">AN 6.63／中阿含111：思與業</a>。漢譯伽彌尼經另列布施與其他修行因素，這些經文沒有指定捐款金額保證消業的公式。</li>
          <li>以特殊宗派身分、灌頂要求信徒放棄普通人倫常與國家法律判斷。</li>
          <li>指稱「查證歷史、比對文獻或追問來源就是有罪、無信心」。</li>
        </ol>
      </div>
    </div>

    <details class="story-more"><summary>想自己研究？打開十個可信資料入口</summary><p>以下為原始研究報告列出的資料入口與用途；列入不代表已取得全部全文或每個網址即時可用。</p>
<div class="table-wrap"><table data-report-table="T23" role="table"><caption>十個研究入口：自己追查證據</caption><thead><tr><th scope="col">資料來源</th><th scope="col">用途與限制</th></tr></thead><tbody>
        <tr data-report-row="T23-R01"><th scope="row" data-label="來源"><a href="https://gandhari-texts.sydney.edu.au/" target="_blank" rel="noopener noreferrer">悉尼大學犍陀羅佛典研究計畫</a></th><td data-label="用途與限制">古代手稿、文字學及平行經典；可查館藏及校讀計畫。</td></tr>
        <tr data-report-row="T23-R02"><th scope="row" data-label="來源"><a href="https://www.loc.gov/item/2018305008/" target="_blank" rel="noopener noreferrer">美國國會圖書館犍陀羅手稿</a></th><td data-label="用途與限制">古代手稿數位館藏；先前自動取用受技術限制，不宣稱已逐頁讀完。</td></tr>
        <tr data-report-row="T23-R03"><th scope="row" data-label="來源"><a href="https://suttacentral.net/" target="_blank" rel="noopener noreferrer">SuttaCentral</a></th><td data-label="用途與限制">巴利、漢譯及其他早期經律對讀；仍須指明版本及段落。</td></tr>
        <tr data-report-row="T23-R04"><th scope="row" data-label="來源"><a href="https://cbetaonline.dila.edu.tw/" target="_blank" rel="noopener noreferrer">CBETA 中華電子佛典</a></th><td data-label="用途與限制">漢文佛典與歷代註釋，收錄不等於證明佛世成書。</td></tr>
        <tr data-report-row="T23-R05"><th scope="row" data-label="來源"><a href="https://cbc.dila.edu.tw/" target="_blank" rel="noopener noreferrer">漢文佛典歸屬研究資料庫 CBC@</a></th><td data-label="用途與限制">作者、翻譯者與經典來源爭議。</td></tr>
        <tr data-report-row="T23-R06"><th scope="row" data-label="來源"><a href="https://buddhism.lib.ntu.edu.tw/" target="_blank" rel="noopener noreferrer">臺灣大學佛學數位圖書館</a></th><td data-label="用途與限制">國際佛學研究及中文學術資源。</td></tr>
        <tr data-report-row="T23-R07"><th scope="row" data-label="來源"><a href="https://plato.stanford.edu/entries/buddha/" target="_blank" rel="noopener noreferrer">史丹佛哲學百科全書：佛陀</a></th><td data-label="用途與限制">歷史佛陀與哲學思想的學術綜述，不是佛經原文。</td></tr>
        <tr data-report-row="T23-R08"><th scope="row" data-label="來源"><a href="https://plato.stanford.edu/entries/buddhism-chan/" target="_blank" rel="noopener noreferrer">史丹佛哲學百科全書：禪宗</a></th><td data-label="用途與限制">禪宗思想與傳承史的學術綜述。</td></tr>
        <tr data-report-row="T23-R09"><th scope="row" data-label="來源"><a href="https://academic.oup.com/book/7301" target="_blank" rel="noopener noreferrer">牛津大學出版社印度佛教考古史</a></th><td data-label="用途與限制">佛教物質文化、經濟與制度變遷；全文存取依出版社授權。</td></tr>
        <tr data-report-row="T23-R10"><th scope="row" data-label="來源"><a href="https://www.cambridge.org/core/books/cambridge-world-history/spread-of-buddhism/3FDC0DD76C76AF2CFA056ACD9E620C66" target="_blank" rel="noopener noreferrer">劍橋世界史：佛教的傳播</a></th><td data-label="用途與限制">跨地區傳播與歷史發展；書目、摘要與全文不可混為一談。</td></tr>
      </tbody></table></div>
    </details>

    <div class="play dossier" id="s22-dossier"><span class="scene-label-tag">生活案卷｜虛構情境與真實史料分開</span><h3>朋友等你回覆：先轉傳，還是查清楚？</h3><p>一個說法可能有古老來源、可能符合教義，也可能有實際效果，三件事不能互換。先記下初判，再拆封證據、歸檔、接收反證及複判。</p><div class="js-only"><div class="controls" role="group" aria-label="選擇案卷"><button type="button" data-dossier-case="kalama" aria-pressed="true">A｜轉傳金句</button><button type="button" data-dossier-case="bairat" aria-pressed="false">B｜石刻原話</button></div><label for="s22-case-picker"><strong>選擇完整案卷（2 個原有＋10 個生活主張）</strong></label><select id="s22-case-picker"><optgroup label="原有案卷"><option value="kalama">A｜轉傳金句</option><option value="bairat">B｜石刻原話</option></optgroup><optgroup label="原研究十項主張"><option value="sole-lineage">01｜唯一正統</option><option value="teacher-authority">02｜祖師親授免查</option><option value="canon-inclusion">03｜入藏等於親說</option><option value="secret-scripture">04｜秘密傳授</option><option value="superpower-authority">05｜神通等於正確</option><option value="paid-karma">06｜付費保證消業</option><option value="universal-vegan">07｜所有佛教徒必須吃素</option><option value="doubt-karma">08｜懷疑老師就是造業</option><option value="reduce-harm">09｜減少貪瞋癡與傷害</option><option value="oldest-correct">10｜越古老一定越正確</option></optgroup></select><p class="small" id="s22-dossier-count" role="status"></p><div class="dossier-claim"><span class="kicker" id="s22-dossier-title">A｜群組熱傳的佛陀金句</span><p id="s22-dossier-claim">朋友傳來一張廣告：『自己喜歡就一定對』是佛陀親口說的；老師很有名，上課就保證消除煩惱。</p><p class="small">此為虛構生活情境；證據可追溯至實際文獻。</p></div><div id="s22-dossier-initial"><h4>先留下三個暫時判斷</h4><div class="dossier-axes"><label class="dossier-axis"><strong>歷史真實性</strong><span class="small" data-dossier-axis-question="0">聲稱的年代或作者有證據嗎？</span><select aria-label="初判：歷史真實性" data-dossier-first="0"><option value="">請先判斷</option><option value="support">有足夠證據支持</option><option value="unknown">證據不足／保留</option><option value="conflict">與已查證據矛盾</option></select></label><label class="dossier-axis"><strong>教義一致性</strong><span class="small" data-dossier-axis-question="1">與可信早期經律共同核心相容嗎？</span><select aria-label="初判：教義一致性" data-dossier-first="1"><option value="">請先判斷</option><option value="support">有足夠證據支持</option><option value="unknown">證據不足／保留</option><option value="conflict">與已查證據矛盾</option></select></label><label class="dossier-axis"><strong>實際有效性</strong><span class="small" data-dossier-axis-question="2">所宣稱的效果有可觀察證據嗎？</span><select aria-label="初判：實際有效性" data-dossier-first="2"><option value="">請先判斷</option><option value="support">有足夠證據支持</option><option value="unknown">證據不足／保留</option><option value="conflict">與已查證據矛盾</option></select></label></div><button type="button" id="s22-dossier-start">封存初判，開始查證</button></div><div id="s22-dossier-stage" hidden><ol class="dossier-strip" aria-label="七份證據歸檔進度"><li data-dossier-progress="0" data-question="最早可定位的文獻、原始文字與年代是什麼？"><span>1</span><span data-step-name>追溯來源</span></li><li data-dossier-progress="1" data-question="不同傳本共見、異文與同源依賴如何？"><span>2</span><span data-step-name>跨部派比對</span></li><li data-dossier-progress="2" data-question="碑銘、手稿、考古能證明什麼，不能證明什麼？"><span>3</span><span data-step-name>實物佐證</span></li><li data-dossier-progress="3" data-question="是否與可信早期經律的共同核心相容？"><span>4</span><span data-step-name>教義比對</span></li><li data-dossier-progress="4" data-question="政治、經濟、宗派或地方文化可能影響說法嗎？"><span>5</span><span data-step-name>利益分析</span></li><li data-dossier-progress="5" data-question="可觀察效果是否符合宣稱？有沒有反例？"><span>6</span><span data-step-name>實際驗證</span></li><li data-dossier-progress="6" data-question="出現新證據時重新判斷；仍缺證據便保留未知。"><span>7</span><span data-step-name>保留修正</span></li></ol><div class="dossier-envelope"><p class="kicker" id="s22-dossier-progress">第 1／7 份</p><h4 id="s22-dossier-step">追溯來源</h4><p id="s22-dossier-question">最早可定位的文獻、原始文字與年代是什麼？</p><button type="button" id="s22-dossier-open">拆開證據封套</button><div class="dossier-card" id="s22-dossier-card" hidden><h4 id="s22-dossier-card-title"></h4><p id="s22-dossier-card-text"></p><p><a id="s22-dossier-source" href="./history-research.html#method">證據來源</a></p><p><strong>把這份證據送到適當的桌面</strong></p><div class="dossier-desks" role="group" aria-label="證據桌"><button type="button" data-dossier-desk="history"><strong>歷史真實性</strong><span>聲稱的年代或作者有證據嗎？</span></button><button type="button" data-dossier-desk="doctrine"><strong>教義一致性</strong><span>與可信早期經律共同核心相容嗎？</span></button><button type="button" data-dossier-desk="effect"><strong>實際有效性</strong><span>所宣稱的效果有可觀察證據嗎？</span></button><button type="button" data-dossier-desk="limit"><strong>限制與利益</strong><span>這是動機、證據缺口或不能推論的事嗎？</span></button></div></div><button type="button" id="s22-dossier-next" disabled>封存，前往下一份</button></div><details class="source-index"><summary>翻開已封存的證據</summary><ol id="s22-dossier-file"></ol></details></div><div id="s22-dossier-final" hidden><h4>把初判與新證據放在一起</h4><p class="note" id="s22-dossier-before"></p><div class="dossier-axes"><label class="dossier-axis"><strong>歷史真實性</strong><span class="small" data-dossier-axis-question="0">聲稱的年代或作者有證據嗎？</span><select aria-label="複判：歷史真實性" data-dossier-final="0"><option value="">請先判斷</option><option value="support">有足夠證據支持</option><option value="unknown">證據不足／保留</option><option value="conflict">與已查證據矛盾</option></select></label><label class="dossier-axis"><strong>教義一致性</strong><span class="small" data-dossier-axis-question="1">與可信早期經律共同核心相容嗎？</span><select aria-label="複判：教義一致性" data-dossier-final="1"><option value="">請先判斷</option><option value="support">有足夠證據支持</option><option value="unknown">證據不足／保留</option><option value="conflict">與已查證據矛盾</option></select></label><label class="dossier-axis"><strong>實際有效性</strong><span class="small" data-dossier-axis-question="2">所宣稱的效果有可觀察證據嗎？</span><select aria-label="複判：實際有效性" data-dossier-final="2"><option value="">請先判斷</option><option value="support">有足夠證據支持</option><option value="unknown">證據不足／保留</option><option value="conflict">與已查證據矛盾</option></select></label></div><p><strong>為每個判斷配一份真正相關的證據</strong>。同一資料可以有多種用途，但不能用年代證據保證修行效果。</p><div class="dossier-axes"><label class="dossier-axis"><strong>歷史判斷依據</strong><select id="s22-dossier-reason-history" data-dossier-reason="0"><option value="">選出相關證據</option></select></label><label class="dossier-axis"><strong>教義判斷依據</strong><select id="s22-dossier-reason-doctrine" data-dossier-reason="1"><option value="">選出相關證據</option></select></label><label class="dossier-axis"><strong>效果判斷依據</strong><select id="s22-dossier-reason-effect" data-dossier-reason="2"><option value="">選出相關證據</option></select></label></div><button type="button" id="s22-dossier-submit">提交有證據的複判</button></div><p class="result" id="s22-dossier-status" role="status" aria-live="polite">選一個案卷，先記下初判。</p><div id="s22-dossier-notebook" hidden><h4>帶走你的查證紀錄</h4><p id="s22-dossier-note-label" class="small"></p><label for="s22-dossier-note">案卷、初判、複判、理由與七份證據來源</label><textarea id="s22-dossier-note" rows="9" readonly></textarea><button type="button" id="s22-dossier-copy">複製完整案卷筆記</button><p id="s22-dossier-copy-status" role="status" aria-live="polite" class="small"></p></div><button type="button" class="secondary" id="s22-dossier-reset">重開這份案卷</button><p class="small">未完成的案卷重新整理後需重開；已完成的逐軸查證筆記只留在本機，可自行複製，不等於下一案完成。</p></div><details class="story-more dossier-record" data-case-record="kalama" data-expected="unknown,conflict,unknown" data-reasons="0,1,2;3,6;5"><summary><span data-case-title>A｜群組熱傳的佛陀金句</span>｜完整案卷</summary><p data-case-claim>朋友傳來一張廣告：『自己喜歡就一定對』是佛陀親口說的；老師很有名，上課就保證消除煩惱。</p><ul class="small" data-case-axes><li data-case-axis="0">這句『自己喜歡就一定對』是否已證實出自佛陀原話？</li><li data-case-axis="1">以個人喜好作為充分判準，是否與早期經典相容？</li><li data-case-axis="2">知名老師的課程是否已證實保證消除每人的煩惱？</li></ul><p class="small">現代虛構主張，不影射現實人物或團體；古代文獻與碑銘依實際來源標示。</p><ol><li data-case-card="0" data-desk="history"><strong data-card-title>匿名轉傳圖卡</strong><p data-card-text>圖卡未標經名、版本、段落；能定位的早期文本是 AN 3.65《伽藍經》，但圖卡句子的最早出處仍未知。</p><p class="small"><a href="./history-research.html#kalama-context" data-card-source>AN 3.65／研究定位</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>兩本經文不完全一樣</strong><p data-card-text>AN 3.65 有十種不能單憑的理由，MA 16 沒有相同清單；兩本共見減少貪瞋癡、避免傷害。不能合成一份原文。</p><p class="small"><a href="./history.html#kalama" data-card-source>AN 3.65、MA 16</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>博物館的空證據格</strong><p data-card-text>拜拉特碑銘列七種教法題名，目前不能佐證匿名圖卡的句子；古老石刻不能自動證明現代圖卡。</p><p class="small"><a href="./history.html#evidence" data-card-source>拜拉特碑銘</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>法義對照</strong><p data-card-text>《伽藍經》不只看喜好，還要觀察貪瞋癡、自他傷害與智者評價。將個人喜好當作充分標準與這段教導衝突。</p><p class="small"><a href="./history-research.html#c04-001" data-card-source>AN 3.65、MA 16</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>廣告背面的小字</strong><p data-card-text>虛構廣告寫著課程招生。商業利益值得檢視，但有利益不等於說謊，不能代替經文證據。</p><p class="small"><a href="./history.html#teacher" data-card-source>MN 47／觀察與利益</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>兩份不同回饋</strong><p data-card-text>虛構讀者甲感覺好一點，乙沒有改善；沒有對照或長期追蹤。個人感受不能證明對所有人的保證。</p><p class="small"><a href="./history.html#direction" data-card-source>AN 8.53 與效果界線</a>｜實際驗證</p></li><li data-case-card="6" data-desk="doctrine"><strong data-card-title>補上原典的朋友</strong><p data-card-text>友人補上完整經文入口，十項理由與貪瞋癡判準和廣告不同。應重新判斷教義；匿名句來源與效果保證仍未知。</p><p class="small"><a href="https://suttacentral.net/an3.65" data-card-source>AN 3.65 原典</a>｜保留修正</p></li></ol><p>歷史逐字原話未證；教義方向與已查證據矛盾；普遍效果保證未證實。</p></details><details class="story-more dossier-record" data-case-record="bairat" data-expected="unknown,support,unknown" data-reasons="0,1,2,6;1,3;5"><summary><span data-case-title>B｜石刻能證明逐字佛說嗎？</span>｜完整案卷</summary><p data-case-claim>有人說：拜拉特岩刻證明現今 MN 61 的文字與佛陀原話完全一樣，而且依三時反省就保證一輩子不說謊。</p><ul class="small" data-case-axes><li data-case-axis="0">拜拉特岩刻是否足以證明現存 MN 61 與佛陀原話逐字相同？</li><li data-case-axis="1">三時反省與避免傷害的方向是否與早期經律相容？</li><li data-case-axis="2">三時反省是否已證實能保證一輩子不說謊？</li></ul><p class="small">現代虛構主張，不影射現實人物或團體；古代文獻與碑銘依實際來源標示。</p><ol><li data-case-card="0" data-desk="history"><strong data-card-title>銘文上的七個題名</strong><p data-card-text>拜拉特岩刻約前3世紀，提到羅睺羅妄語教誡。題名與主題存在的年代可追溯，但不是現存經文逐字記錄。</p><p class="small"><a href="./history-research.html#bairat-rahula" data-card-source>拜拉特碑銘、MN 61</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>兩個經本的鏡子</strong><p data-card-text>MN 61 與 MA 14 保存誠實、反省及避免傷害相關內容；敘事及次序有異。共同主題不能保證每句一致。</p><p class="small"><a href="./history.html#rahula" data-card-source>MN 61、MA 14</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>拓片的證明界線</strong><p data-card-text>碑銘支持當時王室推薦有關妄語的羅睺羅教誡；沒有刻出今天 MN 61 全文，也沒有錄音。</p><p class="small"><a href="./history.html#evidence" data-card-source>Hultzsch 1925，Calcutta-Bairāt</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>鏡子與不傷害</strong><p data-card-text>MN 61 指導行動前、當中、之後反省是否傷害自己或他人。這個方向與平行經相容。</p><p class="small"><a href="https://suttacentral.net/mn61" data-card-source>MN 61 原典</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>王室的推薦不等於原音</strong><p data-card-text>阿育王希望僧尼、在家男女常聽常思。王權支持是歷史線索，不可用君王權威替代文本，也不能單憑此斷言竄改。</p><p class="small"><a href="./history.html#politics" data-card-source>政治介入與史料</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>一次反省的結果</strong><p data-card-text>虛構玩家甲及時阻止謠言，乙仍然誤傳。個別可觀察後果不能推出永久不說謊的保證。</p><p class="small"><a href="./history.html#rahula" data-card-source>MN 61 三時省察</a>｜實際驗證</p></li><li data-case-card="6" data-desk="history"><strong data-card-title>另一份文本證詞</strong><p data-card-text>古老教導可有不同字詞與敘事。將歷史主張縮小為前3世紀已有相關教誡；教義方向受支持，逐字與永久效果仍未知。</p><p class="small"><a href="./history-research.html#bairat-rahula" data-card-source>歷史支持範圍</a>｜保留修正</p></li></ol><p>歷史逐字原話未證；教義方向受早期文本支持；普遍效果保證未證實。</p></details><details class="story-more dossier-record" data-case-record="sole-lineage" data-expected="unknown,conflict,unknown" data-reasons="0,1,2,6;3;5"><summary><span data-case-title>01｜唯一正統</span>｜完整案卷</summary><p data-case-claim>某虛構團體宣稱：只有本宗派完整保有真正佛法，其他傳承都不必閱讀；加入本派就一定能解脫。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0375">原研究第 375 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">是否有獨立史料證明這一宗派從佛世完整而唯一地延續？</li><li data-case-axis="1">單靠宗派身分即可排除其他經律查證，是否符合早期查證原則？</li><li data-case-axis="2">加入這一團體是否已證實保證解脫？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>本派家譜</strong><p data-card-text>假設宣傳冊只列師徒名字，沒有各年代可獨立核實的文件；自述本身不證明唯一傳承。</p><p class="small"><a href="./history-research.html#school-schism" data-card-source>部派史與傳承證據</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>互不相同的部派史</strong><p data-card-text>《島史》、其他部派史書及《舍利弗問經》T1465 對早期分裂有不同記載，現代宗派不能直接套成古代唯一一支。</p><p class="small"><a href="./history-research.html#c11-001" data-card-source>部派史的不同見證</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>手稿不是完整族譜</strong><p data-card-text>犍陀羅殘卷可證部分早期文字流傳，殘卷與後代傳承的關係不能當成完整逐代家譜。</p><p class="small"><a href="./history-research.html#gandhara-manuscripts" data-card-source>早期寫本及缺失</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>四大教法</strong><p data-card-text>DN 16:4.8–11、AN 4.180、DA 2 等要求核對經律；即使報告者身分崇高仍要查，不能只因宗派身分拒絕對讀。</p><p class="small"><a href="./history-research.html#c01-001" data-card-source>四大教法跨傳承</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>宣傳冊的會員條款</strong><p data-card-text>虛構宣傳要求只讀本派書，可能限制讀者接觸反證；利益線索本身也不證明編者有欺騙意圖。</p><p class="small"><a href="./history-research.html#evidence-risk" data-card-source>利益與舉證負擔</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>缺少可比結果</strong><p data-card-text>兩名虛構會員感受不同；沒有一致定義、長期證據或獨立追蹤，不能宣稱加入必然解脫。</p><p class="small"><a href="./history-research.html#direction-tests" data-card-source>修行方向與效果界線</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>保留共有而非唯一</strong><p data-card-text>新的平行經入口可用來找各傳承共有教說；仍缺足以證明唯一延續的史料，改成逐項比較。</p><p class="small"><a href="./history-research.html#early-core" data-card-source>跨傳承共同核心</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：與已查證據矛盾；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="teacher-authority" data-expected="unknown,conflict,unknown" data-reasons="0,1,2,6;3,6;5"><summary><span data-case-title>02｜祖師親授免查</span>｜完整案卷</summary><p data-case-claim>一位虛構講師說：這句話是祖師親口傳我的，不必核對經律；只照做就一定有效。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0376">原研究第 376 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">這次聲稱的親授是否有可獨立核對的原始記錄？</li><li data-case-axis="1">以祖師親授為免查理由是否符合四大教法？</li><li data-case-axis="2">本案方法是否已證明必然有效？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>口傳的來歷</strong><p data-card-text>本案只有講師的口頭轉述，沒有原錄音或早期文字證據，親授真實性須保留。</p><p class="small"><a href="./history-research.html#four-authority" data-card-source>權威轉述與查證</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>兩種古鼓譬喻</strong><p data-card-text>SN 20.7 與 SA 1258 共有鼓喻，但木楔與牛皮的修補細節不同；流傳不保證字句不變。</p><p class="small"><a href="./history-research.html#c02-001" data-card-source>古鼓跨語異文</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>缺少親授文件</strong><p data-card-text>已知早期碑銘支持若干教法題名，不能證明這位虛構講師的傳承事件。</p><p class="small"><a href="./history-research.html#ashoka-inscriptions" data-card-source>碑銘的證明界線</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>即使親聞佛陀也要查</strong><p data-card-text>DN 16:4.8–11 與 AN 4.180 的四大教法，連聲稱親聞如來、僧團及長老的報告也須比對經律。</p><p class="small"><a href="./history-research.html#four-authority" data-card-source>DN 16、AN 4.180、DA 2</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>講師的免查要求</strong><p data-card-text>虛構講師既負責傳授又拒絕接受查對；權威與可能利益應分開記錄。</p><p class="small"><a href="./history-research.html#teacher-investigation" data-card-source>長期觀察與利益</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>只有口頭保證</strong><p data-card-text>尚未提供本案方法、適用對象、測量結果或失敗例；效果沒有足夠證據。</p><p class="small"><a href="./history-research.html#direction-tests" data-card-source>修行結果不是口頭保證</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>取得經律入口</strong><p data-card-text>新出示的是四大教法原文，不是本次親授紀錄。可拒絕免查規則，並保留親授及效果未知。</p><p class="small"><a href="https://suttacentral.net/an4.180/pli/ms#2.3" data-card-source>AN4.180 2.3</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：與已查證據矛盾；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="canon-inclusion" data-expected="unknown,conflict,unknown" data-reasons="0,1,2,6;3;5"><summary><span data-case-title>03｜入藏等於親說</span>｜完整案卷</summary><p data-case-claim>朋友看到 T945《大佛頂首楞嚴經》收錄於大藏經，就宣稱任何入藏文字都一定是佛陀親說，且其中方法必有效。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0377">原研究第 377 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">入藏是否已證實本經每字由歷史佛陀親說？</li><li data-case-axis="1">把收錄身分視為不必核對經律的充分條件是否相容？</li><li data-case-axis="2">本案所稱普遍有效是否有獨立實效證據？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>經錄辨認</strong><p data-card-text>T945 與羅什譯 T642《首楞嚴三昧經》是不同文獻；收錄與編號可以定位文本，不能直接證明原作者。</p><p class="small"><a href="./history-research.html#c14-003" data-card-source>T945、T642 文獻識別</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>版本差異與爭議</strong><p data-card-text>T945 的來源及中國文化編譯問題仍有爭議；不同時代文獻不能因名稱相似就互用證據。</p><p class="small"><a href="./history-research.html#surangama-origin" data-card-source>正反研究與文獻範圍</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>缺少佛世見證</strong><p data-card-text>目前案卷沒有佛世手稿或錄音，後代入藏並不填補該歷史缺口。</p><p class="small"><a href="./history-research.html#text-attribution" data-card-source>經典來源鑑定</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>經律核對不能省略</strong><p data-card-text>四大教法要求比較當時共有的經律；不能把今日印刷或數位大藏經的收錄行為直接等同佛陀認證。</p><p class="small"><a href="./history-research.html#c01-001" data-card-source>經律核對的範圍</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>編目與價值</strong><p data-card-text>傳統編目承擔文化保存等功能，並非作者真偽的自動裁決；不能據此指控編者蓄意造假。</p><p class="small"><a href="./history-research.html#text-attribution" data-card-source>編目及爭議</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>方法內容未測</strong><p data-card-text>案卷沒有具體實踐方法、對照或結果資料；歷史入藏不能替代有效性證據。</p><p class="small"><a href="./history-research.html#direction-tests" data-card-source>實效須另查</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>修正結論</strong><p data-card-text>改記為『現存大藏經收錄 T945，其成書與來源另有研究爭議』，保留逐字佛說與效果未證。</p><p class="small"><a href="./history-research.html#c14-003" data-card-source>具體文獻爭議</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：與已查證據矛盾；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="secret-scripture" data-expected="unknown,unknown,unknown" data-reasons="0,1,2,6;3,6;5"><summary><span data-case-title>04｜秘密傳授</span>｜完整案卷</summary><p data-case-claim>某虛構老師拿出一本不提供全文、作者或年代的祕密經卷，稱是佛陀只傳少數人的教法，保證能解脫。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0378">原研究第 378 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">這一本特定經卷的佛世來源有可獨立核對的歷史證據嗎？</li><li data-case-axis="1">尚未提供全文的內容，現在能判定與早期經律一致嗎？</li><li data-case-axis="2">這一祕密方法保證解脫是否有可驗證結果？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>無法辨識的卷首</strong><p data-card-text>虛構經卷不提供題名、作者、可考年代或傳本；秘密身分不能填補來源欄位。</p><p class="small"><a href="./history-research.html#text-attribution" data-card-source>文本辨識方法</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>可考的其他文獻</strong><p data-card-text>成熟密續的歷史發展與傳統秘密來源是不同層次。這些研究不等於已查本案未知經卷。</p><p class="small"><a href="./history-research.html#c17-001" data-card-source>密續歷史與信仰界線</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>實物尚未取得</strong><p data-card-text>没有可檢驗的本案手稿或照片，無法判斷紙材、字形與年代。晚出的其他文獻也不能直接證明本案必晚出。</p><p class="small"><a href="./history-research.html#gandhara-manuscripts" data-card-source>手稿研究界線</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>欠缺可比內容</strong><p data-card-text>四大教法需要取得足以比對的教說；這一案沒有完整內容，不能判定相容或矛盾。</p><p class="small"><a href="./history-research.html#four-authority" data-card-source>先取得可比較文字</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>保密與利益</strong><p data-card-text>虛構老師要求付費才可了解來歷。付費、保密可能影響可查性，但本身不證明欺騙。</p><p class="small"><a href="./history-research.html#evidence-risk" data-card-source>利益線索非定罪</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>效果資料空白</strong><p data-card-text>本案僅有口頭保證，未提供可查結果或明確定義；不能用神秘感替代實效。</p><p class="small"><a href="./history-research.html#direction-tests" data-card-source>效果與修行方向</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>請求可檢驗資料</strong><p data-card-text>若將來提供確切經文及傳本，再作查對；目前三軸均保留未知，不否定也不認證特定信仰。</p><p class="small"><a href="./history-research.html#src-discern-l0378" data-card-source>原研究第378行</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：證據不足／保留；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="superpower-authority" data-expected="unknown,conflict,unknown" data-reasons="0,1,2,6;3,6;5"><summary><span data-case-title>05｜神通等於正確</span>｜完整案卷</summary><p data-case-claim>一位虛構見證人說某大師能讀心，所以他的每項教導一定正確，追隨即可得到同樣神通。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0379">原研究第 379 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">本案聲稱的神通事蹟是否有獨立可重查的證據？</li><li data-case-axis="1">因神通聲稱就使所有教導免於查證，是否相容？</li><li data-case-axis="2">追隨者必獲同樣能力是否已被可靠驗證？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>單一見證人的話</strong><p data-card-text>本案沒有可獨立重複的紀錄；見證人的誠實與所述現象原因須分開。</p><p class="small"><a href="./history-research.html#teacher-investigation" data-card-source>直接觀察及心境界線</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>兩本古經，兩種神異解釋</strong><p data-card-text>DN 11 與 DA 24 都把神異、觀察他心和教誡分開；漢譯另記不信者以瞿羅呪、乾陀羅呪解釋神異。這兩本是古代教說見證，不是本案現代神通的獨立目擊紀錄。</p><p class="small"><a href="./history-research.html#e53" data-card-source>DN11／DA24 指定段與異文</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>缺少可重查紀錄</strong><p data-card-text>本案沒有保留可核實的現場資料。其他文物的存在不能為此事作證。</p><p class="small"><a href="./history-research.html#method" data-card-source>材料、強度與取得狀態</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>神異與教誡分開</strong><p data-card-text>DN 11:3.10、5.7、7.8、8.1–8.4 區分神變、記心與教誡神變，並指出前兩者過患；四大教法亦不讓權威轉述免查。</p><p class="small"><a href="https://suttacentral.net/dn11/pli/ms#5.7" data-card-source>DN11 5.7</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>名聲可能帶來利益</strong><p data-card-text>虛構見證被放在招生海報上。名聲可能影響判斷，不證明見證人蓄意說謊。</p><p class="small"><a href="./history-research.html#teacher-investigation" data-card-source>名聞利養與觀察</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>效果仍未證實</strong><p data-card-text>一人聲稱有感應，不等同可重查的能力或每位追隨者皆有同樣結果。</p><p class="small"><a href="./history-research.html#truth-epistemology" data-card-source>信念與可證知</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>回到教法本身</strong><p data-card-text>另取得 AN 4.180，依教說與經律比對；神通真實性及普遍結果另外保留。</p><p class="small"><a href="https://suttacentral.net/an4.180/pli/ms#2.3" data-card-source>AN4.180 2.3</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：與已查證據矛盾；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="paid-karma" data-expected="unknown,unknown,unknown" data-reasons="0,1,2,6;3,6;5"><summary><span data-case-title>06｜付費保證消業</span>｜完整案卷</summary><p data-case-claim>虛構募款單宣稱：捐指定金額便一定能消除全部過去業障，並把這一保證標為佛陀原話。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0380">原研究第 380 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">這一指定金額與保證的文字已定位至佛世早期來源嗎？</li><li data-case-axis="1">現有經文足以支持捐指定金額必消全部過去業的具體保證嗎？</li><li data-case-axis="2">每位捐款者的全部過去業已消除，是否有獨立可驗證證據？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>募款單沒有經號</strong><p data-card-text>虛構金額、條件及保證都沒有可考經文；不能用佛教布施傳統自動證明這一特定句子。</p><p class="small"><a href="./history-research.html#src-discern-l0380" data-card-source>原研究第380行</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>業與意圖：兩份傳本</strong><p data-card-text>AN 6.63:33.3 以思為業，思後經身、語、意造業；中阿含111 T01.600a23–24 分思、已思業。兩本的分類有異，不是指定捐款金額或消業契約。</p><p class="small"><a href="./history-research.html#e55" data-card-source>AN6.63／MA111 指定段與異文</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>未取得保證的史料</strong><p data-card-text>沒有本案保證的早期碑銘或手稿；即使有施主銘文，也僅能證明捐獻事件而非超自然結果。</p><p class="small"><a href="./history-research.html#ashoka-inscriptions" data-card-source>碑銘能證明什麼</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>行為與祝禱的界線</strong><p data-card-text>SN 42.6 與 MA 17 都有石沉與油浮譬喻；漢譯 T01.440c01–09 另述信、精進、多聞、布施、智慧及八支聖道。不能由群眾祈求直接逆轉所論去向，也不能由此否定布施；兩本未提供付費抹除全部舊業的保證。</p><p class="small"><a href="./history-research.html#e54" data-card-source>SN42.6／MA17 指定段與異文</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>付款者與收款者</strong><p data-card-text>虛構募款單有直接金錢利益，應查清用途、條件與退款承諾；有金錢利益本身不證明欺詐。</p><p class="small"><a href="./history-research.html#evidence-risk" data-card-source>利益及舉證負擔</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>無可驗證指標</strong><p data-card-text>捐款收據能證明付款，不能量測所謂全部過去業障是否消失；沒有可檢驗的因果證明。</p><p class="small"><a href="./history-research.html#method" data-card-source>材料與結論的界線</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>縮小可證主張</strong><p data-card-text>可核對的是捐款去向、意圖與具體公益成果。保留不可驗證的消業保證，尊重自願布施的宗教意義。</p><p class="small"><a href="https://suttacentral.net/an6.63/pli/ms#33.3" data-card-source>AN6.63 33.3</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：證據不足／保留；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="universal-vegan" data-expected="conflict,conflict,unknown" data-reasons="0,1,6;3,6;5"><summary><span data-case-title>07｜所有佛教徒必須吃素</span>｜完整案卷</summary><p data-case-claim>虛構社群貼文宣稱：佛世以來所有佛教徒一律不得吃肉，否則就不是佛教徒，而且不能修行。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0381">原研究第 381 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">所稱佛世以來一律禁肉是否與已核早期經律相符？</li><li data-case-axis="1">將一律素食視為所有佛教徒身分的必要條件，是否與所核經律相容？</li><li data-case-axis="2">是否有證據證明任何不吃素者皆無法修行？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>歷史上的制度形成</strong><p data-card-text>漢地全面素食制度有其發展歷程，梁武帝等推行及其後普及不能直接倒推為所有早期佛教徒規則。</p><p class="small"><a href="./history-research.html#food-vinaya" data-card-source>飲食制度史</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>早期具體反例</strong><p data-card-text>MN 55:5.4–5.6 明列不見、不聞、不疑為己而殺；漢譯《四分律》T22.872b07–17 也保存三淨肉規則，並另禁大祀處肉。這是比丘受食語境，不是允許任意殺生。</p><p class="small"><a href="./history-research.html#e23" data-card-source>MN55／《四分律》指定段與限制</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>不要從供養圖像猜戒律</strong><p data-card-text>寺院照片與供養圖像不能直接判定所屬歷史飲食規則；須讀具體經律。</p><p class="small"><a href="./history-research.html#food-vinaya" data-card-source>經律及歷史材料</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>不殺與飲食規範不同</strong><p data-card-text>MN 55:5–6 與《四分律》所保存的條件性受用，是對『所有人一律禁肉』的具體反例；個別宗派可依其戒律採素食。</p><p class="small"><a href="./history-research.html#c15-002" data-card-source>MN 55 及律藏範圍</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>規則適用於誰</strong><p data-card-text>虛構社群以飲食選擇排除他人；應區分出家戒律、在家倫理及特定宗派制度，而非用身分標籤攻擊。</p><p class="small"><a href="./history-research.html#food-vinaya" data-card-source>飲食與倫理界線</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>修行不是菜單認證</strong><p data-card-text>本案未提供能由飲食單一變項證明修行果位的資料；既不貶低素食，也不以吃肉證明或否定覺悟。</p><p class="small"><a href="./history-research.html#direction-tests" data-card-source>生活方向與果位界線</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>改寫絕對規則</strong><p data-card-text>以『部分早期僧團有條件接受三淨肉，後來部分傳統全面素食』取代全體一律禁肉；不將兩種規範混同。</p><p class="small"><a href="https://suttacentral.net/mn55/pli/ms#5.4" data-card-source>MN55 5.4</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：與已查證據矛盾；教義：與已查證據矛盾；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="doubt-karma" data-expected="unknown,conflict,unknown" data-reasons="0,1,2,6;3,6;5"><summary><span data-case-title>08｜懷疑老師就是造業</span>｜完整案卷</summary><p data-case-claim>一位虛構老師要求學生不得質疑其說法，聲稱只要提出查證問題就是造惡業，一定受苦。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0382">原研究第 382 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">這個特定『一問即造業』保證是否已定位早期原話？</li><li data-case-axis="1">一概禁止對老師作查證是否符合早期經典？</li><li data-case-axis="2">任何提出疑問的人一定受苦是否有獨立可靠證據？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>群組規則與來源</strong><p data-card-text>虛構群組只張貼警告，沒有原始經號；不能把管理者規則直接當佛陀原話。</p><p class="small"><a href="./history-research.html#src-discern-l0382" data-card-source>原研究第382行</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>早期兩個觀察文本</strong><p data-card-text>MN 47 與 MA 186 都有調查導師的內容；尚無資料證明本案警告的早期來源。</p><p class="small"><a href="./history-research.html#c03-001" data-card-source>MN 47、MA 186 對照</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>史料不能證明懲罰</strong><p data-card-text>碑銘或傳承紀錄的存在不能證明每個提出問題的人受超自然懲罰。</p><p class="small"><a href="./history-research.html#method" data-card-source>證據證明範圍</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>無法讀心，仍應調查</strong><p data-card-text>MN 47:2.1 明文說不知道他人心者應調查如來；AN 4.180 要核對權威轉述。一概禁止查證與此原則衝突。</p><p class="small"><a href="https://suttacentral.net/mn47/pli/ms#2.1" data-card-source>MN47 2.1</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>避免壓制和惡意</strong><p data-card-text>虛構群組用懲罰警告阻止提問。查證應尊重他人，不等於惡意侮辱或對內心任意定罪。</p><p class="small"><a href="./history-research.html#teacher-investigation" data-card-source>有根據的信心</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>沒有人能保證此因果</strong><p data-card-text>一位虛構學生提問後感到焦慮，另一位得到澄清；不能據此證實普遍業報保證。</p><p class="small"><a href="./history-research.html#truth-epistemology" data-card-source>個人經驗與事實</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>保留善意提問</strong><p data-card-text>補上 MN 47:7.3–10.8 觀察善行持久及名聞後變化的段落；允許有根據的信心與查證並存。</p><p class="small"><a href="https://suttacentral.net/mn47/pli/ms#8.3" data-card-source>MN47 8.3</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：與已查證據矛盾；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="reduce-harm" data-expected="support,support,unknown" data-reasons="0,1,6;3,6;5"><summary><span data-case-title>09｜減少貪瞋癡與傷害</span>｜完整案卷</summary><p data-case-claim>朋友希望把『修行應減少貪瞋癡與對他人的傷害』放進課程簡介，另有人宣稱上完課每個人必然改善。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0383">原研究第 383 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">這個教說方向是否有早期不同傳承的文本支持（不是逐字錄音）？</li><li data-case-axis="1">減少貪瞋癡與傷害是否與所核早期經律共同教導相容？</li><li data-case-axis="2">這一具體課程是否已有充分證據保證每人改善？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>巴利直接見證</strong><p data-card-text>AN 3.65:4.3–15.1 明列不善、受智者責備及導致傷害痛苦的行為，逐次問貪、瞋、癡的後果。可證現存早期文本的教說方向。</p><p class="small"><a href="https://suttacentral.net/an3.65/pli/ms#4.3" data-card-source>AN3.65 4.3</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>不同傳承的共同內容</strong><p data-card-text>MA 16 與 AN 3.65 雖有結構差異，皆保存減少貪瞋癡與不傷害的核心教導；同源文獻不等於完全獨立。</p><p class="small"><a href="./history-research.html#c04-001" data-card-source>伽藍經跨傳承</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>碑銘的有限支持</strong><p data-card-text>拜拉特碑銘推薦羅睺羅妄語教誡等題名，支持前3世紀已有相關教法，不能證明完整現存句字或實效。</p><p class="small"><a href="./history-research.html#bairat-rahula" data-card-source>早期實物線索</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>行動前中後的檢查</strong><p data-card-text>MN 61 與 MA 14 保存誠實、省察、避免傷害的方向；AN 8.53 另列離貪等正反方向。</p><p class="small"><a href="./history-research.html#rahula-reflection" data-card-source>MN 61／MA 14</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>課程宣傳應誠實</strong><p data-card-text>虛構簡介可引用經典教學方向，但不可將文本支持擴張成收費課程的療效或必然修證保證。</p><p class="small"><a href="./history-research.html#direction-tests" data-card-source>教義與效果</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>具體課程未測</strong><p data-card-text>尚無該課程參與者的觀察、前後比較或失敗案例，故普遍改善仍未知。</p><p class="small"><a href="./history-research.html#method" data-card-source>實際驗證需資料</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>支持方向，保留保證</strong><p data-card-text>可以支持早期經文中的倫理方向，不必為了拒絕效果保證而一併否定經典記載。</p><p class="small"><a href="https://suttacentral.net/an3.65/pli/ms#4.3" data-card-source>AN3.65 4.3</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：有足夠證據支持；教義：有足夠證據支持；效果：證據不足／保留。不是宗派或信仰評分。</p></details><details class="story-more dossier-record" data-case-record="oldest-correct" data-expected="unknown,conflict,unknown" data-reasons="0,1,2,6;3;5"><summary><span data-case-title>10｜越古老一定越正確</span>｜完整案卷</summary><p data-case-claim>古書市集有一張未標版本的圖片，賣家宣稱它比別本更古老，所以內容一定更正確、實踐一定更有效。</p><p class="small">現代虛構情境，非真實團體或實測個案。<a data-case-origin href="./history-research.html#src-discern-l0384">原研究第 384 行</a>；資料卡連到各自的原典、研究命題或方法限制。</p><ul class="small" data-case-axes><li data-case-axis="0">這張特定圖片的文獻年代是否已有可核實證據？</li><li data-case-axis="1">單憑古老程度而取消對內容、經律與異文的查證是否相容？</li><li data-case-axis="2">古老文本所教方法是否必然比其他方法有效，已有充分資料嗎？</li></ul><ol><li data-case-card="0" data-desk="history"><strong data-card-title>圖片沒有館藏號</strong><p data-card-text>本案圖片沒有館藏識別、測年或版本資料；不能以泛黃外觀認定年代。</p><p class="small"><a href="./history-research.html#gandhara-manuscripts" data-card-source>手稿測年與館藏</a>｜追溯來源</p></li><li data-case-card="1" data-desk="history"><strong data-card-title>古老的見證也有異文</strong><p data-card-text>SN 20.7 與 SA 1258 的古鼓譬喻保存不同物象，不能由其中一版的年代或現存語言單獨判定最初全部內容。</p><p class="small"><a href="./history-research.html#c02-001" data-card-source>古鼓異文</a>｜跨部派比對</p></li><li data-case-card="2" data-desk="limit"><strong data-card-title>樣本不是原稿</strong><p data-card-text>即使得到可靠測年，只能證明該見證本的材料年代範圍；不自動證明原作者或所述事件。</p><p class="small"><a href="./history-research.html#gandhara-manuscripts" data-card-source>寫本與成書年代</a>｜實物佐證</p></li><li data-case-card="3" data-desk="doctrine"><strong data-card-title>仍須核對教說</strong><p data-card-text>DN 16、AN 4.180 的四大教法要求比較經律，不因報告者權威免查；古老程度也不能替代內容比對。</p><p class="small"><a href="./history-research.html#four-authority" data-card-source>四大教法</a>｜教義比對</p></li><li data-case-card="4" data-desk="limit"><strong data-card-title>售價不是可靠測年</strong><p data-card-text>虛構賣家提高售價並稱古董；商業主張可促使查對，但不能直接證明造假。</p><p class="small"><a href="./history-research.html#evidence-risk" data-card-source>利益與證據負擔</a>｜利益分析</p></li><li data-case-card="5" data-desk="effect"><strong data-card-title>年代與效果分離</strong><p data-card-text>本案沒有任何兩種方法的可比實際結果。文物年代不是效果實驗。</p><p class="small"><a href="./history-research.html#direction-tests" data-card-source>教法效果與歷史年代</a>｜實際驗證</p></li><li data-case-card="6" data-desk="limit"><strong data-card-title>先尋找可驗證館藏</strong><p data-card-text>要求精確版本、館藏號及測年報告，再讀內容和其他見證；保留目前年代與效果未知。</p><p class="small"><a href="./history-research.html#src-discern-l0384" data-card-source>原研究第384行</a>｜保留修正</p></li></ol><p>本案限定判斷：歷史：證據不足／保留；教義：與已查證據矛盾；效果：證據不足／保留。不是宗派或信仰評分。</p></details></div>
    <div class="play" id="workbench">
      <span class="kicker">個人七步備忘（本機、不上傳；勾選不代表查證完成）</span><p>這七項是依原研究及早期經律精神建立的現代方法，不是假稱佛陀逐字提出。</p>
      <div class="play-split">
        <div class="play-split-main">
          <div class="checks" aria-label="七步自我查證清單">
            <label><input type="checkbox" class="audit-check"><span><strong>1. 追溯來源</strong>｜最早可定位的文獻、原始文字與年代是什麼？</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>2. 跨部派比對</strong>｜不同傳本共見、異文與同源依賴如何？</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>3. 實物佐證</strong>｜碑銘、手稿、考古能證明什麼，不能證明什麼？</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>4. 教義比對</strong>｜是否與可信早期經律的共同核心相容？</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>5. 利益分析</strong>｜政治、經濟、宗派或地方文化可能影響說法嗎？</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>6. 實際驗證</strong>｜可觀察效果是否符合宣稱？有沒有反例？</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>7. 保留修正</strong>｜出現新證據時重新判斷；仍缺證據便保留未知。</span></label>
          </div>
        </div>
        <div class="play-split-side">
          <label class="js-only" for="audit-case"><b>挑一句範例，或自己輸入想查證的話：</b>
            <select id="audit-case">
              <option value="">— 選擇範例，或在下面自訂文字 —</option>
              <option value="拈花微笑是否有早期文獻？">1. 「聽說靈山拈花微笑是佛陀當場發生？」</option>
              <option value="《伽藍經》是否叫人只相信自己？">2. 「網路常講《伽藍經》說只要自己開心就好？」</option>
              <option value="「佛陀曾說…」心靈語錄圖卡">3. 「群組轉傳了一張『佛陀曾說…』沒寫出處的圖卡」</option>
            </select>
          </label>
          <label class="js-only" for="s22-custom-claim"><b>自訂你想查證的一句話（只留在這台設備，不送出網路）：</b>
            <input type="text" id="s22-custom-claim" maxlength="120" placeholder="例如：某法師轉貼的一段話…">
          </label>
          <div class="controls js-only">
            <button type="button" id="load-case">載入研究對照提示</button>
            <button type="button" id="copy-notes">複製純文字查證筆記</button>
            <button type="button" id="reset-audit">清空筆記</button>
          </div>
          <p id="case-status" class="note" role="status" aria-live="polite">挑選上方範例或自行打字後勾選七個步驟！</p>
          <p id="audit-status" class="result" role="status" aria-live="polite">筆記核對：0／7 步</p>
          <p id="copy-status" class="small" role="status" aria-live="polite"></p>
          <textarea id="notes-output" rows="6" hidden readonly aria-label="純文字查證筆記欄"></textarea>
        </div>
      </div>
    </div>

    <div class="license-card js-only" id="s22-license-card">
      <div class="license-head">
        <div>
          <span class="kicker">你的《看見更多》數位博物館旅行紀念冊</span>
          <h3 id="s22-persona-title">史料觀察同行者</h3>
          <p id="s22-persona-sub" class="small">誠實分開計算「造訪過的展區」與「實際動手完成的操作任務」，絕不給宗教信仰打分數、也不算高下排名。</p>
        </div>
        <span class="badge" id="s22-clue-badge">線索 0 條</span>
      </div>

      <div class="summary-stats-row" aria-label="本次真實旅程紀錄（互不混充）">
        <div class="stat-pill-box"><strong>已造訪展站（位置經歷）</strong><span id="s22-visited-stat">1／22 站</span></div>
        <div class="stat-pill-box"><strong>取得的操作紀錄</strong><span id="s22-interacted-stat">0 項</span></div>
        <div class="stat-pill-box"><strong>完成完整練習</strong><span id="s22-complete-stat">0／22 站</span></div><div class="stat-pill-box"><strong>真正解鎖線索</strong><span id="s22-clues-stat">0 條</span></div>
      </div>

      <div class="discovered-clues-wrap">
        <h4>🔎 本次帶回來的歷史查證線索</h4>
        <div id="s22-clue-chips" class="clue-chip-list"></div>
      </div>

      <div class="ticket-section">
        <h4>📝 私人複習備忘（預設不輸出到公開分享圖片中）</h4>
        <div class="ticket-list" id="s22-tickets" aria-live="polite"></div>
      </div>

      <div class="next-recommend-box">
        <h4>🧭 分享旅行紀念圖卡與下一步閱讀</h4>
        <p class="small">想更深入查證？可直接點開 <a href="./history-research.html#four-authority">S01 巴漢梵原文對讀工作台</a>、<a href="./history-research.html#chapter-recovery">原始 22 章保存對照矩陣</a>，或按下方重遊還沒看過的其他展區。</p>
        <div class="qr-share-row">
          <div class="qr-box">
            <canvas id="s22-qr-inline" width="144" height="144" aria-label="前往本互動博物館網址的 QR Code"></canvas>
            <small id="s22-qr-caption">掃描開啟故事館網頁</small>
          </div>
          <div class="share-controls-col">
            <label class="privacy-toggle"><input type="checkbox" id="share-include-notes"> <span>在紀念圖卡附上一句反思結語（預設絕不含個人答錯與自輸入句子）</span></label>
            <div class="controls">
              <button type="button" class="button" id="download-license-png">預覽探索紀念圖卡 PNG</button>
              <a class="button secondary" id="save-license-file" download="naked-dhamma-explorer-card.png" href="#lab" hidden>下載 PNG 圖片</a>
              <button type="button" class="button secondary" id="native-share-btn">分享或複製連結</button>
              <button type="button" class="button secondary" id="s22-clear-journey">清除本次匿名旅程紀錄</button>
            </div>
            <p id="license-status" class="small" role="status" aria-live="polite"></p>
          </div>
        </div>
      </div>

      <canvas id="license-canvas" width="900" height="1140" hidden></canvas>
      <img id="license-preview" width="900" height="1140" class="license-preview-img" hidden alt="你的《看見更多》歷史博物館探索紀念圖卡預覽">
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>綜合展館 22 站、三份研究底稿及持續校勘的證據清冊；現行來源與核證數量以專業研究頁的實際清冊為準。尊重宗教，不需要放棄查證；晚出的教導不必然無價值。</p>
      <a class="button secondary" href="./history-research.html">打開完整專業研究與原典對讀頁 →</a>
    </div>

    <nav class="station-nav" aria-label="終點站導覽"><p class="small">位置：第 22／22 站 · 第四區結束</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#modern">← 上一站</a><a class="button secondary" href="./history-research.html">前往專業研究與多語對讀</a><a class="button" href="#library">下方瀏覽古書與研究來源庫 ↓</a></div></nav>
  </div></section>`
];
