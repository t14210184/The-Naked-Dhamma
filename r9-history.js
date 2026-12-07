(function installReadingSettings(doc=document){
 const d=doc.documentElement,theme=doc.getElementById("r9-theme"),fonts=[...doc.querySelectorAll("[data-r9-font]")],status=doc.getElementById("r9-theme-status");
 const storageKey="naked-dhamma:reading-settings:v1";let saved={},currentFont="20";
 try{if(/^https?:$/.test(doc.location.protocol))saved=JSON.parse(doc.defaultView.sessionStorage.getItem(storageKey)||"{}")||{}}catch{}
 const setTheme=value=>{d.dataset.theme=value;if(theme)theme.setAttribute("aria-pressed",String(value==="light"));if(status)status.textContent="目前："+(value==="light"?"淺色":"深色")+"主題"};
 const setFont=value=>{if(!["20","24","28"].includes(value))return;currentFont=value;d.style.setProperty("--base",value+"px");d.dataset.fontScale=Number(value)>=22?"large":"normal";for(const b of fonts)b.setAttribute("aria-pressed",String(b.dataset.r9Font===value))};
 const save=()=>{try{if(/^https?:$/.test(doc.location.protocol))doc.defaultView.sessionStorage.setItem(storageKey,JSON.stringify({theme:d.dataset.theme,font:currentFont}))}catch{}};
 setTheme(saved.theme==="light"||saved.theme==="dark"?saved.theme:(d.dataset.theme==="light"?"light":"dark"));setFont(["20","24","28"].includes(saved.font)?saved.font:"20");
 if(theme)theme.addEventListener("click",()=>{setTheme(d.dataset.theme==="dark"?"light":"dark");save()});
 for(const b of fonts)b.addEventListener("click",()=>{setFont(b.dataset.r9Font);save()});
})();
(function installTopicFinder(doc=document){
 const input=doc.getElementById("r9-topic-search"),clear=doc.getElementById("r9-topic-search-clear"),status=doc.getElementById("r9-topic-search-status"),nav=doc.querySelector('#r9-topics nav[aria-label="\u5168\u90e8\u95b1\u8b80\u4e3b\u984c"]');
 if(!input||!clear||!status||!nav)return;
 // Search hints for existing routes only: descriptive synonyms and explicitly cited source numbers, not new doctrinal claims or a full-text corpus.
 const hints={
  "./index.html#arrow-story":["\u672a\u7b54\u554f\u984c \u7121\u8a18 \u5341\u554f","mn63 ma221"],
  "./index.html#raft-story":["\u86c7\u55bb \u7b4f\u55bb \u6728\u7b4f \u904e\u6cb3 \u57f7\u53d6","mn22 ma200"],
  "./index.html#footprints":["\u5927\u8c61\u8173\u5370 \u5c0f\u8c61\u8de1\u55bb","mn27 ma146"],
  "./index.html#elephant":["\u76f2\u4eba\u6478\u8c61 \u898b\u89e3\u4e4b\u722d","ud6.4 da30"],
  "./index.html#salt":["\u9e7d\u6c34 \u9e7d\u584a \u696d\u5831 \u679c\u5831","an3.100 ma11"],
  "./index.html#four":["\u5584\u60e1\u696d\u5831 \u884c\u70ba\u8207\u679c\u5831","mn136 ma171"],
  "./index.html#seven":["\u4eba\u751f\u5dee\u7570 \u9577\u58fd \u77ed\u58fd \u591a\u75c5 \u8ca7\u5bcc \u696d\u5831","mn135 ma170"],
  "./index.html#ten":["\u5341\u5584 \u5341\u4e0d\u5584 \u8eab\u53e3\u610f \u6e05\u6de8","an10.176 mn41"],
  "./merit.html#story":["\u96a8\u85cd\u7d93 \u5e03\u65bd\u529f\u5fb7 \u4f9b\u990a \u7121\u5e38","an9.20 ma155"],
  "./merit.html#metta":["\u6148\u611b \u6148\u5fc3\u4fee\u7fd2 \u5168\u9ad4\u773e\u751f","sn20.4 sa1253"],
  "./merit.html#robe":["\u5927\u611b\u9053 \u77bf\u66c7\u5f4c \u65bd\u8863 \u50e7\u773e","mn142 ma180"],
  "./merit.html#monopoly":["\u963b\u7919\u5e03\u65bd \u4f9b\u990a","an3.57 sa95"],
  "./merit.html#ancestors":["\u4ea1\u89aa \u53bb\u4e16\u89aa\u65cf \u4ea1\u8005","an10.177 sa1041"],
  "./merit.html#king":["\u6ce2\u65af\u533f\u738b \u5e03\u65bd\u679c\u76ca","sn3.24 sa1145"],
  "./merit.html#myths":["\u696d\u5831 \u75c5\u75db \u82e6\u53d7 \u610f\u5716","sn36.21 an6.63"],
  "./history.html#four":["\u56db\u5927\u6559\u6cd5 \u56db\u5927\u6559\u8aaa","dn16 an4.180 da2"],
  "./history.html#drum":["\u6728\u6954 \u53e4\u9f13 \u4fee\u88dc","sn20.7 sa1258"],
  "./history.html#teacher":["\u8003\u5bdf\u8001\u5e2b \u8abf\u67e5\u5c0e\u5e2b","mn47 ma186"],
  "./history.html#kalama":["\u4f3d\u85cd\u7d93 \u8caa\u778b\u7661 \u8caa\u55d4\u75f4 \u56db\u5b89\u7a69","an3.65 ma16"],
  "./history.html#rahula":["\u5984\u8a9e \u8aaa\u8b0a \u53cd\u7701 \u660e\u93e1","mn61 ma14"],
  "./history.html#eight-thoughts":["\u516b\u5927\u4eba\u5ff5 \u5c11\u6b32 \u77e5\u8db3","an8.30 ma74"],
  "./history.html#four-truths":["\u82e6\u96c6\u6ec5\u9053 \u521d\u8f49\u6cd5\u8f2a \u9e7f\u91ce\u82d1 \u4e09\u8f49\u5341\u4e8c\u884c","sn56.11 sa379"],
  "./history.html#five-aggregates":["\u7121\u6211 \u975e\u6211 \u7121\u5e38 \u4e94\u9670 \u8272\u53d7\u60f3\u884c\u8b58","sn22.59 sa34"],
  "./history.html#dependent-origination":["\u5341\u4e8c\u56e0\u7de3 \u5341\u4e8c\u652f \u7121\u660e \u8001\u6b7b \u6b64\u6709\u6545\u5f7c\u6709","sn12.2 sa298 sa296 sa299"],
  "./history.html#eightfold-path":["\u516b\u652f\u6b63\u9053 \u6b63\u898b \u6b63\u601d\u60df \u6b63\u8a9e \u6b63\u696d \u6b63\u547d \u6b63\u7cbe\u9032 \u6b63\u5ff5 \u6b63\u5b9a","sn45.8 sa783 sa784 ma189"],
  "./history.html#successor-c00-025-r9-01":["\u5584\u77e5\u8b58 \u5584\u53cb \u534a\u68b5\u884c","sn45.2 sa768 sa726"],
  "./history.html#mindfulness-four":["\u5ff5\u8655 \u6b63\u5ff5 \u8eab\u53d7\u5fc3\u6cd5 \u547c\u5438 \u89c0\u5bdf\u611f\u53d7","mn10 ma98"],
  "./history.html#jhana-similes":["\u521d\u79aa \u4e8c\u79aa \u4e09\u79aa \u56db\u79aa \u79aa\u5b9a \u5c0b\u4f3a","mn39 ma98 dn33 da9"],
  "./history.html#sense-middle":["\u4e16\u9593\u7a7a \u7a7a\u6027 \u6211\u6240 \u516d\u8655 \u516d\u6839 \u4e2d\u9053 \u6709\u7121 \u6b63\u898b","sn35.85 sa232 sn12.15 sa301"],
  "./history.html#quest-trail":["\u8056\u6c42\u7d93 \u7f85\u6469\u7d93 \u6c42\u9053 \u5169\u4f4d\u8001\u5e2b","mn26 ma204"],
  "./history.html#two-arrows":["\u4e8c\u7bad \u82e6\u53d7 \u5fc3\u82e6 \u8eab\u9ad4\u75bc\u75db \u611f\u53d7","sn36.6 sa470"],
  "./history.html#leaks-workbench":["\u8af8\u6f0f \u7169\u60f1 \u5982\u7406\u4f5c\u610f \u4e03\u89ba\u652f","mn2"],
  "./history.html#patience-workshop":["\u751f\u6c23 \u778b\u605a \u55d4\u605a \u4e0d\u778b \u5fcd\u8010 \u8a00\u8a9e \u885d\u7a81","mn21 ma193"],
  "./history.html#china":["\u516d\u65b9 \u5584\u751f\u7d93 \u89aa\u5b50 \u592b\u59bb \u670b\u53cb \u5e2b\u751f \u4eba\u969b\u95dc\u4fc2","dn31 da16 ma135"],
 };
 const normalize=value=>value.normalize("NFKC").toLowerCase();
 const groups=[...nav.children].map(node=>({node,links:[...node.querySelectorAll("a")].map(a=>{const [words,codes]=hints[a.getAttribute("href")]||["",""];return {a,key:normalize(node.querySelector("h3").textContent+" "+a.textContent+" "+words),codes:new Set(codes.split(" ").filter(Boolean))}})}));
 const number=/^(?:dn|mn|sn|an|ma|sa|da|ud)\d+(?:\.\d+)?$/;
 input.placeholder="\u4f8b\u5982\uff1a\u7121\u6211\u3001\u82e6\u96c6\u6ec5\u9053\u3001MN 26";
 function update(){
  const terms=normalize(input.value).replace(/\b(dn|mn|sn|an|ma|sa|da|ud)\s+(?=\d)/g,"$1").replace(/(\d)\s*\.\s*(?=\d)/g,"$1.").replace(/[\u3001,;]+/g," ").trim().split(/\s+/).filter(Boolean);
  let count=0;
  for(const group of groups){let visible=0;for(const {a,key,codes} of group.links){const show=terms.every(t=>number.test(t)?codes.has(t):key.includes(t));a.hidden=!show;if(show)visible++}group.node.hidden=visible===0;count+=visible}
  status.textContent=terms.length?(count?"\u627e\u5230 "+count+" \u500b\u4e3b\u984c\u3002":"\u6c92\u6709\u7b26\u5408\u7684\u4e3b\u984c\uff0c\u8a66\u8a66\u8f03\u77ed\u7684\u95dc\u9375\u5b57\u3002"):"\u9078\u64c7\u60f3\u8b80\u7684\u4e3b\u984c\uff0c\u4e5f\u53ef\u4ee5\u76f4\u63a5\u641c\u5c0b\u3002";
  status.textContent+="\u641c\u5c0b\u6a19\u984c\u3001\u5e38\u7528\u8a5e\u53ca\u90e8\u5206\u7d93\u865f\uff0c\u4e0d\u662f\u5168\u6587\u641c\u5c0b\u3002";
  clear.disabled=!input.value;
 }
 function reset(){input.value="";update();input.focus()}
 input.addEventListener("input",update);clear.addEventListener("click",reset);input.addEventListener("keydown",event=>{if(event.key==="Escape"&&input.value){event.preventDefault();reset()}});update();
})();
document.documentElement.dataset.r9ReadingReady="true";
if(document.body.dataset.r9Mode==="stories"){
(function installFourDesk(cases,makeModel){
 const root=document.getElementById("four");if(!root||!root.querySelector("#s01-desk"))return;
 const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],model=makeModel(cases);
 const label={align:"相應：可收錄有限白話",conflict:"相違：不傳播這張紙條",insufficient:"資料不足：暫存待查",believe:"未核實：直接相信",reject:"未核實：直接斥回","":"尚未裁決"};
 const paper=$("#s01-slip-card"),desk=$("#s01-desk"),out=$("#s01-judge-out");
 function render(message){
  const {context,visitor,records,current,complete}=model.snapshot(),c=cases.find(x=>x.id===visitor);
  for(const b of all("[data-s01ctx]"))b.setAttribute("aria-pressed",String(b.dataset.s01ctx===context));
  for(const b of all("[data-visitor]")){b.setAttribute("aria-pressed",String(b.dataset.visitor===visitor));const item=cases.find(x=>x.id===b.dataset.visitor);b.querySelector("strong").textContent=item[context];b.querySelector("small").textContent=records[context][item.id].valid?"已完成有效查驗":"尚未完成";}
  $("#s01-scene-kind").textContent=context==="canon"?"古代轉述情境的現代操作模擬（不是四位來客的歷史實錄）":"現代群組傳聞（虛構）";
  $("#s01-stage-badge").textContent="目前來客："+c[context];
  $("#s01-slip-text").textContent="待查紙條："+c.claim;
  // The same paper moves between the arrival slot and the check desk; buttons remain keyboard/touch alternatives.
  const dest=current.captured?desk:$("#s01-arrival");if(paper.parentNode!==dest)dest.append(paper);
  $("#s01-desk-stamp").textContent=current.captured?"已收進查證桌":"尚未把紙條送進查證桌";
  for(const b of all("[data-s01-source]")){b.disabled=!current.captured;b.setAttribute("aria-pressed",String(current[b.dataset.s01Source]));}
  for(const kind of ["pali","han"]){const panel=$("#s01-"+kind+"-panel"),r=c[kind];panel.hidden=!current[kind];panel.querySelector("h4").textContent=r.locator;panel.querySelector("[data-four-quote]").textContent=r.quote;panel.querySelector("[data-four-body]").textContent=r.body;panel.querySelector("a").href=r.url;}
  for(const b of all("[data-s01judge]")){b.disabled=!(current.captured&&current.pali&&current.han);b.setAttribute("aria-pressed",String(b.dataset.s01judge===current.outcome));}
  for(const b of all("[data-vaction]"))b.setAttribute("aria-pressed",String(b.dataset.vaction===current.outcome||b.dataset.vaction==="check"&&current.captured));
  $("#s01-progress").textContent="有效查驗："+Object.values(records[context]).filter(s=>s.valid).length+"／4；古代模擬與現代案例分開，不跨情境計算。";
  for(const slot of all("[data-s01-record]")){const item=cases.find(x=>x.id===slot.dataset.s01Record),r=records[context][item.id];slot.querySelector("strong").textContent=item[context];slot.querySelector("p").textContent=r.outcome?(r.valid?label[r.outcome]+"。"+item.reason:"未核實草稿，需重查："+label[r.outcome]):"尚未歸檔。";slot.dataset.status=r.valid?r.outcome:"pending";}
  const done=$("#r9-completion-s01");done.dataset.completed=String(complete);done.textContent=complete?"已完成本情境四類來源的查驗紀錄；可改答或切換情境。":"尚未完成本情境四類來源的有效查驗。";
  out.textContent=message|| (current.outcome?(current.valid?"已歸檔："+c.reason:"未核實，可重新查驗。"):"先送紙條到桌上，再打開兩份不同傳承的正文。");
 }
 const capture=()=>{model.capture();render("紙條已移入查證桌；請分別開啟巴利與漢譯正文。");};
 for(const b of all("[data-s01ctx]"))b.addEventListener("click",()=>{model.switchContext(b.dataset.s01ctx);render();});
 for(const b of all("[data-visitor]"))b.addEventListener("click",()=>{model.chooseVisitor(b.dataset.visitor);render();});
 for(const b of all("[data-vaction]"))b.addEventListener("click",()=>{if(b.dataset.vaction==="check")capture();else {model.shortcut(b.dataset.vaction);render("只憑身分就下判斷，紙條仍未核實；可移回查證桌修正。");}});
 for(const b of all("[data-s01-source]"))b.addEventListener("click",()=>{if(model.inspect(b.dataset.s01Source))render("已開啟正文資料；請比較實際文字，兩份都開啟後才能歸檔。");});
 for(const b of all("[data-s01judge]"))b.addEventListener("click",()=>{if(model.decide(b.dataset.s01judge)){const {current,visitor}=model.snapshot();render((current.valid?"已歸檔：":"仍未核實，對照理由後可改答：")+cases.find(c=>c.id===visitor).reason);}});
 let dragging=false;paper.addEventListener("dragstart",ev=>{dragging=true;ev.dataTransfer?.setData("text/plain","s01-local-paper");});paper.addEventListener("dragend",()=>{dragging=false;});
 desk.addEventListener("dragover",ev=>{if(dragging)ev.preventDefault();});desk.addEventListener("drop",ev=>{if(dragging){ev.preventDefault();dragging=false;capture();}});
 $("#s01-reset").addEventListener("click",()=>{model.reset();render("兩個情境已重設。");});
 render();
})([{"id":"v1","canon":"聲稱親聞佛說","modern":"自稱到場聽見講座","claim":"聽到受法轉述，不應先讚同或斥責，應查驗經律。","expected":"align","reason":"兩本正文共同保存不先褒貶、記清轉述、核對經律的程序；漢譯另列法。可以收錄這個有限白話重點，不標成逐字佛說。","pali":{"locator":"DN 16:4.8.1–13","quote":"neva abhinanditabbaṁ nappaṭikkositabbaṁ ... sutte osāretabbāni, vinaye sandassetabbāni.","body":"聲稱親聞佛陀。不先讚同或斥責，記清文字，查對經、律；相違則捨棄，相應則認作正確受持。","url":"https://suttacentral.net/dn16/pli/ms#4.8.4"},"han":{"locator":"DA 2 T01.17c03–14","quote":"不應不信，亦不應毀，當於諸經推其虛實，依律、依法究其本末。","body":"聲稱躬從佛聞，仍查諸經、律、法；相違捐捨，相應受持廣說。","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c03"},"sameTransmission":{"locator":"AN 4.180:2–3","quote":"sammukhā metaṁ, āvuso, bhagavato sutaṁ","body":"同巴利傳承，第一類分述相違與相應。","url":"https://suttacentral.net/an4.180/pli/ms#2.2"}},{"id":"v2","canon":"來自有長老的僧團","modern":"整個讀書會背書","claim":"只要整個僧團一致背書，便不用再查經律。","expected":"conflict","reason":"DN 16:4.9 與 DA 2 T01.17c14–26 對僧團轉述仍要求查驗，與紙條明確相反。不能據身分就採信。","pali":{"locator":"DN 16:4.9.1–14","quote":"saṅgho viharati sathero sapāmokkho ... sutte osāretabbāni, vinaye sandassetabbāni.","body":"聲稱親聞有長老與領導者的僧團，仍須完整查對經、律，不能因團體背書跳過。","url":"https://suttacentral.net/dn16/pli/ms#4.9.2"},"han":{"locator":"DA 2 T01.17c14–26","quote":"和合眾僧、多聞耆舊 ... 當於諸經推其虛實，依法、依律究其本末。","body":"聲稱親聞和合眾僧及多聞耆舊，仍須核對經、法、律。","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c14"},"sameTransmission":{"locator":"AN 4.180:4–5","quote":"saṅgho viharati sathero sapāmokkho","body":"同巴利傳承，第二類分述僧團轉述的相違與相應。","url":"https://suttacentral.net/an4.180/pli/ms#4.2"}},{"id":"v3","canon":"多位通達法與律者","modern":"多位資深版主推薦","claim":"所有傳本都逐字只列經、律兩個判準，第三類也都明稱長老。","expected":"conflict","reason":"巴利第三類明稱多位長老，列經與律；DA 2 T01.17c26–18a09 稱眾多持法、持律、持律儀比丘，另列法。不可抹去異文。","pali":{"locator":"DN 16:4.10.1–15","quote":"sambahulā therā bhikkhū ... dhammadharā vinayadharā mātikādharā.","body":"聲稱親聞多位長老，通達法、律及本母等；本段以省略句承接查驗，仍分相違及相應的處置。","url":"https://suttacentral.net/dn16/pli/ms#4.10.2"},"han":{"locator":"DA 2 T01.17c26–18a09","quote":"眾多比丘持法、持律、持律儀者 ... 當於諸經推其虛實，依法、依律究其本末。","body":"稱眾多持法、持律、持律儀比丘，不明稱長老；仍核對經、法、律。","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c26"},"sameTransmission":{"locator":"AN 4.180:6–7","quote":"sambahulā therā bhikkhū","body":"同巴利傳承，第三類分述多位長老轉述的相違與相應。","url":"https://suttacentral.net/an4.180/pli/ms#6.2"}},{"id":"v4","canon":"一位通達法與律者","modern":"單一知名講者","claim":"有一張沒有經名、段落或完整句子的截圖，據說是佛陀逐字原話。","expected":"insufficient","reason":"這兩份正文支持查驗程序，但這張假想截圖缺全文與出處，不能判定具體語句是否相符或是否逐字佛說。暫存是現代史料查證補充。","pali":{"locator":"DN 16:4.11.1–15","quote":"eko thero bhikkhu ... dhammadharo vinayadharo mātikādharo.","body":"聲稱親聞一位長老，仍不先讚同或斥責，查對經、律，再依相應或不相應處置。","url":"https://suttacentral.net/dn16/pli/ms#4.11.2"},"han":{"locator":"DA 2 T01.18a09–22","quote":"一比丘持法、持律、持律儀者 ... 當於諸經推其虛實，依法、依律究其本末。","body":"稱一位持法、持律、持律儀比丘，仍核對經、法、律；相違捐捨，相應受持。","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0018a09"},"sameTransmission":{"locator":"AN 4.180:8–9","quote":"eko thero bhikkhu","body":"同巴利傳承，第四類分述一位長老轉述的相違與相應。","url":"https://suttacentral.net/an4.180/pli/ms#8.2"}}],function makeFourDeskModel(cases){
 const fresh=()=>Object.fromEntries(cases.map(c=>[c.id,{captured:false,pali:false,han:false,outcome:"",valid:false}]));
 let context="canon",visitor=cases[0].id,records={canon:fresh(),modern:fresh()};
 const current=()=>records[context][visitor];
 const model={
  switchContext(k){if(!Object.hasOwn(records,k))return false;context=k;return true;},
  chooseVisitor(k){if(!Object.hasOwn(records[context],k))return false;visitor=k;return true;},
  capture(){const s=current();s.captured=true;s.outcome="";s.valid=false;return true;},
  inspect(k){const s=current();if(!s.captured||!["pali","han"].includes(k))return false;s[k]=true;return true;},
  shortcut(k){if(!["believe","reject"].includes(k))return false;Object.assign(current(),{captured:false,pali:false,han:false,outcome:k,valid:false});return true;},
  decide(k){const s=current();if(!["align","conflict","insufficient"].includes(k)||!s.captured||!s.pali||!s.han)return false;s.outcome=k;s.valid=k===cases.find(c=>c.id===visitor).expected;return true;},
  reset(){records={canon:fresh(),modern:fresh()};context="canon";visitor=cases[0].id;},
  snapshot(){return {context,visitor,records:JSON.parse(JSON.stringify(records)),current:{...current()},complete:Object.values(records[context]).every(s=>s.valid)};}
 };return model;
});

(() => {
 const root=document.getElementById("drum");if(!root)return;const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];
 function clearCompletion(){const x=$("#r9-completion-s02");if(x){x.dataset.completed="false";x.textContent="還沒完成比較及展牌修復，可以重新操作。";}}
 function recordSkill(dim,key,clue){if(dim!=="text"||key!=="s02"||clue!=="s02-drum")throw Error("Unexpected S02 skill");const x=$("#r9-completion-s02");x.dataset.completed="true";x.textContent="已完成兩種修鼓及三張展牌；可以重設再探索。";}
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
      if(ready&&!panel.hidden)return;
      reset();active=cases.map((c,i)=>{
        const card=document.createElement("div");card.className="r83-snapshot-card";
        const h=document.createElement("label");h.htmlFor=id+"-"+i;h.textContent=c.prompt;
        const material=document.createElement("p");material.textContent=c.material;
        const select=document.createElement("select");select.id=id+"-"+i;select.style.maxWidth="100%";
        const blank=document.createElement("option");blank.value="";blank.textContent="選擇可支持的解讀";select.append(blank);
        for(const [value,label] of c.options){const option=document.createElement("option");option.value=value;option.textContent=label;select.append(option);}
        const result=document.createElement("p");result.className="small";result.id=id+"-"+i+"-result";
        select.addEventListener("change",()=>{clearCompletion();for(const a of active)a.result.textContent="";feedback.textContent="";submit.disabled=active.some(a=>!a.select.value);});
        card.append(h,material,select,result);cards.append(card);
        return {c,select,result};
      });ready=true;panel.hidden=false;submit.disabled=true;
    }
    submit.addEventListener("click",()=>{
      if(!ready||panel.hidden||!active.length||active.some(a=>!a.select.value))return;
      let correct=0;
      for(const {c,select,result} of active){const ok=select.value===c.answer;if(ok)correct++;result.textContent=(ok?"已修復：":"仍待修正：")+c.why;}
      if(correct!==active.length){clearCompletion();feedback.textContent="已修復 "+correct+"／"+active.length+" 塊展牌；請依證據界線重新配對。";return;}
      feedback.textContent="展牌修復完成："+correct+"／"+active.length+"，保留各份史料的支持範圍。";onSolved();
    });
    panel.append(heading,description,cards,submit,feedback);anchor?.after(panel);reset();return {show,reset};
  }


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
        ? "故事 A（木楔）：模擬每次破損補入木楔，原有鼓面板逐漸不見。"
        : "故事 B（牛皮）：裂開後以牛皮纏補，經文說原來的好聲音消失了。";
      if (pali) {
        status.textContent = step ? ("已經塞入第 " + step + "／5 塊新木片。" + (step === 5 ? "整面鼓幾乎找不回原本那塊木頭，只剩一排木片補丁了！" : "看得出原鼓木色正一塊塊消失。")) : "還沒有動手修補，原木鼓身看得到一條裂痕。";
      } else {
        status.textContent = step === 0 ? "剛拿到鼓（這版說本來敲一聲可以傳幾十里遠！）。"
          : (step === 1 ? "步驟 1／2：用牛皮把鼓面緊緊纏補一圈，雖然補起來了，美妙響聲卻再也回不來。" : "步驟 2／2：日子一久牛皮整片脫落爛掉，地上只剩下碎掉的木堆！");
      }
    }
    function resetComparison() { repair?.reset(); clearCompletion(); compareDrums(); }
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
        compareNote.textContent = "一面慢慢換掉木片，另一面用牛皮修補後又脫落。兩個譬喻的敘事細節不同，不能把它們拼成一段原文；共同的警示是：忽略甚深、與空相應的教法，偏好華美文辭，可能使原有教法消失。";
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


})();

(() => {
 const root=document.getElementById("teacher");if(!root)return;
 const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];
 function clearCompletion(){const x=$("#r9-completion-s03");x.dataset.completed="false";x.textContent="尚未完成有效三期筆記與有限背書。";const poster=$("#s03-poster-text");if(poster)poster.textContent="尚未送出有效背書；請完成或重新比較三期筆記。";}
 function recordSkill(dim,key,clue){if(dim!=="check"||key!=="s03"||clue!=="s03-observe")throw Error("Unexpected S03 skill");const x=$("#r9-completion-s03");x.dataset.completed="true";x.textContent="已根據三期紀錄修正海報；不是對覺悟程度的認證。";}
   // S03: Teacher Diary Across 3 Timepoints + Visible vs Hearsay vs Blackbox Separation
  (() => {
    const pages = {
      early: {
        badge: "📅 第一頁｜剛認識前兩週",
        title: "看起來簡單樸素、講課也很清楚",
        metrics: "👀 看得到的：每天穿很樸素、說話輕聲細語。<br>❓ 還看不到的：沒看過他生氣、遇到錢或被人批評會怎麼樣。",
        visLog: "目前顯示第一期：樣本仍太短；歸檔數另見筆記簿。",
        hearsayLog: "群眾聽聞：「大家都稱讚新來的法師很有學問。」",
        quote: "「才相處兩個禮拜，課講得很順，可是他平常真的都這樣嗎？」"
      },
      famous: {
        badge: "📅 第二頁｜紅起來捐款變多之後",
        title: "人前很溫和，私下對問問題的人發火",
        metrics: "👀 看得到的：舞台上還是笑咪咪，但私下被看到責罵發問的學生、開口要求高額捐款。<br>⚖️ 線索改變了：前面好印象不代表後面不用看！",
        visLog: "目前顯示第二期：面對名利出現言行落差，應列入記錄。",
        hearsayLog: "名氣傳聞：「粉絲說那些被罵的人都是福報不夠。」（不可當成事實！）",
        quote: "「奇怪，有錢跟名氣進來之後，怎麼跟兩個禮拜前不太一樣？」"
      },
      critic: {
        badge: "📅 第三頁｜被人公開抓出引用錯誤時",
        title: "坦白承認講錯了並向對方說謝謝",
        metrics: "👀 看得到的：沒生氣、沒叫粉絲去罵人，當場認錯修正。<br>🔍 還是記得分寸：這只能證明他願意改錯，依然不能猜測他心裡有沒有完全開悟。",
        visLog: "目前顯示第三期：看見一次認錯修正，不能推定今後永無過失。",
        hearsayLog: "外頭傳聞仍兩極，此時應以長期直接言行記錄為準、不憑單方流言判生死。",
        quote: "「他被挑毛病的時候能這麼平靜道歉，這部分滿值得敬佩，不過還是繼續觀察最穩妥。」"
      }
    };
    let cur = "early";
    const diary = new Map();
    let compared=false;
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
    const selectStage = key => {
      if(!Object.hasOwn(pages,key))return;
      cur=key;
      allNodes("[data-tjudge]").forEach(x => x.setAttribute("aria-pressed", "false"));
      if (jOut) jOut.textContent = "翻到這一頁了，點下面按鈕記錄你現在對「可見行為」的判斷！";
      renderS();renderDiary();
    };
    allNodes("[data-tstage]").forEach(b=>b.addEventListener("click",()=>selectStage(b.dataset.tstage)));
    allNodes("[data-tjudge]").forEach(b => b.addEventListener("click", () => {
      allNodes("[data-tjudge]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const j = b.dataset.tjudge;
      $("#s03-box-visible")?.classList.toggle("is-active", j !== "mind");
      $("#s03-box-blackbox")?.classList.toggle("is-active", j === "mind");
      if (!jOut) return;
      if (j === "mind") {
        jOut.dataset.tone = "rethink";
        jOut.textContent = "再看看另一個可能｜超過我們能看得到的範圍囉！人的內心境界不是看表面幾件事就能打開黑盒斷言的。";
        clearCompletion();
      } else if (j === "insufficient") {
        jOut.dataset.tone = "good";
        jOut.textContent = cur === "early"
          ? "✨ 找到重要線索｜很準！相處才兩週資料太少，故事裡本來就說要長時間慢慢觀察才算數。"
          : "✨ 找到重要線索｜很公道！當線索還不夠時，留下觀察記錄而不亂下定論最誠實。";
        // A single judgment is not a completed multi-period observation.
      } else {
        jOut.dataset.tone = "good";
        jOut.textContent = cur === "famous"
          ? "✨ 找到重要線索｜記下這些實際看得到的行為：成名後出現要求高額捐款與責罵的可見行為；其內心動機仍待澄清。"
          : "✨ 找到重要線索｜你看得很仔細！記下看得到的言行、又不斷言人家的心靈境界，就是最踏實的態度。";
        // A single judgment is not a completed multi-period observation.
      }
    }));
    $("#s03-reset")?.addEventListener("click", () => {
      cur = "early"; diary.clear(); choices.clear(); compared=false; clearCompletion(); renderDiary();
      allNodes("[data-tjudge]").forEach(x => x.setAttribute("aria-pressed", "false"));
      $("#s03-box-visible")?.classList.add("is-active");
      $("#s03-box-blackbox")?.classList.remove("is-active");
      if (jOut) jOut.textContent = "筆記本重設完成，從第一頁重新翻起。";
      renderS();
    });
    const diaryPanel = document.createElement("div");
    diaryPanel.className = "r83-workbench js-only";
    diaryPanel.innerHTML = '<strong>三期觀察筆記簿</strong><p>你是受邀協助社區挑選老師的讀者。三頁是虛構日記，不是佛世紀錄。先將每張材料分入正確抽屜，再決定是否推薦。</p><div id="s03-sort-cards"></div><div class="r83-controls"><button type="button" id="s03-diary-save">歸檔這頁材料</button><button type="button" id="s03-diary-next" disabled>下一期未歸檔紀錄</button></div><details id="s03-archive-list" class="story-subbox"><summary id="s03-archive-count">已歸檔筆記（0／3）</summary><div id="s03-diary-list" class="r83-order-list"></div></details><button type="button" id="s03-diary-review" disabled>比較三期觀察</button><div id="s03-followup" hidden><p><strong>社區要你立刻在海報上替老師背書，你如何回覆？</strong></p><div class="controls" role="group" aria-label="後續決策"><button type="button" data-s03-followup="certify">最後一次道歉了，替他保證已完全覺悟</button><button type="button" data-s03-followup="bounded">列出已見言行，要求澄清矛盾並持續觀察</button></div></div><p id="s03-diary-status" role="status"></p><div class="card-box" id="s03-poster"><h3>社區海報預覽</h3><p id="s03-poster-text" role="status">尚未送出任何背書。先完成三期筆記。</p></div>';
    $("#s03-quick-check")?.before(diaryPanel);
    const dList=diaryPanel.querySelector("#s03-diary-list"),dStatus=diaryPanel.querySelector("#s03-diary-status"),dReview=diaryPanel.querySelector("#s03-diary-review"),sortCards=diaryPanel.querySelector("#s03-sort-cards"),followup=diaryPanel.querySelector("#s03-followup");
    const categories={visible:"直接觀察",hearsay:"他人轉述",mind:"超出證據的內心推論"};
    const dNext=diaryPanel.querySelector("#s03-diary-next"),archiveList=diaryPanel.querySelector("#s03-archive-list"),archiveCount=diaryPanel.querySelector("#s03-archive-count");
    function nextUnread(){const keys=Object.keys(pages),i=keys.indexOf(cur);return keys.slice(i+1).concat(keys.slice(0,i)).find(k=>!diary.has(k));}
    dNext.addEventListener("click",()=>{const next=nextUnread();if(!diary.has(cur)||!next)return;selectStage(next);bEl.focus();});
    function renderDiary(){
      followup.hidden=!compared||diary.size!==3;
      sortCards.replaceChildren(...observations[cur].map(([kind,statement],i)=>{
        const row=document.createElement("div");row.className="r83-snapshot-card";
        const label=document.createElement("label"),sel=document.createElement("select");
        const p=document.createElement("p");p.textContent=statement;
        label.htmlFor="s03-sort-"+i;label.textContent="材料 "+(i+1)+" 的類別";
        sel.id=label.htmlFor;sel.dataset.s03Sort=String(i);
        sel.append(new Option("尚未分類",""),...Object.entries(categories).map(([key,value])=>new Option(value,key)));
        const saved=choices.get(cur)||[];sel.value=saved[i]||"";
        sel.addEventListener("change",()=>{const values=choices.get(cur)||["","",""];if(values[i]===sel.value)return;values[i]=sel.value;choices.set(cur,values);compared=false;clearCompletion();if(diary.has(cur)){diary.delete(cur);renderDiary();sortCards.querySelector("#s03-sort-"+i)?.focus();}});
        row.append(p,label,sel);return row;
      }));
      dList.replaceChildren(...Object.keys(pages).map(k=>{
        const entry=document.createElement("div");entry.className="r83-snapshot-card";
        const heading=document.createElement("strong");heading.textContent=pages[k].badge;entry.append(heading);
        const detail=document.createElement("p");detail.textContent=diary.get(k)||"尚未歸檔";entry.append(detail);return entry;
      }));
      dReview.disabled=diary.size!==3;dNext.disabled=!diary.has(cur)||!nextUnread();archiveCount.textContent="已歸檔筆記（"+diary.size+"／3）";
      dStatus.textContent=compared?"已比較三期；可以重讀筆記，或修訂海報。":"已收錄 "+diary.size+"／3 期；傳聞不計為直接觀察。";
    }
    diaryPanel.querySelector("#s03-diary-save").addEventListener("click",()=>{
      const expected=observations[cur],actual=choices.get(cur)||[];
      const errors=expected.flatMap(([kind],i)=>actual[i]===kind?[]:[i+1]);
      if(errors.length){dStatus.textContent="材料 "+errors.join("、")+" 尚未分對。直接看到的行為、他人說法、對內心的推論，是三種不同的資料。";return;}
      diary.set(cur,expected.find(x=>x[0]==="visible")[1]);renderDiary();
    });
    dReview.addEventListener("click",()=>{
      if(diary.size!==3)return;
      compared=true;archiveList.open=true;followup.hidden=false;
      dStatus.textContent="已比對三期：良好初印象、後來可見的失當言行、以及認錯修正都應保留。社區正在等你的後續決策。";
    });
    for(const b of followup.querySelectorAll("[data-s03-followup]"))b.addEventListener("click",()=>{
      if(diary.size!==3||followup.hidden)return;
      if(b.dataset.s03Followup!=="bounded"){
        clearCompletion();$("#s03-poster-text").textContent="模擬未核准草稿：本社區保證老師已完全覺悟。警告：此保證超出資料，可能誤導其他人。請改寫。";dStatus.textContent="假設後果：海報上的保證超出所知範圍，其他人可能把你的觀察誤認成覺悟認證。仍可修正回覆。";return;
      }
      dStatus.textContent="已比對三期並修正回覆：社區能看見名利前後的矛盾、認錯事實及尚待觀察處。這不保證老師已覺悟。依 MN 47:2.1、7.3–10.8 的觀察方向改編（另見 MA 186）。";
      $("#s03-poster-text").textContent="模擬修正版：曾觀察老師教課溫和，後見責罵與要求高額捐款，也見一次承認引文錯誤。請澄清矛盾並繼續觀察；我們不保證其覺悟程度。";recordSkill("check","s03","s03-observe");
    });
    renderDiary();
    renderS();
  })();


})();

