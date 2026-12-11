# R11 核心場景原典忠實度獨立審查報告（Review Only）

- **Base SHA**: `1cc339a8ac1abe58ff740dc9b3592929151cbdaf`
- **比對基準（唯讀）**: `scripts/data/claims-registry.mjs`、`scripts/data/evidence-registry.mjs`
- **審查範圍**: `content/scenes/{raft,elephant,tracks,four-authority,rahula}.scene.mjs`、各場景 `runtime/stages/<scene>*.mjs`、以及 `runtime/view3d/` 與 `tests/v2/view3d/harness.html` 之 `view3d` 物件標示。
- **檢查項目**:
  1. `literal?`: 是否為所指名登錄欄位之逐字子字串（`N/A` 表純現代設計／示意文字，非經文或登錄主張引用）。
  2. `tag ok?`: 見證／傳承／欄位／摘要標籤是否正確（如是否誤將摘要標成經文原句、是否錯標欄位或誤併傳承）。
  3. `merge?`: 是否將不同見證或傳承合併為單一事件、單一清單或單一發言者（`no` = 未合併；`yes` = 有合併問題）。
  4. `label ok?`: 現代改編或示意文案是否清楚標示「現代改編／示意」（針對經文／證據逐字欄位標 `N/A`）。
  5. `locator?`: 是否顯示出處／段落定位（在無 JS 靜態頁另由 `scripts/build-v2.mjs` 輸出 `#sources`；本欄同時檢核該元件／互動視圖呈現處是否附帶定位）。
  6. `verdict`: `PASS` / `FAIL` / `UNSURE`（嚴格判定；未通過任一適用的忠實度、標籤、不合併、現代標示或定位要求即列 `FAIL` 或 `UNSURE`）。

---

## 1. `raft`（筏與對岸｜`C00-004-R9-01`｜`E00-MN22`, `E00-MA200`）