(function installKalama(cases,worlds,doc=document){
 const root=doc.getElementById("kalama");if(!root)return;
 const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 let current=0,world=0,records=new Map(),manualRecords=new Map(),previousDispatches=new Map();
 const manualCase=$("#s04-manual-case"),manualResult=$("#s04-manual-result"),evidenceText=$("#s04-manual-evidence-text");
 for(const node of [manualCase,manualResult,evidenceText])node.tabIndex=-1;
 const manualTabs=doc.createElement("div");manualTabs.className="controls";manualTabs.setAttribute("role","group");manualTabs.setAttribute("aria-label","切換自己分配的情境");
 for(const [id,label] of cases){const button=doc.createElement("button");button.type="button";button.dataset.s04ManualChoice=id;button.textContent=label;button.addEventListener("click",()=>{current=cases.findIndex(c=>c[0]===id);paint()});manualTabs.append(button)}
 manualCase.before(manualTabs);
 const prior=doc.createElement("p");prior.id="s04-manual-prior";prior.className="note";prior.hidden=true;manualResult.before(prior);
 const describe=counts=>["第一戶","第二戶","第三戶","私用","倉庫"].map((name,i)=>name+" "+counts[i]+" 箱").join("、");
 const readTiming=checked=>checked?"（送出時已查閱紀錄）":"（送出時未查閱紀錄）";
 const fresh=()=>({counts:[0,0,0,0,6],checked:false,dispatch:null});
 function manual(){const id=cases[current][0];if(!manualRecords.has(id))manualRecords.set(id,fresh());return manualRecords.get(id)}
 function paintManual(){
  const r=manual(),id=cases[current][0],sent=r.dispatch!==null,counts=r.counts;
  manualCase.textContent=cases[current][2];
  for(const button of manualTabs.querySelectorAll("button"))button.setAttribute("aria-pressed",String(button.dataset.s04ManualChoice===id));
  const previous=previousDispatches.get(id);prior.hidden=!previous;
  prior.textContent=previous?"上一輪已執行："+describe(previous.counts)+(id==="delusion"?readTiming(previous.checked):"")+"。本輪"+(sent?"已執行":"草案")+"："+describe(counts)+(sent&&id==="delusion"?readTiming(r.dispatch.checked):"")+"。這是兩次獨立的虛構紀錄，不是把前一次後果改寫。":"";
  $("#s04-manual-claim").hidden=id!=="delusion";
  $("#s04-manual-evidence").disabled=r.checked;
  $("#s04-manual-evidence-text").textContent=r.checked?"虛構出入庫紀錄：兩箱由志工移到倉庫；目前沒有資料指向第三戶。這不足以支持指控，也不能證明所有可能情況。":"尚未查閱出入庫紀錄；群組傳聞不是已確認的事實。";
  for(let i=0;i<5;i++){
   $("#s04-manual-count-"+i).textContent=counts[i]+" 箱";$("#s04-manual-icons-"+i).textContent="▣ ".repeat(counts[i]);
   if(i<4){$("#s04-manual-add-"+i).disabled=sent||counts[4]===0;$("#s04-manual-return-"+i).disabled=sent||counts[i]===0}
  }
  $("#s04-manual-send").disabled=sent;
  $("#s04-manual-phase").textContent=sent?"本次分配已執行（虛構紀錄）。":"草案：物資尚未實際送出，可以逐箱調整。";
  const shortages=counts.slice(0,3).map((n,i)=>n<2?"第"+["一","二","三"][i]+"戶少 "+(2-n)+" 箱":n>2?"第"+["一","二","三"][i]+"戶多 "+(n-2)+" 箱":null).filter(Boolean);
  const notes=[shortages.length?shortages.join("；")+"。":"三戶各兩箱，符合這份虛構分配約定。"];
  if(counts[3])notes.push(counts[3]+" 箱公物被分到管理者私用。");
  if(counts[4])notes.push(counts[4]+" 箱仍在公用倉庫。");
  if(sent&&id==="delusion")notes.push(r.dispatch.checked?"送出時已查閱紀錄。":"送出時尚未查閱紀錄。"+(r.checked?"現在已查閱，但先前分配紀錄不因此改寫。":""));
  $("#s04-manual-result").textContent=(sent?"已執行結果：":"草案預覽：")+notes.join(" ")+" 合計 "+counts.reduce((a,b)=>a+b,0)+" 箱；不是善惡分數。";
  for(const n of all("[data-s04-manual-history]")){const x=manualRecords.get(n.dataset.s04ManualHistory);n.textContent=x?.dispatch?"已執行":x&&x.counts[4]!==6?"已有草案":"尚無分配草案";}
 }
 function paint(){
  const [id,name,setup,bad,good,badText,goodText]=cases[current],r=records.get(id)||{bad:false,good:false,last:""};
  $("#s04-situation").textContent=setup;$("#s04-bad").textContent=bad;$("#s04-good").textContent=good;
  for(const b of all("[data-s04case]"))b.setAttribute("aria-pressed",String(b.dataset.s04case===id));
  const counts=r.last?(r.last==="bad"?[2,2,0,2]:[2,2,2,0]):[0,0,0,6];
  for(const [i,node] of all("[data-s04-box-slot]").entries()){if(i===3)node.querySelector("strong").textContent=r.last==="bad"&&id==="greed"?"管理者私用":"公用倉庫／留置";node.querySelector("p").textContent=(i===3?(r.last==="bad"&&id==="greed"?"私用：":"留下："):"已交付：")+counts[i]+" 箱";const g=node.querySelector(".s04-box-icons");g.replaceChildren();for(let j=0;j<counts[i];j++){const span=doc.createElement("span");span.textContent="▣ ";span.setAttribute("aria-hidden","true");g.append(span);}}
  $("#s04-outcome").textContent=r.last?(r.last==="bad"?badText:goodText):"六箱尚待分配。";
  $("#s04-comparison").textContent=r.bad&&r.good?"兩條路都已試過："+badText+" 對照："+goodText:"尚未比較兩條路。";
  for(const n of all("[data-s04-history]")){const x=records.get(n.dataset.s04History);n.textContent=x?.bad&&x?.good?"已對照兩路":x?.last?"只試過一條路":"尚未操作";}
  const done=cases.every(x=>{const y=records.get(x[0]);return y?.bad&&y?.good});$("#r9-completion-s04").dataset.completed=String(done);$("#r9-completion-s04").textContent=done?"已比較三個虛構情境的示範；非內心或功德證明。":"尚未比較全部三個示範情境。";paintManual();
 }
 for(const b of all("[data-s04case]"))b.addEventListener("click",()=>{current=cases.findIndex(c=>c[0]===b.dataset.s04case);paint();});
 for(const k of ["bad","good"])$("#s04-"+k).addEventListener("click",()=>{const id=cases[current][0],r=records.get(id)||{bad:false,good:false,last:""};r[k]=true;r.last=k;records.set(id,r);paint();});
 $("#s04-rewind").addEventListener("click",()=>{records.delete(cases[current][0]);paint();});
 for(let i=0;i<4;i++){
  $("#s04-manual-add-"+i).addEventListener("click",()=>{const r=manual();if(r.dispatch===null&&r.counts[4]>0){r.counts[4]--;r.counts[i]++;paintManual();if($("#s04-manual-add-"+i).disabled)$("#s04-manual-return-"+i).focus()}});
  $("#s04-manual-return-"+i).addEventListener("click",()=>{const r=manual();if(r.dispatch===null&&r.counts[i]>0){r.counts[i]--;r.counts[4]++;paintManual();if($("#s04-manual-return-"+i).disabled)$("#s04-manual-add-"+i).focus()}});
 }
 $("#s04-manual-evidence").addEventListener("click",()=>{if(cases[current][0]==="delusion"){manual().checked=true;paintManual();evidenceText.focus()}});
 $("#s04-manual-send").addEventListener("click",()=>{const r=manual();if(r.dispatch===null){r.dispatch={counts:[...r.counts],checked:r.checked};paintManual();manualResult.focus()}});
 $("#s04-manual-replay").addEventListener("click",()=>{const id=cases[current][0],r=manual();if(r.dispatch)previousDispatches.set(id,{counts:[...r.dispatch.counts],checked:r.dispatch.checked});manualRecords.set(id,fresh());paintManual();manualCase.focus()});
 function paintWorld(){const w=worlds[world];["title","pali","han","boundary"].forEach((k,i)=>$("#s04-world-"+k).textContent=w[i]);for(const b of all("[data-s04world]"))b.setAttribute("aria-pressed",String(Number(b.dataset.s04world)===world));}
 for(const b of all("[data-s04world]"))b.addEventListener("click",()=>{world=Number(b.dataset.s04world);paintWorld();});
 $("#s04-reset").addEventListener("click",()=>{records.clear();manualRecords.clear();previousDispatches.clear();current=0;world=0;paint();paintWorld();});paint();paintWorld();
})([["greed","貪｜公物挪為私用","六箱公用食物，三戶各兩箱；有人說你是管理員，可以先拿兩箱回家。","先搬兩箱回自家","照原分配交給三戶","第三戶未收到兩箱，公物被挪用。","三戶各收兩箱，沒有私自挪用。"],["anger","瞋｜以物資報復","第三戶曾公開批評你；有人煽動你取消他的份額。","扣留第三戶兩箱","照原分配送出","第三戶沒有收到食物，私人爭議並未解決。","三戶各收兩箱；意見分歧可另外處理。"],["delusion","癡｜未查明的指控","群組傳聞第三戶偷走物資，但尚未查明。","發布指控並扣住兩箱","查原始紀錄並照原分配","未核實指控被轉傳，第三戶兩箱被扣住。","未把傳聞當事實，三戶各收兩箱。"]],[["第一安穩｜有後世與善惡業報","死後將生善趣天界（AN 3.65:43.3）。","受持正見相應業，身壞命終至善處生天（T01.439b09–12）。","宗教性條件敘述，非來世實驗。"],["第二安穩｜無後世與善惡業報","現生無怨、無害、無苦、安樂自處（AN 3.65:44.1）。","現法不因這些行為被毀，反為正智者稱譽（T01.439b13–17）。","不保證一定受尊敬或免於疾病。"],["第三安穩｜不作惡、不意欲害人","假如作惡有惡果，我不對人起惡意、不作惡，這種苦從何而來？（AN 3.65:45.1–2）","若有所作，必不作惡，我不念惡；自不作惡，苦何由生？（T01.439b17–21）","聚焦自身不作惡，不能指責所有受苦者。"],["第四安穩｜兩本收束不同","假如作惡沒有惡果，我仍見自己兩方面清淨（AN 3.65:46.1）。","若有所作必不作惡，不犯世怖與不怖，慈愍一切，不與眾生共諍，無濁歡悅（T01.439b21–26）。","漢譯未明列與巴利相同的反事實前提，不是共同四個統計象限。"]]);

(() => {
 const root=document.getElementById("rahula");if(!root)return;const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];
 function clearCompletion(){const x=$("#r9-completion-s05");x.dataset.completed="false";x.textContent="尚未完成兩條生活路線與展牌修復。";}
 function recordSkill(dim,key,clue){if(dim!=="check"||key!=="s05"||clue!=="s05-mirror")throw Error("Unexpected S05 skill");const x=$("#r9-completion-s05");x.dataset.completed="true";x.textContent="已探索事前預防與事後補救，完成四張巴利原典展牌；不代表證果或所有傳本一致。";}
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


   // S05: Basin + Natural Elephant + Highlighted Mirror Triptych
  (() => {
    const bOut = $("#s05-basin-out"), water = $("#basin-water"), surface = $("#basin-surface"), bowl = $("#basin-bowl"), drops = $("#basin-drops"), puddle = $("#basin-puddle"), lbl = $("#basin-svg-label");
    const states = {
      full: { y: 66, h: 86, surfY: 66, surfOp: 0.88, flip: false, drop: 0, pud: 0, lbl: "盆裡原本裝滿乾淨的水", txt: "現代演示從滿盆開始；經文敘事在洗腳後留少水。依序操作，也可以復原。" },
      little: { y: 124, h: 28, surfY: 124, surfOp: 0.8, flip: false, drop: 1, pud: 0.45, lbl: "只剩下淺淺一點水", txt: "白話改寫：佛陀問羅睺羅是否看見剩下的少水，用來比喻故意妄語而無慚愧者的沙門之法所剩無幾。" },
      empty: { y: 152, h: 0, surfY: 152, surfOp: 0, flip: false, drop: 0.7, pud: 0.85, lbl: "裡頭水全倒乾了", txt: "白話改寫：連剩餘的水也倒掉。經文比喻故意妄語而無慚愧者，棄捨了出家修行的實質。" },
      flipped: { y: 152, h: 0, surfY: 152, surfOp: 0, flip: true, drop: 0, pud: 0.9, lbl: "盆口朝下蓋在石地上", txt: "白話改寫：把空水器倒覆於地，譬喻故意妄語而無慚愧者的沙門之法被倒覆。" },
      upright: { y: 152, h: 0, surfY: 152, surfOp: 0, flip: false, drop: 0, pud: 0.9, lbl: "翻回來還是空空的盆", txt: "白話改寫：把水器翻仰，仍空無一物。巴利 MN 61:6、漢譯 MA 14 以此作教誡。" }
    };
    let basinVersion="sutta";
    const vinayaStates={flipped:{...states.flipped,flip:false,tilt:true,lbl:"水器傾側在地",txt:"T23.760c：先將水器傾側至地；以傾側譬喻故意妄語而無慚悔者的沙門之法。"},upright:{...states.flipped,lbl:"水器倒覆在地",txt:"T23.760c：最後把水器覆在地上。這個傳本沒有最後翻仰的動作。"}};
    function setBasin(b) {
      allNodes("[data-basin]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const st = (basinVersion==="vinaya"&&vinayaStates[b.dataset.basin]) || states[b.dataset.basin] || states.full;
      if (water) { water.setAttribute("y", String(st.y)); water.setAttribute("height", String(st.h)); }
      if (surface) { surface.setAttribute("cy", String(st.surfY)); surface.setAttribute("opacity", String(st.surfOp)); }
      if (bowl) bowl.setAttribute("transform", st.tilt ? "rotate(50 150 108)" : st.flip ? "rotate(180 150 108)" : "");
      if (drops) drops.setAttribute("opacity", String(st.drop));
      if (puddle) puddle.setAttribute("opacity", String(st.pud));
      if (lbl) lbl.textContent = st.lbl;
      if (bOut) bOut.textContent = st.txt;
    }
    allNodes("[data-basin]").forEach(b=>b.addEventListener("click",()=>setBasin(b)));
    function selectBasinVersion(k){basinVersion=k;const v=k==="vinaya";$("#s05-basin-sutta").setAttribute("aria-pressed",String(!v));$("#s05-basin-vinaya").setAttribute("aria-pressed",String(v));$('[data-basin="flipped"]').textContent=v?"3. 把水器傾側":"3. 把盆子倒過來";$('[data-basin="upright"]').textContent=v?"4. 把水器覆在地上":"4. 把盆子翻回來";$("#s05-basin-version").textContent=v?"廣律 T1442：留少水、倒盡、傾側、覆地；末步不翻仰。":"經藏兩本：留少水、倒盡、倒覆、翻仰。";setBasin($('[data-basin="full"]'));}
    $("#s05-basin-sutta").addEventListener("click",()=>selectBasinVersion("sutta"));
    $("#s05-basin-vinaya").addEventListener("click",()=>selectBasinVersion("vinaya"));

    const elBadge = $("#s05-el-badge"), elOut = $("#s05-el-out");
    const elSteps = {
      look: { badge: "目前聚焦：現代繪本的亞洲象示意", txt: "MN 61:7.1 以王象前後足、身體、頭、耳、牙與尾投入戰鬥，卻保護長鼻的情境作比喻；圖中的大象只是現代插畫。" },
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
      before: { tag: "故事定格：左邊畫面｜準備講出口前先照一下", txt: "【做之前先想一想】小安明知是假消息，差點發到班群，拿起鏡子停一秒：「會害別人受傷嗎？」決定先不說，省下傷害。" },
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
    scenario.innerHTML='<strong>如果正要在群組轉傳明知不實的同學傳聞</strong><p>下面是現代虛構情境：小安明知同學沒有做那件事，卻想轉傳假消息。不是經文原句，也不預測所有人的感受。你的選擇會改變故事後果。</p><p id="s05-story-progress" class="small"></p><div id="s05-story-log" class="r83-order-list"></div><p id="s05-story-status" role="status" tabindex="-1"></p><div id="s05-story-actions" class="r83-controls"></div><button type="button" id="s05-story-rewind">重來，比較另一條路</button><button type="button" id="s05-story-reset">全部重置</button>';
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
        {prompt:"展牌二｜羅怙羅受教的結尾就是正式制戒嗎？",material:"T1442 T23.761b17：「此是緣起，尚未制戒。」此處明示羅怙羅故事只是教誡緣起；後續制戒敘事不在本共同命題的入選段落內。",options:[["already","羅怙羅故事結束時已制戒"],["one","把法手與羅怙羅兩個故事當成同一事件"],["separate","分開教誡緣起及其後的制戒敘事"]],answer:"separate",why:"廣律明示尚未制戒；兩段是傳本文學中的敘事層次，不能據此裁定實際年代。"},
        {prompt:"展牌三｜三份經律能支持多強的結論？",material:"T23.761b01–09 明列三時觀察三業；MN 61／MA 14 保存相近教誡。漢譯兩本可能有共同系譜。",options:[["identical","三份材料證明現存故事逐字出自佛陀"],["none","存在異文就等於沒有共同教誡"],["bounded","共同倫理教誡有文獻佐證；逐字原貌、傳承依存與歷史事件仍須另查"]],answer:"bounded",why:"文本共同核心、文獻間依存及歷史事實必須分開。"}
      ];
      start.addEventListener("click",()=>witnessRepair.show(witnessCases));
    }
    // MN 61 source-specific self-check; summaries, not invented quotations.
    const sourceRepair=createEvidenceRepair({
      id:"s05-source-repair",anchor:scenario,title:"把三面鏡子的展牌修好",
      intro:"比較兩條生活路線後，依巴利《中部》MN 61 的指定段落判斷原典要求；生活故事並不等於經文中的僧團程序。",
      onSolved:()=>{if(stage===3&&prevention&&repair){recordSkill("check","s05","s05-mirror");storyStatus.textContent="兩條生活路線與四張原典展牌都已完成。回看這次的行為後果，並分辨原典對做前、做中、做後及身口意的教誡。";}}
    });
    const sourceCases=[
      {prompt:"展牌一｜話說到一半，發現正在傷害別人",material:"MN 61:12.1–6、13.1–6：事前反省欲作的語行；進行中若發現有害，應停止該語行。",options:[["finish","既然已經開始，必須說完"],["stop","事前避免；進行中發現有害就停止"],["wait","只需要等事後再反省"]],answer:"stop",why:"事前不作與做中停止是不同時點的處置；不是只靠事後道歉。"},
      {prompt:"展牌二｜傷人的行為已經做完",material:"MN 61:11.6–7、14.6–7：有害身行或語行，向導師或有智慧的同修發露、說明並在未來防護。",options:[["disclose","如實發露、說明，防止再犯"],["erase","只要道歉就能抹去已發生的所有後果"],["conceal","不必承認，當作沒發生"]],answer:"disclose",why:"經文要求身、語行的發露與未來防護；現代道歉是應用，不保證後果消失。"},
      {prompt:"展牌三｜只有內心生起有害的念頭",material:"MN 61:17.6–7：有害意行應知其不善、厭離並防護；此段未重複身語行向師長或同修發露的措辭。",options:[["same","三種事後程序逐字一樣"],["ignore","沒有說出口就完全不須省察"],["mind","辨識不善的意行，厭離並防止再犯"]],answer:"mind",why:"身、口、意都要省察，但巴利本在事後處置上有具體區別。"},
      {prompt:"展牌四｜檢查之後，確定這次行為善且無害",material:"MN 61:11.8–10、14.8–10、17.8–10：已做的身口意善行，應歡喜並持續學習善法。",options:[["quit","所有行為都應停止，不論善惡"],["cultivate","繼續培育無害善行，並保持反省"],["guarantee","這證明好人永遠不會遭遇任何傷害"]],answer:"cultivate",why:"省察不是一律停止；正向培育也不保證免除所有外在傷害。"}
    ];
    function story(){
      $("#s05-story-progress").textContent="兩條生活路線：事前預防"+(prevention?"已體驗":"尚未體驗")+"；事後補救"+(repair?"已體驗":"尚未體驗")+"。";
      storyLog.replaceChildren(...path.map(t=>{const p=document.createElement("p");p.className="r83-snapshot-card";p.textContent=t;return p;}));
      storyActions.replaceChildren();
      function choose(id,text,action){const b=document.createElement("button");b.type="button";b.id="s05-story-"+id;b.textContent=text;b.addEventListener("click",()=>{action();storyStatus.focus();});storyActions.append(b);}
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
    scenario.querySelector("#s05-story-rewind").addEventListener("click",()=>{sourceRepair.reset();clearCompletion();stage=0;path=[];story();storyStatus.focus();});
    scenario.querySelector("#s05-story-reset").addEventListener("click",()=>{prevention=false;repair=false;sourceRepair.reset();clearCompletion();stage=0;path=[];story();storyStatus.focus();});
    document.addEventListener("change",event=>{if(event.target.closest("#s05-source-repair")){clearCompletion();for(const result of allNodes('#s05-source-repair [id$="-result"]'))result.textContent="";storyStatus.textContent="兩條生活路線仍保留；展牌答案已修改，請重新查驗四張展牌。";}});
    story();
    $("#s05-mirror-redo")?.addEventListener("click", () => {
      setMirror("before");
      if (mOut) mOut.textContent = "🔄 重新模擬「換作還沒開口前」：下一次類似的話要講出口前，先照鏡子問一次「會不會傷到自己或朋友？」就能從源頭少一次傷口！";
    });
  })();


})();

(function installWorship(){
 const root=document.getElementById("worship");if(!root)return;
 const $=s=>root.querySelector(s);
 let flowers=0,corrected=false;
 function paint(){
  $("#worship-flower-count").textContent="本次示意花瓣："+flowers+" 組（非功德分數）";
  const g=$("#worship-extra-flowers");g.replaceChildren();for(let i=0;i<Math.min(flowers,12);i++){const dot=document.createElementNS("http://www.w3.org/2000/svg","circle");dot.setAttribute("cx",String(150+(i*47)%270));dot.setAttribute("cy",String(80+(i*37)%190));dot.setAttribute("r","5");dot.setAttribute("fill","#f2ccaa");g.append(dot);}
  $("#worship-message").textContent=corrected?"已送出更正：剛才的轉傳不實，請勿再轉傳。已造成的影響不保證消失。":"仍未更正：明知消息不實，仍在社區群組流傳。";
  $("#worship-status").textContent=corrected?"已實際送出更正。這只是現代情境中的可見行為，不計算功德。":"花可以表示敬意，但這則不實消息仍未處理。";
  $("#worship-correct").disabled=corrected;
 }
 $("#worship-flower").addEventListener("click",()=>{flowers++;paint();});
 $("#worship-correct").addEventListener("click",()=>{corrected=true;paint();});
 $("#worship-reset").addEventListener("click",()=>{flowers=0;corrected=false;paint();});paint();
})();

(function installVelama(versions){
 const root=document.getElementById("story");if(!root)return;
 const $=s=>root.querySelector(s);let meal="rough",care="care",receipt="",outcome="",delivered=false;
 const situations={
  budget:{text:"鄰居在等午餐。你手邊有家常飯菜；若要送精緻餐點，還得繞去買一趟。",rough:"普通餐點",fine:"精緻餐點",care:"留一點時間交談",rush:"先把餐點送到"},
  time:{text:"你的午休快結束了。鄰居手不方便，今天的餐盒可能不好打開。",rough:"普通餐點",fine:"精緻餐點",care:"留下來一起打開餐盒",rush:"把餐盒放桌上先離開"},
  food:{text:"鄰居剛看完牙醫回家。手邊的普通餐點是軟粥，精緻餐點是炸物；你還不知道他現在能吃哪一份。",rough:"普通餐點：軟粥",fine:"精緻餐點：炸物",care:"先問他現在能吃什麼",rush:"直接把選好的餐點送去"}
 };
 const current=()=>situations[$("#velama-case").value];
 function clear(){receipt="";outcome="";delivered=false;}
 function paint(){
  const c=current();$("#velama-situation").textContent=c.text;
  for(const b of root.querySelectorAll("[data-vmeal]")){b.textContent=c[b.dataset.vmeal];b.setAttribute("aria-pressed",String(b.dataset.vmeal===meal))}
  for(const b of root.querySelectorAll("[data-vcare]")){b.textContent=c[b.dataset.vcare];b.setAttribute("aria-pressed",String(b.dataset.vcare===care))}
  $("#velama-tray").textContent=receipt||"餐盤尚未交付："+c[meal];
  $("#velama-receipt").textContent=outcome||"選餐點和交付方式，再試試這一輪會發生什麼。";
  $("#velama-plate").setAttribute("fill",meal==="rough"?"#d0c3a1":"#f0cd86");
  $("#velama-art").setAttribute("transform",delivered?"translate(130 0)":"translate(0 0)");
 }
 for(const b of root.querySelectorAll("[data-vmeal]"))b.addEventListener("click",()=>{meal=b.dataset.vmeal;clear();paint()});
 for(const b of root.querySelectorAll("[data-vcare]"))b.addEventListener("click",()=>{care=b.dataset.vcare;clear();paint()});
 $("#velama-case").addEventListener("change",()=>{meal="rough";care="care";clear();paint()});
 $("#velama-send").addEventListener("click",()=>{
  const k=$("#velama-case").value,c=current();delivered=true;
  receipt=c[meal]+(care==="care"?"｜先詢問需要、親自妥善交付。":"｜未詢問需要，匆忙送到。");
  if(k==="budget")outcome=(meal==="rough"?"家常飯菜現在就到了。":"精緻餐點送到了，但鄰居比原先多等了一會兒。")+(care==="care"?"鄰居說份量剛好，你也知道他是否還需要什麼。":"餐點留在桌上；你還不知道份量合不合適。");
  else if(k==="time")outcome=care==="care"?"餐盒打開了，鄰居可以開始吃飯；你得晚一點回去。":"你趕上下一件事，但鄰居的手打不開餐盒，需要再找人幫忙。";
  else if(meal==="fine"&&care==="care"){delivered=false;receipt="精緻餐點｜尚未交付，對方說現在咬不動炸物。";outcome="問過才知道餐點不適合。回到餐點選擇，換一份他吃得下的食物。";}
  else if(meal==="fine")outcome="炸物送到了，但鄰居說暫時咬不動。這份餐點沒能解決他的午餐問題；可以重試。";
  else outcome=care==="care"?"問過後確認軟粥合適，鄰居收下餐點。":"軟粥送到了，恰好適合；你還沒確認份量與其他需要。";
  paint();
 });
 $("#velama-reset").addEventListener("click",()=>{meal="rough";care="care";clear();paint()});paint();
 const compare=document.getElementById("compare");if(!compare)return;
 function paintVersion(v){const list=compare.querySelector("#velama-version-steps");list.replaceChildren();for(const [i,s] of v[3].entries()){const li=document.createElement("li"),a=document.createElement("a");li.textContent=s;a.textContent="原典 "+v[6][i][0];a.setAttribute("href",v[6][i][1]);li.append(" · ",a);list.append(li);}compare.querySelector("#velama-version-title").textContent=v[1]+"｜"+v[2];compare.querySelector("#velama-version-end").textContent=v[4];compare.querySelector("#velama-version-note").textContent=v[5];for(const b of compare.querySelectorAll("[data-vversion]"))b.setAttribute("aria-pressed",String(b.dataset.vversion===v[0]));}
 for(const b of compare.querySelectorAll("[data-vversion]"))b.addEventListener("click",()=>paintVersion(versions.find(v=>v[0]===b.dataset.vversion)));paintVersion(versions[0]);
})([["pali","巴利 AN 9.20","AN 9.20:6.1–9.9",["比較起點：隨藍的大布施（6.1）。","供食一位具見者：經文明說果益勝過隨藍的大布施（6.1）。","供食一位一來者：勝過供食百位具見者（7.1）。","百位一來者與一位不還者的比較（8.1）。","百位不還者與一位阿羅漢的比較（8.2）。","百位阿羅漢與一位獨覺的比較（8.3）。","百位獨覺與一位如來的比較（8.4）。","續列供食佛為首的比丘僧團（8.5）。","為四方僧團建造住所（8.6）。","以信心歸依佛、法、僧（三歸；8.7）。","以信心受持五學處：不殺、不盜、不邪淫、不妄語、不飲酒等致放逸物（8.8–9）。","至少短暫修習慈心（8.9）。","最後重新列舉前述各項，指出即使一彈指修無常想也有更大果益（9.1–9.9）。"],"無常想","8.1–8.8 的電子正文有省略記號；9.1–9.9 又回列前項再比較無常想，不把省略語段補寫成逐字原文。慈心 gandhohanamattampi 不強定秒數；末項一彈指。",[["AN 9.20:6.1","https://suttacentral.net/an9.20/pli/ms#6.1"],["AN 9.20:6.1","https://suttacentral.net/an9.20/pli/ms#6.1"],["AN 9.20:7.1","https://suttacentral.net/an9.20/pli/ms#7.1"],["AN 9.20:8.1","https://suttacentral.net/an9.20/pli/ms#8.1"],["AN 9.20:8.2","https://suttacentral.net/an9.20/pli/ms#8.2"],["AN 9.20:8.3","https://suttacentral.net/an9.20/pli/ms#8.3"],["AN 9.20:8.4","https://suttacentral.net/an9.20/pli/ms#8.4"],["AN 9.20:8.5","https://suttacentral.net/an9.20/pli/ms#8.5"],["AN 9.20:8.6","https://suttacentral.net/an9.20/pli/ms#8.6"],["AN 9.20:8.7","https://suttacentral.net/an9.20/pli/ms#8.7"],["AN 9.20:8.8","https://suttacentral.net/an9.20/pli/ms#8.8"],["AN 9.20:8.9","https://suttacentral.net/an9.20/pli/ms#8.9"],["AN 9.20:9.9","https://suttacentral.net/an9.20/pli/ms#9.9"]]],["ma","漢譯 MA 155","T01.677b21–678a05",["比較起點：隨藍的大布施（677b21–22）。","供食滿閻浮場的凡夫：經文明說勝過隨藍的大布施（677b22–23）。","供食一位須陀洹（初果）：比較對象為前列大施及滿閻浮場凡夫食（677b23–25）。","供食一位斯陀含（一來）：比較對象為大施、凡夫食、百位須陀洹（677b25–28）。","供食一位阿那含（不還）：比較對象為大施、凡夫食、百位須陀洹及百位斯陀含（677b28–677c02）。","供食一位阿羅漢：前列再加百位阿那含（677c03–06）。","供食一位辟支佛：前列再加百位阿羅漢（677c06–09）。","供食一位如來：前列再加百位辟支佛（677c09–13）。","造房舍施四方比丘眾：比較對象列到百位辟支佛，沒有明列供食如來或佛為首僧團（677c13–17）。","歡喜心歸命三尊及受戒：比較對象再列四方比丘眾房舍（677c17–22）。","為一切眾生行慈心乃至𤛓牛頃：比較對象再列歸依及受戒（677c22–28）。","觀一切諸法無常、苦、空及非神：比較對象再列慈心（677c28–678a05）。"],"無常、苦、空及非神","漢譯在多段重列前項而作累加比較，不能只理解成相鄰兩階比較。慈心為𤛓牛頃（擠牛奶之頃），末項未指定一彈指。",[["T01.677b21","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b21"],["T01.677b22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b22"],["T01.677b23","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b23"],["T01.677b25","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b25"],["T01.677b28","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b28"],["T01.677c03","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c03"],["T01.677c06","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c06"],["T01.677c09","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c09"],["T01.677c13","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c13"],["T01.677c17","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c17"],["T01.677c22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c22"],["T01.677c28","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c28"]]]]);