| file:line | text (<=40 chars) | field | literal? | tag ok? | merge? | label ok? | locator? | verdict PASS/FAIL/UNSURE |
|---|---|---|---|---|---|---|---|---|
| content/scenes/raft.scene.mjs:7 | 筏與對岸 | modern (title) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/raft.scene.mjs:10 | 先看第一個譬喻：經文先講抓蛇，理解方法不同，結果也不同。 | modern (invite) | N/A | yes | no | UNSURE | N/A | UNSURE |
| content/scenes/raft.scene.mjs:14 | 第一個譬喻：經文先講抓蛇。一人不懂方法，反被咬傷…（現代改編／示意） | modern (staticFrames[0]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/raft.scene.mjs:15 | 第二個譬喻：筏。岸邊散著草和木…（現代改編／示意） | modern (staticFrames[1]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/raft.scene.mjs:16 | 草木還散著，中間有縫隙。旅人用繩子一道一道紮緊…（現代改編／示意） | modern (staticFrames[2]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/raft.scene.mjs:17 | 筏紮好了…旅人在筏上，用手和腳划水。（現代改編／示意） | modern (staticFrames[3]) | N/A | UNSURE | no | yes | no | UNSURE |
| content/scenes/raft.scene.mjs:18 | 筏一點一點靠近對岸，旅人走上岸。筏還在水邊。（現代改編／示意） | modern (staticFrames[4]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/raft.scene.mjs:19 | 把筏頂在頭上或扛在肩上…把筏留在岸邊或水中…（現代改編／示意） | modern (staticFrames[5]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/raft.scene.mjs:20 | 畫面結束時並排看三件事：你看到的、經文說的…（現代改編／示意） | modern (staticFrames[6]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/raft.scene.mjs:23 | 旅人用手和腳划水渡到對岸。上岸後，帶著筏走的人… | modern (closing.saw) | N/A | yes | no | no | N/A | FAIL |
| content/scenes/raft.scene.mjs:24 | 這是示意模型：水面是平靜的紙雕波紋，不是水域安全指南… | modern + claim.limitations | partial | yes | no | UNSURE | no | UNSURE |
| content/scenes/raft.scene.mjs:29 | 並以抓蛇作譬：求蛇者理解方法錯誤，反遭咬傷；另一人懂得方法… | claim.story (snake) | yes | no | no | N/A | yes (L52) | FAIL |
| content/scenes/raft.scene.mjs:33 | 學法若只求駁倒別人、不理解文義，可能徒受苦惱；善於理解才… | claim.story (snakePoint) | yes | no | no | N/A | yes (L52,111) | FAIL |
| content/scenes/raft.scene.mjs:37 | 遇到不懂的教說，要向佛陀或有能力的同行者請教。 | claim.story (snakeAsk) | yes | no | no | N/A | yes (L52) | FAIL |
| content/scenes/raft.scene.mjs:41 | MN 22:10–12為九類教法，MA 200列十二類… | claim.differences (snakeDiffers) | yes | no | no | N/A | yes (L52) | FAIL |
| content/scenes/raft.scene.mjs:45 | 蛇譬是古經中正確理解教法的比方，絕非接觸或捕捉活蛇的操作教學。 | claim.limitations (snakeLimit) | yes | no | no | N/A | no | FAIL |
| content/scenes/raft.scene.mjs:49 | 接著有人遇到無船無橋的大水，收集草木紮成筏，渡到對岸。 | claim.story (setup) | yes | N/A | no | N/A | N/A (view不用) | PASS |
| content/scenes/raft.scene.mjs:53 | 他想念筏的幫助，是否該從此頂在頭上或扛在肩上？ | claim.story (question) | yes | no | no | N/A | no (L87) / yes (L112) | FAIL |
| content/scenes/raft.scene.mjs:57 | 佛陀指出上岸後可將筏留在岸邊或水中再走，教法為渡越而說… | claim.story (answer) | yes | no | no | N/A | yes (L113) | FAIL |
| content/scenes/raft.scene.mjs:61 | MN 22:13–14稱此岸危險、彼岸安全並明說以手腳努力… | claim.differences (differs) | yes | no | no | N/A | no (cite) | FAIL |
| content/scenes/raft.scene.mjs:65 | 筏譬不鼓勵尚未理解、尚未渡越就棄置方法…虛構渡河模型不是水域安全指南。 | claim.limitations (limit) | yes | no | no | N/A | no | FAIL |
| content/scenes/raft.scene.mjs:67 | 渡筏非執取 | E00-MN22.support | yes | no | no | N/A | no (L115) | FAIL |
| content/scenes/raft.scene.mjs:68 | 渡水與棄筏 | E00-MA200.support | yes | no | no | N/A | no (L115) | FAIL |
| content/scenes/raft.scene.mjs:73-77 | 《中部》第22經〈蛇喻經〉／MN 22:2–12、13.1–26、14.1… | E00-MN22 (title/locator/indep.) | yes | yes | no | N/A | yes | PASS |
| content/scenes/raft.scene.mjs:80-85 | 《中阿含》第200經〈阿梨吒經〉／T01 763b01… | E00-MA200 (title/locator/indep.) | yes | yes | no | N/A | yes | PASS |
| runtime/stages/raft.mjs:99-104 | 輕輕的一聲：草木被拾起。（等 6 條 toneFor 字幕） | modern (audio caption) | N/A | yes | no | no | N/A | FAIL |
| runtime/stages/raft.text.mjs:38-61 | 岸邊散著草和木…（示意）等 captionFor 文案 | modern (captionFor) | N/A | yes | no | no | N/A | FAIL |
| runtime/stages/raft.text.mjs:68-71 | 旅人用手和腳划水，渡到了對岸…這是模型裡的樣子，不是處罰。 | modern (sawFor) | N/A | yes | no | no | N/A | FAIL |
| runtime/stages/raft.view.mjs:57-58,80 | 第一個譬喻：捉蛇／第二個譬喻：筏／示意圖分兩格… | modern (headings/aria) | N/A | yes | no | no | N/A | UNSURE |

---

## 2. `elephant`（紙屏後的大象｜`C00-010-R9-01`｜`E00-UD6.4`, `E00-DA30`）

| file:line | text (<=40 chars) | field | literal? | tag ok? | merge? | label ok? | locator? | verdict PASS/FAIL/UNSURE |
|---|---|---|---|---|---|---|---|---|
| content/scenes/elephant.scene.mjs:8 | 紙屏後的大象 | modern (title) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/elephant.scene.mjs:11 | 紙屏後面有一頭大象，屏上只開著一個小窗，每次只露出一小塊… | modern (invite) | N/A | yes | no | yes (L86) | N/A | PASS |
| content/scenes/elephant.scene.mjs:15 | 現代改編／示意：一道紙屏立在牆前，後面有一頭大象；屏上只開一個小窗。 | modern (staticFrames[0]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/elephant.scene.mjs:16 | 現代改編／示意：小窗移到象耳…「耳如簸箕」，漢譯 DA30 列「耳如箕」。 | claim.differences + modern | yes | yes | no | yes | partial (L28-29) | PASS |
| content/scenes/elephant.scene.mjs:17 | 現代改編／示意：小窗移到象鼻…「鼻如犁轅」，漢譯 DA30 列「鼻如曲轅」… | claim.differences + modern | yes | yes | no | yes | partial (L28-29) | PASS |
| content/scenes/elephant.scene.mjs:18 | 現代改編／示意：每個人舉著自己摸到的一處，各說各的…沒有任何打鬥。 | modern (staticFrames[3]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/elephant.scene.mjs:19 | 現代改編／示意：紙屏升起，整頭象一次看見；每個人原本都只碰到其中一處。 | modern (staticFrames[4]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/elephant.scene.mjs:22 | 你隔著紙屏，每次只看見一處…一處不是整頭象。 | modern (closing.saw) | N/A | yes | no | no (view L110) | N/A | FAIL |
| content/scenes/elephant.scene.mjs:23 | 共同的是局部接觸、錯將局部當全體與執見爭訟的譬喻… | claim.limitations | yes | yes | no | N/A | no (L112) | UNSURE |
| content/scenes/elephant.scene.mjs:26 | 九部位與爭鬥 | E00-UD6.4.support | yes | no (L108) | no | N/A | yes (L108) | FAIL |
| content/scenes/elephant.scene.mjs:27 | 十部位及爭鬥 | E00-DA30.support | yes | no (L108) | no | N/A | yes (L108) | FAIL |
| content/scenes/elephant.scene.mjs:28 | Ud 6.4:2–16、17–30、31–33 | E00-UD6.4.locator | yes | yes | no | N/A | yes | PASS |
| content/scenes/elephant.scene.mjs:29 | T01 no.1, 128a19–129a24；128c11–129a04故事 | E00-DA30.locator | yes | yes | no | N/A | yes | PASS |
| content/scenes/elephant.scene.mjs:33 | 有人摸頭，說像容器；摸耳的人說像簸箕；摸象鼻的人說像彎曲的犁轅… | claim.story | yes | partial (L105) | no | N/A | no (L105) | FAIL |
| content/scenes/elephant.scene.mjs:34 | 眾人互相否定，最後爭鬥 | claim.story | yes | partial (L105) | no | N/A | no (L105) | FAIL |
| content/scenes/elephant.scene.mjs:35 | 經文以此比喻那些執著局部見解、互相爭執而不理解教法的人 | claim.story | yes | partial (L105) | no | N/A | no (L105) | FAIL |
| content/scenes/elephant.scene.mjs:36 | 不能合為同一清單 | claim.differences | yes | partial (L105) | no | N/A | no (L105) | FAIL |
| runtime/stages/elephant.data.mjs:5-6 | 《小部・自說經》Ud 6.4…／《長阿含》第30經… | E00-UD6.4 / E00-DA30 title+loc | yes | yes | no | N/A | yes | PASS |
| runtime/stages/elephant.data.mjs:15-22 | 鼻如犁轅／曲轅、牙如樁（khīlo…）／杵…等 19 項 | claim.differences | yes | yes (sayHtml) | no | N/A | no (inline L88) | UNSURE |
| runtime/stages/elephant.data.mjs:31 | 部位名稱只是放在最接近的位置，不代表兩個傳承的部位一一對應… | modern (MODEL_NOTE) | N/A | yes | no | yes (L112) | N/A | PASS |
| runtime/stages/elephant.view.mjs:85,89,176 | 紙屏升起…／這一處附近，兩個傳承各自記載：／每個人舉著… | modern (sayHtml/qtext) | N/A | yes | no | yes | N/A | PASS |
| runtime/stages/elephant.view.mjs:123-127 | 重新開始…／這一處附近…／紙屏升起…（announceFor） | modern (live announce) | N/A | yes | no | partial | N/A | UNSURE |

---

## 3. `tracks`（象跡｜`C00-007-R9-01`｜`E00-MN27`, `E00-MA146`）

| file:line | text (<=40 chars) | field | literal? | tag ok? | merge? | label ok? | locator? | verdict PASS/FAIL/UNSURE |
|---|---|---|---|---|---|---|---|---|
| content/scenes/tracks.scene.mjs:12 | 象跡 | modern (title) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/tracks.scene.mjs:15,72 | 現代改編／示意：追象者走進森林，沿著小徑找一頭大象… | modern (invite / start) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/tracks.scene.mjs:19-20 | 現代改編／示意：追象者站在林間小徑…／地上有很大的腳印… | modern (staticFrames[0..1]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/tracks.scene.mjs:21 | 現代改編／示意：樹幹高處有被磨過的痕跡…這三項只見於巴利本的列舉… | modern (staticFrames[2]) | N/A | yes | no | yes | partial | PASS |
| content/scenes/tracks.scene.mjs:22 | 現代改編／示意：追象者撥開樹叢往前再看，親見大象… | modern (staticFrames[3]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/tracks.scene.mjs:25 | 追象者每次細看痕跡，心裡有個「像是」，卻停在「還不能確定」… | modern (closing.saw) | N/A | yes | no | yes (L251) | N/A | PASS |
| content/scenes/tracks.scene.mjs:26,45 | 這是修道譬喻，不是追蹤野生動物指南；共同文獻記載不等於科學證實… | claim.limitations | yes | yes | no | N/A | yes (L255) | PASS |
| content/scenes/tracks.scene.mjs:29-31 | 《中部》第27經〈象跡喻小經〉／MN27:2–27／論士、象跡、戒定與漏盡。 | E00-MN27 (title/locator/support) | yes | partial (L249) | no | N/A | yes | UNSURE |
| content/scenes/tracks.scene.mjs:32-34 | 《中阿含》第146經〈象跡喻經〉／T01 no.26…／論士、三類母象及親見… | E00-MA146 (title/locator/support) | yes | partial (L249) | no | N/A | yes | UNSURE |
| content/scenes/tracks.scene.mjs:35 | 兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。 | E00-MN27.independence | yes | no (view L254) | no | N/A | yes | FAIL |
| content/scenes/tracks.scene.mjs:39 | 線索不等於最後確認 | claim.statement | yes | yes | no | N/A | yes (L37) | PASS |
| content/scenes/tracks.scene.mjs:40 | 四禪也不是修行終點 | claim.statement | yes | yes | no | N/A | yes (L37,252) | PASS |
| content/scenes/tracks.scene.mjs:41 | 追象者看見大足跡，其他母象也可能留下這些痕跡 | claim.story | yes | yes | no | N/A | yes (L37,252) | PASS |
| content/scenes/tracks.scene.mjs:42 | 須繼續觀察直到親見大象 | claim.story | yes | yes | no | N/A | yes (L37,252) | PASS |
| content/scenes/tracks.scene.mjs:43 | MN27:10.1–23明列高處摩擦、牙痕、折枝與三類母象 | claim.differences | yes | yes | no | N/A | yes | PASS |
| content/scenes/tracks.scene.mjs:44 | MA146 T01.656c12–26反覆以高大母象及大足跡說明… | claim.differences | yes | yes | no | N/A | yes | PASS |
| content/scenes/tracks.scene.mjs:50-58,87 | 追象者的想法（示意）／還不能確定／像是大象留下的…／（搖頭時衣料的聲音） | modern (thought/sound) | N/A | yes | no | no (僅「示意」) | N/A | FAIL |
| content/scenes/tracks.scene.mjs:59,73-80 | 現代改編／示意：追象者撥開樹叢…（captions） | modern (captions) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/tracks.scene.mjs:82-85 | 大足跡／高處摩擦／牙痕／折枝 + 現代改編／示意：…（巴利本列舉） | claim.differences + modern | yes | yes | no | yes | N/A | PASS |
| content/scenes/tracks.scene.mjs:89-92 | 你細看過的痕跡：…／你在看見大象以前試過下結論… | modern (saw dynamic) | N/A | yes | no | yes (L251) | N/A | PASS |

---

## 4. `four-authority`（渡口公告欄｜`C01-001-R9-01`｜`E01-DN16-F`, `E01-AN4.180-F`, `E02-DA2-F`）

| file:line | text (<=40 chars) | field | literal? | tag ok? | merge? | label ok? | locator? | verdict PASS/FAIL/UNSURE |
|---|---|---|---|---|---|---|---|---|
| content/scenes/four-authority.scene.mjs:8 | 渡口公告欄 | modern (title) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/four-authority.scene.mjs:11 | 渡口的公告欄前來了一位旅人，帶著一卷聽來的話，想貼上去… | modern (invite) | N/A | yes | no | UNSURE | N/A | UNSURE |
| content/scenes/four-authority.scene.mjs:15-18 | 現代改編／示意：旅人抵達渡口…／巴利一系的架子有經、律兩層… | modern (staticFrames[0..3]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/four-authority.scene.mjs:21 | 五位旅人各自說了聽自四類來源中的哪一類…這是示意模型… | modern (closing.saw) | N/A | yes | no | yes (L237) | N/A | PASS |
| content/scenes/four-authority.scene.mjs:22 | 經文中的古代教內裁決把相應的說法認作佛說…不是兩經另列的第三種處置。 | claim.limitations | yes | partial (L241) | no | N/A | no (L241) | UNSURE |
| content/scenes/four-authority.scene.mjs:25 | 不先讚同／斥責，記清文句，核對經律；相應或不相應的處理 | E01-DN16-F.support | yes | partial (L235) | no | N/A | no (L235指上方) | FAIL |
| content/scenes/four-authority.scene.mjs:26 | DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派 | E01-DN16-F.independence | yes | partial (L235,251) | no | N/A | no (L235指上方) | FAIL |
| content/scenes/four-authority.scene.mjs:27 | 分別敘述四類的相應與不相應處置 | E01-AN4.180-F.support | yes | partial (L235) | no | N/A | no (L235指上方) | FAIL |
| content/scenes/four-authority.scene.mjs:28 | 諸經推究虛實，依法依律；相應則受持廣說，不相應則捐捨 | E02-DA2-F.support | yes | partial (L235) | no | N/A | no (L235指上方) | FAIL |
| content/scenes/four-authority.scene.mjs:29 | 與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者 | E02-DA2-F.independence | yes | partial (L235,251) | no | N/A | no (L235指上方) | FAIL |
| content/scenes/four-authority.scene.mjs:33 | 接收者都不應只憑來源先表示贊成或反對 | claim.story | yes | partial (L234) | no | N/A | no (L234) | FAIL |
| content/scenes/four-authority.scene.mjs:34 | 巴利經文說仔細記取文句，以經與律查驗；漢譯說於諸經推究虛實… | claim.story | yes | partial (L234) | no | N/A | no (L234) | FAIL |
| content/scenes/four-authority.scene.mjs:35 | 身分不能代替查驗。 | claim.story | yes | partial (L234) | no | N/A | no (L234) | FAIL |
| content/scenes/four-authority.scene.mjs:36 | 不能把漢譯「法」抹去，也不把巴利資格強加給漢譯 | claim.differences | yes | partial (L234) | no | N/A | no (L234) | FAIL |
| runtime/stages/four-authority.data.mjs:9-14 | 親聞佛陀／親聞某處僧團／親聞多位通達經律者／親聞一位通達經律者 | claim.story | yes | yes | no | N/A | no | UNSURE |
| runtime/stages/four-authority.data.mjs:16-19 | 明稱長老、持法、持律、持本母等／眾多／一比丘持法、持律、持律儀者 | claim.differences | yes | no (view L270) | no | N/A | no | FAIL |
| runtime/stages/four-authority.data.mjs:32-44 | DN 16 / AN 4.180 / DA 2 書名・定位・獨立性 | E01-*/E02-* | yes | yes | no | N/A | yes | PASS |
| runtime/stages/four-authority.data.mjs:49 | 證據不足暫存、不發布冒稱原話的現代教學第三路是本作品設計… | claim.limitations | yes | partial (L78) | no | N/A | no (L78) | UNSURE |
| runtime/stages/four-authority.data.mjs:77 | DN 16:4.7–4.11／AN 4.180／T01 17c01… | E01-*/E02-* locator | yes | yes | no | N/A | yes | PASS |
| runtime/stages/four-authority.data.mjs:80 | 示意：相應與否，是拿來和經、律本身核對…（NOTE_CHECK） | modern (NOTE_CHECK) | N/A | yes | no | yes (L47) | N/A | PASS |
| runtime/stages/four-authority.data.mjs:82 | 示意：這一卷的「法」那一條對不上…（DIFF_NOTE） | modern (DIFF_NOTE) | N/A | yes | no | no (L51,274) | N/A | FAIL |
| runtime/stages/four-authority.view.mjs:43,49,66 | 渡口公告欄的架子（示意）／卷軸上的來源標籤…／公告欄（示意） | modern (UI labels) | N/A | yes | no | partial | N/A | UNSURE |
| runtime/stages/four-authority.view.mjs:123-145 | 第N位旅人到了…／改看「…」的排架…（describe） | modern (caption) | N/A | yes | no | yes (L46) | N/A | PASS |

---

## 5. `rahula`（羅睺羅：水器與明鏡｜`C05-001-R9-01`｜`E08-MN61`, `E08-MA14`, `E08B-T1442`）

| file:line | text (<=40 chars) | field | literal? | tag ok? | merge? | label ok? | locator? | verdict PASS/FAIL/UNSURE |
|---|---|---|---|---|---|---|---|---|
| content/scenes/rahula.scene.mjs:7,10 | 羅睺羅：水器與明鏡／一個洗腳後的水器，一面可以舉起來的鏡子… | modern (title/invite) | N/A | yes | no | yes (static) | N/A | PASS |
| content/scenes/rahula.scene.mjs:15 | 現代改編／示意　第一格：水器擺在水盆旁。佛陀只以雙手出現，不畫臉… | modern (staticFrames[0]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/rahula.scene.mjs:16 | 現代改編／示意　第二格：《中部》MN 61…「留少水、瀉盡、倒覆、翻仰」。 | E08-MN61.support + modern | yes | yes | no | yes | partial | PASS |
| content/scenes/rahula.scene.mjs:17 | 現代改編／示意　第三格：《中阿含經》第14經…「留少水、倒盡、倒覆、翻仰」。 | claim.differences + modern | yes | yes | no | yes | partial | PASS |
| content/scenes/rahula.scene.mjs:18 | 現代改編／示意　第四格：《根本說一切有部毘奈耶》卷24…「留少水、瀉盡…」 | E08B-T1442.support + modern | yes | yes | no | yes | partial | PASS |
| content/scenes/rahula.scene.mjs:19 | 現代改編／示意　第五格：王象的比喻…「王象護鼻／連鼻也用的比喻」… | E08-MN61.sup + claim.diff | yes | partial | no | yes | partial | UNSURE |
| content/scenes/rahula.scene.mjs:20-21 | 現代改編／示意　第六格／第七格：舉起鏡子…／日常情境（杯子摔破）… | modern (staticFrames[5..6]) | N/A | yes | no | yes | N/A | PASS |
| content/scenes/rahula.scene.mjs:24 | 你看到：同一個水器，在三本經律裡被一步步倒空… | modern (closing.saw) | N/A | yes | no | yes (L139) | N/A | PASS |
| content/scenes/rahula.scene.mjs:25 | 共同經律記載不是逐字歷史實錄…出家規範的發露程序與現代人際道歉須分開。 | claim.limitations | yes | yes | no | N/A | no (L149) | UNSURE |
| content/scenes/rahula.scene.mjs:29 | 留少水、瀉盡、倒覆、翻仰 | E08-MN61.support | yes | no (無摘要標) | no | N/A | yes (L141,263) | FAIL |
| content/scenes/rahula.scene.mjs:30 | 留少水、瀉盡、傾側、覆地 | E08B-T1442.support | yes | no (無摘要標) | no | N/A | yes (L142,263) | FAIL |
| content/scenes/rahula.scene.mjs:31 | 故意指錯路的個別緣起 | E08B-T1442.support | yes | no (無摘要標) | no | N/A | yes (L260,263) | FAIL |
| content/scenes/rahula.scene.mjs:32 | 即使戲笑也不故意妄語 | E08-MN61.support | yes | no (無摘要標) | no | N/A | yes (L145) / no (L262) | FAIL |
| content/scenes/rahula.scene.mjs:33-35 | 照鏡、逐業省察三時／鏡喻與三業省察／王象、明鏡及三時三業 | E08-*.support | yes | no (無摘要標) | no | N/A | yes (L268) | FAIL |
| content/scenes/rahula.scene.mjs:36-37 | 王象護鼻／連鼻也用的比喻／口業依身業類推，意業依過去、未來、現在排列 | E08-MN61 / MA14.support | yes | yes (static) | no | N/A | yes (#sources) | PASS |
| content/scenes/rahula.scene.mjs:41 | MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為… | claim.differences (vessel) | yes | yes (static) | no | N/A | yes (#sources) | PASS |
| content/scenes/rahula.scene.mjs:42 | MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰 | claim.differences (vessel-ma) | yes | no (無摘要標) | no | N/A | no (L143) / yes (L263) | FAIL |
| content/scenes/rahula.scene.mjs:43 | 另有指錯佛陀住處的緣起 | claim.differences (origin) | yes | no (無摘要標) | no | N/A | yes (L260,263) | FAIL |
| content/scenes/rahula.scene.mjs:44 | MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。 | claim.differences (static) | yes | yes (static) | no | N/A | yes (#sources) | PASS |
| content/scenes/rahula.scene.mjs:45 | 三本身語意的展開次序及事後處置並不逐字相同。 | claim.differences (mirror) | yes | no (L147,302) | no | N/A | no (L147,302) | FAIL |
| content/scenes/rahula.scene.mjs:46 | 提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質 | claim.story (vessel) | yes | no (L144,262) | no | N/A | no (L144) | FAIL |
| content/scenes/rahula.scene.mjs:47-50 | 事前避免不善／進行中停止／事後檢查及防止再犯／也繼續培養善行 | claim.story | yes | no (無摘要標) | no | N/A | no (L146) / yes (L268) | FAIL |
| content/scenes/rahula.scene.mjs:51 | 出家規範的發露程序與現代人際道歉須分開。 | claim.limitations (limits-mirror) | yes | no (L302) | no | N/A | no (L302) | FAIL |
| content/scenes/rahula.scene.mjs:54-56 | MN 61 / MA 14 / T1442 title & locator | E08-*/E08B-* | yes | yes | no | N/A | yes | PASS |
| runtime/stages/rahula.mjs:17-19 | TRACKS step words（留少水、瀉盡/倒盡…） | E08-MN61/T1442.sup, claim.diff | yes | yes | no | N/A | yes (L263) | PASS |
| runtime/stages/rahula.model.mjs:36-44,59-93,162-192 | VESSEL_CAPTIONS / sawSummary 等現代文案 | modern | N/A | yes | no | yes (L139,299) | N/A | PASS |
| runtime/stages/rahula.view.mjs:45,50,150 | SVG aria-label（羅睺羅的紙偶…／現代改編示意：…）／杯子情境… | modern | N/A | yes | no | partial (L45,50) | N/A | UNSURE |

---

## 6. `view3d` 物件標示（`runtime/view3d/` 與 `tests/v2/view3d/harness.html`）

> 註：經查 `{raft, elephant, tracks, four-authority, rahula}` 之 `runtime/stages/<scene>.view.mjs` 目前皆未直接匯入 `runtime/view3d/`；現存 `view3d` 物件標示位於 `runtime/view3d/viewer.mjs`、`runtime/view3d/README.md` 與 `tests/v2/view3d/harness.html`（含鼓、陶罐、草筏三物件）。

| file:line | text (<=40 chars) | field | literal? | tag ok? | merge? | label ok? | locator? | verdict PASS/FAIL/UNSURE |
|---|---|---|---|---|---|---|---|---|
| runtime/view3d/viewer.mjs:33 | 轉動物件／向左轉／向右轉／向上翻／向下翻／回正 | modern (UI strings) | N/A | yes | no | N/A (UI) | N/A | PASS |
| runtime/view3d/viewer.mjs:190 | 立體物件 | modern (default label) | N/A | yes | no | no | no | UNSURE |
| runtime/view3d/README.md:71 | 古鼓：三處裂縫已補木楔 | modern example (SN 20.7) | N/A | partial | no | no | no | UNSURE |
| tests/v2/view3d/harness.html:40 | 古鼓（示意模型） | modern (heading) | N/A | yes | no | no (缺現代改編) | N/A | FAIL |
| tests/v2/view3d/harness.html:41 | 陶罐（示意模型） | modern (heading) | N/A | yes | no | no (缺現代改編) | N/A | FAIL |
| tests/v2/view3d/harness.html:42 | 草筏（示意模型） | modern (heading) | N/A | yes | no | no (缺現代改編) | N/A | FAIL |
| tests/v2/view3d/harness.html:54 | 一面舊鼓的立體示意：木身、皮面、三根補釘與兩道皮帶 | modern (drum label, L50合用pegs+hideWraps) | no | no | yes | no | no | FAIL |
| tests/v2/view3d/harness.html:54 | 一只陶罐的立體示意 | modern (pot label) | N/A | UNSURE | no | no | no | FAIL |
| tests/v2/view3d/harness.html:54 | 一張草筏的立體示意：五束草以繩捆紮 | modern (raft label) | no | no | no | no | no | FAIL |

---

## FAIL / UNSURE 項目明細、登錄原文比對與最小修正建議

### A. `raft`

1. **`content/scenes/raft.scene.mjs:23`、`runtime/stages/raft.text.mjs:67-73`、`runtime/stages/raft.view.mjs:109`（`FAIL`）**
   - **問題**: 互動結語 `[data-col="saw"]`（「你看到的」）在 `raft.view.mjs:109` 直接寫入 `sawFor(g)`（`raft.text.mjs:68-71`）或 `scene.closing.saw`，僅於部分選項寫「這是模型裡的樣子，不是處罰」，**缺乏「現代改編／示意」可見標示**（靜態版 `scripts/build-v2.mjs:335` 有標示，但 view 接管後 `#after` 被隱藏）。
   - **最小修正建議**: 在 `raft.view.mjs:109` 改為 `<h3>你看到的</h3><p class="raft-adapt">現代改編／示意</p><p data-role="saw"></p>`（並於 `raft.scene.mjs:23` / `raft.text.mjs:67-73` 與結語欄一致）。

2. **`content/scenes/raft.scene.mjs:29,33,37,41,45,53,57,61,65` 與 `runtime/stages/raft.view.mjs:48-52,87,111-114,118-119`（`FAIL`）**
   - **問題**:
     - 以上 9 句皆為命題 `C00-004-R9-01` 的欄位（`story`、`differences`、`limitations`）子字串，但 `raft.view.mjs` 在 `<cite>` 中將其標為 `登錄摘要，不是經文原句｜《中部》第22經〈蛇喻經〉／《中阿含》第200經〈阿梨吒經〉`，**未標示命題 ID（`C00-004-R9-01`）與對應欄位名稱（`story`／`differences`／`limitations`）**。
     - 其中 `L87`（`shore-quote`）、`L114`（`differs`）、`L118-119`（`snakeLimit`、`limit`）在引文 `<cite>` 中**未附段落定位（locator）**（`L49` 的捉蛇段落引文則把 locator 單獨放在 `<details>` 外的 `L52`）。
   - **比對登錄原文（`scripts/data/claims-registry.mjs:2878-2880` `C00-004-R9-01`）**:
     - `story`: `「……並以抓蛇作譬：求蛇者理解方法錯誤，反遭咬傷；另一人懂得方法，結果不同。學法若只求駁倒別人、不理解文義，可能徒受苦惱；善於理解才達到學法目的。遇到不懂的教說，要向佛陀或有能力的同行者請教。接著有人遇到無船無橋的大水，收集草木紮成筏，渡到對岸。他想念筏的幫助，是否該從此頂在頭上或扛在肩上？佛陀指出上岸後可將筏留在岸邊或水中再走，教法為渡越而說，不為執取，連法尚須放下，何況非法。」`
     - `differences`: `「……MN 22:10–12為九類教法，MA 200 T01.764a10–b18列十二類；蛇的工具及錯抓部位不同。MN 22:13–14稱此岸危險、彼岸安全並明說以手腳努力，MA 200 T01.764b18–c14稱急流深廣且對岸有事，並不逐字相同。」`
     - `limitations`: `「蛇譬是古經中正確理解教法的比方，絕非接觸或捕捉活蛇的操作教學。筏譬不鼓勵尚未理解、尚未渡越就棄置方法、任意取消倫理或停止適當照護。虛構渡河模型不是水域安全指南。」`
   - **最小修正建議**: 在 `raft.view.mjs` 的 `snakeQ`、L87、L111–114、L118–119 的 `<cite>` 中改為明確標註 `登錄摘要，不是經文原句｜命題 C00-004-R9-01（<field>）｜《中部》第22經〈蛇喻經〉（MN 22:2–12、13.1–26、14.1）／《中阿含》第200經〈阿梨吒經〉（T01 no.26, 763b01–764c14…）`。

3. **`content/scenes/raft.scene.mjs:67-68` 與 `runtime/stages/raft.view.mjs:115`（`FAIL`）**
   - **問題**: `L115` 直接輸出 `<p class="raft-cite">${mn.title}：${sup("E00-MN22").snippet}；${ma.title}：${sup("E00-MA200").snippet}</p>`，將 `E00-MN22.support`（「渡筏非執取」）與 `E00-MA200.support`（「渡水與棄筏」）顯示於「經文說的」欄內，**未標示「登錄摘要，不是經文原句」及 `support` 欄位，該行亦無各自定位**。
   - **比對登錄原文（`scripts/data/evidence-registry.mjs:5478-5483, 5502-5507`）**:
     - `E00-MN22`: `locator`: `「MN 22:2–12、13.1–26、14.1」`；`support`: `「阿梨吒爭議、錯解與正解、蛇譬、求問、渡筏非執取。」`
     - `E00-MA200`: `locator`: `「T01 no.26, 763b01–764c14；764a10–b18蛇譬、764b18–c14筏譬」`；`support`: `「行欲爭議、顛倒與善解、捉蛇譬喻、渡水與棄筏。」`
   - **最小修正建議**: 在 `L115` 補上「登錄摘要（證據欄 support），不是經文原句」及兩本各自 `locator`。

4. **`runtime/stages/raft.text.mjs:38-61`、`runtime/stages/raft.mjs:99-104`、`runtime/stages/raft.view.mjs:57-58,80`（`FAIL` / `UNSURE`）**
   - **問題**: `captionFor` 只寫 `（示意）`、`toneFor` 聲音字幕未寫 `現代改編／示意`、`L58` SVG `aria-label` 只寫 `示意圖`，**均未使用完整「現代改編／示意」標示**；`raft.scene.mjs:10`（`invite`）與 `L17`（`staticFrames[3]` 用巴利本「用手和腳划水」而該格未註明出自巴利本，僅於 `closing.limits` L24 補充）列 `UNSURE`。
   - **最小修正建議**: 在 `raft.view.mjs:85`（`captionEl` 輸出處或 `raft.text.mjs` 句首）、`raft.view.mjs:281`（聲音字幕）及 `L58` 補上 `現代改編／示意`；`staticFrames[3]` 補註「（手腳划水取自巴利中部本）」。

---

### B. `elephant`

1. **`content/scenes/elephant.scene.mjs:22` 與 `runtime/stages/elephant.view.mjs:110`（`FAIL`）**
   - **問題**: `closingHtml(g)` 的 `<h3>你看到的</h3><p>${esc(scene.closing.saw)}</p><p>${esc(mine)}</p>` **未標示「現代改編／示意」**（靜態頁 `#after` 有標示，但 view 接管後隱藏）。
   - **最小修正建議**: 在 `elephant.view.mjs:110` 的 `<h3>你看到的</h3>` 後加上 `<p class="who">現代改編／示意</p>`。

2. **`content/scenes/elephant.scene.mjs:33-36` 與 `runtime/stages/elephant.view.mjs:105`（`FAIL`）**
   - **問題**: `claimQuotes` 在 `closingHtml` 呈現為 `<blockquote>「${esc(q.snippet)}」<span class="src">命題說明（本站整理，非經文）</span></blockquote>`，**未標出命題 ID（`C00-010-R9-01`）與欄位名（`story`／`differences`），且該區塊無 locator**（witness locator 另列於下方 `L108`）。
   - **比對登錄原文（`scripts/data/claims-registry.mjs:3113-3114` `C00-010-R9-01`）**:
     - `story`: `「……有人摸頭，說像容器；摸耳的人說像簸箕；摸象鼻的人說像彎曲的犁轅；摸其他部位者另有回答。眾人互相否定，最後爭鬥，國王竟很高興。經文以此比喻那些執著局部見解、互相爭執而不理解教法的人。……」`
     - `differences`: `「……不能合為同一清單。……」`
   - **最小修正建議**: 將 `L105` `<span class="src">` 改為 `登錄摘要，不是經文原句｜命題 C00-010-R9-01（${q.field === "story" ? "story" : "differences"}）｜見下方兩傳承出處定位`。

3. **`content/scenes/elephant.scene.mjs:26-27` 與 `runtime/stages/elephant.view.mjs:108`（`FAIL`）**
   - **問題**: `L108` 顯示 `證據欄：「${esc(q.snippet)}」`（「九部位與爭鬥」／「十部位及爭鬥」），**未標示「登錄摘要，不是經文原句」**（且未明確寫出欄位 `support`）。
   - **比對登錄原文（`scripts/data/evidence-registry.mjs:6092, 6175`）**:
     - `E00-UD6.4.support`: `「十見爭論、王集生盲、九部位與爭鬥、執見偈。」`
     - `E00-DA30.support`: `「異見、鏡面王、十部位及爭鬥、四諦和合。」`
   - **最小修正建議**: 在 `elephant.view.mjs:108` 將 `證據欄：` 改為 `證據欄 support（登錄摘要，不是經文原句）：`。

4. **`runtime/stages/elephant.data.mjs:15-22`、`runtime/stages/elephant.view.mjs:88-89,123-127`、`content/scenes/elephant.scene.mjs:23`（`UNSURE`）**
   - **問題**:
     - `sayHtml`（`L88-89`）列出各部位的 `differences` 字串並正確分標 `巴利 Ud 6.4` / `漢譯 DA30`，但**未內嵌該條目或該見證的段落定位**（如 `Ud 6.4:17–30` / `T01.128c23–28`）。
     - `announceFor`（`L123-125, 127`）僅 `L126` 提及「現代改編」，其餘讀屏播報未帶「現代改編／示意」。
     - `closing.limits`（`scene:23` / `view:112`）為 `C00-010-R9-01.limitations` 逐字，但無 `C00-010-R9-01（limitations）` 標記。
   - **最小修正建議**: 在 `WITNESSES` 標籤或 `sayHtml` 註腳補上段落定位，並於 `closingHtml` 的 `limitations` 與 `announceFor` 補齊標示。

---

### C. `tracks`

1. **`content/scenes/tracks.scene.mjs:35` 與 `runtime/stages/tracks.view.mjs:254`（`FAIL`）**
   - **問題**: `tracks.view.mjs:254` 以 `citeLine({ field: "independence", witnesses: [independenceQuote.witness] })` 輸出 `independenceQuote` 的出處。由於 `citeFor`（`L37`）固定寫作 `出處：命題 ${scene.claim}（${q.field}）`，結果對讀者顯示為 **`命題 C00-007-R9-01（independence）`**；然而 `C00-007-R9-01` **沒有 `independence` 欄位**，該句實為 **`E00-MN27` 的 `independence` 欄位**。
   - **比對登錄原文（`scripts/data/evidence-registry.mjs:5793` `E00-MN27`；`scripts/data/claims-registry.mjs:2959-3004` `C00-007-R9-01`）**:
     - `E00-MN27.independence`: `「兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。」`
     - `C00-007-R9-01` 僅含 `statement`、`story`、`differences`、`limitations`、`pairedReadingRows`，無 `independence` 欄位。
   - **最小修正建議**: 在 `tracks.view.mjs` 的 `citeFor(q)` 分辨證據引文與命題引文：若 `q.witness` 存在（或 `q.field === "independence"`），改輸出 `出處：證據 ${q.witness}（${q.field}）；${U.summaryLabel}；${who}`。

2. **`content/scenes/tracks.scene.mjs:50-58,87`（`FAIL`）**
   - **問題**: `ui.thoughtLabel`（`「追象者的想法（示意）」`）、泡泡內思想文字（`sure`, `guess`, `startThought`, `walkThought`, `settledThought`, `heldThought`, `seenThought`）與 `heldSound` 僅標示「（示意）」或未標示，**未標示完整「現代改編／示意」**。
   - **最小修正建議**: 將 `ui.thoughtLabel` 改為「追象者的想法（現代改編／示意）」，或在 `.tk-bubble` 內加上可見的「現代改編／示意」標籤。

3. **`content/scenes/tracks.scene.mjs:29-34` 與 `runtime/stages/tracks.view.mjs:249`（`UNSURE`）**
   - **問題**: `tracks.view.mjs:249` 在結語列出兩本 `support` 摘要（「論士、象跡、戒定與漏盡。」／「論士、三類母象及親見、戒定與漏盡。」），雖同欄上方 `litBlock` 有 `U.summaryLabel`（「登錄摘要，不是經文原句」），該 `<ul>` 條目本身未標示「登錄摘要（support），不是經文原句」。
   - **最小修正建議**: 在 `tracks.view.mjs:249` 的 `<span>` 或列表說明補註「登錄摘要（support），不是經文原句」。

---

### D. `four-authority`

1. **`runtime/stages/four-authority.data.mjs:16-19` 與 `runtime/stages/four-authority.view.mjs:270`（`FAIL`）**
   - **問題**: `four-authority.view.mjs:270` 顯示 `此排架的原文稱呼：${note}`，其中 `note` 來自 `SOURCE_NOTE`（「明稱長老、持法、持律、持本母等」與「眾多／一比丘持法、持律、持律儀者」）。這兩句皆取自 `C01-001-R9-01.differences`（屬於本站中文整理比較欄，尤其是巴利語經文並無中文「原文」），**卻標成「原文稱呼」而非「登錄摘要（命題差異欄）」，且該處無定位**。
   - **比對登錄原文（`scripts/data/claims-registry.mjs:2655` `C01-001-R9-01`）**:
     - `differences`: `「DN 16:4.8–11 及同傳承 AN 4.180:2–9 列經、律，第三與第四類明稱長老、持法、持律、持本母等；DA 2 T01.17c27–18a22 則稱眾多／一比丘持法、持律、持律儀者，並列經、律、法。……」`
   - **最小修正建議**: 將 `four-authority.view.mjs:270` 改為 `此排架於登錄差異欄之記載（非經文逐字原句）：${note}（定位見下方排架卡）`。

2. **`content/scenes/four-authority.scene.mjs:25-29,33-36` 與 `runtime/stages/four-authority.view.mjs:234-235`（`FAIL`）**
   - **問題**:
     - `four-authority.view.mjs:234` 渲染 `claimQuotes` 為 `<cite>登錄主張欄位：故事/差異</cite>`，**缺「登錄摘要，不是經文原句」、缺命題 ID（`C01-001-R9-01`）、亦缺定位**。
     - `four-authority.view.mjs:235` 渲染 `quotes` 為 `<cite>欄位：支持／獨立性｜見上方證據卡</cite>`，**缺「登錄摘要，不是經文原句」、亦未於該引文處顯示見證書名與定位**（僅寫「見上方證據卡」）。
   - **比對登錄原文**:
     - `C01-001-R9-01.story` (`claims-registry.mjs:2654`): `「……接收者都不應只憑來源先表示贊成或反對。巴利經文說仔細記取文句，以經與律查驗；漢譯說於諸經推究虛實，依法、依律究其本末。兩本皆分別說明不相應與相應時的處理。身分不能代替查驗。」`
     - `C01-001-R9-01.differences` (`claims-registry.mjs:2655`): `「……不能把漢譯「法」抹去，也不把巴利資格強加給漢譯。……」`
     - `E01-DN16-F` (`evidence-registry.mjs:4607-4609,4602`): `locator` `「DN 16:4.7–4.11；4.8.4–12 為聽取及兩種判斷」`；`support` `「四類轉述來源；不先讚同／斥責，記清文句，核對經律；相應或不相應的處理。」`；`independence` `「DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派……」`
     - `E01-AN4.180-F` (`evidence-registry.mjs:4663,4666`): `locator` `「AN 4.180:1–9；2.5–10、3.4–9 為第一種來源的反面及正面處置」`；`support` `「分別敘述四類的相應與不相應處置……」`
     - `E02-DA2-F` (`evidence-registry.mjs:4721,4723,4719`): `locator` `「T01 no.1, 17c01–18a22；17c03–14、14–26、26–18a09、18a09–22 四類」`；`support` `「……諸經推究虛實，依法依律；相應則受持廣說，不相應則捐捨。」`；`independence` `「與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者，形成順序仍有待查。」`
   - **最小修正建議**: 在 `L234-235` 的 `<cite>` 加上「登錄摘要，不是經文原句」、命題／證據 ID、以及所屬見證之書名與 `locator`。

3. **`runtime/stages/four-authority.data.mjs:82` 與 `runtime/stages/four-authority.view.mjs:51,274`（`FAIL`）**
   - **問題**: `DIFF_NOTE` 只寫 `「示意：這一卷的「法」那一條對不上……」`，`L51` 與 `L274` 直接將其寫入 `R.diffnote.textContent`，**沒有「現代改編／示意」標示**（同頁 `L46-47` 均有 `<span class="fa-caplabel">現代改編／示意</span>`）。
   - **最小修正建議**: 在 `four-authority.view.mjs:51` 或 `L274` 加上 `<span class="fa-caplabel">現代改編／示意</span>`（或將 `DIFF_NOTE` 前綴改為 `現代改編／示意：`）。

4. **其他 `UNSURE` 項目（`four-authority.scene.mjs:11,22`、`four-authority.data.mjs:9-14,49`、`four-authority.view.mjs:43,49,66`）**
   - `invite`、架子／公告欄標題（僅寫「示意」）、`SOURCE_LABEL`（未附 `story` 欄位標示與定位）、`TRAY_LIMIT`（`L78` 未標 `C01-001-R9-01.limitations`）及 `closing.limits`（`L241` 未附欄位標示）建議一併補齊標籤與出處註記。

---

### E. `rahula`

1. **`runtime/stages/rahula.view.mjs:302` 與 `content/scenes/rahula.scene.mjs:45,51`（`FAIL`）**
   - **問題**: 當處於 `part === "mirror"` 時，`rahula.view.mjs:302` 直接渲染 `「三本身語意的展開次序及事後處置並不逐字相同。」「出家規範的發露程序與現代人際道歉須分開。」` 於 `<p class="rh-note">`，**完全沒有欄位名稱、命題 ID、「登錄摘要，不是經文原句」提示或段落定位**。
   - **比對登錄原文（`scripts/data/claims-registry.mjs:2465-2466` `C05-001-R9-01`）**:
     - `differences`: `「……三本身語意的展開次序及事後處置並不逐字相同。」`
     - `limitations`: `「……出家規範的發露程序與現代人際道歉須分開。」`
   - **最小修正建議**: 在 `L302` 補上出處標註，例如：`登錄摘要（命題 C05-001-R9-01 differences／limitations），不是經文原句｜定位見三本出處卡`。

2. **`content/scenes/rahula.scene.mjs:29-35,42-43,46-50` 與 `runtime/stages/rahula.view.mjs:134,141-147,260-268`（`FAIL`）**
   - **問題**:
     - 所有在 `rahula.view.mjs` 中以 `<blockquote>「...」</blockquote>` 呈現的 `quotes` 與 `claimQuotes`，**皆未加上「登錄摘要，不是經文原句」標示**（雖有 `證據欄 support` / `命題 story 欄（三本摘要）` / `命題差異欄`），且因加上「」引號，容易讓讀者誤以為是經文原句。
     - `L143`、`L144`、`L146`、`L147` 在結語中**缺命題 ID（`C05-001-R9-01`）與各傳承段落定位**；`L262`（`g.step === 4` 時附註的 `E08-MN61` 引文 `「即使戲笑也不故意妄語」`）在顯示 `MA14` 或 `T1442` 水器時出現，**該行僅寫 `（MN 61）` 而無 `MN 61` 定位且無摘要標示**。
   - **比對登錄原文**:
     - `E08-MN61.support` (`evidence-registry.mjs:4449`): `「留少水、瀉盡、倒覆、翻仰；王象護鼻／連鼻也用的比喻；即使戲笑也不故意妄語；照鏡、逐業省察三時。」`
     - `E08-MA14.support` (`evidence-registry.mjs:4482`): `「水器、王象、戲笑妄言警告、鏡喻與三業省察……」`
     - `E08B-T1442.support` (`evidence-registry.mjs:4514`): `「故意指錯路的個別緣起；留少水、瀉盡、傾側、覆地；王象、明鏡及三時三業……」`
     - `C05-001-R9-01.story` (`claims-registry.mjs:2464`): `「佛陀以洗腳後的水器，提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質；再以王象是否護住長鼻，比喻失去誠實約束的危險；以照鏡子反覆省察身、語、意，事前避免不善、進行中停止、事後檢查及防止再犯，也繼續培養善行。」`
     - `C05-001-R9-01.differences` (`claims-registry.mjs:2465`): `「MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地，另有指錯佛陀住處的緣起。……」`
   - **最小修正建議**: 在 `rahula.view.mjs` 的 `playQuote`、`quoteCard` 與 `renderClosing` 每個 `<blockquote>` 的 `<figcaption>` 統一加上「登錄摘要，不是經文原句」、命題／證據 ID 及定位（`cite("E08-MN61")` 等）；在 `L262` 補上 `MN 61:7.10`（或 `E08-MN61` 完整定位）。

3. **`content/scenes/rahula.scene.mjs:19,25` 與 `runtime/stages/rahula.view.mjs:45,50`（`UNSURE`）**
   - `rahula.scene.mjs:19`（`staticFrames[4]`）寫「它留在下方〈經文說的〉：『王象護鼻／連鼻也用的比喻』」，未在該句內明寫該摘要句出自 `E08-MN61`（三本皆有王象譬喻）。
   - `rahula.view.mjs:45` SVG `aria-label` 無「現代改編／示意」；`L50` 寫「現代改編示意：」缺斜線「／」；`L149`（`closing.limits`）未附欄位標示。

---

### F. `view3d` 物件標示

1. **`tests/v2/view3d/harness.html:50,54` — `"一面舊鼓的立體示意：木身、皮面、三根補釘與兩道皮帶"`（`FAIL`）**
   - **問題**:
     - **合併不同傳承**: `harness.html:50` 以 `drumGeometry({ cracks: 5, pegs: 3, hideWraps: 2 })` 在同一面鼓上同時繪出 3 根木楔（`pegs`）與 2 道牛皮纏帶（`hideWraps`），且 `L54` 的物件標籤直接將兩者合寫於同一物件描述中，**既未區分巴利《相應部》SN 20.7（木楔）與漢譯《雜阿含》SA 1258（牛皮），亦未標註任何見證或定位**。
     - **現代標示不足**: 只寫「立體示意」，未標「現代改編／示意」。
   - **比對登錄原文（`scripts/data/claims-registry.mjs:2444` `C02-001-R9-01`；`scripts/data/evidence-registry.mjs:4381,4414`）**:
     - `C02-001-R9-01.differences`: `「巴利《相應部》以木楔修補，最後只剩木楔的組合，故事在舍衛城說出。漢譯《雜阿含》以牛皮包鼓，原有美聲不再，後來皮剝落而只剩聚木；開場在鹿野苑，另強調緣起與修身、戒、心、慧。這些版本特有細節不能合併為共有。」`
     - `E05-SN20.7.support`: `「1.2–1.5 敘述鼓與木楔；……」`
     - `E05-SA1258.support`: `「古鼓裂壞、牛皮修補、聚木；……」`
   - **最小修正建議**: 在 `harness.html` 將古鼓測試拆成兩個獨立分線或僅擇一傳承演示（例如巴利木楔模型 `{ cracks: 5, pegs: 3, hideWraps: 0 }` 標示「現代改編／示意（藝術重建）：依巴利 SN 20.7:1.2–1.5 木楔修補線」；漢譯牛皮模型 `{ cracks: 5, pegs: 0, hideWraps: 2 }` 標示「現代改編／示意（藝術重建）：依漢譯 SA 1258 T02.345b01–08 牛皮修補線」），絕不把兩傳承修補物象疊在同一物件標籤上。

2. **`tests/v2/view3d/harness.html:54` — `"一張草筏的立體示意：五束草以繩捆紮"`（`FAIL`）**
   - **問題**:
     - 登錄 `C00-004-R9-01.story` 僅說「收集草木紮成筏」，**並無「五束草」之數字**，且遺漏「木」（`草木`）；在現代文本中添加經文沒有的具體數字違反不增編細節原則（且 `raft` 單元測試嚴禁現代文案出現數字）。
     - 僅寫「立體示意」，**未標「現代改編／示意」**，且無出處定位。
   - **比對登錄原文（`scripts/data/claims-registry.mjs:2878` `C00-004-R9-01`）**:
     - `story`: `「……接著有人遇到無船無橋的大水，收集草木紮成筏，渡到對岸。……」`
   - **最小修正建議**: 改為「現代改編／示意：以繩捆紮的草木筏模型（參 MN 22:13／MA 200 T01.764b18 筏譬，非歷史重建）」，移除「五束」數字。

3. **`tests/v2/view3d/harness.html:40-42,54`（`pot` 與標題）及 `runtime/view3d/viewer.mjs:190`、`README.md:71`（`FAIL` / `UNSURE`）**
   - **問題**: `harness.html:40-42` 標題僅寫「（示意模型）」，`pot` 標籤寫「一只陶罐的立體示意」（未標「現代改編／示意」，亦未區分是否對應 `rahula` 之「水器」或僅一般器皿模型）；`viewer.mjs:190` 預設值 `"立體物件"` 與 `README.md:71` 範例 `"古鼓：三處裂縫已補木楔"` 亦未帶「現代改編／示意」與出處。
   - **最小修正建議**: 於 `harness.html` 補「現代改編／示意」與對應出處／僅純幾何說明；在 `README.md:71` 範例標示加上「（現代改編／示意，參 SN 20.7）」。