(function installEverydayStories(questionsData,robeRows,mettaEditions){
 const arrow=document.getElementById("arrow-story");
 if(arrow){
  const q=s=>arrow.querySelector(s);let queued=[],route="waiting";
  const select=q("#arrow-question-select");
  function paintList(node,items){node.replaceChildren();for(const i of items){const li=node.ownerDocument.createElement("li");li.textContent=questionsData[i][0];node.append(li)}}
  function paint(){
   const i=Number(select.value),data=questionsData[i];
   q("#arrow-clock").setAttribute("transform","translate("+queued.length*31+" 0)");
   q("#arrow-question-count").textContent=queued.length+" 組曾排在求助之前（示意，不是醫療計時）";
   q("#arrow-doctor").setAttribute("transform",route==="care"?"translate(-116 0)":"translate(0 0)");
   q("#arrow-state").textContent=route==="care"?"已將求醫放在前面；所有未答問題仍可另行查證。這不預測病情。":queued.length?"仍把未答問題放在求助之前。古經的故事以未及處理便命終作警示；你可撤回最後一組，或改為先求助。":"親友已找到醫者。你要先安排哪件事？";
   const before=route==="care"?[]:queued,later=route==="care"?[...queued,...questionsData.map((_,i)=>i).filter(i=>!queued.includes(i))]:[];
   paintList(q("#arrow-queue"),before);paintList(q("#arrow-later"),later);
   q("#arrow-queue-empty").hidden=before.length>0;q("#arrow-later-box").hidden=route!=="care";
   q("#arrow-ask").disabled=route==="care"||queued.includes(i)||queued.length===questionsData.length;
   q("#arrow-undo").disabled=route==="care"||!queued.length;
   q("#arrow-care").disabled=route==="care";
   q("#arrow-pali-link").textContent=data[1];q("#arrow-pali-link").setAttribute("href",data[2]);
   q("#arrow-ma-link").textContent=data[3];q("#arrow-ma-link").setAttribute("href",data[4]);
  }
  select.addEventListener("change",paint);
  q("#arrow-ask").addEventListener("click",()=>{const i=Number(select.value);if(route!=="waiting"||queued.includes(i)||queued.length===questionsData.length)return;queued.push(i);const next=questionsData.findIndex((_,k)=>!queued.includes(k));if(next!==-1)select.value=String(next);paint()});
  q("#arrow-undo").addEventListener("click",()=>{if(route==="waiting"&&queued.length){select.value=String(queued.pop());paint()}});
  q("#arrow-care").addEventListener("click",()=>{route="care";paint()});
  q("#arrow-reset").addEventListener("click",()=>{queued=[];route="waiting";select.value="0";paint()});paint();
 }
 const raft=document.getElementById("raft-story");
 if(raft){
  const q=s=>raft.querySelector(s);let materials=0,crossings=0,after="shore",discardedMaterials=0;
  function paint(){
   q("#raft-logs").setAttribute("opacity",String(materials/3));
   const travel=crossings===3?222:crossings*66;
   q("#raft-moving").setAttribute("transform","translate("+travel+" 0)");
   q("#raft-walker").setAttribute("transform","translate("+(travel+(after==="carry"||after==="leave"?10:0))+" 0)");
   q("#raft-logs").setAttribute("transform",after==="carry"?"translate(6 -48)":"translate(0 0)");
   q("#raft-build").disabled=materials>=3||crossings>0||after==="early";
   q("#raft-cross").disabled=materials!==3||crossings>=3||after==="early";
   q("#raft-carry").disabled=crossings!==3;
   q("#raft-leave").disabled=after==="leave"||after==="early";
   q("#raft-revise").disabled=after!=="early";
   q("#raft-stage").textContent=crossings===3?"已到彼岸":crossings===0?"尚在此岸":"渡越中：已前進 "+crossings+"／3 段（現代示意）";
   q("#raft-leave").textContent=crossings===3?"留下筏，繼續走":"先丟掉筏";
   q("#raft-state").textContent=after==="early"?"尚未渡越就丟掉工具，仍不能到達彼岸。可撤回這次決定，或重新探索。":after==="carry"?"已渡越，卻仍扛著筏；可以把它留下。":after==="leave"?"已渡越並留下筏。這是譬喻裡工具與目的的區別。":crossings===3?"已到對岸。如何處置有幫助的筏？":crossings>0?"已依筏前進，還沒有到岸；可繼續，也可以試著放下工具。":materials===3?"筏已備妥；依靠它逐步渡越。":"草木已收集 "+materials+"／3 組（現代圖解，非原典數量）。";
  }
  q("#raft-build").addEventListener("click",()=>{if(materials<3&&crossings===0&&after!=="early"){materials++;paint()}});
  q("#raft-cross").addEventListener("click",()=>{if(materials===3&&crossings<3&&after!=="early"){crossings++;paint()}});
  q("#raft-carry").addEventListener("click",()=>{if(crossings===3){after="carry";paint()}});
  q("#raft-leave").addEventListener("click",()=>{if(crossings===3){after="leave"}else{discardedMaterials=materials;materials=0;after="early"}paint()});
  q("#raft-revise").addEventListener("click",()=>{if(after==="early"){materials=discardedMaterials;discardedMaterials=0;after="shore";paint()}});
  q("#raft-reset").addEventListener("click",()=>{materials=0;crossings=0;discardedMaterials=0;after="shore";paint()});paint();
 }
 const pot=document.getElementById("metta");
 if(pot){
  const q=s=>pot.querySelector(s);let variant="pali",showAll=false;
  const editions=Object.fromEntries(mettaEditions.map(w=>[w.key,w]));
  const day=Object.fromEntries(mettaEditions.map(w=>[w.key,{meals:0,practice:w.practice.map(()=>false)}]));
  function paint(){
   const d=day[variant],edition=editions[variant],n=edition.count;
   for(const b of pot.querySelectorAll("[data-pot-version]"))b.setAttribute("aria-pressed",String(b.dataset.potVersion===variant));
   for(const g of pot.querySelectorAll("[data-pot-meal]")){
    const i=Number(g.dataset.potMeal),sent=i<d.meals;
    g.querySelector("[data-pot-art]").setAttribute("opacity",sent?"1":".25");
    g.querySelector("[data-pot-count]").textContent=n;
    g.querySelector("[data-pot-status]").textContent=sent?"已送出":"待送出";
   }
   q("#pot-version-text").textContent=edition.summary;
   for(const [i,id] of ["#pot-source","#pot-training-source"].entries()){const a=q(id);a.href=edition.links[i].url;a.textContent=edition.links[i].locator;}
   q("#pot-meal-result").textContent="已送出 "+d.meals+"／3 個時段，依本版數字共 "+d.meals*n+" 鍋／釜（示意數量，不是功德）。";
   q("#pot-give").disabled=d.meals===3;
   q("#pot-undo-meal").disabled=d.meals===0;
   q("#pot-expand").disabled=showAll;
   q("#pot-shrink").disabled=!showAll;
   q("#pot-kindness").setAttribute("r",showAll?"50":"8");
   q("#pot-world").setAttribute("opacity",showAll?"1":".25");
   q("#pot-kind-result").textContent=showAll?"圖中的各方同時亮起：願一切眾生安好，不分親疏。這只是空間示意，不是測量慈心。":"尚未開啟祝願圖。開啟時會同時呈現所有方向，不必依序挑選對象。";
   q("#pot-practice-pali").hidden=variant!=="pali";
   q("#pot-practice-han").hidden=variant!=="han";
   for(const b of pot.querySelectorAll("[data-pot-practice]")){
    const [version,index]=b.dataset.potPractice.split(":");
    b.setAttribute("aria-pressed",String(day[version].practice[Number(index)]));
   }
   const arranged=edition.practice.filter((_,i)=>d.practice[i]).join("、");
   q("#pot-practice-result").textContent="本版示意安排："+(arranged||"尚未安排")+"。安排不等於實際修習，不會送出或撤回食物。";
  }
  for(const b of pot.querySelectorAll("[data-pot-version]"))b.addEventListener("click",()=>{variant=b.dataset.potVersion;paint()});
  for(const b of pot.querySelectorAll("[data-pot-practice]"))b.addEventListener("click",()=>{const [version,index]=b.dataset.potPractice.split(":");if(version===variant){const i=Number(index);day[version].practice[i]=!day[version].practice[i];paint()}});
  q("#pot-give").addEventListener("click",()=>{if(day[variant].meals<3){day[variant].meals++;paint()}});
  q("#pot-undo-meal").addEventListener("click",()=>{if(day[variant].meals>0){day[variant].meals--;paint()}});
  q("#pot-expand").addEventListener("click",()=>{showAll=true;paint()});
  q("#pot-shrink").addEventListener("click",()=>{showAll=false;paint()});
  q("#pot-reset").addEventListener("click",()=>{variant="pali";day.pali.meals=day.han.meals=0;day.pali.practice.fill(false);day.han.practice.fill(false);showAll=false;paint()});paint();
 }
 const robe=document.getElementById("robe");
 if(robe){
  const q=s=>robe.querySelector(s);let dest="personal",delivered=false,donor="",recipient="",assignment=false;
  function paint(){
   for(const b of robe.querySelectorAll("[data-robe-dest]"))b.setAttribute("aria-pressed",String(b.dataset.robeDest===dest));
   q("#robe-cloth").setAttribute("transform",delivered?(dest==="common"?"translate(82 65)":"translate(-82 65)"):"translate(0 0)");
   q("#robe-left-label").textContent=dest==="representative"?"甲（代收）":"甲（個人）";
   q("#robe-assignment").hidden=dest!=="representative";
   q("#robe-check-assignment").disabled=assignment||delivered;
   q("#robe-assignment-text").textContent=assignment?"虛構指派紀錄：團體指定甲代收這份衣物。":"尚未查閱團體指派紀錄；不能從甲的身分或外表推定他有代收授權。";
   q("#robe-send").disabled=delivered||(dest==="representative"&&!assignment);
   q("#robe-receipt").textContent=delivered?(dest==="personal"?"收衣者：甲；約定受贈對象：甲個人。":dest==="common"?"收衣位置：共同收件處；約定受贈對象：團體。":"收衣者：甲；約定受贈對象：團體（依本案指派紀錄代收）。"):"尚無交付紀錄。";
   q("#robe-donor-condition").value=donor;q("#robe-recipient-condition").value=recipient;
   const row=robeRows.find(r=>r.key===donor+recipient);
   for(const [id,value] of [["#robe-donor-dot",donor],["#robe-recipient-dot",recipient]]){q(id).setAttribute("opacity",value?".95":".25");q(id).setAttribute("fill",value==="y"?"#538775":value==="n"?"#ad8250":"#87959b")}
   q("#robe-condition-result").textContent=row?row.label+"。"+row.body:"兩方面尚未設定完整；保留判斷，不把未知當成不符合。";
   q("#robe-condition-links").hidden=!row;
   if(row){q("#robe-pali-condition").href=row.purl;q("#robe-pali-condition").textContent=row.pali;q("#robe-han-condition").href=row.hurl;q("#robe-han-condition").textContent=row.han}
   q("#robe-state").textContent=delivered?(dest==="personal"?"新衣已交給甲個人。這是私人贈禮路徑。":dest==="common"?"新衣已交至共同收件處。這是現代團體受贈示意。":"新衣同樣交到甲手中，但這一次他依虛構指派紀錄替團體收件；不是贈給甲個人。"):(dest==="representative"&&!assignment?"新衣還在手中；本案須先確認團體指派才能代收。":"新衣還在手中；選定對象後交付。");
  }
  for(const b of robe.querySelectorAll("[data-robe-dest]"))b.addEventListener("click",()=>{dest=b.dataset.robeDest;delivered=false;assignment=false;paint()});
  q("#robe-check-assignment").addEventListener("click",()=>{if(dest==="representative"&&!delivered){assignment=true;paint()}});
  q("#robe-send").addEventListener("click",()=>{if(!delivered&&(dest!=="representative"||assignment)){delivered=true;paint()}});
  q("#robe-donor-condition").addEventListener("change",e=>{donor=e.target.value;paint()});
  q("#robe-recipient-condition").addEventListener("change",e=>{recipient=e.target.value;paint()});
  q("#robe-condition-clear").addEventListener("click",()=>{donor="";recipient="";paint()});
  q("#robe-reset").addEventListener("click",()=>{dest="personal";delivered=false;donor="";recipient="";assignment=false;paint()});paint();
 }
})([["射箭者姓名與身分","MN 63:5.9、5.11","https://suttacentral.net/mn63/pli/ms#5.9","T01.804c27–29","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804c27"],["射箭者外貌與來處","MN 63:5.13–17","https://suttacentral.net/mn63/pli/ms#5.13","T01.804c28–805a01","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804c28"],["弓與弓弦的細節","MN 63:5.19–21","https://suttacentral.net/mn63/pli/ms#5.19","T01.805a01–06","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805a01"],["箭桿與箭頭的細節","MN 63:5.23、5.29","https://suttacentral.net/mn63/pli/ms#5.23","T01.805a07、a11–15","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805a07"],["箭羽與箭的纏束","MN 63:5.25–27","https://suttacentral.net/mn63/pli/ms#5.25","T01.805a08–11","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805a08"]],[{"key":"yn","label":"只由施者方面清淨","body":"施者符合本經所述條件，受者不符合。不能從施者的行為反推受者也符合。","pali":"MN 142:10.1–3","purl":"https://suttacentral.net/mn142/pli/ms#10.1","han":"MA 180 T01.722c03–07","hurl":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c03"},{"key":"ny","label":"只由受者方面清淨","body":"受者符合本經所述條件，施者不符合。受者的行為不能代替施者自己的條件。","pali":"MN 142:11.1–3","purl":"https://suttacentral.net/mn142/pli/ms#11.1","han":"MA 180 T01.722c07–12","hurl":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c07"},{"key":"nn","label":"兩方面均未清淨","body":"依經文設定，施者與受者都不符合條件。不能因有交付行為就宣稱雙方都符合。","pali":"MN 142:12.1–3","purl":"https://suttacentral.net/mn142/pli/ms#12.1","han":"MA 180 T01.722c12–17","hurl":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c12"},{"key":"yy","label":"由施者與受者兩方面清淨","body":"兩方均符合本經所述條件。這是經文中的第四種情形，不是實測功德、收據真偽或證悟程度。","pali":"MN 142:13.1–4","purl":"https://suttacentral.net/mn142/pli/ms#13.1","han":"MA 180 T01.722c17–21","hurl":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c17"}],[{"key":"pali","name":"巴利 SN 20.4","count":100,"practice":["早晨","中午","傍晚"],"summary":"SN 20.4：早、中、晚各百鍋。慈心修習也分別提到三個時段。","links":[{"key":"comparison","locator":"SN 20.4:1.2","body":"上午、中午、傍晚（pubbaṇhasamayaṁ、majjhanhikasamayaṁ、sāyanhasamayaṁ）各布施一百鍋；三個時段也各提到即使短至擠牛乳般的慈心修習。經文說後者果益更大。","url":"https://suttacentral.net/sn20.4/pli/ms#1.2"},{"key":"training","locator":"SN 20.4:1.3–5","body":"末段勸修習慈心解脫，使它成為多修、依止、基礎、持續、熟習而善加修持的修行。","url":"https://suttacentral.net/sn20.4/pli/ms#1.4"}]},{"key":"han","name":"漢譯 SA 1253","count":300,"practice":["向一切眾生的短暫慈心"],"summary":"SA 1253：早、中、晚各三百釜。慈心另說短暫向一切眾生修習，未指定三個時段。","links":[{"key":"comparison","locator":"SA 1253 T02.344b27–c02","body":"第一位施主早、中、晚各以三百釜食施給眾生；第二位「時節須臾，於一切眾生修習慈心」，乃至擠牛乳片刻。經文說前者惠施功德不能相比，以百分、千分、巨億萬分及算數譬類說明，不重列三時，也就是沒有為第二位逐一指定早中晚。","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0344b27"},{"key":"training","locator":"SA 1253 T02.344c02–05","body":"末段重申即使短至擠牛乳片刻，也向一切眾生修慈；另記比丘歡喜奉行。","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0344c02"}]}]);

(function installContinuation(routes,installTracks,eleRows,eleViews){
 const tracks=document.getElementById("footprints");if(tracks)installTracks(routes,tracks);
 const give=document.getElementById("monopoly");
 if(give){
  const q=s=>give.querySelector(s);let blocked=false,target="a",sent="",notice="";const receipts=new Map();
  const label=k=>k==="a"?"甲":"乙",key=(k,b)=>k+"-"+(b?"closed":"open");
  function paint(){
   q("#give-gate").setAttribute("opacity",blocked?"1":"0");
   q("#give-parcel").setAttribute("transform",sent==="a"?"translate(-96 65)":sent==="b"?"translate(96 65)":"translate(0 0)");
   q("#give-send").disabled=Boolean(sent);
   q("#give-result").textContent=(notice?notice+" ":"")+(sent?"一份物資已交付給"+label(sent)+"。":blocked&&target==="b"?"乙的通道被阻擋，物資仍在手上。":"物資尚未交付。");
   q("#give-block").setAttribute("aria-pressed",String(blocked));
   for(const b of give.querySelectorAll("[data-give-target]"))b.setAttribute("aria-pressed",String(b.dataset.giveTarget===target));
   for(const k of ["a","b"])for(const closed of [false,true])q("#give-record-"+key(k,closed)).textContent=receipts.get(key(k,closed))||"尚未嘗試";
  }
  for(const b of give.querySelectorAll("[data-give-target]"))b.addEventListener("click",()=>{if(target!==b.dataset.giveTarget){notice=sent?"切換對象，開始新的比較情境；先前紀錄仍保留。":"";target=b.dataset.giveTarget;sent=""}paint()});
  q("#give-block").addEventListener("click",()=>{notice=sent?"切換障礙，開始新的比較情境；先前紀錄仍保留。":"";blocked=!blocked;sent="";paint()});
  q("#give-send").addEventListener("click",()=>{if(sent)return;notice="";if(blocked&&target==="b"){receipts.set(key(target,blocked),"嘗試交付，未送達")}else{sent=target;receipts.set(key(target,blocked),"已模擬送達")}paint()});
  q("#give-reset").addEventListener("click",()=>{blocked=false;target="a";sent="";notice="";receipts.clear();paint()});paint();
 }
 const dead=document.getElementById("ancestors");
 if(dead){
  const q=s=>dead.querySelector(s);let mode="pali",choice="unknown",target="a",received="",available={a:true,b:true},deliveryMessage="物資仍在桌上，尚未取得任何收件紀錄。";
  const labels={a:"社區共餐站",b:"食物分享站"};
  function paint(){
   const result={unknown:"現實中去處與受益未知，不作保證。",match:mode==="pali"?"巴利：假設在所述餓鬼境界，經文說可受益。":"漢譯：假設在入處餓鬼，經文說可受益。",other:mode==="pali"?"巴利：其他符合親族可能受益。":"漢譯：其他符合親族知識可能受益。",none:mode==="pali"?"巴利稱長時間無符合親族不可能；仍說施者不無果。":"漢譯明作無其他符合者的假設，施者自得福。",heaven:mode==="pali"?"巴利6.4：固定MS校本前半稱不適合，後半缺否定詞；BJT轉錄有否定詞。保留異文，不作確定判斷。":"漢譯：相應段未明列天界；不能用巴利異文補出漢譯結論。"};
   for(const b of dead.querySelectorAll("[data-dead-version]"))b.setAttribute("aria-pressed",String(b.dataset.deadVersion===mode));
   for(const b of dead.querySelectorAll("[data-dead-case]"))b.setAttribute("aria-pressed",String(b.dataset.deadCase===choice));
   for(const g of dead.querySelectorAll("[data-dead-branch]"))g.setAttribute("opacity",g.dataset.deadBranch===choice?"1":".18");
   q("#dead-result").textContent=result[choice];
  }
  function delivery(){
   for(const b of dead.querySelectorAll("[data-dead-dest]")){b.setAttribute("aria-pressed",String(b.dataset.deadDest===target));b.disabled=Boolean(received)}
   for(const k of ["a","b"]){q("#dead-site-"+k).textContent=labels[k]+"："+(available[k]?"可收件":"暫停收件");q("#dead-svg-"+k).textContent=available[k]?"可收件":"暫停";}
   q("#dead-crate").setAttribute("transform",received==="a"?"translate(-86 62)":received==="b"?"translate(86 62)":"translate(0 0)");
   q("#dead-dispatch").disabled=Boolean(received);q("#dead-availability").disabled=Boolean(received);
   q("#dead-delivery-result").textContent=deliveryMessage;
   q("#dead-receipt").textContent=received?"模擬收件紀錄：一箱食物已由"+labels[received]+"接收。這只表示虛構場景中的實物交付，並不證明亡者受益。":"模擬收件紀錄：無。";
  }
  for(const b of dead.querySelectorAll("[data-dead-version]"))b.addEventListener("click",()=>{mode=b.dataset.deadVersion;paint()});
  for(const b of dead.querySelectorAll("[data-dead-case]"))b.addEventListener("click",()=>{choice=b.dataset.deadCase;paint()});
  q("#dead-reset").addEventListener("click",()=>{choice="unknown";mode="pali";paint()});
  for(const b of dead.querySelectorAll("[data-dead-dest]"))b.addEventListener("click",()=>{if(received)return;target=b.dataset.deadDest;deliveryMessage="準備送往"+labels[target]+"，尚未送達。";delivery()});
  q("#dead-availability").addEventListener("click",()=>{if(received)return;available[target]=!available[target];deliveryMessage=labels[target]+(available[target]?"已恢復收件。":"目前暫停收件，物資未移動。");delivery()});
  q("#dead-dispatch").addEventListener("click",()=>{if(received)return;if(!available[target]){deliveryMessage="該據點目前不收件，交付未完成。可以改選另一據點或待其恢復。";delivery();return}received=target;deliveryMessage="模擬交付完成。只能確認這個虛構據點收到食物，不能確認亡者的去處或受益。";delivery()});
  q("#dead-delivery-reset").addEventListener("click",()=>{target="a";received="";available={a:true,b:true};deliveryMessage="物資仍在桌上，尚未取得任何收件紀錄。";delivery()});
  paint();delivery();
 }
 const elephant=document.getElementById("elephant");
 if(elephant){
  const q=s=>elephant.querySelector(s), names={pali:"巴利本",han:"漢譯本"};
  const seen={pali:new Set(),han:new Set()};
  let mode="pali",part="",full=false;
  const other=()=>mode==="pali"?"han":"pali";
  const find=(version,key)=>eleRows[version].find(r=>r.key===key);
  function notes(version,list){list.replaceChildren();for(const key of seen[version]){const r=find(version,key),li=document.createElement("li");li.textContent=r.label+"："+r.desc+"（"+r.loc+"）";list.append(li)}}
  function paint(){
   const current=find(mode,part),view=current&&!full?eleViews[part]:null;
   q("#r9-ele-art").setAttribute("viewBox",view||"0 0 960 630");
   q("#r9-ele-art").setAttribute("aria-label",view?"大象插畫局部示意："+current.label:current&&!full?"完整大象插畫；原文的跡未單獨繪製":"完整的大象插畫");
   for(const b of elephant.querySelectorAll("[data-ele-part]")){const key=b.dataset.elePart,r=find(mode,key);b.hidden=!r;b.style.display=r?"":"none";b.disabled=!r;if(r){b.setAttribute("aria-pressed",String(!full&&key===part));b.textContent=r.label+(seen[mode].has(key)?"（已記錄）":"")}else b.setAttribute("aria-pressed","false")}
   for(const b of elephant.querySelectorAll("[data-ele-version]"))b.setAttribute("aria-pressed",String(mode===b.dataset.eleVersion));
   q("#ele-window").textContent=full?"目前回到全貌。":current?"目前記錄："+current.label+"；"+current.desc+"（"+current.loc+"）"+(!view?"。原文的跡未在此插畫單獨畫出，不以足代跡。":"。取景只是現代示意，不是古經的解剖圖。"):"選擇部位，將視窗縮到局部。";
   q("#ele-active-heading").textContent=names[mode]+"局部記錄（"+seen[mode].size+"／"+eleRows[mode].length+"）";
   q("#ele-other-heading").textContent=names[other()]+"已保留的記錄（"+seen[other()].size+"／"+eleRows[other()].length+"）";
   notes(mode,q("#ele-notes"));notes(other(),q("#ele-other-notes"));
   q("#ele-other-empty").hidden=seen[other()].size>0;
   q("#ele-compare").disabled=seen[mode].size<2;
  }
  function clear(){part="";seen.pali.clear();seen.han.clear();full=false;q("#ele-result").textContent="尚未提出整體判斷。";paint()}
  for(const b of elephant.querySelectorAll("[data-ele-part]"))b.addEventListener("click",()=>{const key=b.dataset.elePart;if(!find(mode,key))return;part=key;seen[mode].add(part);full=false;const paired=find(other(),key);q("#ele-result").textContent=paired&&seen[other()].has(key)?"兩個傳本的這項記錄都已保留，請比較各自的比喻與來源，不把它們合成同一清單。":"局部記錄已更新，尚不能當全體。";paint()});
  for(const b of elephant.querySelectorAll("[data-ele-version]"))b.addEventListener("click",()=>{mode=b.dataset.eleVersion;part="";full=false;q("#ele-result").textContent="已切換傳本；兩本觀察記錄各自保留，不把其他版本的部位算入本版。";paint()});
  q("#ele-declare").addEventListener("click",()=>{q("#ele-result").textContent=full?"已看回全貌，但圖解不證明所有其他主張。":"目前沒有完整的整體確認；請保留判斷。"});
  q("#ele-compare").addEventListener("click",()=>{if(seen[mode].size>=2){full=true;paint();q("#ele-result").textContent="兩份以上描述各有局部依據；回到全貌才能比較它們的範圍。版本異文仍各自保留。"}});
  q("#ele-full").addEventListener("click",()=>{full=true;paint();q("#ele-result").textContent="已回到全貌，可再查看任一局部。"});
  q("#ele-reset").addEventListener("click",clear);clear();
 }
 const salt=document.getElementById("salt");
 if(salt){
  const q=s=>salt.querySelector(s);let water=1000,added=false;
  function paint(){
   const h=water*13/100;
   q("#salt-large-water").setAttribute("height",String(h));q("#salt-large-water").setAttribute("y",String(165-h));
   q("#salt-small-water").setAttribute("fill",added?"#6d9caf":"#bedde2");
   q("#salt-large-water").setAttribute("fill",added?"#6d9caf":"#bedde2");
   q("#salt-large-water").setAttribute("fill-opacity",added?String(.22+.78*(100/water)):"1");
   q("#salt-grains").setAttribute("opacity",added?"0":"1");
   q("#salt-volume").textContent=water+" mL";
   q("#salt-volume-input").value=String(water);
   q("#salt-add").disabled=added;
   q("#salt-result").textContent=added?"相同的 1 g 鹽：100 mL 約 10 g/L；"+water+" mL 約 "+Number((1000/water).toFixed(2))+" g/L。這是理想化濃度，不是業力。":"兩邊各準備 1 g 鹽，尚未投入。";
  }
  q("#salt-volume-input").addEventListener("input",()=>{water=Number(q("#salt-volume-input").value);paint()});
  q("#salt-add").addEventListener("click",()=>{added=true;paint()});
  q("#salt-reset").addEventListener("click",()=>{water=1000;added=false;paint()});paint();
 }
 const king=document.getElementById("king");
 if(king){
  const q=s=>king.querySelector(s);let role="a",trained={a:false,b:true},gift="clinic",sent=false,delivery=false;
  const names={a:"甲志工",b:"乙志工"};
  function paint(){
   for(const b of king.querySelectorAll("[data-king-role]"))b.setAttribute("aria-pressed",String(b.dataset.kingRole===role));
   for(const b of king.querySelectorAll("[data-king-gift]"))b.setAttribute("aria-pressed",String(b.dataset.kingGift===gift));
   q("#king-crate").setAttribute("transform",sent?(gift==="clinic"?"translate(-89 66)":"translate(89 66)"):"translate(0 0)");
   q("#king-training-a").textContent=trained.a?"已學搬運流程":"尚未學流程";
   q("#king-training-b").textContent=trained.b?"已學搬運流程":"尚未學流程";
   q("#king-delivery-crate").setAttribute("transform",delivery?"translate(112 0)":"translate(0 0)");
   q("#king-give").disabled=sent;q("#king-deliver").disabled=delivery;q("#king-train").disabled=trained[role];
   q("#king-gift-result").textContent=sent?"物資已交到"+(gift==="clinic"?"診所":"讀書會")+"。這是用途選擇，不是功德排名。":"先選擇自己想支持的用途，再交付。";
  }
  for(const b of king.querySelectorAll("[data-king-role]"))b.addEventListener("click",()=>{if(role===b.dataset.kingRole)return;role=b.dataset.kingRole;delivery=false;q("#king-delivery-result").textContent="已改派"+names[role]+"，等待操作。";paint()});
  for(const b of king.querySelectorAll("[data-king-gift]"))b.addEventListener("click",()=>{if(gift===b.dataset.kingGift)return;gift=b.dataset.kingGift;sent=false;paint()});
  q("#king-give").addEventListener("click",()=>{sent=true;paint()});
  q("#king-train").addEventListener("click",()=>{trained[role]=true;delivery=false;q("#king-delivery-result").textContent=names[role]+"已學會虛構的搬運流程；可再次交付。";paint()});
  q("#king-deliver").addEventListener("click",()=>{delivery=trained[role];q("#king-delivery-result").textContent=delivery?names[role]+"完成此處的流程，物資移至另一端。":names[role]+"尚未學會此流程，物資留在原處。可先學習或改派。";paint()});
  q("#king-reset").addEventListener("click",()=>{role="a";trained={a:false,b:true};gift="clinic";sent=false;delivery=false;q("#king-delivery-result").textContent="尚未搬運物資。";paint()});paint();
 }

 const kamma=document.getElementById("four");
 if(kamma&&kamma.querySelector("#kamma-record")){
  const q=s=>kamma.querySelector(s),cases={a:["甲","依流程送餐、準時","路線順暢"],b:["乙","依流程送餐、遲到","道路臨時封閉"],c:["丙","未依流程送餐、準時","距離很短"],d:["丁","未依流程送餐、遲到","地址資訊不完整"]};let chosen="",draft="",recorded=new Set();
  function paint(){
   for(const b of kamma.querySelectorAll("[data-kamma-case]")){b.setAttribute("aria-pressed",String(chosen===b.dataset.kammaCase));b.textContent=cases[b.dataset.kammaCase][0]+(recorded.has(b.dataset.kammaCase)?"（已記錄）":"")}
   for(const b of kamma.querySelectorAll("[data-kamma-draft]"))b.setAttribute("aria-pressed",String(draft===b.dataset.kammaDraft));
   q("#kamma-observation").textContent=chosen?cases[chosen][0]+"："+cases[chosen][1]+"；背景："+cases[chosen][2]:"選一份虛構送餐紀錄，查看行動、結果與背景。";
   q("#kamma-record").disabled=!chosen||recorded.has(chosen);q("#kamma-remove").disabled=!recorded.has(chosen);
   q("#kamma-notes").replaceChildren();
   const against=draft==="all-on"?"b":draft==="all-late"?"c":"",compatible=draft==="all-on"?"a":draft==="all-late"?"d":"";
   let counts={fits:0,counters:0,other:0};
   for(const id of recorded){const li=document.createElement("li");let kind=!draft?"尚未比對":id===against?"反例":id===compatible?"符合一例":"不屬於此假設對象";li.textContent=cases[id].join("｜")+"｜"+kind;q("#kamma-notes").append(li);if(draft)counts[id===against?"counters":id===compatible?"fits":"other"]++}
   q("#kamma-result").textContent=!draft?"尚未提出假設。":(recorded.has(against)?"發現反例："+cases[against][1]+"。撤回全稱斷言，調查條件。":"目前記錄尚未呈現這個假設的反例，不代表已證明。")+" 目前板上：符合 "+counts.fits+" 筆、反例 "+counts.counters+" 筆、不屬於此假設對象 "+counts.other+" 筆。移除紀錄不會讓已發生的事件消失。";
  }
  for(const b of kamma.querySelectorAll("[data-kamma-case]"))b.addEventListener("click",()=>{chosen=b.dataset.kammaCase;paint()});
  for(const b of kamma.querySelectorAll("[data-kamma-draft]"))b.addEventListener("click",()=>{draft=b.dataset.kammaDraft;paint()});
  q("#kamma-record").addEventListener("click",()=>{if(chosen)recorded.add(chosen);paint()});
  q("#kamma-remove").addEventListener("click",()=>{recorded.delete(chosen);paint()});
  q("#kamma-reset").addEventListener("click",()=>{chosen="";draft="";recorded.clear();paint()});paint();
 }
 const life=document.getElementById("seven");
 if(life){
  const q=s=>life.querySelector(s),advice={visitor:"使用助行器的來客：入口和室內通道都要暢通；只把箱子挪到門口，我仍進不來。",manager:"場地管理員：右側是指定收納區，門口是通行路線，不是臨時置物處。"};let asked=new Set(),position="path",stage=0,trial="尚未試走；標記在入口外。";
  function paint(){
   q("#life-box").setAttribute("transform",position==="storage"?"translate(114 0)":position==="door"?"translate(-14 45)":"translate(0 0)");
   q("#life-marker").setAttribute("transform",stage===2?"translate(0 -124)":stage===1?"translate(0 -50)":"translate(0 0)");
   q("#life-door-status").textContent=position==="door"?"入口有障礙":"入口無障礙";
   q("#life-path-status").textContent=position==="path"?"室內有障礙":"室內無障礙";
   for(const b of life.querySelectorAll("[data-life-ask]"))b.setAttribute("aria-pressed",String(asked.has(b.dataset.lifeAsk)));
   q("#life-advice").replaceChildren();for(const k of asked){const li=document.createElement("li");li.textContent=advice[k];q("#life-advice").append(li)}
   q("#life-move").disabled=position==="storage";q("#life-door").disabled=position==="door";q("#life-return").disabled=position==="path";q("#life-test").disabled=stage===2;
   q("#life-result").textContent=position==="storage"?"箱子移至收納區，示意入口及室內通道恢復暢通。可試走確認。":position==="door"?"室內通道看起來清空，但箱子擋在入口。問題只是換了位置。":"箱子仍占據示意室內通道。";
   q("#life-trial-result").textContent=trial;
  }
  function move(next){if(position===next)return;position=next;stage=0;trial="位置改變，試走標記回到入口外；請依新條件重新試走。";paint()}
  for(const b of life.querySelectorAll("[data-life-ask]"))b.addEventListener("click",()=>{asked.add(b.dataset.lifeAsk);paint()});
  q("#life-move").addEventListener("click",()=>move("storage"));
  q("#life-door").addEventListener("click",()=>move("door"));
  q("#life-return").addEventListener("click",()=>move("path"));
  q("#life-test").addEventListener("click",()=>{if(stage===2)return;if(stage===0){if(position==="door")trial="試走停在入口外：箱子擋住門口。";else{stage=1;trial="已通過入口，抵達室內通道起點；尚未確認整條路線。"}}else if(position==="path")trial="試走停在室內：箱子仍擋住通道。";else{stage=2;trial="已通過入口與室內通道，標記到達目的地。這是虛構幾何場景的結果。"}paint()});
  q("#life-trial-reset").addEventListener("click",()=>{stage=0;trial="試走標記回到入口外；保留箱子位置及已取得意見。";paint()});
  q("#life-reset").addEventListener("click",()=>{asked.clear();position="path";stage=0;trial="尚未試走；標記在入口外。";paint()});paint();
 }

 const ang=document.getElementById("angulimala");
 if(ang&&ang.querySelector("#ang-forward")){
  const q=s=>ang.querySelector(s),all=s=>[...ang.querySelectorAll(s)],names={a:"甲",b:"乙",c:"丙"};
  let target="a",stopped=false,sent=new Set(["a"]),corrected=new Set();
  function paint(){
   for(const b of all("[data-ang-target]"))b.setAttribute("aria-pressed",String(b.dataset.angTarget===target));
   for(const b of all("[data-ang-line]"))b.setAttribute("opacity",sent.has(b.dataset.angLine)?"1":".16");
   for(const b of all("[data-ang-label]"))b.textContent=corrected.has(b.dataset.angLabel)?"收到更正":sent.has(b.dataset.angLabel)?"已收到":"未收到";
   for(const b of all("[data-ang-fix]"))b.setAttribute("opacity",corrected.has(b.dataset.angFix)?"1":"0");
   q("#ang-gate").setAttribute("opacity",stopped?"1":"0");
   q("#ang-forward").disabled=stopped||sent.has(target);
   q("#ang-stop").disabled=stopped;
   q("#ang-correct").disabled=!stopped||!sent.has(target)||corrected.has(target);
   q("#ang-result").textContent=(stopped?"已停止新增轉送。":"尚未停止轉送。")+" 已收到原訊息："+sent.size+" 人；已收到更正："+corrected.size+" 人。更正不會刪除舊紀錄。";
   q("#ang-log").innerHTML=[...sent].map(k=>"<li>"+names[k]+"：已收到原訊息"+(corrected.has(k)?"；也已收到更正":"；尚未收到更正")+"</li>").join("");
  }
  for(const b of all("[data-ang-target]"))b.addEventListener("click",()=>{target=b.dataset.angTarget;paint()});
  q("#ang-forward").addEventListener("click",()=>{if(!stopped&&!sent.has(target))sent.add(target);paint()});
  q("#ang-stop").addEventListener("click",()=>{stopped=true;paint()});
  q("#ang-correct").addEventListener("click",()=>{if(stopped&&sent.has(target))corrected.add(target);paint()});
  q("#ang-reset").addEventListener("click",()=>{target="a";stopped=false;sent=new Set(["a"]);corrected=new Set();paint()});
  paint();
 }

})({"pali":[{"label":"又長又寬的大足跡","alt":"大腳的矮小母象也可能留下它；還不能斷定。","trace":"foot","url":"https://suttacentral.net/mn27/pli/ms#10.2","loc":"MN 27:10.2–6"},{"label":"大足跡與高處摩擦痕","alt":"大腳的高大母象也可能留下痕跡；還不能斷定。","trace":"rub","url":"https://suttacentral.net/mn27/pli/ms#10.8","loc":"MN 27:10.8–12"},{"label":"再加上高處象牙痕","alt":"另一類高大的母象也可能留下痕跡；仍不是最後確認。","trace":"tusk","url":"https://suttacentral.net/mn27/pli/ms#10.14","loc":"MN 27:10.14–18"},{"label":"再見高處折枝，並親眼看見大象","alt":"經中的追象者此時才確認那頭大象；不是只見折枝便確認。","trace":"branch","url":"https://suttacentral.net/mn27/pli/ms#10.20","loc":"MN 27:10.20–23"}],"han":[{"label":"林中的第一個大象跡","alt":"名叫加梨㝹的高大母象也可能留下它；保留判斷。","trace":"foot","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c12","loc":"T01.656c12–16"},{"label":"繼續尋找，又見大象跡","alt":"還有名叫加羅梨的高大母象；其他母象也可能留下足跡。","trace":"foot","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c16","loc":"T01.656c16–19"},{"label":"第三次看見大象跡","alt":"另一種名叫婆惒㝹的高大母象也可能留下足跡；仍不能確認。","trace":"foot","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c19","loc":"T01.656c19–23"},{"label":"又長又廣、深入地面的足跡，並親見大象","alt":"經中的象師此時才確認；漢譯沒有逐項加入巴利的摩擦、牙痕及折枝。","trace":"deep","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c23","loc":"T01.656c23–26"}]},(function installTrackComparison(routes,tracks){
 const q=s=>tracks.querySelector(s);let mode="pali";const state={pali:{step:0,note:null},han:{step:0,note:null}};
 function paint(){
  const current=state[mode],step=current.step,row=routes[mode][step-1],seen=routes[mode].slice(0,step);
  q("#track-mark").setAttribute("transform","translate("+(step*64)+" 0)");
  q("#track-sighting").setAttribute("opacity",step===4?"1":"0");
  q("#track-count").textContent=(mode==="pali"?"巴利本":"漢譯本")+"｜"+(step===0?"尚未觀察；沒有結論。":row.label+"。"+row.alt);
  q("#track-next").disabled=step===4;q("#track-back").disabled=step===0;
  q("#track-evidence-link").href=row?row.url:routes[mode][0].url;
  q("#track-evidence-link").textContent=row?row.loc:"從這一版本的第一個足跡讀起";
  q("#track-log").innerHTML=seen.map(x=>'<li>'+x.label+'。<a href="'+x.url+'">'+x.loc+'</a></li>').join("");
  q("#track-result").textContent=current.note===null?"尚未留下判斷。":current.note===4?(step===4?"故事中親見對象；不是現實證悟認證。":"先前到過最後一幕；目前已退回，應依當前線索重新判斷。"):(step===4?"先前尚未親見；現在才親見對象，可重新記下判斷。":"尚未親見；先保留判斷。");
  for(const el of tracks.querySelectorAll("[data-track-trace]"))el.setAttribute("opacity",row&&row.trace===el.dataset.trackTrace?"1":"0");
  for(const b of tracks.querySelectorAll("[data-track-version]"))b.setAttribute("aria-pressed",String(b.dataset.trackVersion===mode));
 }
 q("#track-next").addEventListener("click",()=>{if(state[mode].step<4)state[mode].step++;paint()});
 q("#track-back").addEventListener("click",()=>{if(state[mode].step>0)state[mode].step--;paint()});
 q("#track-declare").addEventListener("click",()=>{state[mode].note=state[mode].step;paint()});
 for(const b of tracks.querySelectorAll("[data-track-version]"))b.addEventListener("click",()=>{mode=b.dataset.trackVersion;paint()});
 q("#track-reset").addEventListener("click",()=>{state[mode]={step:0,note:null};paint()});
 paint();
}),{"pali":[{"key":"head","label":"頭","desc":"像罐","loc":"Ud 6.4:21.2","url":"https://suttacentral.net/ud6.4/pli/ms#21.2"},{"key":"ear","label":"耳","desc":"像簸箕","loc":"Ud 6.4:22.2","url":"https://suttacentral.net/ud6.4/pli/ms#22.2"},{"key":"tusk","label":"牙","desc":"像樁","loc":"Ud 6.4:23.2","url":"https://suttacentral.net/ud6.4/pli/ms#23.2"},{"key":"trunk","label":"鼻","desc":"像犁轅","loc":"Ud 6.4:24.2","url":"https://suttacentral.net/ud6.4/pli/ms#24.2"},{"key":"body","label":"身","desc":"像倉","loc":"Ud 6.4:25.2","url":"https://suttacentral.net/ud6.4/pli/ms#25.2"},{"key":"leg","label":"足","desc":"像柱","loc":"Ud 6.4:26.2","url":"https://suttacentral.net/ud6.4/pli/ms#26.2"},{"key":"thigh","label":"大腿","desc":"像臼","loc":"Ud 6.4:27.2","url":"https://suttacentral.net/ud6.4/pli/ms#27.2"},{"key":"tail","label":"尾","desc":"像杵","loc":"Ud 6.4:28.2","url":"https://suttacentral.net/ud6.4/pli/ms#28.2"},{"key":"tailtip","label":"尾端","desc":"像掃帚","loc":"Ud 6.4:29.2","url":"https://suttacentral.net/ud6.4/pli/ms#29.2"}],"han":[{"key":"trunk","label":"鼻","desc":"像曲轅","loc":"T01.128c23–24","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c23"},{"key":"tusk","label":"牙","desc":"像杵","loc":"T01.128c24","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c24"},{"key":"ear","label":"耳","desc":"像箕","loc":"T01.128c24–25","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c24"},{"key":"head","label":"頭","desc":"像鼎","loc":"T01.128c25","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c25"},{"key":"back","label":"背","desc":"像丘阜","loc":"T01.128c25–26","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c25"},{"key":"belly","label":"腹","desc":"像壁","loc":"T01.128c26","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c26"},{"key":"hanThigh","label":"䏶（原字）","desc":"像樹","loc":"T01.128c27","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c27"},{"key":"shoulder","label":"膊（原字）","desc":"像柱","loc":"T01.128c27","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c27"},{"key":"track","label":"跡（原字）","desc":"像臼","loc":"T01.128c28","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c28"},{"key":"tail","label":"尾","desc":"像繩（絙）","loc":"T01.128c28","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c28"}]},{"head":"125 28 330 217","ear":"255 43 360 236","trunk":"25 280 465 305","tusk":"15 218 345 230","body":"425 95 400 263","leg":"220 385 335 220","thigh":"590 260 285 245","tail":"570 193 390 256","tailtip":"810 345 150 130","back":"420 30 450 220","belly":"475 245 345 230","hanThigh":"590 260 285 245","shoulder":"275 220 320 260","track":null});

(function installVinaya(ruleWitnesses,upWitnesses){
 const root=document.getElementById("branches");if(!root||!root.querySelector("#vinaya-left"))return;
 const q=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
 const labels=["未捨戒而行性交","達重戒條件的盜取","故意奪人命或致死","虛稱殊勝證悟"];
 const texts=new Map(ruleWitnesses.map(w=>[w.key,w]));
 let aligned=new Set();
 const selected=()=>[texts.get(q("#vinaya-left").value),texts.get(q("#vinaya-right").value)];
 function drawRules(){
  const [a,b]=selected(),distinct=a.transmissionKey!==b.transmissionKey;
  q("#vinaya-left-title").textContent=a.title;q("#vinaya-right-title").textContent=b.title;
  q("#vinaya-left-link").href=a.url;q("#vinaya-right-link").href=b.url;
  for(const x of all("[data-vin-rule]")){
   const i=Number(x.dataset.vinRule);
   x.disabled=aligned.has(i);
   x.textContent=(aligned.has(i)?"已放上桌：":"放上桌：")+labels[i];
  }
  for(const row of all("[data-vin-row]")){
   const i=Number(row.dataset.vinRow);row.hidden=!aligned.has(i);
   q("#vinaya-l-"+i).textContent=a.ruleNotes[i];q("#vinaya-r-"+i).textContent=b.ruleNotes[i];
  }
  q("#vinaya-undo").disabled=aligned.size===0;
  q("#vinaya-rule-result").textContent=(distinct?"目前選的是兩個不同古代傳承。":"目前是同一古代傳承，不能算兩份不同部派的見證。")+" 已放上桌 "+aligned.size+"／4 條；"+(aligned.size===4&&distinct?"可對照四類共同骨架及異文，不是個案裁決。":"繼續查看或更換傳本。");
 }
 for(const b of all("[data-vin-rule]"))b.addEventListener("click",()=>{aligned.add(Number(b.dataset.vinRule));drawRules()});
 for(const k of ["#vinaya-left","#vinaya-right"])q(k).addEventListener("change",()=>{aligned.clear();drawRules()});
 q("#vinaya-undo").addEventListener("click",()=>{const last=[...aligned].pop();aligned.delete(last);drawRules()});
 q("#vinaya-reset").addEventListener("click",()=>{q("#vinaya-left").value="pali";q("#vinaya-right").value="dharm";aligned.clear();drawRules()});
 drawRules();
 const ups=new Map(upWitnesses.map(w=>[w.key,w]));
 let total=1,absent=false,notice=false;
 function drawUp(){
  const present=total-Number(absent),w=ups.get(q("#uposatha-version").value);
  for(const el of all("[data-up-seat]")){
   const i=Number(el.dataset.upSeat);
   el.setAttribute("opacity",i<=present?"1":".2");
   q("#up-seat-text-"+i).textContent=i<=present?"到場":absent&&i===4?"缺席":"空席";
  }
  q("#up-note-icon").setAttribute("opacity",notice?"1":"0");
  q("#up-add").disabled=total>=4||absent;
  q("#up-remove").disabled=total<=1||absent;
  q("#up-away").disabled=total!==4||absent;
  q("#up-return").disabled=!absent;
  q("#up-notice").disabled=!absent||notice;
  q("#up-source").href=w.url;q("#up-locator").textContent=w.locator;
  q("#up-actual").textContent="本情境共有 "+total+" 人，實際到場 "+present+" 人。"+(notice?"收到缺席者清淨訊息，實到仍為三人。":"");
  q("#up-text").textContent=absent
   ?"四人中一人缺席：不得將通知算成到場。巴利Kd2:26.10及四分律821b22–25明文排除以傳達清淨補成四人誦戒；這不是自動批准另一種作法。所選傳本的四人條件："+w.ruleNotes[3]
   :w.ruleNotes[present-1]+" 此處僅比對文本所列人數條件，尚未檢驗其他要件。";
 }
 q("#uposatha-version").addEventListener("change",drawUp);
 q("#up-add").addEventListener("click",()=>{if(total<4&&!absent)total++;drawUp()});
 q("#up-remove").addEventListener("click",()=>{if(total>1&&!absent)total--;drawUp()});
 q("#up-away").addEventListener("click",()=>{if(total===4){absent=true;notice=false}drawUp()});
 q("#up-notice").addEventListener("click",()=>{if(absent)notice=true;drawUp()});
 q("#up-return").addEventListener("click",()=>{absent=false;notice=false;drawUp()});
 q("#up-reset").addEventListener("click",()=>{total=1;absent=false;notice=false;q("#uposatha-version").value="pali";drawUp()});
 drawUp();
})([{"id":"E11-PM-pali","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"theravada-pali","transmissionLabel":"南傳上座部","language":"巴利文","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-006-R9-01"],"textKey":"pali-bu-pm","title":"《巴利比丘波羅提木叉》","locator":"pli-tv-bu-pm:9.1、10.1–3、11.1–4、12.1–4","version":"SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-bu-pm_root-pli-ms.json，blob 727da35672597c9668f3cfac5c545d9f37aaf694，2026-12-03實讀指定正文","url":"https://suttacentral.net/pli-tv-bu-pm","support":"未捨學處而行性交，乃至畜生。；盜取未給物；以王依法處置盜賊的程度描述。；故意奪人命或促使死亡；原文有明確心意條件。；未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）。","ruleNotes":["未捨學處而行性交，乃至畜生。","盜取未給物；以王依法處置盜賊的程度描述。","故意奪人命或促使死亡；原文有明確心意條件。","未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）。"],"key":"pali"},{"id":"E11-PM-dharm","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-006-R9-01"],"textKey":"dharm-bu-pm","title":"《四分律比丘戒本》","locator":"T22 no.1429, 1015c06–21","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1429.xml，blob a5cad2c962d545465e18e0c4b2e61bc9b1349631，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1429_p1015c06","support":"不還戒而犯不淨行。；村落或閑靜處不與、盜心取；以王及大臣處置的程度描述。；故意斷人命、授與致死器物或勸死；本戒本條文著重故意及勸誘。；實無所知自稱得上人法；除增上慢；波羅夷、不共住。","ruleNotes":["不還戒而犯不淨行。","村落或閑靜處不與、盜心取；以王及大臣處置的程度描述。","故意斷人命、授與致死器物或勸死；本戒本條文著重故意及勸誘。","實無所知自稱得上人法；除增上慢；波羅夷、不共住。"],"key":"dharm"},{"id":"E11-PM-mahi-a","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-006-R9-01"],"textKey":"mahi-a-bu-pm","title":"《彌沙塞五分戒本》","locator":"T22 no.1422a, 195a08–20","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1422a.xml，blob 2087a0d94b2713fc4334b4eeddcb68e8ae97c76c，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1422a_p0195a08","support":"同學戒法，戒羸不捨而行婬法。；聚落或空地，盜心不與取；以王或大臣處置描述。；人或似人；列多種致死方式，並明說因是死。；不知不見過人法而自稱知見；除增上慢；波羅夷、不共住。","ruleNotes":["同學戒法，戒羸不捨而行婬法。","聚落或空地，盜心不與取；以王或大臣處置描述。","人或似人；列多種致死方式，並明說因是死。","不知不見過人法而自稱知見；除增上慢；波羅夷、不共住。"],"key":"mahi-a"},{"id":"E11-PM-mahi-b","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-006-R9-01"],"textKey":"mahi-b-bu-pm","title":"《五分戒本》","locator":"T22 no.1422b, 200c20–201a06","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1422b.xml，blob 1222df1f65d4b7ebeab79d5bc3632088967a3884，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1422b_p0200c20","support":"受具足戒、不還戒而行婬法。；不與取名盜物；另列輸金罪等王法後果。；人或似人；列致死行為並明說因是事死。；不知不見而自稱過人法；除增上慢；波羅夷、不應共事。","ruleNotes":["受具足戒、不還戒而行婬法。","不與取名盜物；另列輸金罪等王法後果。","人或似人；列致死行為並明說因是事死。","不知不見而自稱過人法；除增上慢；波羅夷、不應共事。"],"key":"mahi-b"},{"id":"E11-PM-sarva","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-006-R9-01"],"textKey":"sarva-bu-pm","title":"《十誦比丘波羅提木叉戒本》","locator":"T23 no.1436, 471a04–21","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1436.xml，blob 8363125203f73a7f64e4fd28ff622371677134aa，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T23n1436_p0471a04","support":"入戒法中、不還戒而行婬法。；聚落或空地，不與取名盜物；另列輸金罪。；人或似人，故意奪命或致死；明說因是事死。；空無所有而自稱過人法；不應共事；除增上慢。","ruleNotes":["入戒法中、不還戒而行婬法。","聚落或空地，不與取名盜物；另列輸金罪。","人或似人，故意奪命或致死；明說因是事死。","空無所有而自稱過人法；不應共事；除增上慢。"],"key":"sarva"},{"id":"E11-PM-maha","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-006-R9-01"],"textKey":"maha-bu-pm","title":"《摩訶僧祇律大比丘戒本》","locator":"T22 no.1426, 549b27–549c24","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1426.xml，blob c10d164947c990fa5c9319f06d2eaaffab65b4e6，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1426_p0549b27","support":"於和合僧中受具足戒、不還戒而行婬法；條間另有制戒敘事。；聚落或空地不與取隨盜物；王法描述後另附制戒敘事。；奪人命或促使死亡；明說因是死非餘者；另附制戒敘事。；未知未見自稱過人聖法；除增上慢；不共住。","ruleNotes":["於和合僧中受具足戒、不還戒而行婬法；條間另有制戒敘事。","聚落或空地不與取隨盜物；王法描述後另附制戒敘事。","奪人命或促使死亡；明說因是死非餘者；另附制戒敘事。","未知未見自稱過人聖法；除增上慢；不共住。"],"key":"maha"},{"id":"E11-PM-mula","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-006-R9-01"],"textKey":"mula-bu-pm","title":"《根本說一切有部戒經》","locator":"T24 no.1454, 501a08–25","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1454.xml，blob 48d3484b60ec9915346706a5b539fbd63d32cf49，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T24n1454_p0501a08","support":"同得學處、不捨學處而作不淨行。；聚落或空閑處他不與物以盜心取；王法描述。；此本明列人或人胎，故意斷命或勸死，彼因死者。；實不得殊勝證悟而自稱知見；除增上慢；波羅市迦、不應共住。","ruleNotes":["同得學處、不捨學處而作不淨行。","聚落或空閑處他不與物以盜心取；王法描述。","此本明列人或人胎，故意斷命或勸死，彼因死者。","實不得殊勝證悟而自稱知見；除增上慢；波羅市迦、不應共住。"],"key":"mula"}],[{"id":"E11-UP-pali","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"theravada-pali","transmissionLabel":"南傳上座部","language":"巴利文","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-009-R9-01"],"key":"pali","textKey":"pali-uposatha","title":"《巴利律》布薩犍度","locator":"Kd2:26.1–26.10","version":"SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-kd/pli-tv-kd2_root-pli-ms.json，blob 82dc229964497c1fa32a14434f13b2d8b1ccac02，2026-12-03實讀指定正文","url":"https://suttacentral.net/pli-tv-kd2","support":"整備場地、等待，未有人來則自行決意。；兩人互相表明清淨。；三人先告知後相向表明清淨。；四人可誦波羅提木叉。26.10 不許以缺席者傳達清淨把三人補成四人。","ruleNotes":["整備場地、等待，未有人來則自行決意。","兩人互相表明清淨。","三人先告知後相向表明清淨。","四人可誦波羅提木叉。26.10 不許以缺席者傳達清淨把三人補成四人。"]},{"id":"E11-UP-dharm","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-009-R9-01"],"key":"dharm","textKey":"dharm-uposatha","title":"《四分律》卷36說戒揵度","locator":"T22 no.1428, 821b14–25","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml，blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0821b14","support":"掃灑、準備座具燈水；一人心念口言三說。；兩人相向三說。；三人各各相向三說。；四人或以上先白後說戒；三人不得受第四人欲清淨而白說戒。","ruleNotes":["掃灑、準備座具燈水；一人心念口言三說。","兩人相向三說。","三人各各相向三說。","四人或以上先白後說戒；三人不得受第四人欲清淨而白說戒。"]},{"id":"E11-UP-mahi-a","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-009-R9-01"],"key":"mahi-a","textKey":"mahi-a-uposatha","title":"《五分律》卷18布薩法","locator":"T22 no.1421, 123b17–24；128a04–09","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml，blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0123b17","support":"等待他人，無人來則心念口言受布薩。；相向說淨，三說。；相向說淨，三說。；四人或以上廣布薩；另段限制集會者與持清淨欲人數。","ruleNotes":["等待他人，無人來則心念口言受布薩。","相向說淨，三說。","相向說淨，三說。","四人或以上廣布薩；另段限制集會者與持清淨欲人數。"]},{"id":"E11-UP-sarva","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-009-R9-01"],"key":"sarva","textKey":"sarva-uposatha","title":"《十誦律》卷22布薩法","locator":"T23 no.1435, 159c12–160a15；160a27–160b08","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml，blob 72c82cf81242c8ced0369d61a7a17786671d4e31，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0159c12","support":"掃塔、整備，等待；未有人來則自行心念口言。；一處集三語作布薩，不誦戒本。；一處集三語作布薩，不誦戒本。；四人同處廣誦；二至四人不取與清淨，過四人另有病者條件。","ruleNotes":["掃塔、整備，等待；未有人來則自行心念口言。","一處集三語作布薩，不誦戒本。","一處集三語作布薩，不誦戒本。","四人同處廣誦；二至四人不取與清淨，過四人另有病者條件。"]},{"id":"E11-UP-maha","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-009-R9-01"],"key":"maha","textKey":"maha-uposatha","title":"《摩訶僧祇律》卷27四布薩","locator":"T22 no.1425, 450b08–22","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml，blob 88041d071b2c60e6705815f8dbed9b28a0c6728e，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0450b08","support":"整備並待客；無人來自行受布薩，有罪另待如法除。；相向說淨；有罪先如法悔。；三人亦如是。；四人廣誦波羅提木叉。","ruleNotes":["整備並待客；無人來自行受布薩，有罪另待如法除。","相向說淨；有罪先如法悔。","三人亦如是。","四人廣誦波羅提木叉。"]},{"id":"E11-UP-mula","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢譯","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","independence":"古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。","supportedClaimIds":["C11-009-R9-01"],"key":"mula","textKey":"mula-uposatha","title":"《根本說一切有部百一羯磨》卷3","locator":"T24 no.1453, 469a17–469b09","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml，blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b，2026-12-03實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T24n1453_p0469a17","support":"整備、觀望；無人來心念口言守持長淨。；對首更互作法。；更互作法。；滿四人如法長淨、不取欲淨；五人以上有因緣另有開許。","ruleNotes":["整備、觀望；無人來心念口言守持長淨。","對首更互作法。","更互作法。","滿四人如法長淨、不取欲淨；五人以上有因緣另有開許。"]}]);

(function installTenDeeds(){
 const root=document.getElementById("ten");if(!root||!root.querySelector("#ten-return"))return;
 const q=s=>root.querySelector(s);
 let receipt=false,returned=false,account=null,previous=null,moveVersion=0;
 function describe(entry){
  if(!entry)return "尚未填寫物品紀錄。";
  return entry.said!==entry.observed?"錯誤紀錄：填寫當時包包仍在活動室，卻寫成已歸還。":entry.said?"如實紀錄：填寫當時包包已交回服務台。":"如實紀錄：填寫當時包包尚未交回服務台。";
 }
 function paint(){
  q("#ten-receipt").setAttribute("opacity",receipt?"1":"0");
  q("#ten-bag").setAttribute("transform",returned?"translate(160 0)":"translate(0 0)");
  q("#ten-stamp").setAttribute("aria-pressed",String(receipt));
  q("#ten-return").disabled=returned;q("#ten-retrieve").disabled=!returned;
  q("#ten-record").textContent=describe(account);
  q("#ten-record-current").textContent=!account?"尚無紀錄可供比對。":account.moveVersion===moveVersion?"物品自填寫後未移動。":account.said!==account.observed?"位置曾變動；後來碰巧吻合也不能把先前錯誤改成如實。":account.observed!==returned?"現在位置已變，舊紀錄是當時所見；請另行更新。":"物品曾移動，現在回到原位置；舊紀錄仍是當時所見。";
  q("#ten-prior-record").textContent=previous?"前一筆（保留原判斷）："+describe(previous):"尚無前一筆紀錄。";
  q("#ten-result").textContent=(receipt?"有流程貼紙；":"無流程貼紙；")+(returned?"包包已在服務台。":"包包仍在原處。")+" "+(!account?"尚未留下紀錄。":account.said!==account.observed?"記錄與當時行為沒有可靠對應。":"記錄保留填寫時所見。")+" 貼紙不移動包包。";
 }
 function write(said){previous=account;account={said,observed:returned,moveVersion};paint()}
 function move(next){if(returned===next)return;returned=next;moveVersion++;paint()}
 q("#ten-stamp").addEventListener("click",()=>{receipt=!receipt;paint()});
 q("#ten-return").addEventListener("click",()=>move(true));
 q("#ten-retrieve").addEventListener("click",()=>move(false));
 q("#ten-claim").addEventListener("click",()=>write(true));
 q("#ten-truth").addEventListener("click",()=>write(returned));
 q("#ten-reset").addEventListener("click",()=>{receipt=false;returned=false;account=null;previous=null;moveVersion=0;paint()});
 paint();
})();

(function installMoney(witnesses){
 const root=document.getElementById("vinaya-money-comparison");
 if(!root||!root.querySelector("#money-version"))return;
 const q=s=>root.querySelector(s);
 let place="donor";
 const notes=new Map(witnesses.map(w=>[w.key,w]));
 function paint(){
  const w=notes.get(q("#money-version").value);
  q("#money-coin").setAttribute("transform",place==="direct"?"translate(100 0)":place==="proxy"?"translate(200 0)":"translate(0 0)");
  q("#money-place").textContent=place==="direct"?"錢已交到比丘手中。":place==="proxy"?"錢已由他人代比丘收取。":"錢仍由施主保管，尚未交付。";
  q("#money-interpretation").textContent=place==="donor"?"尚未發生收受或代收。這不是對其他行為的戒律裁決。":place==="direct"?"本情境已發生直接收取；請比對所選律本的條件。":"改由他人代取，並沒有把所選律本中的代收條款消除。請比對適用條件。";
  q("#money-note").textContent=w.support;q("#money-locator").textContent=w.locator;q("#money-link").href=w.url;
  q("#money-direct").disabled=place!=="donor";q("#money-proxy").disabled=place!=="donor";q("#money-undo").disabled=place==="donor";
 }
 q("#money-version").addEventListener("change",paint);
 q("#money-direct").addEventListener("click",()=>{if(place==="donor")place="direct";paint()});
 q("#money-proxy").addEventListener("click",()=>{if(place==="donor")place="proxy";paint()});
 q("#money-undo").addEventListener("click",()=>{place="donor";paint()});
 q("#money-reset").addEventListener("click",()=>{place="donor";q("#money-version").value="pali";paint()});
 paint();
})([{"id":"E11-MONEY-pali","key":"pali","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"money-pali","transmissionKey":"theravada-pali","transmissionLabel":"南傳上座部","language":"巴利文","title":"比丘廣律第18捨墮戒 Rūpiyasikkhāpada","locator":"pli-tv-bu-vb-np18:1.1–1.28.1、2.5–2.52、2.59.1–2.63","version":"SuttaCentral Mahāsaṅgīti bilara-data；blob ee44cd469ef05a1572f56a96820fdd725fcc5997；2026-12-03 實讀指定正文","url":"https://suttacentral.net/pli-tv-bu-vb-np18","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"自己取、使別人取、接受他人為自己放置的金銀貨幣；列僧中捨、悔過及指定處置。遺落物暫存以待物主另有不犯條件。","independence":"不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。","supportedClaimIds":["C11-008-R9-01"]},{"id":"E11-MONEY-dharm","key":"dharm","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"money-dharm","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢譯","title":"《四分律》卷8","locator":"T22 no.1428, 619b23–619c10","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0619b23","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"自手捉錢、金銀、教人捉、置地受，列捨墮；另有守園人或信樂優婆塞、淨物及施物不返還的處置。","independence":"不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。","supportedClaimIds":["C11-008-R9-01"]},{"id":"E11-MONEY-mahi","key":"mahi","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"money-mahi","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢譯","title":"《彌沙塞部和醯五分律》卷5 第30事","locator":"T22 no.1421, 37a27–37b06（第30事回指前事）","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0037a27","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"難陀、跋難陀自捉金銀及錢、教人捉、人施亦受；戒語列自捉、使人捉、發心受，餘回指前一事。","independence":"不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。","supportedClaimIds":["C11-008-R9-01"]},{"id":"E11-MONEY-sarva","key":"sarva","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"money-sarva","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢譯","title":"《十誦比丘波羅提木叉戒本》","locator":"T23 no.1436, 473b29–473c03","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1436.xml；blob 8363125203f73a7f64e4fd28ff622371677134aa；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T23n1436_p0473b29","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"自手取金銀、使人取、教他取，列捨墮；相鄰條文另列以金銀買物及販賣。此次限定戒本，不以之代替廣律全部釋罪。","independence":"不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。","supportedClaimIds":["C11-008-R9-01"]},{"id":"E11-MONEY-maha","key":"maha","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"money-maha","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢譯","title":"《摩訶僧祇律》卷10","locator":"T22 no.1425, 311a07–09、311b10–25","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0311b10","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"自手捉生色、似色或使人捉舉，貪著者列捨墮；生色為金、似色為銀，並說市用物。病人得使淨人畜，莫貪著；不可略去條件。","independence":"不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。","supportedClaimIds":["C11-008-R9-01"]},{"id":"E11-MONEY-mula","key":"mula","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"money-mula","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢譯","title":"《根本說一切有部毘奈耶》卷21 第18學處","locator":"T23 no.1442, 740c05–740c22","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1442.xml；blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T23n1442_p0740c05","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"自手捉金銀錢等、教人捉列捨墮；另列十八類指示並區別教取與實際捉舉。完整捨悔流程回指前文，本次不宣稱已逐段校勘。","independence":"不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。","supportedClaimIds":["C11-008-R9-01"]}]);

(function installSima(witnesses){
 const root=document.getElementById("vinaya-sima-comparison");if(!root||!root.querySelector("#sima-version"))return;
 const q=s=>root.querySelector(s),wm=new Map(witnesses.map(w=>[w.key,w]));
 let old=true,overlap=false;
 function paint(){
  const w=wm.get(q("#sima-version").value);
  q("#sima-old").setAttribute("opacity",old?"1":"0");
  q("#sima-new").setAttribute("transform",overlap?"translate(-88 0)":"translate(0 0)");
  q("#sima-overlap").setAttribute("opacity",old&&overlap?"1":"0");
  q("#sima-result").textContent=!old?"舊界圖層已收起；畫面不是實際解界或結界作法。":overlap?"兩個圖層現在相涉。請核對所選律文；不同傳承的具體規則與適用情境不可混同。":"兩個圖層現在分離；這不表示作法的其他條件都已符合。";
  q("#sima-note").textContent=w.support;q("#sima-locator").textContent=w.locator;q("#sima-link").href=w.url;
  q("#sima-shift").disabled=overlap;q("#sima-separate").disabled=!overlap;
  q("#sima-remove").disabled=!old;q("#sima-restore").disabled=old;
 }
 q("#sima-version").addEventListener("change",paint);
 q("#sima-shift").addEventListener("click",()=>{overlap=true;paint()});
 q("#sima-separate").addEventListener("click",()=>{overlap=false;paint()});
 q("#sima-remove").addEventListener("click",()=>{old=false;paint()});
 q("#sima-restore").addEventListener("click",()=>{old=true;paint()});
 q("#sima-reset").addEventListener("click",()=>{old=true;overlap=false;q("#sima-version").value="pali";paint()});
 paint();
})([{"id":"E11-SIMA-pali","key":"pali","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"sima-pali","transmissionKey":"theravada-pali","transmissionLabel":"南傳上座部","language":"巴利文","title":"巴利律 布薩犍度 Kd2","locator":"pli-tv-kd2:6.1–2、7.1–2、12.5–6、13.1–2","version":"SuttaCentral Mahāsaṅgīti bilara-data；blob 82dc229964497c1fa32a14434f13b2d8b1ccac02；2026-12-03 實讀指定正文","url":"https://suttacentral.net/pli-tv-kd2","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"共同住處、共同布薩，以界相及僧團作法界定；界量至三由旬；跨河須有常船或常橋；解除程序與禁止後界相涉、覆蓋明列。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-011-R9-01"]},{"id":"E11-SIMA-dharm","key":"dharm","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"sima-dharm","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢譯","title":"《四分律》卷35","locator":"T22 no.1428, 819b03–29、819c14–23、820a18–29、820b01–12","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0819b03","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"四方界相、一住處一說戒；欲改廣狹先解前界，合二住處亦各先解。820a22–25 是不失衣界的隔急流河常橋條件，不等於巴利共同住處跨河條件。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-011-R9-01"]},{"id":"E11-SIMA-mahi","key":"mahi","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"sima-mahi","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢譯","title":"《彌沙塞部和醯五分律》卷18","locator":"T22 no.1421, 124a01–19","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0124a01","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"界量至三由旬；不唱四方界相、兩界相入等不成。二住處欲共同布薩等先各解本界，再共結。河湖海不得結作界，水中另列自然界條件。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-011-R9-01"]},{"id":"E11-SIMA-sarva","key":"sarva","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"sima-sarva","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢譯","title":"《十誦律》卷22","locator":"T23 no.1435, 158b07–17、159a08–22","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0158b07","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"一至十拘盧舍，唱四方界相，作共住一布薩界；欲縮廣先捨本界。未結界的聚落及空處另有規定；空處方一拘盧舍。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-011-R9-01"]},{"id":"E11-SIMA-maha","key":"maha","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"sima-maha","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢譯","title":"《摩訶僧祇律》大正藏卷8","locator":"T22 no.1425, 295b12–27、296a16–296b07","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0295b12","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"河水三處、河中有洲五處作羯磨。避難可在指定三由旬內另設共同布薩界，繼續移動先捨先界；突發危難有另條。此非一般新舊界相涉規則的完整核證。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-011-R9-01"]},{"id":"E11-SIMA-mula","key":"mula","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"sima-mula","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢譯","title":"《根本說一切有部百一羯磨》","locator":"T24 no.1453, 467a17–467b28、467c01–28、468a01–13","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml；blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T24n1453_p0467a17","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"以界標作同住長淨界，另列解大界及小界場程序；兩瑜膳那半；未解前界不得重結、不得相涉入，圍界有指定例外。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-011-R9-01"]}]);

(function installQuorum(witnesses,actions){
 const root=document.getElementById("vinaya-quorum-comparison");if(!root||!root.querySelector("#quorum-version"))return;
 const q=s=>root.querySelector(s),wm=new Map(witnesses.map(w=>[w.key,w])),am=new Map(actions.map(a=>[a.key,a]));
 let count=4,excluded=0;
 function paint(){
  const w=wm.get(q("#quorum-version").value),a=am.get(q("#quorum-act").value),required=w.thresholds[a.key],eligible=count-(excluded?1:0);
  for(const g of root.querySelectorAll("[data-quorum-seat]")){
   const n=Number(g.dataset.quorumSeat),state=n>count?"empty":n===excluded?"excluded":"qualified";
   g.setAttribute("data-state",state);g.setAttribute("opacity",state==="empty"?".35":"1");
   const dot=g.querySelector("circle");dot.setAttribute("fill",state==="excluded"?"#b77b41":state==="qualified"?"#669c83":"none");dot.setAttribute("fill-opacity",state==="empty"?"0":".42");dot.setAttribute("stroke-dasharray",state==="excluded"?"3 2":"none");
  }
  q("#quorum-count").textContent="在場示意 "+count+" 人；其中 "+(excluded?1:0)+" 席假設不計入；可計入定數 "+eligible+" 人。";
  q("#quorum-exclude").textContent=excluded?"恢復該席計入":"假設最後一席不計入";q("#quorum-exclude").setAttribute("aria-pressed",String(Boolean(excluded)));
  q("#quorum-add").disabled=count===20;q("#quorum-remove").disabled=count===1;
  for(const b of root.querySelectorAll("[data-quorum-count]"))b.setAttribute("aria-pressed",String(Number(b.dataset.quorumCount)===count));
  q("#quorum-result").textContent=a.label+"｜"+(required===null?"此指定總表未單獨列明此項定數；保留待查，不從省略推定作法。":eligible<required?"所列 "+required+" 人定數未達：尚差 "+(required-eligible)+" 人。":"達到該總表所列 "+required+" 人門檻；仍須另查資格、界域、作法與其他條件。不是效力認證。");
  q("#quorum-note").textContent=w.support;q("#quorum-locator").textContent=w.locator;q("#quorum-link").href=w.url;
 }
 function setCount(n){count=n;if(excluded>count)excluded=0;paint()}
 q("#quorum-version").addEventListener("change",paint);q("#quorum-act").addEventListener("change",paint);
 for(const b of root.querySelectorAll("[data-quorum-count]"))b.addEventListener("click",()=>setCount(Number(b.dataset.quorumCount)));
 q("#quorum-add").addEventListener("click",()=>{if(count<20)setCount(count+1)});
 q("#quorum-remove").addEventListener("click",()=>{if(count>1)setCount(count-1)});
 q("#quorum-exclude").addEventListener("click",()=>{excluded=excluded?0:count;paint()});
 q("#quorum-reset").addEventListener("click",()=>{count=4;excluded=0;q("#quorum-version").value="pali";q("#quorum-act").value="center";paint()});paint();
})([{"id":"E11-QUORUM-pali","key":"pali","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"Kd9","transmissionKey":"theravada-pali","transmissionLabel":"南傳上座部","language":"巴利文","title":"《巴利律》瞻波犍度 Kd9","locator":"Kd9:4.1.1–10、4.2.1–48","version":"SuttaCentral bilara-data published root-pli-ms；blob 774537dc26f65ebebc6ee14016af2fe870aaf2b2；2026-12-03 實讀指定正文","url":"https://suttacentral.net/pli-tv-kd9/pli/ms","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"四人排除受具、自恣、出罪；五人排除中地受具、出罪；十人排除出罪；二十及以上。4.2 另列不能充足定數的身分及情形，包括該羯磨所作對象。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-010-R9-01"],"thresholds":{"center":10,"border":5,"invite":5,"restore":20,"forfeit":null}},{"id":"E11-QUORUM-dharm","key":"dharm","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1428-44","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢譯","title":"《四分律》卷44・瞻波揵度","locator":"T22.886a22–b08","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0886a22","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"四人除自恣、受大戒、出罪；五人在中地除受大戒、出罪；十人除出罪；二十及以上。缺一人或以不符資格者補數，非如法羯磨。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-010-R9-01"],"thresholds":{"center":10,"border":5,"invite":5,"restore":20,"forfeit":null}},{"id":"E11-QUORUM-mahi","key":"mahi","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1421-24","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢譯","title":"《彌沙塞部和醯五分律》卷24","locator":"T22.162c13–25","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0162c13","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"四、五、十、二十、無量比丘僧。四人除受戒、出罪，未單列自恣，不能由省略核定其全部程序。五人於中地除受戒、出罪，於邊國除出罪；十人除出罪；二十人一切羯磨。第四人不合法定資格時不成，另區分異議是否成立。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-010-R9-01"],"thresholds":{"center":10,"border":5,"invite":null,"restore":20,"forfeit":null}},{"id":"E11-QUORUM-maha","key":"maha","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1425-24","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢譯","title":"《摩訶僧祇律》卷24","locator":"T22.422b03–14、b20–22","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0422b03","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"四眾列布薩等；五眾列受自恣、輸那邊地受具足、一切尼薩耆；十眾列比丘及比丘尼受具足，二十眾列阿浮呵那（出罪）。另列人現前、依法、和合等條件，不外推所有尼律程序。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-010-R9-01"],"thresholds":{"center":10,"border":5,"invite":5,"restore":20,"forfeit":5}},{"id":"E11-QUORUM-mula","key":"mula","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1453-quorum","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢譯","title":"《根本說一切有部百一羯磨》","locator":"T24.468b12–19","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml；blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b；2026-12-03 實讀指定正文","url":"https://cbetaonline.dila.edu.tw/zh/T24n1453_p0468b12","rights":"古代律藏正文定位及自撰白話；不重製現代譯文或註疏","support":"四人除隨意（自恣）、近圓（受具）、二十眾出罪；五人除中地近圓、出罪；十人除出罪；二十及以上可秉一切羯磨。此為該傳承律藏羯磨文本指定總表。","independence":"不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。","supportedClaimIds":["C11-010-R9-01"],"thresholds":{"center":10,"border":5,"invite":5,"restore":20,"forfeit":null}}],[{"key":"center","label":"中地受具足戒"},{"key":"border","label":"邊地受具足戒"},{"key":"invite","label":"僧眾自恣作法"},{"key":"restore","label":"出罪（特定僧殘處分）"},{"key":"forfeit","label":"尼薩耆（捨墮）"}]);

(function installBrahma(){
 const root=document.getElementById("brahma-net");if(!root||!root.querySelector("#brahma-next"))return;
 const q=s=>root.querySelector(s);let step=0,record=false,assumed=false;
 function paint(){
  q("#brahma-first").setAttribute("opacity","1");
  q("#brahma-wish").setAttribute("opacity",step>=1?"1":"0");
  q("#brahma-later").setAttribute("opacity",step>=2?"1":"0");
  q("#brahma-claim-arrow").setAttribute("opacity",assumed?"1":"0");
  q("#brahma-log").setAttribute("opacity",record?"1":"0");
  q("#brahma-prev").disabled=step===0;q("#brahma-next").disabled=step===2;
  q("#brahma-inspect").disabled=step!==2||record;q("#brahma-assume").disabled=step!==2||assumed;
  q("#brahma-retract").disabled=!assumed;
  q("#brahma-state").textContent=["第一幕：第一位社團成員先到活動室。","第二幕：他心想，希望其他人來。","第三幕：另外兩位成員到達。這是先後次序，並未證明原因。"][step];
  q("#brahma-record").textContent=record?"你查到更早的紀錄：另兩人早已收到主辦人的行程通知，依通知到場。這是現代虛構案卷中原先沒看見的條件。":"較早的到場通知尚未查閱。";
  q("#brahma-result").textContent=assumed?(record?"紅色虛線仍只是待撤回的因果假設；新紀錄提供其他原因，不能用先後證成創造或控制。":"紅色虛線是你提出的因果假設，尚無證據支持；可查閱更早紀錄。"):(record?"已把先後觀察與因果推論分開；保留通知的證據，不把願望冒充原因。":"先記錄實際可見的事件，保留原因的判斷。");
 }
 q("#brahma-next").addEventListener("click",()=>{if(step<2){step++;paint()}});
 q("#brahma-prev").addEventListener("click",()=>{if(step>0){step--;record=false;assumed=false;paint()}});
 q("#brahma-inspect").addEventListener("click",()=>{if(step===2){record=true;paint()}});
 q("#brahma-assume").addEventListener("click",()=>{if(step===2){assumed=true;paint()}});
 q("#brahma-retract").addEventListener("click",()=>{assumed=false;paint()});
 q("#brahma-reset").addEventListener("click",()=>{step=0;record=false;assumed=false;paint()});paint();
})();
(function installBrahmaWindow(root,rows){
 if(!root||!root.querySelector("#brahma-window"))return;
 const q=s=>root.querySelector(s);let start=3,saved=null;
 function paint(){
  for(const el of root.querySelectorAll("[data-brahma-window-record]"))el.setAttribute("opacity",Number(el.dataset.brahmaWindowRecord)>=start?"1":"0");
  for(const el of root.querySelectorAll("[data-brahma-window-hidden]"))el.setAttribute("opacity",Number(el.dataset.brahmaWindowHidden)<start?"1":"0");
  q("#brahma-window-start").textContent="目前可查閱的紀錄："+(4-start)+"／4 段。未查閱的區間不能用想像補上。";
  q("#brahma-window-earlier").disabled=start===0;q("#brahma-window-later").disabled=start===3;
  q("#brahma-window-list").innerHTML=rows.slice(start).map(x=>"<li>"+x[0]+"</li>").join("");
  q("#brahma-window-conclusion").textContent=rows[start][1];
  q("#brahma-window-saved").textContent=saved===null?"尚未記下原先的觀察範圍。":"原先記下："+(4-saved)+" 段；目前："+(4-start)+" 段。"+(start<saved?"你取得了更早的紀錄，原先的推論需要重新檢視。":start>saved?"目前視窗縮小；曾讀到的較早紀錄不在本次視窗內。":"觀察範圍相同，不代表已知道所有事情。");
 }
 q("#brahma-window-earlier").addEventListener("click",()=>{if(start>0)start--;paint()});
 q("#brahma-window-later").addEventListener("click",()=>{if(start<3)start++;paint()});
 q("#brahma-window-save").addEventListener("click",()=>{saved=start;paint()});
 q("#brahma-window-reset").addEventListener("click",()=>{start=3;saved=null;paint()});
 paint();
})(document.getElementById("brahma-net"),[["主辦人發出行程通知","時間窗打開到通知：在這份虛構案卷，乙、丙早已收到通知並依通知到場。願望不再是唯一可考慮的解釋。"],["甲依行程先到","你看見甲到場的時間。先到不等於一直存在於此，更不是創造他人的證據。"],["甲希望其他人來","你也看見甲的願望，但願望與後來有人到達的先後仍不足以確認因果。"],["乙、丙到場，甲已在場","晚到者只看到甲已經在場，不能由沒看到甲到達就斷定甲永遠在此。"]]);

(function installFruit(replay){const root=document.getElementById("path");if(!root)return;const q=s=>root.querySelector(s);let role=0,stage=0;const roles=replay.roles;function draw(){q("#fruit-role").textContent=roles[role];q("#fruit-role-note").textContent=replay.notes[role];q("#fruit-person").setAttribute("transform",stage?"translate(88 0)":"translate(0 0)");q("#fruit-work").setAttribute("opacity",stage?"0":"1");q("#fruit-robe").setAttribute("opacity",stage?"1":"0");q("#fruit-seat").setAttribute("opacity",stage===2?"1":"0");q("#fruit-king").setAttribute("transform",stage===2?"translate(0 -18)":"translate(0 0)");q("#fruit-outcome").textContent=replay.outcomes[stage];q("#fruit-next").disabled=stage===2;q("#fruit-prev").disabled=stage===0;q("#fruit-next").textContent=stage===0?"看他出家修道":"看國王如何回應";q("#fruit-servant").setAttribute("aria-pressed",String(role===0));q("#fruit-dependent").setAttribute("aria-pressed",String(role===1));}q("#fruit-servant").addEventListener("click",()=>{role=0;stage=0;draw()});q("#fruit-dependent").addEventListener("click",()=>{role=1;stage=0;draw()});q("#fruit-next").addEventListener("click",()=>{if(stage<2)stage++;draw()});q("#fruit-prev").addEventListener("click",()=>{if(stage>0)stage--;draw()});q("#fruit-reset").addEventListener("click",()=>{role=0;stage=0;draw()});draw();})({"roles":["王家僕役","另一受王權支配者"],"notes":["兩本共同：王家僕役。","巴利：納稅務農居士。漢譯：寄居、領王廩賜客民。"],"outcomes":["他原本在王權支配下生活。","他出家修道。佛問：王還會叫他回去服役嗎？","經中的王說不會，反而迎接、禮敬、請坐。這是王在經中承認的現世成果，不是保證人人出家都獲相同待遇。"]});
(function installFruitEnding(versions,doc=document){
 const root=doc.getElementById("fruit-ending");if(!root)return;const q=s=>root.querySelector(s);let mode=0;const stages=[0,0];
 function draw(){const stage=stages[mode],v=versions[mode];q("#fruit-end-pali").setAttribute("aria-pressed",String(mode===0));q("#fruit-end-han").setAttribute("aria-pressed",String(mode===1));q("#fruit-ack-sheet").setAttribute("transform",stage>=1?"translate(0 0)":"translate(-70 0)");q("#fruit-ack-sheet").setAttribute("opacity",stage>=1?"1":".25");q("#fruit-impact-sheet").setAttribute("opacity",stage===2?"1":".25");q("#fruit-ack-text").textContent=stage>=1?v.ack:"尚未翻到王承認過失的一幕。";q("#fruit-impact-text").textContent=stage===2?v.after:"尚未翻到王離開後的一幕。";q("#fruit-ending-note").textContent=v.note;q("#fruit-ack-link").href=v.ackUrl;q("#fruit-impact-link").href=v.afterUrl;q("#fruit-ack").disabled=stage>=1;q("#fruit-impact").disabled=stage!==1;q("#fruit-end-back").disabled=stage===0;q("#fruit-end-result").textContent=stage===2?"兩段記錄同時保留：接受悔過，不等於已發生的障礙不存在。":stage===1?"已翻到悔過；還沒有讀到王離開後的結尾。":"選擇版本後，可依次重播兩幕。";}
 q("#fruit-end-pali").addEventListener("click",()=>{mode=0;draw()});q("#fruit-end-han").addEventListener("click",()=>{mode=1;draw()});q("#fruit-ack").addEventListener("click",()=>{if(stages[mode]===0)stages[mode]=1;draw()});q("#fruit-impact").addEventListener("click",()=>{if(stages[mode]===1)stages[mode]=2;draw()});q("#fruit-end-back").addEventListener("click",()=>{stages[mode]=Math.max(0,stages[mode]-1);draw()});q("#fruit-end-reset").addEventListener("click",()=>{mode=0;stages.fill(0);draw()});draw();
})([{"label":"巴利《長部》DN 2","ack":"王承認為王權殺害父王，請佛接受過失以便未來防護。佛承認過失確實發生，接受他依法改正。","after":"王離開後，佛說王已受損傷；若未殺父，他本可在這一座上得法眼淨。","ackUrl":"https://suttacentral.net/dn2/pli/ms#99.6","afterUrl":"https://suttacentral.net/dn2/pli/ms#102.1","note":"巴利次序：歸依 → 認過 → 依法改正及未來防護。"},{"label":"漢譯《長阿含》第27經","ack":"王承認迷於五欲而殺父，請佛接受悔過。佛說能在賢聖法中悔過即自饒益，受其悔過；王後來歸依並承諾五戒。","after":"王離開後，佛說罪咎損減、已拔重咎，同時仍指出若沒有殺父，當時本可得法眼淨。","ackUrl":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0109b13","afterUrl":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0109b26","note":"漢譯次序：認過 → 受悔過 → 歸依及五戒承諾；結尾另說罪咎損減。"}]);

(function installMeritCases(caseData){
 const root=document.getElementById("myths");if(!root||!root.querySelector("#myth-inspect"))return;
 const q=s=>root.querySelector(s),fresh=()=>({stage:0,unsupported:false,supported:false});let active="box",states={box:fresh(),weather:fresh(),unknown:fresh()},donated=false;
 let message="draft";
 function paint(){
 const cur=states[active],info=caseData[active],inspected=cur.stage>0;
 for(const el of root.querySelectorAll("[data-myth-case-art]"))el.setAttribute("opacity",el.dataset.mythCaseArt===active?"1":"0");
 q("#myth-incident").setAttribute("opacity",active==="box"&&inspected?"1":"0");
 q("#myth-weather-incident").setAttribute("opacity",active==="weather"&&inspected?"1":"0");
 q("#myth-unknown-incident").setAttribute("opacity",active==="unknown"&&inspected?"1":"0");
 q("#myth-arrow").setAttribute("opacity",cur.unsupported?"1":"0");
 q("#myth-help-mark").setAttribute("opacity",cur.supported?"1":"0");
 for(const b of root.querySelectorAll("[data-myth-case]"))b.setAttribute("aria-pressed",String(b.dataset.mythCase===active));
 q("#myth-inspect").disabled=inspected;q("#myth-inspect-more").disabled=cur.stage!==1;q("#myth-attribute").disabled=cur.unsupported;q("#myth-withdraw").disabled=!cur.unsupported;q("#myth-help").disabled=cur.supported;
 q("#myth-case-report").textContent=info.report;
 q("#myth-observation").textContent=inspected?"案卷："+info.clue+(cur.stage===2?" "+info.more:" 仍可查閱紀錄的缺口。"):"尚未查閱事件紀錄；原因未知。";
 q("#myth-verdict").textContent=cur.unsupported?"虛線是「必然因宿業」的推論；現有紀錄不足以證明，不能用它責怪當事人。":inspected?info.boundary+" 未知部分仍未知；不以宗教說法替代醫療。":"暫不判定原因，可先查事件紀錄。";
 q("#myth-help-result").textContent=cur.supported?info.help+" 這是協助紀錄，不是療效。":"即使原因未知，也可以先詢問當事人的需要。";
 q("#myth-case-log").textContent="本案：已讀 "+cur.stage+"／2 段紀錄；"+(cur.unsupported?"尚未撤回武斷推論":"未保留武斷推論")+"；"+(cur.supported?"已詢問協助需要":"尚未詢問協助需要")+"。";
 const sent=message==="sent"||message==="corrected";
 const corrected=message==="corrected";
 const messageLabel={draft:"待處理草稿",discarded:"草稿已放棄",sent:"已送出",corrected:"已送出"}[message];
 const outcome={
   draft:"你看到隔壁據點的簽收紀錄，知道草稿內容不實。現在可以放棄草稿，或模擬照樣送出。",
   discarded:"草稿已放棄。群組沒有收到這則訊息，物資的交付狀態照舊。",
   sent:"原訊息已出現在群組，現在還可以另外送出更正。",
   corrected:"群組已收到更正，也保留原訊息。有人是否已轉傳，這份紀錄沒有資料。"
 };
 q("#myth-box").setAttribute("transform",donated?"translate(94 0)":"translate(0 0)");
 q("#myth-message").setAttribute("opacity",sent?"1":"0");
 q("#myth-correction").setAttribute("opacity",corrected?"1":"0");
 q("#myth-donate").disabled=donated;
 q("#myth-send").disabled=message!=="draft";
 q("#myth-discard").disabled=message!=="draft";
 q("#myth-repair").disabled=message!=="sent";
 q("#myth-ledger").textContent="物資："+(donated?"已交付":"尚未交付")+"；虛假訊息："+messageLabel+"；更正："+(corrected?"已另行送出":"尚未送出")+"。";
 q("#myth-action-result").textContent=outcome[message];
 }
 for(const b of root.querySelectorAll("[data-myth-case]"))b.addEventListener("click",()=>{active=b.dataset.mythCase;paint()});
 q("#myth-inspect").addEventListener("click",()=>{if(states[active].stage===0)states[active].stage=1;paint()});
 q("#myth-inspect-more").addEventListener("click",()=>{if(states[active].stage===1)states[active].stage=2;paint()});
 q("#myth-attribute").addEventListener("click",()=>{states[active].unsupported=true;paint()});
 q("#myth-withdraw").addEventListener("click",()=>{states[active].unsupported=false;paint()});
 q("#myth-help").addEventListener("click",()=>{states[active].supported=true;paint()});
 q("#myth-case-reset").addEventListener("click",()=>{states[active]=fresh();paint()});
 q("#myth-donate").addEventListener("click",()=>{donated=true;paint()});
 q("#myth-send").addEventListener("click",()=>{if(message==="draft")message="sent";paint()});
 q("#myth-discard").addEventListener("click",()=>{if(message==="draft")message="discarded";paint()});
 q("#myth-repair").addEventListener("click",()=>{if(message==="sent")message="corrected";paint()});
 q("#myth-reset").addEventListener("click",()=>{
   active="box";states={box:fresh(),weather:fresh(),unknown:fresh()};
   donated=false;message="draft";paint();
 });
 paint();
})({"box":{"label":"搬箱後膝部疼痛","report":"當事人說搬箱後膝部疼痛；目前不知道完整原因。","clue":"搬箱時碰到桌角，之後說膝部疼痛。","more":"紀錄沒有醫療評估，也沒有完整身體狀況資料。","boundary":"可以保留碰撞這項線索，不能由它診斷所有疼痛來源。","help":"已詢問當事人需要什麼協助，並表示可協助尋求適當專業評估。"},"weather":{"label":"戶外活動時感到不舒服","report":"當事人說戶外活動時覺得不舒服；原因仍未知。","clue":"活動紀錄顯示當時有冷風，當事人說感覺很冷。","more":"只記到環境與當事人描述，未取得完整身體狀況或其他可能條件。","boundary":"冷風是這份案卷的可知環境線索，不是確定的病因。","help":"已詢問是否需要休息、移到較舒適處或其他協助，不保證症狀消失。"},"unknown":{"label":"沒有完整事件紀錄的不適","report":"當事人說今天感到不舒服；還沒有可用的事件線索。","clue":"現有紀錄只有當事人的描述，未記錄原因。","more":"再次查閱仍找不到足夠資料；不把缺漏當作某種原因的證據。","boundary":"不知道原因就是不知道；不能用一個宗教假設填補缺少的資料。","help":"已詢問是否需要協助，並尊重當事人的說法；沒有自稱找到原因。"}});

(function(){const root=document.getElementById("practice");if(!root||!root.querySelector("#practice-kit"))return;const q=s=>root.querySelector(s);let gift=false,conduct=false,cultivate=false,share=false,clarified=false;function paint(){q("#practice-parcel").setAttribute("transform",gift?"translate(112 0)":"translate(0 0)");q("#practice-tool").setAttribute("transform",conduct?"translate(112 0)":"translate(0 0)");q("#practice-space").setAttribute("opacity",cultivate?"1":"0");q("#practice-card").setAttribute("opacity",share?"1":"0");q("#practice-gift-state").textContent=gift?"物資已交到鄰居手中":"物資仍在自己手上";q("#practice-conduct-state").textContent=conduct?"借來的工具已還給主人":"工具仍未歸還";q("#practice-cultivate-state").textContent=cultivate?"已模擬停一下，觀察怒意再回應":"尚未模擬停下觀察";q("#practice-share-state").textContent=share?"已把經文要點交給鄰居；理解與實踐仍是另一件事":"尚未分享教法卡";q("#practice-gift").disabled=gift;q("#practice-return").disabled=conduct;q("#practice-pause").disabled=cultivate;q("#practice-share").disabled=share;q("#practice-clarify").disabled=!share||clarified;q("#practice-dialogue").textContent=clarified?"你的回應：三種福業事並列，不是互相抵銷；工具要另行歸還。鄰居是否理解仍未知。":share?"鄰居追問：收到教法卡，那你就不用還借來的工具了嗎？":"教法卡還未交付，沒有鄰居的回覆。";}q("#practice-gift").addEventListener("click",()=>{gift=true;paint()});q("#practice-return").addEventListener("click",()=>{conduct=true;paint()});q("#practice-pause").addEventListener("click",()=>{cultivate=true;paint()});q("#practice-share").addEventListener("click",()=>{share=true;paint()});q("#practice-clarify").addEventListener("click",()=>{if(share){clarified=true;paint()}});q("#practice-reset").addEventListener("click",()=>{gift=conduct=cultivate=share=clarified=false;paint()});paint()})();
(function installTruth(stages,doc=document){
 const root=doc.getElementById("four-truths");if(!root)return;
 const q=s=>root.querySelector(s);let stage=0,version="pali";
 function paint(){
  const row=stages[stage];
  q("#truth-wheel").setAttribute("transform","rotate("+row.angle+" 160 76)");
  q("#truth-stage").textContent=row.label;
  for(let i=0;i<4;i++){q("#truth-task-"+i).textContent=row[version][i];const a=q("#truth-passage-"+i),link=row[version+"Links"][i];a.href=link.url;a.textContent=link.label;a.setAttribute("aria-label",link.title+" "+link.label)}
  q("#truth-locator").textContent=row[version==="pali"?"paliLoc":"hanLoc"];
  q("#truth-pali").setAttribute("aria-pressed",String(version==="pali"));
  q("#truth-han").setAttribute("aria-pressed",String(version==="han"));
  q("#truth-status").textContent=(version==="pali"?"巴利傳本（白話意譯）":"漢譯傳本（古經短句）")+"；目前只是閱讀第"+(stage+1)+"轉，不代表已完成任何修證。";
 }
 q("#truth-next").addEventListener("click",()=>{stage=(stage+1)%stages.length;paint()});
 q("#truth-prev").addEventListener("click",()=>{stage=(stage+stages.length-1)%stages.length;paint()});
 q("#truth-pali").addEventListener("click",()=>{version="pali";paint()});
 q("#truth-han").addEventListener("click",()=>{version="han";paint()});
 q("#truth-reset").addEventListener("click",()=>{stage=0;version="pali";paint()});
 paint();
})([{"key":"recognize","label":"第一轉｜認識四項","angle":0,"explain":"先辨認四個教法對象；記住名詞不等於完成修行。","pali":["這是苦聖諦","這是苦集聖諦","這是苦滅聖諦","這是走向苦滅之道的聖諦"],"paliLoc":"SN 56.11:5.1、6.1、7.1、8.1","paliLinks":[{"url":"https://suttacentral.net/sn56.11/pli/ms#5.1","label":"SN 56.11:5.1","title":"苦｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#6.1","label":"SN 56.11:6.1","title":"集｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#7.1","label":"SN 56.11:7.1","title":"滅｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#8.1","label":"SN 56.11:8.1","title":"道｜《相應部》SN 56.11 轉法輪經"}],"han":["此苦聖諦","此苦集","此苦滅","此苦滅道跡聖諦"],"hanLoc":"T02.103c14–17","hanLinks":[{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c14","label":"T02.103c14","title":"苦｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c16","label":"T02.103c16","title":"集｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c16","label":"T02.103c16","title":"滅｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c16","label":"T02.103c16","title":"道｜《雜阿含經》第379經 轉法輪經"}]},{"key":"task","label":"第二轉｜應做的事","angle":120,"explain":"苦要知、集要斷、滅要證、道要修；四項不是同一任務。","pali":["充分認識苦","斷除苦的集起","親自證知苦的止息","修習走向苦滅的道路"],"paliLoc":"SN 56.11:5.2、6.2、7.2、8.2","paliLinks":[{"url":"https://suttacentral.net/sn56.11/pli/ms#5.2","label":"SN 56.11:5.2","title":"苦｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#6.2","label":"SN 56.11:6.2","title":"集｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#7.2","label":"SN 56.11:7.2","title":"滅｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#8.2","label":"SN 56.11:8.2","title":"道｜《相應部》SN 56.11 轉法輪經"}],"han":["苦聖諦知當復知","苦集聖諦已知當斷","苦滅聖諦已知當作證","此苦滅道跡聖諦已知當修"],"hanLoc":"T02.103c17–24","hanLinks":[{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c17","label":"T02.103c17","title":"苦｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c19","label":"T02.103c19","title":"集｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c20","label":"T02.103c20","title":"滅｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c22","label":"T02.103c22","title":"道｜《雜阿含經》第379經 轉法輪經"}]},{"key":"completed","label":"第三轉｜經文所述的完成","angle":240,"explain":"經文敘述佛陀已完成這些任務；讀者轉到此處不等於證悟。","pali":["苦已充分認識","苦的集起已斷","苦的止息已證知","道路已修習"],"paliLoc":"SN 56.11:5.3、6.3、7.3、8.3","paliLinks":[{"url":"https://suttacentral.net/sn56.11/pli/ms#5.3","label":"SN 56.11:5.3","title":"苦｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#6.3","label":"SN 56.11:6.3","title":"集｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#7.3","label":"SN 56.11:7.3","title":"滅｜《相應部》SN 56.11 轉法輪經"},{"url":"https://suttacentral.net/sn56.11/pli/ms#8.3","label":"SN 56.11:8.3","title":"道｜《相應部》SN 56.11 轉法輪經"}],"han":["此苦聖諦已知，知已出","此苦集聖諦已知，已斷出","苦滅聖諦已知、已作證出","苦滅道跡聖諦已知、已修出"],"hanLoc":"T02.103c24–104a02","hanLinks":[{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c24","label":"T02.103c24","title":"苦｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c26","label":"T02.103c26","title":"集｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c27","label":"T02.103c27","title":"滅｜《雜阿含經》第379經 轉法輪經"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c29","label":"T02.103c29","title":"道｜《雜阿含經》第379經 轉法輪經"}]}]);

(function installAnatta(versions,createModel,doc=document){
 const root=doc.getElementById("five-aggregates");if(!root)return;
 const q=x=>root.querySelector(x),model=createModel();let version=0;
 function paint(){
  const {current,earlier}=model.state();
  q("#anatta-cup").setAttribute("transform",current.held?"translate(78 -28)":"translate(0 0)");
  q("#anatta-cup-body").setAttribute("fill",current.light?"#4e80b1":"#858b92");
  q("#anatta-steam").setAttribute("opacity",current.cool?"0":"1");
  q("#anatta-hand").setAttribute("opacity",current.held?"1":"0");
  for(let i=0;i<5;i++){q("#anatta-now-"+i).textContent=current.lines[i];q("#anatta-before-"+i).textContent=earlier?earlier.lines[i]:"尚未留存先前記錄"}
  q("#anatta-touch").disabled=current.held;q("#anatta-release").disabled=!current.held;q("#anatta-cool").disabled=current.cool;
  q("#anatta-light").setAttribute("aria-pressed",String(current.light));
  q("#anatta-status").textContent=(earlier?"先前記錄保持不變，可與當下比較。":"尚未留存先前記錄；可以先存再改變情境。")+" 內心部分是虛構人物自述，不是儀器量測。";
  const v=versions[version];q("#anatta-version").value=v.key;q("#anatta-version-text").textContent=v.description;const loc=q("#anatta-version-loc");loc.replaceChildren();v.passages.forEach((p,i)=>{if(i)loc.append(doc.createTextNode("；"));const a=doc.createElement("a");a.href=p.url;a.textContent=p.label+"（"+p.locator+"）";loc.append(a)});
 }
 for(const k of ["touch","release","cool","light","record","reset"])q("#anatta-"+k).addEventListener("click",()=>{model.act(k);if(k==="reset")version=0;paint()});
 q("#anatta-version").addEventListener("change",()=>{const index=versions.findIndex(v=>v.key===q("#anatta-version").value);if(index>=0)version=index;paint()});paint();
})([{"key":"pali","label":"巴利 SN 22.59","loc":"SN 22.59:2.1–12.3","description":"先以病苦與不能隨意控制論述非我；後以無常、苦、變易問答，說不宜認作我、我所或我是此，最後述厭離、離欲、解脫。部分重複段省略。","passages":[{"key":"control","label":"控制論證","locator":"SN 22.59:2.1–5.5","url":"https://suttacentral.net/sn22.59/pli/ms#2.1"},{"key":"question","label":"無常、苦、非我問答","locator":"SN 22.59:6.1–18","url":"https://suttacentral.net/sn22.59/pli/ms#6.1"},{"key":"ending","label":"如實觀察與解脫","locator":"SN 22.59:7.1–12.3","url":"https://suttacentral.net/sn22.59/pli/ms#7.1"}]},{"key":"sa","label":"雜阿含 34","loc":"T02.7c15–8a04","description":"現存正文：假設色有我寫「亦不得於色欲令如是」，說色無我時寫「亦得於色欲令如是」。兩句與巴利等本表面反向，不能自行交換得、不得。後段仍明記無常、苦、變易及非我、非我所。","passages":[{"key":"control","label":"得／不得原文","locator":"T02.7c15–18","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c15"},{"key":"question","label":"無常、苦、非我問答","locator":"T02.7c19–24","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c19"},{"key":"ending","label":"如實觀察與解脫","locator":"T02.7c24–8a04","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c24"}]},{"key":"dg","label":"四分律","loc":"T22.789a12–789b04","description":"假設色是我應能自在；色無我不能隨意令色如此。受想行識亦如是。問答後列非我、非彼、非彼所、非我所，述厭患、不著及解脫。","passages":[{"key":"control","label":"控制論證","locator":"T22.789a12–17","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a12"},{"key":"question","label":"無常、苦、非我問答","locator":"T22.789a17–22","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a17"},{"key":"ending","label":"如實觀察與解脫","locator":"T22.789a23–789b04","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a23"}]},{"key":"mahi","label":"五分律","loc":"T22.105a15–25","description":"本段直接問無常、苦、非我，未列開首控制論證；受想行識問答以亦如是省略。列內外、過未現，敘述厭離、無染、解脫。","passages":[{"key":"question","label":"無常、苦、非我問答","locator":"T22.105a17–20","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a17"},{"key":"ending","label":"如實觀察與解脫","locator":"T22.105a20–25","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a20"}]},{"key":"msv","label":"根有破僧事","loc":"T24.128b16–128c12","description":"向四人說色無我、疾苦與不能隨意作色；問答列四種我與色的關係，後述如實觀五取蘊、無可取、無怖畏而證圓寂。四人解脫，經文結尾計六阿羅漢。","passages":[{"key":"control","label":"控制論證","locator":"T24.128b16–20","url":"https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b16"},{"key":"question","label":"無常、苦、非我問答","locator":"T24.128b20–128c01","url":"https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b20"},{"key":"ending","label":"如實觀察與解脫","locator":"T24.128c02–12","url":"https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128c02"}]}],function makeAnattaModel(){
 let cool=false,held=false,light=false,earlier=null;
 function snapshot(){
  return {cool,held,light,lines:[held?(cool?"手握已冷卻的杯子":"手握仍燙的杯子"):"手離開杯子，身體未接觸杯面",held?(cool?"虛構人物報告：接觸時舒適":"虛構人物報告：觸熱而不舒服"):"虛構人物報告：沒有剛才的觸熱感",light?"虛構人物辨識：藍色杯身":"虛構人物在暗處辨成灰色",held?(cool?"虛構人物打算繼續拿著":"虛構人物打算先放下"):"虛構人物打算等一會",held?"虛構人物報告：當下注意到手與杯的接觸":"虛構人物報告：當下看見眼前杯子"]};
 }
 function act(key){
  if(key==="touch")held=true;
  if(key==="release")held=false;
  if(key==="cool")cool=true;
  if(key==="light")light=!light;
  if(key==="record")earlier=snapshot();
  if(key==="reset"){cool=held=light=false;earlier=null}
  return state();
 }
 function state(){return {current:snapshot(),earlier:earlier?{...earlier,lines:[...earlier.lines]}:null}}
 return {act,state};
});

(function installDependent(rows,createModel,formula,doc=document){
 const root=doc.getElementById("dependent-origination");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
  const s=model.state(),r=rows[s.cursor],a=s.mode==="arise";
  for(let i=0;i<rows.length;i++){
   const t=q("#dep-tile-"+i);t.setAttribute("data-shown",String(i<s.count));t.setAttribute("fill",a?"#bb8a42":"#328369");t.setAttribute("fill-opacity",i<s.count?".32":"0");t.setAttribute("stroke-width",i===s.cursor?"3":"1");
  }
  q("#dep-arise").setAttribute("aria-pressed",String(a));q("#dep-cease").setAttribute("aria-pressed",String(!a));
  q("#dep-next").disabled=s.count===12;q("#dep-back").disabled=s.count===0;
  q("#dep-inspect").value=String(s.cursor);q("#dep-label").textContent=r[0]+"｜"+r[1];q("#dep-pali").textContent=r[2];q("#dep-han").textContent=r[3];q("#dep-pali-source").setAttribute("href",r[4]);q("#dep-han-source").setAttribute("href",r[5]);
  q("#dep-count").textContent=(a?"集起":"止息")+"：已展開 "+s.count+" / 12 個環節。"+(s.count===12?" 已讀完示意鏈，不表示現實的苦已止息。":"")+" 另一方向的查讀位置獨立保留。";
  q("#dep-formula").textContent=a?formula.arise:formula.cease;
 }
 for(const k of ["arise","cease","next","back","reset"])q("#dep-"+k).addEventListener("click",()=>{model.act(k);paint()});
 q("#dep-inspect").addEventListener("change",()=>{model.act("inspect",Number(q("#dep-inspect").value));paint()});paint();
})([["無明","不如實知道","SN12.2:14.1–3：不知苦、集、滅、導向苦止息之道。","T02.85a17–25：另列不知前後際、內外、業報、佛法僧、善惡、緣起及六觸入處等。","https://suttacentral.net/sn12.2/pli/ms#14.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a17"],["行","身口意造作","SN12.2:13.1–4：身行、語行、心行。","T02.85a25–26：身行、口行、意行。","https://suttacentral.net/sn12.2/pli/ms#13.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a25"],["識","識知","SN12.2:12.1–4：眼耳鼻舌身意六識。","T02.85a26–28：六識身。","https://suttacentral.net/sn12.2/pli/ms#12.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a26"],["名色","身心範疇","SN12.2:11.1–7：名為受、想、思、觸、作意；色為四大及依四大之色。","T02.85a28–85b02：名為受、想、行、識四無色陰；色為四大及四大所造色。","https://suttacentral.net/sn12.2/pli/ms#11.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a28"],["六入","六個感官及意的領域","SN12.2:10.1–3：眼耳鼻舌身意六處。","T02.85b02–04：六內入處。","https://suttacentral.net/sn12.2/pli/ms#10.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b02"],["觸","接觸","SN12.2:9.1–4：六類觸。","T02.85b04–06：六觸身。","https://suttacentral.net/sn12.2/pli/ms#9.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b04"],["受","感受","SN12.2:8.1–4：六種由眼等觸而生的受。","T02.85b06–07：苦、樂、不苦不樂三受。","https://suttacentral.net/sn12.2/pli/ms#8.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b06"],["愛","渴求","SN12.2:7.1–4：色聲香味觸法六類愛。","T02.85b07–08：欲愛、色愛、無色愛。","https://suttacentral.net/sn12.2/pli/ms#7.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b07"],["取","執取","SN12.2:6.1–4：欲、見、戒禁、自我論等四取。","T02.85b08–09：欲取、見取、戒取、我取。","https://suttacentral.net/sn12.2/pli/ms#6.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b08"],["有","存在或生存領域","SN12.2:5.1–4：欲有、色有、無色有。","T02.85b09–10：欲有、色有、無色有。","https://suttacentral.net/sn12.2/pli/ms#5.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b09"],["生","眾生出生","SN12.2:4.1–3：眾生出生、諸蘊顯現、取得諸處。","T02.85b10–13：出生，得陰、界、入處與命根。","https://suttacentral.net/sn12.2/pli/ms#4.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b10"],["老死","衰老與死亡","SN12.2:3.1–7：衰老、諸根衰退、死亡及諸蘊破壞等。","T02.85b13–19：衰老形貌、行動困難、身壞、壽盡、命滅、捨陰等。","https://suttacentral.net/sn12.2/pli/ms#3.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b13"]],function makeDependentModel(){
 let mode="arise",cursor=0,counts={arise:0,cease:0};
 function state(){return {mode,cursor,count:counts[mode],arise:counts.arise,cease:counts.cease}}
 function act(k,v){
  if(k==="arise"||k==="cease"){mode=k;cursor=Math.max(0,counts[mode]-1)}
  else if(k==="next"){counts[mode]=Math.min(12,counts[mode]+1);cursor=Math.max(0,counts[mode]-1)}
  else if(k==="back"){counts[mode]=Math.max(0,counts[mode]-1);cursor=Math.max(0,counts[mode]-1)}
  else if(k==="inspect"&&Number.isInteger(v)&&v>=0&&v<12)cursor=v;
  else if(k==="reset"){mode="arise";counts={arise:0,cease:0};cursor=0}
  return state();
 }
 return {state,act}
},{"arise":"集起方向：無明緣行，乃至苦聚集。","cease":"止息方向：無明滅則行滅，乃至苦聚滅。經文部分環節使用省略語。"});

(function installPath(makeModel,doc=document){
 const root=doc.getElementById("eightfold-path");if(!root)return;
 const q=s=>root.querySelector(s),model=makeModel();
 const paint=()=>{const s=model.state();
 q("#path-draft").textContent=s.draft;
 q("#path-receipt").textContent=s.checked?"虛構收據：應找回 20 元，實際 10 元；可查明差額，但不能證明故意偷竊。":"尚未檢視收據。";
 q("#path-inbox").textContent=s.sent||"群組目前未收到訊息。";
 q("#path-correction").textContent=s.correction||"尚無補充更正。";
 q("#path-send").disabled=Boolean(s.sent);
 q("#path-correct").disabled=!s.sent||s.draft===s.sent;
 q("#path-status").textContent=s.correction?"原訊息與更正都保留；更正不等於原本的傳播已消失。":s.sent?"原訊息已送出。你仍可以查證並修改草稿，再補充更正。":"訊息仍是草稿。可以先查證、修改或選擇不傳。";
 };
 for(const key of ["inspect","revise","send","correct","reset"])q("#path-"+key).addEventListener("click",()=>{model.act(key);paint();});
 paint();
})(function makePathModel(){
 let checked=false,draft="未經查證：店員偷了零錢，大家別再去！",sent="",correction="";
 const state=()=>({checked,draft,sent,correction});
 return {state,act(action){
  if(action==="inspect")checked=true;
  if(action==="revise")draft=checked?"收據顯示找零有誤，不能據此說有人偷竊。先請店員核對。":"目前不知道發生什麼事，先不要傳未證實的指控。";
  if(action==="send"&&!sent)sent=draft;
  if(action==="correct"&&sent&&draft!==sent)correction=draft;
  if(action==="reset"){checked=false;draft="未經查證：店員偷了零錢，大家別再去！";sent="";correction="";}
  return state();
 }};
});

(function installMindfulness(createModel,doc=document){
 const root=doc.getElementById("mindfulness-four");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
 const {now,saved}=model.state();
 q("#mind-person").setAttribute("transform",now.posture==="行走"?"translate(62 -8)":"translate(0 0)");
 q("#mind-legs").setAttribute("d",now.posture==="行走"?"M100 108l-23 34m23-34 23 34":"M100 108l26 0 0 32");
 q("#mind-phone").setAttribute("opacity",now.phone?"1":".2");
 q("#mind-notice").disabled=now.phone;q("#mind-putaway").disabled=!now.phone;
 for(let i=0;i<4;i++){q("#mind-now-"+i).textContent=now.lines[i];q("#mind-before-"+i).textContent=saved?saved.lines[i]:"尚未留存";}
 q("#mind-status").textContent=(saved?"先前記錄已保留，可與目前比較。":"可留存一份先前記錄。")+" 內心是虛構人物自述；此例不表示移開手機必能消除欲貪。";
 }
 for(const k of ["posture","notice","putaway","record","reset"])q("#mind-"+k).addEventListener("click",()=>{model.act(k);paint()});paint();
})(function makeMindfulnessModel(){
 let posture="坐著",phone=false,greed=false,feeling="不苦不樂",saved=null;
 const current=()=>({posture,phone,greed,feeling,lines:[posture+"，"+(phone?"桌上手機亮著":"手機已收起"),"虛構人物自述："+feeling,"虛構人物自述："+(greed?"心有欲貪":"此刻未察覺欲貪"),"虛構人物自述："+(greed?"察覺有欲貪蓋":"此刻未察覺欲貪蓋；不等於永久斷除")]});
 const state=()=>({now:current(),saved:saved?{...saved,lines:[...saved.lines]}:null});
 return {state,act(k){
 if(k==="posture")posture=posture==="坐著"?"行走":"坐著";
 if(k==="notice"){phone=true;greed=true;feeling="樂受（看到想買的物品）"}
 if(k==="putaway"){phone=false;greed=false;feeling="不苦不樂"}
 if(k==="record")saved=current();
 if(k==="reset"){posture="坐著";phone=greed=false;feeling="不苦不樂";saved=null}
 return state();
 }};
});

(function installJhana(rows,createModel,doc=document){
 const root=doc.getElementById("jhana-similes");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
 const s=model.state(),n=s.scene,k=s.steps[n];
 for(let i=0;i<4;i++){
 q("#jh-choice-"+i).setAttribute("aria-pressed",String(i===n));
 q("#jh-scene-"+i).hidden=i!==n;
 for(let z=0;z<3;z++)q("#jh-fill-"+i+"-"+z).setAttribute("opacity",z<s.steps[i]?"1":"0");
 }
 q("#jh-caption").textContent=rows[n][1]+" "+rows[n][2];q("#jh-loc").replaceChildren();rows[n][4].forEach((r,i)=>{if(i)q("#jh-loc").append(doc.createTextNode("；"));const a=doc.createElement("a");a.href=r.url;a.textContent=r.locator;q("#jh-loc").append(a)});
 q("#jh-add").textContent=["拌入一部分水","讓泉水再湧出","展開浸水範圍","展開一部分布"][n];
 q("#jh-add").disabled=k===3;q("#jh-undo").disabled=k===0;
 q("#jh-status").textContent="圖中覆蓋 "+k+"／3 部分。"+(k===3?" 物件示意已完整，不表示達到任何禪定。":" 可退回或切換譬喻。")+" 各圖保留各自狀態。";
 }
 for(let i=0;i<4;i++)q("#jh-choice-"+i).addEventListener("click",()=>{model.act("scene",i);paint()});
 for(const k of ["add","undo","reset"])q("#jh-"+k).addEventListener("click",()=>{model.act(k);paint()});paint();
})([["澡豆拌水","MN39（巴利）初禪：離欲與不善，有尋伺、離生喜樂。","浴師把水與浴粉拌勻，使內外遍滿濕潤。","MN39:15.1–5；MA98 T01.582c20–26",[{"label":"巴利 MN39","locator":"MN39:15.1–5","url":"https://suttacentral.net/mn39/pli/ms#15.1","body":"初禪離欲與不善、有尋伺、離生喜樂；浴粉團由水浸潤至內外，並且不滴水。"},{"label":"漢譯 中阿含98","locator":"MA98 T01.582c20–26","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c20","body":"在身念處中敘述離生喜樂遍滿身體，浴師以器盛澡豆，加水浸潤。此段未重列初禪全公式。"}]],["池底山泉","MN39（巴利）第二禪：尋伺止息，心統一，定生喜樂。","清水由底部湧出而遍滿，不靠四方流入。","MN39:16.1–4；MA98 T01.582c27–583a06",[{"label":"巴利 MN39","locator":"MN39:16.1–4","url":"https://suttacentral.net/mn39/pli/ms#16.1","body":"第二禪尋伺止息、心統一，定生喜樂；水池無四方入水，亦無時雨，泉水自池底湧出。"},{"label":"漢譯 中阿含98","locator":"MA98 T01.582c27–583a06","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c27","body":"定生喜樂遍滿身體；山泉不受四方水流入，水自底部湧出。此段未重列第二禪全公式。"}]],["水中蓮花","MN39（巴利）第三禪：離喜，住捨與念，身受樂。","蓮花在水中長成，自根至花受水浸潤。","MN39:17.1–4；MA98 T01.583a07–14",[{"label":"巴利 MN39","locator":"MN39:17.1–4","url":"https://suttacentral.net/mn39/pli/ms#17.1","body":"第三禪離喜、住捨、念與正知，身受樂；水生蓮花在水中，自根至頂皆浸潤。"},{"label":"漢譯 中阿含98","locator":"MA98 T01.583a07–14","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0583a07","body":"無喜生樂遍滿身體；不同顏色的蓮花在水中，自根莖至花葉皆受水浸潤。"}]],["衣物覆身","MN39（巴利）第四禪：離苦樂，不苦不樂，捨念清淨。","衣物覆身。圖採MN39白布；MA98記衣長與從頭至足，未指定白色。","MN39:18.1–4；MA98 T01.583a15–21",[{"label":"巴利 MN39","locator":"MN39:18.1–4","url":"https://suttacentral.net/mn39/pli/ms#18.1","body":"第四禪離苦樂、先前憂喜止息，不苦不樂、捨念清淨；清淨明亮的心遍滿身，如白布連頭覆身。"},{"label":"漢譯 中阿含98","locator":"MA98 T01.583a15–21","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0583a15","body":"清淨心意解遍滿身體，如七肘或八肘衣從頭到足覆身。此處不明記衣物白色。"}]]],function makeJhanaModel(){
 let scene=0,steps=[0,0,0,0];
 return {state:()=>({scene,steps:[...steps]}),act(k,n){
 if(k==="scene"&&Number.isInteger(n)&&n>=0&&n<4)scene=n;
 if(k==="add")steps[scene]=Math.min(3,steps[scene]+1);
 if(k==="undo")steps[scene]=Math.max(0,steps[scene]-1);
 if(k==="reset")steps=[0,0,0,0];
 return {scene,steps:[...steps]};
 }};
});

(function installInvitation(versions,records,doc=document){
 const root=doc.getElementById("vinaya-invitation-comparison");if(!root)return;
 const q=s=>root.querySelector(s), states=Object.fromEntries(records.map(r=>[r.key,0]));
 let version=0;
 function paint(){
  const selected=versions[version];q("#inv-version").value=String(version);q("#inv-current").textContent=selected.support;q("#inv-source-link").setAttribute("href",selected.url);q("#inv-locator").textContent=selected.locator;
  for(const r of records){
   const n=states[r.key],card=q("#inv-card-"+r.key),dest=q(n===0?"#inv-shelf":"#inv-desk");if(card.parentNode!==dest)dest.appendChild(card);
   card.setAttribute("data-state",String(n));q("#inv-state-"+r.key).textContent=["待釐清","已提出詢問・尚未確認","取得回應・保留原始資訊"][n];
   q("#inv-question-"+r.key).hidden=n===0;q("#inv-reply-"+r.key).hidden=n!==2;
   const advance=q("#inv-next-"+r.key);advance.disabled=n===2;advance.textContent=n===0?"送上討論桌":"查看回應";q("#inv-return-"+r.key).disabled=n===0;
  }
  const n=Object.values(states).filter(s=>s===2).length;q("#inv-status").textContent="已查看 "+n+"／3 筆回應。回應不等於儀式完成、認定有罪或修證。";
 }
 for(const r of records){
  q("#inv-next-"+r.key).addEventListener("click",()=>{if(states[r.key]<2){const focused=doc.activeElement===q("#inv-next-"+r.key);states[r.key]++;paint();if(focused)(states[r.key]===2?q("#inv-return-"+r.key):q("#inv-next-"+r.key)).focus()}});
  q("#inv-return-"+r.key).addEventListener("click",()=>{if(states[r.key]>0){const focused=doc.activeElement===q("#inv-return-"+r.key);states[r.key]--;paint();if(focused)(states[r.key]===0?q("#inv-next-"+r.key):q("#inv-return-"+r.key)).focus()}});
 }
 q("#inv-version").addEventListener("change",()=>{const n=Number(q("#inv-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#inv-reset").addEventListener("click",()=>{for(const r of records)states[r.key]=0;version=0;paint()});paint();
})([{"id":"E50-PALI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"Pc57","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《巴利律》比丘尼波逸提57（Apavāraṇāsikkhāpada）","locator":"1.1–1.15.1；2.1.5–7；2.2.1–7","version":"SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-bi-vb/pli-tv-bi-vb-pc/pli-tv-bi-vb-pc57_root-pli-ms.json；blob 2682ae8655317e4ffafded320e883fe1784d1202；2026-12-03 指定正文實讀","url":"https://suttacentral.net/pli-tv-bi-vb-pc57/pli/ms","rights":"古代律文定位及自撰中文摘要，不重製現代譯文或XML全文","support":"1.15.1 明列安居後向二部僧，以所見、所聞、所疑三種情形自恣；2.1.7 放棄責任為波逸提；2.2 列危難、尋求未得、有病等不犯。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-015-R9-01"]},{"id":"E50-DHARM","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1428-invitation","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢文","title":"《四分律》比丘尼戒指定段","locator":"T22 no.1428 765c14–766b09","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765c14","rights":"古代律文定位及自撰中文摘要，不重製現代譯文或XML全文","support":"安居後向比丘僧說三事自恣；因全員到場鬧亂而差代表白二羯磨、差二三尼同行，代表請出於憐愍指出過失；若見罪依法懺悔。另列十四／十五日、遣信、交通或危難例外。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-015-R9-01"]},{"id":"E50-MAHI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1421-invitation","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢文","title":"《五分律》比丘尼戒指定段","locator":"T22 no.1421 89b10–19","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089b10","rights":"古代律文定位及自撰中文摘要，不重製現代譯文或XML全文","support":"敘事回指八敬法；安居竟不從比丘僧請見聞疑罪為波逸提；僧不和集或八難時不犯。本段未列四分律的代表及遣信程序。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-015-R9-01"]},{"id":"E50-SARVA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1435-invitation","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢文","title":"《十誦律》比丘尼第150事","locator":"T23 no.1435 339b22–339c08","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b22","rights":"古代律文定位及自撰中文摘要，不重製現代譯文或XML全文","support":"助調達比丘尼未在二部僧中求三事自恣；戒條及罪相明列二部僧、見聞疑與波夜提。本段沒有列出巴利的完整不犯清單。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-015-R9-01"]},{"id":"E50-MAHA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1425-invitation","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢文","title":"《摩訶僧祇律》第八敬法指定段","locator":"T22 no.1425 476a12–476b11","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0476a12","rights":"古代律文定位及自撰中文摘要，不重製現代譯文或XML全文","support":"安居竟二眾中受自恣；尼眾差一尼代表、依在場眾數分列作法，三說請告見聞疑、依法除過；指定段說十六日不往而十七日往為越敬法，不是獨立波逸提戒全文。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-015-R9-01"]},{"id":"E50-MULA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1443-invitation","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢文","title":"《根本說一切有部苾芻尼毘奈耶》第129學處","locator":"T23 no.1443 1009a15–29","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a15","rights":"古代律文定位及自撰中文摘要，不重製現代譯文或XML全文","support":"吐羅難陀以在原處作法及自稱熟悉三藏作答，其他尼眾援引既有規範；學處明列安居後二部眾見聞疑三事作隨意（自恣）、不作為波逸底迦；釋罪相餘說如前，未完整追核。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-015-R9-01"]}],[{"key":"seen","label":"所見","summary":"甲親眼看到圖書室關門後，窗戶仍然開著；沒有看到誰開窗。","question":"窗戶最後由誰檢查？當時是否有人仍在室內？","reply":"管理員找到值班表：甲看到的時間仍在通風時段，之後才應關窗。所見是真實觀察，但不支持指認特定人。"},{"key":"heard","label":"所聞","summary":"乙聽鄰居說有人借走一本書；未親眼看見借閱情況。","question":"這位鄰居親眼所見，還是另外聽來的？有借閱紀錄嗎？","reply":"鄰居只是轉述同學的話；借閱冊另記合法借出。轉述和書籍缺席不能直接證成違規。"},{"key":"suspect","label":"所疑","summary":"丙看到鑰匙在桌上，猜有人未歸還；不知道那把鑰匙是否屬於圖書室。","question":"先比對鑰匙標籤及保管紀錄，還有哪些合理可能？","reply":"標籤顯示是另一個櫃子的備用鑰匙。疑問可以提出查清，但不能當作已有過失。"}]);

(function installWomenDialogue(versions,groups,orders,doc=document){
 const root=doc.getElementById("women");if(!root)return;
 const q=s=>root.querySelector(s),byKey=Object.fromEntries(groups.map(g=>[g.key,g]));
 const states=versions.map(()=>({step:0,revealed:false}));let version=0;
 function paint(){
  const state=states[version],order=orders[version],g=byKey[order[state.step]];
  q("#women-version").value=String(version);q("#women-question").textContent="第 "+(state.step+1)+" 問｜"+g.label+"："+g.question;
  q("#women-answer").textContent=state.revealed?g.answers[version]:"尚未揭開此問的原典白話回答。";
  q("#women-loc").textContent=g.loc[version];q("#women-text").setAttribute("href",g.urls[version]);
  const revealed=new Set(order.slice(0,state.step+(state.revealed?1:0)));
  for(const item of groups){const open=revealed.has(item.key);q("#women-stream-"+item.key).setAttribute("opacity",open?"1":".12");q("#women-name-"+item.key).setAttribute("font-weight",item.key===g.key?"bold":"normal")}
  q("#women-reveal").disabled=state.revealed;q("#women-next").disabled=!state.revealed||state.step===order.length-1;q("#women-back").disabled=!state.revealed&&state.step===0;
  q("#women-river").setAttribute("opacity",revealed.size===groups.length?"1":".25");
  q("#women-status").textContent=revealed.size===groups.length?"六類問答已展開：經典以水流同向譬喻各群體朝向涅槃，並非人人已達同一果位。":"已展開 "+revealed.size+" 段問答；可退回、切換傳本，並非測驗或修證。";
 }
 q("#women-version").addEventListener("change",()=>{const n=Number(q("#women-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#women-reveal").addEventListener("click",()=>{const focused=doc.activeElement===q("#women-reveal");states[version].revealed=true;paint();if(focused)(q("#women-next").disabled?q("#women-back"):q("#women-next")).focus()});
 q("#women-next").addEventListener("click",()=>{const s=states[version],focused=doc.activeElement===q("#women-next");if(s.revealed&&s.step<orders[version].length-1){s.step++;s.revealed=false;paint();if(focused)q("#women-reveal").focus()}});
 q("#women-back").addEventListener("click",()=>{const s=states[version],focused=doc.activeElement===q("#women-back");if(s.revealed)s.revealed=false;else if(s.step>0){s.step--;s.revealed=true}paint();if(focused&&q("#women-back").disabled)q("#women-reveal").focus()});
 q("#women-reset").addEventListener("click",()=>{for(const s of states){s.step=0;s.revealed=false}version=0;paint()});paint();
})([{"id":"E64-MN73","sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","textKey":"MN73","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部傳承","language":"巴利文","title":"《中部》第73經 Mahāvacchasutta（大婆蹉經）","locator":"MN73:1.1–18.2；19.1–28.10","version":"SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn73_root-pli-ms.json；Git blob fba000ab7c1aa7942321c7e3da64034603b3c3ec，2026-12-03 全篇正文實讀","url":"https://suttacentral.net/mn73/pli/ms","rights":"古代經文定位及自撰中文摘要；不重製現代譯文","support":"3–6：善不善、貪瞋癡、十業與漏盡。7–12：六次問答；8.2–3 明說眾多比丘尼於現法漏盡心解脫慧解脫。13–14：各群體成就使梵行具足，恆河趨海喻。15–18：求出家、四個月及因人而異、半月後求法與止觀。19–28：神通等教說、婆蹉證得阿羅漢及轉達，屬經典敘事。","independence":"與一般歸屬說一切有部的漢譯雜阿含分列；兩本共同性不是獨立目擊證明。","supportedClaimIds":["C20-003-R9-01"]},{"id":"E64-SA964","sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","textKey":"SA964","transmissionKey":"sarvastivada","transmissionLabel":"漢譯雜阿含（一般歸屬說一切有部）","language":"漢文","title":"《雜阿含經》第964經（婆蹉出家）","locator":"T02 no.99 246b12–247c13","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T02/T02n0099.xml；Git blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-03 全篇正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246b12","rights":"古代經文定位及自撰中文摘要；不重製 XML 或現代譯文","support":"246b12–c08：婆蹉求法、調伏貪恚癡、十善不善與漏盡。246c08–247a08：六群體；246c12–16 比丘尼眾多漏盡。247a09–19：各群體成就與雨水譬喻。247a19–247b17：出家、四月通則、半月後求法、止觀。247b18–c13：禪修與神通等教說、婆蹉獨處精進及轉達。","independence":"按一般部派歸屬與巴利上座部區分，不以翻譯語言本身當作獨立性證明。","supportedClaimIds":["C20-003-R9-01"]}],[{"key":"monks","label":"比丘","question":"有沒有一位比丘已漏盡解脫？","answers":["不是只有一百至五百人，而有更多比丘於現法漏盡、心解脫與慧解脫。","不只一、二、三，乃至五百；有眾多比丘漏盡、不受後有。"],"loc":["MN73:7.2–7.3","SA964 T02.246c08–12"],"urls":["https://suttacentral.net/mn73/pli/ms#7.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c08"]},{"key":"nuns","label":"比丘尼","question":"比丘先放一旁；有沒有一位比丘尼也達到解脫？","answers":["不只一百至五百，而有更多比丘尼在現法自證無漏心解脫、慧解脫。","不只一、二、三，乃至五百；有眾多比丘尼於此法、律漏盡，不受後有。"],"loc":["MN73:8.2–8.3","SA964 T02.246c12–16"],"urls":["https://suttacentral.net/mn73/pli/ms#8.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c12"]},{"key":"laymen-celibate","label":"在家修梵行的男性","question":"有沒有在家但修梵行的男性弟子也有所成就？","answers":["眾多白衣修梵行的男弟子斷五下分結，於所生處般涅槃、不再返回。","眾多修梵行的優婆塞斷五下分結，成阿那含，不復還生此。"],"loc":["MN73:9.2–9.3","SA964 T02.246c16–20"],"urls":["https://suttacentral.net/mn73/pli/ms#9.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c16"]},{"key":"laywomen-celibate","label":"在家修梵行的女性","question":"那麼在家修梵行的女性弟子呢？","answers":["眾多白衣修梵行的女弟子斷五下分結，於所生處般涅槃、不再返回。","眾多修梵行的優婆夷斷五下分結，成阿那含，不復還生此。"],"loc":["MN73:11.2–11.3","SA964 T02.246c21–25"],"urls":["https://suttacentral.net/mn73/pli/ms#11.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c21"]},{"key":"laymen-house","label":"有家庭欲樂的男性","question":"仍在家庭生活、享有欲樂的男弟子，也有人越過疑惑嗎？","answers":["有眾多遵從教誡的在家男弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。","眾多有妻子及生活享受的優婆塞斷三結、貪瞋癡薄，得斯陀含（一來）；不能當作全部男性的上限。"],"loc":["MN73:10.2–10.3","SA964 T02.246c26–247a02"],"urls":["https://suttacentral.net/mn73/pli/ms#10.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c26"]},{"key":"laywomen-house","label":"有家庭欲樂的女性","question":"仍在家庭生活、享有欲樂的女弟子呢？","answers":["有眾多遵從教誡的在家女弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。","眾多有家庭生活及欲樂的優婆夷斷三結，得須陀洹（入流）；不能當作女性能力的上限。"],"loc":["MN73:12.2–12.3","SA964 T02.247a02–08"],"urls":["https://suttacentral.net/mn73/pli/ms#12.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0247a02"]}],[["monks","nuns","laymen-celibate","laymen-house","laywomen-celibate","laywomen-house"],["monks","nuns","laymen-celibate","laywomen-celibate","laymen-house","laywomen-house"]]);

(function installRetreat(versions,doc=document){
 const root=doc.getElementById("vinaya-retreat-comparison");if(!root)return;
 const q=s=>root.querySelector(s);
 let version=0,near=false,blocked=false,present=true;
 function paint(){
  const w=versions[version],accessible=present&&(near||!blocked);
  q("#rt-version").value=String(version);q("#rt-current").textContent=w.support;q("#rt-locator").textContent=w.locator;q("#rt-text").setAttribute("href",w.url);
  q("#rt-group").setAttribute("transform",near?"translate(65 54)":"translate(252 54)");
  q("#rt-bridge").setAttribute("stroke-dasharray",blocked?"4 7":"none");
  q("#rt-barrier").setAttribute("opacity",blocked?"1":"0");
  q("#rt-mentor").setAttribute("opacity",present?"1":".15");
  q("#rt-contact").setAttribute("opacity",accessible?"1":".15");
  q("#rt-contact").setAttribute("d",near?"M65 82 V111":"M252 82 Q160 125 65 111");
  q("#rt-move").textContent=near?"搬回河對岸":"搬到近端共學點";
  q("#rt-road").textContent=blocked?"修復道路":"模擬道路中斷";q("#rt-road").setAttribute("aria-pressed",String(blocked));
  q("#rt-person").textContent=present?"聯絡人離開":"聯絡人返回";q("#rt-person").setAttribute("aria-pressed",String(!present));
  q("#rt-status").textContent=!present?"聯絡人不在：不論住處或道路是否暢通，仍需另行安排聯繫。":accessible?near?"已搬到近端，可以當面諮詢；遠端原有道路狀態仍保留。":"道路暢通，可以前往諮詢。": "道路中斷，河對岸無法前往諮詢。可移動共學點或修復道路；不據此判定任何律制罪責。";
 }
 q("#rt-move").addEventListener("click",()=>{near=!near;paint()});
 q("#rt-road").addEventListener("click",()=>{blocked=!blocked;paint()});
 q("#rt-person").addEventListener("click",()=>{present=!present;paint()});
 q("#rt-version").addEventListener("change",()=>{const n=Number(q("#rt-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#rt-reset").addEventListener("click",()=>{version=0;near=false;blocked=false;present=true;paint()});
 paint();
})([{"id":"E49-PALI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"Pc56","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《巴利律》比丘尼波逸提56","locator":"1.1–1.16.1；2.1.5–8；2.2.1–5","version":"SuttaCentral bilara-data published；blob 661bf452c2fb0295cf041ef3b92d823b582a992c；2026-12-03 指定正文實讀","url":"https://suttacentral.net/pli-tv-bi-vb-pc56/pli/ms","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"尼眾在村落安居，返舍衛城後被問教誡是否順利；回答當地沒有比丘。1.16.1 禁無比丘處安居；2.1.5–6 解釋為不能前往教誡或共住。備辦住處為突吉羅，天明時為波逸提；2.2 列安居中比丘離去、還俗、死亡、轉方，及危難等不犯。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-014-R9-01"]},{"id":"E49-DHARM","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1428-retreat","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢文","title":"《四分律》比丘尼戒指定段","locator":"T22 no.1428 766b10–766c02","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0766b10","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"舍衛城的尼眾被指出無受教授處、有疑無可諮問；無比丘處夏安居為波逸提。列依比丘僧安居、比丘命過、遠行、休道、遭賊或獸、水漂等不犯情形。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-014-R9-01"]},{"id":"E49-MAHI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1421-retreat","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢文","title":"《五分律》比丘尼戒指定段","locator":"T22 no.1421 89a20–89b03","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089a20","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"尼眾有度人、受戒、作衣與戒律疑問無人可問，另受輕侮。故事回指八敬法；不依比丘眾安居為波逸提，雖依而無教誡為突吉羅。比丘眾移去、死亡、罷道、被強力所制或有病等不犯。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-014-R9-01"]},{"id":"E49-SARVA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1435-retreat","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢文","title":"《十誦律》比丘尼第149事","locator":"T23 no.1435 339b07–21","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b07","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"比丘尼修闍多因舊識鬱多羅而離有比丘住處安居；佛問是否實作，制離有比丘住處安居為波夜提，並說隨離隨得波夜提。本段未明列巴利完整不犯清單。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-014-R9-01"]},{"id":"E49-MAHA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1425-retreat","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢文","title":"《摩訶僧祇律》第七敬法指定段","locator":"T22 no.1425 475c26–476a12","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475c26","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"親里邀尼安居，先請比丘或自行請比丘並安排供給；安居中比丘死、罷道或離去時，三由延內有僧伽藍可通結界、半月問布薩；道路賊難等則另安排自恣及請比丘來。無比丘而開始安居稱越敬法；本段不是獨立波逸提條。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-014-R9-01"]},{"id":"E49-MULA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1443-retreat","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢文","title":"《根本說一切有部苾芻尼毘奈耶》第128學處","locator":"T23 no.1443 1009a01–14","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a01","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"長者邀請尼眾安居，其他尼眾提醒不可在無苾芻處安居；吐羅難陀以自己熟悉三藏回應。制無苾芻處安居為波逸底迦，定義為三月夏安居；釋罪相回指前文，本次未完整追讀。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-014-R9-01"]}]);

(function installAdmonition(versions,doc=document){
 const root=doc.getElementById("vinaya-admonition-comparison");if(!root)return;const q=s=>root.querySelector(s);
 let version=0,phase=0,available=true;
 function paint(){
  const w=versions[version];
  q("#ad-version").value=String(version);q("#ad-current").textContent=w.support;q("#ad-locator").textContent=w.locator;q("#ad-text").setAttribute("href",w.url);
  q("#ad-envelope").setAttribute("transform",phase===0?"translate(58 75)":phase===1?"translate(160 75)":"translate(262 75)");
  q("#ad-reply").setAttribute("opacity",phase===3?"1":"0");
  q("#ad-mentor").setAttribute("opacity",available?"1":".2");
  q("#ad-available").textContent=available?"聯絡人暫時不在":"聯絡人返回";q("#ad-available").setAttribute("aria-pressed",String(!available));
  q("#ad-send").disabled=phase!==0;q("#ad-deliver").disabled=phase!==1;q("#ad-answer").disabled=phase!==2;q("#ad-retract").disabled=phase===0||phase===3;
  q("#ad-status").textContent=phase===0?"請求尚未送出。":phase===1?available?"已送出請求，但仍在路上，尚未受教。":"聯絡人不在，請求仍在路上；不是已接受教誡。":phase===2?available?"對方已收件，仍未回覆。":"已收件，但聯絡人暫時不在；等待回覆。":"已取得回覆，與提出請求是兩個不同的事件。這是虛構共學情境，不是律制完成紀錄。";
 }
 q("#ad-send").addEventListener("click",()=>{if(phase===0){phase=1;paint()}});
 q("#ad-deliver").addEventListener("click",()=>{if(phase===1&&available){phase=2;paint()}});
 q("#ad-answer").addEventListener("click",()=>{if(phase===2&&available){phase=3;paint()}});
 q("#ad-retract").addEventListener("click",()=>{if(phase===1||phase===2){phase=0;paint()}});
 q("#ad-available").addEventListener("click",()=>{available=!available;paint()});
 q("#ad-version").addEventListener("change",()=>{const n=Number(q("#ad-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#ad-reset").addEventListener("click",()=>{version=0;phase=0;available=true;paint()});paint();
})([{"id":"E51-PALI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"Pc59","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《巴利律》比丘尼波逸提59","locator":"1.1–1.11.1；2.1–2.14","version":"SuttaCentral bilara-data published；blob 54d70538771dfaa933a3c72dd73128661f894b35；2026-12-03 指定正文實讀","url":"https://suttacentral.net/pli-tv-bi-vb-pc59/pli/ms","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"1.2 尼眾不問布薩、不求教誡；1.11.1 每半月須向比丘僧詢問布薩及前往教誡。2.4 十四或十五日；2.7 放棄義務時為波逸提，2.9–14 列危難、尋不到同行尼、病等不犯。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-016-R9-01"]},{"id":"E51-DHARM","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1428-admonition","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢文","title":"《四分律》比丘尼戒指定段","locator":"T22 no.1428 765a01–10、765a11–c13","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765a01","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"先述不往受教授，另列半月不求教授；一切尼眾同往造成鬧亂，改差一位代表，白二羯磨，護行可另差二三人。另記託付、次日問、期往迎接、遣信，以及水陸道斷等例外；受教授條與求教授條的例外不可混用。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-016-R9-01"]},{"id":"E51-MAHI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1421-admonition","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢文","title":"《五分律》比丘尼戒指定段","locator":"T22 no.1421 90a21–90b01","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0090a21","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"半月布薩不乞教誡師，無人教誡而不能學戒。制半月不乞教誡師為波逸提；式叉摩那、沙彌尼另有突吉羅規定；請不得或病不犯。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-016-R9-01"]},{"id":"E51-SARVA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1435-admonition","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢文","title":"《十誦律》比丘尼第151、152事","locator":"T23 no.1435 339c09–22、339c23–340a07","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339c09","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"助調達尼眾不往求教誡，第151事制半月不求教誡為波夜提；第152事另制無病不往受教誡為波夜提，若病不犯。不可把第152事病例外直接移入第151事。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-016-R9-01"]},{"id":"E51-MAHA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1425-admonition","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢文","title":"《摩訶僧祇律》第六敬法指定段","locator":"T22 no.1425 475a13–475b11、475c13–26","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475a13","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"半月布薩日可由一切尼僧或遣使問布薩、請教誡；若無教誡人則告謹慎莫放逸。另列教誡人十二資格及羯磨；教誡內容在此段釋為九部修多羅與波羅提木叉，不引入後世論書。所讀為敬法程序，未核獨立罪條。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-016-R9-01"]},{"id":"E51-MULA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1443-admonition","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢文","title":"《根本說一切有部苾芻尼毘奈耶》第126、127學處","locator":"T23 no.1443 1008c04–16、1008c17–29","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1443_p1008c04","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"吐羅難陀自認閑三藏，拒絕求教授。第126學處制半月求教授，解為每月黑白十五日；第127學處另制無苾芻處作長淨，解為說戒經。兩條釋罪回指前文，未核全部上下文。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-016-R9-01"]}]);

(function installTraining(versions,doc=document){
 const root=doc.getElementById("vinaya-training-comparison");if(!root)return;const q=s=>root.querySelector(s);
 let version=0,time=0,practice=0,review=false;
 function paint(){
  const w=versions[version],ready=time===2&&practice===2;if(!ready)review=false;
  q("#tr-version").value=String(version);q("#tr-current").textContent=w.support;q("#tr-locator").textContent=w.locator;q("#tr-text").setAttribute("href",w.url);
  q("#tr-time-bar").setAttribute("width",String(time*91));q("#tr-practice-bar").setAttribute("width",String(practice*91));q("#tr-seal").setAttribute("opacity",review?"1":"0");
  q("#tr-time").textContent=time+"／2 年（模擬）";q("#tr-practice").textContent=practice+"／2 份實作紀錄";
  q("#tr-year").disabled=time===2;q("#tr-year-back").disabled=time===0;q("#tr-learn").disabled=practice===2;q("#tr-learn-back").disabled=practice===0;q("#tr-review").disabled=!ready;
  q("#tr-review").textContent=review?"撤回複核紀錄":"登錄複核紀錄";q("#tr-review").setAttribute("aria-pressed",String(review));
  q("#tr-status").textContent=time<2?"時間尚未走完；實作紀錄可以獨立累積。":practice<2?"年數已滿，實作紀錄不足；不能將時間當成學習。":!review?"年數及實作紀錄都齊了，但尚未複核。":"三類紀錄已分別登錄；這不是受戒證明或羯磨效力判定。";
 }
 q("#tr-year").addEventListener("click",()=>{if(time<2){time++;paint()}});
 q("#tr-year-back").addEventListener("click",()=>{if(time>0){time--;paint()}});
 q("#tr-learn").addEventListener("click",()=>{if(practice<2){practice++;paint()}});
 q("#tr-learn-back").addEventListener("click",()=>{if(practice>0){practice--;paint()}});
 q("#tr-review").addEventListener("click",()=>{if(time===2&&practice===2){review=!review;paint()}});
 q("#tr-version").addEventListener("change",()=>{const n=Number(q("#tr-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#tr-reset").addEventListener("click",()=>{version=0;time=0;practice=0;review=false;paint()});paint();
})([{"id":"E52-PALI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"Pc63+Pc64","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《巴利律》比丘尼波逸提63、64","locator":"Pc63:1.1–1.41.1、2.1.5–2.3.4；Pc64:1.1–1.36.1、2.5–2.27","version":"SuttaCentral bilara-data published；Pc63 blob dd610d9548f098b6467e183751e19df300066dba；Pc64 blob caf5358c85acb8b007f474320062adf67ed43883；2026-12-03 指定正文實讀","url":"https://suttacentral.net/pli-tv-bi-vb-pc63/pli/ms","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"先請二年六法學戒；不殺、不與取、非梵行、不妄語、不飲酒、不非時食。Pc63制未學滿授具；Pc64制學滿未得僧團另行許可而授具。兩條均區分準備作法、羯磨完畢與授戒者罪責，不由罪責直接推定授具效力。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-017-R9-01"]},{"id":"E52-DHARM","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1428-training","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢文","title":"《四分律》比丘尼學戒指定段","locator":"T22 no.1428 756b23–756c24","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0756b23","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"十八歲童女二年學戒、六法後滿二十授具；未與六法便授具，尼和尚波逸提。釋相分重大違犯滅擯與缺戒更受，並按作法階段區分罪相；不能移植巴利用詞。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-017-R9-01"]},{"id":"E52-MAHI","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1421-training","transmissionKey":"mahisasaka","transmissionLabel":"化地部","language":"漢文","title":"《五分律》學戒及受具指定段","locator":"T22 no.1421 91b13–23、91c19–27、92a06–23","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0091b13","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"滿十八童女請二年學戒，僧團應籌量可否並作羯磨。未滿二年、已滿二年卻無僧羯磨、已滿年數但未學戒而授具，各列波逸提；另有無難而延拒學滿者的戒條。本批未重讀釋罪回指。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-017-R9-01"]},{"id":"E52-SARVA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1435-training","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢文","title":"《十誦律》比丘尼第111、112、121、122事","locator":"T23 no.1435 327c16–328a09、329b25–329c22","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0327c16","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"二歲學六法與作屬和尚尼羯磨分列；第121事六法涉及共四波羅夷、身觸及八事示貪著相，並非巴利的六項清單。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-017-R9-01"]},{"id":"E52-MAHA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1425-training","transmissionKey":"mahasamghika","transmissionLabel":"大眾部","language":"漢文","title":"《摩訶僧祇律》學戒及求聽指定段","locator":"T22 no.1425 535a07–535b24","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1425_p0535a07","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"未授學戒與未滿學而授具分列波夜提；十法、眾、白、羯磨須成就，二歲隨順學十八事。另述違犯重受、破五戒從犯日重新學起及學滿求聽羯磨。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-017-R9-01"]},{"id":"E52-MULA","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","textKey":"T1443-training","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部","language":"漢文","title":"《根本說一切有部苾芻尼毘奈耶》學處指定段","locator":"T23 no.1443 1005a03–21、1006c12–20、1007b01–25","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1443_p1005a03","rights":"古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文","support":"六法包括獨行、渡河、身觸、同宿、媒嫁、覆尼重罪的限制；六隨法另列金銀、剃毛、掘地、草木、未受食及曾觸食。未二年學滿授近圓、學滿不授近圓另立學處；釋罪回指待查。","independence":"按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。","supportedClaimIds":["C11-017-R9-01"]}]);

(function installLab(cases,axes,makeModel,doc=document){
 const root=doc.getElementById("lab");if(!root)return;
 const q=id=>root.querySelector("#"+id),m=makeModel(cases);
 function nextUnresolved(s){const cards=cases[s.active].cards,keys=cards.map((_,i)=>i);return keys.slice(s.card+1).concat(keys.slice(0,s.card)).find(i=>s.placements[i]!==cards[i].axis);}
 function draw(){
  const s=m.snapshot(),c=cases[s.active],card=c.cards[s.card],placed=s.placements[s.card];
  q("lab-case").value=String(s.active);q("lab-card").value=String(s.card);q("lab-original").textContent=c.rumor;
  q("lab-card-title").textContent=card.label;q("lab-card-body").textContent=card.body;
  q("lab-card-source").hidden=!card.url;if(card.url)q("lab-card-source").setAttribute("href",card.url);else q("lab-card-source").removeAttribute("href");
  q("lab-card-placement").textContent=!placed?"尚未歸檔":placed===card.axis?"歸檔適切："+card.why:"需重查：這張卡不能直接支撐所選欄位。"+card.why;
  axes.forEach(([id,label])=>{
   const list=c.cards.filter((_,i)=>s.placements[i]===id).map(x=>x.label);
   q("lab-tray-"+id).textContent=list.length?list.join("、"):"尚無卡片";
   q("lab-move-"+id).setAttribute("aria-pressed",String(placed===id));
  });
  q("lab-remove").disabled=!placed;q("lab-next").disabled=nextUnresolved(s)===undefined;
  for(let i=0;i<3;i++){q("lab-initial-"+i).value=s.initial[i];q("lab-verdict-"+i).textContent=s.revised?"初判："+s.initial[i]+"；修訂："+c.verdicts[i]:"尚未整理修訂結論。"}
  const n=s.placements.filter(Boolean).length,correct=s.placements.filter((x,i)=>x===c.cards[i].axis).length;
  q("lab-status").textContent="已歸檔 "+n+"／7 張，其中 "+correct+" 張用途適切。"+(s.ready?"可整理修訂海報。":"先保留三軸初判，再檢查每張卡的用途。");
  q("lab-revise").disabled=!s.ready;q("lab-revision").textContent=s.revised?c.revision:"修訂版尚未產生；原海報會保留。";
  q("lab-source").setAttribute("href",c.source);
 }
 q("lab-case").addEventListener("change",e=>{m.selectCase(Number(e.target.value));draw()});
 q("lab-card").addEventListener("change",e=>{m.selectCard(Number(e.target.value));draw()});
 for(let i=0;i<3;i++)q("lab-initial-"+i).addEventListener("change",e=>{m.initial(i,e.target.value);draw()});
 axes.forEach(([id])=>q("lab-move-"+id).addEventListener("click",()=>{m.move(id);draw()}));
 q("lab-remove").addEventListener("click",()=>{m.move("");draw()});
 q("lab-next").addEventListener("click",()=>{const next=nextUnresolved(m.snapshot());if(next===undefined)return;m.selectCard(next);draw();q("lab-card-title").focus();});
 q("lab-revise").addEventListener("click",()=>{m.revise();draw()});
 q("lab-reset").addEventListener("click",()=>{m.reset();draw()});
 draw();q("lab-static").open=false;
})([{"title":"古鼓海報","rumor":"兩本古經都講修鼓，所以所有現代改編必定破壞佛法；聽這面鼓就一定減壓。","cards":[{"label":"1｜追溯來源","axis":"history","body":"《相應部》SN 20.7 Āṇisutta（古鼓／木楔）；SN 20.7:1.1–2.5；PTS SN II 266–267。1.2–1.5 敘述鼓與木楔；1.6–2.5 敘述忽略甚深、與空相應的教法而重視華美辭句，並勸認真聽習。","url":"https://suttacentral.net/sn20.7/pli/ms","why":"是第一份早期正文，不足以單獨證成所有傳承。"},{"label":"2｜跨傳承比對","axis":"history","body":"《雜阿含經》第1258經〈鼓〉；T02 no. 99, 345b01–23；故事 b01–08，教誡 b08–23。古鼓裂壞、牛皮修補、聚木；忽略與空相應隨順緣起的深義經說而頂受綺飾文辭，教法消失，勸修身戒心慧、受持崇習。","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01","why":"另一傳承的正文可比較共有內容與異文，不是古代事件的獨立目擊。"},{"label":"3｜實物與年代","axis":"history","body":"本虛構案未提供可獨立定年的古代實物，不能用海報的仿古圖案補上證據缺口。","why":"紀錄歷史證據缺口，不將缺證據當作反證。"},{"label":"4｜教義及異文","axis":"doctrine","body":"兩傳承共同保留古鼓及忽略深義的警告；修補材料與敘事不同。不能推定一切現代改編有害。","url":"./history-research.html#c02-001-r9-01","why":"只支持經文內容相容與否，不能證明宣傳效果。"},{"label":"5｜利益與動機","axis":"context","body":"現代虛構案：販售者希望提高報名或購買意願；即使存在利益，也不能直接推出原典或說法必假。","why":"提醒追查利益，不是三軸任一項的充分證據。"},{"label":"6｜實際效果","axis":"effect","body":"未取得此鼓減壓的對照研究，效果尚不能判定。 若研究效果，須界定對象、比較條件、結果與限制。","why":"缺少實證不等於已證無效，古經也不能替代研究。"},{"label":"7｜保留修正","axis":"context","body":"保留原海報、比對異文與尚待資料；如果日後找到新見證或可靠研究，重新審查相應的一軸。","why":"保留修正程序，不以一次結論封閉後續查證。"}],"verdicts":["可核定兩條早期傳承共有古鼓譬喻，不是古鼓事件本身的歷史證明。","珍視深義、不單憑文辭取捨，不等於禁止所有改編。","未取得此鼓減壓的對照研究，效果尚不能判定。"],"revision":"古鼓譬喻提醒人重視深義，而非單憑華美文辭；兩本故事細節不同。現代改編須另審內容，聽鼓減壓的效果尚待實證。","source":"./history-research.html#c02-001-r9-01"},{"title":"伽藍課程廣告","rumor":"每一部早期傳本都列同樣十條理由；只要上完這堂課，從此不會遇到疾病或災害。","cards":[{"label":"1｜追溯來源","axis":"history","body":"《增支部》AN 3.65 Kesamuttisutta；AN 3.65:1–53；3–4疑惑與十項、5–41倫理問答、42四無量、43–46四安穩、48–53重述與歸依。多師互貶、貪瞋癡與四類傷害、智者讚毀、慈悲喜捨與四安穩。","url":"https://suttacentral.net/an3.65/pli/ms","why":"是第一份早期正文，不足以單獨證成所有傳承。"},{"label":"2｜跨傳承比對","axis":"history","body":"《中阿含》第16經〈伽藍經〉；T01 no.26, 438b14–439c21；c07–24多師與三根、438c24–439a28清淨業、439a28–b07四無量、439b08–26四安隱、b26–c21重述與歸依。多師爭論、貪恚癡、不作惡、四無量及四安隱；第二、第四保留異文。","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0438b14","why":"另一傳承的正文可比較共有內容與異文，不是古代事件的獨立目擊。"},{"label":"3｜實物與年代","axis":"history","body":"本虛構案未提供可獨立定年的古代實物，不能用海報的仿古圖案補上證據缺口。","why":"紀錄歷史證據缺口，不將缺證據當作反證。"},{"label":"4｜教義及異文","axis":"doctrine","body":"兩傳承共同談貪瞋癡、傷害及不作惡；完整十項理由僅本次所核巴利本有。","url":"./history-research.html#c04-001-r9-01","why":"只支持經文內容相容與否，不能證明宣傳效果。"},{"label":"5｜利益與動機","axis":"context","body":"現代虛構案：販售者希望提高報名或購買意願；即使存在利益，也不能直接推出原典或說法必假。","why":"提醒追查利益，不是三軸任一項的充分證據。"},{"label":"6｜實際效果","axis":"effect","body":"未取得此課程能免除疾病或災害的可靠研究，不能承諾效果。 若研究效果，須界定對象、比較條件、結果與限制。","why":"缺少實證不等於已證無效，古經也不能替代研究。"},{"label":"7｜保留修正","axis":"context","body":"保留原海報、比對異文與尚待資料；如果日後找到新見證或可靠研究，重新審查相應的一軸。","why":"保留修正程序，不以一次結論封閉後續查證。"}],"verdicts":["可核定兩條早期傳承有伽藍教誡，不能說所有本都列十項。","避免貪瞋癡及傷害，不等於以課程保證免除疾病或災害。","未取得此課程能免除疾病或災害的可靠研究，不能承諾效果。"],"revision":"伽藍教誡提醒人觀察貪瞋癡與行為傷害；兩本異文須分開，完整十項理由非本次兩本共同內容。課程不能保證免除疾病或災害。","source":"./history-research.html#c04-001-r9-01"}],[["history","文本與歷史"],["doctrine","教法一致性"],["effect","實際效果"],["context","查證背景（不單獨證成）"]],function makeLabModel(cases){
 let active=0,card=0,states=cases.map(()=>({placements:Array(7).fill(""),initial:Array(3).fill(""),revised:false}));
 const s=()=>states[active],valid=()=>s().placements.every((x,i)=>x===cases[active].cards[i].axis);
 return {
  selectCase(i){if(!Number.isInteger(i)||!cases[i])return false;active=i;card=0;return true},
  selectCard(i){if(!Number.isInteger(i)||!cases[active].cards[i])return false;card=i;return true},
  initial(i,v){if(![0,1,2].includes(i)||!["","支持","不支持","尚未確定"].includes(v))return false;if(s().initial[i]!==v){s().initial[i]=v;s().revised=false}return true},
  move(axis){if(!["","history","doctrine","effect","context"].includes(axis))return false;if(s().placements[card]!==axis){s().placements[card]=axis;s().revised=false}return true},
  revise(){if(!valid()||!s().initial.every(Boolean))return false;s().revised=true;return true},
  reset(){states[active]={placements:Array(7).fill(""),initial:Array(3).fill(""),revised:false};card=0},
  snapshot(){return {active,card,placements:[...s().placements],initial:[...s().initial],revised:s().revised,ready:valid()&&s().initial.every(Boolean)}}
 };
});

(function installSixDirections(pairs,dirs,passages,common,modern,doc=document){
 const root=doc.getElementById("china");if(!root)return;
 const q=id=>root.querySelector("#"+id);
 let version=0,selected=0;
 const fresh=()=>({planned:[false,false],done:[false,false],ready:[true,true]});
 const states=pairs.map(fresh);
 function draw(){
  const p=pairs[selected],state=states[selected],items=modern[selected];q("six-version").value=String(version);q("six-pair").value=String(selected);
  pairs.forEach((v,i)=>{q("six-opt-"+i).textContent=dirs[version][i]+"｜"+v.label;});
  q("six-direction").textContent=dirs[version][selected]+"｜"+p.label;
  q("six-out-role").textContent=p.roles[0];q("six-in-role").textContent=p.roles[1];
  q("six-ancient-out").textContent=p.texts[version][0];q("six-ancient-in").textContent=p.texts[version][1];q("six-common").textContent=common[selected];q("six-passage-link").textContent=p.loc[version];q("six-passage-link").setAttribute("href",passages[selected][version]);
  for(let i=0;i<2;i++){
   const planned=state.planned[i],done=state.done[i],ready=state.ready[i],item=items[i];
   q("six-action-"+i).textContent=done?"已執行："+p.moves[i]:(planned?"撤回：":"")+p.moves[i];q("six-action-"+i).setAttribute("aria-pressed",String(planned));q("six-action-"+i).disabled=done;
   q("six-arrow-"+i).setAttribute("opacity",planned||done?"1":".18");
   q("six-condition-"+i).textContent=ready?"模擬條件不足":"恢復可行條件";q("six-condition-"+i).setAttribute("aria-pressed",String(!ready));q("six-condition-"+i).disabled=done;
   q("six-condition-state-"+i).textContent="目前條件："+(ready?item[1]:item[2]);
   q("six-do-"+i).textContent=done?"已執行":"執行："+p.moves[i];q("six-do-"+i).disabled=!planned||!ready||done;
   q("six-artifact-"+i).setAttribute("opacity",done?"1":".28");q("six-artifact-"+i).setAttribute("transform","translate("+(done?(i===0?146:-146):0)+" 0)");
   q("six-artifact-label-"+i).textContent=item[0]+"："+(done?"已交付":planned?"已安排，尚未交付":"未安排");
   q("six-result-"+i).textContent=done?"已執行（現代模型）："+item[3]:planned?(ready?"已安排："+p.moves[i]+(selected===4&&i===0?"，休息時間已列入草案":"")+"；尚未執行。":"已有安排，但條件不足，尚未執行。"):"尚未安排這一方的行動。";
  }
  q("six-status").textContent=state.done.every(Boolean)?"兩方各自執行了行動；這不代表保證回報。":state.done.some(Boolean)?"一方已執行；另一方仍可獨立決定，不必等價交換。":state.planned.every(Boolean)?"兩方的行動都已安排，尚未執行。":state.planned.some(Boolean)?"一方的行動已安排；另一方仍可獨立決定。":"兩方的行動尚未安排。";
 }
 q("six-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 q("six-pair").addEventListener("change",e=>{selected=Number(e.target.value);draw()});
 for(let i=0;i<2;i++){
  q("six-action-"+i).addEventListener("click",()=>{const s=states[selected];if(!s.done[i]){s.planned[i]=!s.planned[i];draw()}});
  q("six-condition-"+i).addEventListener("click",()=>{const s=states[selected];if(!s.done[i]){s.ready[i]=!s.ready[i];draw()}});
  q("six-do-"+i).addEventListener("click",()=>{const s=states[selected];if(s.planned[i]&&s.ready[i]&&!s.done[i]){s.done[i]=true;draw()}});
 }
 q("six-replay").addEventListener("click",()=>{states[selected]=fresh();draw()});
 q("six-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=fresh();selected=0;version=0;draw()});
 draw();
})([{"key":"parent","label":"親子","roles":["兒女","父母"],"moves":["安排生活照護","與孩子討論需要"],"results":["你安排了送餐與就醫交通。生活照護有了具體計畫，不等於子女須順從不當要求。","父母聆聽孩子並討論能給的支持；孩子不必以服從交換照護。"],"loc":["DN31:28.1–6","T01.71c08–17","T01.640c29–641a11"],"texts":[["養育過我的父母，我也養育他們；為他們辦事、維持家族、承接家業、父母亡故後為其布施。","阻止惡行、導向善行、教授技藝、安排適當婚姻、適時交付財產。"],["生活供給、辦事先告知、恭順、遵從正當命令、延續正業。","防止作惡、指示善處、深切慈愛、為子求婚配、適時供給需要。"],["增益財物、備辦事情、供給所需、不違所許、自有私物奉上。","愛念、供給無缺、避免負債、婚娶稱可、將認可的財物交付。"]]},{"key":"teacher","label":"師生","roles":["學生","老師"],"moves":["帶著問題準時到課","示範並解答"],"results":["學生帶著實際問題來學習。","老師示範做法並回答疑問，知識不再只停在口號。"],"loc":["DN31:29.1–6","T01.71c17–26","T01.641a11–21"],"texts":[["起身、侍候、願聞教導、服務、認真接受技藝。","良好訓練、使其掌握所學、教授全部技藝、引介親友、各方保護。"],["供給所需、禮敬供養、尊重、依教令、善記所學。","依法調教、教授未知、解答疑問、引介善友、不吝所知。"],["恭順、承事、迅速起身、做好事情、敬奉老師。","教技術、迅速教、盡教所知、安置善方、託付善知識。"]]},{"key":"spouse","label":"伴侶","roles":["經文中的丈夫","經文中的妻子"],"moves":["共同決定家用預算","討論家務與生活安排"],"results":["家用預算放到兩人都能看見的位置。","伴侶提出自己的需要並參與協調；任何一方都不應被強迫。"],"loc":["DN31:30.1–6","T01.71c26–72a04","T01.641a21–641b06"],"texts":[["尊重、不輕慢、不背叛、交付家務權限、給予飾物。","妥善安排工作、善待家人僕役、忠貞、保護財物、勤於事務。"],["以禮相待、保持威儀（原文「威嚴不𡤏」，不強行釋讀異體字）、適時供給衣食、適時供給裝飾、委付家務。","先起、後坐、言語和順、敬順、預先承接對方意思。"],["憐愛妻兒、不輕慢、供給飾物、家中自在、顧念妻方親屬。","十三項：敬愛丈夫、供養丈夫、善念丈夫、料理工作、照顧家人、在前瞻侍、在後以愛相待、言語誠實、不禁制門、迎來讚善、備床、備飲食、供養修行者。"]]},{"key":"friend","label":"親友","roles":["我","親友"],"moves":["提供實際援助","在困難時回應"],"results":["你把能提供的物資與時間說清楚。","朋友在困難時協助尋找資源；互助不表示必須等價回報。"],"loc":["DN31:31.1–6","T01.72a04–11","T01.641b20–641c02"],"texts":[["布施、友善言語、做有益的事、平等相待、不欺騙。","護放逸者及其財物、為恐懼者依靠、患難不離、尊重其後代。"],["給施、善言、利益、同利、不欺。","照護放逸者、保護其可能因放逸而失去的財物、救護恐懼者、私下相互規勸、相互稱讚。"],["愛敬、不輕慢、不欺、給予珍寶、救助。","知道對方財物用盡、知道後供給財物、見其放逸便規勸、愛念對方、急難時可依靠。"]]},{"key":"worker","label":"工作關係","roles":["現代雇主（古經主人）","現代工作者（古經僕役）"],"moves":["調整工作量並安排休息","回報工作與安全問題"],"results":["工作安排依能力調整，休息時間有了明確位置。","工作者提出真實進度及安全疑慮。這不是對不當工時的服從。"],"loc":["DN31:32.1–6","T01.72a11–18","T01.641b06–19"],"texts":[["按能力安排工作、供食與報酬、照顧患病者、分享美食、適時休息。","早起晚睡、只取所給、做好工作、傳揚主人名聲。"],["依能力使役、適時飲食、適時酬勞、患病給醫藥、允許休假。","早起、辦事周密、不與不取、按次序工作、稱揚主名。"],["依能力安排工作、適時給食、適時給飲、給予日間休息、患病給湯藥。","九項：適時工作、專心工作、周全工作、在前瞻侍、在後以愛相待、言語誠實、急時不離、到別處時讚歎、稱頌主人。"]]},{"key":"practitioner","label":"施主與修行者","roles":["施主","修行者"],"moves":["提供自願且可負擔的物資","分享教導並回答疑問"],"results":["物資放入自願供給區，沒有附加求神通或保證果報的契約。","修行者提供教導；本模型不評定身分、證悟或功德。"],"loc":["DN31:33.1–6","T01.72a18–27","T01.641c02–13"],"texts":[["以慈心行身業、語業、意業；開門接待、給予物資。","阻止惡行、導向善行、善心憐念、教未聞、釐清已聞、指示生天之道。"],["身行慈、口行慈、意行慈、適時布施、開門接待。","防惡、指善、教善心、教未聞、使已聞得理解、開示天路。"],["開門接待、迎來稱善、備座、備飲食、依法保護。","教信、禁戒、多聞、布施、智慧。"]]}],[["東方","南方","西方","北方","下方","上方"],["東方","南方","西方","北方","下方","上方"],["東方","南方","西方","下方","北方","上方"]],[["https://suttacentral.net/dn31/pli/ms#28.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0071c08","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0640c29"],["https://suttacentral.net/dn31/pli/ms#29.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0071c17","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641a11"],["https://suttacentral.net/dn31/pli/ms#30.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0071c26","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641a21"],["https://suttacentral.net/dn31/pli/ms#31.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0072a04","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b20"],["https://suttacentral.net/dn31/pli/ms#32.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0072a11","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b06"],["https://suttacentral.net/dn31/pli/ms#33.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0072a18","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641c02"]],["子女供給父母所需，父母也照顧子女；不把各本的婚娶、家業或財物安排合併為共同命令。","學生敬事學習，老師也有教導的責任；各本對技藝、所聞與師友介紹的細目不同。","丈夫愛敬妻子，妻子也有相對責任；三本保存的古代角色分工不同，不是現代婚姻義務清單。","親友互相愛護、不欺騙、提供物資，遇到困難時給予協助；具體援助條目各本有增省。","古代主人依僕役能力安排工作、供食、照顧患病者，僕役相對承擔工作；三本均談休息，未共同明列完全相同的報酬條款。","在家施主接待並供給物資，沙門婆羅門以教導回應；各本教導條目及天路敘述並不完全相同。"],[[["接送交通","交通已備妥","接送車故障，需另找交通","已確認送餐及就醫交通；照護不是要求順從的交換。"],["需求便條","方便討論","目前不方便通話，需另約時間","父母把可提供的支持和孩子的需要記下，不以服從交換照護。"]],[["提問卡","已準備問題","問題尚未整理，需補充","學生帶著具體問題到課。"],["示範筆記","示範材料可用","示範材料尚未備妥","老師示範並解答疑問，留下可複習的筆記。"]],[["家用預算","雙方可安全查閱","暫無安全共用方式，需另行安排","兩人都有機會查看預算；並未要求交出私人財物。"],["家務協調表","方便表達需求","目前不宜討論，需另約時間","伴侶提出自己的需要，家務安排可以再協調；不強迫同意。"]],[["物資清單","物資與時間可負擔","原先承諾的物資不足，需另行安排","你提供可負擔的物資及時間，不要求等價交換。"],["求助資源","已找到可提供的資源","尚未找到可用資源","親友協助尋找資源，不代表困難必然解除。"]],[["工作休息表","已有可執行的休息安排","無人接班，需先修正排班","工作量與休息時間有了具體安排；不以古經取代現代勞動規範。"],["安全回報","可安全回報","原通報管道不安全，需另找適當管道","工作者回報真實進度與安全疑慮；不保證雇主一定接受。"]],[["供給物資","物資可負擔且出於自願","物資不足或非自願，暫不供給","將自願物資放入供給區；沒有求神通或保證果報的契約。"],["教導筆記","有時間且了解所問","對問題尚未了解，不能假裝知道","修行者分享所知並回答疑問；不據此評定證悟。"]]]);

(function installTransmission(cases,doc=document){
 const root=doc.getElementById("transmission");if(!root)return;const q=id=>root.querySelector("#"+id);
 let n=0;const states=cases.map(()=>({a:false,b:false,overwrite:false,compare:false}));
 function draw(){const c=cases[n],s=states[n];q("copy-case").value=String(n);
  for(const k of ["a","b"]){q("copy-source-"+k).textContent=c[k].label+"｜"+c[k].loc;q("copy-text-"+k).textContent=c[k].text;q("copy-link-"+k).setAttribute("href",c[k].url);q("copy-save-"+k).setAttribute("aria-pressed",String(s[k]));q("copy-save-"+k).textContent=(s[k]?"撤回":"保存")+(k==="a"?"甲":"乙")+"本摘記";}
  q("copy-file-a").textContent=s.a?c.a.text:"尚空白";
  q("copy-file-b").textContent=s.b?(s.overwrite?"錯置：乙本被甲本覆寫。"+c.a.text:c.b.text):"尚空白";
  q("copy-overwrite").disabled=!s.a||!s.b||s.overwrite;q("copy-undo").disabled=!s.overwrite;q("copy-compare").disabled=!s.a||!s.b||s.overwrite;
  q("copy-result").textContent=s.compare?c.result:s.overwrite?"相同的摘記來自模擬覆寫，不是歷史上兩本相同。先撤回。":"分別保存兩本後才可對讀。";
  q("copy-research").setAttribute("href",c.href);
 }
 q("copy-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["a","b"])q("copy-save-"+k).addEventListener("click",()=>{const s=states[n];s[k]=!s[k];s.overwrite=false;s.compare=false;draw()});
 q("copy-overwrite").addEventListener("click",()=>{const s=states[n];if(s.a&&s.b){s.overwrite=true;s.compare=false}draw()});
 q("copy-undo").addEventListener("click",()=>{states[n].overwrite=false;states[n].compare=false;draw()});
 q("copy-compare").addEventListener("click",()=>{const s=states[n];if(s.a&&s.b&&!s.overwrite)s.compare=true;draw()});
 q("copy-reset").addEventListener("click",()=>{states[n]={a:false,b:false,overwrite:false,compare:false};draw()});draw();
})([{"title":"善生經：北方與下方","a":{"label":"《長部》DN 31 Siṅgālasutta","loc":"DN31:31.1–6、DN31:32.1–6","url":"https://suttacentral.net/dn31/pli/ms#31.1","text":"北方是親友，下方是奴僕及工作者。"},"b":{"label":"《中阿含》135 善生經","loc":"T01.641b06–19、T01.641b20–641c02","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b06","text":"北方是奴婢使人，下方是親友。"},"result":"兩本北、下位置不同；不能用甲本位置取代乙本。巴利DN31與法藏部長阿含16將親友列北方、主僕列下方；中阿含135對調北方與下方。妻子對丈夫的條目分別五項、五項、十三項；主僕雙方分別五／五、五／五、五／九；修行者回應施主分別六、六、五項。父母養育、繼承、婚娶、技藝、勸善等細節各本有增省，不能合併成一張聲稱三本逐條一致的清單。別譯T16與T17本次亦實讀六方指定段，傳承獨立性尚未確定，另列待查。","href":"./history-research.html#c15-001-r9-01"},{"title":"無我相經：可否控制身體","a":{"label":"《相應部》SN 22.59 無我相經","loc":"SN 22.59:2.1–12.3","url":"https://suttacentral.net/sn22.59/pli/ms#2.1","text":"先以病苦與不能隨意控制論述非我；後以無常、苦、變易問答，說不宜認作我、我所或我是此，最後述厭離、離欲、解脫。部分重複段省略。"},"b":{"label":"《雜阿含經》第34經","loc":"T02.7c15–8a04","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c15","text":"現存正文：假設色有我寫「亦不得於色欲令如是」，說色無我時寫「亦得於色欲令如是」。兩句與巴利等本表面反向，不能自行交換得、不得。後段仍明記無常、苦、變易及非我、非我所。"},"result":"巴利SN22.59、四分律及根有破僧事在開首描述無我且不能隨欲控制；現行SA34卻在假設有我時作「不得」，無我時作「得」，與巴利等本表面反向，保留原字，不擅改。五分律所查段直接從無常、苦、非我問答開始，沒有該控制論證，時空分類較短。巴利、雜阿含、四分、五分敘述五位比丘；根有破僧事此段向四人說法，結尾仍計六阿羅漢。巴利以非我、非我所、我非此三重語句作觀；漢譯各本有異我、相在或四重關係等表述，不能當成逐字一致。保留讀文，不擅改原文，不推定何人何時改動。","href":"./history-research.html#c11-002-r9-02"}]);

(function installFood(cases,criteria,doc=document){
 const root=doc.getElementById("food-table");if(!root)return;const q=id=>root.querySelector("#"+id);let n=0;
 const empty=()=>({receipt:false,cook:false,receiptSeen:false,cookSeen:false,withdraw:false,plant:false});
 const state=cases.map(empty);
 function draw(){const c=cases[n],s=state[n],checked=s.receiptSeen&&s.cookSeen,specialKnown=c.risk===1&&(s.receiptSeen||s.cookSeen),canWithdraw=c.risk===1&&s.cookSeen;
 q("food-case").value=String(n);q("food-scene").textContent=c.initial;
 q("food-receipt-text").textContent=s.receipt?c.receipt:s.receiptSeen?"訂單已查閱，資料已收起。":"訂單尚未查閱。";
 q("food-cook-text").textContent=s.cook?c.cook:s.cookSeen?"廚房回覆已取得，資料已收起。":"尚未向廚房詢問。";
 q("food-receipt").setAttribute("aria-pressed",String(s.receipt));q("food-cook").setAttribute("aria-pressed",String(s.cook));q("food-withdraw").disabled=!canWithdraw;q("food-withdraw").setAttribute("aria-pressed",String(s.withdraw));q("food-plant").setAttribute("aria-pressed",String(s.plant));
 q("food-order").textContent=specialKnown?(s.withdraw?"特別訂單已撤回":canWithdraw?"特別訂單尚未撤回（廚房確認尚未執行）":"已發現特別訂單；執行狀態尚未查明"):checked&&c.risk===0?"兩項資料均未指出特別訂單":"尚未確認有無特別訂單";
 q("food-tray").setAttribute("transform",s.plant?"translate(114 0)":"translate(0 0)");q("food-ticket").setAttribute("opacity",specialKnown&&!s.withdraw?".8":"0");q("food-plant-label").textContent=s.plant?"已安排植物餐":"尚未改供植物餐";
 let result=checked?c.summary:"還沒有查完兩項來源資訊。不能把未知當成沒有為己殺生。";
 if(specialKnown)result="已發現特別殺生的訂單："+(s.withdraw?"尚未執行的訂單已撤回；不是對其他供應鏈的證明。":criteria.negative+(canWithdraw?"廚房確認尚未執行，尚可撤回。":"執行狀態尚未查明，請先詢問廚房，再決定能否撤回。"))+(checked?(s.withdraw?" "+criteria.limit:" "+c.summary):"");
 if(s.cookSeen&&c.risk===2&&!checked)result="廚房回覆已有具體疑因。"+criteria.negative+"先暫停這項安排，未取得的來源資訊仍保留待查。";
 if(s.plant){result+=" 已改供本案現成植物餐；原來的肉品疑問仍按所取得資料保留。";if(specialKnown&&!s.withdraw)result+=" 原特別訂單仍未撤回；改供不等於取消訂單。";}
 q("food-result").textContent=result;}
 q("food-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["receipt","cook"])q("food-"+k).addEventListener("click",()=>{const s=state[n];s[k]=!s[k];if(s[k])s[k+"Seen"]=true;draw()});
 q("food-plant").addEventListener("click",()=>{state[n].plant=!state[n].plant;draw()});
 q("food-withdraw").addEventListener("click",()=>{const s=state[n];if(cases[n].risk===1&&s.cookSeen){s.withdraw=!s.withdraw;draw()}});
 q("food-reset").addEventListener("click",()=>{for(let i=0;i<state.length;i++)state[i]=empty();n=0;draw()});draw();
})([{"title":"熱心廚房：臨時加菜","initial":"原本只有米飯與蔬菜，贊助人提議為來賓另外訂一份肉菜。","receipt":"訂單寫明：為這次來訪的受食者另行宰殺。","cook":"廚房確認是特別訂單，尚未執行。","risk":1,"summary":"本案特別殺生訂單已明確。若見、聞或有理由懷疑肉是特為自己而殺，不應食用。撤回尚未執行的訂單，才取消這筆特別要求；改供植物餐不會自動取消原訂單。"},{"title":"家中請客：現有菜餚","initial":"主人準備現成菜餚，來賓不知道來源。","receipt":"供餐記錄顯示：菜餚已備妥，沒有為來賓額外下訂。","cook":"可信的廚房工作者說：沒有為來賓另行殺生，現場亦無其他疑因。","risk":0,"summary":"依本虛構案所取得的資料，未見、未聞、未疑特為自己殺生，只表示通過這三項受食條件，不證明整個供應鏈無殺生；其他禁食種類、戒律與例外須分別核對。"},{"title":"宴席傳聞：來源仍待查","initial":"有人傳言宴席另有特別準備的肉，但沒有直接證據。","receipt":"沒有可查的來源或訂單；不能據此判定沒有為客殺生。","cook":"廚房無法確認來源，另有令人合理懷疑的線索未釐清。","risk":2,"summary":"有具體疑因。若見、聞或有理由懷疑肉是特為自己而殺，不應食用。這不等於指控任何人已殺生。可以先停下供餐安排，改供已備妥的植物餐。"}],{"negative":"若見、聞或有理由懷疑肉是特為自己而殺，不應食用。","positive":"未見、未聞、未疑特為自己殺生，只表示通過這三項受食條件","limit":"不證明整個供應鏈無殺生；其他禁食種類、戒律與例外須分別核對。"});

(function installSenseMiddle(cases,doc=document){
 const root=doc.getElementById("sense-middle");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({object:false,contact:false,label:false,seenOn:false,seenOff:false,observed:[false,false,false,false]});const states=cases.map(empty);let n=0;
 function draw(){const c=cases[n],s=states[n],active=s.object&&s.contact;q("sm-case").value=String(n);q("sm-scene").textContent=c.sense+"｜"+c.object+"；條件："+c.condition;
 for(const k of ["object","contact","label"]){q("sm-"+k).setAttribute("aria-pressed",String(s[k]));}
 q("sm-art-object").setAttribute("opacity",s.object?"1":".15");q("sm-art-gate").setAttribute("transform",s.contact?"translate(0 -28)":"translate(0 0)");q("sm-art-signal").setAttribute("opacity",active?"1":".12");q("sm-art-label").setAttribute("opacity",s.label?"1":"0");
 q("sm-observation").textContent=active?c.active:c.inactive;
 q("sm-tag").textContent=s.label?"已貼上「我的」標籤；模型的接觸條件並未因此改變。":"未貼「我的」標籤；不表示現實中的所有權、責任或個人經驗消失。";
 q("sm-log").textContent="本案模型紀錄："+(s.seenOn?"出現 ✓":"出現未記錄")+"；"+(s.seenOff?"未出現 ✓":"未出現未記錄");
 for(let i=0;i<4;i++){q("sm-combo-"+i).textContent=s.observed[i]?(i===3?"已記錄：出現":"已記錄：未出現"):"尚未記錄";}
 q("sm-comparison").textContent=s.observed.every(Boolean)?"四種組合都已記錄。保持對象不變，只改接觸條件；保持接觸條件不變，只改對象。兩種對照皆可在本模型觀察。這只是模型預先設定的規則，不是現實中的因果實驗。":"已記錄 "+s.observed.filter(Boolean).length+"／4 種組合；先固定一個條件，再改變另一個。貼標籤不增加新的條件組合。";
 q("sm-result").textContent=s.seenOn&&s.seenOff?"你已比較同一情境的出現和未出現：不能因一次出現就斷言永遠存在，也不能因暫未出現就斷言從來沒有。經文進一步談苦的條件生滅；模型不證明無我或全部緣起。":"改變條件後按記錄，保留兩種狀態再比較。貼標籤不是取得另一條感官證據。";
 }
 q("sm-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["object","contact","label"])q("sm-"+k).addEventListener("click",()=>{states[n][k]=!states[n][k];draw()});
 q("sm-record").addEventListener("click",()=>{const s=states[n];if(s.object&&s.contact)s.seenOn=true;else s.seenOff=true;s.observed[(s.object?2:0)+(s.contact?1:0)]=true;draw()});
 q("sm-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
})([{"sense":"眼","object":"窗外的紅花","condition":"窗戶打開且視線可及","active":"畫面中的紅花可見","inactive":"這一刻模型未顯示所見紅花"},{"sense":"耳","object":"門鈴聲","condition":"聲音可傳到耳邊","active":"模型中的鈴聲可聞","inactive":"這一刻模型未顯示鈴聲經驗"},{"sense":"鼻","object":"柑橘香氣","condition":"香氣可到鼻端","active":"模型中的香氣可聞","inactive":"這一刻模型未顯示香氣經驗"},{"sense":"舌","object":"一口茶","condition":"茶可接觸舌頭","active":"模型中的茶味可感","inactive":"這一刻模型未顯示茶味經驗"},{"sense":"身","object":"柔軟布料","condition":"布料可接觸手指","active":"模型中的布料觸感出現","inactive":"這一刻模型未顯示布料觸感"},{"sense":"意","object":"一段記憶","condition":"假設當下具備注意該記憶的條件","active":"模型中的記憶被注意到","inactive":"這一刻模型未顯示該記憶；不代表它永遠不存在"}]);

(function installCouncilDesk(cases,links,doc=document){
 const root=doc.getElementById("council-desk");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({selected:[false,false,false],mode:"parallel",report:null});const states=cases.map(empty);let n=0;
 function selectedDetails(c,s){return c.sources.filter((v,i)=>s.selected[i]);}
 function draw(){const c=cases[n],s=states[n],selected=selectedDetails(c,s),count=selected.length;
 q("cd-case").value=String(n);q("cd-question").textContent=c.question;
 q("cd-count").textContent="案卷桌上："+count+"／3 份傳本（不是獨立目擊證詞數）";
 for(let i=0;i<3;i++){const v=c.sources[i],on=s.selected[i];
 q("cd-pick-"+i).setAttribute("aria-pressed",String(on));q("cd-pick-"+i).textContent=(on?"放回":"取出")+v.label;
 q("cd-scroll-"+i).setAttribute("transform",on?"translate(0 46)":"translate(0 0)");
 q("cd-mark-"+i).textContent=on?v.short:"未取閱";
 q("cd-record-"+i).textContent=on?v.label+"｜"+v.locator+"："+v.detail:v.label+"：尚未取閱。";
 for(let k=0;k<3;k++){const a=q("cd-link-"+i+"-"+k),entry=links[n][i][k];a.hidden=!on||!entry;a.textContent=on&&entry?entry[0]:"";if(on&&entry)a.setAttribute("href",entry[1]);else a.removeAttribute("href");}}
 q("cd-parallel").setAttribute("aria-pressed",String(s.mode==="parallel"));q("cd-summary").setAttribute("aria-pressed",String(s.mode==="summary"));q("cd-variants").hidden=s.mode!=="parallel";
 q("cd-shared").textContent=count<2?(count===0?"先取出案卷。":"只有一個傳本，尚不能形成跨傳承共同摘要。"):c.shared+(count===2?" 此處僅比較已取閱的兩本。":" 三個指定傳本皆已取閱。");
 q("cd-variance").textContent=count<2?"尚不能從取閱的案卷比較異文。":s.mode==="summary"?"共同摘要不顯示版本細節，但不會刪除已取閱案卷；切換並排校讀即可復原。":count===3?c.different:"只比較已取閱的兩本："+selected.map(v=>v.label+"："+v.short).join("；")+"。尚未取閱的版本不列入比較。";
 q("cd-limit").textContent=c.limit;
 q("cd-save").disabled=count<2;q("cd-clear-report").disabled=!s.report;
 q("cd-report").textContent=s.report?s.report.text:"尚無整理紀錄；至少取閱兩個傳本才能保存本次限定摘要。";
 q("cd-report-status").textContent=!s.report?"尚未保存":s.report.key===s.selected.join(",")?"紀錄與目前桌上傳本一致。":"桌上傳本已改變；下面仍是先前保存的紀錄，不是目前比較。請重新整理或清除。";
 }
 q("cd-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(let i=0;i<3;i++)q("cd-pick-"+i).addEventListener("click",()=>{const s=states[n];s.selected[i]=!s.selected[i];draw()});
 for(const mode of ["parallel","summary"])q("cd-"+mode).addEventListener("click",()=>{states[n].mode=mode;draw()});
 q("cd-save").addEventListener("click",()=>{const s=states[n],c=cases[n],selected=selectedDetails(c,s);if(selected.length<2)return;s.report={key:s.selected.join(","),text:"保存範圍："+selected.map(v=>v.label+"（"+v.locator+"）").join("；")+"。"+c.shared+" 版本紀錄："+selected.map(v=>v.label+"："+v.short).join("；")+"。"+c.limit};draw()});
 q("cd-clear-report").addEventListener("click",()=>{states[n].report=null;draw()});
 q("cd-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
})([{"title":"五百結集：一位沒參加的長老","question":"編一份會議紀錄：富樓那究竟對共同誦集保留了什麼？","shared":"所取傳本均記王舍城共同誦集經律，迦葉問優波離、阿難；富樓那後來到場，保留自己的意見。","different":"富樓那的異議有無具體條目及數量，三本不同；不能從漢本數字補進巴利本。","limit":"這些是律藏記載，不是同時代的逐字會議錄。","sources":[{"label":"巴利律","locator":"Kd21:1.11.1–7","detail":"長老們已善誦經律，但富樓那仍照親聞、親受的內容保持；此段未列條目或數量。","short":"不列數量"},{"label":"四分律","locator":"T22.968b28–968c16","detail":"重問經律後，富羅那接受其餘，保留八事。迦葉解釋這些是缺糧時暫許、後來復制的規範。","short":"八事"},{"label":"五分律","locator":"T22.191c19–192a05","detail":"富蘭那要求重論，對食物相關規範提出異議；本段後文明稱七條，仍不願遵行。迦葉說是飢饉時開許、其後重制。","short":"七條"}]},{"title":"七百結集：十事如何核對","question":"同樣有十項爭議，第一項和審查過程一定相同嗎？","shared":"所取傳本均記毘舍離十事、耶舍拒收金銀，離婆多問一切去長老，逐事檢查並結為七百集法。","different":"三本的首項及部分用語不同。共同爭議不代表每個項目、次序或制戒緣由逐字一致。","limit":"這些文字不能獨立證明精確年代、參與人數或根本分裂的歷史原因。","sources":[{"label":"巴利律","locator":"Kd22:1.1.1–18、2.8.7–17、2.8.114–126","detail":"角器儲鹽列首。核問可否儲鹽、在哪裡禁止、犯何戒；金銀為末項，結論十事不合律。","short":"角器存鹽"},{"label":"四分律","locator":"T22.968c19–29、971b22–971c02","detail":"先核兩指抄食：足食後不作餘食法再取食，不應如此；在舍衛國制。其餘逐事檢查，末記七百集。","short":"兩指抄食"},{"label":"五分律","locator":"T22.192a27–b03、193c29–194b20","detail":"先核鹽薑合共宿；另記習先所習有可習與不可習。金銀末問，不淨；逐事下籌，並再向大眾核問。","short":"鹽薑共宿"}]}],[[[["Kd21:1.11.1–5","https://suttacentral.net/pli-tv-kd21/pli/ms#1.11.1"],["Kd21:1.11.6–7","https://suttacentral.net/pli-tv-kd21/pli/ms#1.11.6"]],[["四分律 T22.968b28–c03","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968b28"],["四分律 T22.968c04–16","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968c04"]],[["五分律 T22.191c19–29","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0191c19"],["五分律 T22.192a01–05","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192a01"]]],[[["Kd22:1.1.1–18","https://suttacentral.net/pli-tv-kd22/pli/ms#1.1.1"],["Kd22:2.8.7–17","https://suttacentral.net/pli-tv-kd22/pli/ms#2.8.7"],["Kd22:2.8.114–126","https://suttacentral.net/pli-tv-kd22/pli/ms#2.8.114"]],[["四分律 T22.968c19–29","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968c19"],["四分律 T22.971b22–c02","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0971b22"]],[["五分律 T22.192a27–b03","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192a27"],["五分律 T22.192b04起（耶舍拒受）","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192b04"],["五分律 T22.193c29–194b20","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0193c29"]]]]);

(function installPatienceWorkshop(cases,doc=document){
 const root=doc.getElementById("patience-workshop");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({reviewed:false,draft:"",sent:false,attempts:{retort:false,correct:false}});const states=cases.map(empty);let n=0;
 const retortEffect="模擬紀錄加入另一項人身指控，原本事實仍未獲澄清；不預測對方反應。";
 function draw(){const c=cases[n],s=states[n];q("pw-case").value=String(n);q("pw-message").textContent=c.message;q("pw-facts").textContent=s.reviewed?c.evidence:"尚未查閱本案資料。";q("pw-review").setAttribute("aria-pressed",String(s.reviewed));q("pw-correct").disabled=!s.reviewed||s.sent;q("pw-retort").disabled=s.sent;q("pw-send").disabled=!s.draft||s.sent;q("pw-undo").disabled=!s.draft;q("pw-review").disabled=s.sent;
 q("pw-undo").textContent=s.sent?"另試一輪（保留比較）":"撤回未送出的草稿";
 for(const [key,id,reply,effect] of [["retort","pw-compare-retort",c.retaliate,retortEffect],["correct","pw-compare-correct",c.correction,c.effect]])q(id).textContent=s.attempts[key]?reply+" — "+effect:"尚未模擬送出。";
 q("pw-compare-status").textContent=s.attempts.retort&&s.attempts.correct?"同一情境的兩種回覆已可並列比較。看的是已設定的訊息內容與事實，不是預測對方反應。":s.attempts.retort||s.attempts.correct?"已保留一種回覆。另試一輪，再比較另一種；不必真的回覆任何人。":"先試一種回覆；只有模擬送出才留下比較紀錄。";
 q("pw-card").setAttribute("transform",s.sent?"translate(200 0)":s.draft?"translate(100 0)":"translate(0 0)");q("pw-stage").textContent=s.sent?"已模擬送出":s.draft?"草稿尚未送出":"收到訊息，尚未回覆";
 q("pw-draft").textContent=s.draft?c[s.draft==="correct"?"correction":"retaliate"]:"尚未草擬。";q("pw-result").textContent=s.sent?(s.draft==="correct"?c.effect:retortEffect):s.draft?"現在仍可撤回草稿、改查資料或更換回覆。":"你也可以不回覆；先查證與確保安全，不必與敵意對抗。";}
 q("pw-case").addEventListener("change",e=>{const i=Number(e.target.value);if(Number.isInteger(i)&&i>=0&&i<states.length){n=i;draw()}});
 q("pw-review").addEventListener("click",()=>{if(!states[n].sent){states[n].reviewed=true;draw()}});
 q("pw-retort").addEventListener("click",()=>{if(!states[n].sent){states[n].draft="retort";draw()}});
 q("pw-correct").addEventListener("click",()=>{const s=states[n];if(s.reviewed&&!s.sent){s.draft="correct";draw()}});
 q("pw-send").addEventListener("click",()=>{const s=states[n];if(s.draft&&!s.sent&&(s.draft!=="correct"||s.reviewed)){s.sent=true;s.attempts[s.draft]=true;draw();q("pw-undo").focus()}});
 q("pw-undo").addEventListener("click",()=>{const s=states[n];if(!s.draft)return;const sent=s.sent;s.draft="";s.sent=false;draw();q(sent?"pw-review":"pw-retort").focus()});
 q("pw-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
})([{"name":"物資失蹤的傳言","message":"群組有人說：一定是你把兩箱物資藏起來！","evidence":"本案設定：清點單顯示兩箱移到隔壁倉庫；尚無證據顯示有人偷竊。","retaliate":"你才是小偷，根本不懂就閉嘴！","correction":"清點單顯示兩箱已移到隔壁倉庫，可以一起核對。請不要在沒有證據時指控任何人。","effect":"模擬紀錄留下可核對的位置和停止指控的界線；並未設定對方一定接受。"},{"name":"報表真的晚交","message":"同事說：你報表又晚交，拖累整組人！","evidence":"本案設定：報表確實比約定晚一天，沒有資料能證明同事的內心動機。","retaliate":"你自己也好不到哪裡去，少管我！","correction":"這次報表晚了一天，我會補上並重訂交件時間。也請我們針對工作本身討論。","effect":"模擬紀錄承認已知事實、提出補救和討論界線；不保證責備或矛盾消失。"}]);

(function installQuestTrail(stops,doc=document){
 const root=doc.getElementById("quest-trail");if(!root)return;const q=id=>root.querySelector("#"+id);
 let place=0,read=[false,false],stay=false;
 const has=()=>place<stops.length;
 function draw(){
  const active=has(),v=stops[place],seen=active&&read[place];
  q("qt-marker").setAttribute("transform","translate("+place*104+" 0)");
  q("qt-position").textContent=active?v.name:"林地：繼續尋求";
  q("qt-learn").disabled=!active||seen||stay;
  q("qt-stay").disabled=!active||!seen||stay;
  q("qt-go").disabled=!active||!seen||stay;
  q("qt-back").disabled=place===0&&!stay;
  q("qt-notes").textContent=active?(seen?v.learn+" "+v.offer+" "+v.limit+"（"+v.loc+"）":"先取閱本站的經文記錄，分開學習成果、邀請和原來的求道目的。"):"兩本記述他到林地繼續努力，後來自述覺悟；走完這個模型不等於證悟。";
  q("qt-reading-links").hidden=!seen;
  for(let i=0;i<2;i++){const link=q("qt-reading-"+i);if(seen){link.href=v.links[i].url;link.textContent=v.links[i].label;}else{link.removeAttribute("href");link.textContent="";}}
  for(let i=0;i<stops.length;i++){
   const record=stops[i];q("qt-record-"+i).textContent=read[i]?record.name+"："+record.learn+" "+record.offer+" "+record.limit:record.name+"：尚未取閱。";
   q("qt-record-links-"+i).hidden=!read[i];
   for(const [k,suffix] of ["pali","han"].entries()){const link=q("qt-record-"+i+"-"+suffix);if(read[i]){link.href=record.links[k].url;link.textContent=record.links[k].label;}else{link.removeAttribute("href");link.textContent="";}}
   q("qt-seal-"+i).setAttribute("opacity",read[i]?"1":".15");
  }
  q("qt-result").textContent=stay?"反事實分支（現代教學假設）：接受領眾，路線暫停；已取得的學習記錄還在，是否達到原先的解脫目的尚不能據此認定。按回退可重新決定。":active?(seen?"已取得經中成果與邀請的記錄。現在可試走反事實的留任分支，或沿原典繼續求道。":"尚未取閱此站資料；不能跳過就判斷已達目的。"):"走到兩部經所記繼續求道的路線。這只顯示文本中的兩次決定，沒有替讀者測量修行成果。";
 }
 // Move focus only when the focused control becomes disabled; preserve normal pointer and tab behavior otherwise.
 function transition(id,update,next){const control=q(id),focused=doc.activeElement===control;update();draw();if(focused&&control.disabled){const target=q(next());if(target&&!target.disabled)target.focus();}}
 const firstChoice=()=>read[place]?"qt-stay":"qt-learn";
 q("qt-learn").addEventListener("click",()=>{if(has()&&!stay&&!read[place])transition("qt-learn",()=>{read[place]=true},firstChoice)});
 q("qt-stay").addEventListener("click",()=>{if(has()&&read[place]&&!stay)transition("qt-stay",()=>{stay=true},()=>"qt-back")});
 q("qt-go").addEventListener("click",()=>{if(has()&&read[place]&&!stay)transition("qt-go",()=>{place++},()=>has()?firstChoice():"qt-back")});
 q("qt-back").addEventListener("click",()=>{if(stay||place>0)transition("qt-back",()=>{if(stay)stay=false;else place--},firstChoice)});
 q("qt-reset").addEventListener("click",()=>{place=0;read=[false,false];stay=false;draw()});draw();
})([{"name":"第一位老師","learn":"經文記載求道者親自修習，達到無所有處（不是本頁引導禪定）。","offer":"阿羅羅認為兩人證得同樣的法，邀請共同領眾。","limit":"兩本都記載他認為這還不能達到覺悟及涅槃，於是離開。","loc":"MN26:15.1–36；MA204 T01.776b08–776c05","links":[{"label":"MN26:15.1–36","url":"https://suttacentral.net/mn26/pli/ms#15.1"},{"label":"MA204 T01.776b08–776c05","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0776b08"}]},{"name":"第二位老師","learn":"欝陀羅先說明羅摩所證之法；經文記載求道者再親自修習，達到非想非非想處（不是本頁判定你的證悟）。","offer":"欝陀羅提供領眾機會；巴利記讓他領眾，漢譯記共同領眾。","limit":"兩本都記載他仍判斷此法不通向究竟涅槃，再度離開。","loc":"MN26:16.1–36；MA204 T01.776c06–777a05","links":[{"label":"MN26:16.1–36","url":"https://suttacentral.net/mn26/pli/ms#16.1"},{"label":"MA204 T01.776c06–777a05","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0776c06"}]}]);

(function installTwoArrows(scenes,observations,doc=document){
 const root=doc.getElementById("two-arrows");if(!root)return;const q=id=>root.querySelector("#"+id);
 let current=0;let states=scenes.map(()=>({track:0,seen:[false,false,false],care:false,compared:[false,false]}));
 function draw(){
  const scene=scenes[current],state=states[current];
  q("ta-body").textContent=scene.body;
  q("ta-first").setAttribute("opacity","1");
  q("ta-second").setAttribute("opacity",state.track===1?"1":"0");
  q("ta-notes").textContent=state.track===1?scene.reaction:state.track===2?scene.alternate:"先保留身體感受，再比較兩種經文描述。";
  q("ta-double").setAttribute("aria-pressed",String(state.track===1));
  q("ta-single").setAttribute("aria-pressed",String(state.track===2));
  q("ta-care").setAttribute("aria-pressed",String(state.care));
  q("ta-care-log").textContent=state.care?"照護安排已記入本情境；沒有測量實際疼痛，也沒有把第一箭移除。":"尚未記入照護安排；選擇單箭或雙箭比較不會替你安排照護。";
  q("ta-result").textContent=state.track===1?"經文雙箭路線：身苦與增加的心苦並列。這只是虛構情境，不是說有情緒就錯了。":state.track===2?"經文單箭路線：圖上只移去額外心苦標記，第一箭仍在。這不是實際疼痛測量，也不保證心苦可以立即停止。":"目前回到初始圖示；第一箭仍在。下方保留本情境已比較的路線。";
  q("ta-route-double").hidden=state.track!==1;
  q("ta-route-single").hidden=state.track!==2;
  q("ta-compare-double").textContent=state.compared[0]?scene.reaction:"尚未重播雙箭描述。";
  q("ta-compare-single").textContent=state.compared[1]?scene.alternate:"尚未比較單箭描述。";
  for(let i=0;i<observations.length;i++){
   q("ta-observe-"+i).setAttribute("aria-expanded",String(state.seen[i]));
   q("ta-observation-"+i).hidden=!state.seen[i];
   q("ta-token-"+i).setAttribute("opacity",state.seen[i]?"1":".2");
  }
 }
 q("ta-scene").addEventListener("change",e=>{current=Number(e.target.value);draw()});
 q("ta-double").addEventListener("click",()=>{states[current].track=1;states[current].compared[0]=true;draw()});
 q("ta-single").addEventListener("click",()=>{states[current].track=2;states[current].compared[1]=true;draw()});
 q("ta-back").addEventListener("click",()=>{states[current].track=0;draw()});
 q("ta-care").addEventListener("click",()=>{states[current].care=!states[current].care;draw()});
 for(let i=0;i<observations.length;i++)q("ta-observe-"+i).addEventListener("click",()=>{states[current].seen[i]=!states[current].seen[i];draw()});
 q("ta-reset").addEventListener("click",()=>{states=scenes.map(()=>({track:0,seen:[false,false,false],care:false,compared:[false,false]}));current=0;q("ta-scene").value="0";draw()});draw();
})([{"title":"走路時踢到桌腳","body":"腳趾痛（第一箭：身體苦受）","reaction":"一直想著怎麼又是我、對桌腳發火（假設中的額外心苦）。","alternate":"先辨識身體不適，與此刻心的反應分開記；是否受傷、如何照護仍要處理。"},{"title":"久坐後肩頸不舒服","body":"肩頸有不適（第一箭：身體苦受）","reaction":"陷入怨歎，又急著靠舒服的刺激逃開（假設中的額外心苦）。","alternate":"把身體不適、心的反應以及可能需要的休息或求助分開記，不宣稱不適會消失。"}],[["苦受","經文描述瞋恚可能伴隨苦受；比較不再生起瞋恚的描述。"],["樂受","經文描述對感官欲樂的貪著；比較不再被欲樂繫縛的描述。"],["不苦不樂受","經文將不如實理解受與無明相連；比較如實知道生滅、味、患、離的描述。"]]);

(function installEightThoughts(supplies,conclusion,doc=document){
 const root=doc.getElementById("eight-thoughts");if(!root)return;const q=id=>root.querySelector("#"+id);
 let finalThought=false,index=0,version=0,states=supplies.map(()=>0),conditions=supplies.map(()=>0),packed=supplies.map(()=>0);
 const usable=(i,choice)=>choice>0&&conditions[i]!==choice;
 function draw(){
  q("et-eighth").hidden=!finalThought;q("et-reveal").setAttribute("aria-expanded",String(finalThought));q("et-reveal").textContent=finalThought?"收起第八念":"看看佛陀補充的第八念";
  for(let i=0;i<8;i++)q("et-dot-"+i).setAttribute("opacity",i===7&&!finalThought?".2":"1");
  const c=supplies[index],v=states[index];q("et-title").textContent=c.label+"｜"+(version===0?"巴利傳本":"漢譯傳本");
  q("et-token").setAttribute("transform","translate("+(v===1?0:v===2?192:96)+" 0)");
  q("et-token-label").textContent=v===1?"簡單":v===2?"華美":"尚未比較";
  q("et-simple").setAttribute("aria-pressed",String(v===1));q("et-rich").setAttribute("aria-pressed",String(v===2));
  q("et-caption").textContent=v===1?c.simple:v===2?c.rich+"；"+(version===0?c.pali:c.han):"選擇要比較的經文物件，圖中標記會移動。";
  q("et-result").textContent=v?conclusion:"尚未放入比較物件。";
  for(const [i,id] of ["et-active-pali","et-active-han"].entries()){
   const link=q(id);link.setAttribute("href",c.refs[i].url);link.textContent=c.refs[i].locator;
  }
  const m=c.modern,cond=conditions[index],held=packed[index];
  q("et-condition").value=String(cond);
  q("et-need").textContent="本情境需要："+m[4]+"。";
  q("et-modern-simple").textContent=m[0]+"｜"+(cond===1?m[2]:"假設可正常使用");
  q("et-modern-rich").textContent=m[1]+"｜"+(cond===2?m[3]:"假設可正常使用");
  q("et-packed").setAttribute("opacity",held?"1":".15");
  q("et-pack").disabled=v===0||held!==0;
  q("et-unpack").disabled=held===0;
  q("et-pack-log").textContent=held?"已備妥："+m[held-1]+"。只代表此虛構用品符合所設條件，不代表修行程度。"+(v!==held?(v?"目前預覽的是另一件用品；":"目前沒有預覽用品；")+"行囊仍保留原件，若要換件請先取出。":""):v===0?"尚未挑選用品。":usable(index,v)?"所選用品符合此情境的基本需要；仍須實際備妥。":"所選用品不符合目前需要，不能因價格高低或知足之名而忽略。";
 }
 q("et-reveal").addEventListener("click",()=>{finalThought=!finalThought;draw()});
 q("et-case").addEventListener("change",e=>{index=Number(e.target.value);draw()});
 q("et-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 q("et-simple").addEventListener("click",()=>{states[index]=1;draw()});q("et-rich").addEventListener("click",()=>{states[index]=2;draw()});q("et-back").addEventListener("click",()=>{states[index]=0;draw()});
 q("et-condition").addEventListener("change",e=>{conditions[index]=Number(e.target.value);if(packed[index]&&!usable(index,packed[index]))packed[index]=0;draw()});
 q("et-pack").addEventListener("click",()=>{const v=states[index];if(packed[index])return;if(!usable(index,v)){draw();q("et-pack-log").textContent="尚未備妥：所選用品不適用，請更換或修復，不必勉強使用。";return}packed[index]=v;draw()});
 q("et-unpack").addEventListener("click",()=>{packed[index]=0;draw()});
 q("et-reset").addEventListener("click",()=>{finalThought=false;index=0;version=0;states=supplies.map(()=>0);conditions=supplies.map(()=>0);packed=supplies.map(()=>0);q("et-case").value="0";q("et-version").value="0";draw()});draw();
})([{"label":"衣物","simple":"糞掃衣（以廢棄布料等製成的衣）","rich":"裝滿各色衣物的箱子","pali":"家主或家主之子裝滿各色衣料的箱子","han":"王或王臣可隨時取用衣箱","refs":[{"key":"clothing","locator":"AN8.30:8","start":"8.1","summary":"家主或家主之子裝滿各色衣料的箱子","url":"https://suttacentral.net/an8.30/pli/ms#8.1"},{"key":"clothing","locator":"T01.541a16–20","start":"0541a16","summary":"王或王臣可隨時取用衣箱","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0541a16"}],"modern":["一件普通外套","一件精緻外套","普通外套破損，無法遮護","精緻外套破損，無法遮護","遮護身體"]},{"label":"食物","simple":"乞食所得的食物","rich":"精美餐點","pali":"精米飯與多種菜餚","han":"王室廚宰調理甘美餚饌","refs":[{"key":"food","locator":"AN8.30:9","start":"9.1","summary":"精米飯與多種菜餚","url":"https://suttacentral.net/an8.30/pli/ms#9.1"},{"key":"food","locator":"T01.541a20–24","start":"0541a20","summary":"王室廚宰調理甘美餚饌","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0541a20"}],"modern":["一份樸素餐點","一份精緻餐點","樸素餐點已不宜食用","精緻餐點已不宜食用","安全且足量的食物"]},{"label":"住處","simple":"樹下住處","rich":"有門窗或樓閣的房舍","pali":"有門窗的閣樓","han":"屋舍、樓閣宮殿","refs":[{"key":"lodging","locator":"AN8.30:10","start":"10.1","summary":"有門窗的閣樓","url":"https://suttacentral.net/an8.30/pli/ms#10.1"},{"key":"lodging","locator":"T01.541a24–28","start":"0541a24","summary":"屋舍、樓閣宮殿","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0541a24"}],"modern":["一處簡單的遮蔽空間","一間華美的房間","簡單空間漏雨，無法遮蔽","華美房間漏雨，無法遮蔽","安全、乾燥的休息空間"]},{"label":"座臥","simple":"草席、草葉座","rich":"華美床座與寢具","pali":"精美床榻與床具","han":"華美床座、被覆及枕頭","refs":[{"key":"seat","locator":"AN8.30:11","start":"11.1","summary":"精美床榻與床具","url":"https://suttacentral.net/an8.30/pli/ms#11.1"},{"key":"seat","locator":"T01.541a28–541b05","start":"0541a28","summary":"華美床座、被覆及枕頭","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0541a28"}],"modern":["一張簡單睡墊","一張華美床墊","簡單睡墊已濕透","華美床墊已濕透","乾燥可用的休息用品"]}],"經文譬喻的重點在具八念及四禪者的知足安適，不是簡單用品能保證解脫。");

(function installLeaksWorkbench(rows,methodUrls,factors,doc=document){
 const root=doc.getElementById("leaks-workbench");if(!root)return;
 const q=id=>root.querySelector("#"+id);
 let selectedCase=0,version=0,states=rows.map(()=>-1),applied=rows.map(()=>false),waitDanger=false,factorIndex=0;
 let waitRecords={safe:"尚未嘗試",danger:"尚未嘗試"};
 const changedWait={case:"候車時發現站牌旁的危險邊坡已拉起封鎖線，站務人員要求離開。",move:"離開封鎖區，到安全開放的候車位置。",effect:"人物已移至安全位置；公車仍未抵達，不以忍耐代替避險。"};
 const context=()=>selectedCase===3&&waitDanger?{...rows[3],...changedWait,needed:4}:{...rows[selectedCase],needed:selectedCase};
 const orders=[[0,1,2,3,4,5,6],[0,1,4,2,3,5,6]];
 function draw(){
  const chosen=states[selectedCase],row=context(),order=orders[version],done=applied[selectedCase],needed=row.needed;
  q("leaks-case-text").textContent=row.case;
  q("leaks-wait-controls").hidden=selectedCase!==3;
  q("leaks-condition").setAttribute("aria-pressed",String(waitDanger));
  q("leaks-condition").textContent=waitDanger?"恢復安全候車條件":"模擬出現封鎖警示";
  q("leaks-wait-alert").setAttribute("opacity",waitDanger?"1":".14");
  q("leaks-wait-person").setAttribute("transform",waitDanger&&done?"translate(146 0)":"translate(0 0)");
  q("leaks-wait-label").textContent=waitDanger?(done?"已移至開放候車處，車尚未到":"封鎖警示出現，尚未移開"):(done?"安全候車，等待安排已記下":"安全候車，尚未採取行動");
  const recordText="安全候車："+waitRecords.safe+"；封鎖警示："+waitRecords.danger+"。";
  if(q("leaks-wait-records").textContent!==recordText)q("leaks-wait-records").textContent=recordText;
  q("leaks-apply").disabled=chosen<0||done;
  q("leaks-action").textContent=done?"本情境已模擬執行："+row.effect:chosen<0?"尚未選用方法，也未改變情境。":chosen!==needed?"目前只有試放工具，情境尚未改變；按下執行可查看限制。":"目前只有方法預覽；按下執行才會改變此虛構情境。";
  q("leaks-order").textContent=(version===0?"巴利 MN2":"中阿含10")+"： "+order.map(i=>rows[i].label.split("｜")[0]).join(" → ");
  q("leaks-token").setAttribute("transform","translate("+(chosen<0?0:36+order.indexOf(chosen)*38)+" 0)");
  q("leaks-tool").textContent=chosen<0?"尚未放入方法":rows[chosen].label;
  for(let i=0;i<rows.length;i++){
   q("leaks-method-"+i).setAttribute("aria-pressed",String(chosen===i));
   q("leaks-status-"+i).textContent=states[i]<0?"未比較":(applied[i]?"已模擬執行：":"已放入（未執行）：")+rows[states[i]].label+(i===3&&waitDanger?"｜封鎖警示":"");
  }
  q("leaks-result").textContent=chosen<0?"先選擇一種要比較的方法。這是現代情境，不是經文事件。":chosen===needed?"方法預覽："+row.move+" 預期情境結果："+row.effect:"此方法在經中的用途是："+rows[chosen].body+"。本情境仍需要："+row.move+"。可取回並改放其他方法。";
  q("leaks-locator-idle").hidden=chosen>=0;
  q("leaks-locator-active").hidden=chosen<0;
  for(const [id,i] of [["leaks-selected-link",chosen],["leaks-needed-link",needed]]){
   const a=q(id);
   if(chosen<0){a.removeAttribute("href");a.textContent="";continue}
   a.setAttribute("href",methodUrls[i][version]);a.textContent=version===0?rows[i].pali:rows[i].han;
  }
  const opened=selectedCase===6&&chosen===6&&done;
  q("leaks-factor-desk").hidden=!opened;
  const f=factors[factorIndex];
  q("leaks-factor-step").textContent=(factorIndex+1)+"／"+factors.length+"｜"+f[version];
  for(let i=0;i<factors.length;i++)q("leaks-factor-"+i).setAttribute("aria-current",i===factorIndex&&opened?"step":"false");
  q("leaks-factor-pali").setAttribute("href",f[4]);q("leaks-factor-pali").textContent="MN2:"+f[2];
  q("leaks-factor-han").setAttribute("href",f[5]);q("leaks-factor-han").textContent="T01."+f[3].slice(1);
  q("leaks-factor-prev").disabled=factorIndex===0;
  q("leaks-factor-next").disabled=factorIndex===factors.length-1;
 }
 q("leaks-case").addEventListener("change",e=>{selectedCase=Number(e.target.value);draw()});
 q("leaks-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 rows.forEach((r,i)=>q("leaks-method-"+i).addEventListener("click",()=>{if(states[selectedCase]!==i){applied[selectedCase]=false;if(selectedCase===6)factorIndex=0}states[selectedCase]=i;draw()}));
 const factorOpen=()=>selectedCase===6&&states[6]===6&&applied[6];
 q("leaks-factor-prev").addEventListener("click",()=>{if(factorOpen()&&factorIndex>0){factorIndex--;draw()}});
 q("leaks-factor-next").addEventListener("click",()=>{if(factorOpen()&&factorIndex<factors.length-1){factorIndex++;draw()}});
 factors.forEach((_,i)=>q("leaks-factor-"+i).addEventListener("click",()=>{if(factorOpen()){factorIndex=i;draw()}}));
 q("leaks-apply").addEventListener("click",()=>{const row=context(),chosen=states[selectedCase];if(chosen<0||applied[selectedCase])return;
 if(selectedCase===3)waitRecords[waitDanger?"danger":"safe"]=chosen===row.needed?(waitDanger?"已模擬移到安全位置":"已模擬安排安全等待"):"嘗試「"+rows[chosen].label+"」，未完成情境";
 if(chosen!==row.needed){applied[selectedCase]=false;draw();q("leaks-action").textContent="這項方法不能單獨完成目前的情境；人物與物件仍在原位。請重新查看條件。";return}applied[selectedCase]=true;draw()});
 q("leaks-condition").addEventListener("click",()=>{if(selectedCase!==3)return;waitDanger=!waitDanger;applied[3]=false;draw()});
 q("leaks-back").addEventListener("click",()=>{states[selectedCase]=-1;applied[selectedCase]=false;if(selectedCase===6)factorIndex=0;draw()});
 q("leaks-reset").addEventListener("click",()=>{states=rows.map(()=>-1);applied=rows.map(()=>false);waitDanger=false;factorIndex=0;waitRecords={safe:"尚未嘗試",danger:"尚未嘗試"};selectedCase=0;version=0;q("leaks-case").value="0";q("leaks-version").value="0";draw()});draw();
})([{"label":"見｜看清問題","pali":"MN2:5.1–11.4","han":"T01.432a13–432b06","body":"兩本由過去、未來與自我見解的困局轉向如實知苦、起因、止息及道路，並說身見、疑、戒取三結斷除。現代查證同事心意的情境只借用停止無益臆測的方向，不等於四諦現觀或三結斷除。","diff":"漢譯另說初果、不墮惡法及最多七有；巴利此段未列。","case":"同事未回訊息，你反覆猜測自己是否被所有人討厭。","move":"把臆測與已知事實分開，先查明當下困擾、原因及可處理之處。","effect":"卡片移到可查證的問題；沒有判定對方心意。"},{"label":"護｜守住六根","pali":"MN2:12.1–11","han":"T01.432b06–13","body":"兩本均談眼、耳、鼻、舌、身、意防護，避免接觸後增長煩惱。","diff":"中阿含明說不淨觀，巴利此段只列如理反省及防護。","case":"一直滑購物推薦，越看越想買原本不需要的東西。","move":"暫停推薦頁，辨識眼見與後續貪著是不同過程。","effect":"接觸來源暫停；不代表欲望已消失。"},{"label":"用｜妥善使用","pali":"MN2:13.1–17.2","han":"T01.432b21–432c05","body":"衣服遮身防寒熱；飲食支持身體與修行；住處休息、遮蔽；醫藥處理病苦。經文不是拒絕資具。","diff":"資具功能細目各有增省。","case":"出門忘了帶必要的藥，卻有人說吃藥代表修行不夠。","move":"按醫療專業指示使用必要藥物，妥善照顧身體。","effect":"用品送到所需之處；不把治療與修行程度綁定。"},{"label":"忍｜承受暫時不便","pali":"MN2:18.1–4","han":"T01.432c05–13","body":"兩本談寒熱、飢渴、蟲擾、不善言語及身體苦受等情形的忍耐，甚至述及危及生命的劇痛；是古代出家教誡。","diff":"巴利列難忍乃至危及生命的身體苦受；漢譯另有皮肉乾竭的強烈精進語句及惡聲捶杖。兩本亦另設避險和用藥的方法，不得把忍耐段改成一般人應忍受虐待或不就醫的指令。","case":"安全的公車站因車班延誤，要多等五分鐘。","move":"在安全、可承受的情況下耐心等待，仍可選其他交通方式。","effect":"暫時不便與危險分開；可離開，無須以忍耐換取分數。"},{"label":"離｜避開危險","pali":"MN2:19.1–5","han":"T01.432b13–21","body":"兩本均列惡象、馬、牛、狗、蛇與危險地形、不良交往等，教導避開，而非硬闖。","diff":"巴利另列木樁、荊棘、坑洞、懸崖及不宜的坐處與行處等；漢譯另列惡道、江河、深泉、山巖等。不把兩本細目合併成一份逐字相同清單。","case":"路上有警示封鎖的崩塌邊坡，捷徑看似較快。","move":"停止前進，改走安全且開放的道路。","effect":"危險路線被繞開；不以忍耐或禪定取代安全措施。"},{"label":"除｜不再餵養害念","pali":"MN2:20.1–4","han":"T01.432c13–16","body":"兩本都說已生的欲念、恚念、害念應除去，不繼續放任。","diff":"巴利明說不容留已生的欲念、瞋念、害念，除去、止息，並總括反覆生起的不善法；漢譯以除斷捨離與不除則生煩惱憂慼表達。刪去訊息只是現代例子，不表示心念必然已止息。","case":"生氣時寫了一封刻意羞辱對方的訊息，還沒送出。","move":"先停止發送，刪去傷害性的語句，必要時稍後再處理。","effect":"攻擊訊息未送出；仍可陳述事實、設定界線或求助。"},{"label":"修｜培養七覺支","pali":"MN2:21.1–10","han":"T01.432c16–21","body":"兩本均列念、擇法、精進、喜、輕安、定、捨七覺支，依遠離、離欲、止息而向出離。","diff":"漢譯用思惟及念、法、精進、喜、息、定、捨等詞；巴利用修習。","case":"你想了解經典所說的修習方向，而不想只背七個名稱。","move":"展開七覺支的經文順序，逐項查讀；不把點擊視為修行完成。","effect":"閱讀順序與原典定位顯示；未測量禪定或解脫。"}],[["https://suttacentral.net/mn2/pli/ms#5.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432a13"],["https://suttacentral.net/mn2/pli/ms#12.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432b06"],["https://suttacentral.net/mn2/pli/ms#13.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432b21"],["https://suttacentral.net/mn2/pli/ms#18.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c05"],["https://suttacentral.net/mn2/pli/ms#19.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432b13"],["https://suttacentral.net/mn2/pli/ms#20.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c13"],["https://suttacentral.net/mn2/pli/ms#21.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c16"]],[["念","念","21.2","0432c17","https://suttacentral.net/mn2/pli/ms#21.2","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c17"],["擇法","法","21.3","0432c18","https://suttacentral.net/mn2/pli/ms#21.3","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18"],["精進","精進","21.4","0432c18","https://suttacentral.net/mn2/pli/ms#21.4","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18"],["喜","喜","21.5","0432c18","https://suttacentral.net/mn2/pli/ms#21.5","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18"],["輕安","息","21.6","0432c18","https://suttacentral.net/mn2/pli/ms#21.6","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18"],["定","定","21.7","0432c18","https://suttacentral.net/mn2/pli/ms#21.7","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18"],["捨","捨","21.8","0432c18","https://suttacentral.net/mn2/pli/ms#21.8","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18"]]);

document.documentElement.dataset.r9Ready="true";
}else if(document.body.dataset.r9Mode==="research"){
(function installScopedLibrarySearch(doc=document){
 const root=doc.getElementById("library");if(!root)return;
 const input=root.querySelector("#core-search"),clear=root.querySelector("#core-search-clear"),status=root.querySelector("#core-search-status");
 if(!input||!clear||!status)throw Error("R9 library search controls missing");
 const normalize=s=>String(s).normalize("NFKC").toLowerCase();
 const compact=s=>normalize(s).replace(/[^\p{L}\p{N}\p{M}]/gu,"");
 const canonical=s=>normalize(s).replace(/\b(dn|mn|sn|an|ma|sa|da|ea|ud|dhp|iti|snp|uv)\s+(?=\d)/g,"$1").replace(/(\d)\s*\.\s*(?=\d)/g,"$1.");
 const number=/^(?:dn|mn|sn|an|ma|sa|da|ea|ud|dhp|iti|snp|uv)\d+(?:\.\d+)*$/;
 const taisho=/^t\d{1,2}\.\d+[abc]\d{0,2}$/;
 const aliases={"c11-002-r9-01":"苦集滅道 四聖諦","c11-004-r9-01":"十二因緣 十二支","c11-002-r9-02":"無我 非我 五蘊","c13-005-r9-01":"生氣 瞋怒 忍耐 鋸喻","c00-007-r9-01":"大象 象跡","c00-010-r9-01":"大象 盲人摸象","c00-024-r9-01":"一切漏 煩惱","c13-003-r9-01":"聖求 求道","c06-002-r9-01":"八念 大人八念"};
 const groups=[...root.querySelectorAll("details[data-core-index-group]")].map(node=>({node,summary:node.querySelector("summary"),label:node.dataset.coreIndexGroup,entries:[...node.querySelectorAll("a[data-core-index]")].map(link=>{
  const id=link.dataset.coreIndex,article=doc.getElementById(id);
  if(!article||article.dataset.scope!=="CORE")throw Error("R9 library search requires admitted article "+id);
  const codes=new Set();
  const sources=[...article.querySelectorAll(":scope > ul > li")].map(li=>{
   const a=li.querySelector(":scope > a"),href=a?.getAttribute("href")||"";
   const text=(a?.textContent||"")+" "+[...li.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ");
   for(const m of canonical(text+" "+href).matchAll(/\b(?:dn|mn|sn|an|ma|sa|da|ea|ud|dhp|iti|snp|uv)\d+(?:\.\d+)*\b/g))codes.add(m[0]);
   for(const m of normalize(href).matchAll(/\bt(\d{1,2})n[\da-z]+_p0*(\d+)([abc])(\d{2})/g)){
    const vol=String(Number(m[1])).padStart(2,"0"),page=String(Number(m[2]))+m[3];
    for(const prefix of new Set(["t"+vol+".","t"+Number(vol)+"."])){codes.add(prefix+page);codes.add(prefix+page+m[4])}
   }
   return text;
  });
  return {node:link.closest("li"),key:compact([id,link.textContent,aliases[id]||"",...sources].join(" ")),codes};
 })}));
 const total=groups.reduce((n,g)=>n+g.entries.length,0);let saved=null;
 function draw(){
  const raw=canonical(input.value.trim()),terms=raw.split(/[\s、,;]+/).filter(t=>compact(t)),active=terms.length>0;
  if(active&&!saved)saved=groups.map(g=>g.node.open);
  let found=0;
  for(let i=0;i<groups.length;i++){
   const g=groups[i];let count=0;
   for(const e of g.entries){const show=!active||terms.every(t=>number.test(t)||taisho.test(t)?e.codes.has(t):e.key.includes(compact(t)));e.node.hidden=!show;if(show)count++}
   found+=count;g.node.hidden=active&&count===0;
   g.summary.textContent=g.label+"（"+(active?count+" / ":"")+g.entries.length+"項）";
   if(active)g.node.open=count>0;else if(saved)g.node.open=saved[i];
  }
  if(!active)saved=null;
  clear.disabled=input.value.length===0;
  status.textContent=active?(found?"找到 "+found+" 項共同命題（共 "+total+" 項）。":"找不到相符的共同命題。請試較短的經名、經號或主題。這不代表該經文不存在。"):"目前顯示全部 "+total+" 項共同命題。";
 }
 function reset(){input.value="";draw();input.focus()}
 input.addEventListener("input",draw);input.addEventListener("keydown",e=>{if(e.key==="Escape"&&input.value){e.preventDefault();reset()}});
 clear.addEventListener("click",reset);draw();
})();
}
document.documentElement.classList.add("enhanced");
