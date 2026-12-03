// R9 migration: archive integrity independent of publication; explicit public claim projection.
// Structural checks cannot prove historical or semantic truth. The real-source pilot is a regression fixture, not a second registry.
// Transition freeze and release block remain until integrated migration.
function need(ok,msg){if(!ok)throw Error(msg)}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

function nonblank(s){return typeof s==="string"&&s.trim().length>0}

function uniqueMap(items,label){const m=new Map();for(const x of items){need(nonblank(x.id)&&!m.has(x.id),"DUPLICATE_OR_EMPTY "+label+" "+x.id);m.set(x.id,x)}return m}

function parseArchiveLedger(text){
 const lines=text.trimEnd().split(/\r?\n/),headers=lines.shift().split("\t");
 const required=["input_id","input_file","locator","unit_type","source_summary","disposition","claim_ids","public_anchor","research_anchor","evidence_ids","reason","verification_state"];
 need(new Set(headers).size===headers.length&&required.every(x=>headers.includes(x)),"ARCHIVE_LEDGER_HEADER");
 return uniqueMap(lines.map(l=>{const a=l.split("\t");need(a.length===headers.length,"ARCHIVE_LEDGER_WIDTH");const r=Object.fromEntries(headers.map((h,i)=>[h,a[i]]));return {...r,id:r.input_id}}),"archive");
}

function validateSourceArchive(corpus,ledgerText,claims,evidence){
 const ledger=parseArchiveLedger(ledgerText),cm=uniqueMap(claims,"claims"),em=uniqueMap(evidence,"evidence");
 const expected={hist:[871,23,185,23],discern:[426,12,83,12],early:[551,13,98,13]};
 const types={prose:"PROSE_CLAIM",bullet:"PROSE_CLAIM",table:"PROSE_CLAIM",row:"TABLE_ROW",heading:"PROSE_CLAIM",quote:"PROSE_CLAIM",diagram:"DIAGRAM",image:"IMAGE_TOPIC"};
 const ids=new Set(),reports=new Set(),sections=new Set();let units=0,rows=0,verified=0;
 need(corpus.reports.length===3,"ARCHIVE_REPORT_COUNT");
 for(const d of corpus.reports){
  const e=expected[d.id];need(e&&!reports.has(d.id)&&[d.sourceLines,d.tables,d.tableRows,d.sections.length].every((v,i)=>v===e[i]),"ARCHIVE_REPORT_DENOMINATOR "+d.id);reports.add(d.id);
  let tc=0,rc=0;
  for(const ch of d.sections){
   need(nonblank(ch.id)&&!sections.has(ch.id),"ARCHIVE_CHAPTER_ID "+ch.id);sections.add(ch.id);
   for(const u of ch.units){
    need(/^src-[a-z]+-l\d+$/.test(u.id)&&!ids.has(u.id)&&Number.isInteger(u.line)&&Number.isInteger(u.through)&&u.line>=ch.start&&u.through<=ch.end&&u.through>=u.line,"ARCHIVE_UNIT_RANGE "+u.id);ids.add(u.id);units++;
    if(u.type==="row"){rc++;rows++}if(u.type==="table")tc++;
    const r=ledger.get(u.id.toUpperCase());need(r,"ARCHIVE_UNIT_NOT_MAPPED "+u.id);
    const loc="L"+u.line+(u.through===u.line?"":"-"+u.through),summary=(u.cells?u.cells.join("｜"):u.text).replace(/[\t\r\n]+/g," ").trim();
    need(r.input_file==="inputs/research-corpus.json ("+d.id+")"&&r.locator===loc&&r.unit_type===types[u.type]&&r.source_summary===summary&&r.public_anchor==="#"+ch.station&&r.research_anchor==="#"+u.id,"ARCHIVE_MAPPING_MISMATCH "+u.id);
    if(r.verification_state==="SEMANTIC_VERIFIED"){verified++;const refs=r.evidence_ids.split(",");need(refs.length>0&&new Set(refs).size===refs.length&&refs.every(id=>["PRIMARY_CHECKED","FULLTEXT_CHECKED"].includes(em.get(id)?.access)),"ARCHIVE_VERIFIED_EVIDENCE "+u.id)}
   }
  }need(tc===d.tables&&rc===d.tableRows,"ARCHIVE_TABLE_COUNT "+d.id);
 }
 for(const r of ledger.values()){
  if(r.id.startsWith("SRC-"))need(ids.has(r.id.toLowerCase()),"ARCHIVE_ORPHAN "+r.id);
  for(const c of r.claim_ids.split(",").filter(Boolean))need(cm.has(c.trim()),"ARCHIVE_UNKNOWN_CLAIM "+r.id+" "+c);
  for(const e of r.evidence_ids.split(",").filter(Boolean))need(em.has(e.trim()),"ARCHIVE_UNKNOWN_EVIDENCE "+r.id+" "+e);
 }
 need(units===885&&rows===366&&ledger.size-units===277,"ARCHIVE_BASELINE_TOTALS");
 return {units,rows,verified,legacyRecords:ledger.size-units,unitIds:ids,sectionIds:sections};
}

// Identity is not language, collection, or genre. Keep the conservative related-family
// key for witnesses whose precise affiliation/relationship is unresolved; it overlaps
// both explicitly identified Sarvastivada and Mulasarvastivada for minimum admission.
// Explicitly identified distinct Vinaya traditions remain distinguishable.
const transmissionAliases=Object.freeze({
  "theravada-pali": "theravada-pali",
  "dharmaguptaka": "dharmaguptaka",
  "dharmaguptaka-da": "dharmaguptaka",
  "dharmaguptaka-dirgha": "dharmaguptaka",
  "dharmaguptaka-digha": "dharmaguptaka",
  "dharmaguptaka-vinaya": "dharmaguptaka",
  "mahisasaka": "mahisasaka",
  "mahisasaka-vinaya": "mahisasaka",
  "mahasamghika": "mahasamghika",
  "mahasamghika-vinaya": "mahasamghika",
  "sarvastivada": "sarvastivada",
  "sarvastivada-sa": "sarvastivada",
  "sarvastivada-samyukta": "sarvastivada",
  "sarvastivada-madhyama": "sarvastivada",
  "sarvastivada-udanavarga": "sarvastivada",
  "sarvastivada-vinaya": "sarvastivada",
  "mulasarvastivada": "mulasarvastivada",
  "mulasarvastivada-vinaya": "mulasarvastivada",
  "sarvastivada-related": "sarvastivada-related",
  "sarvastivada-early-agama": "sarvastivada-related"
});
function canonicalTransmissionKey(key){
 need(typeof key==="string"&&Object.hasOwn(transmissionAliases,key),"SCOPE_UNKNOWN_TRANSMISSION "+key);
 return transmissionAliases[key];
}
function hasDistinctTransmissionPair(keys){
 const ids=[...new Set([...keys].map(canonicalTransmissionKey))];
 const related=new Set(["sarvastivada","mulasarvastivada","sarvastivada-related"]);
 return ids.some((a,i)=>ids.slice(i+1).some(b=>!(related.has(a)&&related.has(b)&&(a==="sarvastivada-related"||b==="sarvastivada-related"))));
}

function projectQualifiedClaim(claim,allWitnesses){
 need(claim?.scopeStatus==="CORE","SCOPE_NOT_CORE");
 need(/^C\d{2}-\d+[A-Z]?(?:-R9-\d+)?$/.test(claim.id),"SCOPE_CLAIM_ID");
 for(const k of ["statement","story","differences","limitations"])need(nonblank(claim[k]),"SCOPE_CLAIM_FIELD "+k);
 need(Array.isArray(claim.witnessIds)&&claim.witnessIds.length>=2&&new Set(claim.witnessIds).size===claim.witnessIds.length,"SCOPE_WITNESS_IDS");
 const wm=uniqueMap(allWitnesses,"witness"),transmissions=new Set(),texts=new Set(),sources=[];
 for(const id of claim.witnessIds){
  const w=wm.get(id);need(w,"SCOPE_WITNESS_MISSING "+id);
  need(w.sourceQualification==="EARLY_TEXT"&&["SUTTA","VINAYA"].includes(w.sourceKind),"SCOPE_SOURCE_KIND "+id);
  need(w.access==="PRIMARY_CHECKED","SCOPE_PRIMARY_NOT_READ "+id);
  for(const k of ["textKey","transmissionKey","transmissionLabel","language","title","locator","version","url","rights","support","independence"])need(nonblank(w[k]),"SCOPE_WITNESS_FIELD "+id+" "+k);
  need(/^https:\/\/[^\s<>"']+$/.test(w.url),"SCOPE_SOURCE_URL "+id);
  need(Array.isArray(w.supportedClaimIds)&&w.supportedClaimIds.includes(claim.id),"SCOPE_WRONG_PROPOSITION "+id);
  need(!texts.has(w.textKey),"SCOPE_SAME_TEXT "+id);texts.add(w.textKey);transmissions.add(canonicalTransmissionKey(w.transmissionKey));
  sources.push({id:w.id,title:w.title,transmission:w.transmissionLabel,language:w.language,locator:w.locator,version:w.version,url:w.url,rights:w.rights,support:w.support,independence:w.independence});
 }
 need(hasDistinctTransmissionPair(transmissions),"SCOPE_SAME_TRANSMISSION");
 return {id:claim.id,statement:claim.statement,story:claim.story,differences:claim.differences,limitations:claim.limitations,sources};
}

function renderQualifiedClaim(claim,witnesses){
 const x=projectQualifiedClaim(claim,witnesses);
 return '<article class="card-box" data-scope="CORE" id="'+esc(x.id.toLowerCase())+'"><h3>'+esc(x.statement)+'</h3><p>'+esc(x.story)+'</p><p><strong>版本差異：</strong>'+esc(x.differences)+'</p><p><strong>證據界線：</strong>'+esc(x.limitations)+'</p><ul>'+x.sources.map(w=>'<li><a href="'+esc(w.url)+'">'+esc(w.title)+'</a>｜'+esc(w.transmission)+'；'+esc(w.language)+'；'+esc(w.locator)+'<p>'+esc(w.support)+'</p><p class="small">'+esc(w.version)+'；'+esc(w.rights)+'；'+esc(w.independence)+'</p></li>').join("")+'</ul></article>';
}

function renderArchiveReference(id,archive){
 need(typeof id==="string"&&(archive.unitIds.has(id)||archive.sectionIds.has(id)),"ARCHIVE_UNKNOWN_ANCHOR "+id);
 need(/^src-[a-z]+-(?:l\d+|ch\d+)$/.test(id),"ARCHIVE_ANCHOR_SYNTAX "+id);
 return '<p id="'+esc(id)+'" data-archive-reference>舊研究定位：'+esc(id)+'。原始資料保留於版本紀錄；此定位不代表內容已符合共同早期經律的公開資格。</p>';
}

function assertNoLegacyRestoration(html){
 need(!/\b(?:data-input-unit|data-field-row|data-field-guide|data-reviewed-unit|data-unit-audit)\s*=/i.test(html)&&!/\bclass\s*=\s*["'][^"']*\bsource-chapter-body\b/i.test(html),"SCOPE_LEGACY_RAW_RENDER");
}

function expectReject(fn,code){let caught=false;try{fn()}catch(e){need(String(e.message).includes(code),"WRONG_REJECTION "+e.message+" expected "+code);caught=true}need(caught,"EXPECTED_REJECTION "+code)}

const pilot = {
  "id": "C02-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "兩個早期傳承都用古鼓損壞的故事提醒：不能因文辭華美而忽略深義教法。",
  "story": "古時有人有一面鼓。鼓用久了，破裂後一再修補，最後失去了原有的樣子或聲音。經文拿這件事提醒修行者：如果不願聽聞、理解及學習深義教法，卻一味重視別的華美說法，原來的教法就可能消失。因此應認真學習與空相應的深義教說。",
  "differences": "巴利《相應部》以木楔修補，最後只剩木楔的組合，故事在舍衛城說出。漢譯《雜阿含》以牛皮包鼓，原有美聲不再，後來皮剝落而只剩聚木；開場在鹿野苑，另強調緣起與修身、戒、心、慧。這些版本特有細節不能合併為共有。",
  "limitations": "共同母題與警告在不同早期傳承可實讀；不證明哪一版最早、不證明故事是可考的真實事件，也不表示任何當代宗派必然篡改。現有平行索引只確認這兩本；其他語系殘片仍可查。",
  "witnessIds": [
    "E05-SN20.7",
    "E05-SA1258"
  ]
};
const witnesses = [
  {
    "id": "E05-SN20.7",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SN20.7",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 20.7 Āṇisutta（古鼓／木楔）",
    "locator": "SN 20.7:1.1–2.5；PTS SN II 266–267",
    "version": "SuttaCentral bilara-data published root-pli-ms；Git blob 313e23340244666cd1d5ebfc7d25053a9c60332a，2026-12-02 實讀",
    "url": "https://suttacentral.net/sn20.7/pli/ms",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文",
    "support": "1.2–1.5 敘述鼓與木楔；1.6–2.5 敘述忽略甚深、與空相應的教法而重視華美辭句，並勸認真聽習。",
    "independence": "與漢譯《雜阿含》為不同早期傳承見證；共同祖源或交流路徑未確定，不是兩份獨立目擊。",
    "supportedClaimIds": [
      "C02-001-R9-01"
    ]
  },
  {
    "id": "E05-SA1258",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SA1258",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（依現行通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1258經〈鼓〉",
    "locator": "T02 no. 99, 345b01–23；故事 b01–08，教誡 b08–23",
    "version": "CBETA xml-p5 T/T02/T02n0099.xml；Git blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2，2026-12-02 實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01",
    "rights": "古代漢譯正文定位及自撰摘要；不重製現代譯文／校記",
    "support": "古鼓裂壞、牛皮修補、聚木；忽略與空相應隨順緣起的深義經說而頂受綺飾文辭，教法消失，勸修身戒心慧、受持崇習。",
    "independence": "不同部派系傳承的漢譯見證；不能以語言差異單獨證明獨立性，不能確定細節先後。",
    "supportedClaimIds": [
      "C02-001-R9-01"
    ]
  }
];

function runScopeMigrationChecks(corpus,ledger,claims,evidence){
 const a=validateSourceArchive(corpus,ledger,claims,evidence),h=renderQualifiedClaim(pilot,witnesses);
 const twoArrowsProjected=projectQualifiedClaim(twoArrowsClaim,twoArrowsWitnesses);
 need(twoArrowsProjected.sources.length===2,"TWO_ARROWS_TWO_WITNESSES");
 expectReject(()=>projectQualifiedClaim(twoArrowsClaim,[twoArrowsWitnesses[0]]),"SCOPE_WITNESS_MISSING");
 expectReject(()=>projectQualifiedClaim(twoArrowsClaim,[twoArrowsWitnesses[0],{...twoArrowsWitnesses[1],transmissionKey:twoArrowsWitnesses[0].transmissionKey}]),"SCOPE_SAME_TRANSMISSION");
 expectReject(()=>projectQualifiedClaim(twoArrowsClaim,[twoArrowsWitnesses[0],{...twoArrowsWitnesses[1],access:"CATALOG_ONLY"}]),"SCOPE_PRIMARY_NOT_READ");

 need(h.includes("SN 20.7")&&h.includes("第1258經")&&h.includes("木楔")&&h.includes("牛皮"),"SCOPE_PILOT_MISSING");assertNoLegacyRestoration(h);
 const notice=renderArchiveReference("src-hist-l0426",a);need(notice.includes('id="src-hist-l0426"')&&!notice.includes("Nattier")&&!notice.includes("心經"),"ARCHIVE_NOTICE_LEAK");assertNoLegacyRestoration(notice);
 need(!renderQualifiedClaim({...pilot,rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_CLAIM_FIELD_LEAK");
 need(!renderQualifiedClaim(pilot,[{...witnesses[0],rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses[1]]).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_WITNESS_FIELD_LEAK");
 for(const status of ["PENDING","EXCLUDED",undefined])expectReject(()=>projectQualifiedClaim({...pilot,scopeStatus:status},witnesses),"SCOPE_NOT_CORE");
 expectReject(()=>projectQualifiedClaim({...pilot,witnessIds:[witnesses[0].id]},witnesses),"SCOPE_WITNESS_IDS");
 const withSecond=(fields)=>[witnesses[0],{...witnesses[1],...fields}];
 for(const [fields,code] of [[{transmissionKey:witnesses[0].transmissionKey},"SCOPE_SAME_TRANSMISSION"],[{textKey:witnesses[0].textKey},"SCOPE_SAME_TEXT"],[{sourceKind:"COMMENTARY"},"SCOPE_SOURCE_KIND"],[{sourceQualification:"LATE_TEXT"},"SCOPE_SOURCE_KIND"],[{access:"CATALOG_ONLY"},"SCOPE_PRIMARY_NOT_READ"],[{supportedClaimIds:["C14-007"]},"SCOPE_WRONG_PROPOSITION"],[{locator:""},"SCOPE_WITNESS_FIELD"]])expectReject(()=>projectQualifiedClaim(pilot,withSecond(fields)),code);

 // Each fixture starts with all required fields, a distinct text key and the same
 // exact proposition. Change only transmission identity (and genre for the cross-genre case).
 const identityPair=(a,b,second={})=>[ {...witnesses[0],transmissionKey:a},{...witnesses[1],transmissionKey:b,...second} ];
 for(const [a,b] of Object.entries(transmissionAliases)){
   expectReject(()=>projectQualifiedClaim(pilot,identityPair(a,b)),"SCOPE_SAME_TRANSMISSION");
 }
 for(const [a,b] of [["dharmaguptaka-da","dharmaguptaka-vinaya"],["sarvastivada-samyukta","sarvastivada-vinaya"],["mahisasaka","mahisasaka-vinaya"],["mahasamghika","mahasamghika-vinaya"],["mulasarvastivada","mulasarvastivada-vinaya"],["sarvastivada-related","sarvastivada"],["sarvastivada-related","mulasarvastivada"],["sarvastivada-early-agama","mulasarvastivada-vinaya"]]){
   expectReject(()=>projectQualifiedClaim(pilot,identityPair(a,b,{sourceKind:"VINAYA"})),"SCOPE_SAME_TRANSMISSION");
 }
 for(const key of ["invented-school","sarvastivada-new-translation","THERAVADA-PALI","__proto__"]){
   expectReject(()=>projectQualifiedClaim(pilot,identityPair("theravada-pali",key)),"SCOPE_UNKNOWN_TRANSMISSION");
 }
 for(const [a,b] of [["theravada-pali","sarvastivada-related"],["dharmaguptaka-da","mahisasaka-vinaya"],["sarvastivada-vinaya","mulasarvastivada-vinaya"]]){
   need(projectQualifiedClaim(pilot,identityPair(a,b)).sources.length===2,"SCOPE_DISTINCT_TRANSMISSION_PAIR");
 }
 const third={...witnesses[0],id:"third",textKey:"third-early-text",transmissionKey:"theravada-pali"};
 need(projectQualifiedClaim({...pilot,witnessIds:[...pilot.witnessIds,"third"]},[...identityPair("sarvastivada-related","mulasarvastivada"),third]).sources.length===3,"SCOPE_THIRD_DISTINCT_TRANSMISSION");
 expectReject(()=>projectQualifiedClaim(pilot,[witnesses[0]]),"SCOPE_WITNESS_MISSING");
 expectReject(()=>renderArchiveReference("src-hist-l9999",a),"ARCHIVE_UNKNOWN_ANCHOR");
 for(const k of ["data-input-unit","data-field-row","data-field-guide","data-reviewed-unit","data-unit-audit"])expectReject(()=>assertNoLegacyRestoration('<div '+k+'="src-hist-l0426">old text</div>'),"SCOPE_LEGACY_RAW_RENDER");
 expectReject(()=>assertNoLegacyRestoration('<div class="source-chapter-body">old text</div>'),"SCOPE_LEGACY_RAW_RENDER");
 const l=ledger.split(/\r?\n/),target=l.findIndex(x=>x.startsWith("SRC-HIST-L0426\t"));need(target>0,"ARCHIVE_TEST_FIXTURE_MISSING");
 expectReject(()=>validateSourceArchive(corpus,l.filter((_,i)=>i!==target).join("\n"),claims,evidence),"ARCHIVE_UNIT_NOT_MAPPED");
 const altered=[...l],cols=altered[target].split("\t");cols[4]+=" changed";altered[target]=cols.join("\t");
 expectReject(()=>validateSourceArchive(corpus,altered.join("\n"),claims,evidence),"ARCHIVE_MAPPING_MISMATCH");
 return {archive:{units:a.units,rows:a.rows,verified:a.verified,legacyRecords:a.legacyRecords},reviewedPilot:pilot.id,witnesses:witnesses.map(w=>w.id),publicFragmentCharacters:h.length,productionMigration:false};
}

function onceReplace(s,oldValue,newValue){need(s.split(oldValue).length===2,"S02_EXPECTED_UNIQUE "+oldValue.slice(0,120));return s.replace(oldValue,()=>newValue)}

function boundedSlice(s,start,end){
 const a=s.indexOf(start);need(a>=0&&s.indexOf(start,a+start.length)===-1,"S02_START "+start);
 const b=s.indexOf(end,a+start.length);need(b>a,"S02_END "+end);
 return s.slice(a,b);
}

function buildS02Migration({historyHtml,historyJs,claims,evidence,archive,ledger}){
 const parent=claims.filter(c=>c.id==="C02-001"),cards=evidence.filter(e=>e.id==="E05");
 need(parent.length===1&&parent[0].station===2&&parent[0].publicAnchor==="#drum"&&parent[0].researchAnchor==="#drum-parallels"&&parent[0].evidenceIds.includes("E05"),"S02_REAL_CLAIM_ROUTE");
 need(cards.length===1&&cards[0].access==="PRIMARY_CHECKED"&&cards[0].locator.includes("SN 20.7")&&cards[0].locator.includes("345b01–23"),"S02_REAL_EVIDENCE_ROUTE");
 // Only extract the audited S02 art and interaction, never the entire legacy page or JS bundle.
 const station=boundedSlice(historyHtml,'<section id="drum" class="chapter theme-workshop"','<section id="teacher"');
 let play=boundedSlice(station,'    <div class="play">','    <div class="story-takeaway">').trimEnd();
 need(play.includes('src="assets/history/illustrations/s02-workshop.webp"')&&play.includes('id="patch"')&&play.includes('id="reset-drum"'),"S02_EXISTING_ART_AND_CONTROLS");
 play=onceReplace(play,"故事 A（巴利 SN 20.7 木楔版）：每次裂縫就楔入一塊新木頭，鼓身原木漸被替代。","故事 A（巴利 SN 20.7 木楔版）：破損後補入木楔，原有鼓面板逐漸不見。");
 play=onceReplace(play,"還沒有動手修補，原木鼓身有一條裂痕。","現代示意：先看看尚未修補的鼓。");
 play=onceReplace(play,"每次補進一塊木楔（āṇi），原鼓面不見、僅剩木楔聚。","補入木楔（āṇi），原有鼓面板不見、僅剩木楔的組合。");
 let repair=boundedSlice(historyJs,'  function createEvidenceRepair(','  // S12: Independent Sri Lankan Monasteries');
 let interaction=boundedSlice(historyJs,'  // S02: Ancient Drum Workshop','  // S03: Teacher Diary');
 interaction=onceReplace(interaction,"function resetComparison() { repair?.reset(); compareDrums(); }","function resetComparison() { repair?.reset(); clearCompletion(); compareDrums(); }");
 interaction=onceReplace(interaction,"共同的警示是傳承內容可能逐步改變。","共同的警示是：忽略甚深、與空相應的教法，偏好華美文辭，可能使原有教法消失。");
 interaction=onceReplace(interaction,"故事 A（補新木片）：每裂開一次就塞進一塊新木頭，原木越來越少。","故事 A（木楔）：模擬每次破損補入木楔，原有鼓面板逐漸不見。");
 interaction=onceReplace(interaction,"故事 B（改繃牛皮）：裂開後改用牛皮繃緊纏補，聲音卻再也不像從前響亮。","故事 B（牛皮）：裂開後以牛皮纏補，經文說原來的好聲音消失了。");
 const script=`(() => {
 const $=s=>document.querySelector(s),allNodes=s=>[...document.querySelectorAll(s)];
 document.documentElement.classList.add("enhanced");
 $("#r9-theme")?.addEventListener("click",()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==="dark"?"light":"dark";$("#r9-theme").setAttribute("aria-pressed",String(d.dataset.theme==="light"));});
 allNodes("[data-r9-font]").forEach(b=>b.addEventListener("click",()=>{document.documentElement.style.setProperty("--base",b.dataset.r9Font+"px");document.documentElement.dataset.fontScale=Number(b.dataset.r9Font)>=22?"large":"normal";}));
 function clearCompletion(){const x=$("#r9-completion");if(x){x.dataset.completed="false";x.textContent="還沒完成比較及展牌修復，可以重新操作。";}}
 function recordSkill(dim,key,clue){if(dim!=="text"||key!=="s02"||clue!=="s02-drum")throw Error("Unexpected S02 skill");const x=$("#r9-completion");x.dataset.completed="true";x.textContent="已完成兩種修鼓及三張展牌；可以重設再探索。";}
 ${repair}
 ${interaction}
})();\n`;
 const controls='<div class="controls js-only" role="group" aria-label="閱讀設定"><button id="r9-theme" type="button" aria-pressed="false">切換深淺色</button><button type="button" data-r9-font="20">20px</button><button type="button" data-r9-font="24">24px</button><button type="button" data-r9-font="28">28px</button></div>';
 const page=(title,body,js=false)=>'<!DOCTYPE html>\n<html lang="zh-Hant-TW" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/history/history.css">'+(js?'<script defer src="s02.js"></script>':'')+'</head><body><a class="skip" href="#main">直接跳到主要內容</a><main id="main"><div class="container"><p class="note">R9 內部遷移驗收樣本：僅第02站，未發布、非全館成品。</p>'+ (js?controls:'')+'</div>'+body+'</main></body></html>\n';
 const p=projectQualifiedClaim(pilot,witnesses);
 const story='<section id="drum" class="chapter theme-workshop" data-station="2" tabindex="-1"><div class="container"><div class="kicker">第02站｜兩種古鼓，一個共同警示</div><h1>修到最後，這還是原來那面鼓嗎？</h1><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid"><div class="story-subbox"><h2>故事 A：木楔</h2><p>巴利經文從舍衛城開始。佛陀向比丘說起陀舍羅訶族的古鼓；每逢鼓破損便補入新的木楔，直到原有鼓面板不見，只剩木楔的組合。</p><p>他以此勸告比丘：不要只願意聽習華美文辭，卻不願傾聽、理解及學習如來所說甚深、與空相應的教法。</p><p class="small">白話改寫：<a href="https://suttacentral.net/sn20.7/pli/ms">SN 20.7:1.1–2.5</a>。</p></div><div class="story-subbox"><h2>故事 B：牛皮</h2><p>漢譯經文從鹿野苑開始。陀舍羅訶有一面名為阿能訶的鼓，經文形容它的好聲音可以傳四十里。鼓用久了、處處裂壞，鼓匠裁割牛皮纏縛；修補後好聲音沒有回來。後來牛皮剝落，只剩聚木。</p><p>此版也警告比丘忽略甚深、與空相應的教法，另提到隨順緣起、出離饒益與修身、修戒、修心、修慧。</p><p class="small">白話改寫：<a href="https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01">《雜阿含》1258，T02.345b01–23</a>。</p></div></div><p class="note"><strong>共同警示：</strong>'+esc(p.statement)+' 兩本的修補材料及部分教誡不同，不把它們拼成一篇古經。</p></div>'+play+'<p id="r9-completion" data-completed="false" role="status" class="small js-only">還沒完成比較及展牌修復，可以重新操作。</p><div class="story-takeaway"><h2>古經可以告訴我們什麼？</h2><p>'+esc(p.limitations)+'</p><p>動畫修補次數與模擬音色是現代教學設計，不是經典實際改動次數或古鼓聲學測量。</p></div><div class="source-door" id="s-drum"><p><strong>原典：</strong>SN 20.7:1.1–2.5；SA 1258，T02.345b01–23。</p><a class="button secondary" href="./history-research.html#drum-parallels">查看兩份正文、共同點與異文</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#drum");
 need(archiveRows.length===11,"S02_LEGACY_UNIT_COUNT");
 const references=renderArchiveReference("src-discern-ch02",archive)+archiveRows.map(a=>renderArchiveReference(a[0].toLowerCase(),archive)).join("");
 const research='<section id="drum-parallels" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第02站｜共同命題與各傳本異文</div><h1>古鼓原典對讀</h1><p><a class="button secondary" href="./history.html#drum">返回修鼓工作台</a></p><span id="c02-001"></span><span id="e05"></span>'+renderQualifiedClaim(pilot,witnesses)+'<div class="research-grid-2"><div class="card-box"><h2>巴利正文短引</h2><blockquote lang="pi">ānakassa mudiṅgassa porāṇaṁ pokkharaphalakaṁ antaradhāyi. Āṇisaṅghāṭova avasissi.</blockquote><p>SN 20.7:1.4–1.5；教誡另見1.6–2.5。</p></div><div class="card-box"><h2>漢譯正文短引</h2><blockquote>鼓士裁割牛皮，周匝纏縛</blockquote><p>SA 1258，T02.345b05–06；教誡另見b08–23。</p></div></div><p class="small">兩份古代正文短引；各自的現代中文說明為本專案白話，不是逐字合併譯文。</p><details class="story-more"><summary>歷史研究定位（只保留索引，不公開原稿）</summary>'+references+'</details></div></section>';
 const outputs={"history.html":page("古鼓｜R9共同經律遷移樣本",story,true),"history-research.html":page("古鼓原典對讀｜R9遷移樣本",research),"s02.js":script};
 for(const html of [outputs["history.html"],outputs["history-research.html"]]){assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"S02_DUPLICATE_IDS")}
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html"))){
  for(const m of html.matchAll(/href="(?:\.\/)?(history(?:-research)?\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"S02_BROKEN_LINK "+m[0]);}
 }
 need(!script.includes("localStorage")&&!script.includes("S12:")&&!script.includes("S03:")&&!script.includes("心經"),"S02_UNREVIEWED_JS");
 return outputs;
}


// Reviewed S05 fixture; not an independently published registry.
const rahulaClaim = {
  "id": "C05-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "不同早期經律傳本共同保存羅睺羅的水器、王象、明鏡教誡：不故意妄語，反覆省察身、口、意，停止不善行為並培養善行。",
  "story": "佛陀以洗腳後的水器，提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質；再以王象是否護住長鼻，比喻失去誠實約束的危險；以照鏡子反覆省察身、語、意，事前避免不善、進行中停止、事後檢查及防止再犯，也繼續培養善行。",
  "differences": "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地，另有指錯佛陀住處的緣起。MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。三本身語意的展開次序及事後處置並不逐字相同。",
  "limitations": "共同經律記載不是逐字歷史實錄，不證明業報已由科學證實或所有傳承完全一致。漢譯《中阿含》與根本說一切有部律的系譜關係複雜，保守不計作兩個完全獨立家族；藏譯及梵文殘片尚未校勘。出家規範的發露程序與現代人際道歉須分開。",
  "witnessIds": [
    "E08-MN61",
    "E08-MA14",
    "E08B-T1442"
  ]
};
const rahulaWitnesses = [
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08-MN61",
    "sourceKind": "SUTTA",
    "textKey": "MN61",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 61〈羅睺羅教誡〉",
    "locator": "MN 61:2.1–18.5；水器3–6、王象7、明鏡8、身語意9–18",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn61_root-pli-ms.json；Git blob dcf6e856d884bfe5e6f1cc10eef423ed3e24a2f3；2026-12-02 直接讀回",
    "url": "https://suttacentral.net/mn61/pli/ms",
    "support": "留少水、瀉盡、倒覆、翻仰；王象護鼻／連鼻也用的比喻；即使戲笑也不故意妄語；照鏡、逐業省察三時。",
    "independence": "與漢譯兩本為不同早期傳承，非同部現代譯本；共同祖源未確定。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08-MA14",
    "sourceKind": "SUTTA",
    "textKey": "MA14",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承",
    "language": "漢譯",
    "title": "《中阿含經》第14經〈羅云經〉",
    "locator": "T01 no.26, 436a19–437b22；水器436a19–b12、王象b12–27、偈b27–c07、鏡喻及省察c07–437b10、結偈437b10–20",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19",
    "support": "水器、王象、戲笑妄言警告、鏡喻與三業省察；口業依身業類推，意業依過去、未來、現在排列；現生意業善樂果句仍作「不淨」，不自行改字。",
    "independence": "與巴利上座部為不同早期傳承；與根本說一切有部律可能有系譜關聯，保守同組。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08B-T1442",
    "sourceKind": "VINAYA",
    "textKey": "T1442-v24",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "根本說一切有部律傳承（另一文本見證，保守不另計獨立家族）",
    "language": "漢譯",
    "title": "《根本說一切有部毘奈耶》卷24",
    "locator": "T23 no.1442, 760b16–761b17；前因b16–29、水器760c01–21、王象及偈760c21–761a05、鏡喻與三業761a06–b09、結偈b10–14",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1442.xml；Git blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1442_p0760b16",
    "support": "故意指錯路的個別緣起；留少水、瀉盡、傾側、覆地；王象、明鏡及三時三業；761b17 明言尚未制戒。",
    "independence": "另一部廣律文本見證，與《中阿含》可能有共同系譜，不以漢譯數量推定完全獨立。"
  }
];

function buildS05Migration({historyHtml,historyJs,claims,evidence,archive,ledger}){
 const parent=claims.filter(c=>c.id==="C05-001"),cards=evidence.filter(e=>["E08","E08B"].includes(e.id));
 need(parent.length===1&&parent[0].station===5&&parent[0].publicAnchor==="#rahula"&&parent[0].researchAnchor==="#rahula-reflection"&&["E08","E08B"].every(id=>parent[0].evidenceIds.includes(id)),"S05_REAL_CLAIM_ROUTE");
 need(cards.length===2&&cards.every(c=>c.access==="PRIMARY_CHECKED")&&cards.some(c=>c.id==="E08"&&c.locator.includes("MN 61")&&c.locator.includes("436a19"))&&cards.some(c=>c.id==="E08B"&&c.locator.includes("760b16")&&c.locator.includes("761b17")),"S05_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(rahulaClaim,rahulaWitnesses);
 function change(s,a,b){need(s.split(a).length===2,"S05_EXPECTED_UNIQUE "+a.slice(0,90));return s.replace(a,()=>b)}
 const station=boundedSlice(historyHtml,'<section id="rahula" class="chapter theme-storybook"','<section id="direction"');
 let play=boundedSlice(station,'    <div class="play" id="s05-scene-a">','    <aside class="source-restoration-door">').trimEnd();
 need(["s05-rahula-courtyard.webp","s05-elephant-king.webp","s05-mirror-triptych.webp"].every(n=>play.includes(n))&&play.includes('id="basin-bowl"')&&play.includes('id="s05-mirror-redo"'),"S05_EXISTING_ART_AND_CONTROLS");
 for(const [a,b] of [
 ['<div class="controls js-only" role="group" aria-label="操作羅睺羅的洗腳盆">','<div class="controls js-only" role="group" aria-label="選擇水器傳本"><button type="button" id="s05-basin-sutta" aria-pressed="true">巴利 MN 61／漢譯 MA 14</button><button type="button" id="s05-basin-vinaya" aria-pressed="false">漢譯廣律 T1442</button></div><p id="s05-basin-version" class="small" role="status">經藏兩本：留少水、倒盡、倒覆、翻仰。</p><div class="controls js-only" role="group" aria-label="操作羅睺羅的洗腳盆">'],
 ["故事場景一｜繪本示意＋立體銅盆（可倒水、全棄、覆盆、翻回）","故事場景一｜繪本示意：切換傳本，親自操作不同的水器動作"],
 ["伸手推一下銅盆：刻意說謊卻不知愧疚，就像盆裡的這點水……","先留一點水，再看看兩種傳本最後的水盆動作有什麼不同"],
 ["1. 倒掉一些水","1. 倒到只剩少量水"],
 ["銅盆裡原本留下一點洗腳水。點點看四步操作，觀察水位與翻覆動作！","現代操作從滿盆開始；古經開始於洗腳後留少水。"],
 ["2. 把長鼻捲進象牙後面","2. 看懂保護長鼻與投入長鼻的差別"],
 ["3. 對應講話時的不傷害","3. 對應故意說謊的警示"],
 ["【做之前想一想】如果這句話發出去會害自己跟別人受損，在心裡照一下鏡子就先收手。","【現代虛構例子】如果明知是假消息，先問轉傳會不會害人，再決定不傳。"]
 ])play=change(play,a,b);
 let interaction=boundedSlice(historyJs,"  // S05: Basin + Natural Elephant + Highlighted Mirror Triptych","  // S06:");
 for(const [a,b] of [
 ['txt: "銅盆剛洗完腳、裡面還裝滿水。請照故事順序點點看下面的按鈕！"','txt: "現代演示從滿盆開始；經文敘事在洗腳後留少水。依序操作，也可以復原。"'],
 ['txt: "1. 倒掉一些水：師父指著幾乎倒空的小盆問小羅睺羅：「故意說謊卻不知羞恥的人，修行就只剩這麼一點點水！」"','txt: "白話改寫：佛陀問羅睺羅是否看見剩下的少水，用來比喻故意妄語而無慚愧者的沙門之法所剩無幾。"'],
 ['txt: "2. 把水全部倒光：連剩下那一點也潑出去了——「故意說謊不認錯，等於把好意全都倒光。」"','txt: "白話改寫：連剩餘的水也倒掉。經文比喻故意妄語而無慚愧者，棄捨了出家修行的實質。"'],
 ['txt: "3. 把盆子倒過來：空盆倒扣在石地上，什麼都裝不進去。"','txt: "白話改寫：把空水器倒覆於地，譬喻故意妄語而無慚愧者的沙門之法被倒覆。"'],
 ['txt: "4. 把盆子翻回來：裡面依然空空如也！人若執意欺瞞，表面翻正也裝不進真修養。"','txt: "白話改寫：把水器翻仰，仍空無一物。巴利 MN 61:6、漢譯 MA 14 以此作教誡。"'],
 ['    allNodes("[data-basin]").forEach(b => b.addEventListener("click", () => {','    let basinVersion="sutta";\n    const vinayaStates={flipped:{...states.flipped,flip:false,tilt:true,lbl:"水器傾側在地",txt:"T23.760c：先將水器傾側至地；以傾側譬喻故意妄語而無慚悔者的沙門之法。"},upright:{...states.flipped,lbl:"水器倒覆在地",txt:"T23.760c：最後把水器覆在地上。這個傳本沒有最後翻仰的動作。"}};\n    function setBasin(b) {'],
 ['      const st = states[b.dataset.basin] || states.full;','      const st = (basinVersion==="vinaya"&&vinayaStates[b.dataset.basin]) || states[b.dataset.basin] || states.full;'],
 ['st.flip ? "rotate(180 150 108)" : ""','st.tilt ? "rotate(50 150 108)" : st.flip ? "rotate(180 150 108)" : ""'],
 ['      if (bOut) bOut.textContent = st.txt;\n    }));','      if (bOut) bOut.textContent = st.txt;\n    }\n    allNodes("[data-basin]").forEach(b=>b.addEventListener("click",()=>setBasin(b)));\n    function selectBasinVersion(k){basinVersion=k;const v=k==="vinaya";$("#s05-basin-sutta").setAttribute("aria-pressed",String(!v));$("#s05-basin-vinaya").setAttribute("aria-pressed",String(v));$(\'[data-basin="flipped"]\').textContent=v?"3. 把水器傾側":"3. 把盆子倒過來";$(\'[data-basin="upright"]\').textContent=v?"4. 把水器覆在地上":"4. 把盆子翻回來";$("#s05-basin-version").textContent=v?"廣律 T1442：留少水、倒盡、傾側、覆地；末步不翻仰。":"經藏兩本：留少水、倒盡、倒覆、翻仰。";setBasin($(\'[data-basin="full"]\'));}\n    $("#s05-basin-sutta").addEventListener("click",()=>selectBasinVersion("sutta"));\n    $("#s05-basin-vinaya").addEventListener("click",()=>selectBasinVersion("vinaya"));'],
 ["目前聚焦：看清楚這頭真實的亞洲大象","目前聚焦：現代繪本的亞洲象示意"],
 ["小安差點把同學的糗事發到班群","小安明知是假消息，差點發到班群"],
 ["如果群組裡正要轉傳同學的糗事","如果正要在群組轉傳明知不實的同學傳聞"],
 ["下面是現代虛構情境，不是經文原句，也不預測所有人的感受。你的選擇會決定故事走到哪一步。","下面是現代虛構情境：小安明知同學沒有做那件事，卻想轉傳假消息。不是經文原句，也不預測所有人的感受。你的選擇會改變故事後果。"],
 ['<button type="button" id="s05-story-rewind">重來，比較另一條路</button>','<button type="button" id="s05-story-rewind">重來，比較另一條路</button><button type="button" id="s05-story-reset">全部重置</button>'],
 ["三份文獻和碑銘能支持多強的結論？","三份經律能支持多強的結論？"],
 ["T23.761b01–09 明列三時觀察三業；MN 61／MA 14 保存相近教誡。拜拉特碑銘第5–6行只指涉羅睺羅妄語教誡題旨。","T23.761b01–09 明列三時觀察三業；MN 61／MA 14 保存相近教誡。漢譯兩本可能有共同系譜。"],
 ["四份材料證明現存故事逐字出自佛陀","三份材料證明現存故事逐字出自佛陀"],
 ["文本共同核心、文獻間依存及碑銘能證明的範圍必須分開。","文本共同核心、文獻間依存及歷史事實必須分開。"],
 ['scenario.querySelector("#s05-story-rewind").addEventListener("click",()=>{sourceRepair.reset();stage=0;path=[];story();});','scenario.querySelector("#s05-story-rewind").addEventListener("click",()=>{sourceRepair.reset();clearCompletion();stage=0;path=[];story();});\n    scenario.querySelector("#s05-story-reset").addEventListener("click",()=>{prevention=false;repair=false;sourceRepair.reset();clearCompletion();stage=0;path=[];story();});\n    document.addEventListener("change",event=>{if(event.target.closest("#s05-source-repair"))clearCompletion();});']
 ])interaction=change(interaction,a,b);
 const repair=boundedSlice(historyJs,'  function createEvidenceRepair(','  // S12: Independent Sri Lankan Monasteries');
 const script=`(() => {
 const $=s=>document.querySelector(s),allNodes=s=>[...document.querySelectorAll(s)];
 document.documentElement.classList.add("enhanced");
 $("#r9-theme").addEventListener("click",()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==="dark"?"light":"dark";$("#r9-theme").setAttribute("aria-pressed",String(d.dataset.theme==="light"));});
 allNodes("[data-r9-font]").forEach(b=>b.addEventListener("click",()=>{document.documentElement.style.setProperty("--base",b.dataset.r9Font+"px");document.documentElement.dataset.fontScale=Number(b.dataset.r9Font)>=22?"large":"normal";}));
 function clearCompletion(){const x=$("#r9-completion");x.dataset.completed="false";x.textContent="尚未完成兩條生活路線與展牌修復。";}
 function recordSkill(dim,key,clue){if(dim!=="check"||key!=="s05"||clue!=="s05-mirror")throw Error("Unexpected S05 skill");const x=$("#r9-completion");x.dataset.completed="true";x.textContent="已探索事前預防與事後補救，完成四張巴利原典展牌；不代表證果或所有傳本一致。";}
 ${repair}
 ${interaction}
})();\n`;
 const controls='<div class="controls js-only" role="group" aria-label="閱讀設定"><button id="r9-theme" type="button" aria-pressed="false">切換深淺色</button><button type="button" data-r9-font="20">20px</button><button type="button" data-r9-font="24">24px</button><button type="button" data-r9-font="28">28px</button></div>';
 const page=(title,body,js=false)=>'<!DOCTYPE html>\n<html lang="zh-Hant-TW" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/history/history.css">'+(js?'<script defer src="s05.js"></script>':'')+'</head><body><a class="skip" href="#main">直接跳到主要內容</a><main id="main"><div class="container"><p class="note">R9 內部遷移驗收樣本：第05站，未發布、非全館成品。</p>'+(js?controls:'')+'</div>'+body+'</main></body></html>\n';
 const story='<section id="rahula" class="chapter theme-storybook" data-station="5" tabindex="-1"><div class="container"><div class="kicker">第05站｜羅睺羅的誠實課</div><h1>一盆水、一頭象、一面鏡子：誠實為什麼重要？</h1><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p class="note">以下是不同古代經律的共同骨架及各版差異的白話改寫；不是佛陀逐字錄音，也不是現代心理學實驗。</p><div class="story-subgrid"><div class="story-subbox"><h2>第一幕：佛陀洗腳後問羅睺羅</h2><p>在巴利《中部》，佛陀來到羅睺羅住處，羅睺羅準備座位和洗腳水。佛陀留下少量水，問他看見了嗎？羅睺羅回答看見了。佛陀說，故意說謊而不覺得羞愧的人，出家修行的實質也只剩這麼少。接著倒掉剩水，把水器倒覆，再翻仰，讓他看見它依然空空的。漢譯《中阿含》也保存四個動作與問答，反覆提醒即使戲笑也不得妄言。</p><p class="small">MN 61:2–6；MA 14 T01.436a19–b12。</p></div><div class="story-subbox"><h2>第二幕：一頭護著長鼻的王象</h2><p>佛陀舉例：王象作戰時，其他部位都投入，卻保護鼻子。馴象者因此認為牠仍愛惜性命；等到連長鼻也投入，便認為牠已不惜性命，無所不為。經文拿這個故事警示：故意說謊而不慚愧，會使人失去對其他惡行的約束。這是經文中的比喻，不是動物學定律，也不是說一次無心失言就必然犯盡惡行。</p><p class="small">MN 61:7.1–11；MA 14 T01.436b12–27；T1442 T23.760c21–761a05。</p></div><div class="story-subbox"><h2>第三幕：為什麼照鏡子？</h2><p>佛陀問羅睺羅鏡子有什麼用，羅睺羅回答是用來照看的。佛陀接著教他反覆觀察身、語、意：想做之前先想是否傷害自己或別人，正在做時發現有害就停止，做完後看結果並防止再犯。巴利本對已作不善的身行、語行要求向導師或有智慧的同修發露；對不善意行則要求辨識、厭離與防護。無害善行則應歡喜、繼續培育，而不是一切行為都不做。</p><p class="small">MN 61:8–18；MA 14 T01.436c07–437b22；T1442 T23.761a06–b17。</p></div></div><details class="story-more" id="s05-vinaya-witness"><summary>另一份廣律故事：為什麼來訪者找不到佛陀？</summary><p>T1442 個別敘事：有人來問佛陀住哪裡，羅怙羅故意指錯路，讓他們找不到人、十分疲倦。比丘將此事稟告佛陀，佛陀才來教誡。水器末兩步在這本是傾側、覆地，而非倒覆、翻仰。這本及 MA 14 另有王象後與結尾偈頌，不能補進巴利原文。</p><p class="small">T23.760b16–761b17。</p><details id="s05-vinaya-question"><summary>故事結束時，已制定妄語戒了嗎？</summary><p>這個傳本明說「此是緣起，尚未制戒。」（T23.761b17）其後另敘制戒事件；不把故事的教誡冒稱戒條已於此時制定。</p></details></details></div>'+play+'<p id="r9-completion" data-completed="false" role="status" class="small js-only">尚未完成兩條生活路線與展牌修復。</p><div class="story-takeaway"><h2>帶回日常生活的三面鏡子</h2><p>想做以前：避免傷害。正在做時：發現有害就停止。做完之後：承認並修正已造成的傷害，避免再犯；無害的善行繼續培育。互動的群組故事是現代虛構，不能保證對方立刻原諒或消除所有後果。</p><p>'+esc(p.limitations)+'</p></div><div class="source-door" id="s-rahula"><p><strong>原典：</strong>MN 61:2–18；MA 14 T01.436a19–437b22；T1442 T23.760b16–761b17。</p><a class="button secondary" href="./history-research.html#rahula-reflection">逐本核對原典、故事與不同水器動作</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#rahula");
 need(archiveRows.length===18,"S05_LEGACY_UNIT_COUNT");
 const references=["src-discern-ch07","src-early-ch04",...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="rahula-reflection" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第05站｜三份經律的共同教誡與異文</div><h1>羅睺羅原典對讀</h1><p><a class="button secondary" href="./history.html#rahula">返回羅睺羅故事及操作</a></p><span id="c05-001"></span><span id="e08"></span><span id="e08b"></span>'+renderQualifiedClaim(rahulaClaim,rahulaWitnesses)+'<div class="research-grid-2"><div class="card-box"><h2>巴利正文短引</h2><blockquote lang="pi">hassāpi na musā bhaṇissāmī</blockquote><p>MN 61:7.10，自撰白話：即使開玩笑，也不說假話。</p></div><div class="card-box"><h2>《中阿含》正文短引</h2><blockquote>不得戲笑妄言。</blockquote><p>MA 14 T01.436a–b 水器、王象教誡；436c–437b 省察。T01.437a29–b01 善樂果句仍作「不淨」，如實記錄而不擅改。</p></div><div class="card-box"><h2>廣律正文短引</h2><blockquote>此是緣起，尚未制戒。</blockquote><p>T1442 T23.761b17。羅怙羅故事與後續制戒不同，個別緣起不作共同歷史。</p></div></div><p class="small">三份古代正文的短引與白話分開；不把同系漢譯再算一份完全獨立的家族，也不把古經當成業報的實驗證明。</p><details class="story-more"><summary>舊研究定位（保存索引，不公開原稿）</summary>'+references+'</details></div></section>';
 const outputs={"history.html":page("羅睺羅｜R9共同經律遷移樣本",story,true),"history-research.html":page("羅睺羅原典對讀｜R9遷移樣本",research),"s05.js":script};
 for(const html of [outputs["history.html"],outputs["history-research.html"]]){assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"S05_DUPLICATE_IDS")}
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html")))for(const m of html.matchAll(/href="(?:\.\/)?(history(?:-research)?\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"S05_BROKEN_LINK "+m[0]);}
 need(!script.includes("localStorage")&&!script.includes("S12:")&&!script.includes("S06:")&&!script.includes("碑銘")&&!script.includes("心經"),"S05_UNREVIEWED_JS");
 return outputs;
}


// Reviewed S03 claim/witnesses and shared staged output of qualified stations.
const teacherClaim = {
  "id": "C03-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "巴利《中部》與漢譯《中阿含》共同記載：不知道他人內心的比丘，應以眼耳可知的言行長期調查如來，再問其理由、聽聞教法並親身理解，而非僅因頭銜相信。",
  "story": "佛陀向比丘提出問題：如果不能直接知道他人的內心，要怎麼調查如來？比丘請他詳細說明。經文依次檢查眼耳可知的染污、混雜與清淨表現，考察善行是否持久，再進一步考察動機、提出疑問、聽聞教法並親身理解。兩本都以有根據的信心為宗教語境中的終點，而不是永遠懷疑或只憑表面印象。",
  "differences": "MN 47:8 問比丘獲得名聞聲望後是否出現過患；MA 186 T01.731b21–24 問是否為名譽、利義入禪，其答句仍作「非為災患故入此禪也」，不以巴利補正漢譯。MN 47:9–10 詳述非因恐懼而止息、離欲及對不同人的態度；MA 186 有相近問答但文字不同。MN 47 結尾稱 ākāravatī saddhā；MA 186 稱「信見本不壞智相應」。",
  "limitations": "共同宗教教誡不等於歷史對話逐字實錄或驗證覺悟、全知、神通的科學方法。外在觀察有取樣與情境限制，無法證明無過失或內在解脫；現代社區海報案例不是古經事件。兩部早期傳承不同，但不推定其共同祖源的細節或所有傳本均一致。",
  "witnessIds": [
    "E06-MN47",
    "E06-MA186"
  ]
};
const teacherWitnesses = [
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文或註釋",
    "supportedClaimIds": [
      "C03-001-R9-01"
    ],
    "id": "E06-MN47",
    "textKey": "MN47",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 47〈思察經〉Vīmaṁsakasutta",
    "locator": "MN 47:2.1、4.1–13.4、14.1–16.7；PTS MN I 317–320",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn47_root-pli-ms.json；Git blob 59554b8bbb2d3f7ae4f34ff0573ef7031530b793；2026-12-02 直接核讀正文",
    "url": "https://suttacentral.net/mn47/pli/ms",
    "support": "不能知他心而查驗如來；眼耳所知染污、混雜、清淨、持久、名聲後的過患、非恐懼而離欲；親問、聞法與親身理解，建立有根據的信心。",
    "independence": "與漢譯《中阿含》屬不同早期傳承，非同一文本的兩個現代譯本；同源傳承史仍有待查。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文或註釋",
    "supportedClaimIds": [
      "C03-001-R9-01"
    ],
    "id": "E06-MA186",
    "textKey": "MA186",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承",
    "language": "漢譯",
    "title": "《中阿含經》第186經〈求解經〉",
    "locator": "T01 no.26, 731b03–732a08；眼耳與持久 b09–20、名利禪修 b21–24、動機問答 b24–c06、問法 c06–16、聽法及信根 c16–732a08",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0731b03",
    "support": "不知他心，眼知色耳聞聲；穢污、雜、白淨、長夜或暫行；問名譽利義入禪，保留答句異文；問理由、聞法與理解而生靖信。",
    "independence": "與巴利上座部是不同早期系統的見證；不由漢譯年代推定原句年代。"
  }
];

function buildTeacherSection({historyHtml,historyJs,claims,evidence,archive,ledger}){
 const parents=claims.filter(c=>c.id==="C03-001"),cards=evidence.filter(e=>e.id==="E06");
 need(parents.length===1&&parents[0].station===3&&parents[0].publicAnchor==="#teacher"&&parents[0].researchAnchor==="#teacher-investigation"&&parents[0].evidenceIds.includes("E06"),"S03_REAL_CLAIM_ROUTE");
 need(cards.length===1&&cards[0].access==="PRIMARY_CHECKED"&&cards[0].locator.includes("MN 47")&&cards[0].locator.includes("731a29"),"S03_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(teacherClaim,teacherWitnesses);
 const change=(s,a,b)=>{need(s.split(a).length===2,"S03_EXPECTED_UNIQUE "+a.slice(0,100));return s.replace(a,()=>b)};
 const station=boundedSlice(historyHtml,'<section id="teacher" class="chapter theme-storybook"','<section id="kalama"');
 let play=boundedSlice(station,'    <div class="play">','    <div class="story-takeaway">').trimEnd();
 need(play.includes('id="s03-diary-card"')&&play.includes('id="s03-reset"'),"S03_EXISTING_CONTROLS");
 play=change(play,"已檢視第 1 頁紀錄：前兩週樣本仍太短。","目前顯示第一頁；是否已歸檔，請看下方筆記簿。");
 play=change(play,"無法實證對方是否無我或神通；不該用推測內心取代觀察。","可見紀錄不能證明對方已解脫或有神通；不以內心推測取代觀察。");
 let interaction=boundedSlice(historyJs,"  // S03: Teacher Diary Across 3 Timepoints + Visible vs Hearsay vs Blackbox Separation","  // S04:");
 for(const [a,b] of [
 ["已累積 1／3 期日常觀察，目前樣本仍太短。","目前顯示第一期：樣本仍太短；歸檔數另見筆記簿。"],
 ["已累積 2／3 期：面對名利出現言行落差，必須列入記錄！","目前顯示第二期：面對名利出現言行落差，應列入記錄。"],
 ["已累積 3／3 期：可見言行出現悔改，但內心黑盒依然不打開猜測。","目前顯示第三期：看見一次認錯修正，不能推定今後永無過失。"],
 ['        recordTicket("s03-mind", "第 03 關・老師觀察筆記", "看過表面幾次表現，能直接打開黑盒斷言他人內心境界嗎？", "可以，看得出他的內心修證高度", "內在悟境不在外人能直接檢驗的可見事實範圍。", "我們只能觀察看得到的長期言行與倫理表現，不能隨便宣布誰已經開悟。");','        clearCompletion();'],
 ["紅起來之後出現貪心或發脾氣，正是這則故事最提醒我們留意的時刻。","成名後出現要求高額捐款與責罵的可見行為；其內心動機仍待澄清。"],
 ['cur = "early"; diary.clear(); choices.clear(); renderDiary();','cur = "early"; diary.clear(); choices.clear(); clearCompletion(); renderDiary();'],
 ['<p id="s03-diary-status" role="status"></p>','<p id="s03-diary-status" role="status"></p><div class="card-box" id="s03-poster"><h3>社區海報預覽</h3><p id="s03-poster-text" role="status">尚未送出任何背書。先完成三期筆記。</p></div>'],
 ['      followup.hidden=true;\n      sortCards.replaceChildren','      followup.hidden=true;\n      clearCompletion();\n      sortCards.replaceChildren'],
 ['if(diary.has(cur)){diary.delete(cur);renderDiary();}','if(diary.has(cur)){diary.delete(cur);renderDiary();sortCards.querySelector("#s03-sort-"+i)?.focus();}else clearCompletion();'],
 ['        dStatus.textContent="假設後果：海報上的保證超出所知範圍，其他人可能把你的觀察誤認成覺悟認證。仍可修正回覆。";return;','        clearCompletion();$("#s03-poster-text").textContent="模擬未核准草稿：本社區保證老師已完全覺悟。警告：此保證超出資料，可能誤導其他人。請改寫。";dStatus.textContent="假設後果：海報上的保證超出所知範圍，其他人可能把你的觀察誤認成覺悟認證。仍可修正回覆。";return;'],
 ['      recordSkill("check","s03","s03-observe");','      $("#s03-poster-text").textContent="模擬修正版：曾觀察老師教課溫和，後見責罵與要求高額捐款，也見一次承認引文錯誤。請澄清矛盾並繼續觀察；我們不保證其覺悟程度。";recordSkill("check","s03","s03-observe");']
 ])interaction=change(interaction,a,b);
 const script=`(() => {
 const root=document.getElementById("teacher");
 const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];
 function clearCompletion(){const x=$("#r9-completion-s03");x.dataset.completed="false";x.textContent="尚未完成有效三期筆記與有限背書。";const poster=$("#s03-poster-text");if(poster)poster.textContent="尚未送出有效背書；請完成或重新比較三期筆記。";}
 function recordSkill(dim,key,clue){if(dim!=="check"||key!=="s03"||clue!=="s03-observe")throw Error("Unexpected S03 skill");const x=$("#r9-completion-s03");x.dataset.completed="true";x.textContent="已根據三期紀錄修正海報；不是對覺悟程度的認證。";}
 ${interaction}
})();\n`;
 const story='<section id="teacher" class="chapter theme-storybook" data-station="3" tabindex="-1"><div class="container"><div class="kicker">第03站｜沒有讀心術，如何調查導師？</div><h2>老師很有名，真的值得信任嗎？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid"><div class="story-subbox"><h3>第一幕：連佛陀也可以被調查？</h3><p>經文記載，佛陀向比丘提出問題：一個不能直接知道他人內心的人，要怎麼調查如來是不是正等覺者？比丘請佛陀說明。佛陀回答，先用眼睛與耳朵能知道的事來查，而不是假裝看得到別人的內心。</p><p class="small">白話改寫：MN 47:2.1–4.1；MA 186 T01.731b03–11。</p></div><div class="story-subbox"><h3>第二幕：不要只看一兩次表現</h3><p>先觀察有沒有染污的表現，再檢查混雜的表現、清淨的表現，並問這些良好行為是暫時的，還是長久如此。巴利本接著問成名後是否有過患、是否只因害怕而止息；漢譯本問是否為名譽、利益而入禪。兩本的句子不能硬拼成相同的清單。</p><p class="small">MN 47:4–10；MA 186 T01.731b09–c06。</p></div><div class="story-subbox"><h3>第三幕：別人問你，理由是什麼？</h3><p>經文要求能說明觀察及理由，並向如來詢問，再聽聞由淺入深的教法、親自理解其中的法。經文的結尾不是永遠不信任何人，而是對佛陀、教法與修行僧團建立有根據的信心。這是原典的宗教語境，不是現代科學對他人內心的檢測報告。</p><p class="small">MN 47:10–16；MA 186 T01.731b24–732a08。</p></div></div><p class="note"><strong>共同核心：</strong>'+esc(p.statement)+'</p></div><details class="story-more"><summary>現代虛構觀察日記：不操作也能閱讀完整故事</summary><p>社區請你協助挑老師。第一期：你見到上課語氣柔和、穿著簡樸，朋友卻只轉述老師不收紅包。第二期：你親眼看見老師責罵發問者並要求高額捐款，粉絲的解釋不等於事實。第三期：你親眼見到他承認引文錯誤及修正，另有人說他私下從不認錯，但你未在場。你可以如實列出觀察、請對方澄清矛盾、繼續了解，不因一次道歉而保證其已解脫。這三期日記及海報都是現代虛構，不是古經中的人物或事件。</p></details>'+play+'<p id="r9-completion-s03" data-completed="false" class="small js-only" role="status">尚未完成有效三期筆記與有限背書。</p><div class="story-takeaway"><h3>你能對別人負責任地說什麼？</h3><p>'+esc(p.limitations)+'</p><p>不必把所有疑問都解決才作一般生活決策；如實說明目前所知與不知道的事，允許補充證據或改變選擇。</p></div><div class="source-door" id="s-teacher"><p><strong>原典：</strong>MN 47:2–16；MA 186 T01.731b03–732a08。</p><a class="button secondary" href="./history-research.html#teacher-investigation">查看原典、共同程序與名利問題的異文</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#teacher");
 need(archiveRows.length===17,"S03_LEGACY_UNIT_COUNT");
 const references=["src-discern-ch03",...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="teacher-investigation" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第03站｜兩份正文與查驗程序</div><h2>調查導師：原典對讀</h2><p><a class="button secondary" href="./history.html#teacher">返回觀察筆記與海報</a></p><span id="c03-001"></span><span id="e06"></span>'+renderQualifiedClaim(teacherClaim,teacherWitnesses)+'<div class="research-grid-2"><div class="card-box"><h3>巴利正文短引</h3><blockquote lang="pi">parassa cetopariyāyaṁ ajānantena tathāgate samannesanā kātabbā</blockquote><p>MN 47:2.1；4.1 另明眼耳可知的法；8.3–7 為成名後過患；14–16 為聞法、親身理解及信心。這不是外人已實證他人內心。</p></div><div class="card-box"><h3>漢譯正文短引</h3><blockquote>不知他心如真者，當以二事求解如來，一者眼知色，二者耳聞聲。</blockquote><p>MA 186，T01.731b09–11。b21–24 問名譽、利義入禪，答句保留「非為災患故入此禪也」；不改成巴利本的名聲後過患句。T01.731c16–732a08 記聞法理解及信根。</p></div></div><details class="story-more"><summary>歷史資料定位（不重新公開原稿）</summary>'+references+'</details></div></section>';
 return {story,research,script};
}

// Scoped four-teachings and worship fragments: shared source texts, distinct propositions.
const fourClaim = {
  "id": "C01-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "不同早期經藏傳承都保存四類受法來源的查驗規則：親聞佛說、僧團、多位持法持律者、一位持法持律者；聽到轉述時不先讚同或斥責，而須以經律核對，相應則受持，不相應則捨棄。",
  "story": "佛陀在最後遊行期間對比丘講述四大教法。若有比丘說親聞佛陀、親聞某處僧團、親聞多位通達經律者，或親聞一位通達經律者，接收者都不應只憑來源先表示贊成或反對。巴利經文說仔細記取文句，以經與律查驗；漢譯說於諸經推究虛實，依法、依律究其本末。兩本皆分別說明不相應與相應時的處理。身分不能代替查驗。",
  "differences": "DN 16:4.8–11 及同傳承 AN 4.180:2–9 列經、律，第三與第四類明稱長老、持法、持律、持本母等；DA 2 T01.17c27–18a22 則稱眾多／一比丘持法、持律、持律儀者，並列經、律、法。不能把漢譯「法」抹去，也不把巴利資格強加給漢譯。既有 E04 梵文校本屬部分見證，本次未重校寫本或其校記；不增加獨立傳承計數。",
  "limitations": "經文中的古代教內裁決把相應的說法認作佛說；它不等於現代文獻學證明每句為歷史人物逐字原話，也不表示當時已有今日全部定型大藏經。證據不足暫存、不發布冒稱原話的現代教學第三路是本作品設計，不是兩經另列的第三種處置。",
  "witnessIds": [
    "E01-DN16-F",
    "E01-AN4.180-F",
    "E02-DA2-F"
  ]
};
const worshipClaim = {
  "id": "C00-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "巴利《長部》與漢譯《長阿含》都在佛陀臨入滅的雙樹場景記載：花供養不是最深的禮敬，實際受持並依教法修行才是所強調的供養。",
  "story": "佛陀到拘尸城附近的雙樹間，請阿難敷座，右脇臥下。兩本經文都記述非時之花的供養。巴利本還描寫天花、檀香粉、天樂及歌詠，佛陀對阿難說，這些尚不足以稱為最高供養；比丘、比丘尼、在家男眾與女眾依教法而行，是最高的供養。漢譯本記樹神散花，阿難問怎樣才算供養，佛陀回答能受法、能行法才叫供養，隨後有偈頌。",
  "differences": "DN 16:5.2–3 有天界的花、檀香與音樂及四眾的明列；DA 2 T01.21a07–18 記樹神非時花、阿難追問，末偈稱「陰、界、入無我，乃名第一供」。漢譯個別偈語不能直接算作巴利共有。兩經另記塔廟及敬禮；此次僅就指定雙樹段作共同命題，不把所有儀式判成無價值。",
  "limitations": "超常花雨、神祇及天界音樂是原典宗教敘述，非史實照片或科學實證；原典不提供可計算的功德分數、金錢換算或保證。現代道歉更正故事另依已核羅睺羅教誡設計，並非雙樹事件；更正不保證已造成的傷害消失。",
  "witnessIds": [
    "E01-DN16-W",
    "E02-DA2-W"
  ]
};
const fourWitnesses = [
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派；與法藏部系漢譯為不同傳承見證。不是獨立目擊或歷史原音。",
    "textKey": "DN16",
    "title": "《長部》DN 16〈大般涅槃經〉Mahāparinibbānasutta",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn16_root-pli-ms.json；Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；2026-12-02 指定正文直接核讀",
    "id": "E01-DN16-F",
    "locator": "DN 16:4.7–4.11；4.8.4–12 為聽取及兩種判斷",
    "url": "https://suttacentral.net/dn16/pli/ms#4.7.1",
    "support": "四類轉述來源；不先讚同／斥責，記清文句，核對經律；相應或不相應的處理。",
    "supportedClaimIds": [
      "C01-001-R9-01"
    ]
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派；與法藏部系漢譯為不同傳承見證。不是獨立目擊或歷史原音。",
    "id": "E01-AN4.180-F",
    "textKey": "AN4.180",
    "title": "《增支部》AN 4.180〈四大教法經〉Mahāpadesasutta",
    "locator": "AN 4.180:1–9；2.5–10、3.4–9 為第一種來源的反面及正面處置",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an4/an4.180_root-pli-ms.json；Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；2026-12-02 直接核讀",
    "url": "https://suttacentral.net/an4.180/pli/ms#1.1",
    "support": "分別敘述四類的相應與不相應處置；otāretabbāni 與 DN16 osāretabbāni 有讀文差異，同屬巴利傳承。",
    "supportedClaimIds": [
      "C01-001-R9-01"
    ]
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "《長阿含》法藏部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "textKey": "DA2",
    "title": "《長阿含經》第2經〈遊行經〉",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-02 指定正文直接核讀",
    "independence": "與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者，形成順序仍有待查。",
    "id": "E02-DA2-F",
    "locator": "T01 no.1, 17c01–18a22；17c03–14、14–26、26–18a09、18a09–22 四類",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01",
    "support": "四種受法來源均不應不信、亦不應毀；諸經推究虛實，依法依律；相應則受持廣說，不相應則捐捨。",
    "supportedClaimIds": [
      "C01-001-R9-01"
    ]
  }
];
const worshipWitnesses = [
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派；與法藏部系漢譯為不同傳承見證。不是獨立目擊或歷史原音。",
    "textKey": "DN16",
    "title": "《長部》DN 16〈大般涅槃經〉Mahāparinibbānasutta",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn16_root-pli-ms.json；Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；2026-12-02 指定正文直接核讀",
    "id": "E01-DN16-W",
    "locator": "DN 16:5.1–5.3，尤其 5.3.8–11",
    "url": "https://suttacentral.net/dn16/pli/ms#5.3.8",
    "support": "雙樹、非時花、天花檀香與樂聲；四眾如法修行乃最高供養。",
    "supportedClaimIds": [
      "C00-001-R9-01"
    ]
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "《長阿含》法藏部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "textKey": "DA2",
    "title": "《長阿含經》第2經〈遊行經〉",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-02 指定正文直接核讀",
    "independence": "與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者，形成順序仍有待查。",
    "id": "E02-DA2-W",
    "locator": "T01 no.1, 21a02–18；a09–12 為問答，a13–18 為偈",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0021a02",
    "support": "雙樹神非時花，阿難問供養；受法能行；另偈以陰界入無我稱第一供。",
    "supportedClaimIds": [
      "C00-001-R9-01"
    ]
  }
];
const deskCases = [
  {
    "id": "v1",
    "canon": "聲稱親聞佛說",
    "modern": "自稱到場聽見講座",
    "claim": "聽到受法轉述，不應先讚同或斥責，應查驗經律。",
    "expected": "align",
    "reason": "兩本正文共同保存不先褒貶、核對經律的程序；漢譯另列法。可以收錄這個有限白話重點，不標成逐字佛說。"
  },
  {
    "id": "v2",
    "canon": "來自有長老的僧團",
    "modern": "整個讀書會背書",
    "claim": "只要整個僧團一致背書，便不用再查經律。",
    "expected": "conflict",
    "reason": "DN 16:4.9 與 DA 2 T01.17c14–26 對僧團轉述仍要求查驗，與紙條明確相反。不能據身分就採信。"
  },
  {
    "id": "v3",
    "canon": "多位通達法與律者",
    "modern": "多位資深版主推薦",
    "claim": "所有傳本都逐字只列經、律兩個判準，第三類也都明稱長老。",
    "expected": "conflict",
    "reason": "巴利明列經、律及多位長老；DA 2 T01.17c26–18a09 另列法，並稱眾多持法、持律、持律儀比丘。不可抹去異文。"
  },
  {
    "id": "v4",
    "canon": "一位通達法與律者",
    "modern": "單一知名講者",
    "claim": "有一張沒有經名、段落或完整句子的截圖，據說是佛陀逐字原話。",
    "expected": "insufficient",
    "reason": "這兩份正文支持查驗程序，但這張假想截圖缺全文與出處，不能判定具體語句是否相符或是否逐字佛說。暫存是現代史料查證補充。"
  }
];

function makeFourDeskModel(cases){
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
}

function installFourDesk(cases,makeModel){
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
  $("#s01-pali-panel").hidden=!current.pali;$("#s01-han-panel").hidden=!current.han;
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
}

function buildFourSection(args){
 const {historyHtml,claims,evidence,archive,ledger}=args;
 const parent=claims.filter(c=>c.id==="C01-001"),e1=evidence.filter(e=>e.id==="E01"),e2=evidence.filter(e=>e.id==="E02");
 need(parent.length===1&&parent[0].station===1&&parent[0].publicAnchor==="#four"&&parent[0].researchAnchor==="#four-authority"&&["E01","E02"].every(id=>parent[0].evidenceIds.includes(id)),"S01_REAL_CLAIM_ROUTE");
 need(e1.length===1&&e2.length===1&&[e1[0],e2[0]].every(e=>e.access==="PRIMARY_CHECKED")&&e1[0].locator.includes("DN 2.123–126")&&e2[0].locator.includes("17c01–18a22"),"S01_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(fourClaim,fourWitnesses);
 const frozen=boundedSlice(historyHtml,'<section id="four" class="chapter theme-storybook"','<section id="drum"');
 const art=frozen.match(/<img class="stage-art" src="assets\/history\/illustrations\/s01-visitors\.webp"[^>]*>/g);
 need(art?.length===1,"S01_EXISTING_ART");
 const refs='<p class="small">DN 16:4.7–11；AN 4.180:1–9（同巴利傳承）；DA 2 T01.17c01–18a22。<a href="./history-research.html#four-authority">完整原典定位與版本差異</a></p>';
 const story='<section id="four" class="chapter theme-storybook" data-station="1" tabindex="-1"><div class="container"><div class="kicker">第01站｜四大教法</div><h2>有人說：「我親耳聽過佛陀說！」</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid"><div class="story-subbox"><h3>四種來源，沒有免查通行證</h3><ol><li>聲稱親自從佛陀聽受。</li><li>聲稱從某處有長老的僧團聽受。</li><li>聲稱從多位通達法、律者聽受。</li><li>聲稱從一位通達法、律者聽受。</li></ol><p>巴利第三、第四類明稱長老，漢譯稱持法、持律、持律儀的多位／一比丘。</p></div><div class="story-subbox"><h3>聽完，先不鼓掌也不斥回</h3><p>巴利本說記清詞句，核對經與律；漢譯本說於諸經推其虛實，依律、依法究其本末。若不相應則捨棄，不傳播；若相應則受持。這是原典所述教內查驗。</p></div><div class="story-subbox"><h3>今天多一道界線</h3><p>'+esc(p.limitations)+'</p></div></div>'+refs+'</div><details class="story-more"><summary>不操作也能完整讀懂：四張現代教學紙條</summary>'+deskCases.map(c=>'<div class="card-box"><h4>'+esc(c.canon)+'</h4><p>虛構紙條：'+esc(c.claim)+'</p><p>查驗理由：'+esc(c.reason)+'</p></div>').join("")+'</details><div class="play"><p class="scene-label-tag" id="s01-scene-kind">古代轉述情境的現代操作模擬（不是歷史實錄）</p><div class="story-stage">'+art[0]+'<div class="stage-overlay-row"><span class="badge" id="s01-stage-badge">目前來客：聲稱親聞佛說</span><span class="badge" id="s01-desk-stamp">尚未把紙條送進查證桌</span></div></div><div class="tab-row js-only" role="group" aria-label="切換情境"><button type="button" data-s01ctx="canon" aria-pressed="true">古代來客模擬</button><button type="button" data-s01ctx="modern" aria-pressed="false">現代群組傳聞</button></div><div class="actor-strip js-only" role="group" aria-label="選擇待查轉述者">'+deskCases.map((c,i)=>'<button type="button" class="actor-card" data-visitor="'+esc(c.id)+'" aria-pressed="'+String(i===0)+'"><strong>'+esc(c.canon)+'</strong><small>尚未完成</small></button>').join("")+'</div><div class="play-split js-only"><div class="play-split-main"><div id="s01-arrival" class="drawer-box"><h3>來客收件處</h3><div id="s01-slip-card" class="speech-bubble" draggable="true"><p id="s01-slip-text">待查紙條</p><p class="small">可拖到查證桌，或使用「送進查證桌」按鈕。</p></div></div><div id="s01-desk" class="drawer-box" style="min-height:88px"><h3>查證桌</h3></div><div class="controls" role="group" aria-label="處理來客紙條"><button type="button" data-vaction="believe" aria-pressed="false">直接相信</button><button type="button" data-vaction="reject" aria-pressed="false">直接斥回</button><button type="button" data-vaction="check" aria-pressed="false">送進查證桌</button></div></div><div class="play-split-side"><h3>對讀兩份原典</h3><p>這裡是兩個傳承的經藏正文，不是假稱已核對所有戒條。判斷的對象是紙條所說的查驗程序。</p><div class="controls" role="group" aria-label="開啟兩份原典"><button type="button" data-s01-source="pali" aria-pressed="false" disabled>開啟巴利本</button><button type="button" data-s01-source="han" aria-pressed="false" disabled>開啟漢譯本</button></div><div id="s01-pali-panel" class="card-box" hidden><h4>DN 16:4.8.4–5、4.9–11</h4><p lang="pi">neva abhinanditabbaṁ nappaṭikkositabbaṁ ... sutte osāretabbāni, vinaye sandassetabbāni.</p><p>白話：不先讚同或斥責，記清文字，查對經、律；僧團及一位、多位長老也一樣。</p><a href="https://suttacentral.net/dn16/pli/ms#4.8.4">查巴利正文</a></div><div id="s01-han-panel" class="card-box" hidden><h4>DA 2 T01.17c05–06、17c14–18a22</h4><p>不應不信，亦不應毀，當於諸經推其虛實，依律、依法究其本末。</p><p>另說眾多／一比丘持法、持律、持律儀者。相應與不相應均有處置。</p><a href="https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01">查漢譯正文</a></div><div class="controls" role="group" aria-label="紙條歸檔裁決"><button type="button" data-s01judge="align" aria-pressed="false" disabled>相應，收錄有限白話</button><button type="button" data-s01judge="conflict" aria-pressed="false" disabled>相違，不傳播</button><button type="button" data-s01judge="insufficient" aria-pressed="false" disabled>缺資料，暫存待查</button></div><p class="result" id="s01-judge-out" role="status"></p></div></div><div class="r83-workbench js-only"><h3>查證紀錄與可傳播內容</h3><p id="s01-progress" role="status">有效查驗：0／4</p><div class="research-grid-2">'+deskCases.map(c=>'<div class="card-box" data-s01-record="'+esc(c.id)+'" data-status="pending"><strong>'+esc(c.canon)+'</strong><p>尚未歸檔。</p></div>').join("")+'</div><p id="r9-completion-s01" class="small" data-completed="false" role="status">尚未完成本情境四類來源的有效查驗。</p><button type="button" id="s01-reset">兩個情境全部重設</button></div></div><div class="source-door"><p>本工作台的紙條、人物、拖放及暫存路徑均為現代教學設計。</p><a class="button secondary" href="./history-research.html#four-authority">原典逐本查證</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#four");
 const chapters=["src-discern-ch00","src-discern-ch01","src-discern-ch08"];
 need(archiveRows.length>0,"S01_LEGACY_ROUTE");
 const references=[...chapters,...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="four-authority" class="research-sec wide" tabindex="-1"><div class="container"><h2>四大教法：共同程序與版本異文</h2><p><a class="button secondary" href="./history.html#four">返回紙條查證桌</a> · <a href="./index.html#other-stories">第一篇故事入口</a></p><span id="c01-001"></span><span id="e01"></span><span id="e02"></span>'+renderQualifiedClaim(fourClaim,fourWitnesses)+'<div class="research-grid-2"><div class="card-box"><h3>巴利兩經</h3><blockquote lang="pi">sutte osāretabbāni, vinaye sandassetabbāni.</blockquote><p>DN 16:4.8.5；AN 4.180:2.6 作 otāretabbāni。兩經同傳承，不能算兩個獨立家族。DN 16:4.10.2、4.11.2 稱多位、一位長老，通達法、律及本母等。</p></div><div class="card-box"><h3>漢譯《遊行經》</h3><blockquote>當於諸經推其虛實，依律、依法究其本末。</blockquote><p>T01.17c05–06；第三、四類 T01.17c26–18a22 稱眾多／一比丘持法、持律、持律儀者。原典另列法，不能改為所有版本只有兩項。相應受持與相違捐捨見各段。</p></div></div><p class="note">舊E04梵文部分校本及其他相關傳本保留定位；本批未復核寫本／傳承歸屬，故不計為新增合格獨立家族。其他同名而程序不同的材料不進入本案卷。</p><details class="story-more"><summary>歷史定位（不重新公開原稿）</summary>'+references+'</details></div></section>';
 return {story,research,script:"("+installFourDesk.toString()+")("+JSON.stringify(deskCases)+","+makeFourDeskModel.toString()+");\n",archiveRefs:chapters.length+archiveRows.length};
}

function installWorship(){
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
}

function buildFirstAndMeritSections({indexHtml,meritHtml}){
 const p=projectQualifiedClaim(fourClaim,fourWitnesses),w=projectQualifiedClaim(worshipClaim,worshipWitnesses),r=projectQualifiedClaim(rahulaClaim,rahulaWitnesses);
 const first=boundedSlice(indexHtml,'id="other-stories" data-chapter>','id="practice"');
 need(first.includes("四大教法")&&first.includes("有人說「這是老師親口講的」"),"FIRST_ACTUAL_FOUR_ROUTE");
 const practice=boundedSlice(indexHtml,'id="practice"','id="ten"');
 need(practice.includes("MN 61")||practice.includes("MN61")||practice.includes("羅睺羅")||practice.includes("羅睺羅經"),"FIRST_ACTUAL_PRACTICE_ROUTE");
 const original=boundedSlice(meritHtml,'id="worship">','id="ancestors"');
 const svg=original.match(/<svg viewBox="0 0 570 420"[\s\S]*?<\/svg>/g);
 need(svg?.length===1&&original.includes('href="#s-worship"')&&meritHtml.includes('id="s-worship"'),"MERIT_ACTUAL_WORSHIP_ROUTE");
 const art=onceReplace(svg[0],"</svg>",'<g id="worship-extra-flowers" aria-hidden="true"></g></svg>');
 const firstBody='<section id="other-stories" class="chapter theme-storybook"><div class="container"><div class="kicker">第一篇｜更多古代故事（本次合格片段）</div><h2>「這是老師親口講的」，就一定對嗎？</h2><p class="story-lead">'+esc(p.story)+'</p><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p><p>現代應用：傳言說「專家說的」「官方證實」，先找原始文件與完整上下文。這不是經文原句。</p><p><a class="button" href="./history.html#four">到共同查證桌實際操作</a></p><p id="source-more"><a href="./history-research.html#four-authority">DN 16:4.7–11／AN 4.180:1–9／DA 2 T01.17c01–18a22</a></p></div></section><section id="practice" class="chapter theme-storybook"><div class="container"><h2>把所學帶回生活：說話之前、之中、之後</h2><p>'+esc(r.story)+'</p><p class="note">'+esc(r.limitations)+'</p><p><a class="button" href="./history.html#rahula">體驗水器、王象與鏡子的故事</a></p><p><a href="./history-research.html#rahula-reflection">MN 61:2–18／MA 14 T01.436a19–437b22／T1442 T23.760b16–761b17</a></p></div></section>';
 const meritBody='<section id="worship" class="chapter theme-storybook"><div class="container"><div class="kicker">第二篇｜花雨與實際修行（本次合格片段）</div><h2>花落得再美，還有更深的供養</h2><div class="play-split"><div class="play-split-main"><div class="story-stage" style="max-width:570px;width:100%">'+art+'<p class="small">重用原創雙樹插畫。經中的花雨、神祇、天樂是宗教敘述，不是歷史照片。</p></div></div><div class="play-split-side"><p class="story-lead">'+esc(w.story)+'</p><p>'+esc(w.differences)+'</p><p class="small"><a href="#s-worship">DN 16:5.1–3／DA 2 T01.21a02–18</a></p></div></div><div class="story-narrative"><h3>現代虛構場景：花可以送，錯訊也要改</h3><p>你想以花表示敬意，卻剛在社區群組轉傳自己明知不實的消息。獻花不會替你更正訊息；你可以自己採取更正行動。這個案例以雙樹故事的依教法而行，以及羅睺羅共同教誡作現代示意，不把兩個古經事件合併。</p><p>不操作也能完整理解：即使再送許多花，訊息仍未更正；親自送出更正，才改變此一行動，先前影響不保證消失。</p><div class="r83-workbench js-only"><div class="controls"><button type="button" id="worship-flower">添一組示意花瓣</button><button type="button" id="worship-correct">送出更正訊息</button><button type="button" id="worship-reset">重新開始</button></div><p id="worship-flower-count" role="status"></p><div class="speech-bubble"><strong>群組訊息預覽（虛構）</strong><p id="worship-message"></p></div><p id="worship-status" class="result" role="status"></p></div><p class="note">'+esc(w.limitations)+'</p></div><div id="s-worship" class="source-door"><a class="button secondary" href="./history-research.html#worship-research">雙樹故事原典對讀</a> · <a href="./history-research.html#rahula-reflection">羅睺羅原典對讀</a></div></div></section>';
 const research='<section id="worship-research" class="research-sec wide"><div class="container"><h2>第二篇｜雙樹供養原典對讀</h2><p><a class="button secondary" href="./merit.html#worship">返回花供養故事</a></p>'+renderQualifiedClaim(worshipClaim,worshipWitnesses)+'<div class="research-grid-2"><div class="card-box"><h3>DN 16:5.3.9</h3><blockquote lang="pi">dhammānudhammappaṭipanno ... paramāya pūjāya.</blockquote><p>依教法而行為最高供養。經文明列比丘、比丘尼、男女在家弟子。</p></div><div class="card-box"><h3>DA 2 T01.21a11–12</h3><blockquote>人能受法，能行法者，斯乃名曰供養如來。</blockquote><p>a17–18 另有「陰、界、入無我，乃名第一供」偈語；不當成巴利共有逐字原文。</p></div></div><p>與第01站使用同兩個文本及傳承，但不同段落與命題，不重算為新增獨立經典家族。</p></div></section>';
 return {firstBody,meritBody,research,script:"("+installWorship.toString()+")();\n"};
}

// S04 and Velama: bounded common propositions, version-specific comparisons.
const K = {
  "id": "C04-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "伽藍人面對互相貶斥的宗教說法，兩傳本共同以貪瞋癡所引出的傷害、不作惡、慈悲喜捨及四種安穩作教誡。",
  "story": "羇舍子居民以不同方式問候佛陀，有人敬禮、有人問候、有人默坐。他們問：修行者都稱讚自己、貶低別人，究竟誰說真話？佛陀轉向行為：貪、瞋、癡覆蓋心時，人可能殺害、偷取、行不當性行為或說假話。兩本都談不作惡，修慈、悲、喜、捨遍及各方眾生，最後述四安穩，居民認同並表達歸依。不是自己喜歡的就是真理。",
  "differences": "AN 3.65:3–4承認疑惑有理由，列十項理由；MA 16 T01.438c12–18說莫生疑惑、未能確知後世及有罪無罪，無此十項。巴利5–41反覆問善不善、智者讚毀、苦樂；漢譯438c18–439a28另述飲酒、身口意清淨業、離非梵行及含此世彼世的正見。兩本第二安穩分別重現生安樂及智者稱譽；第四巴利假如作惡無惡果仍兩面清淨，漢譯承接不作惡、慈愍、不諍、無濁歡悅，沒有明列同一假設。",
  "limitations": "經文倫理與宗教推理不是一般命題真偽的科學判準，不證實或否定來世，也不保證不作惡者不遇疾病、災害或他人傷害。十項清單此次只見巴利，增省先後與其他見證待查。六箱案例為現代虛構，不是古經歷史或實驗結果。",
  "witnessIds": [
    "E07-AN3.65",
    "E07-MA16"
  ]
};
const V = {
  "id": "C00-002-R9-01",
  "scopeStatus": "CORE",
  "statement": "隨藍故事的巴利《增支部》及漢譯《中阿含》共同記載：粗妙食物都可布施，施予是否用心也重要；巨量財施之外，經文更重視戒行、慈心及深入觀察。",
  "story": "給孤獨長者拜訪佛陀。佛陀問家中是否仍布施，長者說有，只是粗食。巴利記粗碎米飯配酸漿，漢譯作糠飯麻羹、薑菜一片。佛陀說粗妙都可施，是否恭敬、真誠、親自用心也重要。接著說起富有梵志隨藍，布施大量金銀器物、牲畜、物資與飲食；經文亦把女子列為施物，保留這個古代社會文本細節，但不把人當物品的做法改成贈禮遊戲。兩本都記隨藍即佛陀過去世，又將大施與供養、僧團住處、三歸受戒、慈心、深入觀察作宗教性比較。",
  "differences": "AN 9.20:4.3列金盤盛銀、銀盤盛金、銅盤貴重物、象、車、牛、女子、床具與衣食；MA155 T01.677b09–21金銀鉢四類、象、馬、牛、女子及飲食等。AN5先揭身分並說當年無堪受施者；MA678a06–20末尾揭身分，另說昔未脫生老病死、今解脫。AN6–9與MA677b21–678a05的供食聖者階序及三歸戒安排不同；末項AN一彈指無常想，MA無常苦空及非神而未定末項時間。EA27.3另讀，末項世間不可樂想，歸屬待確認，不充第三獨立CORE見證。",
  "limitations": "數量、前世與果報為宗教文本敘事，非財產帳冊、科學實證或功德價格。不推定短時修習保證解脫或任意捐款保證財富。送餐案例僅示意可見交付方式，不測功德，不能用貧富推定德行。",
  "witnessIds": [
    "E00-AN9.20",
    "E00-MA155"
  ]
};
const KW = [
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "與漢譯《中阿含》屬不同早期傳承，非同一現代譯本；共同祖源細節未定，非獨立目擊。",
    "id": "E07-AN3.65",
    "textKey": "AN3.65",
    "title": "《增支部》AN 3.65 Kesamuttisutta",
    "locator": "AN 3.65:1–53；3–4疑惑與十項、5–41倫理問答、42四無量、43–46四安穩、48–53重述與歸依",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an3/an3.65_root-pli-ms.json blob 23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630，2026-12-02 實讀",
    "url": "https://suttacentral.net/an3.65/pli/ms",
    "support": "多師互貶、貪瞋癡與四類傷害、智者讚毀、慈悲喜捨與四安穩。",
    "supportedClaimIds": [
      "C04-001-R9-01"
    ]
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02 實讀指定段",
    "independence": "不同早期傳承見證，非巴利現代譯本；不由漢譯年代推定原句年代。",
    "id": "E07-MA16",
    "textKey": "MA16",
    "title": "《中阿含》第16經〈伽藍經〉",
    "locator": "T01 no.26, 438b14–439c21；c07–24多師與三根、438c24–439a28清淨業、439a28–b07四無量、439b08–26四安隱、b26–c21重述與歸依",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0438b14",
    "support": "多師爭論、貪恚癡、不作惡、四無量及四安隱；第二、第四保留異文。",
    "supportedClaimIds": [
      "C04-001-R9-01"
    ]
  }
];
const VW = [
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "與漢譯《中阿含》屬不同早期傳承，非同一現代譯本；共同祖源細節未定，非獨立目擊。",
    "id": "E00-AN9.20",
    "textKey": "AN9.20",
    "title": "《增支部》AN 9.20 Velāmasutta",
    "locator": "AN 9.20:1–9；2–3粗妙與用心，4–5大施及身分，6–9比較次序",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an9/an9.20_root-pli-ms.json blob 0997b32034ee2c00ff7211145befc823b05a9ef9，2026-12-02 實讀",
    "url": "https://suttacentral.net/an9.20/pli/ms",
    "support": "粗妙布施、恭敬與否、隨藍大施及過去世，供養、僧房、三歸五戒慈心與無常想；末項一彈指。",
    "supportedClaimIds": [
      "C00-002-R9-01"
    ]
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02 實讀指定段",
    "independence": "不同早期傳承見證，非巴利現代譯本；不由漢譯年代推定原句年代。",
    "id": "E00-MA155",
    "textKey": "MA155",
    "title": "《中阿含》第155經〈須達哆經〉",
    "locator": "T01 no.26, 677a10–678a21；677a12–b08粗妙與至心，b09–21大施，b21–678a05比較，678a06–20身分及昔未脫苦",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677a10",
    "support": "糠飯麻羹薑菜、至心施、大施及過去世、四方僧房、三歸受戒、慈心及無常苦空非神；昔未脫苦。",
    "supportedClaimIds": [
      "C00-002-R9-01"
    ]
  }
];
const worlds = [
  [
    "第一安穩｜有後世與善惡業報",
    "死後將生善趣天界（AN 3.65:43.3）。",
    "受持正見相應業，身壞命終至善處生天（T01.439b09–12）。",
    "宗教性條件敘述，非來世實驗。"
  ],
  [
    "第二安穩｜無後世與善惡業報",
    "現生無怨、無害、無苦、安樂自處（AN 3.65:44.1）。",
    "現法不因這些行為被毀，反為正智者稱譽（T01.439b13–17）。",
    "不保證一定受尊敬或免於疾病。"
  ],
  [
    "第三安穩｜不作惡、不意欲害人",
    "假如作惡有惡果，我不對人起惡意、不作惡，這種苦從何而來？（AN 3.65:45.1–2）",
    "若有所作，必不作惡，我不念惡；自不作惡，苦何由生？（T01.439b17–21）",
    "聚焦自身不作惡，不能指責所有受苦者。"
  ],
  [
    "第四安穩｜兩本收束不同",
    "假如作惡沒有惡果，我仍見自己兩方面清淨（AN 3.65:46.1）。",
    "若有所作必不作惡，不犯世怖與不怖，慈愍一切，不與眾生共諍，無濁歡悅（T01.439b21–26）。",
    "漢譯未明列與巴利相同的反事實前提，不是共同四個統計象限。"
  ]
];
const cases = [
  [
    "greed",
    "貪｜公物挪為私用",
    "六箱公用食物，三戶各兩箱；有人說你是管理員，可以先拿兩箱回家。",
    "先搬兩箱回自家",
    "照原分配交給三戶",
    "第三戶未收到兩箱，公物被挪用。",
    "三戶各收兩箱，沒有私自挪用。"
  ],
  [
    "anger",
    "瞋｜以物資報復",
    "第三戶曾公開批評你；有人煽動你取消他的份額。",
    "扣留第三戶兩箱",
    "照原分配送出",
    "第三戶沒有收到食物，私人爭議並未解決。",
    "三戶各收兩箱；意見分歧可另外處理。"
  ],
  [
    "delusion",
    "癡｜未查明的指控",
    "群組傳聞第三戶偷走物資，但尚未查明。",
    "發布指控並扣住兩箱",
    "查原始紀錄並照原分配",
    "未核實指控被轉傳，第三戶兩箱被扣住。",
    "未把傳聞當事實，三戶各收兩箱。"
  ]
];
const versions = [
  [
    "pali",
    "巴利 AN 9.20",
    "AN 9.20:6–9",
    [
      "隨藍大施",
      "一位具見者；一百具見者與一一來者",
      "不還者、阿羅漢、獨覺、如來（逐級百位與一位比較）",
      "供養佛為首的比丘僧團",
      "四方僧住所",
      "三歸",
      "五學處",
      "短暫慈心",
      "一彈指無常想"
    ],
    "無常想",
    "末項一彈指；慈心 gandhohanamattampi 不強定秒數。"
  ],
  [
    "ma",
    "漢譯 MA 155",
    "T01.677b21–678a05",
    [
      "隨藍大施",
      "供食滿閻浮場凡夫",
      "一須陀洹；百須陀洹與一斯陀含",
      "阿那含、阿羅訶、辟支佛、如來",
      "房舍施四方比丘眾",
      "歡喜心歸命三尊及受戒（合列）",
      "為一切眾生行慈心乃至𤛓牛頃",
      "觀一切諸法無常、苦、空及非神"
    ],
    "無常、苦、空及非神",
    "慈心為𤛓牛頃（擠牛奶之頃），末項未指定一彈指。"
  ]
];

function installKalama(cases,worlds){
 const root=document.getElementById("kalama");if(!root)return;
 const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 let current=0,world=0,records=new Map();
 function paint(){
  const [id,name,setup,bad,good,badText,goodText]=cases[current],r=records.get(id)||{bad:false,good:false,last:""};
  $("#s04-situation").textContent=setup;$("#s04-bad").textContent=bad;$("#s04-good").textContent=good;
  for(const b of all("[data-s04case]"))b.setAttribute("aria-pressed",String(b.dataset.s04case===id));
  const counts=r.last?(r.last==="bad"?[2,2,0,2]:[2,2,2,0]):[0,0,0,6];
  for(const [i,node] of all("[data-s04-box-slot]").entries()){node.querySelector("p").textContent=(i===3?"留下：":"已交付：")+counts[i]+" 箱";const g=node.querySelector(".s04-box-icons");g.replaceChildren();for(let j=0;j<counts[i];j++){const span=document.createElement("span");span.textContent="▣ ";span.setAttribute("aria-hidden","true");g.append(span);}}
  $("#s04-outcome").textContent=r.last?(r.last==="bad"?badText:goodText):"六箱尚待分配。";
  $("#s04-comparison").textContent=r.bad&&r.good?"兩條路都已試過："+badText+" 對照："+goodText:"尚未比較兩條路。";
  for(const n of all("[data-s04-history]")){const x=records.get(n.dataset.s04History);n.textContent=x?.bad&&x?.good?"已對照兩路":x?.last?"只試過一條路":"尚未操作";}
  const done=cases.every(x=>{const y=records.get(x[0]);return y?.bad&&y?.good});$("#r9-completion-s04").dataset.completed=String(done);$("#r9-completion-s04").textContent=done?"已比較三個虛構情境；非內心或功德證明。":"尚未比較全部三個情境。";
 }
 for(const b of all("[data-s04case]"))b.addEventListener("click",()=>{current=cases.findIndex(c=>c[0]===b.dataset.s04case);paint();});
 for(const k of ["bad","good"])$("#s04-"+k).addEventListener("click",()=>{const id=cases[current][0],r=records.get(id)||{bad:false,good:false,last:""};r[k]=true;r.last=k;records.set(id,r);paint();});
 $("#s04-rewind").addEventListener("click",()=>{records.delete(cases[current][0]);paint();});
 function paintWorld(){const w=worlds[world];["title","pali","han","boundary"].forEach((k,i)=>$("#s04-world-"+k).textContent=w[i]);for(const b of all("[data-s04world]"))b.setAttribute("aria-pressed",String(Number(b.dataset.s04world)===world));}
 for(const b of all("[data-s04world]"))b.addEventListener("click",()=>{world=Number(b.dataset.s04world);paintWorld();});
 $("#s04-reset").addEventListener("click",()=>{records.clear();current=0;world=0;paint();paintWorld();});paint();paintWorld();
}

function buildKalamaSection({historyHtml,claims,evidence,archive,ledger}){
 const c=claims.find(x=>x.id==="C04-001"),e=evidence.find(x=>x.id==="E07");need(c?.station===4&&c.publicAnchor==="#kalama"&&c.researchAnchor==="#kalama-context"&&c.evidenceIds.includes("E07"),"S04_REAL_CLAIM_ROUTE");need(e?.access==="PRIMARY_CHECKED"&&e.locator.includes("AN 3.65")&&e.locator.includes("438b13"),"S04_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(K,KW);
 const old=boundedSlice(historyHtml,'<section id="kalama" class="chapter theme-storybook"','<section id="rahula"');const art=old.match(/<img class="stage-art" src="assets\/history\/illustrations\/s04-town-square\.webp"[^>]*>/g);need(art?.length===1,"S04_EXISTING_ART");
 const worldText=worlds.map(w=>'<div class="card-box"><h4>'+esc(w[0])+'</h4><p><strong>巴利：</strong>'+esc(w[1])+'</p><p><strong>漢譯：</strong>'+esc(w[2])+'</p><p class="small">'+esc(w[3])+'</p></div>').join("");
 const caseText=cases.map(c=>'<div class="card-box"><h4>'+esc(c[1])+'</h4><p>'+esc(c[2])+'</p><p>'+esc(c[3])+'：'+esc(c[5])+'</p><p>'+esc(c[4])+'：'+esc(c[6])+'</p></div>').join("");
 const story='<section id="kalama" class="chapter theme-storybook" data-station="4" tabindex="-1"><div class="container"><div class="kicker">第04站｜人人都說自己對的小鎮</div><h2>大家都在吵，先看看做下去會怎樣</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid"><div class="story-subbox"><h3>第一幕：誰說真的？</h3><p>巴利本承認居民有理由疑惑；漢譯本勸莫生疑惑並指出未能確知後世與罪。十項理由只是本次巴利本的表達。</p><p class="small">AN 3.65:1–4；MA 16 T01.438b14–c18。</p></div><div class="story-subbox"><h3>第二幕：貪、瞋、癡做了什麼？</h3><p>巴利問殺害、偷取、邪行、妄言是否不善、智者是否批評、是否帶來苦；又問不被貪瞋癡控制的反面。漢譯另述飲酒和身口意清淨業。不是單憑感覺辨真偽。</p><p class="small">AN 3.65:5–41；MA 16 T01.438c16–439a28。</p></div><div class="story-subbox"><h3>第三幕：對各方眾生無怨</h3><p>慈（願安樂）、悲（憫苦）、喜（隨喜）、捨（不偏執）遍及各方。兩本以四安穩收束，但第二、第四措辭不同。居民認同並歸依。</p><p class="small">AN 3.65:42–53；MA 16 T01.439a28–439c21。</p></div></div></div><div class="play"><span class="scene-label-tag">現代虛構｜社區六箱食物</span><div class="story-stage">'+art[0]+'</div><details class="story-more" id="s04-static"><summary>三個情境及兩條路（完整白話）</summary>'+caseText+'</details><div class="r83-workbench js-only"><div class="controls">'+cases.map((c,i)=>'<button type="button" data-s04case="'+c[0]+'" aria-pressed="'+String(i===0)+'">'+esc(c[1])+'</button>').join("")+'</div><p id="s04-situation" class="speech-bubble"></p><div class="research-grid-2">'+["第一戶","第二戶","第三戶","管理處／留置"].map((s,i)=>'<div class="card-box" data-s04-box-slot="'+i+'"><strong>'+s+'</strong><p></p><div class="s04-box-icons"></div></div>').join("")+'</div><div class="controls"><button type="button" id="s04-bad">試第一條路</button><button type="button" id="s04-good">試另一條路</button><button type="button" id="s04-rewind">取回本案全部紀錄</button></div><p class="result" id="s04-outcome" role="status"></p><p id="s04-comparison" role="status"></p><ul>'+cases.map(c=>'<li>'+esc(c[1])+'：<span data-s04-history="'+c[0]+'">尚未操作</span></li>').join("")+'</ul><p id="r9-completion-s04" data-completed="false" role="status"></p><button type="button" id="s04-reset">全部重設</button></div><p class="note">箱數是虛構分配規則，不是善惡分數。誤信傳聞不等於故意妄語；不報復也不等於放棄正當申訴。</p></div><div class="play"><h3>四安穩：同一順序，兩種說法</h3><div class="controls js-only">'+worlds.map((w,i)=>'<button type="button" data-s04world="'+i+'" aria-pressed="'+String(i===0)+'">'+esc(w[0])+'</button>').join("")+'</div><div class="card-box js-only"><h4 id="s04-world-title"></h4><p id="s04-world-pali"></p><p id="s04-world-han"></p><p id="s04-world-boundary"></p></div><details class="story-more"><summary>四安穩完整對讀</summary>'+worldText+'</details></div><div class="source-door"><p>'+esc(p.limitations)+'</p><a href="./history-research.html#kalama-context">AN 3.65／MA 16 原典對讀及異文</a></div></div></section>';
 const rows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#kalama");need(rows.length===25,"S04_ARCHIVE_ROUTE_COUNT "+rows.length);
 const refs=["src-discern-ch04",...rows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="kalama-context" class="research-sec wide"><div class="container"><h2>伽藍經原典對讀</h2><p><a class="button secondary" href="./history.html#kalama">返回物資分配工作台</a></p><span id="c04-001"></span><span id="e07"></span>'+renderQualifiedClaim(K,KW)+'<div class="card-box"><h3>只在本次巴利本出現的十項</h3><p lang="pi">mā anussavena, mā paramparāya, mā itikirāya, mā piṭakasampadānena, mā takkahetu, mā nayahetu, mā ākāraparivitakkena, mā diṭṭhinijjhānakkhantiyā, mā bhabbarūpatāya, mā samaṇo no garūti.</p><p>AN 3.65:4.1、25.3、26.1、41.3。白話：口傳、傳承、傳聞、典籍、思辨、推論、反覆考察理由、接受所思見解、看似有能力、是自己的老師。後續還有倫理判準；不是廢除推理和經典。MA16未列十項，先後待查，不作共同十項關卡。</p></div><div class="research-grid-2">'+worldText+'</div><details class="story-more"><summary>舊研究定位（保存而不重新公開原稿）</summary>'+refs+'</details></div></section>';
 return {story,research,script:"("+installKalama.toString()+")("+JSON.stringify(cases)+","+JSON.stringify(worlds)+");\n"};
}

function installVelama(versions){
 const root=document.getElementById("story");if(!root)return;
 const $=s=>root.querySelector(s);let meal="rough",care="care",receipt="";
 function paint(){for(const b of root.querySelectorAll("[data-vmeal]"))b.setAttribute("aria-pressed",String(b.dataset.vmeal===meal));for(const b of root.querySelectorAll("[data-vcare]"))b.setAttribute("aria-pressed",String(b.dataset.vcare===care));$("#velama-tray").textContent=receipt||"餐盤尚未交付："+(meal==="rough"?"普通餐點":"精緻餐點");$("#velama-receipt").textContent=receipt?"餐點已交付。此為虛構可見行為，非果報。":"先選餐點及方式，再送出。";$("#velama-plate").setAttribute("fill",meal==="rough"?"#d0c3a1":"#f0cd86");$("#velama-art").setAttribute("transform",receipt?"translate(130 0)":"translate(0 0)");}
 for(const b of root.querySelectorAll("[data-vmeal]"))b.addEventListener("click",()=>{meal=b.dataset.vmeal;receipt="";paint();});
 for(const b of root.querySelectorAll("[data-vcare]"))b.addEventListener("click",()=>{care=b.dataset.vcare;receipt="";paint();});
 $("#velama-send").addEventListener("click",()=>{receipt=(meal==="rough"?"普通餐點":"精緻餐點")+(care==="care"?"｜先詢問需要、親自妥善交付。":"｜未詢問需要，匆忙放下就走。");paint();});
 $("#velama-reset").addEventListener("click",()=>{meal="rough";care="care";receipt="";paint();});paint();
 const compare=document.getElementById("compare");if(!compare)return;
 function paintVersion(v){const list=compare.querySelector("#velama-version-steps");list.replaceChildren();for(const s of v[3]){const li=document.createElement("li");li.textContent=s;list.append(li);}compare.querySelector("#velama-version-title").textContent=v[1]+"｜"+v[2];compare.querySelector("#velama-version-end").textContent=v[4];compare.querySelector("#velama-version-note").textContent=v[5];for(const b of compare.querySelectorAll("[data-vversion]"))b.setAttribute("aria-pressed",String(b.dataset.vversion===v[0]));}
 for(const b of compare.querySelectorAll("[data-vversion]"))b.addEventListener("click",()=>paintVersion(versions.find(v=>v[0]===b.dataset.vversion)));paintVersion(versions[0]);
}

function buildVelamaSection({meritHtml}){
 const p=projectQualifiedClaim(V,VW),old=boundedSlice(meritHtml,'id="story">','id="metta"');need(old.includes("給孤獨長者")&&old.includes("隨藍")&&meritHtml.includes('id="s-velama"')&&meritHtml.includes('id="ladder"')&&meritHtml.includes('id="compare"'),"MERIT_ACTUAL_VELAMA_ROUTE");
 const full=versions.map(v=>'<article class="card-box"><h3>'+esc(v[1])+'</h3><p>'+esc(v[2])+'</p><ol>'+v[3].map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol><p>結尾：'+esc(v[4])+'。'+esc(v[5])+'</p></article>').join("");
 const story='<section id="story" class="chapter theme-storybook"><div class="container"><div class="kicker">第二篇｜隨藍布施故事</div><h2>長者說：「我家還有布施，只是飯菜很粗糙。」</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid"><div class="story-subbox"><h3>第一幕：普通飯菜也可以送</h3><p>給孤獨長者說家中仍行布施，只能送粗食。佛陀分別比較粗妙及是否至心、恭敬親自施予；原文亦述果報，不是現代財富預測。</p><p class="small">AN 9.20:2–3；MA 155 T01.677a12–b08。</p></div><div class="story-subbox"><h3>第二幕：驚人的八萬四千</h3><div class="research-grid-2"><div class="card-box"><strong>84,000</strong><p>巴利金盤盛銀、銀盤盛金，各八萬四千。</p></div><div class="card-box"><strong>84,000</strong><p>漢譯金銀鉢交錯四類，各八萬四千。</p></div></div><p>另有象、牛、女子、飲食，各本細目不同。女子列為施物是原典古代社會敘述，不作可玩贈禮或倫理辯護。數字不是歷史帳冊。</p><p class="small">AN 9.20:4；MA 155 T01.677b09–21。</p></div><div class="story-subbox"><h3>第三幕：原來施主是佛陀過去世</h3><p>巴利比較前揭身分，說當時無堪受施者；漢譯末段揭身分，說昔雖利益眾人仍未究竟解脫、生老病死苦未離，今已解脫。</p><p class="small">AN 9.20:5；MA 155 T01.678a06–20。</p></div><div class="story-subbox"><h3>第四幕：布施之外的修行</h3><p>從財物到供養、僧房、歸依戒行、慈心與觀察。兩本各有次序、末項與時間異文。不要拼成一張通用功德價目表。</p><p class="small">AN 9.20:6–9；MA 155 T01.677b21–678a05。</p></div></div><p class="note">'+esc(p.limitations)+'</p></div><div class="play"><h3>現代虛構｜你有一份餐點，怎麼交給需要的人？</h3><p>普通或精緻餐點都能妥善交付，也可能被草率放下。不把粗食絕對排名在美食之上；可見交付並非業報。</p><div class="r83-workbench js-only"><div class="controls"><button type="button" data-vmeal="rough" aria-pressed="true">普通餐點</button><button type="button" data-vmeal="fine" aria-pressed="false">精緻餐點</button><button type="button" data-vcare="care" aria-pressed="true">詢問需要、親自交付</button><button type="button" data-vcare="rush" aria-pressed="false">匆忙放下</button></div><svg viewBox="0 0 340 150" width="100%" role="img" aria-label="餐盤移動至收餐桌示意"><rect x="15" y="28" width="145" height="112" rx="12" fill="#46594d"/><rect x="180" y="28" width="145" height="112" rx="12" fill="#735e46"/><text x="84" y="20" text-anchor="middle" font-size="13" fill="currentColor">備餐處</text><text x="251" y="20" text-anchor="middle" font-size="13" fill="currentColor">收餐處</text><g id="velama-art"><ellipse cx="110" cy="85" rx="58" ry="38" fill="#f5edd8"/><ellipse id="velama-plate" cx="110" cy="85" rx="37" ry="24" fill="#d0c3a1"/></g></svg><p id="velama-tray" role="status"></p><div class="controls"><button type="button" id="velama-send">實際交付餐點（模擬）</button><button type="button" id="velama-reset">重設餐盤</button></div><p id="velama-receipt" class="result" role="status"></p></div></div><div id="s-velama" class="source-door"><a href="./history-research.html#velama-research">原典、階序與資格界線</a></div></div></section><section id="ladder" class="chapter theme-storybook"><div class="container"><h2>從財物到自身行為，不是功德價格表</h2><p>'+esc(p.statement)+'</p><a href="#compare">逐本比較</a></div></section><section id="compare" class="chapter theme-storybook"><div class="container"><h2>兩個合格見證的不同結尾</h2><div class="controls js-only">'+versions.map((v,i)=>'<button type="button" data-vversion="'+v[0]+'" aria-pressed="'+String(i===0)+'">'+esc(v[1])+'</button>').join("")+'</div><div class="card-box js-only"><h3 id="velama-version-title"></h3><ol id="velama-version-steps"></ol><p>結尾：<strong id="velama-version-end"></strong></p><p id="velama-version-note"></p></div><details class="story-more"><summary>兩本階序（不操作亦可讀）</summary>'+full+'</details><p>另有EA27.3平行文本，傳承歸屬及獨立性待查，僅在研究層對讀。<a href="./history-research.html#velama-ea27-3">第三文本</a></p></div></section>';
 const research='<section id="velama-research" class="research-sec wide"><div class="container"><h2>隨藍故事：用心、施物、前世與各本階序</h2><p><a class="button secondary" href="./merit.html#story">返回隨藍故事與送餐</a></p>'+renderQualifiedClaim(V,VW)+'<div class="research-grid-2">'+full+'</div><div class="card-box" id="velama-ea27-3" data-scope="PENDING"><h3>EA 27.3｜傳承歸屬待確認，非第三獨立CORE見證</h3><p><a href="https://cbetaonline.dila.edu.tw/zh/T02n0125_p0644b19">T02 no.125, 644b19–645a15 正文</a>。CBETA xml-p5 固定版本 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0125.xml blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2，2026-12-02 實讀。</p><p>644c06–20毘羅摩大施；c20–645a07僧房、三自歸、五戒、彈指慈愍、須臾間世間不可樂想。無AN／MA逐級供食聖者鏈。a07–15揭過去施主為我，囑歡喜惠施、不起想著、親自施、發願求報。</p><blockquote>須臾之間，起於世間不可樂想</blockquote><p>保留異文，不將此句等同另外兩本結尾。歸屬及依存關係仍待查；不把三版本數冒充三獨立部派。</p></div></div></section>';
 return {story,research,script:"("+installVelama.toString()+")("+JSON.stringify(versions)+");\n"};
}


 // First and second page: four bounded common propositions with independent witness pairs.
 const everydayClaims = [
  {
    "id": "C00-003-R9-01",
    "scopeStatus": "CORE",
    "statement": "毒箭譬喻：解脫的修學不應以先解答未記說的十種見解為條件；兩本都指出苦、苦的成因、苦的止息與通往止息之道才是這場對話的教導重點。",
    "story": "鬘童子獨處思考：世界永恆或不永恆、有邊或無邊，生命與身體相同或不同，如來死後存在、不存在、兩者皆是或皆非？他不滿佛陀未作明確回答，打算若得不到答案便離去。佛陀反問：當初我是否承諾回答這些，你又是否以這些答案為修學條件？他兩次承認沒有。佛陀以中毒箭的人作譬：親友找來醫者，他卻堅持先知道射箭者的姓名、階級、外貌、來源，以及弓箭的各種細節。問題未得答案，人已命終。無論接受哪一種見解，生老死與憂苦仍須面對；佛陀指出自己所說的是苦、苦的成因、苦的止息與止息的道路，因為這些通往覺悟與涅槃。",
    "differences": "MN 63:5.6–35與MA 221 T01.804c24–805a25都寫親友求醫及患者延宕；兩本射手、器物細項、順序不同，漢譯另問弓色和造箭者。MN 63:6–10與MA 221 T01.805a25–c08皆轉向苦與四項教導；漢譯另明列有病、四種有無見而從／不從學的否定。巴利末記鬘童子歡喜，漢譯末記諸比丘奉行。",
    "limitations": "所譬重點為修道目的，不是拒斥知識、醫學或科學調查；未作答不等於已證實或證偽其答案。故事中的延誤結局是古經敘事，不可當現代病情預測。真實中箭或穿刺傷須立即尋求緊急醫療，不自行拔除嵌入物。互動只演示先後次序，不演算傷亡。",
    "witnessIds": [
      "E00-MN63",
      "E00-MA221"
    ]
  },
  {
    "id": "C00-004-R9-01",
    "scopeStatus": "CORE",
    "statement": "蛇與筏的兩個譬喻：為了解脫而正確理解教法，不為爭辯而曲解；教法用於渡越，不是用來執取。",
    "story": "阿梨吒比丘堅稱依自己對佛陀教法的理解，所謂有障礙的行為並無障礙。眾比丘勸他放下這種見解，他仍不肯，眾人便去見佛陀。佛陀指出欲樂有過患，並以抓蛇作譬：求蛇者理解方法錯誤，反遭咬傷；另一人懂得方法，結果不同。學法若只求駁倒別人、不理解文義，可能徒受苦惱；善於理解才達到學法目的。遇到不懂的教說，要向佛陀或有能力的同行者請教。接著有人遇到無船無橋的大水，收集草木紮成筏，渡到對岸。他想念筏的幫助，是否該從此頂在頭上或扛在肩上？佛陀指出上岸後可將筏留在岸邊或水中再走，教法為渡越而說，不為執取，連法尚須放下，何況非法。",
    "differences": "MN 22:2–9以障礙法作開場，MA 200 T01.763b02–764a09明說行欲；兩本欲樂譬喻列項不同。MN 22:10–12為九類教法，MA 200 T01.764a10–b18列十二類；蛇的工具及錯抓部位不同。MN 22:13–14稱此岸危險、彼岸安全並明說以手腳努力，MA 200 T01.764b18–c14稱急流深廣且對岸有事，並不逐字相同。",
    "limitations": "蛇譬是古經中正確理解教法的比方，絕非接觸或捕捉活蛇的操作教學。筏譬不鼓勵尚未理解、尚未渡越就棄置方法、任意取消倫理或停止適當照護。虛構渡河模型不是水域安全指南。",
    "witnessIds": [
      "E00-MN22",
      "E00-MA200"
    ]
  },
  {
    "id": "C00-005-R9-01",
    "scopeStatus": "CORE",
    "statement": "百鍋／三百釜與慈心：兩傳本共同以一日三次大量食物布施，比較短至擠牛乳片刻的慈心修習，經文將後者說為果益更大。",
    "story": "想像一位施主在早晨、中午、傍晚都送出非常大量的食物。另一位修習慈心，即使時間短至擠牛乳那樣片刻。經文作出宗教性的比較：慈心修習的果益更大，勸人培養慈心。這不是說餓著的人只需要祝福；兩者所做的事情不同。漢譯明說向一切眾生修慈心，巴利勸多修慈心解脫，使它成為穩固的修習。",
    "differences": "SN 20.4:1.2–5每個時段百鍋（okkhāsataṁ），慈心亦列早、中、晚；SA 1253 T02.344b25–c05每個時段三百釜、慈心以須臾和擠牛乳為譬，另用算數譬類不能比較的措辭。不可將一百與三百合為固定數字或換算成共同價格。",
    "limitations": "果益比較屬經文宗教表述，不是量化功德、改善身體健康的實驗或捐款兌換率。不以虛構食物數或祝願次數代表功德。操作呈現各本數字與想像中的練習範圍，不測心念或療效。",
    "witnessIds": [
      "E00-SN20.4",
      "E00-SA1253"
    ]
  },
  {
    "id": "C00-006-R9-01",
    "scopeStatus": "CORE",
    "statement": "大生主瞿曇彌贈衣：兩傳本共同記述她親製新衣求佛陀收下，佛陀三次勸她施僧眾；阿難提起養育恩，佛陀承認彼此有恩並談個人施、施眾及施受雙方的條件。",
    "story": "大生主瞿曇彌帶著為佛陀親手製作的新衣前來，希望佛陀憐念她而收下。佛陀三次請她施給僧眾，說這樣也供養佛陀。阿難提起佛母亡故後是瞿曇彌乳養佛陀，請佛陀顧念養育之恩。佛陀承認她的恩惠，也指出彼此受益：因教法而歸依、持戒並理解苦的止息，非單以生活物資足以報答。兩本接著談十四種個人施、七種施眾，以及由施者或受者的行為條件辨別四種施的清淨。經文區分供養對象與施受雙方，不是對個別人的證悟作證。",
    "differences": "MN 142:2.1–18是親自紡織的一對新衣，MA 180 T01.721c23–722a04是親製新金縷黃色衣；MN 142:3–4與MA 180 T01.722a05–19的恩惠表列不同。MN 142:5–8先十四私施後七施眾，MA 180 T01.722a19–b27先施眾後私施，漢譯施眾列項及末段不精進者措辭不能按巴利逐項填補。MN 142:9–14及MA 180 T01.722b27–723a06的四種清淨共同結構，條件及偈頌不同；漢譯另有貧窮者自分施偈。",
    "limitations": "這是古經中的布施倫理與果報論述，不是任何寺院的財務認證；不把供養僧眾當作必須捐給某特定團體的理由，也不以人之財富、服飾或宗教地位推定證悟。實際捐贈仍可考察透明度與用途。虛構贈衣只顯示指定個人與共同用途兩種流向，不預測果報。",
    "witnessIds": [
      "E00-MN142",
      "E00-MA180"
    ]
  }
];
 const everydayWitnesses = [
  {
    "id": "E00-MN63",
    "textKey": "MN63",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第63經〈小摩羅迦經〉",
    "locator": "MN 63:2–4、5.6–35、6–10",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn63_root-pli-ms.json，blob 74b638af83385cc90342e7de8f3fe7a0b607ba6b，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn63/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "鬘童子十問、未曾約定、毒箭延誤、四項教導。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-003-R9-01"
    ]
  },
  {
    "id": "E00-MA221",
    "textKey": "MA221",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第221經〈箭喻經〉",
    "locator": "T01 no.26, 804a21–805c09；804c24–805a25毒箭；805b15–c08四項教導",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804a21",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "十問、反問未曾約定、親友求醫及未答而命終、四項教導。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-003-R9-01"
    ]
  },
  {
    "id": "E00-MN22",
    "textKey": "MN22",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第22經〈蛇喻經〉",
    "locator": "MN 22:2–12、13.1–26、14.1",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn22_root-pli-ms.json，blob 07e7677d245aa40846239954aaf6acde8dd3e618，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn22/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "阿梨吒爭議、錯解與正解、蛇譬、求問、渡筏非執取。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-004-R9-01"
    ]
  },
  {
    "id": "E00-MA200",
    "textKey": "MA200",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第200經〈阿梨吒經〉",
    "locator": "T01 no.26, 763b01–764c14；764a10–b18蛇譬、764b18–c14筏譬",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0763b01",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "行欲爭議、顛倒與善解、捉蛇譬喻、渡水與棄筏。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-004-R9-01"
    ]
  },
  {
    "id": "E00-SN20.4",
    "textKey": "SN20.4",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 20.4〈大口鍋經〉",
    "locator": "SN 20.4:1.2–5",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/sn/sn20/sn20.4_root-pli-ms.json，blob 19968dba595a7af44aef916ed3cc623ee44ee8c3，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/sn20.4/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "三時各百鍋，短暫慈心果益比較及反覆修習。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-005-R9-01"
    ]
  },
  {
    "id": "E00-SA1253",
    "textKey": "SA1253",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第1253經",
    "locator": "T02 no.99, 344b25–c05",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0344b25",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "三時各三百釜，向一切眾生短暫修慈、比較及勸修。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-005-R9-01"
    ]
  },
  {
    "id": "E00-MN142",
    "textKey": "MN142",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第142經〈施分別經〉",
    "locator": "MN 142:2–4、5–8、9–14",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn142_root-pli-ms.json，blob 33a3e36b4ed468e95fec439edab98dfcf53771dc，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn142/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "新衣三求、養育與法恩、十四私施、七施眾、施受四種清淨。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-006-R9-01"
    ]
  },
  {
    "id": "E00-MA180",
    "textKey": "MA180",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第180經〈瞿曇彌經〉",
    "locator": "T01 no.26, 721c21–723a07；721c23–722a19贈衣與恩、722a19–b27施眾與私施、722b27–723a06四種清淨",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0721c21",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "新金縷衣三求、養育與法恩、七施眾、十四私施、施受四種清淨。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-006-R9-01"
    ]
  }
];

function installEverydayStories(){
 const arrow=document.getElementById("arrow-story");
 if(arrow){
  const q=s=>arrow.querySelector(s);let questions=0,route="waiting";
  function paint(){
   q("#arrow-clock").setAttribute("transform","translate("+questions*31+" 0)");
   q("#arrow-question-count").textContent=questions+" 個額外追問（示意，不是醫療計時）";
   q("#arrow-doctor").setAttribute("transform",route==="care"?"translate(-116 0)":"translate(0 0)");
   q("#arrow-state").textContent=route==="care"?"已將求醫放在前面；其餘研究可另外安排。":questions?"仍把未答問題放在求助之前。古經的故事以未及處理便命終作警示。":"親友已找到醫者。你要先安排哪件事？";
   q("#arrow-ask").disabled=route==="care"||questions>=5;
   q("#arrow-care").disabled=route==="care";
  }
  q("#arrow-ask").addEventListener("click",()=>{if(route==="waiting"&&questions<5){questions++;paint()}});
  q("#arrow-care").addEventListener("click",()=>{route="care";paint()});
  q("#arrow-reset").addEventListener("click",()=>{questions=0;route="waiting";paint()});paint();
 }
 const raft=document.getElementById("raft-story");
 if(raft){
  const q=s=>raft.querySelector(s);let materials=0,crossings=0,after="shore";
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
   q("#raft-leave").textContent=crossings===3?"留下筏，繼續走":"先丟掉筏";
   q("#raft-state").textContent=after==="early"?"尚未渡越就丟掉工具，仍不能到達彼岸。請重新探索。":after==="carry"?"已渡越，卻仍扛著筏；可以把它留下。":after==="leave"?"已渡越並留下筏。這是譬喻裡工具與目的的區別。":crossings===3?"已到對岸。如何處置有幫助的筏？":materials===3?"筏已備妥；依靠它逐步渡越。":"草木已收集 "+materials+"／3 組（現代圖解，非原典數量）。";
  }
  q("#raft-build").addEventListener("click",()=>{if(materials<3&&crossings===0&&after!=="early"){materials++;paint()}});
  q("#raft-cross").addEventListener("click",()=>{if(materials===3&&crossings<3&&after!=="early"){crossings++;paint()}});
  q("#raft-carry").addEventListener("click",()=>{if(crossings===3){after="carry";paint()}});
  q("#raft-leave").addEventListener("click",()=>{if(crossings===3){after="leave"}else{materials=0;after="early"}paint()});
  q("#raft-reset").addEventListener("click",()=>{materials=0;crossings=0;after="shore";paint()});paint();
 }
 const pot=document.getElementById("metta");
 if(pot){
  const q=s=>pot.querySelector(s);let variant="pali",meals=0,scope=0;
  const scopes=["尚未開始示意","一位熟悉的人","更多人","所有眾生（經文漢譯明示的方向）"];
  function paint(){
   const n=variant==="pali"?100:300;
   for(const b of pot.querySelectorAll("[data-pot-version]"))b.setAttribute("aria-pressed",String(b.dataset.potVersion===variant));
   for(const g of pot.querySelectorAll("[data-pot-meal]")){
    const i=Number(g.dataset.potMeal);g.setAttribute("opacity",i<meals?"1":".23");g.querySelector("text").textContent=n;
   }
   q("#pot-version-text").textContent=variant==="pali"?"SN 20.4：早、中、晚各百鍋。":"SA 1253：早、中、晚各三百釜。";
   q("#pot-meal-result").textContent="已送出 "+meals+"／3 個時段，依本版數字共 "+meals*n+" 鍋／釜（示意數量，不是功德）。";
   q("#pot-give").disabled=meals===3;
   q("#pot-expand").disabled=scope===3;
   q("#pot-kindness").setAttribute("r",String(8+scope*14));
   q("#pot-kind-result").textContent="祝願對象的示意範圍："+scopes[scope]+"；沒有測量你的心理狀態。";
  }
  for(const b of pot.querySelectorAll("[data-pot-version]"))b.addEventListener("click",()=>{variant=b.dataset.potVersion;meals=0;paint()});
  q("#pot-give").addEventListener("click",()=>{if(meals<3){meals++;paint()}});
  q("#pot-expand").addEventListener("click",()=>{if(scope<3){scope++;paint()}});
  q("#pot-reset").addEventListener("click",()=>{variant="pali";meals=0;scope=0;paint()});paint();
 }
 const robe=document.getElementById("robe");
 if(robe){
  const q=s=>robe.querySelector(s);let dest="personal",delivered=false;
  function paint(){
   for(const b of robe.querySelectorAll("[data-robe-dest]"))b.setAttribute("aria-pressed",String(b.dataset.robeDest===dest));
   q("#robe-cloth").setAttribute("transform",delivered?(dest==="personal"?"translate(-82 65)":"translate(82 65)"):"translate(0 0)");
   q("#robe-send").disabled=delivered;
   q("#robe-state").textContent=delivered?(dest==="personal"?"新衣已放在指定個人的位置。這是私人贈禮路徑。":"新衣已放在共同用途的位置。古經中的佛陀勸瞿曇彌供養僧眾。"):"新衣還在手中；選定對象後交付。";
  }
  for(const b of robe.querySelectorAll("[data-robe-dest]"))b.addEventListener("click",()=>{dest=b.dataset.robeDest;delivered=false;paint()});
  q("#robe-send").addEventListener("click",()=>{delivered=true;paint()});
  q("#robe-reset").addEventListener("click",()=>{dest="personal";delivered=false;paint()});paint();
 }
}
function buildEverydaySections({indexHtml,meritHtml}){
 const oldFirst=boundedSlice(indexHtml,'id="other-stories" data-chapter>','id="practice"');
 need(oldFirst.includes("第63經")&&oldFirst.includes("第221經")&&oldFirst.includes("第22經")&&oldFirst.includes("第200經"),"FIRST_ACTUAL_ARROW_RAFT_ROUTE");
 const oldMetta=boundedSlice(meritHtml,'id="metta"','id="robe"');
 need(oldMetta.includes("1253")&&meritHtml.includes('id="s-metta"')&&meritHtml.includes("SN 20.4"),"MERIT_ACTUAL_METTA_ROUTE");
 const oldRobe=boundedSlice(meritHtml,'id="robe"','id="monopoly"');
 need(oldRobe.includes("MN 142")&&oldRobe.includes("中阿含180")&&meritHtml.includes('id="s-robe"'),"MERIT_ACTUAL_ROBE_ROUTE");
 const [a,r,m,w]=everydayClaims.map(c=>projectQualifiedClaim(c,everydayWitnesses));
 const frame=(id,kicker,claim,acts,game,sourceId,reference)=>'<section id="'+id+'" class="chapter theme-storybook"><div class="container"><div class="kicker">'+esc(kicker)+'</div><h2>'+esc(claim.statement)+'</h2><div class="story-narrative"><p class="story-lead">'+esc(claim.story)+'</p><div class="story-subgrid">'+acts.map(([h,p,s])=>'<div class="story-subbox"><h3>'+esc(h)+'</h3><p>'+esc(p)+'</p><p class="small">'+esc(s)+'</p></div>').join("")+'</div><p class="note">'+esc(claim.limitations)+'</p></div><div class="play"><h3>動手探索｜現代示意</h3>'+game+'</div><div id="'+sourceId+'" class="source-door"><a class="button secondary" href="./history-research.html#'+reference+'">兩本原典定位、異文與證據界線</a></div></div></section>';
 const arrowGame='<p>先追問一個與處理無關的細節，或把求助交給專業人員。每次操作移動紙面時間標記；五格上限只是介面規則。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 125" width="100%" role="img" aria-label="故事流程示意，親友尋找醫者"><rect x="12" y="15" width="296" height="52" rx="12" fill="#758990" opacity=".2"/><circle cx="65" cy="41" r="18" fill="#d1a868"/><text x="65" y="46" fill="#31271a" font-size="12" text-anchor="middle">求助</text><g id="arrow-doctor"><rect x="207" y="25" width="78" height="34" rx="8" fill="#538775"/><text x="246" y="46" fill="#fff" font-size="12" text-anchor="middle">醫者</text></g><path d="M60 96H215" stroke="currentColor" stroke-width="3"/><circle id="arrow-clock" cx="60" cy="96" r="9" fill="#b99142"/><text x="60" y="120" fill="currentColor" font-size="12" text-anchor="middle">先後順序</text></svg><p id="arrow-question-count"></p><div class="controls"><button type="button" id="arrow-ask">先追問細節</button><button type="button" id="arrow-care">先安排專業求助</button><button type="button" id="arrow-reset">重新探索</button></div><p id="arrow-state" role="status" class="result"></p></div><p>不操作也能理解：拖著不處理與先求助的先後不同；經文不是否定調查，也不是醫療指南。</p>';
 const raftGame='<p>先收集草木，然後逐步渡越。可在不同階段試著放下筏，觀察是否真的到達對岸。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 160" width="100%" role="img" aria-label="河流、草木筏和旅人位置示意"><rect x="0" y="0" width="65" height="160" fill="#8b8053" opacity=".65"/><rect x="65" y="0" width="195" height="160" fill="#4382a1" opacity=".85"/><rect x="260" y="0" width="60" height="160" fill="#8b8053" opacity=".65"/><path d="M70 30q25 12 45 0t45 0t45 0t45 0M70 130q25 12 45 0t45 0t45 0t45 0" stroke="#d1e6e9" stroke-width="3" fill="none"/><g id="raft-moving"><g id="raft-logs"><rect x="17" y="93" width="70" height="18" rx="5" fill="#805a32"/><path d="M20 99H84M20 105H84" stroke="#e0ba7b" stroke-width="3"/></g></g><g id="raft-walker"><circle cx="48" cy="62" r="10" fill="#e8bc83"/><path d="M48 72v25m-10-14h20m-10 14l-8 12m8-12l8 12" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></g><text x="31" y="150" font-size="12" fill="currentColor" text-anchor="middle">此岸</text><text x="290" y="150" font-size="12" fill="currentColor" text-anchor="middle">彼岸</text></svg><div class="controls"><button type="button" id="raft-build">收集草木</button><button type="button" id="raft-cross">依筏前進</button><button type="button" id="raft-carry">把筏扛著走</button><button type="button" id="raft-leave">留下筏</button><button type="button" id="raft-reset">重新探索</button></div><p class="result" id="raft-state" role="status"></p></div><p>不操作也能理解：尚未渡越不能靠丟棄工具抵達彼岸；渡越後則無須執取工具。這不是在真實水域自行造筏的建議。</p>';
 const potGame='<p>切換傳本，逐次交付三個時段的食物；另外逐步擴大想像中祝願的對象。兩種操作沒有共同的計分或換算。</p><div class="r83-workbench js-only"><div class="controls"><button type="button" data-pot-version="pali">巴利百鍋</button><button type="button" data-pot-version="han">漢譯三百釜</button></div><p id="pot-version-text" role="status"></p><svg viewBox="0 0 320 208" width="100%" role="img" aria-label="三個送餐時段和祝願範圍示意">'+["早","中","晚"].map((n,i)=>'<g data-pot-meal="'+i+'" transform="translate('+i*103+' 0)"><rect x="12" y="12" width="90" height="70" rx="10" fill="#a67d41"/><path d="M28 33h58l-6 26H34Z" fill="#e1c693"/><text x="57" y="73" text-anchor="middle" fill="#fff" font-size="13">100</text><title>'+n+'時段</title></g>').join("")+'<circle id="pot-kindness" cx="160" cy="144" r="8" fill="#538775" opacity=".55"/><circle cx="160" cy="144" r="7" fill="#e0bb78"/><text x="160" y="202" text-anchor="middle" fill="currentColor" font-size="12">祝願範圍示意</text></svg><div class="controls"><button type="button" id="pot-give">送出下一時段食物</button><button type="button" id="pot-expand">擴大祝願對象</button><button type="button" id="pot-reset">重新探索</button></div><p class="result" id="pot-meal-result" role="status"></p><p class="result" id="pot-kind-result" role="status"></p></div><p>不操作也能理解：巴利三時各百鍋，漢譯三時各三百釜；經文以慈心修習作宗教性比較，不將慈心和食物互換。</p>';
 const robeGame='<p>這幅圖是現代虛構的贈禮流向示意。選擇指定個人或共同用途，再實際交付；原典中佛陀勸她施僧眾。切換對象會撤回上一筆示意交付，不會自行重複捐贈。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 150" width="100%" role="img" aria-label="新衣由贈禮者移至個人或共同用途位置"><rect x="22" y="88" width="113" height="45" rx="9" fill="#98723d" opacity=".6"/><rect x="186" y="88" width="113" height="45" rx="9" fill="#538775" opacity=".7"/><text x="78" y="119" text-anchor="middle" fill="currentColor" font-size="12">指定個人</text><text x="242" y="119" text-anchor="middle" fill="currentColor" font-size="12">共同用途</text><g id="robe-cloth"><path d="M136 21h48l10 37h-68Z" fill="#d9a85a" stroke="#805a32" stroke-width="2"/><path d="M143 28l-6 25m19-25l-3 25m16-25l3 25" stroke="#b77b37" stroke-width="2"/></g></svg><div class="controls"><button type="button" data-robe-dest="personal">指定個人</button><button type="button" data-robe-dest="common">共同用途</button><button type="button" id="robe-send">交付新衣</button><button type="button" id="robe-reset">重新探索</button></div><p class="result" id="robe-state" role="status"></p></div><p>不操作也能理解：親製衣物可表達情感，供養僧眾另有共同用途的概念；不保證某筆捐款的實際去向或果報。</p>';
 const first=frame("arrow-story","第一篇｜毒箭與未答問題",a,[["鬘童子的十問","世界、生命與身體、如來死後的問題；他希望以回答為繼續修學的條件。","MN 63:2–4；MA 221 T01.804a23–c23"],["兩次反問","佛陀沒有承諾以這些回答作條件，鬘童子也承認沒有這樣約定。","MN 63:4；MA 221 T01.804b24–c12"],["求醫還是繼續追問","親友求醫，傷者執意追問射手身分、外貌、器物等；未得答案便命終。兩本細節不全同。","MN 63:5.6–35；MA 221 T01.804c24–805a25"],["四項切要教導","接受哪種見解都仍有生老死與憂苦；經文回到苦、成因、止息、道路及覺悟的目的。","MN 63:6–10；MA 221 T01.805a25–c08"]],arrowGame,"s-arrow","arrow-research")+frame("raft-story","第一篇｜蛇與筏的譬喻",r,[["阿梨吒的堅持","眾人勸止仍不肯捨見，佛陀指出他曲解有障礙之事及欲樂過患。","MN 22:2–9；MA 200 T01.763b02–764a09"],["不是為了贏辯論","錯解教法像錯誤取蛇反受傷，善解則達到目的；對不懂的教法請教。","MN 22:10–12；MA 200 T01.764a10–b18"],["先紮筏，努力渡越","沒有船或橋，有人收集草木紮筏，到達另一岸。巴利明言此岸危險、彼岸安全。","MN 22:13.5–12；MA 200 T01.764b21–29"],["已渡越，才談不執取","扛筏在頭肩是否適當？兩本皆說把筏留在岸上或水中，教法非為執取。","MN 22:13.13–14.1；MA 200 T01.764b29–c14"]],raftGame,"s-raft","raft-research");
 const merit=frame("metta","第二篇｜三餐大鍋與慈心",m,[["三個送食時段","巴利早中晚各百鍋；漢譯各三百釜。原典數字分開，不作財富或功德量表。","SN 20.4:1.2；SA 1253 T02.344b25–28"],["短至擠牛乳片刻","兩本比較慈心修習與大量施食的果益，漢譯明說向一切眾生。","SN 20.4:1.2；SA 1253 T02.344b28–c02"],["勸修慈心","巴利勸多修慈心解脫，使之穩固；漢譯勸下至擠牛乳片刻也修慈。","SN 20.4:1.3–5；SA 1253 T02.344c02–05"]],potGame,"s-metta","metta-research")+frame("robe","第二篇｜養母手上的新衣",w,[["三次請求","大生主親製新衣求佛陀收下，佛陀三次請她施僧眾。巴利一對衣，漢譯金縷黃色衣。","MN 142:2；MA 180 T01.721c23–722a04"],["阿難想起乳養之恩","佛陀承認母親亡故後瞿曇彌乳養他，也指出教法方面彼此的恩惠。","MN 142:3–4；MA 180 T01.722a05–19"],["對個人和對眾的施予","兩本均說十四種私施與七種施眾，但順序、列項與用語不同；後來僧人行為不好不等於施眾的語義變成私人供養。","MN 142:5–8；MA 180 T01.722a19–b27"],["四種布施清淨","施者、受者各自有條件：只因施者、只因受者、兩者皆非、兩者皆是。漢譯偈另有貧窮者自分施。","MN 142:9–14；MA 180 T01.722b27–723a06"]],robeGame,"s-robe","robe-research");
 const research=everydayClaims.map((c,i)=>{const ids=["arrow-research","raft-research","metta-research","robe-research"],pages=["index","index","merit","merit"],anchors=["arrow-story","raft-story","metta","robe"];return '<section id="'+ids[i]+'" class="research-sec wide"><div class="container"><h2>'+esc(c.statement)+'</h2><p><a class="button secondary" href="./'+pages[i]+'.html#'+anchors[i]+'">返回故事與操作</a></p>'+renderQualifiedClaim(c,everydayWitnesses)+'</div></section>'}).join("");
 return {first,merit,research,script:"("+installEverydayStories.toString()+")();\n"};
}


const continuationClaims=[
  {
    "id": "C00-007-R9-01",
    "scopeStatus": "CORE",
    "statement": "象跡譬喻：線索不等於最後確認，四禪也不是修行終點。",
    "story": "卑盧異學遇見生聞婆羅門，用剎利、婆羅門、居士、沙門四類論士遇到佛陀後的表現說明信心。生聞轉述，佛陀說象跡譬喻尚不完整：追象者看見大足跡，其他母象也可能留下這些痕跡；須繼續觀察直到親見大象。佛陀接著詳述聽法、出家、戒行、知足、守護感官、正知、獨處、除去五蓋及四禪，尚非終點。兩本皆以知苦、苦的成因、止息、道路、諸漏及其止息、漏盡解脫、自知解脫為修行結局；生聞最後歸依。",
    "differences": "MN27:2–9與MA146 T01.656a16–c11的論士反應有別，巴利另述成為弟子與沙門出家。MN27:10.1–23明列高處摩擦、牙痕、折枝與三類母象；MA146 T01.656c12–26反覆以高大母象及大足跡說明，未逐項列巴利諸痕。MN27:23–24另有宿住隨念與眾生死生智且非終點；MA146 T01.658a11直接從第四禪轉漏盡智。",
    "limitations": "這是修道譬喻，不是追蹤野生動物指南；共同文獻記載不等於科學證實涅槃、再生。互動只呈現虛構線索，不認證現實修行。",
    "witnessIds": [
      "E00-MN27",
      "E00-MA146"
    ]
  },
  {
    "id": "C00-008-R9-01",
    "scopeStatus": "CORE",
    "statement": "布施不能壟斷：兩本否認只能供養佛陀及其弟子；阻礙施予妨礙施者與受者，受者戒行也有意義。",
    "story": "巴利婆蹉異學、漢譯生聞婆羅門向佛陀求證：聽說只能施給您和弟子，施給其他人沒有同樣果益，真是您說的嗎？佛陀否認，指出阻礙他人布施會妨礙施者與受者。甚至出於讓生物受益之意留下洗器餘食，亦被經文說為有福，何況布施給人。接著佛陀區別持戒與犯戒的受者，並以牛為譬：挑能負重、受調伏、有力量的牛，不是看毛色；人的修行亦不以出身、階級決定。經文談戒德、漏盡解脫及宗教果益，不支持以招牌壟斷施予。",
    "differences": "AN3.57:1–3來客Vacchagotta，SA95 T02.26a05–26來客生聞；巴利三障（施者福、受者利、妨害者先自受損），漢譯二障（施、受）。巴利4–5詳列五蓋及五無學蘊，漢譯未列相同清單；巴利6–14與漢譯26a27–b15牛譬、階級與戒德主旨共同，偈句及色名不同。",
    "limitations": "宗教果益不是捐款報酬率。不以外貌、職銜推定證悟，不替機構背書；餘食譬喻不是現代餵野生動物或處理廚餘指示。互動只呈現物資可否交付，不計功德。",
    "witnessIds": [
      "E00-AN3.57",
      "E00-SA95"
    ]
  },
  {
    "id": "C00-009-R9-01",
    "scopeStatus": "CORE",
    "statement": "亡者布施有條件：指定亡者是否受益並非一概而論，其他符合者可能受益，施者施果不失。",
    "story": "生聞婆羅門問：為去世親族布施，亡者能得到嗎？佛陀回答不是一概能得到。經文的宗教世界觀說地獄、畜生、人等各有維生方式，適合的餓鬼境界才可能受用。婆羅門追問指定親人不符合如何，佛陀說其他符合者可能受益；又問其他人也不符合時如何，兩本皆說施者施果不失，但回答不同。佛陀再舉兼有不善行而曾布施者的畜生果報，以及持戒布施者的人天果報，說明業行與布施的宗教果益，不可合成捐款抵銷傷害的公式。",
    "differences": "AN10.177:1–9明列地獄、畜生、人、天不適合，稱餓鬼境界；SA1041 T02.272b08–28說餓鬼趣中入處餓鬼，此段未明列天，另提親族知識。巴利9稱長時間無符合親族不可能，仍說施者不無果；漢譯明作無其他符合者的假設，施者自得福。AN10.177:10–17與SA1041 T02.272b29–c16另述行為與布施果報，動物、物資、受者清單有別。",
    "limitations": "古代宗教世界觀不是科學確認的亡者去處、功德物流或付費保證。不評判喪親者是否做得夠。互動只比較假設的經文條件；現實去處與受益未知。",
    "witnessIds": [
      "E00-AN10.177",
      "E00-SA1041"
    ]
  }
];
const continuationWitnesses=[
  {
    "id": "E00-MN27",
    "textKey": "MN27",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第27經〈象跡喻小經〉",
    "locator": "MN27:2–27",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn27_root-pli-ms.json，blob 52d897cd9d393372ea6a0117db645595ac696232，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn27/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "論士、象跡、戒定與漏盡。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-007-R9-01"
    ]
  },
  {
    "id": "E00-MA146",
    "textKey": "MA146",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第146經〈象跡喻經〉",
    "locator": "T01 no.26, 656a14–658a28",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656a14",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "論士、三類母象及親見、戒定與漏盡。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-007-R9-01"
    ]
  },
  {
    "id": "E00-AN3.57",
    "textKey": "AN3.57",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN3.57〈婆蹉經〉",
    "locator": "AN3.57:1–14",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an3/an3.57_root-pli-ms.json，blob bbea80159f0c0f3cc10b16570a5746e2a8c32acf，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/an3.57/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "否認排他施予、三障、餘食、戒德與牛譬。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-008-R9-01"
    ]
  },
  {
    "id": "E00-SA95",
    "textKey": "SA95",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第95經",
    "locator": "T02 no.99, 26a05–b17",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0026a05",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "否認排他施予、二障、餘食、牛譬。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-008-R9-01"
    ]
  },
  {
    "id": "E00-AN10.177",
    "textKey": "AN10.177",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN10.177〈生聞經〉",
    "locator": "AN10.177:1–17",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an10/an10.177_root-pli-ms.json，blob fcfffff145bacb7d354bd66a8529abfd35ec39d3，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/an10.177/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "亡者條件、其他親族、施者施果與業行。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-009-R9-01"
    ]
  },
  {
    "id": "E00-SA1041",
    "textKey": "SA1041",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第1041經〈生聞經〉",
    "locator": "T02 no.99, 272b08–c17",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272b08",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "入處餓鬼、親族知識、施者不失施果。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-009-R9-01"
    ]
  }
];
continuationClaims.push(...[
  {
    "id": "C00-010-R9-01",
    "scopeStatus": "CORE",
    "statement": "摸到象耳，能說整頭象就是一把簸箕嗎？",
    "story": "古代經文用一場令人不安的王室遊戲比喻見解之爭。有人主張世界永恆，有人主張不永恆，各以自己的主張為唯一真實。佛陀說起一位國王，召集生來視障的人，讓每個人接觸大象的不同部位，卻告訴每個人這就是象。國王再問象是什麼模樣。有人摸頭，說像容器；摸耳的人說像簸箕；摸象鼻的人說像彎曲的犁轅；摸其他部位者另有回答。眾人互相否定，最後爭鬥，國王竟很高興。經文以此比喻那些執著局部見解、互相爭執而不理解教法的人。漢譯接著明列不知苦、苦因、苦滅與離苦之道；知道這四項則能和合。",
    "differences": "Ud 6.4:2–15列十種見解，DA30 T01.128a19–c11另列有常無常等並解釋見解的依據。Ud 6.4:17–30國王無名、使者集人；DA30 T01.128c11–129a04國王名鏡面並先問是否願意認識象。巴利18–29列九個部位：頭如罐、耳如簸箕、牙如樁（本電子校本 khīlo，其他校本異讀）、鼻如犁轅、身如倉、足如柱、大腿如臼、尾如杵、尾端如掃帚；漢譯128c23–28列鼻如曲轅、牙如杵、耳如箕、頭如鼎、背如丘阜、腹如壁、䏶如樹、膊如柱、跡如臼、尾如絙。不能合為同一清單。巴利31–33說不知利益／非利益、法／非法而執見爭鬥；漢譯129a05–24另明列四聖諦與和合，這一結尾不冒稱巴利共有逐字教說。",
    "limitations": "共同的是局部接觸、錯將局部當全體與執見爭訟的譬喻，不證明古代國王事件確曾發生。視覺障礙與能否理解事物無必然關係；遊戲不是模擬視障者，不鼓勵戲弄或以身體差異羞辱他人。局部資料有待對照，不等於所有主張同樣正確。",
    "witnessIds": [
      "E00-UD6.4",
      "E00-DA30"
    ]
  },
  {
    "id": "C00-011-R9-01",
    "scopeStatus": "CORE",
    "statement": "同一份鹽，為什麼放進少水與大水會不同？",
    "story": "佛陀向比丘指出，若把行為與受報理解成僵硬的一對一關係，就失去修行止息苦的空間；兩本接著對比不修身、戒、心、慧與修習身、戒、心、慧者的受報情形。佛陀問：把一份鹽投入少量水，會鹹得難以飲用嗎？比丘回答會，因水少。若投入恆河呢？比丘回答不會，因水多。經文還以貧富、欠款及取羊的古代社會情境作譬，呈現不同條件下的後果差異。這些是兩個傳本的宗教性業果說明，不是說人有錢便有德，更不是准許傷害他人。",
    "differences": "AN3.100:1–7明說相同微小不善行，不修身戒心慧者可能至地獄，已修習者在現世受；MA11 T01.433a14–b12未在此用巴利相同的微小一詞，而列不修及修身戒心慧、壽命短長。漢譯明列一兩鹽，巴利用鹽塊／小份鹽；兩本皆以少水和恆河作對比。AN3.100:8–10、13–15與MA11 T01.433b13–434a09皆有財勢、欠款、取羊譬喻，順序、數額及取羊例對應不同，不強作逐項一致。AN3.100:18及MA11 433a14–17的開場措辭有別，漢譯434a09說現法受報輕微。",
    "limitations": "古經的鹽水譬喻不是業力的物理模型；不以水量或濃度換算功德，不把捐款說成取消既有傷害或法律責任。不用古代財勢不平等的譬喻合理化特權。圖解的現代濃度僅用來比較相同鹽量在不同水量下的數學結果，不是測量河水、味覺或飲水安全。",
    "witnessIds": [
      "E00-AN3.100",
      "E00-MA11"
    ]
  },
  {
    "id": "C00-012-R9-01",
    "scopeStatus": "CORE",
    "statement": "國王問了兩個不同的問題：願意給誰，與施給誰的宗教果益較大。",
    "story": "波斯匿王問佛陀，應布施給誰？佛陀答，可施給心中樂意或有信心的對象。國王再問，施給誰有大果？佛陀指出這是另一個問題，隨即用國王熟悉的古代招募戰士作譬：同樣出身於四個階級，若未受訓而膽怯，國王不願用或賞；有能力而受訓者，無論出身，國王都願用或賞。佛陀接著把譬喻用於修行者：捨離貪欲、瞋恚、昏沉睡眠、掉舉追悔、疑五蓋，具足無學戒、定、慧、解脫、解脫知見，經文說施給這樣的人有大果。偈頌再以有戒德、有智慧者不問出身，以及施予衣食、住處、公共設施和雨水滋養大地等形象作結。",
    "differences": "SN3.24:1.3–7、SA1145 T02.304a03–07共同區分兩問；巴利另明說持戒者果益較大而非犯戒者，漢譯直接轉入反問。SN3.24:1.9–2.10以任用為問，SA1145 304a08–26以賞賜、四方來者為問，細節有別；兩本的斷五蓋、無學五蘊（漢譯五身）完整對應（SN3.24:3.1–8；SA1145 304a26–b04）。兩本偈頌皆涉及不問出身、衣食住處與雨澤，但井橋等設施和其他細節各異（SN3.24:4–10；SA1145 304b06–24）。",
    "limitations": "兩問分立，不將各種公益目的混成單一功德排行榜。戒德與果益是古代宗教表述，不能以制服、家世、頭銜判定證悟。現代搬運情境是虛構類比，不是古代軍事訓練或教人戰鬥，也不評估受助者價值或捐款報酬。",
    "witnessIds": [
      "E00-SN3.24",
      "E00-SA1145"
    ]
  }
]);
continuationWitnesses.push(...[
  {
    "id": "E00-UD6.4",
    "textKey": "UD6.4",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《小部・自說經》Ud 6.4〈外道經第一〉",
    "locator": "Ud 6.4:2–16、17–30、31–33",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/kn/ud/vagga6/ud6.4_root-pli-ms.json，blob f05e77617c3268f8b2d9ce340a3951cfd74addb1，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/ud6.4/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "十見爭論、王集生盲、九部位與爭鬥、執見偈。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-010-R9-01"
    ]
  },
  {
    "id": "E00-DA30",
    "textKey": "DA30",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "《長阿含》法藏部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《長阿含》第30經〈世記經・龍鳥品〉",
    "locator": "T01 no.1, 128a19–129a24；128c11–129a04故事",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0001.xml，blob c58eeb71af9574cb98879b6a0ac5903a79c746f1，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c11",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "異見、鏡面王、十部位及爭鬥、四諦和合。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-010-R9-01"
    ]
  },
  {
    "id": "E00-AN3.100",
    "textKey": "AN3.100",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN 3.100〈鹽塊經〉",
    "locator": "AN 3.100:1–7、8–18",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an3/an3.100_root-pli-ms.json，blob 40402d907916869f15db56d5328314158df2ccfb，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/an3.100/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "受報與修習條件、鹽塊與恆河、欠款與取羊。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-011-R9-01"
    ]
  },
  {
    "id": "E00-MA11",
    "textKey": "MA11",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第11經〈鹽喻經〉",
    "locator": "T01 no.26, 433a12–434a11；433a14–b12鹽；433b13–434a09取羊欠款",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433a12",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "修身戒心慧、少水恆河、取羊欠款、輕微現報。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-011-R9-01"
    ]
  },
  {
    "id": "E00-SN3.24",
    "textKey": "SN3.24",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 3.24〈弓術經〉",
    "locator": "SN 3.24:1.3–7、1.9–2.10、3.1–8、4–10",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/sn/sn3/sn3.24_root-pli-ms.json，blob 567cf610507554901f987b30d4c1811a92d373ff，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/sn3.24/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "兩問、任用與出身、五蓋及無學五蘊、施予偈。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-012-R9-01"
    ]
  },
  {
    "id": "E00-SA1145",
    "textKey": "SA1145",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第1145經",
    "locator": "T02 no.99, 304a01–b26；a03–07兩問、a08–26譬、a26–b04五支、b06–24偈",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0304a01",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "兩問、四方來者、捨五支成五支、衣食井橋與雨澤。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-012-R9-01"
    ]
  }
]);

continuationClaims.push(...[
  {
    "id": "C00-013-R9-01",
    "scopeStatus": "CORE",
    "statement": "只見到一個結果，就能斷定所有人的行為與果報嗎？",
    "story": "遊行者問年輕比丘三彌提身、口、意的行為與感受。三彌提一概回答故意所作都感受痛苦。事情傳到佛陀耳中，佛陀指出應分別能受樂、苦及不苦不樂的行為。兩本再列四類人：行不善而至惡趣、行不善而至善趣、行善而至善趣、行善而至惡趣。經中修行者自述以天眼觀察到其中一例，進而斷言所有人必然如此，甚至否定其他教說。佛陀區分認可個別所見與拒絕普遍斷言，並談其他先前或後來的行為、臨終見解及受報時間。經中這些屬宗教性敘事與教說，不是對現代個案的診斷。",
    "differences": "MN136:2–7、MA171 T01.706b14–707a25共同有問答、傳報與三種感受。巴利三彌提告阿難、優陀夷提出一切感受是苦的說法；漢譯大周那聽聞後告阿難，由阿難提出相關說法。漢譯開場另辨故作與不故作。MN136:8四例順序為不善惡趣、不善善趣、善善趣、善惡趣；MA171 707a26–b05順序不同。MN136:9–16、MA171 707b05–708b13共同區分所見個案與過度概括；MN136:17–20、MA171 708b13–c20各依其敘述說明行為、見解及受報條件，不混寫時間細節。MA171 708c21–26另有四種果實熟／不熟與外觀的比喻，本次不列為共同故事。",
    "limitations": "不能從疾病、貧窮、受害或人生際遇反推某人做過惡事，不能據此宣稱天眼、再生、業報已獲科學驗證，也不能否定法律、醫療、社會及環境因素。經文沒有業力計分公式。現代送餐案例是虛構推理練習，只比較觀察與反例，不測量業報。",
    "witnessIds": [
      "E00-MN136",
      "E00-MA171"
    ]
  },
  {
    "id": "C00-014-R9-01",
    "scopeStatus": "CORE",
    "statement": "青年追問人生差異：七組行為與結果，不能倒過來責怪受苦者。",
    "story": "都提之子須婆（漢譯鸚鵡摩納）問佛陀：為何人有壽命長短、疾病多少、容貌好壞、威勢大小、財物多少、家世高低及智慧差異？佛陀先以眾生是自己行為的承受者作簡答，青年請求詳說。兩本接著敘述七組行為及宗教性果報：殺害與不殺害、傷害與不傷害、易怒與不易怒、嫉妒與不嫉妒、慳惜不施與布施、傲慢不敬與謙敬、不請益與向修行者請問善惡及利益。巴利敘述若生在人間的條件；漢譯也在業報語境下列舉差異。青年最後表示歸依。今天可以思考減少傷害、布施、謙敬與請益，但不能把古代果報說當成現代因果統計。",
    "differences": "MN135:2–4與MA170 T01.704c20–705a03共同有提問、簡答及請求詳說。MA170 703c23–704c18另有白狗、前生及藏物情節，MN135無此情節，不准入共同故事。七組次序：MN135:5–12、13–14布施、15–16謙敬、17–18請益；MA170 705a03–b26、705b26–c14先謙敬、705c15–29後布施、705c29–706a20請益。漢譯布施對象另列貧窮、孤獨、遠來乞者；請益另列黑白、現報後報等問法及奉行。MN135:19–21與MA170 706a20–b10有總結與歸依，措辭有別。",
    "limitations": "不以外貌、健康、身分、財富判定人格與道德，不保證行善可取得任何現世財富、容貌或健康結果。疾病及生活困境有多重可研究的因素；照顧、支持、無障礙與專業協助不應受業報推測阻礙。與MN136／MA171並讀，拒絕從結果倒推唯一原因。收納示意只呈現當下通行條件，不計算果報。",
    "witnessIds": [
      "E00-MN135",
      "E00-MA170"
    ]
  }
]);
continuationWitnesses.push(...[
  {
    "id": "E00-MN136",
    "textKey": "MN136",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 136〈大業分別經〉",
    "locator": "MN136:2–7、8–16、17–21",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn136_root-pli-ms.json，blob aea0996730c254cadb34eca7038a64115dde0312，2026-12-02實讀正文",
    "url": "https://suttacentral.net/mn136/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "三感受、四類、所見與普遍斷言區分、其他業與見解。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-013-R9-01"
    ]
  },
  {
    "id": "E00-MA171",
    "textKey": "MA171",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第171經〈分別大業經〉",
    "locator": "T01 no.26, 706b12–708c29；706b14–707a25問答、707a26–708b13四例與推論、708b13–c26受報與果實譬喻",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0706b12",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "三感受、四例、個案與普遍斷言；漢譯特有果實譬喻另記。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-013-R9-01"
    ]
  },
  {
    "id": "E00-MN135",
    "textKey": "MN135",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 135〈小業分別經〉",
    "locator": "MN135:2–4、5–18、19–21",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn135_root-pli-ms.json，blob 12bc0f2b7776c35d35e3dae240153291f4e3e803，2026-12-02實讀正文",
    "url": "https://suttacentral.net/mn135/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "提問與簡答、七組差異及行為、歸依。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-014-R9-01"
    ]
  },
  {
    "id": "E00-MA170",
    "textKey": "MA170",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第170經〈鸚鵡經〉",
    "locator": "T01 no.26, 703c21–706b11；704c20–705a03問答、705a03–706a20七組、706a20–b10結尾",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0703c21",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "七組、謙敬布施次序不同、漢譯白狗情節不列共同。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-014-R9-01"
    ]
  }
]);

continuationClaims.push({
  "id": "C00-015-R9-01",
  "scopeStatus": "CORE",
  "statement": "指鬘的轉變：真正的停下，是停止傷害眾生，而不只是停住腳步。",
  "story": "人們再三勸佛陀不要走向危險之處。兩本都記述一位曾經殺害他人的指鬘遇到佛陀，經中以神力敘事呈現他無法追上佛陀。指鬘喊住，佛陀卻回答自己已經停住，是指鬘沒有停住。指鬘不解：明明是自己站住，佛陀還在走，怎麼反過來說？佛陀解釋，自己已對眾生止息傷害，而指鬘仍在傷害他們。指鬘聽後願意捨棄舊日惡行，放下傷害人的器物、請求出家；佛陀接納他。兩本都敘述他獨處精勤修行、成為阿羅漢。結尾的共同偈頌用雲散月現比喻從放逸走向自制，又回顧曾作惡業與所受果報，並希望怨者聽聞正法。這是經典關於停止傷害、修行與宗教解脫的敘事，而不是只要宣稱改過便能取消過去的責任。",
  "differences": "MN86:2–6與SA1077 T02.280c18–281a21保存警告、住／不住問答、出家；漢譯偈頌另列眾生、蟲、神及四諦。MN86:8–15另詳述國王見到出家的指鬘及難產婦人故事，SA1077沒有這兩段；MN86:17敘述他其後受傷並以業果解釋，漢譯281b23–24只在偈中說已受惡報，沒有那段具體事件。兩本皆有月出雲翳、自我調御、曾作惡業及願怨者聞法等偈意（MN86:18；SA1077 T02.281a28–b29），排列與措詞不盡相同。",
  "limitations": "神力、解脫及業報為早期經文敘事，不是歷史目擊紀錄或科學證明。不鼓勵一般人接近危險者，不以宗教故事推論刑事免責、被害者應原諒或難產可以不就醫。現代訊息板只呈現可觀察的停止傳播與更正，並非模擬傷害事件、業果或法律結論。",
  "witnessIds": [
    "E00-MN86",
    "E00-SA1077"
  ]
});
continuationWitnesses.push(...[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-015-R9-01"
    ],
    "id": "E00-MN86",
    "textKey": "MN86",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第86經〈指鬘經〉",
    "locator": "MN86:2–6、8–18",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn86_root-pli-ms.json，blob 8519ba3784f4dc25d5c3129e43616977e4e0f612，2026-12-02實讀正文",
    "url": "https://suttacentral.net/mn86/pli/ms",
    "support": "止害問答、出家與精勤修行、結尾偈；另有國王、難產、受傷敘事。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-015-R9-01"
    ],
    "id": "E00-SA1077",
    "textKey": "SA1077",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1077經",
    "locator": "T02 no.99, 280c18–281c02；281a03–21問答與出家，281a22–b29修行與偈",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0280c18",
    "support": "止息刀杖、捨惡出家、自知解脫、月出雲翳及已受惡報偈；沒有巴利具體受傷事件。"
  }
]);

function installContinuation(){
 const tracks=document.getElementById("footprints");
 if(tracks){
  const q=s=>tracks.querySelector(s);let step=0,mode="pali";
  function paint(){
   const words=mode==="pali"?["大足跡","高處摩擦","象牙痕","折枝及親見"]:["大足跡","其他母象也可能留下","又見大足跡","深入地面的足跡及親見"];
   q("#track-mark").setAttribute("transform","translate("+(step*64)+" 0)");
   q("#track-sighting").setAttribute("opacity",step===4?"1":"0");
   q("#track-count").textContent=step===0?"尚未觀察；沒有結論。":step===4?"故事模型中已親見大象。":words[step-1]+"；仍未排除其他母象。";
   q("#track-next").disabled=step===4;
   for(const b of tracks.querySelectorAll("[data-track-version]"))b.setAttribute("aria-pressed",String(b.dataset.trackVersion===mode));
  }
  q("#track-next").addEventListener("click",()=>{if(step<4){step++;q("#track-result").textContent="";paint()}});
  q("#track-declare").addEventListener("click",()=>{q("#track-result").textContent=step===4?"故事中親見對象；不是現實證悟認證。":"尚未親見；先保留判斷。"});
  for(const b of tracks.querySelectorAll("[data-track-version]"))b.addEventListener("click",()=>{mode=b.dataset.trackVersion;step=0;q("#track-result").textContent="";paint()});
  q("#track-reset").addEventListener("click",()=>{step=0;q("#track-result").textContent="";paint()});paint();
 }
 const give=document.getElementById("monopoly");
 if(give){
  const q=s=>give.querySelector(s);let blocked=false,target="a",sent="";
  function paint(){q("#give-gate").setAttribute("opacity",blocked?"1":"0");q("#give-parcel").setAttribute("transform",sent==="a"?"translate(-96 65)":sent==="b"?"translate(96 65)":"translate(0 0)");q("#give-send").disabled=Boolean(sent);q("#give-result").textContent=sent?"一份物資已交付給"+(sent==="a"?"甲":"乙")+"。":blocked&&target==="b"?"乙的通道被阻擋，物資仍在手上。":"物資尚未交付。";q("#give-block").setAttribute("aria-pressed",String(blocked));for(const b of give.querySelectorAll("[data-give-target]"))b.setAttribute("aria-pressed",String(b.dataset.giveTarget===target))}
  for(const b of give.querySelectorAll("[data-give-target]"))b.addEventListener("click",()=>{target=b.dataset.giveTarget;sent="";paint()});
  q("#give-block").addEventListener("click",()=>{blocked=!blocked;sent="";paint()});
  q("#give-send").addEventListener("click",()=>{if(!sent&&!(blocked&&target==="b"))sent=target;paint()});
  q("#give-reset").addEventListener("click",()=>{blocked=false;target="a";sent="";paint()});paint();
 }
 const dead=document.getElementById("ancestors");
 if(dead){
  const q=s=>dead.querySelector(s);let mode="pali",choice="unknown";
  function paint(){const result={unknown:"現實中去處與受益未知，不作保證。",match:mode==="pali"?"巴利：假設在所述餓鬼境界，經文說可受益。":"漢譯：假設在入處餓鬼，經文說可受益。",other:mode==="pali"?"巴利：其他符合親族可能受益。":"漢譯：其他符合親族知識可能受益。",none:mode==="pali"?"巴利稱長時間無符合親族不可能；仍說施者不無果。":"漢譯明作無其他符合者的假設，施者自得福。"};for(const b of dead.querySelectorAll("[data-dead-version]"))b.setAttribute("aria-pressed",String(b.dataset.deadVersion===mode));for(const b of dead.querySelectorAll("[data-dead-case]"))b.setAttribute("aria-pressed",String(b.dataset.deadCase===choice));for(const g of dead.querySelectorAll("[data-dead-branch]"))g.setAttribute("opacity",g.dataset.deadBranch===choice?"1":".18");q("#dead-result").textContent=result[choice]}
  for(const b of dead.querySelectorAll("[data-dead-version]"))b.addEventListener("click",()=>{mode=b.dataset.deadVersion;paint()});
  for(const b of dead.querySelectorAll("[data-dead-case]"))b.addEventListener("click",()=>{choice=b.dataset.deadCase;paint()});
  q("#dead-reset").addEventListener("click",()=>{choice="unknown";mode="pali";paint()});paint();
 }
 const elephant=document.getElementById("elephant");
 if(elephant){
  const q=s=>elephant.querySelector(s),views={head:"125 28 330 217",ear:"255 43 360 236",trunk:"25 280 465 305",body:"425 95 400 263",leg:"220 385 335 220",tail:"570 193 390 256"};
  const labels={head:"頭",ear:"耳",trunk:"鼻",body:"身／背",leg:"腿",tail:"尾"};
  const versions={pali:{head:"像罐",ear:"像簸箕",trunk:"像犁轅",body:"像倉",leg:"像柱",tail:"尾如杵、尾端如掃帚"},han:{head:"像鼎",ear:"像箕",trunk:"像曲轅",body:"背如丘阜、腹如壁",leg:"膊如柱、䏶如樹",tail:"像繩"}};
  let mode="pali",part="",seen=new Set(),full=false;
  function paint(){
   q("#r9-ele-art").setAttribute("viewBox",part&&!full?views[part]:"0 0 960 630");
   q("#r9-ele-art").setAttribute("aria-label",part&&!full?"大象插畫局部："+labels[part]:"完整的大象插畫");
   for(const b of elephant.querySelectorAll("[data-ele-part]")){const p=b.dataset.elePart;b.setAttribute("aria-pressed",String(!full&&p===part));b.textContent=labels[p]+(seen.has(p)?"（已記錄）":"")}
   for(const b of elephant.querySelectorAll("[data-ele-version]"))b.setAttribute("aria-pressed",String(mode===b.dataset.eleVersion));
   q("#ele-window").textContent=full?"目前回到全貌。":part?"目前只看："+labels[part]+"；"+versions[mode][part]:"選擇部位，將視窗縮到局部。";
   const list=q("#ele-notes");list.replaceChildren();
   for(const p of seen){const li=document.createElement("li");li.textContent=labels[p]+"："+versions[mode][p];list.append(li)}
   q("#ele-compare").disabled=seen.size<2;
  }
  function clear(){part="";seen.clear();full=false;q("#ele-result").textContent="尚未提出整體判斷。";paint()}
  for(const b of elephant.querySelectorAll("[data-ele-part]"))b.addEventListener("click",()=>{part=b.dataset.elePart;seen.add(part);full=false;q("#ele-result").textContent="局部記錄已更新，尚不能當全體。";paint()});
  for(const b of elephant.querySelectorAll("[data-ele-version]"))b.addEventListener("click",()=>{mode=b.dataset.eleVersion;clear()});
  q("#ele-declare").addEventListener("click",()=>{q("#ele-result").textContent=full?"已看回全貌，但圖解不證明所有其他主張。":"目前沒有完整的整體確認；請保留判斷。"});
  q("#ele-compare").addEventListener("click",()=>{if(seen.size>=2){full=true;paint();q("#ele-result").textContent="兩份以上描述各有局部依據；回到全貌才能比較它們的範圍。"}});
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
  for(const b of king.querySelectorAll("[data-king-role]"))b.addEventListener("click",()=>{role=b.dataset.kingRole;delivery=false;q("#king-delivery-result").textContent="已改派"+names[role]+"，等待操作。";paint()});
  for(const b of king.querySelectorAll("[data-king-gift]"))b.addEventListener("click",()=>{gift=b.dataset.kingGift;sent=false;paint()});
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
   for(const id of recorded){const li=document.createElement("li");li.textContent=cases[id].join("｜");q("#kamma-notes").append(li)}
   const against=draft==="all-on"?"b":draft==="all-late"?"c":"";
   q("#kamma-result").textContent=!draft?"尚未提出假設。":recorded.has(against)?"發現反例："+cases[against][1]+"。撤回全稱斷言，調查條件。":"目前記錄尚未呈現這個假設的反例，不代表已證明。";
  }
  for(const b of kamma.querySelectorAll("[data-kamma-case]"))b.addEventListener("click",()=>{chosen=b.dataset.kammaCase;paint()});
  for(const b of kamma.querySelectorAll("[data-kamma-draft]"))b.addEventListener("click",()=>{draft=b.dataset.kammaDraft;paint()});
  q("#kamma-record").addEventListener("click",()=>{if(chosen)recorded.add(chosen);paint()});
  q("#kamma-remove").addEventListener("click",()=>{recorded.delete(chosen);paint()});
  q("#kamma-reset").addEventListener("click",()=>{chosen="";draft="";recorded.clear();paint()});paint();
 }
 const life=document.getElementById("seven");
 if(life){
  const q=s=>life.querySelector(s),advice={visitor:"使用助行器的來客：希望通道保持暢通。",manager:"場地管理員：右側有指定收納區，可把箱子移過去。"};let asked=new Set(),stored=false;
  function paint(){
   q("#life-box").setAttribute("transform",stored?"translate(114 0)":"translate(0 0)");
   for(const b of life.querySelectorAll("[data-life-ask]"))b.setAttribute("aria-pressed",String(asked.has(b.dataset.lifeAsk)));
   q("#life-advice").replaceChildren();for(const k of asked){const li=document.createElement("li");li.textContent=advice[k];q("#life-advice").append(li)}
   q("#life-move").disabled=stored;q("#life-return").disabled=!stored;q("#life-result").textContent=stored?"箱子移至收納區，示意通道恢復暢通。":"箱子仍占據示意通道。";
  }
  for(const b of life.querySelectorAll("[data-life-ask]"))b.addEventListener("click",()=>{asked.add(b.dataset.lifeAsk);paint()});
  q("#life-move").addEventListener("click",()=>{stored=true;paint()});
  q("#life-return").addEventListener("click",()=>{stored=false;paint()});
  q("#life-reset").addEventListener("click",()=>{asked.clear();stored=false;paint()});paint();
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

}
function buildContinuation({indexHtml,meritHtml}){
 const oldTracks=boundedSlice(indexHtml,'id="footprints" data-chapter>','id="other-stories" data-chapter>');
 need(oldTracks.includes("第27經")&&oldTracks.includes("第146經")&&indexHtml.includes('id="source-footprints"'),"FIRST_ACTUAL_TRACK_ROUTE");
 const oldGive=boundedSlice(meritHtml,'id="monopoly"','id="worship"');
 need(oldGive.includes("AN 3.57")&&oldGive.includes("雜阿含95")&&meritHtml.includes('id="s-vaccha"'),"MERIT_ACTUAL_GIVE_ROUTE");
 need(meritHtml.includes('id="ancestors"')&&meritHtml.includes("AN 10.177")&&meritHtml.includes("1041")&&meritHtml.includes('id="s-dead"'),"MERIT_ACTUAL_DEAD_ROUTE");

 const oldEle=boundedSlice(indexHtml,'id="elephant" data-chapter>','id="footprints" data-chapter>');
 need(oldEle.includes("鏡面王")&&oldEle.includes("第六品第4經")&&indexHtml.includes('id="source-elephant"'),"FIRST_ACTUAL_ELEPHANT_ROUTE");
 const illustrations=oldEle.match(/<svg\b[\s\S]*?<\/svg>/g);
 need(illustrations?.length===1&&!/<(?:script|foreignObject|image)\b|\bon[a-z]+\s*=/i.test(illustrations[0]),"FIRST_ACTUAL_ELEPHANT_ART");
 const eleArt=onceReplace(illustrations[0],'<svg class="elephant-svg"','<svg id="r9-ele-art" style="display:block;width:100%;height:auto;aspect-ratio:960 / 630" class="elephant-svg"');
 const oldSalt=boundedSlice(indexHtml,'id="salt" data-chapter>','id="other-stories" data-chapter>');
 need(oldSalt.includes("第100經")&&oldSalt.includes("第11經")&&indexHtml.includes('id="source-4"'),"FIRST_ACTUAL_SALT_ROUTE");
 const oldKing=boundedSlice(meritHtml,'id="king"','id="free-gifts"');
 need(oldKing.includes("SN 3.24")&&meritHtml.includes('id="s-gift"'),"MERIT_ACTUAL_KING_ROUTE");
 const oldFour=boundedSlice(indexHtml,'id="four" data-chapter>','id="detective" data-chapter>');
 need(oldFour.includes("第136經")&&oldFour.includes("第171經")&&indexHtml.includes('id="source-1"')&&[1,2,3,4].every(n=>oldFour.includes('id="case'+n+'"')),"FIRST_ACTUAL_KAMMA_ROUTE");
 const oldSeven=boundedSlice(indexHtml,'id="seven" data-chapter>','id="angulimala" data-chapter>');
 need(oldSeven.includes("第135經")&&oldSeven.includes("第170經")&&indexHtml.includes('id="source-2"'),"FIRST_ACTUAL_LIFE_ROUTE");
 const oldAng=boundedSlice(indexHtml,'id="angulimala" data-chapter>',"</section>");
 need(oldAng.includes("第86經")&&oldAng.includes("第1077經")&&indexHtml.includes('id="source-3"'),"FIRST_ACTUAL_ANG_ROUTE");
 const route=[["footprints","source-footprints","tracks-research","index"],["monopoly","s-vaccha","giving-research","merit"],["ancestors","s-dead","dead-research","merit"],["elephant","source-elephant","elephant-research","index"],["salt","source-4","salt-research","index"],["king","s-gift","king-research","merit"],["four","source-1","kamma-research","index"],["seven","source-2","life-research","index"],["angulimala","source-3","angulimala-research","index"]];
 const games=[
 '<p>選擇傳本後逐步沿線索前進。任何一步都可記下判斷，再繼續查驗。</p><div class="r83-workbench js-only"><div class="controls"><button type="button" data-track-version="pali">巴利本</button><button type="button" data-track-version="han">漢譯本</button></div><svg viewBox="0 0 320 160" width="100%" role="img" aria-label="虛構路線與最後的大象圖解"><rect x="4" y="4" width="312" height="152" rx="10" fill="#507765" opacity=".26"/><path d="M28 33H284" stroke="currentColor" stroke-dasharray="6 4"/>'+[0,1,2,3,4].map(i=>'<ellipse cx="'+(28+i*64)+'" cy="33" rx="10" ry="7" fill="#9c8456" opacity=".5"/>').join("")+'<circle id="track-mark" cx="28" cy="33" r="11" fill="#d9aa57"/><g id="track-sighting" opacity="0"><ellipse cx="226" cy="99" rx="44" ry="28" fill="#80969b"/><path d="M198 111v32m16-29v29m22-29v29m16-32v32" stroke="#80969b" stroke-width="11" stroke-linecap="round"/><ellipse cx="265" cy="96" rx="23" ry="24" fill="#80969b"/><ellipse cx="250" cy="95" rx="15" ry="21" fill="#657a80"/><path d="M282 96q14 20 7 39q-5 10-15 5" stroke="#80969b" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M280 110q16 7 20-7" stroke="#e7dcca" stroke-width="3" fill="none"/><circle cx="274" cy="89" r="2.8" fill="#263e43"/><path d="M183 95q-14 9-13 30" stroke="#657a80" stroke-width="3" fill="none"/></g></svg><p id="track-count" role="status"></p><div class="controls"><button type="button" id="track-next">繼續觀察</button><button type="button" id="track-declare">記下判斷</button><button type="button" id="track-reset">重新探索</button></div><p id="track-result" class="result" role="status"></p></div><p>無須操作也能理解：大足跡可能由其他母象留下，直到親見才確認。兩本的痕跡細節不同，修道譬喻以漏盡為終點。</p>',
 '<p>虛構社區兩位受助者皆需要物資。選擇對象，交付物資，切換障礙，看看是否能到達。改變條件撤回示意交付。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 150" width="100%" role="img" aria-label="物資的兩條流向與乙方通道障礙"><path d="M160 62L64 111M160 62L256 111" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/><rect x="14" y="92" width="100" height="48" rx="8" fill="#538775" opacity=".6"/><rect x="206" y="92" width="100" height="48" rx="8" fill="#538775" opacity=".6"/><text x="64" y="133" text-anchor="middle" fill="currentColor">甲</text><text x="256" y="133" text-anchor="middle" fill="currentColor">乙</text><g id="give-gate"><path d="M199 72l28 28m0-28-28 28" stroke="#d17751" stroke-width="7"/></g><g id="give-parcel"><rect x="138" y="25" width="44" height="35" rx="4" fill="#bd9451"/><path d="M160 25v35" stroke="#f5e0a8" stroke-width="5"/></g></svg><div class="controls"><button data-give-target="a" type="button">選甲</button><button data-give-target="b" type="button">選乙</button><button id="give-block" type="button">切換排他障礙</button><button id="give-send" type="button">交付物資</button><button id="give-reset" type="button">重新探索</button></div><p id="give-result" class="result" role="status"></p></div><p>無須操作也能理解：阻礙布施妨害施者與受者，不用宗教招牌決定誰可接受物資。</p>',
 '<p>選擇傳本與假設條件。圖只標記文本比較路徑，不是亡者去處或功德的物流圖。</p><div class="r83-workbench js-only"><div class="controls"><button data-dead-version="pali" type="button">巴利本</button><button data-dead-version="han" type="button">漢譯本</button></div><svg viewBox="0 0 320 125" width="100%" role="img" aria-label="文本四種比較條件"><rect x="8" y="8" width="304" height="32" rx="8" fill="#876e47"/><text x="160" y="29" text-anchor="middle" fill="#fff">為亡者布施的問題</text>'+[["unknown","未知"],["match","符合"],["other","他人"],["none","皆不符"]].map(([k,s],i)=>'<g data-dead-branch="'+k+'"><path d="M160 40L'+(42+i*79)+' 82" stroke="currentColor" stroke-width="3"/><rect x="'+(5+i*79)+'" y="82" width="74" height="35" rx="6" fill="#538775"/><text x="'+(42+i*79)+'" y="105" text-anchor="middle" font-size="13" fill="#fff">'+s+'</text></g>').join("")+'</svg><div class="controls"><button data-dead-case="unknown" type="button">現實未知</button><button data-dead-case="match" type="button">假設指定親人符合</button><button data-dead-case="other" type="button">假設其他人符合</button><button data-dead-case="none" type="button">假設都不符合</button><button id="dead-reset" type="button">回到未知</button></div><p id="dead-result" class="result" role="status"></p></div><p>無須操作也能理解：巴利稱長時無符合親族不可能；漢譯明作這個假設。兩本均不保證指定亡者受益，皆說施者施果不失。實際去處未知。</p>'
 ];

 games.push(
 '<p>這是現代觀察窗，不是模擬視障者。每次打開一個部位，插畫會放大該區，記錄該本經文的描述；可比較至少兩個局部，再回看全貌。</p><div class="story-stage" style="width:100%;max-width:720px">'+eleArt+'</div><div class="r83-workbench js-only"><div class="controls"><button type="button" data-ele-version="pali">巴利本</button><button type="button" data-ele-version="han">漢譯本</button></div><div class="controls">'+[["head","頭"],["ear","耳"],["trunk","鼻"],["body","身／背"],["leg","腿"],["tail","尾"]].map(([k,l])=>'<button type="button" data-ele-part="'+k+'">'+l+'</button>').join("")+'</div><p id="ele-window" role="status"></p><h4>本次局部記錄</h4><ul id="ele-notes" aria-live="polite"></ul><div class="controls"><button id="ele-declare" type="button">記下整體判斷</button><button id="ele-compare" type="button">比較已記錄的局部</button><button id="ele-full" type="button">回看全貌</button><button id="ele-reset" type="button">清除記錄重新探索</button></div><p class="result" id="ele-result" role="status"></p></div><p>無須操作也能理解：王把每個人接觸到的局部說成整頭象，眾人執著見解爭吵。巴利以不知利益與教法而爭，漢譯另明列四諦與和合。不能因此認為視障者較欠智慧或所有觀點都正確。</p>',
 '<p>現代理想化濃度示意：兩邊各 1 g 鹽，左邊固定 100 mL，右邊可增加水量。投入後再調水量，觀察濃度如何變化；不把數值換成業果。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 200" width="100%" role="img" aria-label="同量鹽的兩容器與右側水量調整"><rect x="22" y="32" width="115" height="140" rx="8" stroke="currentColor" stroke-width="2" fill="none"/><rect x="182" y="32" width="115" height="140" rx="8" stroke="currentColor" stroke-width="2" fill="none"/><rect id="salt-small-water" x="27" y="152" width="105" height="13" rx="5" fill="#bedde2"/><rect id="salt-large-water" x="187" y="35" width="105" height="130" rx="5" fill="#bedde2"/><g id="salt-grains" fill="#debe74"><circle cx="65" cy="18" r="6"/><circle cx="82" cy="18" r="6"/><circle cx="99" cy="18" r="6"/><circle cx="225" cy="18" r="6"/><circle cx="242" cy="18" r="6"/><circle cx="259" cy="18" r="6"/></g><text x="79" y="190" fill="currentColor" font-size="13" text-anchor="middle">固定水量</text><text x="239" y="190" fill="currentColor" font-size="13" text-anchor="middle">可調水量</text></svg><label for="salt-volume-input">右側水量：<output id="salt-volume">1000 mL</output></label><input id="salt-volume-input" type="range" min="100" max="1000" step="100" value="1000" style="display:block;width:100%;min-height:48px;accent-color:#b98b44"><div class="controls"><button id="salt-add" type="button">同時投入各 1 g 鹽</button><button id="salt-reset" type="button">重新探索</button></div><p class="result" id="salt-result" role="status"></p></div><p>無須操作也能理解：相同鹽量在少水與多水中的濃度不同。這個數學示意與經文以恆河比喻修習條件不是同一種證據；濃度沒有對應業果的公式。</p>',
 '<p>現代虛構社區：先把物資送到想支持的地方，再在另一個獨立場景試著派人搬運。甲有醒目的名牌但尚未學流程；乙名牌普通但已學流程。兩位都可以學習；不以外貌或名牌定能力。</p><div class="r83-workbench js-only"><h4>第一個問題：想支持哪個用途？</h4><svg viewBox="0 0 320 155" width="100%" role="img" aria-label="物資送往診所或讀書會"><path d="M160 58L71 113M160 58L249 113" stroke="currentColor" stroke-dasharray="5 4" stroke-width="2"/><rect x="16" y="88" width="110" height="53" rx="9" fill="#538775" opacity=".65"/><rect x="194" y="88" width="110" height="53" rx="9" fill="#9a8254" opacity=".65"/><text x="71" y="134" fill="currentColor" text-anchor="middle" font-size="13">診所</text><text x="249" y="134" fill="currentColor" text-anchor="middle" font-size="13">讀書會</text><g id="king-crate"><rect x="140" y="22" width="40" height="30" rx="4" fill="#d4a257"/><path d="M160 22v30" stroke="#f9e3ab" stroke-width="4"/></g></svg><div class="controls"><button data-king-gift="clinic" type="button">支持診所</button><button data-king-gift="reading" type="button">支持讀書會</button><button id="king-give" type="button">交付物資</button></div><p id="king-gift-result" class="result" role="status"></p><h4>第二個場景：誰能完成搬運流程？</h4><p>醒目名牌的甲：<span id="king-training-a"></span>。普通名牌的乙：<span id="king-training-b"></span>。</p><svg viewBox="0 0 320 105" width="100%" role="img" aria-label="搬運物資是否到達目的地"><rect x="20" y="45" width="280" height="22" rx="8" fill="#7b8c8b" opacity=".35"/><path d="M55 56h224" stroke="currentColor" stroke-dasharray="6 5"/><g id="king-delivery-crate"><rect x="81" y="30" width="46" height="32" rx="5" fill="#d4a257"/><path d="M104 30v32" stroke="#f9e3ab" stroke-width="4"/></g><text x="104" y="91" text-anchor="middle" font-size="13" fill="currentColor">原處</text><text x="216" y="91" text-anchor="middle" font-size="13" fill="currentColor">目的地</text></svg><div class="controls"><button data-king-role="a" type="button">派甲</button><button data-king-role="b" type="button">派乙</button><button id="king-train" type="button">讓所選志工學流程</button><button id="king-deliver" type="button">嘗試搬運</button><button id="king-reset" type="button">兩場景重新探索</button></div><p id="king-delivery-result" class="result" role="status">尚未搬運物資。</p></div><p>無須操作也能理解：布施對象的選擇與經文中的戒德及宗教果益是不同問題。搬運類比只呈現虛構流程能否完成，不證明任何現實人士的戒德或證悟。</p>'
 );
 games.push(...["<div class=\"story-subgrid\" aria-label=\"共同四類宗教性敘事\"><div class=\"story-subbox\" id=\"case1\"><h4>不善行 → 惡趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div><div class=\"story-subbox\" id=\"case2\"><h4>不善行 → 善趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div><div class=\"story-subbox\" id=\"case3\"><h4>善行 → 善趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div><div class=\"story-subbox\" id=\"case4\"><h4>善行 → 惡趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div></div><p class=\"small\">依MN136:8次序；MA171 T01.707a26–b05次序不同。並非實證死後觀測。</p><h4>社區送餐紀錄（現代虛構）</h4><p>甲依流程且準時，乙依流程但因道路封閉遲到，丙未依流程卻因距離短而準時，丁未依流程又因地址資訊不完整遲到。只看其中一筆，很容易把結果誤認為單一原因。</p><div class=\"r83-workbench js-only\"><div class=\"controls\"><button type=\"button\" data-kamma-case=\"a\">甲</button><button type=\"button\" data-kamma-case=\"b\">乙</button><button type=\"button\" data-kamma-case=\"c\">丙</button><button type=\"button\" data-kamma-case=\"d\">丁</button></div><p id=\"kamma-observation\" role=\"status\"></p><div class=\"controls\"><button type=\"button\" id=\"kamma-record\">放入紀錄板</button><button type=\"button\" id=\"kamma-remove\">移除這筆紀錄</button></div><ul id=\"kamma-notes\" aria-label=\"已記錄的案例\"></ul><h4>檢驗暫時假設</h4><div class=\"controls\"><button type=\"button\" data-kamma-draft=\"all-on\">依流程者都準時</button><button type=\"button\" data-kamma-draft=\"all-late\">未依流程者都遲到</button><button type=\"button\" id=\"kamma-reset\">重新探索</button></div><p class=\"result\" id=\"kamma-result\" role=\"status\"></p></div><p>虛構紀錄可否定上述全稱假設，不能推算真實送餐準時率或宗教果報。</p>","<h4>兩本共同的七組宗教性論述</h4><div class=\"story-subgrid\"><div class=\"story-subbox\"><h4>壽命長短</h4><p>殺害／不殺害</p><p class=\"small\">MN135:5–6；MA170 T01.705a03–16</p></div><div class=\"story-subbox\"><h4>疾病多少</h4><p>傷害／不傷害</p><p class=\"small\">MN135:7–8；MA170 T01.705a16–29</p></div><div class=\"story-subbox\"><h4>容貌差異</h4><p>易怒／不易怒</p><p class=\"small\">MN135:9–10；MA170 T01.705a29–b13</p></div><div class=\"story-subbox\"><h4>威勢大小</h4><p>嫉妒／不嫉妒</p><p class=\"small\">MN135:11–12；MA170 T01.705b13–26</p></div><div class=\"story-subbox\"><h4>財物多少</h4><p>慳惜不施／布施</p><p class=\"small\">MN135:13–14；MA170 T01.705c15–29</p></div><div class=\"story-subbox\"><h4>家世高低</h4><p>傲慢不敬／謙敬</p><p class=\"small\">MN135:15–16；MA170 T01.705b26–c14</p></div><div class=\"story-subbox\"><h4>智慧差異</h4><p>不請益／請益善惡與利益</p><p class=\"small\">MN135:17–18；MA170 T01.705c29–706a20</p></div></div><p>按巴利次序排列；漢譯第五、第六組次序不同。宗教性結果不能用於評判現實中的任何人。</p><h4>社區活動室（現代虛構）</h4><p>箱子擋住通道。你可請教使用助行器的來客及管理員，也可先將箱子移至指定收納處。實際可見的是通行條件改善，而非功德增加。</p><div class=\"r83-workbench js-only\"><svg viewBox=\"0 0 320 155\" width=\"100%\" role=\"img\" aria-label=\"活動室通道及收納區\"><rect x=\"25\" y=\"16\" width=\"145\" height=\"115\" rx=\"8\" fill=\"#507e89\" opacity=\".35\"/><rect x=\"191\" y=\"16\" width=\"104\" height=\"115\" rx=\"8\" fill=\"#b69560\" opacity=\".35\"/><path d=\"M97 24V123\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><g id=\"life-box\"><rect x=\"82\" y=\"53\" width=\"58\" height=\"40\" rx=\"5\" fill=\"#b98746\" stroke=\"currentColor\"/><path d=\"M111 53V93\" stroke=\"#ffecb4\" stroke-width=\"3\"/></g><text x=\"97\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\">通道</text><text x=\"243\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\">收納區</text></svg><div class=\"controls\"><button type=\"button\" data-life-ask=\"visitor\">詢問來客</button><button type=\"button\" data-life-ask=\"manager\">詢問管理員</button></div><ul id=\"life-advice\" aria-label=\"已取得的意見\"></ul><div class=\"controls\"><button id=\"life-move\" type=\"button\">移箱至收納區</button><button id=\"life-return\" type=\"button\">放回原處比較</button><button id=\"life-reset\" type=\"button\">重新探索</button></div><p id=\"life-result\" class=\"result\" role=\"status\"></p></div><p>不需操作即可理解：詢問當事人、了解場地、改善可及性。不能從某人是否有障礙推斷其過去行為。</p><p><a href=\"#four\">回看大業分別經：為何不從結果倒推唯一原因？</a></p>"]);
 games.push("<p>現代虛構：一張未查證的指責訊息已送給甲。你可以再送給乙、丙，也可以停住，向已收到的人送出更正。傳送紀錄不會因更正而消失。這不是經中人物或犯罪的模擬。</p><div class=\"r83-workbench js-only\"><svg viewBox=\"0 0 320 190\" width=\"100%\" role=\"img\" aria-label=\"訊息轉送路線及更正狀態\"><rect x=\"97\" y=\"8\" width=\"126\" height=\"32\" rx=\"6\" fill=\"#a77b45\"/><text x=\"160\" y=\"29\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"13\">原始指責訊息</text><g id=\"ang-gate\" opacity=\"0\"><rect x=\"120\" y=\"45\" width=\"80\" height=\"28\" rx=\"5\" fill=\"#445e50\"/><text x=\"160\" y=\"64\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"13\">停止轉送</text></g><path data-ang-line=\"a\" d=\"M160 40L55 106\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-dasharray=\"6 4\"/><rect x=\"12\" y=\"105\" width=\"86\" height=\"56\" rx=\"8\" fill=\"#58776b\" opacity=\".35\" stroke=\"currentColor\"/><text x=\"55\" y=\"122\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\">甲</text><text data-ang-label=\"a\" x=\"55\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">未收到</text><circle data-ang-fix=\"a\" cx=\"55\" cy=\"174\" r=\"7\" fill=\"#538775\" stroke=\"currentColor\" opacity=\"0\"/><path data-ang-line=\"b\" d=\"M160 40L160 106\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-dasharray=\"6 4\"/><rect x=\"117\" y=\"105\" width=\"86\" height=\"56\" rx=\"8\" fill=\"#58776b\" opacity=\".35\" stroke=\"currentColor\"/><text x=\"160\" y=\"122\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\">乙</text><text data-ang-label=\"b\" x=\"160\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">未收到</text><circle data-ang-fix=\"b\" cx=\"160\" cy=\"174\" r=\"7\" fill=\"#538775\" stroke=\"currentColor\" opacity=\"0\"/><path data-ang-line=\"c\" d=\"M160 40L265 106\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-dasharray=\"6 4\"/><rect x=\"222\" y=\"105\" width=\"86\" height=\"56\" rx=\"8\" fill=\"#58776b\" opacity=\".35\" stroke=\"currentColor\"/><text x=\"265\" y=\"122\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\">丙</text><text data-ang-label=\"c\" x=\"265\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">未收到</text><circle data-ang-fix=\"c\" cx=\"265\" cy=\"174\" r=\"7\" fill=\"#538775\" stroke=\"currentColor\" opacity=\"0\"/></svg><div class=\"controls\" role=\"group\" aria-label=\"選擇訊息收件人\"><button type=\"button\" data-ang-target=\"a\" aria-pressed=\"true\">甲</button><button type=\"button\" data-ang-target=\"b\" aria-pressed=\"false\">乙</button><button type=\"button\" data-ang-target=\"c\" aria-pressed=\"false\">丙</button></div><div class=\"controls\"><button type=\"button\" id=\"ang-forward\">轉送所選收件人</button><button type=\"button\" id=\"ang-stop\">停止繼續轉送</button><button type=\"button\" id=\"ang-correct\">向所選收件人更正</button><button type=\"button\" id=\"ang-reset\">重新探索</button></div><p id=\"ang-result\" class=\"result\" role=\"status\"></p><ul id=\"ang-log\" aria-label=\"本次轉送及更正紀錄\"></ul></div><p>不操作也能理解：甲已收到訊息，停止後乙丙不再收到新訊息；如果先轉送乙再停止，乙的舊紀錄仍存在。更正可送給已收到的人，但不能保證他們改變想法，也不能消除已經造成的傷害。</p>");
 const pages={index:"",merit:"",research:""};
 for(let i=0;i<continuationClaims.length;i++){
  const c=continuationClaims[i],p=projectQualifiedClaim(c,continuationWitnesses),[id,source,link,page]=route[i],w=continuationWitnesses.filter(x=>c.witnessIds.includes(x.id));
  pages[page]+='<section id="'+id+'" class="chapter theme-storybook"><div class="container"><h2>'+esc(p.statement)+'</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><h3>兩本原典有哪些差別？</h3><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p><p class="small">'+w.map(x=>esc(x.locator)).join("；")+'</p></div><div class="play"><h3>動手探索｜現代示意</h3>'+games[i]+'</div><div id="'+source+'" class="source-door"><a class="button secondary" href="./history-research.html#'+link+'">原典、異文與證據界線</a></div></div></section>';
  pages.research+='<section id="'+link+'" class="research-sec wide"><div class="container"><h2>'+esc(c.statement)+'</h2><p><a class="button secondary" href="./'+page+'.html#'+id+'">返回故事與操作</a></p>'+renderQualifiedClaim(c,continuationWitnesses)+(c.id==="C00-015-R9-01"?"<aside id=\"angulimala-other-witnesses\" data-scope=\"PENDING\" class=\"note\"><h3>其他早期平行材料：不增計獨立傳承</h3><p>下列四本已取得CBETA指定電子版並檢讀相關段落，未完成獨立部派歸屬、版本依存及全部異文校勘，僅列研究對讀。固定版本 CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；不據此把單本情節升格為共同教法。</p><ul><li><a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0100_p0378b17\">《別譯雜阿含》第16經</a>｜T02 no.100, 378b17–379a22；指定段檢讀：住／不住問答、出家、阿羅漢與無害偈；部派歸屬及依存待核。<p class=\"small\">blob f15b55f502b2f7ffe6495e49552349a0e2c6eb85</p></li><li><a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0118_p0509a23\">《佛說鴦掘摩經》</a>｜T02 no.118, 509a23–510b05；指定段檢讀：出家、王、難產與受傷情節；和巴利的話語及事件順序有異，傳承歸屬待核。<p class=\"small\">blob 58d2b541c5f5c91d7dff0211b9f570adb69ec28c</p></li><li><a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0119_p0510c23\">《佛說鴦崛髻經》</a>｜T02 no.119, 510c23–512a18；指定段檢讀：住／不住、國王、婦人、受傷和偈；婦人段另以五戒說法，傳承歸屬待核。<p class=\"small\">blob 0fa24a190d16a1e6579daeef5c51781bba9db12b</p></li><li><a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0125_p0720a18\">《增壹阿含》EA38.6</a>｜T02 no.125, 720a18–721b22；指定段檢讀：止害、出家、國王、難產、受傷及解脫偈；部派歸屬及依存待核。<p class=\"small\">blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2</p></li></ul><p>梵文殘片 SHT 2、SF 19、SF 66 僅見平行索引，未實讀原件，保留待查。<a href=\"https://suttacentral.net/mn86\">平行經索引</a></p></aside>":"")+'</div></section>';
 }
 return {...pages,script:"("+installContinuation.toString()+")();\n"};
}

const vinayaRules={
  "id": "C11-006-R9-01",
  "scopeStatus": "CORE",
  "statement": "六個古代律藏傳承共有四類比丘重戒，不以身分、聲望或自稱證悟豁免。",
  "story": "想像你在展館翻開七本古代比丘戒本。它們並非同一版本：巴利、法藏、化地（兩本）、說一切、大眾、根本說一切有部。共同規範包括：一、未捨戒而行性交；二、符合重戒條件的盜取未給物；三、故意奪取人命或導致死亡的行為；四、未具殊勝證悟卻虛稱自己具備。第四條七本皆排除增上慢，即誤以為自己已證得；不能把有意欺誑與真誠誤判混為一談。四條結語皆為波羅夷及不共住或不應共事等相當表述。這是古代比丘律制的共同骨架，不是普通在家人的四條戒，也不是用於判定今日個案的法律。",
  "differences": "七本前兩條均有適用條件，盜取的王法處置列項不同（例如T1422b、T1436列輸金罪）；第三條若人、似人或人胎的措詞及因果要件並非逐字一致；第四條增上慢例外共同，詳釋仍須回到各部廣律。T1426另保存前三戒的制戒時地與人物敘事，不能由其他戒本推出同一歷史細節。化地部兩戒本是同傳承的不同見證，不算兩個獨立部派。",
  "limitations": "這是古代文本的規則比較，不對現實宗教師證悟、犯罪、懲罰或受戒資格作裁決；法律及人身安全依適用規範。研究只核指定戒本條文，不聲稱已對讀各部廣律的全部釋罪、例外或現行效力。",
  "witnessIds": [
    "E11-PM-pali",
    "E11-PM-dharm",
    "E11-PM-mahi-a",
    "E11-PM-mahi-b",
    "E11-PM-sarva",
    "E11-PM-maha",
    "E11-PM-mula"
  ]
};
const vinayaRuleWitnesses=[
  {
    "id": "E11-PM-pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "pali-bu-pm",
    "title": "《巴利比丘波羅提木叉》",
    "locator": "pli-tv-bu-pm:9.1、10.1–3、11.1–4、12.1–4",
    "version": "SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-bu-pm_root-pli-ms.json，blob 727da35672597c9668f3cfac5c545d9f37aaf694，2026-12-03實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-bu-pm",
    "support": "未捨學處而行性交，乃至畜生。；盜取未給物；以王依法處置盜賊的程度描述。；故意奪人命或促使死亡；原文有明確心意條件。；未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）。",
    "ruleNotes": [
      "未捨學處而行性交，乃至畜生。",
      "盜取未給物；以王依法處置盜賊的程度描述。",
      "故意奪人命或促使死亡；原文有明確心意條件。",
      "未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）。"
    ],
    "key": "pali"
  },
  {
    "id": "E11-PM-dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "dharm-bu-pm",
    "title": "《四分律比丘戒本》",
    "locator": "T22 no.1429, 1015c06–21",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1429.xml，blob a5cad2c962d545465e18e0c4b2e61bc9b1349631，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1429_p1015c06",
    "support": "不還戒而犯不淨行。；村落或閑靜處不與、盜心取；以王及大臣處置的程度描述。；故意斷人命、授與致死器物或勸死；本戒本條文著重故意及勸誘。；實無所知自稱得上人法；除增上慢；波羅夷、不共住。",
    "ruleNotes": [
      "不還戒而犯不淨行。",
      "村落或閑靜處不與、盜心取；以王及大臣處置的程度描述。",
      "故意斷人命、授與致死器物或勸死；本戒本條文著重故意及勸誘。",
      "實無所知自稱得上人法；除增上慢；波羅夷、不共住。"
    ],
    "key": "dharm"
  },
  {
    "id": "E11-PM-mahi-a",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "mahi-a-bu-pm",
    "title": "《彌沙塞五分戒本》",
    "locator": "T22 no.1422a, 195a08–20",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1422a.xml，blob 2087a0d94b2713fc4334b4eeddcb68e8ae97c76c，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1422a_p0195a08",
    "support": "同學戒法，戒羸不捨而行婬法。；聚落或空地，盜心不與取；以王或大臣處置描述。；人或似人；列多種致死方式，並明說因是死。；不知不見過人法而自稱知見；除增上慢；波羅夷、不共住。",
    "ruleNotes": [
      "同學戒法，戒羸不捨而行婬法。",
      "聚落或空地，盜心不與取；以王或大臣處置描述。",
      "人或似人；列多種致死方式，並明說因是死。",
      "不知不見過人法而自稱知見；除增上慢；波羅夷、不共住。"
    ],
    "key": "mahi-a"
  },
  {
    "id": "E11-PM-mahi-b",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "mahi-b-bu-pm",
    "title": "《五分戒本》",
    "locator": "T22 no.1422b, 200c20–201a06",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1422b.xml，blob 1222df1f65d4b7ebeab79d5bc3632088967a3884，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1422b_p0200c20",
    "support": "受具足戒、不還戒而行婬法。；不與取名盜物；另列輸金罪等王法後果。；人或似人；列致死行為並明說因是事死。；不知不見而自稱過人法；除增上慢；波羅夷、不應共事。",
    "ruleNotes": [
      "受具足戒、不還戒而行婬法。",
      "不與取名盜物；另列輸金罪等王法後果。",
      "人或似人；列致死行為並明說因是事死。",
      "不知不見而自稱過人法；除增上慢；波羅夷、不應共事。"
    ],
    "key": "mahi-b"
  },
  {
    "id": "E11-PM-sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "sarva-bu-pm",
    "title": "《十誦比丘波羅提木叉戒本》",
    "locator": "T23 no.1436, 471a04–21",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1436.xml，blob 8363125203f73a7f64e4fd28ff622371677134aa，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1436_p0471a04",
    "support": "入戒法中、不還戒而行婬法。；聚落或空地，不與取名盜物；另列輸金罪。；人或似人，故意奪命或致死；明說因是事死。；空無所有而自稱過人法；不應共事；除增上慢。",
    "ruleNotes": [
      "入戒法中、不還戒而行婬法。",
      "聚落或空地，不與取名盜物；另列輸金罪。",
      "人或似人，故意奪命或致死；明說因是事死。",
      "空無所有而自稱過人法；不應共事；除增上慢。"
    ],
    "key": "sarva"
  },
  {
    "id": "E11-PM-maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "maha-bu-pm",
    "title": "《摩訶僧祇律大比丘戒本》",
    "locator": "T22 no.1426, 549b27–549c24",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1426.xml，blob c10d164947c990fa5c9319f06d2eaaffab65b4e6，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1426_p0549b27",
    "support": "於和合僧中受具足戒、不還戒而行婬法；條間另有制戒敘事。；聚落或空地不與取隨盜物；王法描述後另附制戒敘事。；奪人命或促使死亡；明說因是死非餘者；另附制戒敘事。；未知未見自稱過人聖法；除增上慢；不共住。",
    "ruleNotes": [
      "於和合僧中受具足戒、不還戒而行婬法；條間另有制戒敘事。",
      "聚落或空地不與取隨盜物；王法描述後另附制戒敘事。",
      "奪人命或促使死亡；明說因是死非餘者；另附制戒敘事。",
      "未知未見自稱過人聖法；除增上慢；不共住。"
    ],
    "key": "maha"
  },
  {
    "id": "E11-PM-mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "mula-bu-pm",
    "title": "《根本說一切有部戒經》",
    "locator": "T24 no.1454, 501a08–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1454.xml，blob 48d3484b60ec9915346706a5b539fbd63d32cf49，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1454_p0501a08",
    "support": "同得學處、不捨學處而作不淨行。；聚落或空閑處他不與物以盜心取；王法描述。；此本明列人或人胎，故意斷命或勸死，彼因死者。；實不得殊勝證悟而自稱知見；除增上慢；波羅市迦、不應共住。",
    "ruleNotes": [
      "同得學處、不捨學處而作不淨行。",
      "聚落或空閑處他不與物以盜心取；王法描述。",
      "此本明列人或人胎，故意斷命或勸死，彼因死者。",
      "實不得殊勝證悟而自稱知見；除增上慢；波羅市迦、不應共住。"
    ],
    "key": "mula"
  }
];
const vinayaUposatha={
  "id": "C11-009-R9-01",
  "scopeStatus": "CORE",
  "statement": "布薩不是湊人頭：一人、二三人、四人有不同的共同作法骨架。",
  "story": "到了僧團定期誦戒或表明清淨的日子，某住處可能只有一位比丘。六本律文都有一人自行作法、二人或三人互相表明清淨等相向作法、四人進行誦戒或集體長淨的共同結構。巴利律依次記載四人、三人、二人與一人向佛陀提出如何作布薩的問題：人數不同，程序也不同。一人整備場地與座位，等待其他比丘；無人到來則自行決意。多部漢譯也記載整備或等待。巴利律及四分律另明說：若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數；不能因為一個傳話就當成一個到場者。",
  "differences": "巴利三人另有先告知眾人的程序，二人沒有該告知段；漢譯各本的文句、日期、整備物品、悔罪等不盡相同。十誦律對二至四人取與清淨另有規定；根有百一羯磨區別布薩欲淨與其他羯磨的與欲，四人不取欲淨、五人以上有因緣另有開許；五分另段比較集會人數與持清淨欲者。不能把這些開許拼成六律一致的全套程序。",
  "limitations": "本節只比較各本所列比丘布薩人數結構及指定缺席條文，不是對某地僧團實際儀式的效力認證。界域、參與者資格、清淨及悔過、時日、程序、缺席條件及其他羯磨另有規則。畫面只調整虛構的人數和到場狀態，不模擬宗教效力。",
  "witnessIds": [
    "E11-UP-pali",
    "E11-UP-dharm",
    "E11-UP-mahi-a",
    "E11-UP-sarva",
    "E11-UP-maha",
    "E11-UP-mula"
  ]
};
const vinayaUpWitnesses=[
  {
    "id": "E11-UP-pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "pali",
    "textKey": "pali-uposatha",
    "title": "《巴利律》布薩犍度",
    "locator": "Kd2:26.1–26.10",
    "version": "SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-kd/pli-tv-kd2_root-pli-ms.json，blob 82dc229964497c1fa32a14434f13b2d8b1ccac02，2026-12-03實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-kd2",
    "support": "整備場地、等待，未有人來則自行決意。；兩人互相表明清淨。；三人先告知後相向表明清淨。；四人可誦波羅提木叉。26.10 不許以缺席者傳達清淨把三人補成四人。",
    "ruleNotes": [
      "整備場地、等待，未有人來則自行決意。",
      "兩人互相表明清淨。",
      "三人先告知後相向表明清淨。",
      "四人可誦波羅提木叉。26.10 不許以缺席者傳達清淨把三人補成四人。"
    ]
  },
  {
    "id": "E11-UP-dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "dharm",
    "textKey": "dharm-uposatha",
    "title": "《四分律》卷36說戒揵度",
    "locator": "T22 no.1428, 821b14–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml，blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0821b14",
    "support": "掃灑、準備座具燈水；一人心念口言三說。；兩人相向三說。；三人各各相向三說。；四人或以上先白後說戒；三人不得受第四人欲清淨而白說戒。",
    "ruleNotes": [
      "掃灑、準備座具燈水；一人心念口言三說。",
      "兩人相向三說。",
      "三人各各相向三說。",
      "四人或以上先白後說戒；三人不得受第四人欲清淨而白說戒。"
    ]
  },
  {
    "id": "E11-UP-mahi-a",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "mahi-a",
    "textKey": "mahi-a-uposatha",
    "title": "《五分律》卷18布薩法",
    "locator": "T22 no.1421, 123b17–24；128a04–09",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml，blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0123b17",
    "support": "等待他人，無人來則心念口言受布薩。；相向說淨，三說。；相向說淨，三說。；四人或以上廣布薩；另段限制集會者與持清淨欲人數。",
    "ruleNotes": [
      "等待他人，無人來則心念口言受布薩。",
      "相向說淨，三說。",
      "相向說淨，三說。",
      "四人或以上廣布薩；另段限制集會者與持清淨欲人數。"
    ]
  },
  {
    "id": "E11-UP-sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "sarva",
    "textKey": "sarva-uposatha",
    "title": "《十誦律》卷22布薩法",
    "locator": "T23 no.1435, 159c12–160a15；160a27–160b08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml，blob 72c82cf81242c8ced0369d61a7a17786671d4e31，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0159c12",
    "support": "掃塔、整備，等待；未有人來則自行心念口言。；一處集三語作布薩，不誦戒本。；一處集三語作布薩，不誦戒本。；四人同處廣誦；二至四人不取與清淨，過四人另有病者條件。",
    "ruleNotes": [
      "掃塔、整備，等待；未有人來則自行心念口言。",
      "一處集三語作布薩，不誦戒本。",
      "一處集三語作布薩，不誦戒本。",
      "四人同處廣誦；二至四人不取與清淨，過四人另有病者條件。"
    ]
  },
  {
    "id": "E11-UP-maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "maha",
    "textKey": "maha-uposatha",
    "title": "《摩訶僧祇律》卷27四布薩",
    "locator": "T22 no.1425, 450b08–22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml，blob 88041d071b2c60e6705815f8dbed9b28a0c6728e，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0450b08",
    "support": "整備並待客；無人來自行受布薩，有罪另待如法除。；相向說淨；有罪先如法悔。；三人亦如是。；四人廣誦波羅提木叉。",
    "ruleNotes": [
      "整備並待客；無人來自行受布薩，有罪另待如法除。",
      "相向說淨；有罪先如法悔。",
      "三人亦如是。",
      "四人廣誦波羅提木叉。"
    ]
  },
  {
    "id": "E11-UP-mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "mula",
    "textKey": "mula-uposatha",
    "title": "《根本說一切有部百一羯磨》卷3",
    "locator": "T24 no.1453, 469a17–469b09",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml，blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0469a17",
    "support": "整備、觀望；無人來心念口言守持長淨。；對首更互作法。；更互作法。；滿四人如法長淨、不取欲淨；五人以上有因緣另有開許。",
    "ruleNotes": [
      "整備、觀望；無人來心念口言守持長淨。",
      "對首更互作法。",
      "更互作法。",
      "滿四人如法長淨、不取欲淨；五人以上有因緣另有開許。"
    ]
  }
];

function installVinaya(ruleWitnesses,upWitnesses){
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
}

function buildVinayaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="branches"')&&historyHtml.includes('id="vinaya-four-defeats"')&&historyHtml.includes('id="vinaya-uposatha-comparison"')&&["C11-006","C11-009"].every(id=>claims.some(c=>c.id===id))&&["E34","E40"].every(id=>evidence.some(e=>e.id===id)),"S11_REAL_VINAYA_ROUTE");
 const p=projectQualifiedClaim(vinayaRules,vinayaRuleWitnesses),u=projectQualifiedClaim(vinayaUposatha,vinayaUpWitnesses);
 const labels=["未捨戒而行性交","達重戒條件的盜取","故意奪人命或致死","虛稱殊勝證悟"];
 const opts=(ws,chosen)=>ws.map(w=>'<option value="'+esc(w.key)+'"'+(w.key===chosen?' selected':'')+'>'+esc(w.transmissionLabel+"｜"+(w.key==="mahi-a"?"戒本甲":w.key==="mahi-b"?"戒本乙":w.language))+'</option>').join("");
 const select=(id,label,ws,chosen)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts(ws,chosen)+'</select>';
 const summary=p=>'<div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><h4>版本不同的地方</h4><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p><p class="small">'+p.sources.map(w=>esc(w.locator)).join("；")+'</p></div>';
 const comparison='<div class="r83-workbench js-only"><p>選兩本戒本，將四條規則逐條搬上對讀桌。更換戒本會收起舊卡，避免把甲本的內容留在乙本名下。可取回最後一條。</p><div class="story-subgrid">'+select("vinaya-left","左邊的戒本",vinayaRuleWitnesses,"pali")+select("vinaya-right","右邊的戒本",vinayaRuleWitnesses,"dharm")+'</div><div class="controls">'+labels.map((x,i)=>'<button type="button" data-vin-rule="'+i+'">放上桌：'+esc(x)+'</button>').join("")+'</div><div class="story-subgrid"><p><strong id="vinaya-left-title"></strong> <a id="vinaya-left-link" href="'+vinayaRuleWitnesses[0].url+'">左本原典</a></p><p><strong id="vinaya-right-title"></strong> <a id="vinaya-right-link" href="'+vinayaRuleWitnesses[1].url+'">右本原典</a></p></div>'+labels.map((x,i)=>'<article data-vin-row="'+i+'" class="story-subbox" hidden><h4>'+esc(x)+'</h4><div class="story-subgrid"><p id="vinaya-l-'+i+'"></p><p id="vinaya-r-'+i+'"></p></div></article>').join("")+'<div class="controls"><button id="vinaya-undo" type="button">取回最後一條</button><button id="vinaya-reset" type="button">重新對讀</button></div><p class="result" id="vinaya-rule-result" role="status"></p></div><p>即使不操作也可直接理解：七戒本、六傳承共同四類重戒，化地部兩本不是兩個部派；條件細節要回到各本，不能將所有殺生、任何價值的取物、任何錯誤陳述一律當作同一重戒。</p>';
 const upSvg='<svg viewBox="0 0 320 185" width="100%" role="img" aria-label="四個座位及缺席通知的示意圖"><rect x="10" y="8" width="300" height="130" rx="12" stroke="currentColor" fill="none" stroke-dasharray="5 4"/><text x="160" y="29" text-anchor="middle" font-size="13" fill="currentColor">同一住處的到場座位</text>'+[1,2,3,4].map((i)=>{const x=45+(i-1)*76;return '<g data-up-seat="'+i+'" opacity=".2"><rect x="'+(x-28)+'" y="78" width="56" height="42" rx="9" fill="#b99a61"/><circle cx="'+x+'" cy="54" r="13" fill="#d2b587"/><path d="M'+(x-18)+' 91 Q'+(x-15)+' 66 '+x+' 68 Q'+(x+16)+' 66 '+(x+18)+' 91 Z" fill="#8b673e"/></g><text id="up-seat-text-'+i+'" x="'+x+'" y="132" font-size="12" fill="currentColor" text-anchor="middle">空席</text>'}).join("")+'<g id="up-note-icon" opacity="0"><rect x="86" y="149" width="148" height="28" rx="5" fill="#a77b45"/><text x="160" y="168" fill="#fff" font-size="12" text-anchor="middle">收到清淨訊息 ≠ 到場</text></g></svg>';
 const sim='<p>現代示意桌：從一人開始，增加同一住處的人數，觀察文本所列作法。當有四人時，讓第四人暫離並帶來一張清淨訊息；訊息不能變成一個到場者。這不是實際宗教儀式。</p><div class="r83-workbench js-only">'+select("uposatha-version","查看哪部律的規範？",vinayaUpWitnesses,"pali")+upSvg+'<div class="controls"><button type="button" id="up-add">增加一人到場</button><button type="button" id="up-remove">減少一人（另設情境）</button><button type="button" id="up-away">第四人暫離</button><button type="button" id="up-notice">收到缺席者的訊息</button><button type="button" id="up-return">第四人返回</button><button type="button" id="up-reset">重新探索</button></div><p class="result" id="up-actual" role="status"></p><p id="up-text" role="status"></p><p><a id="up-source" href="'+vinayaUpWitnesses[0].url+'">所選律文</a>：<span id="up-locator"></span></p></div><p>無需操作即可閱讀：一人自行作法；二三人相向；四人集體誦戒或長淨。四人之中一人缺席，不能把清淨傳達當作到場補人頭（巴利與四分明文）。其餘條件、罪責及不同律制須另核。</p>';
 const story='<section id="branches" class="chapter theme-storybook" data-station="11" tabindex="-1"><div class="container"><div class="kicker">第11站｜共同律制</div><h2>古代僧團怎麼約束自己？</h2><p>比較不同傳承的規則，不是比宗派誰優誰劣。先看嚴重違規的共同界線，再看看定期誦戒如何安排。</p><div id="vinaya-four-defeats"><h3>'+esc(p.statement)+'</h3>'+summary(p)+comparison+'<div class="source-door" id="s-six-vinaya"><a class="button secondary" href="./history-research.html#c11-006">七戒本正文、定位與異文</a></div></div><div id="vinaya-uposatha-comparison"><h3>'+esc(u.statement)+'</h3>'+summary(u)+sim+'<div class="source-door" id="s-vinaya-uposatha-comparison"><a class="button secondary" href="./history-research.html#c11-009">六傳承布薩原典與異文</a></div></div></div></section>';
 const read=(id,eid,anchor,claim,ws)=>'<section id="'+id+'" class="research-sec wide"><div class="container"><h2>'+esc(claim.statement)+'</h2><p><a class="button secondary" href="./history.html#'+anchor+'">返回故事與操作</a></p><div id="'+eid+'">'+renderQualifiedClaim(claim,ws)+'</div></div></section>';
 return {story,research:read("c11-006","e34","vinaya-four-defeats",vinayaRules,vinayaRuleWitnesses)+read("c11-009","e40","vinaya-uposatha-comparison",vinayaUposatha,vinayaUpWitnesses),script:"("+installVinaya.toString()+")("+JSON.stringify(vinayaRuleWitnesses)+","+JSON.stringify(vinayaUpWitnesses)+");\n"};
}

const tenClaim={
  "id": "C00-016-R9-01",
  "scopeStatus": "CORE",
  "statement": "十善業：清淨不靠外在動作取代身、語、意的行為。",
  "story": "淳陀向佛陀談起他尊敬的清淨方法：早上觸地、取牛糞、拿青草等，作了這些動作就被視為清淨。佛陀的回答並不是教人換一種更有效的儀式，而是指出：如果仍殺害、偷取、作不當性行為，仍故意說謊、挑撥離間、用粗惡語言傷人、說不合時宜及無益之言，仍貪求他人所有、懷抱害意或持經中所說的顛倒見，那麼觸地與否都不能使這些行為變成清淨。反過來，捨棄十種不善、實踐相對的善行，並不依賴是否做了這些清淨動作。《中部》41及《雜阿含》1042另保存婆羅門長者詢問死後不同去向、佛陀以善惡行為回答的平行經；巴利列完整三身、四語、三意，漢譯此經用首末省略，但《雜阿含》1039有完整條目。正見在這些古經中包含布施、善惡業報、此世彼世及修行者證知等宗教世界觀，不只是日常講道理。",
  "differences": "AN10.176:1–4與SA1039 T02.271b01–19有共同淳陀問答及觸地、牛糞、青草；巴利另列事火、禮日與入水，漢譯另述十五日齋法等細節。AN10.176:5–23、24–44及SA1039 T02.271b20–272a08完整列善惡行；二本對第三項古代保護關係、語言及正見細目有異。MN41:3–14與SA1042 T02.272c18–273a06的問答順序及詳略不同：前者同時問兩種去向並逐條詳釋，後者先問惡趣後問善趣、用首末省略。SA1043 T02.273a28起另有同題重複傳本、以如上修多羅廣說省略，不增加傳承數。此處不以後期大乘經典補早期缺文。",
  "limitations": "這是古代宗教倫理與業果敘事，不代表來世、禪定或證悟已被科學證明。正見的宗教性內容照錄其意，不將懷疑或要求證據描述為現代道德過錯；現代關係倫理的同意、不傷害等說明為明示改編，不冒稱古經逐字。互動僅觀察虛構物品的歸還與如實紀錄，並不計量人的善惡、清淨或功德。",
  "witnessIds": [
    "E00-AN10.176",
    "E00-SA1039",
    "E00-MN41",
    "E00-SA1042"
  ]
};
const tenWitnesses=[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-AN10.176",
    "textKey": "AN10.176",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN10.176〈淳陀經〉",
    "locator": "AN10.176:1–45",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an10/an10.176_root-pli-ms.json，blob 5b8f6c3f7dd01952890e2ffcb163eb1dff4ab6bc，2026-12-03實讀指定段",
    "url": "https://suttacentral.net/an10.176/pli/ms",
    "support": "淳陀詢問清淨；觸地、牛糞、青草等不能取代身語意行為；列完整十善及十不善業，含宗教性正見。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-SA1039",
    "textKey": "SA1039",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1039經",
    "locator": "T02 no.99, 271b01–272a09；271b20–c16不善，271c22–272a07善",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0271b01",
    "support": "淳陀問答，清淨儀式與身語意行為的區分，完整十項及宗教果報。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-MN41",
    "textKey": "MN41",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第41經〈娑羅村經〉",
    "locator": "MN41:3–14",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn41_root-pli-ms.json，blob 4a60e9e5520004872b352844434049768b8b910e，2026-12-03實讀指定段",
    "url": "https://suttacentral.net/mn41/pli/ms",
    "support": "婆羅門居士詢問不同去向；7–10與11–14分別列身三、語四、意三的不善與善。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-SA1042",
    "textKey": "SA1042",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1042經",
    "locator": "T02 no.99, 272c18–273a27；272c25–273a06善惡問答",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272c18",
    "support": "婆羅門長者先問地獄後問生天，十不善與十善以首末省略中間各項；其後另列修道及果證。不得把MN41的完整細釋冒稱此經逐條原文。"
  }
];
const tenRows=[
  [
    "身",
    "不殺生",
    "離殺生，對眾生存悲憫",
    "MN41:8.2／12.2；AN10.176:6.2／25.2；SA1039 271b20–23／271c23–24"
  ],
  [
    "身",
    "不偷盜",
    "他人未給的財物不取",
    "MN41:8.3／12.3；AN10.176:7.1／26.1；SA1039 271b23／271c24–25"
  ],
  [
    "身",
    "不邪淫",
    "離不當性行為；古代兩本列保護、婚約等關係",
    "MN41:8.4／12.4；AN10.176:8.1／27.1；SA1039 271b24–26／271c25–26"
  ],
  [
    "語",
    "不妄語",
    "知則說知，不知則說不知；不為自他或利益故意說謊",
    "MN41:9.2／13.2；AN10.176:10.2／29.2；SA1039 271b26–c01／271c26–27"
  ],
  [
    "語",
    "不兩舌",
    "不以傳話分裂他人，促成和合",
    "MN41:9.3／13.3；AN10.176:11.1／30.1；SA1039 271c01–03／271c27–28"
  ],
  [
    "語",
    "不惡口",
    "不以粗暴、辱罵言語傷人，採合宜的言語",
    "MN41:9.4／13.4；AN10.176:12.1／31.1；SA1039 271c03–07／271c28–29"
  ],
  [
    "語",
    "不綺語",
    "不說不合時宜、不實、無益之言，說真實合宜有益之話",
    "MN41:9.5／13.5；AN10.176:13.1／32.1–2；SA1039 271c07–08／271c29–272a01"
  ],
  [
    "意",
    "不貪欲",
    "不把他人所有想成自己應有",
    "MN41:10.2／14.2；AN10.176:14.2／34.2；SA1039 271c08–10／272a01–02"
  ],
  [
    "意",
    "不瞋恚",
    "不存願他人受害的意念",
    "MN41:10.3／14.3；AN10.176:15.1／35.1；SA1039 271c10–11／272a02–03"
  ],
  [
    "意",
    "正見",
    "古經此處列布施、善惡業果、此世彼世、父母、眾生及修行證知等宗教性見解",
    "MN41:10.4–5／14.4–5；AN10.176:16.1–2／36.1–2；SA1039 271c11–16／272a03–07"
  ]
];

function installTenDeeds(){
 const root=document.getElementById("ten");if(!root||!root.querySelector("#ten-return"))return;
 const q=s=>root.querySelector(s);
 let receipt=false,returned=false,account="";
 function paint(){
  q("#ten-receipt").setAttribute("opacity",receipt?"1":"0");
  q("#ten-bag").setAttribute("transform",returned?"translate(160 0)":"translate(0 0)");
  q("#ten-stamp").setAttribute("aria-pressed",String(receipt));
  q("#ten-return").disabled=returned;q("#ten-retrieve").disabled=!returned;
  q("#ten-record").textContent=account==="truth"?(returned?"如實紀錄：包包已交回服務台。":"如實紀錄：包包尚未交回服務台。"):account==="claim"?"錯誤紀錄：包包仍在活動室，卻寫成已歸還。":"尚未填寫物品紀錄。";
  q("#ten-result").textContent=(receipt?"有流程貼紙；":"無流程貼紙；")+(returned?"包包已在服務台。":"包包仍在原處。")+" "+(account==="claim"?"記錄與行為沒有可靠對應。":account==="truth"?"記錄依當時所見更新。":"尚未留下紀錄。")+" 貼紙不移動包包。";
 }
 q("#ten-stamp").addEventListener("click",()=>{receipt=!receipt;paint()});
 q("#ten-return").addEventListener("click",()=>{returned=true;account="";paint()});
 q("#ten-retrieve").addEventListener("click",()=>{returned=false;account="";paint()});
 q("#ten-claim").addEventListener("click",()=>{account=returned?"truth":"claim";paint()});
 q("#ten-truth").addEventListener("click",()=>{account="truth";paint()});
 q("#ten-reset").addEventListener("click",()=>{receipt=false;returned=false;account="";paint()});
 paint();
}

function buildTenDeeds({indexHtml}){
 need(indexHtml.includes('id="ten"')&&indexHtml.includes('id="source-6"')&&indexHtml.includes("第41經"),"FIRST_ACTUAL_TEN_ROUTE");
 const p=projectQualifiedClaim(tenClaim,tenWitnesses);
 const cards=["身","語","意"].map(group=>'<div class="story-subbox"><h3>'+group+'｜'+({"身":"身體的三個方向","語":"說話的四個方向","意":"心念的三個方向"}[group])+'</h3><ol>'+tenRows.filter(x=>x[0]===group).map(x=>'<li><strong>'+esc(x[1])+'</strong><p>'+esc(x[2])+'</p><p class="small">'+esc(x[3])+'</p></li>').join("")+'</ol></div>').join("");
 const game='<p>現代虛構：活動室找到一個別人的包包。完成例行流程、取得貼紙、歸還物品、填寫紀錄，分別會發生什麼？貼紙只是一個現代流程標記，不代表古代儀式或人的德行。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 165" width="100%" role="img" aria-label="包包的實際所在及例行流程貼紙"><rect x="16" y="35" width="128" height="100" rx="12" fill="#a78753" opacity=".35" stroke="currentColor"/><rect x="176" y="35" width="128" height="100" rx="12" fill="#5b8879" opacity=".35" stroke="currentColor"/><text x="80" y="26" text-anchor="middle" fill="currentColor" font-size="14">活動室</text><text x="240" y="26" text-anchor="middle" fill="currentColor" font-size="14">失物服務台</text><path d="M144 91h32" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/><g id="ten-bag"><rect x="49" y="71" width="62" height="47" rx="7" stroke="currentColor" fill="#b88848"/><path d="M64 72V61Q80 43 96 61V72" stroke="#7d5532" stroke-width="5" fill="none"/><rect x="73" y="86" width="14" height="10" rx="2" fill="#f4dcad"/></g><g id="ten-receipt" opacity="0"><rect x="23" y="142" width="114" height="21" rx="4" fill="#987b50"/><text x="80" y="157" font-size="11" fill="#fff" text-anchor="middle">流程貼紙已取得</text></g></svg><div class="controls"><button type="button" id="ten-stamp" aria-pressed="false">切換流程貼紙</button><button type="button" id="ten-return">把包包交回服務台</button><button type="button" id="ten-retrieve">撤回歸還（重看情境）</button></div><h4>填寫物品紀錄</h4><div class="controls"><button type="button" id="ten-claim">寫「已歸還」</button><button type="button" id="ten-truth">按現在所見如實寫</button><button type="button" id="ten-reset">重新探索</button></div><p id="ten-record" role="status"></p><p id="ten-result" class="result" role="status"></p></div><p>不操作也能理解：取得貼紙並不會移動包包；包包歸還後也需要如實留下紀錄。這個虛構示意不把外在流程等同於全部行為、功德或心念。</p>';
 const first='<section id="ten" class="chapter theme-storybook"><div class="container"><h2>只把手洗乾淨，就代表行為清淨了嗎？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><h3>不同傳本的細節</h3><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><div class="story-subgrid">'+cards+'</div><div class="play"><h3>動手探索｜包包與紀錄</h3>'+game+'</div><div id="source-6" class="source-door"><a class="button secondary" href="./history-research.html#ten-deeds-research">共同早期原典、十項定位與異文</a></div></div></section>';
 const research='<section id="ten-deeds-research" class="research-sec wide"><div class="container"><h2>十善與不善業｜巴利、漢譯原典對讀</h2><p><a class="button secondary" href="./index.html#ten">返回第一篇故事與操作</a></p>'+renderQualifiedClaim(tenClaim,tenWitnesses)+'<h3>十項行為的對讀定位</h3><div class="story-subgrid">'+cards+'</div><p>另見SA1043 T02.273a28–b07，同題傳本以如上修多羅廣說省略。此處只作同傳承比較，不另計家族。<a href="https://suttacentral.net/sa1043">SA1043 原典入口</a>。</p></div></section>';
 return {first,research,script:"("+installTenDeeds.toString()+")();\n"};
}


// R9 batch 131: bounded shared money rule; no modern case adjudication.
const moneyClaim={
  "id": "C11-008-R9-01",
  "scopeStatus": "CORE",
  "statement": "古代六傳承比丘律共同限制自己收取金銀及叫別人代取；代手不等於解除規範。",
  "story": "一位施主想把錢給比丘。自己拿錢、叫別人替自己拿錢、接受已為自己放置的錢，是不同的動作。六傳承的指定戒語都限制自己收取金銀類財物與使人收取，並列捨墮的相應條件。巴利律另敘述跋難陀的供餐因緣：孩子想吃原本為比丘預留的肉，家人給孩子吃了，隔天問比丘要用錢購買什麼，他卻索取那枚錢，引起施主批評。這段制戒故事是巴利版本，不是六本共有故事。古代律文中，交給他人處置與比丘指使他人為自己收取不能直接視作同一件事。",
  "differences": "巴利及四分、五分戒語也明列接受為自己存放、置地受或發心受。十誦戒本列自手取、使人取、教他取；根有律列自手捉或教他捉，並詳分指示與捉舉的犯相。僧祇廣律明文涉及貪著，另有病人使淨人畜而不貪著的條件。巴利指定段明列僧中捨與悔過、由在家人處理合宜物品且犯者不分享；四分列守園人或優婆塞及淨物處置，細節不可拼成一套共同程序。",
  "limitations": "只核比丘律所列金銀戒指定段，並非六部廣律全部釋罪、所有淨人規定、現代僧團財務或宗教裁決；古代貨幣不能直接等同所有電子支付、法人帳戶或公用財物。畫面為現代虛構示意，不判實際個案、不認證宗教儀式或捐款合法性。",
  "witnessIds": [
    "E11-MONEY-pali",
    "E11-MONEY-dharm",
    "E11-MONEY-mahi",
    "E11-MONEY-sarva",
    "E11-MONEY-maha",
    "E11-MONEY-mula"
  ]
};
const moneyWitnesses=[
  {
    "id": "E11-MONEY-pali",
    "key": "pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-pali",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "title": "比丘廣律第18捨墮戒 Rūpiyasikkhāpada",
    "locator": "pli-tv-bu-vb-np18:1.1–1.28.1、2.5–2.52、2.59.1–2.63",
    "version": "SuttaCentral Mahāsaṅgīti bilara-data；blob ee44cd469ef05a1572f56a96820fdd725fcc5997；2026-12-03 實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-bu-vb-np18",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自己取、使別人取、接受他人為自己放置的金銀貨幣；列僧中捨、悔過及指定處置。遺落物暫存以待物主另有不犯條件。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ]
  },
  {
    "id": "E11-MONEY-dharm",
    "key": "dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-dharm",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "title": "《四分律》卷8",
    "locator": "T22 no.1428, 619b23–619c10",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0619b23",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手捉錢、金銀、教人捉、置地受，列捨墮；另有守園人或信樂優婆塞、淨物及施物不返還的處置。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ]
  },
  {
    "id": "E11-MONEY-mahi",
    "key": "mahi",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-mahi",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "title": "《彌沙塞部和醯五分律》卷5 第30事",
    "locator": "T22 no.1421, 37a27–37b06（第30事回指前事）",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0037a27",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "難陀、跋難陀自捉金銀及錢、教人捉、人施亦受；戒語列自捉、使人捉、發心受，餘回指前一事。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ]
  },
  {
    "id": "E11-MONEY-sarva",
    "key": "sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-sarva",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "title": "《十誦比丘波羅提木叉戒本》",
    "locator": "T23 no.1436, 473b29–473c03",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1436.xml；blob 8363125203f73a7f64e4fd28ff622371677134aa；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1436_p0473b29",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手取金銀、使人取、教他取，列捨墮；相鄰條文另列以金銀買物及販賣。此次限定戒本，不以之代替廣律全部釋罪。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ]
  },
  {
    "id": "E11-MONEY-maha",
    "key": "maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-maha",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "title": "《摩訶僧祇律》卷10",
    "locator": "T22 no.1425, 311a07–09、311b10–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0311b10",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手捉生色、似色或使人捉舉，貪著者列捨墮；生色為金、似色為銀，並說市用物。病人得使淨人畜，莫貪著；不可略去條件。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ]
  },
  {
    "id": "E11-MONEY-mula",
    "key": "mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-mula",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "title": "《根本說一切有部毘奈耶》卷21 第18學處",
    "locator": "T23 no.1442, 740c05–740c22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1442.xml；blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1442_p0740c05",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手捉金銀錢等、教人捉列捨墮；另列十八類指示並區別教取與實際捉舉。完整捨悔流程回指前文，本次不宣稱已逐段校勘。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ]
  }
];

function installMoney(witnesses){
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
}
function buildMoneySection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-money-comparison"')&&historyHtml.includes('id="s-vinaya-money-comparison"')&&claims.some(c=>c.id==="C11-008")&&evidence.some(e=>e.id==="E39"),"S11_REAL_MONEY_ROUTE");
 const p=projectQualifiedClaim(moneyClaim,moneyWitnesses);
 const opts=moneyWitnesses.map(w=>'<option value="'+esc(w.key)+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const art='<svg viewBox="0 0 320 132" width="100%" role="img" aria-label="施主、比丘與代收人三處的錢幣位置示意"><g fill="none" stroke="currentColor">'+[10,110,210].map(x=>'<rect x="'+x+'" y="10" width="100" height="112" rx="8"/>').join("")+'</g><g fill="currentColor" font-size="13" text-anchor="middle"><text x="60" y="32">施主</text><text x="160" y="32">比丘</text><text x="260" y="32">代收人</text></g><g id="money-coin" transform="translate(0 0)"><circle cx="60" cy="78" r="20" fill="#caa260" stroke="currentColor"/><circle cx="60" cy="78" r="11" fill="none" stroke="#614b29" stroke-width="2"/></g></svg>';
 const notes='<details class="story-more"><summary>六個傳承的條文、差異及原典</summary><div class="story-subgrid">'+moneyWitnesses.map(w=>'<article class="story-subbox" id="money-source-'+esc(w.key)+'"><h4>'+esc(w.transmissionLabel)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("")+'</div></details>';
 const story='<div id="vinaya-money-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>現代虛構的財物路徑桌：把同一枚錢交給本人或請人代收，觀察物品到了哪裡，再切換律本核對。取回只代表撤回本桌的模擬，不代表現實中的違犯已消除。</p><div class="r83-workbench js-only"><label for="money-version">查看哪部律？</label><select id="money-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select>'+art+'<div class="controls"><button type="button" id="money-direct">交給比丘</button><button type="button" id="money-proxy">請他人代比丘收取</button><button type="button" id="money-undo">撤回本次示意</button><button type="button" id="money-reset">重新探索</button></div><p id="money-place" class="result" role="status"></p><p id="money-interpretation" role="status"></p><p id="money-note"></p><p><a id="money-link" href="'+esc(moneyWitnesses[0].url)+'">所選律文</a>：<span id="money-locator"></span></p></div>'+notes+'<div class="source-door" id="s-vinaya-money-comparison"><a class="button secondary" href="./history-research.html#c11-008">六傳承金銀戒原典與異文</a></div></div>';
 const research='<section id="c11-008" class="research-sec wide"><div class="container"><h2>'+esc(p.statement)+'</h2><p><a class="button secondary" href="./history.html#vinaya-money-comparison">返回故事與操作</a></p><div id="e39">'+renderQualifiedClaim(moneyClaim,moneyWitnesses)+'</div></div></section>';
 return {story,research,script:"("+installMoney.toString()+")("+JSON.stringify(moneyWitnesses)+");\n"};
}


// R9 batch 132: shared jurisdiction of communal acts, separate version-specific rules.
const simaClaim={
  "id": "C11-011-R9-01",
  "scopeStatus": "CORE",
  "statement": "六個古代律藏傳承以界域組織僧團共同作法；改界、相涉與交通有各本規定。",
  "story": "兩個住處想共同誦戒，必須知道在哪個範圍內集會。古代律文有界相、共同誦戒、作法或解除界域的規範，不只是畫一條地理線。巴利、四分、五分、十誦與根有指定段均處理舊界解除、改界或新舊界相涉；大眾部指定段則明記避難而轉移時先捨先界，再另作共同布薩界。巴利版本另敘述界域太大，部分比丘直到誦戒時或誦完才到，有人途中住宿；跨河時又有人及衣鉢遭水漂流。這是巴利本的制訂背景，不冒稱每本都有同樣故事。",
  "differences": "巴利與五分列三由旬；十誦已作法界列一至十拘盧舍，而未作法的空處另列方一拘盧舍；根有百一羯磨列兩瑜膳那半。四分所核段未列共同的三由旬上限，另有不失衣界的常橋條件。巴利跨河界列常船或常橋；五分禁止把河湖海結作界並列水中自然界；大眾部記河水、河洲三處或五處作法及避難界；根有另列不得相涉、重結及圍界例外。這些不能合併為一套統一作法。",
  "limitations": "限各本指定律文及根有羯磨文獻，不是全部律制、法律地籍、產權、現代受戒或羯磨效力認證。古代長度不作固定現代換算；交通例外不作實際涉水安全建議。地圖為現代虛構平面示意，只展示圖層、相涉及比較證據，不施作宗教儀式。",
  "witnessIds": [
    "E11-SIMA-pali",
    "E11-SIMA-dharm",
    "E11-SIMA-mahi",
    "E11-SIMA-sarva",
    "E11-SIMA-maha",
    "E11-SIMA-mula"
  ]
};
const simaWitnesses=[
  {
    "id": "E11-SIMA-pali",
    "key": "pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-pali",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "title": "巴利律 布薩犍度 Kd2",
    "locator": "pli-tv-kd2:6.1–2、7.1–2、12.5–6、13.1–2",
    "version": "SuttaCentral Mahāsaṅgīti bilara-data；blob 82dc229964497c1fa32a14434f13b2d8b1ccac02；2026-12-03 實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-kd2",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "共同住處、共同布薩，以界相及僧團作法界定；界量至三由旬；跨河須有常船或常橋；解除程序與禁止後界相涉、覆蓋明列。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ]
  },
  {
    "id": "E11-SIMA-dharm",
    "key": "dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-dharm",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "title": "《四分律》卷35",
    "locator": "T22 no.1428, 819b03–29、819c14–23、820a18–29、820b01–12",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0819b03",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四方界相、一住處一說戒；欲改廣狹先解前界，合二住處亦各先解。820a22–25 是不失衣界的隔急流河常橋條件，不等於巴利共同住處跨河條件。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ]
  },
  {
    "id": "E11-SIMA-mahi",
    "key": "mahi",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-mahi",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "title": "《彌沙塞部和醯五分律》卷18",
    "locator": "T22 no.1421, 124a01–19",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0124a01",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "界量至三由旬；不唱四方界相、兩界相入等不成。二住處欲共同布薩等先各解本界，再共結。河湖海不得結作界，水中另列自然界條件。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ]
  },
  {
    "id": "E11-SIMA-sarva",
    "key": "sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-sarva",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "title": "《十誦律》卷22",
    "locator": "T23 no.1435, 158b07–17、159a08–22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0158b07",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "一至十拘盧舍，唱四方界相，作共住一布薩界；欲縮廣先捨本界。未結界的聚落及空處另有規定；空處方一拘盧舍。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ]
  },
  {
    "id": "E11-SIMA-maha",
    "key": "maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-maha",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "title": "《摩訶僧祇律》大正藏卷8",
    "locator": "T22 no.1425, 295b12–27、296a16–296b07",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0295b12",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "河水三處、河中有洲五處作羯磨。避難可在指定三由旬內另設共同布薩界，繼續移動先捨先界；突發危難有另條。此非一般新舊界相涉規則的完整核證。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ]
  },
  {
    "id": "E11-SIMA-mula",
    "key": "mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-mula",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "title": "《根本說一切有部百一羯磨》",
    "locator": "T24 no.1453, 467a17–467b28、467c01–28、468a01–13",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml；blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0467a17",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "以界標作同住長淨界，另列解大界及小界場程序；兩瑜膳那半；未解前界不得重結、不得相涉入，圍界有指定例外。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ]
  }
];

function installSima(witnesses){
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
}
function buildSimaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-sima-comparison"')&&historyHtml.includes('id="s-vinaya-sima"')&&claims.some(c=>c.id==="C11-011")&&evidence.some(e=>e.id==="E45"),"S11_REAL_SIMA_ROUTE");
 const p=projectQualifiedClaim(simaClaim,simaWitnesses);
 const opts=simaWitnesses.map(w=>'<option value="'+esc(w.key)+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const art='<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="舊界與候選新界的平面相涉示意"><g id="sima-old" opacity="1"><rect x="12" y="24" width="130" height="125" rx="9" fill="#688c6d" fill-opacity=".25" stroke="currentColor" stroke-width="2"/><text x="22" y="45" font-size="13" fill="currentColor">舊界圖層</text><path d="M34 94 L58 75 L82 94 M40 94 H76 V121 H40Z" fill="#b99a61" stroke="currentColor"/></g><g id="sima-new" transform="translate(0 0)"><rect x="174" y="24" width="130" height="125" rx="9" fill="#c69b59" fill-opacity=".22" stroke="currentColor" stroke-width="2" stroke-dasharray="7 4"/><text x="210" y="45" font-size="13" fill="currentColor">候選新界</text><path d="M220 94 L244 75 L268 94 M226 94 H262 V121 H226Z" fill="#b99a61" stroke="currentColor"/></g><g id="sima-overlap" opacity="0"><rect x="86" y="24" width="56" height="125" fill="#c35d42" fill-opacity=".45" stroke="#ac462e" stroke-width="2"/><text x="114" y="163" font-size="12" text-anchor="middle" fill="currentColor">相涉區</text></g></svg>';
 const notes='<details class="story-more"><summary>六傳承原典與不同的界域條件</summary><div class="story-subgrid">'+simaWitnesses.map(w=>'<article class="story-subbox" id="sima-source-'+esc(w.key)+'"><h4>'+esc(w.transmissionLabel)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("")+'</div></details>';
 const story='<div id="vinaya-sima-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>現代虛構的界域工作桌：把候選圖層移近或移遠，暫收舊圖層或恢復，觀察相涉區與各傳本規定。收起圖層不是施行古代解界。</p><div class="r83-workbench js-only"><label for="sima-version">查看哪部律？</label><select id="sima-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select>'+art+'<div class="controls"><button id="sima-shift" type="button">將候選新界移近</button><button id="sima-separate" type="button">移回分離位置</button><button id="sima-remove" type="button">暫收舊界圖層</button><button id="sima-restore" type="button">恢復舊界圖層</button><button id="sima-reset" type="button">重新探索</button></div><p id="sima-result" class="result" role="status"></p><p id="sima-note"></p><p><a id="sima-link" href="'+esc(simaWitnesses[0].url)+'">所選律文</a>：<span id="sima-locator"></span></p></div>'+notes+'<div class="source-door" id="s-vinaya-sima"><a class="button secondary" href="./history-research.html#c11-011">六傳承結界原典與異文</a></div></div>';
 const research='<section id="c11-011" class="research-sec wide"><div class="container"><h2>'+esc(p.statement)+'</h2><p><a class="button secondary" href="./history.html#vinaya-sima-comparison">返回故事與操作</a></p><div id="e45">'+renderQualifiedClaim(simaClaim,simaWitnesses)+'</div></div></section>';
 return {story,research,script:"("+installSima.toString()+")("+JSON.stringify(simaWitnesses)+");\n"};
}



// R9 batch 134: five quorum tables and a separately bounded partial sixth witness.
const quorumClaim={
  "id": "C11-010-R9-01",
  "scopeStatus": "CORE",
  "statement": "五個早期律藏傳承的指定總表共同保存四、五、十、二十人作法的定數骨架；受具與出罪另有條件，不是點到幾個人就一定依法。",
  "story": "古代僧團需要共同決議某些事情，律中稱為羯磨。四個人到了，並不表示任何事情都能決議。五部指定總表都分列四、五、十、二十人的僧眾；例如中地受具足戒與解除特定僧殘處分（出罪）的定數不同，邊地受具另有條件。巴利、四分及五分所查段落也不允許用不具該作法資格的人補數；僧祇總表後另列人現前、依法、和合等條件。",
  "differences": "巴利、四分及根有指定總表把自恣、受具、出罪列為四人作法的排除項。五分律卷24列受戒及出罪，未在該條款單列自恣，不能因此認定所有自恣程序有效。僧祇另列受自恣、輸那邊地受具、一切尼薩耆為五眾作法，不能套用到其他律本。十誦律卷55另核得邊地持律第五及有十人而只取五人的局部問答，不算第六份總表。",
  "limitations": "限所查共同骨架及各本明列事項，並非六部全律、完整羯磨程序校勘。中地與邊地為古代律文概念，不等於現代中國與其他國家；人數桌不能認定任何人的現代資格、受戒有效性或宗教法效力。不計入席位為明示的虛構假設。",
  "witnessIds": [
    "E11-QUORUM-pali",
    "E11-QUORUM-dharm",
    "E11-QUORUM-mahi",
    "E11-QUORUM-maha",
    "E11-QUORUM-mula"
  ]
};
const quorumWitnesses=[
  {
    "id": "E11-QUORUM-pali",
    "key": "pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Kd9",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "title": "《巴利律》瞻波犍度 Kd9",
    "locator": "Kd9:4.1.1–10、4.2.1–48",
    "version": "SuttaCentral bilara-data published root-pli-ms；blob 774537dc26f65ebebc6ee14016af2fe870aaf2b2；2026-12-03 實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-kd9/pli/ms",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四人排除受具、自恣、出罪；五人排除中地受具、出罪；十人排除出罪；二十及以上。4.2 另列不能充足定數的身分及情形，包括該羯磨所作對象。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": null
    }
  },
  {
    "id": "E11-QUORUM-dharm",
    "key": "dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-44",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "title": "《四分律》卷44・瞻波揵度",
    "locator": "T22.886a22–b08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0886a22",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四人除自恣、受大戒、出罪；五人在中地除受大戒、出罪；十人除出罪；二十及以上。缺一人或以不符資格者補數，非如法羯磨。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": null
    }
  },
  {
    "id": "E11-QUORUM-mahi",
    "key": "mahi",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-24",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "title": "《彌沙塞部和醯五分律》卷24",
    "locator": "T22.162c13–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0162c13",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四、五、十、二十、無量比丘僧。四人除受戒、出罪，未單列自恣，不能由省略核定其全部程序。五人於中地除受戒、出罪，於邊國除出罪；十人除出罪；二十人一切羯磨。第四人不合法定資格時不成，另區分異議是否成立。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": null,
      "restore": 20,
      "forfeit": null
    }
  },
  {
    "id": "E11-QUORUM-maha",
    "key": "maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-24",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "title": "《摩訶僧祇律》卷24",
    "locator": "T22.422b03–14、b20–22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0422b03",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四眾列布薩等；五眾列受自恣、輸那邊地受具足、一切尼薩耆；十眾列比丘及比丘尼受具足，二十眾列阿浮呵那（出罪）。另列人現前、依法、和合等條件，不外推所有尼律程序。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": 5
    }
  },
  {
    "id": "E11-QUORUM-mula",
    "key": "mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1453-quorum",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "title": "《根本說一切有部百一羯磨》",
    "locator": "T24.468b12–19",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml；blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0468b12",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四人除隨意（自恣）、近圓（受具）、二十眾出罪；五人除中地近圓、出罪；十人除出罪；二十及以上可秉一切羯磨。此為該傳承律藏羯磨文本指定總表。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": null
    }
  }
];
const quorumActions=[
  {
    "key": "center",
    "label": "中地受具足戒"
  },
  {
    "key": "border",
    "label": "邊地受具足戒"
  },
  {
    "key": "invite",
    "label": "僧眾自恣作法"
  },
  {
    "key": "restore",
    "label": "出罪（特定僧殘處分）"
  },
  {
    "key": "forfeit",
    "label": "尼薩耆（捨墮）"
  }
];
const quorumPartial={
  "title": "《十誦律》卷55・優波離問雜事",
  "locator": "T23.405a22–24",
  "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0405a22",
  "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 實讀指定正文",
  "support": "此段明說邊地以持律者為第五可受具；另問有十人而只取五人，答仍名受具、與受具者得罪。區分受具結果與主持者責任，不與其他本合成共同效力判準。此部完整定數總表待查。"
};
function installQuorum(witnesses,actions){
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
}
function buildQuorumSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-quorum-comparison"')&&historyHtml.includes('id="s-vinaya-quorum"')&&claims.some(c=>c.id==="C11-010")&&evidence.some(e=>e.id==="E41"),"S11_REAL_QUORUM_ROUTE");
 const p=projectQualifiedClaim(quorumClaim,quorumWitnesses);
 const opts=quorumWitnesses.map(w=>'<option value="'+esc(w.key)+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const acts=quorumActions.map(a=>'<option value="'+esc(a.key)+'">'+esc(a.label)+'</option>').join("");
 const art='<svg viewBox="0 0 320 160" width="100%" role="img" aria-label="二十個假設會議席位；綠色表示可計入，橙色虛線為假設不計入，淡色為空位">'+Array.from({length:20},(_,i)=>{const x=32+(i%5)*64,y=20+Math.floor(i/5)*40;return '<g data-quorum-seat="'+(i+1)+'" data-state="empty" opacity=".35"><circle cx="'+x+'" cy="'+y+'" r="17" stroke="currentColor" stroke-width="1.5" fill="none"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="12" fill="currentColor">'+(i+1)+'</text></g>'}).join("")+'</svg>';
 const presets=[4,5,10,20].map(n=>'<button type="button" data-quorum-count="'+n+'">'+n+' 人</button>').join("");
 const partial='<aside id="quorum-sarva-partial" data-scope="PENDING" class="story-subbox"><h4>第六傳承：局部已核，總表待查</h4><p>'+esc(quorumPartial.support)+'</p><p><a href="'+esc(quorumPartial.url)+'">'+esc(quorumPartial.title)+'｜'+esc(quorumPartial.locator)+'</a></p><p class="small">'+esc(quorumPartial.version)+'；古代律文定位與自撰摘要。</p></aside>';
 const summary='<details class="story-more"><summary>五個總表的各本原典、定數與差異</summary><div class="story-subgrid">'+quorumWitnesses.map(w=>'<article class="story-subbox"><h4>'+esc(w.transmissionLabel)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("")+'</div>'+partial+'</details>';
 const story='<div id="vinaya-quorum-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>現代虛構的會議席位桌：加入或移除席位，假設其中一席不能計入定數，切換傳本及作法，觀察門檻如何改變。這不是古代法式。</p><div class="r83-workbench js-only"><label for="quorum-version">哪一部律？</label><select id="quorum-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select><label for="quorum-act">哪一項作法？</label><select id="quorum-act" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+acts+'</select>'+art+'<div class="controls" role="group" aria-label="設定在場人數">'+presets+'<button type="button" id="quorum-add">加入一席</button><button type="button" id="quorum-remove">移除最後一席</button><button type="button" id="quorum-exclude" aria-pressed="false">假設最後一席不計入</button><button type="button" id="quorum-reset">重新探索</button></div><p id="quorum-count" role="status"></p><p id="quorum-result" class="result" role="status"></p><p id="quorum-note"></p><p><a id="quorum-link" href="'+esc(quorumWitnesses[0].url)+'">所選律文</a>：<span id="quorum-locator"></span></p></div>'+summary+'<div id="s-vinaya-quorum" class="source-door"><a class="button secondary" href="./history-research.html#c11-010">羯磨五個總表、原典及局部見證</a></div></div>';
 const research='<section id="c11-010" class="research-sec wide"><div class="container"><h2>'+esc(p.statement)+'</h2><p><a class="button secondary" href="./history.html#vinaya-quorum-comparison">返回故事與操作</a></p><div id="e41">'+renderQualifiedClaim(quorumClaim,quorumWitnesses)+'</div>'+partial+'</div></section>';
 return {story,research,script:"("+installQuorum.toString()+")("+JSON.stringify(quorumWitnesses)+","+JSON.stringify(quorumActions)+");\n"};
}


// R9 batch 136: bounded DN1 / DA21 early parallel; T0021 checked but family unresolved.
const brahmaClaim={
  "id": "C00-017-R9-01",
  "scopeStatus": "CORE",
  "statement": "先到、先想到，不等於創造了後來者：兩個早期傳承以梵天故事呈現受限經驗如何形成一分常見。",
  "story": "兩個早期經典以古代宗教宇宙觀敘述：世界重新形成時，一個眾生因壽命或福報等條件終了，先到空的梵天住處。他獨自生活，希望其他眾生也來。後來其他眾生也因自身條件終了而來。他說：「我先在這裡，後來的人是我創造的。」後來者也因為看到他先在，認定自己由他所造。再有眾生死後生於人間，出家修定，憶起先前在梵天的生活，於是認定大梵永恆不變、自己等眾生則無常。經中將此列為半常半無常的見解之一，而非最後的解脫知見。經末再以細網捕魚比喻執在各類見解，指出應如實知六觸的生起、消失、滋味、過患及出離。",
  "differences": "DN 1 明說先來者久居而不樂、焦慮，並明說後來修行者只憶得那段前生、不能憶及更早；《梵動經》說先來者生愛著及願望，修行者憶起本生，但該段沒有逐字明說不能憶及更早，不把巴利細節套入漢譯。巴利說壽命或福報耗盡，漢譯列福、命、行盡。兩本皆保存先後到達、造物推論、半常半無常見及細網譬喻。",
  "limitations": "此為古代經典宗教敘事的共同內容，不是證明梵天、宿命記憶、世界成壞或宇宙起源已經科學驗證，也不是對其他宗教的真偽裁決。現代因果判斷示意為自撰虛構情境；不以此代替經中離著與出離的修行目標。本批僅核這一見解及相關結語，未將全部六十二見逐一准入。",
  "witnessIds": [
    "E00-BRAHMA-DN1",
    "E00-BRAHMA-DA21"
  ]
};
const brahmaWitnesses=[
  {
    "id": "E00-BRAHMA-DN1",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DN1",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《長部》第1經 Brahmajālasutta（梵網經）",
    "locator": "DN 1:2.2.1–2.6.9；3.71.12–3.72.4",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn1_root-pli-ms.json；Git blob 024817255924dfd96c5ddc149054f9952baa117f，2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/dn1/pli/ms",
    "rights": "古代正文定位及自撰中文改編；不重製現代譯文",
    "support": "2.3.2–3 空梵天宮及先到者；2.4.1–4 願望、其他眾生到達；2.5.1–12 兩方由先後形成造物者之見；2.6.5–9 憶及一段前生而不及更早、半常見；3.71.12–3.72.4 觸受愛、六觸如實知及細網譬喻。",
    "independence": "與法藏部長阿含傳本分列；文本共同性不等於獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-017-R9-01"
    ]
  },
  {
    "id": "E00-BRAHMA-DA21",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DA21",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "漢譯長阿含（一般歸屬法藏部）",
    "language": "漢文",
    "title": "《長阿含經》第21經《梵動經》卷14",
    "locator": "T01 no.1 90b16–90c15；93c16–94a08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1，2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0090b16",
    "rights": "古代正文定位及自撰中文改編；保留原電子版本入口，不重製XML",
    "support": "90b21–90c05 空梵天、愛著願望、先後與化造推論；90c05–15 憶本生、半常半無常；93c16–94a08 受緣生愛、觸緣立論、捕魚細網及六觸集滅味過出要。",
    "independence": "長阿含通常歸屬法藏部，與巴利傳承不同；不是把漢譯語言本身當作傳承證明。",
    "supportedClaimIds": [
      "C00-017-R9-01"
    ]
  }
];
const brahmaPartial={
  "title": "《佛說梵網六十二見經》（T0021）",
  "locator": "T01 no.21 266b14–266b29；270b26–270c14",
  "url": "https://cbetaonline.dila.edu.tw/zh/T01n0021_p0266b14",
  "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；Git blob 4211b2b9b8e9c05f2770d41471f53e1cf9b20daf",
  "support": "實讀先來梵天自謂眾生父、發願、後來者由先後認為由其化作，及禪定念昔處而作常與無常見；末段另有細網譬喻。單行譯本的部派歸屬及與其他傳本的獨立性本批未確認，列 PENDING，不計為第三個獨立傳承。"
};
function installBrahma(){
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
}
function buildBrahmaSection({indexHtml}){
 need(indexHtml.includes('id="brahma-net"')&&indexHtml.includes('id="source-brahma"'),"FIRST_ACTUAL_BRAHMA_ROUTE");
 const p=projectQualifiedClaim(brahmaClaim,brahmaWitnesses);
 const partial='<aside id="brahma-third-witness" data-scope="PENDING" class="story-subbox"><h3>另一本古譯：正文已讀、傳承獨立性待確認</h3><p>'+esc(brahmaPartial.support)+'</p><p><a href="'+esc(brahmaPartial.url)+'">'+esc(brahmaPartial.title)+'｜'+esc(brahmaPartial.locator)+'</a></p><p class="small">'+esc(brahmaPartial.version)+'</p></aside>';
 const art='<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="虛構活動室，依操作顯示第一位到場者、願望、後來者、因果假設虛線及先前通知"><rect x="8" y="10" width="304" height="150" rx="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M242 13v144" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="4 4"/><g id="brahma-first" opacity="1"><circle cx="61" cy="60" r="13" fill="#c58d52"/><rect x="46" y="77" width="30" height="39" rx="8" fill="#c58d52"/><path d="M53 116v19m16-19v19" stroke="#c58d52" stroke-width="7" stroke-linecap="round"/></g><g id="brahma-wish" opacity="0"><rect x="80" y="20" width="64" height="28" rx="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M83 43l-9 11 16-7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="96" cy="34" r="3" fill="currentColor"/><circle cx="112" cy="34" r="3" fill="currentColor"/><circle cx="128" cy="34" r="3" fill="currentColor"/></g><g id="brahma-later" opacity="0"><circle cx="172" cy="66" r="11" fill="#4f9a91"/><rect x="159" y="81" width="26" height="36" rx="7" fill="#4f9a91"/><path d="M164 116v18m15-18v18" stroke="#4f9a91" stroke-width="6"/><circle cx="211" cy="66" r="11" fill="#4f9a91"/><rect x="198" y="81" width="26" height="36" rx="7" fill="#4f9a91"/><path d="M203 116v18m15-18v18" stroke="#4f9a91" stroke-width="6"/></g><g id="brahma-claim-arrow" opacity="0"><path d="M80 96h72m-9-6 9 6-9 6" fill="none" stroke="#d06562" stroke-width="3" stroke-dasharray="5 4"/></g><g id="brahma-log" opacity="0"><rect x="257" y="53" width="42" height="57" rx="4" fill="#e4d3a4" stroke="#8e713c"/><path d="M266 67h24m-24 9h24m-24 9h18m-18 9h20" stroke="#53421f" stroke-width="3"/><path d="M254 107l-25-5 8-7m-8 7 9 7" stroke="#4f9a91" fill="none" stroke-width="2"/></g></svg>';
 const first='<section id="brahma-net" class="chapter theme-storybook"><div class="container"><div class="kicker">第一篇｜先後與因果</div><h2>先到活動室，就能說後來的人都是你召來的？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>不同版本：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>現代虛構案卷：活動室的巧合</h3><p>第一位社團成員先到，心想希望有人來，其他兩人隨後到場。若只看這三件事，就畫出「想了所以他們來了」的因果箭頭，可能遺漏了更早的通知。完整案卷中，他們早已收到主辦人的行程通知，依通知而到；因此不能把願望當成已證實的原因。這個示意不是經文中的梵天場景，也不是科學實驗。</p><div class="r83-workbench js-only">'+art+'<p id="brahma-state" role="status"></p><div class="controls" role="group" aria-label="探索到場先後"><button type="button" id="brahma-prev">退回前一幕</button><button type="button" id="brahma-next">前進一幕</button><button type="button" id="brahma-assume">畫出因果假設</button><button type="button" id="brahma-inspect">查較早的通知</button><button type="button" id="brahma-retract">撤回因果假設</button><button type="button" id="brahma-reset">重新探索</button></div><p id="brahma-record"></p><p id="brahma-result" role="status"></p></div><div id="source-brahma" class="source-door"><a class="button secondary" href="./history-research.html#brahma-research">DN 1／長阿含21：梵天故事、網喻與各本限制</a></div></div></section>';
 const research='<section id="brahma-research" class="research-sec wide"><div class="container"><h2>梵網故事的實質共同內容及異文</h2><p><a class="button secondary" href="./index.html#brahma-net">返回故事與操作</a></p>'+renderQualifiedClaim(brahmaClaim,brahmaWitnesses)+partial+'</div></section>';
 return {first,research,script:"("+installBrahma.toString()+")();\n"};
}


const fruitClaim={
  "id": "C00-018-R9-01",
  "scopeStatus": "CORE",
  "statement": "阿闍世王問現世修道有何成果：經中以僕役與另一受王權支配者出家後獲禮敬的問答，進而指向漏盡；王承認殺父，悔過並非抹除既有後果。",
  "story": "月圓之夜，摩竭陀國王阿闍世想知道，既然各種技藝能讓人在現世獲得生活所需，修道又能帶來什麼？眾臣推薦各自熟悉的老師；醫者耆婆（漢譯亦作壽命童子）引王前往芒果園。近園時，王因大眾異常安靜而害怕；醫者請他放心前行。見到安靜的僧眾後，王希望自己的兒子也能如此安定。王回述詢問六位老師卻未得到自己所問的答案，接著向佛提出同一問題。佛反問：王家僕役看見國王享樂，後來出家修道。王還會把他叫回去服役嗎？王答不會，反而會起身、禮敬、請坐。另一個與王有經濟從屬關係的人出家，王也如此相待。王同意這是現世可見的成果。經文進一步指向漏盡智證。最後王承認自己殺害依法治國的父王，請求接受悔過。佛接受其悔過；王離開後，佛說若未殺父，本可當場得法眼淨。承認過錯與改變今後的行為很重要，但不等於已造成的傷害及障礙從未發生。",
  "differences": "第二個人物在 DN 2 是納稅務農的居士，在長阿含27是寄居、領受王廩賜的客民；不是同一職業。巴利明列身語意節制、知足與遠離，並列供衣食住藥與合法保護；漢譯簡述出家修平等法及迎禮請坐。巴利詳述戒行、根門守護、正念、五蓋、四禪及諸智至漏盡；漢譯在此段以「乃至三明」及漏盡智證濃縮其間過程，不能把巴利全部細目稱為這兩本逐項相同的正文。漢譯說悔過使罪咎損減，巴利強調承認過失、依法改正及未來防護；兩本均保留殺父造成的得法眼障礙。",
  "limitations": "這是古代經典中的國王與修行敘事，不是現代奴役、工作、租稅或出家待遇的法律承諾，不保證任何出家者受人禮敬；三明、漏盡、法眼淨是經中宗教修行概念，不是科學驗證或遊戲成就。本批只准入已核的共同故事與修行指向，不將兩本外的全文、禪定細目或六師異文合併。操作是經中假設問答的視覺改編。",
  "witnessIds": [
    "E00-FRUIT-DN2",
    "E00-FRUIT-DA27"
  ]
};
const fruitWitnesses=[
  {
    "id": "E00-FRUIT-DN2",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DN2",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《長部》第2經 Sāmaññaphalasutta（沙門果經）",
    "locator": "DN 2:1.1–14.5；34.1–39.5；64.1–83.4；97.1–102.7",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn2_root-pli-ms.json；Git blob eb373b3ecc8109896b27a424e3c00e623ad349c7；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/dn2/pli/ms",
    "rights": "古代正文定位及自撰中文改編；不重製現代譯文",
    "support": "1–14 月夜、耆婆、王恐懼與提問；34–38 僕役、納稅務農居士出家與王禮敬；64–83 守護根門至四禪及觀智起點；97–98 漏盡；99–102 殺父認過、未來防護、未殺父則得法眼淨。",
    "independence": "與一般歸屬法藏部的長阿含傳本分列；不等於兩份獨立史實目擊。",
    "supportedClaimIds": [
      "C00-018-R9-01"
    ]
  },
  {
    "id": "E00-FRUIT-DA27",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DA27",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "漢譯長阿含（一般歸屬法藏部）",
    "language": "漢文",
    "title": "《長阿含經》第27經《沙門果經》",
    "locator": "T01 no.1 107a20–108a23；109a12–109b29",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0107a20",
    "rights": "古代正文定位及自撰中文改編；保留原電子版本入口，不重製XML",
    "support": "107a20–108a23 月圓夜、壽命童子引王見佛、問現得果報；109a12–109b07 僮使、寄居客民出家與王迎禮請坐；109b07–12 乃至三明、漏盡、精勤不放逸；109b13–29 悔過、受悔過及未害父則得法眼淨。",
    "independence": "長阿含通常歸屬法藏部，與巴利傳承不同；不把漢譯語言本身當作部派證明。",
    "supportedClaimIds": [
      "C00-018-R9-01"
    ]
  }
];
const fruitPending={
  "title": "《佛說寂志果經》T0022",
  "locator": "T01 no.22 272b10–29；274b01–275a08",
  "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；Git blob f122830ca5fea52d1849cd9c0c09869754c2cc5f",
  "url": "https://cbetaonline.dila.edu.tw/zh/T01n0022_p0272b10",
  "support": "已讀供侍王者出家後獲禮敬與供養，以及戒、知足、守根、五蓋及四禪。譬喻有異：例如巴利初禪以澡粉濕潤遍滿比喻，單行漢譯用洗浴清潔；不能互換全部細節。部派歸屬及與其他傳本獨立性仍待核，暫不作第三獨立見證，亦不以此宣稱巴利所有禪修細目已准入。"
};
function installFruit(){const root=document.getElementById("path");if(!root)return;const q=s=>root.querySelector(s);let role=0,stage=0;const roles=["王家僕役","另一受王權支配者"];function draw(){q("#fruit-role").textContent=roles[role];q("#fruit-role-note").textContent=role===0?"兩本共同：王家僕役。":"巴利：納稅務農居士。漢譯：寄居、領王廩賜客民。";q("#fruit-person").setAttribute("transform",stage?"translate(88 0)":"translate(0 0)");q("#fruit-work").setAttribute("opacity",stage?"0":"1");q("#fruit-robe").setAttribute("opacity",stage?"1":"0");q("#fruit-seat").setAttribute("opacity",stage===2?"1":"0");q("#fruit-king").setAttribute("transform",stage===2?"translate(0 -18)":"translate(0 0)");q("#fruit-outcome").textContent=stage===0?"他原本在王權支配下生活。":stage===1?"他出家修道。佛問：王還會叫他回去服役嗎？":"經中的王說不會，反而迎接、禮敬、請坐。這是王在經中承認的現世成果，不是保證人人出家都獲相同待遇。";q("#fruit-next").disabled=stage===2;q("#fruit-prev").disabled=stage===0;q("#fruit-next").textContent=stage===0?"看他出家修道":"看國王如何回應";q("#fruit-servant").setAttribute("aria-pressed",String(role===0));q("#fruit-dependent").setAttribute("aria-pressed",String(role===1));}q("#fruit-servant").addEventListener("click",()=>{role=0;stage=0;draw()});q("#fruit-dependent").addEventListener("click",()=>{role=1;stage=0;draw()});q("#fruit-next").addEventListener("click",()=>{if(stage<2)stage++;draw()});q("#fruit-prev").addEventListener("click",()=>{if(stage>0)stage--;draw()});q("#fruit-reset").addEventListener("click",()=>{role=0;stage=0;draw()});draw();}
function buildFruitSection({indexHtml}){
 need(indexHtml.includes('id="path"')&&indexHtml.includes('id="source-path"'),"FIRST_ACTUAL_FRUIT_ROUTE");
 const p=projectQualifiedClaim(fruitClaim,fruitWitnesses);
 const art='<svg viewBox="0 0 320 155" width="100%" role="img" aria-label="經文假設問答示意：受王權支配者出家後，國王起身迎接並請坐"><path d="M10 139h300" stroke="currentColor" stroke-opacity=".5"/><rect x="230" y="40" width="66" height="91" rx="6" fill="#c58d52" fill-opacity=".3" stroke="#c58d52"/><g id="fruit-king"><circle cx="265" cy="56" r="13" fill="#c58d52"/><path d="M251 44l2-12 12 8 12-8 2 12" fill="#c58d52"/><rect x="249" y="72" width="32" height="43" rx="7" fill="#c58d52"/></g><g id="fruit-person" transform="translate(0 0)"><circle cx="62" cy="64" r="13" fill="#4f9a91"/><rect x="48" y="79" width="28" height="39" rx="7" fill="#4f9a91"/><path d="M54 115v22m16-22v22" stroke="#4f9a91" stroke-width="6"/><g id="fruit-work" opacity="1"><path d="M25 93h20v26H25z" fill="#998467"/><path d="M30 93v-8h10v8" stroke="#998467" fill="none" stroke-width="3"/></g><path id="fruit-robe" d="M48 82l28 28v13H48z" fill="#ba8050" opacity="0"/></g><g id="fruit-seat" opacity="0"><rect x="180" y="121" width="40" height="12" rx="4" fill="#d7b57c"/><path d="M187 132v8m26-8v8" stroke="#d7b57c" stroke-width="3"/></g></svg>';
 const first='<section id="path" class="chapter theme-storybook"><div class="container"><div class="kicker">第一篇｜現世修行成果與悔過</div><h2>國王的難題：修行今天能帶來什麼？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>不同版本：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>走進經中的兩個假設問答</h3><p>比較兩個人物原先的處境、出家修道與國王在問答中的回應。可反向重播，不以選項或分數認證修行。</p><div class="r83-workbench js-only">'+art+'<div class="controls" role="group" aria-label="選擇經中的人物"><button id="fruit-servant" type="button" aria-pressed="true">王家僕役</button><button id="fruit-dependent" type="button" aria-pressed="false">另一從屬者</button></div><p id="fruit-role"></p><p id="fruit-role-note"></p><p id="fruit-outcome" role="status"></p><div class="controls"><button id="fruit-prev" type="button">回前一幕</button><button id="fruit-next" type="button">看他出家修道</button><button id="fruit-reset" type="button">重新比較</button></div></div><div id="source-path" class="source-door"><a class="button secondary" href="./history-research.html#fruit-research">DN 2／長阿含27：原典、版本異文與界限</a></div></div></section>';
 const research='<section id="fruit-research" class="research-sec wide"><div class="container"><h2>沙門果經：現世可見成果及悔過結局</h2><p><a class="button secondary" href="./index.html#path">返回故事與操作</a></p>'+renderQualifiedClaim(fruitClaim,fruitWitnesses)+'<aside id="fruit-third-witness" data-scope="PENDING" class="story-subbox"><h3>單行古譯正文已讀，獨立性及細目待查</h3><p>'+esc(fruitPending.support)+'</p><p><a href="'+esc(fruitPending.url)+'">'+esc(fruitPending.title)+'｜'+esc(fruitPending.locator)+'</a></p><p class="small">'+esc(fruitPending.version)+'</p></aside></div></section>';
 return {first,research,script:"("+installFruit.toString()+")();\n"};
}


const sufferingClaim={
  "id": "C00-019-R9-01",
  "scopeStatus": "CORE",
  "statement": "尸婆問答：不能把一切感受武斷地歸為過去所作；兩個早期傳承均以其他可知條件反駁這種一概而論。",
  "story": "王舍城竹園，一位名叫尸婆（Sīvaka）的遊行修道者問佛陀：有人認為人所經歷的一切都是過去所作造成，這種說法正確嗎？佛陀指出，依當時的醫學與日常經驗，身體狀態、季節變化以及受到傷害等都可能使人產生感受。人可以從自己的經驗以及世間所知辨別這些條件；把所有感受硬說成單一過去原因，就超出了所知。漢譯還詳述自加苦行及他人造成的傷害，並談去除心苦與八正道。",
  "differences": "巴利 SN 36.21 明列膽汁、痰、風、混合、季節、不當調護、外力及業果八類（古代語彙）；漢譯雜阿含977列風、痰、唌唾、等分、自害、他害及節氣，詳述苦行、自他傷害和心法憂苦、八正道。巴利結尾記尸婆成為在家弟子，漢譯則記出家與解脫；不可合成同一結局。漢譯不逐項重現巴利八類，巴利也沒有該段五因五緣及八正道的展開。",
  "limitations": "此為古代反對單一宿因解釋的經文，不把膽汁、風、痰等古代分類當成現代病理學，也不推論業完全無作用。不可用宗教歸因責怪受苦者、替代醫療或承諾療效；虛構案卷只練習證據與推論的界線，不供診斷。",
  "witnessIds": [
    "E00-SIVAKA-SN3621",
    "E00-SIVAKA-SA977"
  ]
};
const sufferingWitnesses=[
  {
    "id": "E00-SIVAKA-SN3621",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SN36.21",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》36.21 Sīvakasutta（尸婆經）",
    "locator": "SN 36.21:1.1–5.5",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn36/sn36.21_root-pli-ms.json；Git blob 1bdd992dcdce5be6e86cc209ec9f2c982de4fc4f；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/sn36.21/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "1.4–6 一切樂苦等由過去所作的主張；2.1–7 膽汁等、親知與世間所知；3.1–15 其他條件與反對超越已知；4.1–3 在家弟子；5.1–4 八類偈。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-019-R9-01"
    ]
  },
  {
    "id": "E00-SIVAKA-SA977",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SA977",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（說一切有部系）",
    "language": "漢文",
    "title": "《雜阿含經》第977經（尸婆）",
    "locator": "T02 no.99 252c12–253a25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；Git blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0252c12",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "252c15–19 宿因與苦行盡業主張；252c20–253a08 自害他害、節氣等與駁一切宿因；253a08–18 心法憂苦與八正道；253a19–25 出家解脫。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-019-R9-01"
    ]
  }
];
const intentionClaim={
  "id": "C00-020-R9-01",
  "scopeStatus": "CORE",
  "statement": "達梵行的共同業論：意向與有意行為是重要內容；兩傳承都要求理解業的生起、差異、果報、止息及通向止息之道。",
  "story": "經中佛陀教比丘，不只要知道什麼是業，還要知道它如何生起、有何差異與果報、怎樣止息以及走向止息的道路。巴利說意向為業，有意而以身、語、意行動；漢譯分為思與已思業。兩本都以接觸（漢譯更樂）為業生起的條件，說明不同趣向的業，指出觸的止息與業的止息，並指向八支聖道。",
  "differences": "AN 6.63:33.3–5 明說意向為業並列身語意，果報分三時；中阿含111說「思、已思業」，果報分黑、白、黑白與不黑不白而盡業等類。共同的起因、差異、止息和八正道骨架可以並讀；不把三時與黑白等果報混成兩本共同分類，不把漢譯思／已思業當逐字巴利翻譯。",
  "limitations": "業果及不同趣向是宗教性文本主張，不是科學測得的分數，不能由一個捐款或一種意向推算全部果報。現代虛構案例只分開已作行為、意向與未來修正；完成更正不表示既有影響消失，更不表示遊戲證得漏盡。",
  "witnessIds": [
    "E00-INTENT-AN663",
    "E00-INTENT-MA111"
  ]
};
const intentionWitnesses=[
  {
    "id": "E00-INTENT-AN663",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "AN6.63",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》6.63 Nibbedhikasutta",
    "locator": "AN 6.63:33.1–38.3",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/an/an6/an6.63_root-pli-ms.json；Git blob d7fedefb5232885c34d12b34e6465f8141f0bc75；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/an6.63/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "33.3–5 意向與身語意；34.1–2 觸為生起；35.1–36.4 趣向與三時果報；37.1–38.3 觸滅、業滅、八支聖道。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-020-R9-01"
    ]
  },
  {
    "id": "E00-INTENT-MA111",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "MA111",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部）",
    "language": "漢文",
    "title": "《中阿含經》第111經《達梵行經》",
    "locator": "T01 no.26 599b15–24；600a23–600b08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0600a23",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "599b15–24 六項認識架構；600a23–26 思、已思業、更樂；600a26–600b03 黑白等果報與五趣；600b03–08 更樂滅、業滅、八支聖道。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-020-R9-01"
    ]
  }
];
const sivakaPending={
  "title": "《別譯雜阿含經》第211經（尸蔔）",
  "locator": "T02 no.100 452b04–452c16",
  "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0100.xml；Git blob f15b55f502b2f7ffe6495e49552349a0e2c6eb85；2026-12-03 指定正文實讀",
  "url": "https://cbetaonline.dila.edu.tw/zh/T02n0100_p0452b04",
  "support": "正文已讀：宿因之問、當下身體變化、自害他害、心苦與正道、出家解脫。與SA977近似，但部派歸屬及相互獨立性本批未確認，不增加第三獨立傳承。"
};
function installMeritCases(){
 const root=document.getElementById("myths");if(!root||!root.querySelector("#myth-inspect"))return;
 const q=s=>root.querySelector(s);let inspected=false,unsupported=false,donated=false,sent=false,corrected=false;
 function paint(){
 q("#myth-incident").setAttribute("opacity",inspected?"1":"0");q("#myth-arrow").setAttribute("opacity",unsupported?"1":"0");
 q("#myth-inspect").disabled=inspected;q("#myth-attribute").disabled=unsupported;q("#myth-withdraw").disabled=!unsupported;
 q("#myth-observation").textContent=inspected?"案卷：搬箱時碰到桌角，之後說膝部疼痛。這是虛構紀錄中的可知線索，仍不是完整醫療診斷。":"目前只知道當事人說膝部疼痛；尚未查看事件紀錄。";
 q("#myth-verdict").textContent=unsupported?"虛線是「必然因宿業」的推論；現有紀錄不足以證明，不能用它責怪當事人。":inspected?"已保留觀察與原因線索；未知部分仍未知。先提供適當協助，不以宗教說法替代醫療。":"暫不判定原因，可先查事件紀錄。";
 q("#myth-box").setAttribute("transform",donated?"translate(94 0)":"translate(0 0)");q("#myth-message").setAttribute("opacity",sent?"1":"0");q("#myth-correction").setAttribute("opacity",corrected?"1":"0");
 q("#myth-donate").disabled=donated;q("#myth-send").disabled=sent;q("#myth-repair").disabled=!sent||corrected;
 q("#myth-ledger").textContent="物資："+(donated?"已交付":"尚未交付")+"；虛假訊息："+(sent?"已送出":"尚未送出")+"；更正："+(corrected?"已另行送出":"尚未送出")+"。";
 q("#myth-action-result").textContent=corrected?"更正已送出，但原訊息仍留在紀錄中；布施也沒有刪除原訊息。":sent?"不論是否已捐出物資，明知不實的訊息仍已送出；可以另送更正。":donated?"物資交付了；這是獨立的行為，不替你決定下一次發言。":"可分別操作物資交付、發送和更正。";
 }
 q("#myth-inspect").addEventListener("click",()=>{inspected=true;paint()});q("#myth-attribute").addEventListener("click",()=>{unsupported=true;paint()});q("#myth-withdraw").addEventListener("click",()=>{unsupported=false;paint()});
 q("#myth-donate").addEventListener("click",()=>{donated=true;paint()});q("#myth-send").addEventListener("click",()=>{sent=true;paint()});q("#myth-repair").addEventListener("click",()=>{if(sent)corrected=true;paint()});q("#myth-reset").addEventListener("click",()=>{inspected=unsupported=donated=sent=corrected=false;paint()});paint();
}
function buildMeritCases({meritHtml}){
 need(meritHtml.includes('id="myths"')&&meritHtml.includes('id="checks"')&&meritHtml.includes("SN 36.21")&&meritHtml.includes("AN 6.63"),"MERIT_ACTUAL_CAUSAL_ROUTE");
 const a=projectQualifiedClaim(sufferingClaim,sufferingWitnesses),b=projectQualifiedClaim(intentionClaim,intentionWitnesses);
 const scene='<svg viewBox="0 0 320 142" width="100%" role="img" aria-label="虛構搬箱事件：查閱後顯示桌角接觸紀錄；虛線代表未證實的宿業推論"><rect x="9" y="10" width="302" height="121" rx="9" fill="none" stroke="currentColor" stroke-opacity=".45"/><circle cx="70" cy="43" r="12" fill="#558c82"/><path d="M70 58v33m0-21 23 14m-23 7-15 27m15-27 22 26" stroke="#558c82" stroke-width="8" stroke-linecap="round" fill="none"/><rect x="104" y="80" width="70" height="9" rx="3" fill="#b19061"/><path d="M113 89v32m53-32v32" stroke="#b19061" stroke-width="7"/><g id="myth-incident" opacity="0"><circle cx="96" cy="90" r="11" fill="none" stroke="#c56b55" stroke-width="3"/><path d="M187 61h90v57h-90z" fill="#d2bb83"/><path d="M198 72h63m-63 12h51m-51 12h60" stroke="#59462d" stroke-width="3"/></g><g id="myth-arrow" opacity="0"><path d="M270 23Q172 12 89 82" fill="none" stroke="#c56b55" stroke-width="3" stroke-dasharray="5 4"/><text x="240" y="36" font-size="12" fill="currentColor">假設？</text></g></svg>';
 const board='<svg viewBox="0 0 320 156" width="100%" role="img" aria-label="物資與訊息分開的紀錄板：箱子可送到另一端，原訊息與更正可同時存在"><path d="M10 79h300" stroke="currentColor" stroke-opacity=".4"/><rect x="139" y="12" width="165" height="58" rx="7" fill="none" stroke="currentColor" stroke-opacity=".5"/><g id="myth-box" transform="translate(0 0)"><rect x="48" y="27" width="46" height="37" rx="4" fill="#b99057"/><path d="M48 42h46m-23-15v15" stroke="#f2e4c9" stroke-width="3"/></g><rect x="13" y="87" width="141" height="59" rx="7" fill="none" stroke="currentColor" stroke-opacity=".5"/><rect x="166" y="87" width="141" height="59" rx="7" fill="none" stroke="currentColor" stroke-opacity=".5"/><g id="myth-message" opacity="0"><rect x="25" y="99" width="117" height="35" rx="6" fill="#b96259"/><text x="83" y="121" font-size="13" text-anchor="middle" fill="#fff">原訊息已送出</text></g><g id="myth-correction" opacity="0"><rect x="178" y="99" width="117" height="35" rx="6" fill="#397e72"/><text x="236" y="121" font-size="13" text-anchor="middle" fill="#fff">更正另行送出</text></g></svg>';
 const merit='<section id="myths" class="chapter theme-storybook"><div class="container"><div class="kicker">第二篇｜功德不是抵銷帳戶</div><h2>別把別人的痛苦，變成一張付款通知</h2><div class="story-narrative"><h3>尸婆的疑問：都是以前做的事造成的嗎？</h3><p class="story-lead">'+esc(a.story)+'</p><p><strong>版本差異：</strong>'+esc(a.differences)+'</p><p class="note">'+esc(a.limitations)+'</p><h3>業與意向：不只看送了什麼</h3><p>'+esc(b.story)+'</p><p><strong>版本差異：</strong>'+esc(b.differences)+'</p><p class="note">'+esc(b.limitations)+'</p></div><div id="checks"><h3>虛構案卷一：搬箱後膝部疼痛</h3><p>當事人說膝部疼痛；旁人卻斷定是宿業。查閱事件紀錄才知道搬箱時碰到桌角。這個線索不足以診斷，卻提醒我們不可忽略可知條件或責怪受苦者。</p><div class="r83-workbench js-only">'+scene+'<div class="controls"><button id="myth-attribute" type="button">畫出宿業假設</button><button id="myth-inspect" type="button">調出事件紀錄</button><button id="myth-withdraw" type="button">撤回武斷推論</button></div><p id="myth-observation"></p><p id="myth-verdict" role="status"></p></div><h3>虛構案卷二：物資與訊息是兩件事</h3><p>某人送物資給社區，同時明知不實卻傳訊息說「只有我們這裡的捐款才有價值」。物資送到不會刪除訊息；另行更正可以修正當下行動，但不會抹去先前的紀錄。這是現代情境，不是經文逐字記載或業果計算。</p><div class="r83-workbench js-only">'+board+'<div class="controls"><button id="myth-donate" type="button">交付物資</button><button id="myth-send" type="button">模擬送出不實訊息</button><button id="myth-repair" type="button">另行送出更正</button><button id="myth-reset" type="button">重置兩個案卷</button></div><p id="myth-ledger" role="status"></p><p id="myth-action-result"></p></div><div class="source-door"><a id="sivaka-door" class="button secondary" href="./history-research.html#sivaka-research">SN 36.21／雜阿含977 原典對讀</a> <a id="intention-door" class="button secondary" href="./history-research.html#intention-research">AN 6.63／中阿含111 原典對讀</a></div></div></div></section>';
 const research='<section id="sivaka-research" class="research-sec wide"><div class="container"><h2>尸婆問答｜非一切由宿因</h2><p><a class="button secondary" href="./merit.html#myths">返回第二篇案卷</a></p>'+renderQualifiedClaim(sufferingClaim,sufferingWitnesses)+'<aside id="sivaka-third-witness" data-scope="PENDING" class="story-subbox"><h3>另一本古譯：傳承獨立性待確認</h3><p>'+esc(sivakaPending.support)+'</p><p><a href="'+esc(sivakaPending.url)+'">'+esc(sivakaPending.title)+'｜'+esc(sivakaPending.locator)+'</a></p><p class="small">'+esc(sivakaPending.version)+'</p></aside></div></section><section id="intention-research" class="research-sec wide"><div class="container"><h2>達梵行｜業的意向、條件與止息</h2><p><a class="button secondary" href="./merit.html#myths">返回第二篇案卷</a></p>'+renderQualifiedClaim(intentionClaim,intentionWitnesses)+'</div></section>';
 return {merit,research,script:"("+installMeritCases.toString()+")();\n"};
}


const threeMeritClaim={"id":"C00-021-R9-01","scopeStatus":"CORE","statement":"修福不只有布施：早期經文並列三類修福之事。","story":"巴利經文列出由布施、持戒與修習所成的三種福業事。漢譯《長阿含・眾集經》也有依次列出的三福業：施業、平等業、思惟業。這提醒我們不要只看送出多少物資，也要看自己的行為與修習。","differences":"巴利 AN 8.36 與 DN 33 屬同一傳承，不能算兩個獨立見證。漢譯列名「平等業」「思惟業」，與巴利 sīlamaya、bhāvanāmaya 的對應是平行清單的語境比較，不是假定逐字同譯。AN 8.36 後文的諸天等級不由此三項清單取得共同資格。","limitations":"准入僅限三類修福的共同列舉。經文談宗教修行與福業，不提供可觀測功德單位；不把修福等同科學量化的效應，也不主張三者必須按固定順序。","witnessIds":["E00-THREE-AN836","E00-THREE-DA9"]};
const threeMeritWitnesses=[{"id":"E00-THREE-AN836","sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","textKey":"AN8.36","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部傳承","language":"巴利文","title":"《增支部》8.36 福業事經","locator":"AN 8.36:1.1–1.3","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/an/an8/an8.36_root-pli-ms.json；blob 553ef968cc3766110bb56f9af900f75a4c518dc8；2026-12-03指定正文實讀","url":"https://suttacentral.net/an8.36/pli/ms","rights":"古代正文定位及自撰白話；不重製現代譯本或XML","support":"三種福業事，布施所成、戒所成、修習所成。","independence":"同系 DN 33:1.10.83–84（blob f89d130e88f7be1d12042272005620d4f44722d8）亦實讀，只作同傳承佐證，未另算獨立見證。","supportedClaimIds":["C00-021-R9-01"]},{"id":"E00-THREE-DA9","sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","textKey":"DA9","transmissionKey":"dharmaguptaka","transmissionLabel":"漢譯長阿含（一般歸法藏部）","language":"漢文","title":"《長阿含》第9經《眾集經》","locator":"T01 no.1 50a19–20","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0001.xml；blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0050a19","rights":"古代正文定位及自撰白話；不重製現代譯本或XML","support":"三福業：施業、平等業、思惟業；並列位置與巴利眾集經清單相應。","independence":"一般歸法藏部的長阿含與巴利上座部不同傳承；保留譯語差異。","supportedClaimIds":["C00-021-R9-01"]}];
const dhammaGiftClaim={"id":"C00-022-R9-01","scopeStatus":"CORE","statement":"法施、喜法與止息渴愛，在兩種早期偈頌傳承均受重視。","story":"巴利《法句經》第354偈說，法施勝過諸施，法味勝過諸味，法喜勝過諸喜，渴愛的止息勝過一切苦。梵文 Udānavarga 涅槃品第31偈也稱法施及喜法超越其他布施與喜好，並以忍耐之力、渴愛止息作結。","differences":"梵文兩種讀法的第三項談忍耐之力；巴利第三句談喜法，另有法味一句。梵文末句比較諸樂，巴利末句比較諸苦，不能混成一個版本。漢譯 T0210 的平行偈已實讀，但其傳承獨立性本批尚未核定。","limitations":"只准入指定偈頌的共同內容，不將古偈的比較語言換算成捐款金額，不將後代法句故事或偈頌集全部內容一併准入；分享教法不等於使聽者自動解脫，亦非現代實驗證明。","witnessIds":["E00-DHAMMA-DHP354","E00-DHAMMA-UV2631"]};
const dhammaGiftWitnesses=[{"id":"E00-DHAMMA-DHP354","sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","textKey":"DHP354","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部傳承","language":"巴利文","title":"《法句經》第354偈","locator":"Dhp 354:1–4","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/kn/dhp/dhp334-359_root-pli-ms.json；blob a61b06cd30215d01037ded7b8480574be58a5ab4；2026-12-03指定正文實讀","url":"https://suttacentral.net/dhp334-359/pli/ms","rights":"古代正文定位及自撰白話；不重製現代譯本或XML","support":"法施、法味、法喜與渴愛止息四句；只取偈頌正文。","independence":"與梵文說一切有部系偈頌分列；不以附帶的故事標題作原典。","supportedClaimIds":["C00-022-R9-01"]},{"id":"E00-DHAMMA-UV2631","sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","textKey":"UV26.31","transmissionKey":"sarvastivada","transmissionLabel":"梵文 Udānavarga（一般歸說一切有部系）","language":"梵文","title":"Udānavarga 涅槃品第31偈","locator":"Uv 26.31（兩種讀法；GRETIL 正文第1734–1737行）","version":"Franz Bernhard 1965 校本；GRETIL 電子版（2020-07-31）；2026-12-03指定正文實讀","url":"https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_udAnavarga.htm","rights":"GRETIL電子版 CC BY-NC-SA 4.0；只給定位及自撰白話，不重製校本文字。","support":"兩讀均比較法施與喜法、忍耐之力、渴愛止息；末句比較諸樂。","independence":"依學界通常分類為說一切有部系（參 Mark Allon 2021, The Composition and Transmission of Early Buddhist Texts, 第5章）；使用梵文校本而非第二語言翻譯，兩讀不另算兩部派；未直接檢視寫本。","supportedClaimIds":["C00-022-R9-01"]}];
function buildMeritPractice({meritHtml}){
 need(meritHtml.includes('id="practice"')&&meritHtml.includes('id="takeaway"')&&meritHtml.includes('AN 8.36')&&meritHtml.includes('Dhp 354'),"MERIT_ACTUAL_PRACTICE_ROUTE");
 projectQualifiedClaim(threeMeritClaim,threeMeritWitnesses);projectQualifiedClaim(dhammaGiftClaim,dhammaGiftWitnesses);
 const merit="<section id=\"practice\" class=\"chapter theme-storybook\"><div class=\"container\"><div class=\"kicker\">第二篇｜日常修行與法施</div><h2>除了送出東西，還能做什麼？</h2><div class=\"story-narrative\"><h3>三種修福之事</h3><p class=\"story-lead\">巴利經文列出由布施、持戒與修習所成的三種福業事。漢譯《長阿含・眾集經》也有依次列出的三福業：施業、平等業、思惟業。這提醒我們不要只看送出多少物資，也要看自己的行為與修習。</p><p><strong>版本差異：</strong>巴利 AN 8.36 與 DN 33 屬同一傳承，不能算兩個獨立見證。漢譯列名「平等業」「思惟業」，與巴利 sīlamaya、bhāvanāmaya 的對應是平行清單的語境比較，不是假定逐字同譯。AN 8.36 後文的諸天等級不由此三項清單取得共同資格。</p><p class=\"note\">准入僅限三類修福的共同列舉。經文談宗教修行與福業，不提供可觀測功德單位；不把修福等同科學量化的效應，也不主張三者必須按固定順序。</p><h3>分享教法的意義</h3><p>巴利《法句經》第354偈說，法施勝過諸施，法味勝過諸味，法喜勝過諸喜，渴愛的止息勝過一切苦。梵文 Udānavarga 涅槃品第31偈也稱法施及喜法超越其他布施與喜好，並以忍耐之力、渴愛止息作結。</p><p><strong>版本差異：</strong>梵文兩種讀法的第三項談忍耐之力；巴利第三句談喜法，另有法味一句。梵文末句比較諸樂，巴利末句比較諸苦，不能混成一個版本。漢譯 T0210 的平行偈已實讀，但其傳承獨立性本批尚未核定。</p><p class=\"note\">只准入指定偈頌的共同內容，不將古偈的比較語言換算成捐款金額，不將後代法句故事或偈頌集全部內容一併准入；分享教法不等於使聽者自動解脫，亦非現代實驗證明。</p></div><h3>虛構情境：社區活動結束了</h3><p>你有一箱物資、借來的工具，也遇到讓自己生氣的言論。你可以送出物資、歸還工具、練習先停一下觀察怒意，再分享前一章的教法要點。四件事可各自進行，並不相互抵銷。這是日常練習示意，不是原典故事、功德計分或心理測驗。</p><div id=\"practice-kit\" class=\"r83-workbench js-only\"><svg viewBox=\"0 0 320 214\" width=\"100%\" role=\"img\" aria-label=\"虛構社區活動桌：物資與工具可移交，停下觀察與教法分享分別顯示\"><rect x=\"8\" y=\"8\" width=\"304\" height=\"198\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".45\"/><path d=\"M160 18v94M18 117h284\" stroke=\"currentColor\" stroke-opacity=\".35\"/><text x=\"84\" y=\"30\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">自己</text><text x=\"236\" y=\"30\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">鄰居</text><g id=\"practice-parcel\" transform=\"translate(0 0)\"><rect x=\"54\" y=\"43\" width=\"53\" height=\"31\" rx=\"4\" fill=\"#b99057\"/><path d=\"M54 53h53M80 43v31\" stroke=\"#f2e4c9\" stroke-width=\"3\"/></g><g id=\"practice-tool\" transform=\"translate(0 0)\"><path d=\"M58 93h39l12-11m-12 11 12 9\" stroke=\"#558c82\" stroke-width=\"7\" stroke-linecap=\"round\" fill=\"none\"/></g><rect x=\"18\" y=\"127\" width=\"136\" height=\"67\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".4\"/><rect x=\"166\" y=\"127\" width=\"136\" height=\"67\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".4\"/><g id=\"practice-space\" opacity=\"0\"><circle cx=\"43\" cy=\"160\" r=\"15\" fill=\"#397e72\"/><path d=\"M39 152v16m8-16v16\" stroke=\"#fff\" stroke-width=\"3\"/><text x=\"100\" y=\"164\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">先停一下</text></g><g id=\"practice-card\" opacity=\"0\"><rect x=\"180\" y=\"140\" width=\"109\" height=\"40\" rx=\"4\" fill=\"#b99057\"/><text x=\"234\" y=\"157\" text-anchor=\"middle\" font-size=\"11\" fill=\"#221b12\">先查已知條件</text><text x=\"234\" y=\"171\" text-anchor=\"middle\" font-size=\"11\" fill=\"#221b12\">不武斷怪宿業</text></g></svg><div class=\"controls\"><button id=\"practice-gift\" type=\"button\">送出物資</button><button id=\"practice-return\" type=\"button\">歸還工具</button><button id=\"practice-pause\" type=\"button\">先停一下再回應</button><button id=\"practice-share\" type=\"button\">交給鄰居教法卡</button><button id=\"practice-reset\" type=\"button\">重置情境</button></div><div role=\"status\"><p id=\"practice-gift-state\"></p><p id=\"practice-conduct-state\"></p><p id=\"practice-cultivate-state\"></p><p id=\"practice-share-state\"></p></div></div><div id=\"takeaway\"><p>送出物資不會自動歸還工具；歸還工具也不表示怒意已止息；教法卡交到別人手中，不等於他已理解或修成。這些是現代教學情境的可見差別，不是經文所稱功德的數值。</p><div class=\"controls\"><a id=\"three-door\" href=\"./history-research.html#three-research\">三福業原典對讀</a><a id=\"dhamma-door\" href=\"./history-research.html#dhamma-research\">法施偈頌原典對讀</a></div></div></div></section>";
 const research='<section id="three-research"><h2>三種福業事｜限定清單</h2>'+renderQualifiedClaim(threeMeritClaim,threeMeritWitnesses)+'<p><a href="./merit.html#practice">返回練習桌</a></p></section><section id="dhamma-research"><h2>法施｜早期平行偈頌</h2>'+renderQualifiedClaim(dhammaGiftClaim,dhammaGiftWitnesses)+'<p id="dhamma-t210-pending" data-scope="PENDING">另讀漢譯《法句經》T04 no.210 571b08–09（CBETA xml-p5 固定版 8ebac86d00719479db5777dc6cd77ba111c3067a；blob 185e32183feea97e53ae24a3452780a0ed8cbe22）；有法施、法味、法喜及愛盡對苦的平行內容。部派及與其他見證的獨立性待確認，不另計一個共同見證。<a href="https://cbetaonline.dila.edu.tw/zh/T04n0210_p0571b08">指定正文</a></p><p><a href="./merit.html#practice">返回練習桌</a></p></section>';
 return {merit,research,script:"(function(){const root=document.getElementById(\"practice\");if(!root||!root.querySelector(\"#practice-kit\"))return;const q=s=>root.querySelector(s);let gift=false,conduct=false,cultivate=false,share=false;function paint(){q(\"#practice-parcel\").setAttribute(\"transform\",gift?\"translate(112 0)\":\"translate(0 0)\");q(\"#practice-tool\").setAttribute(\"transform\",conduct?\"translate(112 0)\":\"translate(0 0)\");q(\"#practice-space\").setAttribute(\"opacity\",cultivate?\"1\":\"0\");q(\"#practice-card\").setAttribute(\"opacity\",share?\"1\":\"0\");q(\"#practice-gift-state\").textContent=gift?\"物資已交到鄰居手中\":\"物資仍在自己手上\";q(\"#practice-conduct-state\").textContent=conduct?\"借來的工具已還給主人\":\"工具仍未歸還\";q(\"#practice-cultivate-state\").textContent=cultivate?\"已模擬停一下，觀察怒意再回應\":\"尚未模擬停下觀察\";q(\"#practice-share-state\").textContent=share?\"已把經文要點交給鄰居；理解與實踐仍是另一件事\":\"尚未分享教法卡\";q(\"#practice-gift\").disabled=gift;q(\"#practice-return\").disabled=conduct;q(\"#practice-pause\").disabled=cultivate;q(\"#practice-share\").disabled=share;}q(\"#practice-gift\").addEventListener(\"click\",()=>{gift=true;paint()});q(\"#practice-return\").addEventListener(\"click\",()=>{conduct=true;paint()});q(\"#practice-pause\").addEventListener(\"click\",()=>{cultivate=true;paint()});q(\"#practice-share\").addEventListener(\"click\",()=>{share=true;paint()});q(\"#practice-reset\").addEventListener(\"click\",()=>{gift=conduct=cultivate=share=false;paint()});paint()})();"};
}


// R9 batch 140: four truths and three rounds.
const truthClaim={"id":"C11-002-R9-01","scopeStatus":"CORE","statement":"四聖諦不只是四個名詞：兩種早期傳承共同保存四項各自的實踐任務。","story":"經文把場景放在波羅奈鹿野苑：佛陀對五位比丘說明苦、苦的集起、苦的止息與走向止息的道路。接著分別說明：苦應充分認識，苦的集起應斷除，苦的止息應親自證知，走向止息的道路應修習；最後敘述這些任務已完成。兩本都把三轉十二行的如實知見與覺悟的宣稱連在一起，並記載憍陳如得法眼及諸天傳唱。這是早期經文的敘事，不是當代實驗報告。","differences":"巴利 SN 56.11 前段明列欲樂與自我折磨兩邊、中道八支及四諦定義、三種渴愛；漢譯 SA 379 未明列這些細目，直接進入四諦三轉。巴利記憍陳如領悟一切有集起者皆有止息，漢譯另記佛陀兩次詢問是否知法、八萬諸天得法眼；兩本共有諸天傳唱，巴利另記世界震動與光明。各本獨有細節不合併為共有。","limitations":"准入限指定兩本共同的四諦、三轉十二行與敘事；不以本次對讀證明八正道完整定義、所有苦因、超自然事件、歷史逐字實錄或玩家已經解脫。轉輪只是查讀經文的操作，不是修證測驗。","witnessIds":["E17-SN5611","E17-SA379"]};
const truthWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；未重製現代譯文","supportedClaimIds":["C11-002-R9-01"],"id":"E17-SN5611","textKey":"SN56.11","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部傳承","language":"巴利文","title":"《相應部》SN 56.11 轉法輪經","locator":"SN 56.11:1.1–14.4；4.1–8.3 四諦與三轉；9.1–14.4 結尾","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn56/sn56.11_root-pli-ms.json；blob 08be6e7ef45f2ade92cf1a74383b89d7f7b8500b；2026-12-03 正文實讀","url":"https://suttacentral.net/sn56.11/pli/ms","support":"1.1–1.2 地點五比丘；2.1–4.10 二邊、中道及四諦定義；5.1–8.3 知、應知／斷／證／修與已完成；9.1–10.3 三轉十二行與覺悟；11.1–14.4 憍陳如、諸天及結尾。","independence":"與漢譯雜阿含所保存的說一切有部系不同早期傳承，並非獨立歷史目擊。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；未重製現代譯文","supportedClaimIds":["C11-002-R9-01"],"id":"E17-SA379","textKey":"SA379","transmissionKey":"sarvastivada","transmissionLabel":"漢譯雜阿含（一般歸說一切有部系）","language":"漢文","title":"《雜阿含經》第379經 轉法輪經","locator":"T02 no.99 103c13–104a29；103c14–104a02 四諦三轉；104a02–29 結尾","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c13","support":"103c14–17 四項；103c18–24 應知、斷、作證、修；103c24–104a02 已知、斷、作證、修；104a02–08 三轉十二行與覺悟；104a09–29 憍陳如與諸天傳唱。","independence":"與巴利上座部為不同早期經藏傳承；部派歸屬依一般學術分類，非兩次獨立事件之證明。"}];
const truthStages=[{"label":"第一轉｜認識四項","angle":0,"pali":["這是苦聖諦","這是苦集聖諦","這是苦滅聖諦","這是走向苦滅之道的聖諦"],"han":["此苦聖諦","此苦集聖諦","此苦滅聖諦","此苦滅道跡聖諦"],"paliLoc":"SN 56.11:5.1、6.1、7.1、8.1","hanLoc":"T02.103c14–17"},{"label":"第二轉｜應做的事","angle":120,"pali":["充分認識苦","斷除苦的集起","親自證知苦的止息","修習走向苦滅的道路"],"han":["苦聖諦知當復知","苦集聖諦已知當斷","苦滅聖諦已知當作證","苦滅道跡聖諦已知當修"],"paliLoc":"SN 56.11:5.2、6.2、7.2、8.2","hanLoc":"T02.103c18–24"},{"label":"第三轉｜經文所述的完成","angle":240,"pali":["苦已充分認識","苦的集起已斷","苦的止息已證知","道路已修習"],"han":["苦聖諦已知","苦集聖諦已知已斷","苦滅聖諦已知已作證","苦滅道跡聖諦已知已修"],"paliLoc":"SN 56.11:5.3、6.3、7.3、8.3","hanLoc":"T02.103c24–104a02"}];
function installTruth(stages,doc=document){
 const root=doc.getElementById("four-truths");if(!root)return;
 const q=s=>root.querySelector(s);let stage=0,version="pali";
 function paint(){
  const row=stages[stage];
  q("#truth-wheel").setAttribute("transform","rotate("+row.angle+" 160 76)");
  q("#truth-stage").textContent=row.label;
  for(let i=0;i<4;i++)q("#truth-task-"+i).textContent=row[version][i];
  q("#truth-locator").textContent=row[version==="pali"?"paliLoc":"hanLoc"];
  q("#truth-pali").setAttribute("aria-pressed",String(version==="pali"));
  q("#truth-han").setAttribute("aria-pressed",String(version==="han"));
  q("#truth-status").textContent=(version==="pali"?"巴利傳本（白話意譯）":"漢譯傳本（節錄語意）")+"；目前只是閱讀第"+(stage+1)+"轉，不代表已完成任何修證。";
 }
 q("#truth-next").addEventListener("click",()=>{stage=(stage+1)%stages.length;paint()});
 q("#truth-prev").addEventListener("click",()=>{stage=(stage+stages.length-1)%stages.length;paint()});
 q("#truth-pali").addEventListener("click",()=>{version="pali";paint()});
 q("#truth-han").addEventListener("click",()=>{version="han";paint()});
 q("#truth-reset").addEventListener("click",()=>{stage=0;version="pali";paint()});
 paint();
}
function buildTruthSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="s-core"')&&historyHtml.includes("SN 56.11 / SA 379")&&claims.some(c=>c.id==="C11-002")&&evidence.some(e=>e.id==="E17"),"S11_REAL_TRUTH_ROUTE");
 const p=projectQualifiedClaim(truthClaim,truthWitnesses);
 const wheel='<svg viewBox="0 0 320 152" width="100%" role="img" aria-label="三轉查讀輪，旋轉指標表示正在讀哪一轉，不表示修行成就"><circle cx="160" cy="76" r="52" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="160" cy="76" r="9" fill="#b99057"/><g id="truth-wheel" transform="rotate(0 160 76)"><path d="M160 67L160 29" stroke="#b99057" stroke-width="7" stroke-linecap="round"/><path d="M149 40L160 23L171 40" fill="#b99057"/></g><text x="160" y="15" text-anchor="middle" font-size="13" fill="currentColor">認識</text><text x="230" y="128" text-anchor="middle" font-size="13" fill="currentColor">應做</text><text x="90" y="128" text-anchor="middle" font-size="13" fill="currentColor">經文完成</text></svg>';
 const table='<div id="truth-static" class="story-narrative"><h4>不操作也能讀懂三轉十二行</h4>'+truthStages.map(row=>'<article class="story-subbox"><h5>'+esc(row.label)+'</h5><p>巴利白話：'+row.pali.map(esc).join('；')+'。<br>漢譯節錄語意：'+row.han.map(esc).join('；')+'。</p><p class="small">'+esc(row.paliLoc)+'；'+esc(row.hanLoc)+'</p></article>').join("")+'</div>';
 const story='<div id="four-truths"><div class="kicker">第11站｜共同早期教法</div><h3>鹿野苑的四個問題：光知道，還不等於做到</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>轉動查讀輪，一次展開四項在該轉的文字，可在同一轉切換傳本、回看或重置。</p><div class="r83-workbench js-only">'+wheel+'<h4 id="truth-stage"></h4><ol>'+["苦","集","滅","道"].map((x,i)=>'<li><strong>'+x+'：</strong><span id="truth-task-'+i+'"></span></li>').join("")+'</ol><p id="truth-locator" class="small"></p><div class="controls"><button type="button" id="truth-prev">往回轉</button><button type="button" id="truth-next">轉到下一層</button><button type="button" id="truth-pali" aria-pressed="true">巴利傳本</button><button type="button" id="truth-han" aria-pressed="false">漢譯傳本</button><button type="button" id="truth-reset">重置查讀輪</button></div><p id="truth-status" role="status"></p></div>'+table+'<div id="s-core" class="source-door"><a class="button secondary" href="./history-research.html#early-core">兩傳承轉法輪原典與段落</a></div></div>';
 const research='<section id="early-core" class="research-sec wide"><div class="container"><h2>轉法輪｜四諦三轉十二行</h2><p id="c11-002">舊命題 C11-002 和 E17 涵蓋多組教法，本節僅准入重新核對的轉法輪共同段落；其餘不因舊索引而自動合格。</p><div id="e17">'+renderQualifiedClaim(truthClaim,truthWitnesses)+'</div><p><a href="./history.html#four-truths">返回查讀輪</a></p></div></section>';
 return {story,research,script:"("+installTruth.toString()+")("+JSON.stringify(truthStages)+");\n"};
}


// R9 batch 142: qualified five aggregates across sutra and Vinaya; keep conflicting wording.
const anattaClaim={"id":"C11-002-R9-02","scopeStatus":"CORE","statement":"色、受、想、行、識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察。","story":"在鹿野苑的教導敘事中，佛陀問比丘：色是恆常的，還是會改變？比丘答無常。無常的事物會令人受苦；對這樣會變易的事物，是否適合認作固定的我？比丘答不適合。受、想、行、識也依同一方式觀察。經文進而要求如實觀察過去、未來與現在、內與外的五類經驗，不執為我；並敘述弟子因不執著而得解脫。這是古經的修行與解脫敘事，不是現代科學對自我或來世的證明。","differences":"巴利SN22.59、四分律及根有破僧事在開首描述無我且不能隨欲控制；現行SA34卻在假設有我時作「不得」，無我時作「得」，與巴利等本表面相反，保留原字，不擅改。五分律所查段直接從無常、苦、非我問答開始，沒有該控制論證，時空分類較短。巴利、雜阿含、四分、五分敘述五位比丘；根有破僧事此段向四人說法，結尾仍計六阿羅漢。巴利以非我、非我所、我非此三重語句作觀；漢譯各本有異我、相在或四重關係等表述，不能當成逐字一致。","limitations":"准入限五本共同的五類、無常、苦、非我之問答、如實觀察及解脫敘事。控制論證及詳細分類留作分本對讀，不宣稱現存SA34已校正。非我不等於身體不存在、放棄自我照護或否認個人責任；虛構茶杯案只是觀察條件和記錄的示意，不驗證非我、不判定修證，也不把五蘊當成五個固定器官。","witnessIds":["E17-SN2259","E17-SA34","E17-DG-VIN","E17-MAHI-VIN","E17-MSV-VIN"]};
const anattaWitnesses=[{"sourceQualification":"EARLY_TEXT","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；未重製現代譯文或電子校本文字","supportedClaimIds":["C11-002-R9-02"],"id":"E17-SN2259","sourceKind":"SUTTA","textKey":"SN22.59","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《相應部》SN 22.59 無我相經","locator":"SN 22.59:1.1–12.4；2.1–5.5 控制論證，6.1–10.1 問答與觀察，11.1–12.3 解脫","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn22/sn22.59_root-pli-ms.json；blob b9fa2679d0ff4b0e4bda9595c9b40787453269be；2026-12-03 正文實讀","url":"https://suttacentral.net/sn22.59/pli/ms","support":"色等非我、若是我則不致病苦且可隨意控制；無常苦變易之問答；各類如實觀與厭離、離欲、解脫。部分重複用省略號表示。","independence":"與各漢譯阿含及不同部派廣律分列，不把同巴利律的平行另算傳承。"},{"sourceQualification":"EARLY_TEXT","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；未重製現代譯文或電子校本文字","supportedClaimIds":["C11-002-R9-02"],"id":"E17-SA34","sourceKind":"SUTTA","textKey":"SA34","transmissionKey":"sarvastivada","transmissionLabel":"漢譯雜阿含（一般歸說一切有部系）","language":"漢文","title":"《雜阿含經》第34經","locator":"T02 no.99 7c13–8a04；7c15–18 得／不得；7c19–27 問答及觀察；7c28–8a04 結尾","version":"CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c13","support":"現存開首「不得／得」與巴利等本反向；但後段明列無常、苦、變易、不見我及我所，五受陰如實觀察與解脫。","independence":"一般歸說一切有部系的漢譯阿含見證，不以漢文語言本身證明獨立性。"},{"sourceQualification":"EARLY_TEXT","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；未重製現代譯文或電子校本文字","supportedClaimIds":["C11-002-R9-02"],"id":"E17-DG-VIN","sourceKind":"VINAYA","textKey":"T1428-789","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部四分律","language":"漢文","title":"《四分律》鹿野苑教導段","locator":"T22 no.1428 789a12–789b04","version":"CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a12","support":"五比丘；色無我、不能隨意令色如此，受想行識同；無常苦變易問答及非我等關係、內外時空觀、厭患不著而解脫；結尾六羅漢。","independence":"法藏部廣律；與同題其他經律的祖源及交流不定，不當作獨立目擊。"},{"sourceQualification":"EARLY_TEXT","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；未重製現代譯文或電子校本文字","supportedClaimIds":["C11-002-R9-02"],"id":"E17-MAHI-VIN","sourceKind":"VINAYA","textKey":"T1421-105","transmissionKey":"mahisasaka","transmissionLabel":"化地部五分律","language":"漢文","title":"《彌沙塞部和醯五分律》鹿野苑教導段","locator":"T22 no.1421 105a15–105a25","version":"CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a15","support":"五比丘、無常苦非我三問，受想行識亦如是；內外與過未現皆如實見非我，厭離無染而解脫；沒有其他傳本開首控制論證。","independence":"化地部廣律的較短見證，不能用其他本補成原文。"},{"sourceQualification":"EARLY_TEXT","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；未重製現代譯文或電子校本文字","supportedClaimIds":["C11-002-R9-02"],"id":"E17-MSV-VIN","sourceKind":"VINAYA","textKey":"T1450-128","transmissionKey":"mulasarvastivada","transmissionLabel":"根本說一切有部破僧事","language":"漢文","title":"《根本說一切有部毘奈耶破僧事》","locator":"T24 no.1450 128b16–128c12","version":"CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T24/T24n1450.xml；blob fa5281cab0dd58357320fd7bd4ff7ad671677c5f；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b16","support":"向四人說法；五蘊無我與疾苦、不能隨意作色，無常苦變壞、四重我關係及時空分類；無可取、無怖畏而證圓寂，四人解脫、世間六阿羅漢。","independence":"根有律傳本，與說一切有部系相關，兩者祖源並非已證獨立；不將五傳本當成五個獨立起源。"}];
const anattaLabels=["色：身體與物質面向","受：苦樂等感受","想：辨識與表象","行：意向等造作","識：識知"];
const anattaVersions=[{"key":"pali","label":"巴利 SN 22.59","loc":"SN 22.59:2.1–10.1","description":"若是我則可隨意令如此；非我故會有病苦且不能任意控制。無常、苦、變易的五類不宜執為我或我所。"},{"key":"sa","label":"雜阿含 34","loc":"T02.7c15–27","description":"原文有我時作「不得」，無我時作「得」，與其他本表面反向。本經後段仍以無常、苦、變易問答，觀察非我非我所；不得擅改前段。"},{"key":"dg","label":"四分律","loc":"T22.789a12–789b04","description":"說色無我與不能隨意控制，受想行識亦如是；列非我、非彼、非彼所、非我所，並敘述厭患而不著。"},{"key":"mahi","label":"五分律","loc":"T22.105a15–25","description":"所查段直接問無常、苦、非我，未列開首控制論證；內外及過未現較短的觀察公式。"},{"key":"msv","label":"根有破僧事","loc":"T24.128b16–128c12","description":"向四人說明無我與疾苦、不能隨欲作色；四重我關係、無可取無怖畏，結尾四人解脫。"}];
function makeAnattaModel(){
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
}
function installAnatta(versions,createModel,doc=document){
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
  const v=versions[version];q("#anatta-version").value=v.key;q("#anatta-version-text").textContent=v.description;q("#anatta-version-loc").textContent=v.loc;
 }
 for(const k of ["touch","release","cool","light","record","reset"])q("#anatta-"+k).addEventListener("click",()=>{model.act(k);if(k==="reset")version=0;paint()});
 q("#anatta-version").addEventListener("change",()=>{const index=versions.findIndex(v=>v.key===q("#anatta-version").value);if(index>=0)version=index;paint()});paint();
}
function buildAnattaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="s-core-variants"')&&historyHtml.includes('id="s-core-senior22"')&&claims.some(x=>x.id==="C11-002")&&["E17","E17B"].every(id=>evidence.some(x=>x.id===id)),"S11_REAL_ANATTA_ROUTE");
 const p=projectQualifiedClaim(anattaClaim,anattaWitnesses);
 const drawing='<svg viewBox="0 0 320 186" width="100%" role="img" aria-label="虛構茶杯案：杯子在桌上或手中，光線改變杯色示意，熱氣可消失"><rect x="10" y="10" width="300" height="166" rx="10" fill="none" stroke="currentColor" stroke-opacity=".45"/><path d="M26 148h268" stroke="#b19061" stroke-width="7" stroke-linecap="round"/><circle cx="255" cy="44" r="19" fill="#c4aa75"/><path d="M255 65v51" stroke="#c4aa75" stroke-width="18" stroke-linecap="round"/><path id="anatta-hand" d="M247 93l-52 21" stroke="#c4aa75" stroke-width="13" stroke-linecap="round" opacity="0"/><g id="anatta-cup" transform="translate(0 0)"><g id="anatta-steam"><path d="M105 81q-11-12 0-24t0-22m19 46q-11-12 0-24t0-22" stroke="currentColor" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/></g><rect id="anatta-cup-body" x="82" y="92" width="65" height="48" rx="8" fill="#858b92"/><path d="M148 102q28-6 26 12t-26 12" fill="none" stroke="#858b92" stroke-width="5"/></g><text x="112" y="165" text-anchor="middle" fill="currentColor" font-size="13">茶杯</text><text x="250" y="165" text-anchor="middle" fill="currentColor" font-size="13">虛構人物</text></svg>';
 const opts=anattaVersions.map(v=>'<option value="'+esc(v.key)+'">'+esc(v.label)+'</option>').join("");
 const versionsStatic=anattaVersions.map(v=>'<article class="story-subbox"><h4>'+esc(v.label)+'</h4><p>'+esc(v.description)+'</p><p class="small">'+esc(v.loc)+'</p></article>').join("");
 const story='<div id="five-aggregates"><h3>五面觀察窗：同一杯茶，情境改變了什麼？</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構茶杯案</h4><p>一位人物看著熱茶。你可以先留存他的自述，再改變光線、拿起或放下杯子、讓茶冷卻。畫面顯示杯子位置與熱氣；五類記錄中，內心部分只是這位虛構人物的自述，不表示所有人都會有同樣的感受或意向。</p><div id="anatta-desk" class="r83-workbench js-only">'+drawing+'<div class="controls"><button type="button" id="anatta-record">留存當下記錄</button><button type="button" id="anatta-touch">模擬拿起杯子</button><button type="button" id="anatta-release">放回桌上</button><button type="button" id="anatta-cool">等待茶冷卻</button><button type="button" id="anatta-light" aria-pressed="false">切換光線</button><button type="button" id="anatta-reset">重置情境</button></div><p id="anatta-status" role="status"></p>'+anattaLabels.map((x,i)=>'<article class="story-subbox"><h4>'+esc(x)+'</h4><p>先前：<span id="anatta-before-'+i+'"></span></p><p>當下：<span id="anatta-now-'+i+'"></span></p></article>').join("")+'<label for="anatta-version">切換古代傳本（不改變茶杯記錄）</label><select id="anatta-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select><p id="anatta-version-text" role="status"></p><p class="small" id="anatta-version-loc"></p></div><div id="anatta-static"><h4>不用操作也可以理解</h4><p>茶杯、接觸、辨識、意向與注意情境可能改變；這個虛構示例只說明如何區分先前和當下的觀察，不用來證明經文中的宗教結論。五類術語不是五個固定器官，亦非這五項示例的全部定義。</p>'+versionsStatic+'</div><div id="s-core-variants" class="source-door"><a href="./history-research.html#anatta-research">五個經律傳本正文及異文</a></div><p id="s-core-senior22"><a href="./history-research.html#e17b">犍陀羅寫本平行線索（研究待查）</a></p></div>';
 const research='<section id="anatta-research" class="research-sec wide"><div class="container"><h2>無我相經｜五類身心與傳本異文</h2>'+renderQualifiedClaim(anattaClaim,anattaWitnesses)+'<aside id="e17b" data-scope="PENDING" class="story-subbox"><h3>更多平行見證：本批不增計獨立來源</h3><p>雪梨大學 Allon、Majcher、McCrabb 2020 年 RS22.02 數位校勘出版索引列出犍陀羅、梵文、藏文及其他經律。<a href="https://gandhari-texts.sydney.edu.au/edition/a%E1%B9%87atvalak%E1%B9%A3a%E1%B9%87a-sutra/">正式校勘出版入口</a>（DOI 10.30722/JGBT.2020.001）；本批確認出版及平行索引，未重讀原卷逐行或確認所有獨立性。舊E17B保留歷史。</p><p>另實讀義淨譯 <a href="https://cbetaonline.dila.edu.tw/zh/T02n0102_p0499c05">T102《佛說五蘊皆空經》T02.499c05–27</a>，CBETA固定版8ebac86d00719479db5777dc6cd77ba111c3067a；blob 63bc5be67b33ccce7ff72a18bba2e6341c51b17b；含三苦與四重我關係等表述。與其他傳承獨立性未核定，不以另一漢譯增加獨立家族。</p></aside><p><a href="./history.html#five-aggregates">返回五面觀察窗</a></p></div></section>';
 return {story,research,script:"("+installAnatta.toString()+")("+JSON.stringify(anattaVersions)+","+makeAnattaModel.toString()+");\n"};
}

const dependentClaim={"id":"C11-004-R9-01","scopeStatus":"CORE","statement":"緣起十二支：苦聚的集起和止息有條件關係。","story":"經文記載佛陀向比丘解說：無明緣行，行緣識，依次是名色、六入、觸、受、愛、取、有、生、老死，說明整體苦聚的集起。巴利分析經逐支解說後，說無明無餘離貪而止息時，行止息，乃至苦聚止息；漢譯雜阿含另有相應的止息公式。這是古經的教說敘事。","differences":"SN12.2 在舍衛城，從老死逆序解釋支分；SA298 在拘留搜調牛聚落，從無明順序解釋，開首明列此有故彼有、此起故彼起。無明的知識範圍、名的組成、受及愛的分類不同：巴利受與愛各分六類，漢譯分三類；巴利名包含受、想、思、觸、作意，漢譯名為四無色陰，含識。SA296 完整列支並有老病死等；SA299 有止息簡式，並單獨記載比丘問緣起是否佛或他人所造，如來答非二者所造而是覺知演說；此問答只屬該本，不作共有故事。不可拼接成各本逐字相同。","limitations":"只准入兩早期傳承共同十二支及苦聚集起止息方向。四篇見證只屬兩條傳承家族，不代表四個獨立起源；其他短長公式的年代先後尚未判定。不可由此證明輪迴、任一疾病由無明造成，或把每個環節理解成必然按時間依序發生。以下查讀圖只是抽象文本模型，非心理學實驗、修證分數或現實苦痛的療效保證。","witnessIds":["E17-SN122","E17-SA298","E33-SA296","E33-SA299"]};
const dependentWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；不重製現代譯文或校本文字","supportedClaimIds":["C11-004-R9-01"],"id":"E17-SN122","textKey":"SN12.2","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《相應部》SN 12.2 分別經","locator":"SN12.2:1.1–15.7；2.2–13集起，3.1–14.3支分，15.1–6集起止息","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn12/sn12.2_root-pli-ms.json；blob 22fcfa11b9b556a038c35a3a5063023ed42921db；2026-12-03 正文實讀","url":"https://suttacentral.net/sn12.2/pli/ms","support":"完整列十二支、苦聚集起，逆序逐支定義；末尾無明無餘離貪止息至苦聚止息，部分中間連鎖節略。","independence":"不同於漢譯雜阿含的傳承見證；不以同一巴利其他經增加家族數。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；不重製現代譯文或校本文字","supportedClaimIds":["C11-004-R9-01"],"transmissionKey":"sarvastivada","transmissionLabel":"漢譯雜阿含（一般歸說一切有部系）","language":"漢文","version":"CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀","independence":"同一漢譯雜阿含三經只算一傳承；與巴利有共同祖源及交流的可能，非獨立目擊。","id":"E17-SA298","textKey":"SA298","title":"《雜阿含經》第298經","locator":"T02 no.99 85a11–85b20；85a14–16法說，85a17–85b19義說","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a11","support":"此有故彼有、此起故彼起，緣無明行乃至苦聚集；依無明至老死順序逐支義說，名、受、愛的分類有異。本經未另列止息式。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；不重製現代譯文或校本文字","supportedClaimIds":["C11-004-R9-01"],"transmissionKey":"sarvastivada","transmissionLabel":"漢譯雜阿含（一般歸說一切有部系）","language":"漢文","version":"CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀","independence":"同一漢譯雜阿含三經只算一傳承；與巴利有共同祖源及交流的可能，非獨立目擊。","id":"E33-SA296","textKey":"SA296","title":"《雜阿含經》第296經","locator":"T02 no.99 84b12–84c10；84b14–26因緣法及緣生法","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0084b12","support":"列完整十二支及老病死憂悲惱苦；如來覺知、演說，非由如來是否出世決定。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；不重製現代譯文或校本文字","supportedClaimIds":["C11-004-R9-01"],"transmissionKey":"sarvastivada","transmissionLabel":"漢譯雜阿含（一般歸說一切有部系）","language":"漢文","version":"CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀","independence":"同一漢譯雜阿含三經只算一傳承；與巴利有共同祖源及交流的可能，非獨立目擊。","id":"E33-SA299","textKey":"SA299","title":"《雜阿含經》第299經","locator":"T02 no.99 85b21–85c02；85b23–29問答及集起止息","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b21","support":"比丘問緣起是否佛或他人所作，答非二者所作；無明行乃至苦聚集、無明滅故行滅乃至苦聚滅。"}];
const dependentRows=[["無明","不如實知道","SN12.2:14.1–3：不知苦、集、滅、導向苦止息之道。","T02.85a17–25：另列不知前後際、內外、業報、佛法僧、善惡、緣起及六觸入處等。"],["行","身口意造作","SN12.2:13.1–4：身行、語行、心行。","T02.85a25–26：身行、口行、意行。"],["識","識知","SN12.2:12.1–4：眼耳鼻舌身意六識。","T02.85a26–28：六識身。"],["名色","身心範疇","SN12.2:11.1–7：名為受、想、思、觸、作意；色為四大及依四大之色。","T02.85a28–85b02：名為受、想、行、識四無色陰；色為四大及四大所造色。"],["六入","六個感官及意的領域","SN12.2:10.1–3：眼耳鼻舌身意六處。","T02.85b02–04：六內入處。"],["觸","接觸","SN12.2:9.1–4：六類觸。","T02.85b04–06：六觸身。"],["受","感受","SN12.2:8.1–4：六種由眼等觸而生的受。","T02.85b06–07：苦、樂、不苦不樂三受。"],["愛","渴求","SN12.2:7.1–4：色聲香味觸法六類愛。","T02.85b07–08：欲愛、色愛、無色愛。"],["取","執取","SN12.2:6.1–4：欲、見、戒禁、自我論等四取。","T02.85b08–09：欲取、見取、戒取、我取。"],["有","存在或生存領域","SN12.2:5.1–4：欲有、色有、無色有。","T02.85b09–10：欲有、色有、無色有。"],["生","出生或生成","SN12.2:4.1–3：眾生出生、諸蘊顯現、取得諸處。","T02.85b10–13：出生，得陰、界、入處與命根。"],["老死","衰老與死亡","SN12.2:3.1–7：衰老、諸根衰退、死亡及諸蘊破壞等。","T02.85b13–19：衰老形貌、行動困難、身壞、壽盡、命滅、捨陰等。"]];

function makeDependentModel(){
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
}
function installDependent(rows,createModel,doc=document){
 const root=doc.getElementById("dependent-origination");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
  const s=model.state(),r=rows[s.cursor],a=s.mode==="arise";
  for(let i=0;i<rows.length;i++){
   const t=q("#dep-tile-"+i);t.setAttribute("data-shown",String(i<s.count));t.setAttribute("fill",a?"#bb8a42":"#328369");t.setAttribute("fill-opacity",i<s.count?".32":"0");t.setAttribute("stroke-width",i===s.cursor?"3":"1");
  }
  q("#dep-arise").setAttribute("aria-pressed",String(a));q("#dep-cease").setAttribute("aria-pressed",String(!a));
  q("#dep-next").disabled=s.count===12;q("#dep-back").disabled=s.count===0;
  q("#dep-inspect").value=String(s.cursor);q("#dep-label").textContent=r[0]+"｜"+r[1];q("#dep-pali").textContent=r[2];q("#dep-han").textContent=r[3];
  q("#dep-count").textContent=(a?"集起":"止息")+"：已展開 "+s.count+" / 12 個環節。"+(s.count===12?" 已讀完示意鏈，不表示現實的苦已止息。":"")+" 另一方向的查讀位置獨立保留。";
  q("#dep-formula").textContent=a?"集起方向：無明緣行，乃至苦聚集。":"止息方向：無明滅則行滅，乃至苦聚滅。經文部分環節使用省略語。";
 }
 for(const k of ["arise","cease","next","back","reset"])q("#dep-"+k).addEventListener("click",()=>{model.act(k);paint()});
 q("#dep-inspect").addEventListener("change",()=>{model.act("inspect",Number(q("#dep-inspect").value));paint()});paint();
}
function buildDependentSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('data-field-row="src-early-l0259"')&&historyHtml.includes('href="./history-research.html#c11-004"')&&claims.some(c=>c.id==="C11-004")&&["E17","E33"].every(id=>evidence.some(e=>e.id===id)),"S11_REAL_DEPENDENT_ROUTE");
 const p=projectQualifiedClaim(dependentClaim,dependentWitnesses);
 const pos=i=>{const r=Math.floor(i/4),c=i%4;return [12+(r%2===0?c:3-c)*83,12+r*61]};
 const edges=dependentRows.slice(0,-1).map((_,i)=>{const a=pos(i),b=pos(i+1);return '<path d="M'+(a[0]+34)+' '+(a[1]+20)+' L'+(b[0]+34)+' '+(b[1]+20)+'" stroke="currentColor" opacity=".25" stroke-width="2" fill="none"/>'}).join("");
 const tiles=dependentRows.map((r,i)=>{const [x,y]=pos(i);return '<g><rect id="dep-tile-'+i+'" x="'+x+'" y="'+y+'" width="68" height="40" rx="8" fill="#bb8a42" fill-opacity="0" stroke="currentColor"/><text x="'+(x+34)+'" y="'+(y+16)+'" text-anchor="middle" font-size="11" fill="currentColor">'+(i+1)+'</text><text x="'+(x+34)+'" y="'+(y+32)+'" text-anchor="middle" font-size="14" fill="currentColor">'+esc(r[0])+'</text></g>'}).join("");
 const svg='<svg viewBox="0 0 342 190" width="100%" role="img" aria-label="十二個緣起支分依序排列，逐步顯示集起或止息的文本關係">'+edges+tiles+'</svg>';
 const options=dependentRows.map((r,i)=>'<option value="'+i+'">'+(i+1)+'．'+esc(r[0])+'</option>').join("");
 const staticRows=dependentRows.map((r,i)=>'<article class="story-subbox"><h4>'+(i+1)+'．'+esc(r[0])+'｜'+esc(r[1])+'</h4><p><strong>巴利：</strong>'+esc(r[2])+'</p><p><strong>漢譯：</strong>'+esc(r[3])+'</p></article>').join("");
 const story='<div id="dependent-origination"><h3>十二扇窗：讀出苦如何集起與止息</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>兩傳承的差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>每前進一步，圖上多亮起一個環節；可倒退、改讀另一方向，也可直接查閱某一環節。燈亮不表示一個人必然經歷十二個連續時刻。</p><div class="r83-workbench js-only">'+svg+'<div class="controls" role="group" aria-label="閱讀方向"><button id="dep-arise" type="button" aria-pressed="true">集起方向</button><button id="dep-cease" type="button" aria-pressed="false">止息方向</button></div><p id="dep-formula"></p><p id="dep-count" role="status"></p><div class="controls"><button id="dep-next" type="button">展開下一環節</button><button id="dep-back" type="button">退回一環節</button><button id="dep-reset" type="button">重新查讀</button></div><label for="dep-inspect">直接比較各本支分定義</label><select id="dep-inspect" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><div class="story-subbox"><h4 id="dep-label"></h4><p id="dep-pali"></p><p id="dep-han"></p></div></div><div id="dep-static"><h4>完整文字對讀（不需操作）</h4><p>集起：無明、行、識、名色、六入、觸、受、愛、取、有、生、老死與苦聚。止息：無明滅則行滅，乃至苦聚滅；經文有省略句，不補寫成逐字原文。以下是各本定義的自撰白話。</p>'+staticRows+'</div><p class="source-door"><a id="dep-source" href="./history-research.html#dependent-research">SN 12.2、SA 296／298／299 正文與異文</a></p></div>';
 const research='<section id="dependent-research" class="research-sec wide"><div class="container"><h2>緣起｜十二支及各本定義</h2><p id="c11-004">舊C11-004、E33與E17為混合命題；本節只准入本次核證的緣起共同骨架及止息方向，其他材料不自動准入。</p>'+renderQualifiedClaim(dependentClaim,dependentWitnesses)+'<h3>逐支摘要對讀</h3>'+staticRows+'<aside data-scope="PENDING" class="story-subbox"><h3>更多平行見證待確認</h3><p>梵文電子校本（<a href="https://www.gretil.uni-goettingen.de/gretil/corpustei/transformations/html/sa_pratItyasamutpAdAdivibhaGganirdezasUtra.htm">GRETIL，Vaidya 1961，第117頁起</a>）、增壹阿含49.5、藏譯 Toh 211 為後續對讀線索；本輪未完成全文與傳承獨立性審查，不計CORE。最早形式與其他支序亦待核。</p></aside><p><a href="./history.html#dependent-origination">返回十二扇窗</a></p></div></section>';
 return {story,research,script:"("+installDependent.toString()+")("+JSON.stringify(dependentRows)+","+makeDependentModel.toString()+");\n"};
}

const pathClaim={"id":"C11-002-R9-03","scopeStatus":"CORE","statement":"八正道的八支是兩早期傳承共同保留的修行框架，並非八種得分。","story":"早期經文將正見、正志（正思惟）、正語、正業、正命、正方便（正精進）、正念、正定列為修行的八個面向。其共同方向包含遠離貪欲、瞋恚與傷害，避免不善的言語、行為和生活方式，努力止息不善、發展善法，培養念與定。各經對這些面向有不同的具體說明；不能把一種現代練習當作全套八正道。","differences":"SN45.8 的正見是四諦之知；SA784、MA189 的正見段另列施、善惡業報、此世彼世等。SA783 僅列八支，並將目的表達為斷貪瞋癡。SN45.8 正業原文 abrahmacariyā 指非梵行；SA784 作婬，MA189 作邪婬，不把出家與一般在家規範混同。SN45.8 完整列四禪，SA784 以心不亂等表達定，MA189 略說至第四禪；精進四項在 MA189 與 SN45.8 次序不同。MA189 另說學人八支、無學十支。","limitations":"只准入共同八支框架與逐項可定位的交集；漢譯阿含三經保守合計一條傳承家族。不將各本定義拼成逐字相同；不由經典的業報或解脫敘事主張科學證實。下面的群組訊息情境是現代虛構演練，僅操作查證、言語與改正，不代表證得正念、禪定或其他修證。","witnessIds":["E17-SN458","E17-SA783","E17-SA784","E17-MA189"]};
const pathWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰摘要，不重製現代譯文","supportedClaimIds":["C11-002-R9-03"],"id":"E17-SN458","textKey":"SN45.8","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《相應部》SN 45.8 分別經","locator":"SN45.8:1.1–10.7；3–10 八支分別","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn45/sn45.8_root-pli-ms.json；blob f114637d34c6054d03c83481be56cb03593be8d5；2026-12-03 正文實讀","url":"https://suttacentral.net/sn45.8/pli/ms","support":"正見四諦之知；正志離欲、不瞋、不害；四語、三業、正命、四精進、四念住、四禪。","independence":"與漢譯阿含不同傳承；同一巴利其他經不增加家族數。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰摘要，不重製現代譯文","supportedClaimIds":["C11-002-R9-03"],"transmissionKey":"sarvastivada-related","transmissionLabel":"漢譯阿含（保守合計有部系）","language":"漢文","independence":"漢譯阿含間保守合計一個傳承家族；與巴利有共同祖源及交流可能，不當成獨立目擊。","version":"CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 正文實讀","id":"E17-SA783","textKey":"SA783","title":"《雜阿含經》第783經","locator":"T02 no.99 202c12–29","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0202c12","support":"阿難回答梵志出家的目的在斷貪瞋癡，列出八支，未逐項定義。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰摘要，不重製現代譯文","supportedClaimIds":["C11-002-R9-03"],"transmissionKey":"sarvastivada-related","transmissionLabel":"漢譯阿含（保守合計有部系）","language":"漢文","independence":"漢譯阿含間保守合計一個傳承家族；與巴利有共同祖源及交流可能，不當成獨立目擊。","version":"CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 正文實讀","id":"E17-SA784","textKey":"SA784","title":"《雜阿含經》第784經","locator":"T02 no.99 203a01–18","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a01","support":"正邪八支對照，正見另含施與業報；正志、四語、三業及合法資具、精勤、念與心定。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰摘要，不重製現代譯文","supportedClaimIds":["C11-002-R9-03"],"transmissionKey":"sarvastivada-related","transmissionLabel":"漢譯阿含（保守合計有部系）","language":"漢文","independence":"漢譯阿含間保守合計一個傳承家族；與巴利有共同祖源及交流可能，不當成獨立目擊。","id":"E17-MA189","textKey":"MA189","title":"《中阿含經》第189經 聖道經","locator":"T01 no.26 735c01–736b24；735c15–29 正見，736a01–b17 支分，736b18–24 八／十支","version":"CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0735c01","support":"七支資助正定，正邪支分與方便、念的配合；四精進、身受心法觀、第四禪；學人八支、無學十支。"}];
const pathRows=[["正見","認識修行方向","四諦之知（3.1–3.3）","SA784、MA189 正見段列施、業報、此世彼世等；不宣稱實證。"],["正志／正思惟","放下傷害與瞋恚","離欲、不瞋、不害（4.1–4.3）","SA784、MA189 亦列三類。"],["正語","避免傷人的言語","不妄語、離間、粗惡、無益言語（5.1–5.3）","SA784、MA189 同列四類。"],["正業","約束行為","遠離殺生、不與取、非梵行（6.1–6.3；比丘修行語境）","SA784 作婬，MA189 作邪婬；保留戒行語境差異。"],["正命","以正當方式生活","捨邪命、以正命生活（7.1–7.3）","SA784、MA189 著重如法取得出家生活資具。"],["正方便／正精進","培養善、止息不善","四項精進（8.1–8.6）","MA189 亦列四項，先斷已生惡再防未生惡；SA784 概括精勤。"],["正念","以念觀察身心","身、受、心、法觀（9.1–9.6）","MA189 略列內身至覺、心、法；SA784 著重憶念不失。"],["正定","培養心的安定","四禪各別說明（10.1–10.7）","SA784 心不亂等；MA189 略至第四禪，不補寫未見細節。"]];

function makePathModel(){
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
}
function installPath(rows,makeModel,doc=document){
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
}
function buildPathSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('data-field-row="src-early-l0260"')&&claims.some(c=>c.id==="C11-002")&&evidence.some(e=>e.id==="E17"),"S11_REAL_EIGHTFOLD_ROUTE");
 const p=projectQualifiedClaim(pathClaim,pathWitnesses);
 const cards=pathRows.map((r,i)=>'<article class="story-subbox"><h4>'+(i+1)+'．'+esc(r[0])+'｜'+esc(r[1])+'</h4><p><strong>巴利：</strong>'+esc(r[2])+'</p><p><strong>漢譯：</strong>'+esc(r[3])+'</p></article>').join("");
 const story='<div id="eightfold-path"><h3>八正道：一則還沒有送出的訊息</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構情境｜早餐店找零爭議</h4><p>群組草稿指控店員偷錢。你可以檢查虛構收據、改寫草稿、送出或不傳；如果已送出，可以再補充更正，原訊息仍留在對話紀錄。此示例只示範局部行動與可見後果。</p><div class="r83-workbench js-only"><div class="story-subbox"><h4>查證桌</h4><p id="path-receipt"></p><h4>待送草稿</h4><p id="path-draft"></p><div class="controls"><button id="path-inspect" type="button">檢視收據</button><button id="path-revise" type="button">修改草稿</button><button id="path-send" type="button">送到群組</button><button id="path-correct" type="button">補充更正</button><button id="path-reset" type="button">重來</button></div></div><div class="story-subbox" aria-live="polite"><h4>群組已收到的原訊息</h4><p id="path-inbox"></p><h4>後續更正</h4><p id="path-correction"></p></div><p id="path-status" role="status"></p></div><div id="path-static"><h4>完整文字對讀（不需操作）</h4><p>先查證收據只見差額而不見故意偷竊，便可修改未送出的指控；若已傳，補充更正並不抹去原訊息。現代情境不等同古代經文、心理學實驗或修證結果。</p>'+cards+'</div><p class="source-door"><a id="path-source" href="./history-research.html#eightfold-research">SN45.8、SA783／784、MA189 原典與異文</a></p></div>';
 const research='<section id="eightfold-research" class="research-sec wide"><div class="container"><h2>八正道｜共同框架與異文</h2><p>舊 C11-002 與 E17 之混合材料不自動准入；本節僅核證八支共同框架及列明的交集。</p>'+renderQualifiedClaim(pathClaim,pathWitnesses)+'<h3>逐支自撰摘要</h3>'+cards+'<aside data-scope="PENDING" class="story-subbox"><h3>待核線索</h3><p>單譯 T112 已實讀指定正文，但傳承獨立性與異文來源尚待確認；不增加 CORE 見證，不以其特有儀式敘述替代共同八支。其餘梵、藏等平行本尚待正文校勘。</p></aside><p><a href="./history.html#eightfold-path">返回群組訊息情境</a></p></div></section>';
 return {story,research,script:"("+installPath.toString()+")("+JSON.stringify(pathRows)+","+makePathModel.toString()+");\n"};
}

const mindfulnessClaim={"id":"C11-003-R9-01","scopeStatus":"CORE","statement":"四念住共同教導觀察身、受、心、法，辨識經驗和修行條件，不只是追求放鬆。","story":"兩本經把場景放在拘樓地區。佛陀向比丘解說以身、感受、心、法四方面安立念，目的是淨化、越過憂苦並走向解脫。身的觀察包括行住坐臥、日常活動、呼吸、身體構成、諸界及身體死後會敗壞。像有視力的人辨認容器裡的種子，經文以此比喻辨認身體各部分，而不是把外表當成全部。感受方面，知道樂、苦、不苦不樂；心方面，知道有欲、瞋、癡或沒有這些狀態；法方面，觀察五蓋、六處與繫縛、七覺支等是否生起以及止息或培育。經文以修習四念住通往解脫作結，不能把它縮減成短暫放鬆或自我感覺良好。","differences":"MN10 明列身、受、心、法內外及生滅等重複公式，呼吸先於姿勢；MA98 先列姿勢，身觀另有善念對治、心治心、四禪譬喻、光明想、受觀相，四界與空、識共列六界；巴利身體構成用雙口袋與多種穀物，漢譯用容器與種子。巴利法觀順序是五蓋、五取蘊、六處、七覺支、四諦；MA98 是六處、五蓋、七覺支，未在該節列五取蘊及四諦。MA98 感受另明列身、心、食、無食、欲、無欲。兩本都敘述修習可望證究竟智或不還，但期限表述不同（MA98另有朝暮昇進）；不把它寫為當代療效或期限承諾。","limitations":"本節只准入MN10／MA98具體交集；增壹阿含12.1正文已讀但部派歸屬不確定，不額外計家族。死屍與不淨觀保留為古代經文內容，非厭惡身體或停止照護的建議；不要求讀者實地觀屍。四界、六界屬古代觀察框架，不是現代物理學。虛構自修室只是辨識與留存記錄的示意；不測量讀者的心、不判定五蓋已永斷、不承諾修證。","witnessIds":["E17-MN10","E17-MA98"]};
const mindfulnessWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；未重製現代譯文或校本文字","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","independence":"與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。","id":"E17-MN10","textKey":"MN10","title":"《中部》MN 10 念住經","locator":"MN10:1.1–47.5；3.2–5 四念住；4–31 身；32–33 受；34–35 心；36–45 法；46–47 結語","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/mn/mn10_root-pli-ms.json；blob 3bade84539810d63dc717174134340d780e818fe；2026-12-03 正文實讀","url":"https://suttacentral.net/mn10/pli/ms","support":"四念住、身體活動及構成、受與心狀態、法觀五蓋、六處、七覺支等；譬喻穀物袋與解脫結語。","supportedClaimIds":["C11-003-R9-01"]},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；未重製現代譯文或校本文字","transmissionKey":"sarvastivada","transmissionLabel":"漢譯中阿含（一般歸說一切有部系）","language":"漢文","version":"CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 實讀指定正文","independence":"不同於巴利的早期中阿含系傳本；祖源與交流路徑不定，不以語言或現存譯本數證明歷史事件。","id":"E17-MA98","textKey":"MA98","title":"《中阿含經》第98經〈念處經〉","locator":"T01 no.26 582b07–584b28；582b18–583c23 身；583c24–584a05 覺；584a06–14 心；584a14–584b15 法；584b16–28 結尾","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582b07","support":"四念處、身觀多個練習與種子容器譬喻，苦樂等覺、心狀態、六處、五蓋及七覺支、修習結果。","supportedClaimIds":["C11-003-R9-01"]}];
const mindfulnessRows=[["身｜身體活動與構成","MN10:4–31；MA98 T01.582b20–583c23","行住坐臥及日常活動能被認識；呼吸長短、身體各部分、諸界與死後敗壞。種子譬喻是辨認內容，不是貶低身體。"],["受（覺）｜感受","MN10:32–33；MA98 T01.583c24–584a05","知道苦、樂、不苦不樂；各本再細分的用語不同。不是要求把所有苦感變成樂感。"],["心｜心的狀態","MN10:34–35；MA98 T01.584a06–14","知道有欲或無欲、有瞋或無瞋、有癡或無癡，另有定與不定、解脫與不解脫等。認出狀態不等於永久斷除。"],["法｜修行中的條件","MN10:36–37、40–43；MA98 T01.584a14–584b15","五蓋（欲貪、瞋恚、昏沉睡眠、掉舉悔、疑）、六處與繫縛、七覺支（念、擇法、精進、喜、輕安、定、捨）。觀察有無、生起及止息或修習，不是把任何外界物品叫作法念住。"]];
const jhanaClaim={"id":"C11-003-R9-02","scopeStatus":"CORE","statement":"四禪的共同經文框架與四個譬喻呈現離欲、喜樂、捨及念的不同狀態。","story":"經典描述修行者遠離欲與不善法，初禪有尋伺（漢譯有覺有觀）與離生喜樂；第二禪尋伺止息、心統一，有定生喜樂；第三禪離喜、住捨與念，身受樂；第四禪離苦樂、先前憂喜已止息，不苦不樂、捨與念清淨。經文用四個生活中的譬喻讓抽象狀態更容易理解：浴師把水拌入澡豆使內外濕潤；泉水從水池底部湧出，遍滿全池；蓮花生長在水中，根莖花葉皆浸潤；白衣覆蓋從頭到身體。這些譬喻說明遍滿，不是用來證明禪定的生理機制。","differences":"MN39:15–18 把四譬喻逐一與初至四禪的公式相連，第一譬喻還說浴粉團不滴水；第二特別說無外來水與降雨；第四為白布連頭覆身。MA98 T01.582c20–583a21 把相應四個譬喻放在身念處內，用離生喜樂、定生喜樂、無喜生樂、清淨心遍滿的描述，第四為七肘或八肘衣從頭至足。DN33／DA9 直接明列四禪，SN45.8另把四禪列作正定；漢譯DA9第三禪作捨、念、進，與巴利 sati/sampajañña 等譯語不完全一致。","limitations":"只准入巴利與漢譯早期經藏共同四禪及四譬喻的實質對應；同一巴利的MN39、DN33、SN45.8不重算家族；中阿含與長阿含是兩種傳承系的保守見證，不表示各自全然獨立。譬喻是古代教學文學，不是操作指令或腦科學模型；圖形覆蓋程度只代表圖中物件，不測量禪定，不以點擊、時間、感受給修證評級。","witnessIds":["E17-MN39-JHANA","E17-MA98-JHANA","E17-DN33-JHANA","E17-DA9-JHANA","E17-SN458-JHANA"]};
const jhanaWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；未重製現代譯文或校本文字","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","independence":"與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。","id":"E17-MN39-JHANA","textKey":"MN39","title":"《中部》MN 39 大馬邑經","locator":"MN39:15.1–18.4","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/mn/mn39_root-pli-ms.json；blob 94eb63725f8f73f2d2fdcbf09e80edfbc93bac2d；2026-12-03 實讀指定段落","url":"https://suttacentral.net/mn39/pli/ms","support":"四禪公式與澡豆、池泉、蓮花、白布譬喻逐一並列。","supportedClaimIds":["C11-003-R9-02"]},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；未重製現代譯文或校本文字","transmissionKey":"sarvastivada","transmissionLabel":"漢譯中阿含（一般歸說一切有部系）","language":"漢文","version":"CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 實讀指定正文","independence":"不同於巴利的早期中阿含系傳本；祖源與交流路徑不定，不以語言或現存譯本數證明歷史事件。","id":"E17-MA98-JHANA","textKey":"MA98","title":"《中阿含經》第98經〈念處經〉四譬喻","locator":"T01 no.26 582c20–583a21","url":"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c20","support":"身觀中的離生喜樂、定生喜樂、無喜生樂與清淨心；四譬喻皆描述遍滿。","supportedClaimIds":["C11-003-R9-02"]},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；未重製現代譯文或校本文字","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","independence":"與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。","id":"E17-DN33-JHANA","textKey":"DN33","title":"《長部》DN 33 眾集經","locator":"DN33:1.11.19–23","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/dn/dn33_root-pli-ms.json；blob f89d130e88f7be1d12042272005620d4f44722d8；2026-12-03 指定段落實讀","url":"https://suttacentral.net/dn33/pli/ms","support":"直接列舉四禪及四個公式，不含四譬喻。","supportedClaimIds":["C11-003-R9-02"]},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；未重製現代譯文或校本文字","id":"E17-DA9-JHANA","textKey":"DA9","transmissionKey":"dharmaguptaka","transmissionLabel":"漢譯長阿含（一般歸法藏部系）","language":"漢文","title":"《長阿含經》第9經〈眾集經〉","locator":"T01 no.1 50c18–23","version":"CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0001.xml；blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03 指定正文實讀","url":"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0050c18","support":"直接列四禪：覺觀、離生喜樂，定生喜樂，離喜捨念進，離苦樂與捨念清淨。","independence":"長阿含系不同於巴利和漢譯中阿含系；部派歸屬依通行研究，祖源及交流不定。","supportedClaimIds":["C11-003-R9-02"]},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；未重製現代譯文或校本文字","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","independence":"與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。","id":"E17-SN458-JHANA","textKey":"SN45.8","title":"《相應部》SN 45.8 分別經","locator":"SN45.8:10.1–6","version":"SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn45/sn45.8_root-pli-ms.json；blob f114637d34c6054d03c83481be56cb03593be8d5；2026-12-03 指定正文實讀","url":"https://suttacentral.net/sn45.8/pli/ms","support":"正定定義明列四禪，與DN33公式相應。","supportedClaimIds":["C11-003-R9-02"]}];
const jhanaRows=[["澡豆拌水","初禪：離欲與不善，有尋伺、離生喜樂。","浴師把水與澡豆拌勻，內外濕潤；MN39另說不滴水。","MN39:15.1–5；MA98 T01.582c20–26"],["池底山泉","第二禪：尋伺止息，心統一，定生喜樂。","清水由池底湧出而遍滿全池，不必由四方流入。","MN39:16.1–4；MA98 T01.582c27–583a06"],["水中蓮花","第三禪：離喜、住捨與念，身受樂。","蓮花在水中生長，從根到花葉都受水浸潤。","MN39:17.1–4；MA98 T01.583a07–14"],["白衣覆身","第四禪：離苦樂，不苦不樂，捨念清淨。","白衣覆身；MA98另描述七肘或八肘、從頭至足。","MN39:18.1–4；MA98 T01.583a15–21"]];

function makeMindfulnessModel(){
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
}
function installMindfulness(createModel,doc=document){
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
}
function buildMindfulnessSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('data-field-row="src-early-l0261"')&&claims.some(c=>c.id==="C11-003")&&evidence.some(e=>e.id==="E17"),"S11_REAL_MINDFULNESS_ROUTE");
 const p=projectQualifiedClaim(mindfulnessClaim,mindfulnessWitnesses);
 const cards=mindfulnessRows.map(r=>'<article class="story-subbox"><h4>'+esc(r[0])+'</h4><p>'+esc(r[2])+'</p><p class="small">'+esc(r[1])+'</p></article>').join("");
 const svg='<svg viewBox="0 0 320 180" width="100%" role="img" aria-label="虛構自修室：人物可坐下或行走，手機可亮起或收起"><rect x="12" y="10" width="296" height="155" rx="10" fill="none" stroke="currentColor" opacity=".4"/><path d="M28 146h264" stroke="#b19061" stroke-width="5"/><path d="M72 107h53v34" fill="none" stroke="currentColor" stroke-width="4"/><g id="mind-person" stroke="#bd9b70" stroke-width="9" stroke-linecap="round" fill="none"><circle cx="100" cy="59" r="13" fill="#bd9b70" stroke="none"/><path d="M100 78v30m0-18 29 8"/><path id="mind-legs" d="M100 108l26 0 0 32"/></g><path d="M198 98h78m-68 0v44m58-44v44" stroke="#b19061" stroke-width="5"/><g id="mind-phone" opacity=".2"><rect x="220" y="58" width="29" height="38" rx="5" fill="#6c96c8" stroke="currentColor"/><path d="M224 66h21m-21 7h15" stroke="#fff" stroke-width="2"/></g><text x="236" y="124" fill="currentColor" text-anchor="middle" font-size="13">手機</text></svg>';
 const story='<div id="mindfulness-four"><h3>四面觀察窗：同一個人，四種記錄</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構自修室</h4><p>先留存當下記錄，再讓人物坐下或行走、看到商品通知、收起手機。身體動作是畫面，感受與心境是這位虛構人物的自述；欲貪蓋只是示例，不作讀者診斷。</p><div class="r83-workbench js-only">'+svg+'<div class="controls"><button id="mind-record" type="button">留存四面記錄</button><button id="mind-posture" type="button">切換坐／行</button><button id="mind-notice" type="button">手機顯示商品通知</button><button id="mind-putaway" type="button">收起手機</button><button id="mind-reset" type="button">重來</button></div><p id="mind-status" role="status"></p>'+mindfulnessRows.map((r,i)=>'<article class="story-subbox"><h4>'+esc(r[0])+'</h4><p>先前：<span id="mind-before-'+i+'"></span></p><p>目前：<span id="mind-now-'+i+'"></span></p></article>').join("")+'</div><div id="mind-static"><h4>四念住原典對讀（不用操作）</h4><p>虛構人物可能在看到商品後自述欲貪與樂受，收起手機後自述當下未察覺欲貪；這不是所有人的因果定律，更不是已斷欲貪。</p>'+cards+'</div><p class="source-door"><a id="mind-source" href="./history-research.html#mindfulness-research">MN10／MA98 原典、異文及待查平行本</a></p></div>';
 const research='<section id="mindfulness-research" class="research-sec wide"><div class="container"><h2>四念住｜共同內容及差異</h2><p>原 C11-003／E17 混合材料按具體命題限定遷移。</p>'+renderQualifiedClaim(mindfulnessClaim,mindfulnessWitnesses)+cards+'<aside data-scope="PENDING" class="story-subbox"><h3>額外平行本（不增加家族數）</h3><p><a href="https://cbetaonline.dila.edu.tw/zh/T02n0125_p0568a01">增壹阿含12.1</a> T02.568a01–569b12，CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2，已實讀正文。四意止共同框架；開場舍衛城，身觀不列呼吸、姿勢與日常活動，另有身孔譬喻；法觀列七覺意與四禪。部派歸屬尚不確定，待查。DN22 同巴利傳承不另計，SHT11等殘片尚未取得正文。平行索引：<a href="https://suttacentral.net/mn10">SuttaCentral MN10</a>。</p></aside><p><a href="./history.html#mindfulness-four">返回四面觀察窗</a></p></div></section>';
 return {story,research,script:"("+installMindfulness.toString()+")("+makeMindfulnessModel.toString()+");\n"};
}
function makeJhanaModel(){
 let scene=0,steps=[0,0,0,0];
 return {state:()=>({scene,steps:[...steps]}),act(k,n){
 if(k==="scene"&&Number.isInteger(n)&&n>=0&&n<4)scene=n;
 if(k==="add")steps[scene]=Math.min(3,steps[scene]+1);
 if(k==="undo")steps[scene]=Math.max(0,steps[scene]-1);
 if(k==="reset")steps=[0,0,0,0];
 return {scene,steps:[...steps]};
 }};
}
function installJhana(rows,createModel,doc=document){
 const root=doc.getElementById("jhana-similes");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
 const s=model.state(),n=s.scene,k=s.steps[n];
 for(let i=0;i<4;i++){
 q("#jh-choice-"+i).setAttribute("aria-pressed",String(i===n));
 q("#jh-scene-"+i).hidden=i!==n;
 for(let z=0;z<3;z++)q("#jh-fill-"+i+"-"+z).setAttribute("opacity",z<s.steps[i]?"1":"0");
 }
 q("#jh-caption").textContent=rows[n][1]+" "+rows[n][2];q("#jh-loc").textContent=rows[n][3];
 q("#jh-add").textContent=["拌入一部分水","讓泉水再湧出","展開浸水範圍","展開一部分白衣"][n];
 q("#jh-add").disabled=k===3;q("#jh-undo").disabled=k===0;
 q("#jh-status").textContent="圖中覆蓋 "+k+"／3 部分。"+(k===3?" 物件示意已完整，不表示達到任何禪定。":" 可退回或切換譬喻。")+" 各圖保留各自狀態。";
 }
 for(let i=0;i<4;i++)q("#jh-choice-"+i).addEventListener("click",()=>{model.act("scene",i);paint()});
 for(const k of ["add","undo","reset"])q("#jh-"+k).addEventListener("click",()=>{model.act(k);paint()});paint();
}
function buildJhanaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('data-field-row="src-early-l0238"')&&claims.some(c=>c.id==="C11-003")&&evidence.some(e=>e.id==="E17"),"S11_REAL_JHANA_ROUTE");
 const p=projectQualifiedClaim(jhanaClaim,jhanaWitnesses);
 const cards=jhanaRows.map((r,i)=>'<article class="story-subbox"><h4>'+esc(r[0])+'</h4><p>'+esc(r[1])+'</p><p>'+esc(r[2])+'</p><p class="small">'+esc(r[3])+'</p></article>').join("");
 const fill=(i,z,body)=>'<g id="jh-fill-'+i+'-'+z+'" opacity="0">'+body+'</g>';
 const scenes=[
 '<path d="M38 79q10 70 122 70t122-70" fill="#b49b70" stroke="currentColor" stroke-width="3"/><ellipse cx="160" cy="79" rx="122" ry="27" fill="#d9bd82" stroke="currentColor" stroke-width="2"/>'+[0,1,2].map(z=>fill(0,z,'<ellipse cx="'+(90+z*70)+'" cy="79" rx="33" ry="18" fill="#8a7353"/><path d="M'+(90+z*70)+' 30v20" stroke="#4389c5" stroke-width="5" stroke-linecap="round"/>')).join(""),
 '<rect x="36" y="39" width="248" height="112" rx="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M160 150v-28" stroke="#4389c5" stroke-width="5"/>'+[0,1,2].map(z=>fill(1,z,'<rect x="'+(36+z*82)+'" y="54" width="82" height="90" rx="6" fill="#75b4d6" opacity=".75"/><path d="M'+(48+z*82)+' 65q17 -6 34 0t34 0" fill="none" stroke="#376e9c" stroke-width="2"/>')).join(""),
 '<rect x="34" y="28" width="252" height="127" rx="12" fill="none" stroke="currentColor"/><path d="M160 140V60m0 48q-40-25-65-12m65-9q40-25 65-12" fill="none" stroke="#438f65" stroke-width="5"/><path d="M160 65q-38-22-25-39 17 0 25 21 8-21 25-21 13 17-25 39" fill="#d78c9d" stroke="#8b5262"/>'+[0,1,2].map(z=>fill(2,z,'<rect x="35" y="'+(113-z*40)+'" width="250" height="40" fill="#71b5d6" opacity=".35"/>')).join(""),
 '<circle cx="160" cy="37" r="17" fill="#b49b70"/><path d="M160 59v54m-34-38 34-13 34 13m-34 38-25 33m25-33 25 33" stroke="#b49b70" stroke-width="14" stroke-linecap="round" fill="none"/>'+[0,1,2].map(z=>fill(3,z,'<rect x="116" y="'+(16+z*44)+'" width="88" height="45" rx="4" fill="#f5f0df" stroke="#8d8777" stroke-width="1"/>')).join("")
 ];
 const drawings=scenes.map((svg,i)=>'<div id="jh-scene-'+i+'"'+(i?' hidden':'')+'><svg viewBox="0 0 320 170" width="100%" role="img" aria-label="'+esc(jhanaRows[i][0])+'的原創譬喻示意">'+svg+'</svg></div>').join("");
 const story='<div id="jhana-similes"><h3>四個古代譬喻：水與白衣怎麼遍滿？</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>任選一個譬喻，可分段展開水或布的覆蓋、退回並重試。每幅圖獨立記錄；不模擬人的禪定層級。</p><div class="r83-workbench js-only"><div class="controls" role="group" aria-label="選擇譬喻">'+jhanaRows.map((r,i)=>'<button id="jh-choice-'+i+'" type="button" aria-pressed="'+(i===0)+'">'+esc(r[0])+'</button>').join("")+'</div>'+drawings+'<p id="jh-caption"></p><p class="small" id="jh-loc"></p><div class="controls"><button id="jh-add" type="button">展開</button><button id="jh-undo" type="button">退回一部分</button><button id="jh-reset" type="button">清除四幅圖的操作</button></div><p role="status" id="jh-status"></p></div><div id="jh-static"><h4>四禪及譬喻完整白話（不用操作）</h4>'+cards+'</div><p class="source-door"><a id="jh-source" href="./history-research.html#jhana-research">四禪與四譬喻原典及異文</a></p></div>';
 const research='<section id="jhana-research" class="research-sec wide"><div class="container"><h2>四禪｜共同公式及譬喻</h2>'+renderQualifiedClaim(jhanaClaim,jhanaWitnesses)+cards+'<p><a href="./history.html#jhana-similes">返回四幅圖</a></p></div></section>';
 return {story,research,script:"("+installJhana.toString()+")("+JSON.stringify(jhanaRows)+","+makeJhanaModel.toString()+");\n"};
}


// R9 batch 146: six directly checked early Vinaya invitation passages; bounded shared rule.
const invitationClaim={
  "id": "C11-015-R9-01",
  "scopeStatus": "CORE",
  "statement": "安居後的自恣：主動請僧團指出所見、所聞或所疑的問題。",
  "story": "雨季安居結束後，早期六個律藏傳承都保存比丘尼應向僧團請求見、聞、疑三事的相關規範。這不是宣告自己一定沒有過錯，而是向共同修行者開放檢視。所查四分律及摩訶僧祇律更保存請對方出於憐愍指出問題、若知見過失則依法處理的作法；這些具體說法分列於各本。五分律及根本說一切有部尼律的制戒故事回指已存在的規範；所查其他傳本有各自不同的故事。",
  "differences": "巴利、十誦及根本說一切有部指定戒條明列二部僧；四分、五分指定戒條著重向比丘僧請求三事；摩訶僧祇律指定第八敬法段明列二眾及代表作法，不是相同的獨立波逸提條。四分律的代表、同行、十四／十五日、遣信與危難例外，摩訶僧祇律的翌日、十六／十七日及越敬法，不能合成一套共同日期與罪責。",
  "limitations": "只准入安居後邀請見聞疑的共同制度；不宣稱創立故事、規範日期、罪級或全部例外皆共有。見聞疑是原典所列的請舉事項，不等於現代事實認定或每一項都已證明過失；下方圖書室是明示虛構的查證練習，不是自恣儀式或當代律學裁決。未讀完根有回指釋罪、僧祇獨立相應戒條及梵藏平行本。",
  "witnessIds": [
    "E50-PALI",
    "E50-DHARM",
    "E50-MAHI",
    "E50-SARVA",
    "E50-MAHA",
    "E50-MULA"
  ]
};
const invitationWitnesses=[
  {
    "id": "E50-PALI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc57",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提57（Apavāraṇāsikkhāpada）",
    "locator": "1.1–1.15.1；2.1.5–7；2.2.1–7",
    "version": "SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-bi-vb/pli-tv-bi-vb-pc/pli-tv-bi-vb-pc57_root-pli-ms.json；blob 2682ae8655317e4ffafded320e883fe1784d1202；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc57/pli/ms",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "1.15.1 明列安居後向二部僧，以所見、所聞、所疑三種情形自恣；2.1.7 放棄責任為波逸提；2.2 列危難、尋求未得、有病等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ]
  },
  {
    "id": "E50-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-invitation",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼戒指定段",
    "locator": "T22 no.1428 765c14–766b09",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765c14",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "安居後向比丘僧說三事自恣；因全員到場鬧亂而差代表白二羯磨、差二三尼同行，代表請出於憐愍指出過失；若見罪依法懺悔。另列十四／十五日、遣信、交通或危難例外。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ]
  },
  {
    "id": "E50-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-invitation",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》比丘尼戒指定段",
    "locator": "T22 no.1421 89b10–19",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089b10",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "敘事回指八敬法；安居竟不從比丘僧請見聞疑罪為波逸提；僧不和集或八難時不犯。本段未列四分律的代表及遣信程序。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ]
  },
  {
    "id": "E50-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-invitation",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第150事",
    "locator": "T23 no.1435 339b22–339c08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b22",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "助調達比丘尼未在二部僧中求三事自恣；戒條及罪相明列二部僧、見聞疑與波夜提。本段沒有列出巴利的完整不犯清單。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ]
  },
  {
    "id": "E50-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-invitation",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》第八敬法指定段",
    "locator": "T22 no.1425 476a12–476b11",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0476a12",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "安居竟二眾中受自恣；尼眾差一尼代表、依在場眾數分列作法，三說請告見聞疑、依法除過；指定段說十六日不往而十七日往為越敬法，不是獨立波逸提戒全文。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ]
  },
  {
    "id": "E50-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-invitation",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》第129學處",
    "locator": "T23 no.1443 1009a15–29",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a15",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "吐羅難陀以在原處作法及自稱熟悉三藏作答，其他尼眾援引既有規範；學處明列安居後二部眾見聞疑三事作隨意（自恣）、不作為波逸底迦；釋罪相餘說如前，未完整追核。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ]
  }
];
const invitationRecords=[
  {
    "key": "seen",
    "label": "所見",
    "summary": "甲親眼看到圖書室關門後，窗戶仍然開著；沒有看到誰開窗。",
    "question": "窗戶最後由誰檢查？當時是否有人仍在室內？",
    "reply": "管理員找到值班表：甲看到的時間仍在通風時段，之後才應關窗。所見是真實觀察，但不支持指認特定人。"
  },
  {
    "key": "heard",
    "label": "所聞",
    "summary": "乙聽鄰居說有人借走一本書；未親眼看見借閱情況。",
    "question": "這位鄰居親眼所見，還是另外聽來的？有借閱紀錄嗎？",
    "reply": "鄰居只是轉述同學的話；借閱冊另記合法借出。轉述和書籍缺席不能直接證成違規。"
  },
  {
    "key": "suspect",
    "label": "所疑",
    "summary": "丙看到鑰匙在桌上，猜有人未歸還；不知道那把鑰匙是否屬於圖書室。",
    "question": "先比對鑰匙標籤及保管紀錄，還有哪些合理可能？",
    "reply": "標籤顯示是另一個櫃子的備用鑰匙。疑問可以提出查清，但不能當作已有過失。"
  }
];
function installInvitation(versions,records,doc=document){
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
}
function buildInvitationSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-invitation-comparison"')&&historyHtml.includes('id="s-vinaya-invitation"')&&claims.some(c=>c.id==="C11-015")&&evidence.some(e=>e.id==="E50"),"S11_REAL_INVITATION_ROUTE");
 const p=projectQualifiedClaim(invitationClaim,invitationWitnesses);
 const opts=invitationWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const cards=invitationRecords.map(r=>'<article class="story-subbox" id="inv-card-'+r.key+'" data-state="0"><h5>'+esc(r.label)+'</h5><p>'+esc(r.summary)+'</p><p class="small" id="inv-state-'+r.key+'">待釐清</p><p hidden id="inv-question-'+r.key+'"><strong>提出詢問：</strong>'+esc(r.question)+'</p><p hidden id="inv-reply-'+r.key+'"><strong>現代虛構回應：</strong>'+esc(r.reply)+'</p><div class="controls"><button type="button" id="inv-next-'+r.key+'">送上討論桌</button><button type="button" id="inv-return-'+r.key+'" disabled>退回一步</button></div></article>').join("");
 const staticExamples=invitationRecords.map(r=>'<article class="story-subbox"><h5>'+esc(r.label)+'</h5><p>'+esc(r.summary)+'</p><p>詢問：'+esc(r.question)+'</p><p>虛構回應：'+esc(r.reply)+'</p></article>').join("");
 const versions=invitationWitnesses.map(w=>'<article class="story-subbox"><h5>'+esc(w.transmissionLabel)+'</h5><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("");
 const story='<div id="vinaya-invitation-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構情境：圖書室的三張紀錄</h4><p>將三張不同來源的紀錄搬上討論桌，提出問題、查看新資訊，也可退回或重玩。切換律本只改變原典說明，不會改變虛構案卷的事實。不要把疑問當作已認定的過失。</p><div class="r83-workbench js-only"><label for="inv-version">查看哪一部律的規範？</label><select id="inv-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select><p id="inv-current"></p><p><a id="inv-source-link" href="'+esc(invitationWitnesses[0].url)+'">所選原典</a>：<span id="inv-locator"></span></p><h4>待釐清的紀錄</h4><div class="story-subgrid" id="inv-shelf">'+cards+'</div><h4>討論桌：已提出的詢問</h4><div class="story-subgrid" id="inv-desk" style="min-height:3rem;border:1px dashed currentColor;padding:.5rem;border-radius:.5rem"></div><p id="inv-status" role="status"></p><div class="controls"><button id="inv-reset" type="button">重新探索三張紀錄</button></div></div><details id="inv-static" class="story-more"><summary>完整虛構案卷與回應（不用操作也能閱讀）</summary><div class="story-subgrid">'+staticExamples+'</div></details><details class="story-more"><summary>六部律的指定段落與差異</summary><div class="story-subgrid">'+versions+'</div></details><div class="source-door" id="s-vinaya-invitation"><a id="inv-source" class="button secondary" href="./history-research.html#c11-015">比丘尼自恣：六傳承原典及界線</a></div></div>';
 const research='<section id="c11-015" class="research-sec wide"><div class="container"><h2>比丘尼自恣｜共同三事與分本制度</h2><div id="e50">'+renderQualifiedClaim(invitationClaim,invitationWitnesses)+'</div><p><a href="./history.html#vinaya-invitation-comparison">返回圖書室的三張紀錄</a></p></div></section>';
 return {story,research,script:"("+installInvitation.toString()+")("+JSON.stringify(invitationWitnesses)+","+JSON.stringify(invitationRecords)+");\n"};
}


// R9 batch 147: complete bounded Vacchagotta dialogue, two early families and one pending text.
const womenClaim={
  "id": "C20-003-R9-01",
  "scopeStatus": "CORE",
  "statement": "婆蹉的六次追問：出家與在家男女都有朝向解脫的修行道路。",
  "story": "在王舍城，遊行者婆蹉問佛陀什麼是善與不善。佛陀先說貪、瞋、癡及其對治，再列十種善、不善行為，並說煩惱與有漏的止息。婆蹉沒有停在老師的名聲，而問有沒有實際達成教法的弟子：比丘呢？比丘尼呢？在家而修梵行的男女呢？仍生活在家庭及欲樂中的男女呢？經中佛陀逐一肯定各群體中有許多成就者：出家的男女都有人漏盡解脫；在家修梵行的男女有人斷五下分結而不還；享有家庭欲樂的男女也有人越過疑惑。婆蹉認為教法不只要導師自己成就，這些不同弟子也能成就才算具足。他用水流匯向同一方向作譬喻，說在家、出家眾趣向涅槃。接著他自己請求出家。經中一般規範是其他教派出家者須經四個月，但保留因人而異；婆蹉獲准出家，半個月後再向佛陀求法，受教修習止與觀。最後經文記述他獨處精進、證得解脫，請前往見佛的比丘代為轉達。這是古代共同經典的敘事。",
  "differences": "巴利先問出家男女，再依性別分問在家修梵行及享欲樂者；雜阿含先問修梵行的在家男女，後問享欲樂的男女。巴利在兩類在家享欲者的答覆均說越疑、不再依賴他人，未指定該段男女各自的果位；雜阿含在男性答覆寫一來（斯陀含），女性寫入流（須陀洹），不能把這當作性別能力的最高限制。巴利是恆河向海，漢譯是大雨水流而下；兩本開場細節、數量措辭、婆蹉表示願等待的時長不同，修行所列神通等細節亦有差別。",
  "limitations": "限定共同對話、貪瞋癡的善不善、不同弟子成就、譬喻及婆蹉自身求道脈絡。出家男女漏盡及不還等是經典的解脫教說與敘事，不是現代人口統計、臨床實驗或證明來世與神通；不由此推論僧團所有制度完全平等，不把不同在家果位當成性別門檻。另一本《別譯雜阿含》198正文已讀，部派歸屬和獨立性未確認，單列PENDING；AN8.51同巴利家族且屬另一創立敘事，不作本對話第三見證。",
  "witnessIds": [
    "E64-MN73",
    "E64-SA964"
  ]
};
const womenWitnesses=[
  {
    "id": "E64-MN73",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "MN73",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第73經 Mahāvacchasutta（大婆蹉經）",
    "locator": "MN73:1.1–18.2；19.1–28.10",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn73_root-pli-ms.json；Git blob fba000ab7c1aa7942321c7e3da64034603b3c3ec，2026-12-03 全篇正文實讀",
    "url": "https://suttacentral.net/mn73/pli/ms",
    "rights": "古代經文定位及自撰中文摘要；不重製現代譯文",
    "support": "3–6：善不善、貪瞋癡、十業與漏盡。7–12：六次問答；8.2–3 明說眾多比丘尼於現法漏盡心解脫慧解脫。13–14：各群體成就使梵行具足，恆河趨海喻。15–18：求出家、四個月及因人而異、半月後求法與止觀。19–28：神通等教說、婆蹉證得阿羅漢及轉達，屬經典敘事。",
    "independence": "與一般歸屬說一切有部的漢譯雜阿含分列；兩本共同性不是獨立目擊證明。",
    "supportedClaimIds": [
      "C20-003-R9-01"
    ]
  },
  {
    "id": "E64-SA964",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SA964",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（一般歸屬說一切有部）",
    "language": "漢文",
    "title": "《雜阿含經》第964經（婆蹉出家）",
    "locator": "T02 no.99 246b12–247c13",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T02/T02n0099.xml；Git blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-03 全篇正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246b12",
    "rights": "古代經文定位及自撰中文摘要；不重製 XML 或現代譯文",
    "support": "246b12–c08：婆蹉求法、調伏貪恚癡、十善不善與漏盡。246c08–247a08：六群體；246c12–16 比丘尼眾多漏盡。247a09–19：各群體成就與雨水譬喻。247a19–247b17：出家、四月通則、半月後求法、止觀。247b18–c13：禪修與神通等教說、婆蹉獨處精進及轉達。",
    "independence": "按一般部派歸屬與巴利上座部區分，不以翻譯語言本身當作獨立性證明。",
    "supportedClaimIds": [
      "C20-003-R9-01"
    ]
  }
];
const womenPending={
  "title": "《別譯雜阿含經》第198經",
  "locator": "T02 no.100 446a11–447b08",
  "url": "https://cbetaonline.dila.edu.tw/zh/T02n0100_p0446a11",
  "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0100.xml；blob f15b55f502b2f7ffe6495e49552349a0e2c6eb85，2026-12-03 全篇實讀",
  "support": "446a24–b05 善不善與漏盡；446b06–c09 六類問答，出家男女均有漏盡者；居家享欲的男女均說斷三結、入流，異於SA964男性一來說。446c10–20 男女長幼等趣向涅槃及大雨注海；446c21–447b08 出家、修定慧、解脫及轉達。所查正文與SA964部分近似；傳承歸屬、編輯與依存關係尚未確認，僅列PENDING，不能把另一個漢譯直接當第三個獨立部派。"
};
const womenGroups=[
  {
    "key": "monks",
    "label": "比丘",
    "question": "有沒有一位比丘已漏盡解脫？",
    "answers": [
      "不是只有一百至五百人，而有更多比丘於現法漏盡、心解脫與慧解脫。",
      "不只一、二、三，乃至五百；有眾多比丘漏盡、不受後有。"
    ],
    "loc": [
      "MN73:7.2–7.3",
      "SA964 T02.246c08–12"
    ]
  },
  {
    "key": "nuns",
    "label": "比丘尼",
    "question": "比丘先放一旁；有沒有一位比丘尼也達到解脫？",
    "answers": [
      "不只一百至五百，而有更多比丘尼在現法自證無漏心解脫、慧解脫。",
      "不只一、二、三，乃至五百；有眾多比丘尼於此法、律漏盡，不受後有。"
    ],
    "loc": [
      "MN73:8.2–8.3",
      "SA964 T02.246c12–16"
    ]
  },
  {
    "key": "laymen-celibate",
    "label": "在家修梵行的男性",
    "question": "有沒有在家但修梵行的男性弟子也有所成就？",
    "answers": [
      "眾多白衣修梵行的男弟子斷五下分結，於所生處般涅槃、不再返回。",
      "眾多修梵行的優婆塞斷五下分結，成阿那含，不復還生此。"
    ],
    "loc": [
      "MN73:9.2–9.3",
      "SA964 T02.246c16–20"
    ]
  },
  {
    "key": "laywomen-celibate",
    "label": "在家修梵行的女性",
    "question": "那麼在家修梵行的女性弟子呢？",
    "answers": [
      "眾多白衣修梵行的女弟子斷五下分結，於所生處般涅槃、不再返回。",
      "眾多修梵行的優婆夷斷五下分結，成阿那含，不復還生此。"
    ],
    "loc": [
      "MN73:11.2–11.3",
      "SA964 T02.246c21–25"
    ]
  },
  {
    "key": "laymen-house",
    "label": "有家庭欲樂的男性",
    "question": "仍在家庭生活、享有欲樂的男弟子，也有人越過疑惑嗎？",
    "answers": [
      "有眾多遵從教誡的在家男弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。",
      "眾多有妻子及生活享受的優婆塞斷三結、貪瞋癡薄，得斯陀含（一來）；不能當作全部男性的上限。"
    ],
    "loc": [
      "MN73:10.2–10.3",
      "SA964 T02.246c26–247a02"
    ]
  },
  {
    "key": "laywomen-house",
    "label": "有家庭欲樂的女性",
    "question": "仍在家庭生活、享有欲樂的女弟子呢？",
    "answers": [
      "有眾多遵從教誡的在家女弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。",
      "眾多有家庭生活及欲樂的優婆夷斷三結，得須陀洹（入流）；不能當作女性能力的上限。"
    ],
    "loc": [
      "MN73:12.2–12.3",
      "SA964 T02.247a02–08"
    ]
  }
];
const womenOrders=[
  [
    "monks",
    "nuns",
    "laymen-celibate",
    "laymen-house",
    "laywomen-celibate",
    "laywomen-house"
  ],
  [
    "monks",
    "nuns",
    "laymen-celibate",
    "laywomen-celibate",
    "laymen-house",
    "laywomen-house"
  ]
];
function installWomenDialogue(versions,groups,orders,doc=document){
 const root=doc.getElementById("women");if(!root)return;
 const q=s=>root.querySelector(s),byKey=Object.fromEntries(groups.map(g=>[g.key,g]));
 const states=versions.map(()=>({step:0,revealed:false}));let version=0;
 function paint(){
  const state=states[version],order=orders[version],g=byKey[order[state.step]];
  q("#women-version").value=String(version);q("#women-question").textContent="第 "+(state.step+1)+" 問｜"+g.label+"："+g.question;
  q("#women-answer").textContent=state.revealed?g.answers[version]:"尚未揭開此問的原典白話回答。";
  q("#women-loc").textContent=g.loc[version];q("#women-text").setAttribute("href",versions[version].url);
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
}
function buildWomenSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="women"')&&historyHtml.includes('id="early-nuns-witness"')&&claims.some(c=>c.id==="C20-003")&&evidence.some(e=>e.id==="E64"),"S20_REAL_WOMEN_ROUTE");
 const p=projectQualifiedClaim(womenClaim,womenWitnesses),byKey=Object.fromEntries(womenGroups.map(g=>[g.key,g]));
 const option=womenWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 220" width="100%" role="img" aria-label="原典水流譬喻示意，六條不同支流逐次匯入同一河道，不表示同一果位">'+womenGroups.map((g,i)=>{const y=22+i*32;return '<text id="women-name-'+g.key+'" x="5" y="'+(y+4)+'" font-size="10" fill="currentColor">'+esc(["比丘","比丘尼","男・梵行","女・梵行","男・居家","女・居家"][i])+'</text><path id="women-stream-'+g.key+'" d="M72 '+y+' C122 '+y+' 161 112 201 112" fill="none" stroke="#4d9cbd" stroke-width="5" stroke-linecap="round" opacity=".12"/>'}).join("")+'<g id="women-river" opacity=".25"><path d="M201 112 Q244 108 288 112" stroke="#4d9cbd" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M278 102l14 10-14 10" fill="none" stroke="#4d9cbd" stroke-width="4"/><text x="216" y="139" font-size="12" fill="currentColor">趣向涅槃</text></g></svg>';
 const staticGroups=womenWitnesses.map((w,i)=>'<section class="story-subbox"><h4>'+esc(w.title)+'｜依本經次序</h4>'+womenOrders[i].map(key=>{const g=byKey[key];return '<article class="story-subbox"><h5>'+esc(g.label)+'</h5><p>'+esc(g.question)+'</p><p>'+esc(g.answers[i])+'</p><p class="small">'+esc(g.loc[i])+'</p></article>'}).join("")+'</section>').join("");
 const story='<section id="women" class="chapter theme-storybook"><div class="container"><div class="kicker">第三篇｜出家及在家</div><h2>'+esc(p.statement)+'</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>跟著婆蹉逐次發問，看六條支流匯合</h3><p>兩本保留不同問答次序。揭開一段原典白話時，對應支流會顯示；退回即可收起。兩本各自保留閱讀位置。畫面只是經中水流譬喻的示意，不是修行等級、功德分數或現代實驗。</p><div class="r83-workbench js-only"><label for="women-version">選擇傳本</label><select id="women-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+option+'</select>'+art+'<p id="women-question"></p><p id="women-answer" class="result"></p><p><a id="women-text" href="'+esc(womenWitnesses[0].url)+'">原典</a>：<span id="women-loc"></span></p><div class="controls"><button id="women-back" type="button">退回一步</button><button id="women-reveal" type="button">揭開回答</button><button id="women-next" type="button">問下一位</button><button id="women-reset" type="button">重新查讀兩本</button></div><p id="women-status" role="status"></p></div><details id="women-static" class="story-more"><summary>兩本完整六組問答（不用操作也能閱讀）</summary>'+staticGroups+'</details><p class="source-door" id="early-nuns-witness"><a class="button secondary" id="women-source" href="./history-research.html#c20-003">婆蹉問答：巴漢原典及其他見證</a></p></div></section>';
 const extra='<aside id="women-third-witness" data-scope="PENDING" class="story-subbox"><h3>另一本古譯：已讀正文，獨立性待確認</h3><p>'+esc(womenPending.support)+'</p><p><a href="'+esc(womenPending.url)+'">'+esc(womenPending.title)+'｜'+esc(womenPending.locator)+'</a></p><p class="small">'+esc(womenPending.version)+'</p></aside>';
 const research='<section id="bhikkhuni-history" class="research-sec wide"><div class="container" id="c20-003"><h2>婆蹉問答｜早期共同見證與版本異文</h2><div id="e64">'+renderQualifiedClaim(womenClaim,womenWitnesses)+'</div>'+staticGroups+extra+'<p><a href="./history.html#women">返回婆蹉的逐次問答</a></p></div></section>';
 return {story,research,script:"("+installWomenDialogue.toString()+")("+JSON.stringify(womenWitnesses)+","+JSON.stringify(womenGroups)+","+JSON.stringify(womenOrders)+");\n"};
}

const retreatClaim={
  "id": "C11-014-R9-01",
  "scopeStatus": "CORE",
  "statement": "比丘尼安居：選擇住處時，必須考慮與比丘僧的聯繫。",
  "story": "雨季集中居住修行時，如果住得太遠，以致無法接受教誡或諮詢，遇到疑問便缺乏處理途徑。巴利律及四分律記載尼眾在無比丘處安居，教誡無法進行；五分律記載受戒、衣物與戒律疑問無人可問。十誦律另有修闍多離開有比丘的住處安居之故事；根本說一切有部尼律記載吐羅難陀接受長者邀請，不顧其他尼眾提醒。摩訶僧祇律則保存如何先安排比丘、維持聯繫及遇道路危難的程序。這些故事與具體程序應分本閱讀，共同規範並非單一制戒因緣。",
  "differences": "巴利律以能否前往教誡或共住解釋無比丘處，並列安居後比丘離去等不犯。四分律有疑無可諮問的敘事及多種危難例外；五分律明列依比丘眾、無教誡另有罪級。十誦律的修闍多故事及隨離隨得罪、僧祇律三由延內通結界與道路危難應對、根有尼律回指釋罪相，均不得合為一套共同規則。",
  "limitations": "僅准入比丘尼安居時須考慮比丘僧可及性的共同規範，不將六本故事、距離、罪級、例外或性別制度適用範圍宣稱相同。不判定制定年代、現行律學效力或現代性別權利。尚未完整核對僧祇獨立相應戒條、根有回指釋罪及梵藏異本。下方為虛構社區共學路線模型，不是安居羯磨、教誡或罪責判定。",
  "witnessIds": [
    "E49-PALI",
    "E49-DHARM",
    "E49-MAHI",
    "E49-SARVA",
    "E49-MAHA",
    "E49-MULA"
  ]
};
const retreatWitnesses=[
  {
    "id": "E49-PALI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc56",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提56",
    "locator": "1.1–1.16.1；2.1.5–8；2.2.1–5",
    "version": "SuttaCentral bilara-data published；blob 661bf452c2fb0295cf041ef3b92d823b582a992c；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc56/pli/ms",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "尼眾在村落安居，返舍衛城後被問教誡是否順利；回答當地沒有比丘。1.16.1 禁無比丘處安居；2.1.5–6 解釋為不能前往教誡或共住。備辦住處為突吉羅，天明時為波逸提；2.2 列安居中比丘離去、還俗、死亡、轉方，及危難等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ]
  },
  {
    "id": "E49-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-retreat",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼戒指定段",
    "locator": "T22 no.1428 766b10–766c02",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0766b10",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "舍衛城的尼眾被指出無受教授處、有疑無可諮問；無比丘處夏安居為波逸提。列依比丘僧安居、比丘命過、遠行、休道、遭賊或獸、水漂等不犯情形。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ]
  },
  {
    "id": "E49-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-retreat",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》比丘尼戒指定段",
    "locator": "T22 no.1421 89a20–89b03",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089a20",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "尼眾有度人、受戒、作衣與戒律疑問無人可問，另受輕侮。故事回指八敬法；不依比丘眾安居為波逸提，雖依而無教誡為突吉羅。比丘眾移去、死亡、罷道、被強力所制或有病等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ]
  },
  {
    "id": "E49-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-retreat",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第149事",
    "locator": "T23 no.1435 339b07–21",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b07",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "比丘尼修闍多因舊識鬱多羅而離有比丘住處安居；佛問是否實作，制離有比丘住處安居為波夜提，並說隨離隨得波夜提。本段未明列巴利完整不犯清單。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ]
  },
  {
    "id": "E49-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-retreat",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》第七敬法指定段",
    "locator": "T22 no.1425 475c26–476a12",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475c26",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "親里邀尼安居，先請比丘或自行請比丘並安排供給；安居中比丘死、罷道或離去時，三由延內有僧伽藍可通結界、半月問布薩；道路賊難等則另安排自恣及請比丘來。無比丘而開始安居稱越敬法；本段不是獨立波逸提條。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ]
  },
  {
    "id": "E49-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-retreat",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》第128學處",
    "locator": "T23 no.1443 1009a01–14",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a01",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "長者邀請尼眾安居，其他尼眾提醒不可在無苾芻處安居；吐羅難陀以自己熟悉三藏回應。制無苾芻處安居為波逸底迦，定義為三月夏安居；釋罪相回指前文，本次未完整追讀。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ]
  }
];
function installRetreat(versions,doc=document){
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
}
function buildRetreatSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-retreat-comparison"')&&historyHtml.includes('id="s-vinaya-retreat"')&&claims.some(c=>c.id==="C11-014")&&evidence.some(e=>e.id==="E49"),"S11_REAL_RETREAT_ROUTE");
 const p=projectQualifiedClaim(retreatClaim,retreatWitnesses);
 const options=retreatWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 145" width="100%" role="img" aria-label="現代虛構共學點及跨河道路。圓形小組可在河兩側移動，聯絡人可離開；虛線道路與叉號表示中斷。"><path d="M161 0 Q139 39 165 75 T158 145" stroke="#4d9cbd" stroke-width="34" fill="none" opacity=".65"/><path id="rt-bridge" d="M65 68 H252" stroke="currentColor" stroke-width="3" fill="none"/><g id="rt-barrier" opacity="0" stroke="#dc6363" stroke-width="5"><path d="M148 55l24 26 M172 55l-24 26"/></g><path id="rt-contact" d="M252 82 Q160 125 65 111" stroke="#469b7c" stroke-width="4" fill="none"/><g id="rt-group" transform="translate(252 54)"><circle r="17" fill="#c49b50" stroke="currentColor" stroke-width="1"/><text y="4" text-anchor="middle" font-size="11" fill="#1b1b1b">共學</text></g><g id="rt-mentor"><rect x="46" y="98" width="38" height="26" rx="6" fill="#8db6aa" stroke="currentColor"/><text x="65" y="114" text-anchor="middle" font-size="10" fill="#172b26">聯絡人</text></g><g fill="currentColor" font-size="12" text-anchor="middle"><text x="65" y="20">近端</text><text x="252" y="20">河對岸</text></g></svg>';
 const staticVersions=retreatWitnesses.map(w=>'<article class="story-subbox"><h4>'+esc(w.title)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("");
 const story='<section id="vinaya-retreat-comparison" class="story-subbox"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>河的另一邊：把聯繫困難變成看得見的路線</h4><p>現代虛構社區共學情境：小組在河對岸，聯絡人在近端。改變住處、道路及聯絡人是否在場，看哪個條件使諮詢變得困難。切換古律傳本不改動情境，不能將模型當成古代戒律判決。</p><div class="r83-workbench js-only">'+art+'<div class="controls"><button id="rt-move" type="button">搬到近端共學點</button><button id="rt-road" type="button" aria-pressed="false">模擬道路中斷</button><button id="rt-person" type="button" aria-pressed="false">聯絡人離開</button><button id="rt-reset" type="button">重置情境</button></div><p id="rt-status" role="status"></p><label for="rt-version">分本原典</label><select id="rt-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><p id="rt-current" class="result"></p><p><a id="rt-text" href="'+esc(retreatWitnesses[0].url)+'">原典</a>：<span id="rt-locator"></span></p></div><details id="rt-static" class="story-more"><summary>六律完整分本白話及不操作的情境說明</summary><p>道路中斷時，河對岸小組不能前往聯絡人；移到近端或修復道路可以恢復聯繫，但若聯絡人離開，仍需要其他安排。這是現代虛構模型，不是安居羯磨或罪責判定。</p>'+staticVersions+'</details><p class="source-door" id="s-vinaya-retreat"><a class="button secondary" id="rt-source" href="./history-research.html#c11-014">安居六律：原典、故事及例外</a></p></section>';
 const research='<section id="retreat-research" class="research-sec wide"><div class="container" id="c11-014"><h2>比丘尼安居｜六律共同規範、異文與適用界線</h2><div id="e49">'+renderQualifiedClaim(retreatClaim,retreatWitnesses)+'</div>'+staticVersions+'<p><a href="./history.html#vinaya-retreat-comparison">返回共學路線操作</a></p></div></section>';
 return {story,research,script:"("+installRetreat.toString()+")("+JSON.stringify(retreatWitnesses)+");\n"};
}

const admonitionClaim={
  "id": "C11-016-R9-01",
  "scopeStatus": "CORE",
  "statement": "半月教誡：定期提出請求，與實際接受教誡不是同一件事。",
  "story": "古代尼眾與比丘僧有定期聯繫與求教誡的規範。巴利律記尼眾沒有詢問布薩、也沒有求教誡；五分律記尼眾因無人教誡而不能學戒。四分律記所有尼眾一起求教造成紛亂，因而另設代表；根本說一切有部尼律記吐羅難陀自認通曉三藏、不必再求人教授。十誦律分開記述不求教誡與無病不往受教誡，摩訶僧祇律則另記若無教誡師時如何傳達勸勉。這些不是六本完全相同的制戒故事。",
  "differences": "共同的是半月向比丘僧求教誡相關制度；巴利及僧祇所讀段把布薩詢問與教誡聯繫在一起，四分及十誦另分求與受的戒條，五分所讀段著重乞教誡師，根有第126學處求教授、第127學處作長淨分開。代表、日期、無師、病與危難等規定應分本；不得把所有例外移入每一部律。",
  "limitations": "只准入可核的定期求教誡共同規範，個別程序與故事作異文。尚未讀完僧祇獨立相應罪條、根有回指釋罪、其他梵藏見證。此處的現代虛構共學聯絡模型不執行古代教誡、羯磨，不判斷罪責、現代性別權利或律學效力。",
  "witnessIds": [
    "E51-PALI",
    "E51-DHARM",
    "E51-MAHI",
    "E51-SARVA",
    "E51-MAHA",
    "E51-MULA"
  ]
};
const admonitionWitnesses=[
  {
    "id": "E51-PALI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc59",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提59",
    "locator": "1.1–1.11.1；2.1–2.14",
    "version": "SuttaCentral bilara-data published；blob 54d70538771dfaa933a3c72dd73128661f894b35；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc59/pli/ms",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "1.2 尼眾不問布薩、不求教誡；1.11.1 每半月須向比丘僧詢問布薩及前往教誡。2.4 十四或十五日；2.7 放棄義務時為波逸提，2.9–14 列危難、尋不到同行尼、病等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ]
  },
  {
    "id": "E51-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-admonition",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼戒指定段",
    "locator": "T22 no.1428 765a01–10、765a11–c13",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765a01",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "先述不往受教授，另列半月不求教授；一切尼眾同往造成鬧亂，改差一位代表，白二羯磨，護行可另差二三人。另記託付、次日問、期往迎接、遣信，以及水陸道斷等例外；受教授條與求教授條的例外不可混用。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ]
  },
  {
    "id": "E51-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-admonition",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》比丘尼戒指定段",
    "locator": "T22 no.1421 90a21–90b01",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0090a21",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "半月布薩不乞教誡師，無人教誡而不能學戒。制半月不乞教誡師為波逸提；式叉摩那、沙彌尼另有突吉羅規定；請不得或病不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ]
  },
  {
    "id": "E51-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-admonition",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第151、152事",
    "locator": "T23 no.1435 339c09–22、339c23–340a07",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339c09",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "助調達尼眾不往求教誡，第151事制半月不求教誡為波夜提；第152事另制無病不往受教誡為波夜提，若病不犯。不可把第152事病例外直接移入第151事。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ]
  },
  {
    "id": "E51-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-admonition",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》第六敬法指定段",
    "locator": "T22 no.1425 475a13–475b11、475c13–26",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475a13",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "半月布薩日可由一切尼僧或遣使問布薩、請教誡；若無教誡人則告謹慎莫放逸。另列教誡人十二資格及羯磨；教誡內容在此段釋為九部修多羅與波羅提木叉，不引入後世論書。所讀為敬法程序，未核獨立罪條。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ]
  },
  {
    "id": "E51-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-admonition",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》第126、127學處",
    "locator": "T23 no.1443 1008c04–16、1008c17–29",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1008c04",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "吐羅難陀自認閑三藏，拒絕求教授。第126學處制半月求教授，解為每月黑白十五日；第127學處另制無苾芻處作長淨，解為說戒經。兩條釋罪回指前文，未核全部上下文。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ]
  }
];
function installAdmonition(versions,doc=document){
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
}
function buildAdmonitionSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-admonition-comparison"')&&historyHtml.includes('id="s-vinaya-admonition"')&&claims.some(c=>c.id==="C11-016")&&evidence.some(e=>e.id==="E51"),"S11_REAL_ADMONITION_ROUTE");
 const p=projectQualifiedClaim(admonitionClaim,admonitionWitnesses);
 const options=admonitionWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 147" width="100%" role="img" aria-label="虛構共學聯絡：請求信封從讀書小組經途中到聯絡人；回信顯示為另一個事件。"><rect x="22" y="14" width="72" height="35" rx="8" fill="#8db6aa" stroke="currentColor"/><text x="58" y="35" fill="#17312b" text-anchor="middle" font-size="12">讀書小組</text><g id="ad-mentor"><rect x="226" y="14" width="72" height="35" rx="8" fill="#8db6aa" stroke="currentColor"/><text x="262" y="35" fill="#17312b" text-anchor="middle" font-size="12">聯絡人</text></g><path d="M58 75 H262" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/><g id="ad-envelope" transform="translate(58 75)"><rect x="-15" y="-11" width="30" height="22" rx="3" fill="#e0b95c" stroke="currentColor"/><path d="M-15 -10 L0 2 L15 -10" fill="none" stroke="#41361b" stroke-width="2"/></g><g id="ad-reply" opacity="0"><path d="M262 100 Q160 143 58 100" fill="none" stroke="#79bfa5" stroke-width="4"/><path d="M58 100l15 -2 -7 13" fill="#79bfa5"/><text x="160" y="134" fill="currentColor" text-anchor="middle" font-size="12">已收到回覆</text></g></svg>';
 const staticVersions=admonitionWitnesses.map(w=>'<article class="story-subbox"><h4>'+esc(w.title)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("");
 const story='<section id="vinaya-admonition-comparison" class="story-subbox"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>共學小組的請求與回信</h4><p>現代虛構情境：讀書小組遇到疑問，準備請教聯絡人。把請求送出、確認對方收件，再取得回覆；也可以撤回未獲回覆的請求或模擬聯絡人不在。切換古律傳本不會替你取得回覆。</p><div class="r83-workbench js-only">'+art+'<div class="controls"><button id="ad-send" type="button">送出請求</button><button id="ad-deliver" type="button">確認收件</button><button id="ad-answer" type="button">取得回覆</button><button id="ad-retract" type="button">撤回請求</button><button id="ad-available" type="button" aria-pressed="false">聯絡人暫時不在</button><button id="ad-reset" type="button">重置情境</button></div><p id="ad-status" role="status"></p><label for="ad-version">分本原典</label><select id="ad-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><p id="ad-current" class="result"></p><p><a id="ad-text" href="'+esc(admonitionWitnesses[0].url)+'">原典</a>：<span id="ad-locator"></span></p></div><details id="ad-static" class="story-more"><summary>六律分本白話及不操作的情境說明</summary><p>送出請求、確認收件和實際取得回覆是不同事件；聯絡人暫時不在時，不因送出請求即視為已受教。這只是現代虛構共學情境，不是古代律制完成紀錄。</p>'+staticVersions+'</details><p class="source-door" id="s-vinaya-admonition"><a class="button secondary" id="ad-source" href="./history-research.html#c11-016">半月教誡：六律原典及異文</a></p></section>';
 const research='<section id="admonition-research" class="research-sec wide"><div class="container" id="c11-016"><h2>半月教誡｜求、受、布薩與各律界線</h2><div id="e51">'+renderQualifiedClaim(admonitionClaim,admonitionWitnesses)+'</div>'+staticVersions+'<p><a href="./history.html#vinaya-admonition-comparison">返回共學請求及回信</a></p></div></section>';
 return {story,research,script:"("+installAdmonition.toString()+")("+JSON.stringify(admonitionWitnesses)+");\n"};
}

const trainingClaim={
  "id": "C11-017-R9-01",
  "scopeStatus": "CORE",
  "statement": "學戒與授具：時間經過不等於完成學習，完成學習也不等於已授具。",
  "story": "古代律典記載，準備成為比丘尼的人需先學習規範。巴利律說，有人尚未學滿二年就被授具，以致不知何者允許、何者不允許；另一條記學滿但未獲僧團許可便被授具，其他尼眾仍把她們當作學戒者，她們卻說自己已是比丘尼。五分律也記未實學或未學滿者受具而不能學戒；根本說一切有部尼律記吐羅難陀告訴尚未學完的人先受近圓、之後自然學滿，又另有學滿而被延拒的故事。不同律本共有先學後授的規範，故事細節並不完全相同。",
  "differences": "六傳承指定段皆見二年學戒相關規定，但巴利六法、四分六法的違犯處理、十誦六法、大眾部十八事及根有六法六隨法並非同一清單。巴利、五分、十誦、僧祇等另記許可或羯磨的不同條件；根有與五分另制延拒學滿者的規範。不得把某本的學法、年齡、罪責或程序套給其他本。",
  "limitations": "只准入指定律文共同的先學戒再授具制度。二年、實際學法、程序及罪責分本呈現；不裁定最初形成日期、當代受戒效力或女性修證能力。根有釋罪回指、其他傳本仍待查。下方志工培訓模型純屬現代虛構，不是僧團儀式或授具資格判定。",
  "witnessIds": [
    "E52-PALI",
    "E52-DHARM",
    "E52-MAHI",
    "E52-SARVA",
    "E52-MAHA",
    "E52-MULA"
  ]
};
const trainingWitnesses=[
  {
    "id": "E52-PALI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc63+Pc64",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提63、64",
    "locator": "Pc63:1.1–1.41.1、2.1.5–2.3.4；Pc64:1.1–1.36.1、2.5–2.27",
    "version": "SuttaCentral bilara-data published；Pc63 blob dd610d9548f098b6467e183751e19df300066dba；Pc64 blob caf5358c85acb8b007f474320062adf67ed43883；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc63/pli/ms",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "先請二年六法學戒；不殺、不與取、非梵行、不妄語、不飲酒、不非時食。Pc63制未學滿授具；Pc64制學滿未得僧團另行許可而授具。兩條均區分準備作法、羯磨完畢與授戒者罪責，不由罪責直接推定授具效力。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E52-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-training",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼學戒指定段",
    "locator": "T22 no.1428 756b23–756c24",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0756b23",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "十八歲童女二年學戒、六法後滿二十授具；未與六法便授具，尼和尚波逸提。釋相分重大違犯滅擯與缺戒更受，並按作法階段區分罪相；不能移植巴利用詞。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E52-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-training",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》學戒及受具指定段",
    "locator": "T22 no.1421 91b13–23、91c19–27、92a06–23",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0091b13",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "滿十八童女請二年學戒，僧團應籌量可否並作羯磨。未滿二年、已滿二年卻無僧羯磨、已滿年數但未學戒而授具，各列波逸提；另有無難而延拒學滿者的戒條。本批未重讀釋罪回指。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E52-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-training",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第111、112、121、122事",
    "locator": "T23 no.1435 327c16–328a09、329b25–329c22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0327c16",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "二歲學六法與作屬和尚尼羯磨分列；第121事六法涉及共四波羅夷、身觸及八事示貪著相，並非巴利的六項清單。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E52-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-training",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》學戒及求聽指定段",
    "locator": "T22 no.1425 535a07–535b24",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0535a07",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "未授學戒與未滿學而授具分列波夜提；十法、眾、白、羯磨須成就，二歲隨順學十八事。另述違犯重受、破五戒從犯日重新學起及學滿求聽羯磨。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E52-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-training",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》學處指定段",
    "locator": "T23 no.1443 1005a03–21、1006c12–20、1007b01–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1005a03",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "六法包括獨行、渡河、身觸、同宿、媒嫁、覆尼重罪的限制；六隨法另列金銀、剃毛、掘地、草木、未受食及曾觸食。未二年學滿授近圓、學滿不授近圓另立學處；釋罪回指待查。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ]
  }
];
function installTraining(versions,doc=document){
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
}
function buildTrainingSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-training-comparison"')&&historyHtml.includes('id="s-vinaya-training"')&&claims.some(c=>c.id==="C11-017")&&evidence.some(e=>e.id==="E52"),"S11_REAL_TRAINING_ROUTE");
 const p=projectQualifiedClaim(trainingClaim,trainingWitnesses);
 const options=trainingWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 156" width="100%" role="img" aria-label="志工培訓檔案：時間軸、實作紀錄及複核章為三個獨立項目。"><text x="12" y="30" fill="currentColor" font-size="14">時間</text><rect x="82" y="14" width="182" height="24" rx="5" fill="none" stroke="currentColor"/><rect id="tr-time-bar" x="82" y="14" width="0" height="24" rx="5" fill="#8db6aa"/><path d="M173 14V38" stroke="currentColor"/><text x="12" y="75" fill="currentColor" font-size="14">實作</text><rect x="82" y="59" width="182" height="24" rx="5" fill="none" stroke="currentColor"/><rect id="tr-practice-bar" x="82" y="59" width="0" height="24" rx="5" fill="#e0b95c"/><path d="M173 59V83" stroke="currentColor"/><rect x="82" y="102" width="182" height="42" rx="6" fill="none" stroke="currentColor" stroke-dasharray="4 4"/><text x="12" y="126" fill="currentColor" font-size="14">複核</text><g id="tr-seal" opacity="0"><rect x="110" y="110" width="126" height="26" rx="5" fill="#8db6aa" stroke="currentColor"/><text x="173" y="128" text-anchor="middle" font-size="14" fill="#17312b">已登錄</text></g></svg>';
 const pc64='<p><a href="https://suttacentral.net/pli-tv-bi-vb-pc64/pli/ms">巴利律 Pc64 原文（另一條戒）</a></p>';
 const staticVersions=trainingWitnesses.map((w,i)=>'<article class="story-subbox"><h4>'+esc(w.title)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p>'+(i===0?pc64:'')+'</article>').join("");
 const story='<section id="vinaya-training-comparison" class="story-subbox"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>把培訓檔案分清楚</h4><p>現代虛構情境：圖書室志工小安等待培訓完成。試著只讓時間經過，再分別補上實作紀錄及複核紀錄。抽走紀錄時，複核也會撤回；切換律本只改變參考資料。這不是古代戒律的模擬授具程序。</p><div class="r83-workbench js-only">'+art+'<p id="tr-time"></p><p id="tr-practice"></p><div class="controls"><button id="tr-year" type="button">時間向前一年</button><button id="tr-year-back" type="button">時間退回一年</button><button id="tr-learn" type="button">加入實作紀錄</button><button id="tr-learn-back" type="button">抽走實作紀錄</button><button id="tr-review" type="button" aria-pressed="false">登錄複核紀錄</button><button id="tr-reset" type="button">重置檔案</button></div><p id="tr-status" role="status"></p><label for="tr-version">分本原典</label><select id="tr-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><p id="tr-current" class="result"></p><p><a id="tr-text" href="'+esc(trainingWitnesses[0].url)+'">原典</a>：<span id="tr-locator"></span></p></div><details id="tr-static" class="story-more"><summary>六律分本白話與不操作的情境說明</summary><p>時間走完、實作紀錄齊全、複核紀錄各自成立；抽走實作或退回時間就撤回複核。此為現代志工虛構模型，不是受戒證明或羯磨效力判定。</p>'+staticVersions+'</details><p class="source-door" id="s-vinaya-training"><a class="button secondary" id="tr-source" href="./history-research.html#c11-017">學戒與授具：六律原典及異文</a></p></section>';
 const research='<section id="training-research" class="research-sec wide"><div class="container" id="c11-017"><h2>學戒與授具｜先學、實學與不同程序</h2><div id="e52">'+renderQualifiedClaim(trainingClaim,trainingWitnesses)+'</div>'+staticVersions+'<p><a href="./history.html#vinaya-training-comparison">返回培訓檔案</a></p></div></section>';
 return {story,research,script:"("+installTraining.toString()+")("+JSON.stringify(trainingWitnesses)+");\n"};
}


/* S22: external teaching exercise reuses two admitted propositions, not a new CORE. */
const labAxes=[["history","文本與歷史"],["doctrine","教法一致性"],["effect","實際效果"],["context","查證背景（不單獨證成）"]];
function makeLabCases(){
 const sources=[projectQualifiedClaim(pilot,witnesses),projectQualifiedClaim(K,KW)];
 const titles=["古鼓海報","伽藍課程廣告"];
 const rumors=["兩本古經都講修鼓，所以所有現代改編必定破壞佛法；聽這面鼓就一定減壓。","每一部早期傳本都列同樣十條理由；只要上完這堂課，從此不會遇到疾病或災害。"];
 const boundaries=["兩傳承共同保留古鼓及忽略深義的警告；修補材料與敘事不同。不能推定一切現代改編有害。","兩傳承共同談貪瞋癡、傷害及不作惡；完整十項理由僅本次所核巴利本有。"];
 const historical=["可核定兩條早期傳承共有古鼓譬喻，不是古鼓事件本身的歷史證明。","可核定兩條早期傳承有伽藍教誡，不能說所有本都列十項。"];
 const doctrinal=["珍視深義、不單憑文辭取捨，不等於禁止所有改編。","避免貪瞋癡及傷害，不等於以課程保證免除疾病或災害。"];
 const effects=["未取得此鼓減壓的對照研究，效果尚不能判定。","未取得此課程能免除疾病或災害的可靠研究，不能承諾效果。"];
 const revisions=["古鼓譬喻提醒人重視深義，而非單憑華美文辭；兩本故事細節不同。現代改編須另審內容，聽鼓減壓的效果尚待實證。","伽藍教誡提醒人觀察貪瞋癡與行為傷害；兩本異文須分開，完整十項理由非本次兩本共同內容。課程不能保證免除疾病或災害。"];
 return sources.map((p,i)=>{
  const cards=[
   {label:"1｜追溯來源",axis:"history",body:p.sources[0].title+"；"+p.sources[0].locator+"。"+p.sources[0].support,url:p.sources[0].url,why:"是第一份早期正文，不足以單獨證成所有傳承。"},
   {label:"2｜跨傳承比對",axis:"history",body:p.sources[1].title+"；"+p.sources[1].locator+"。"+p.sources[1].support,url:p.sources[1].url,why:"另一傳承的正文可比較共有內容與異文，不是古代事件的獨立目擊。"},
   {label:"3｜實物與年代",axis:"history",body:"本虛構案未提供可獨立定年的古代實物，不能用海報的仿古圖案補上證據缺口。",why:"紀錄歷史證據缺口，不將缺證據當作反證。"},
   {label:"4｜教義及異文",axis:"doctrine",body:boundaries[i],url:"./history-research.html#"+p.id.toLowerCase(),why:"只支持經文內容相容與否，不能證明宣傳效果。"},
   {label:"5｜利益與動機",axis:"context",body:"現代虛構案：販售者希望提高報名或購買意願；即使存在利益，也不能直接推出原典或說法必假。",why:"提醒追查利益，不是三軸任一項的充分證據。"},
   {label:"6｜實際效果",axis:"effect",body:effects[i]+" 若研究效果，須界定對象、比較條件、結果與限制。",why:"缺少實證不等於已證無效，古經也不能替代研究。"},
   {label:"7｜保留修正",axis:"context",body:"保留原海報、比對異文與尚待資料；如果日後找到新見證或可靠研究，重新審查相應的一軸。",why:"保留修正程序，不以一次結論封閉後續查證。"}
  ];
  return {title:titles[i],rumor:rumors[i],cards,verdicts:[historical[i],doctrinal[i],effects[i]],revision:revisions[i],source:"./history-research.html#"+p.id.toLowerCase()};
 });
}
function makeLabModel(cases){
 let active=0,card=0,states=cases.map(()=>({placements:Array(7).fill(""),initial:Array(3).fill(""),revised:false}));
 const s=()=>states[active],valid=()=>s().placements.every((x,i)=>x===cases[active].cards[i].axis);
 return {
  selectCase(i){if(!Number.isInteger(i)||!cases[i])return false;active=i;card=0;return true},
  selectCard(i){if(!Number.isInteger(i)||!cases[active].cards[i])return false;card=i;return true},
  initial(i,v){if(![0,1,2].includes(i)||!["","支持","不支持","尚未確定"].includes(v))return false;s().initial[i]=v;s().revised=false;return true},
  move(axis){if(!["","history","doctrine","effect","context"].includes(axis))return false;s().placements[card]=axis;s().revised=false;return true},
  revise(){if(!valid()||!s().initial.every(Boolean))return false;s().revised=true;return true},
  reset(){states[active]={placements:Array(7).fill(""),initial:Array(3).fill(""),revised:false};card=0},
  snapshot(){return {active,card,placements:[...s().placements],initial:[...s().initial],revised:s().revised,ready:valid()&&s().initial.every(Boolean)}}
 };
}
function installLab(cases,axes,makeModel,doc=document){
 const root=doc.getElementById("lab");if(!root)return;
 const q=id=>root.querySelector("#"+id),m=makeModel(cases);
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
  q("lab-remove").disabled=!placed;
  for(let i=0;i<3;i++){q("lab-initial-"+i).value=s.initial[i];q("lab-verdict-"+i).textContent=s.revised?"初判："+s.initial[i]+"；修訂："+c.verdicts[i]:"尚未整理修訂結論。"}
  const n=s.placements.filter(Boolean).length;
  q("lab-status").textContent="已歸檔 "+n+"／7 張。"+(s.ready?"可整理修訂海報。":"先保留三軸初判，再檢查每張卡的用途。");
  q("lab-revise").disabled=!s.ready;q("lab-revision").textContent=s.revised?c.revision:"修訂版尚未產生；原海報會保留。";
  q("lab-source").setAttribute("href",c.source);
 }
 q("lab-case").addEventListener("change",e=>{m.selectCase(Number(e.target.value));draw()});
 q("lab-card").addEventListener("change",e=>{m.selectCard(Number(e.target.value));draw()});
 for(let i=0;i<3;i++)q("lab-initial-"+i).addEventListener("change",e=>{m.initial(i,e.target.value);draw()});
 axes.forEach(([id])=>q("lab-move-"+id).addEventListener("click",()=>{m.move(id);draw()}));
 q("lab-remove").addEventListener("click",()=>{m.move("");draw()});
 q("lab-revise").addEventListener("click",()=>{m.revise();draw()});
 q("lab-reset").addEventListener("click",()=>{m.reset();draw()});
 draw();
}
function buildLabSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="lab"')&&historyHtml.includes('id="s22-dossier"')&&claims.some(c=>c.id==="C22-001")&&evidence.some(e=>e.id==="E31"),"S22_REAL_LAB_ROUTE");
 const cases=makeLabCases();
 const caseOptions=cases.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("");
 const cardOptions=cases[0].cards.map((c,i)=>'<option value="'+i+'">'+esc(c.label)+'</option>').join("");
 const selectStyle=' style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit"';
 const initial=labAxes.slice(0,3).map(([id,label],i)=>'<label for="lab-initial-'+i+'">'+esc(label)+'初判</label><select id="lab-initial-'+i+'"'+selectStyle+'><option value="">先保留判斷</option><option>支持</option><option>不支持</option><option>尚未確定</option></select>').join("");
 const trays=labAxes.map(([id,label])=>'<article class="story-subbox"><h4>'+esc(label)+'</h4><p id="lab-tray-'+id+'">尚無卡片</p><button type="button" id="lab-move-'+id+'" aria-pressed="false">移入'+esc(label)+'</button></article>').join("");
 const verdicts=labAxes.slice(0,3).map(([id,label],i)=>'<h4>'+esc(label)+'</h4><p id="lab-verdict-'+i+'"></p>').join("");
 const staticCases=cases.map(c=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4><p><strong>虛構原海報：</strong>'+esc(c.rumor)+'</p><ol>'+c.cards.map(x=>'<li><strong>'+esc(x.label)+'</strong>：'+esc(x.body)+' <em>'+esc(labAxes.find(a=>a[0]===x.axis)[1])+'</em>。'+esc(x.why)+(x.url?' <a href="'+esc(x.url)+'">查閱來源</a>':'')+'</li>').join("")+'</ol>'+c.verdicts.map((v,i)=>'<p><strong>'+esc(labAxes[i][1])+'：</strong>'+esc(v)+'</p>').join("")+'<p><strong>修訂海報：</strong>'+esc(c.revision)+'</p><p><a href="'+esc(c.source)+'">回到已核原典及異文</a></p></article>').join("");
 const story='<section id="lab" class="chapter theme-archive"><div class="container"><h2>把查證方法帶回生活</h2><div class="story-narrative"><p class="story-lead">你收到兩張宣稱有古經依據的現代海報。不要急著相信或否定；先拆成文本與歷史、教法一致性、實際效果三個不同的問題。</p><p>這是現代虛構的編輯室練習（外部教學改編），只重用本館已遷移的古鼓和伽藍原典。七步整理是現代研究方法，不是古經逐字所列，也不是療效實驗。</p></div><div id="s22-dossier" class="r83-workbench js-only"><label for="lab-case">選擇海報</label><select id="lab-case"'+selectStyle+'>'+caseOptions+'</select><h3>收到的原海報（虛構）</h3><p id="lab-original"></p>'+initial+'<h3>把七張材料移入適當的查證欄位</h3><label for="lab-card">選擇材料</label><select id="lab-card"'+selectStyle+'>'+cardOptions+'</select><h4 id="lab-card-title"></h4><p id="lab-card-body"></p><p><a id="lab-card-source" href="'+esc(cases[0].cards[0].url)+'">閱讀原典或對讀</a></p><p id="lab-card-placement" role="status"></p>'+trays+'<div class="controls"><button id="lab-remove" type="button">退回選中材料</button><button id="lab-reset" type="button">重置本案</button></div><p id="lab-status" role="status"></p><button id="lab-revise" type="button">整理修訂海報</button><h3>三個問題的修訂結果</h3>'+verdicts+'<h3>修訂海報（原海報仍保留）</h3><p id="lab-revision" role="status"></p><p><a id="lab-source" href="'+esc(cases[0].source)+'">查閱本案共同原典及異文</a></p></div><details id="lab-static" class="story-more" open><summary>不用操作也能完整閱讀兩個案卷</summary>'+staticCases+'</details><p><a id="lab-method" href="./history-research.html#method">三軸證據與七步方法的限制</a></p></div></section>';
 const research='<section id="method" class="research-sec wide"><div class="container"><h2>查證工作台｜現代方法，不是佛說清單</h2><p>外部教學改編。文本共同性、教義一致性、實際效果是三個不同問題；可定年實物只能支持其具體命題，利益也不直接證明真偽。本練習不新增古代命題，也不提供科學實驗結果。</p><p>兩案均重用已核的早期共同命題，未重印任何未合格歷史底稿；版本異文與證據界線依原登錄。</p><div id="lab-library">'+cases.map(c=>'<p><a href="'+esc(c.source)+'">'+esc(c.title)+'：對讀原典、版本與限制</a></p>').join("")+'</div><p><a href="./history.html#lab">返回查證工作台</a></p></div></section>';
 return {story,research,script:"("+installLab.toString()+")("+JSON.stringify(cases)+","+JSON.stringify(labAxes)+","+makeLabModel.toString()+");\n"};
}


function buildScopedNavigation(entries){
 const quickHrefs=["./index.html#other-stories","./merit.html#story","./history.html#four"];
 const groups=[["./index.html#","第一篇・生活故事"],["./merit.html#","第二篇・布施與修行"],["./history.html#","第三篇・共同經律"],["./history-research.html#","原典研究"]];
 const link=e=>'<a href="'+esc(e.href)+'">'+esc(e.label)+'</a>';
 const quick=quickHrefs.map(h=>entries.find(e=>e.href===h));need(quick.every(Boolean),"NAV_PRIMARY_ROUTE");
 const rest=entries.filter(e=>!quickHrefs.includes(e.href));
 need(rest.every(e=>groups.filter(g=>e.href.startsWith(g[0])).length===1),"NAV_UNGROUPED_ROUTE");
 return '<nav id="r9-quick-nav" class="controls" aria-label="篇章入口">'+quick.map(link).join("")+'<a href="./history-research.html#library">原典索引</a></nav><details id="r9-topics" class="story-more"><summary>展開全部已遷移主題</summary><nav aria-label="目前已遷移的部分內容">'+groups.map(([prefix,title])=>'<div><h3>'+esc(title)+'</h3><div class="controls">'+rest.filter(e=>e.href.startsWith(prefix)).map(link).join("")+'</div></div>').join("")+'</nav></details>';
}
function installScopedLibrarySearch(doc=document){
 const root=doc.getElementById("library");if(!root)return;
 const input=root.querySelector("#core-search"),clear=root.querySelector("#core-search-clear"),status=root.querySelector("#core-search-status");
 if(!input||!clear||!status)throw Error("R9 library search controls missing");
 const compact=s=>String(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu,"");
 const groups=[...root.querySelectorAll("details[data-core-index-group]")].map(node=>({node,summary:node.querySelector("summary"),label:node.dataset.coreIndexGroup,entries:[...node.querySelectorAll("a[data-core-index]")].map(link=>{
  const id=link.dataset.coreIndex,article=doc.getElementById(id);
  if(!article||article.dataset.scope!=="CORE")throw Error("R9 library search requires admitted article "+id);
  const sources=[...article.querySelectorAll(":scope > ul > li")].map(li=>{const a=li.querySelector(":scope > a");return (a?.textContent||"")+" "+[...li.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ")});
  return {node:link.closest("li"),key:compact([id,link.textContent,...sources].join(" "))};
 })}));
 const total=groups.reduce((n,g)=>n+g.entries.length,0);let saved=null;
 function draw(){
  const raw=input.value.trim(),query=compact(raw),terms=raw.split(/\s+/).map(compact).filter(Boolean),active=!!query;
  if(active&&!saved)saved=groups.map(g=>g.node.open);
  let found=0;
  for(let i=0;i<groups.length;i++){
   const g=groups[i];let count=0;
   for(const e of g.entries){const show=!active||e.key.includes(query)||terms.every(t=>e.key.includes(t));e.node.hidden=!show;if(show)count++}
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
}

function buildScopedLibrary(research,registry){
 const canonical=new Map(registry.claims.map(c=>[c.id.toLowerCase(),c]));
 const entries=validateCoreResearchCards(research,registry).map(id=>({id,title:esc(canonical.get(id).statement)}));
 const all=[...research.matchAll(/<article\b[^>]*\bdata-scope="CORE"[^>]*\bid="([^"]+)"[^>]*>/g)].map(m=>m[1]);
 need(entries.length>0&&entries.length===all.length&&new Set(entries.map(x=>x.id)).size===all.length&&all.every(id=>entries.some(e=>e.id===id)),"LIBRARY_CORE_INDEX_INCOMPLETE");
 const groups=[["生活、因果與布施",/^c(?:00|15)-/],["辨別教法與查證",/^c0[1-6]-/],["共同經律、修行及僧團",/^c(?:10|11|13|20)-/]];
 need(entries.every(e=>groups.filter(g=>g[1].test(e.id)).length===1),"LIBRARY_CORE_INDEX_UNGROUPED");
 return '<section id="library" class="research-sec wide"><div class="container"><h2>共同早期經律原典索引</h2><p>目前已遷移的'+entries.length+'項限定共同命題，並非完整經律總數或產品完成率。每個入口直達原典傳承、段落、版本及異文，不含未合格原稿全文。</p><div class="story-subbox js-only"><label for="core-search"><strong>搜尋共同原典</strong></label><input id="core-search" type="search" autocomplete="off" placeholder="例如：八念、AN 8.30、T01.540c" aria-describedby="core-search-help"><p id="core-search-help" class="small">只查已入選的命題名稱、編號及其原典經名／定位。輸入即篩選，Esc 或清除可還原原本展開狀態。</p><button id="core-search-clear" type="button" disabled>清除搜尋</button><p id="core-search-status" role="status" aria-live="polite"></p></div>'+groups.map(([name,pattern],i)=>{const items=entries.filter(e=>pattern.test(e.id));return '<details id="library-group-'+i+'" data-core-index-group="'+esc(name)+'" class="story-more"><summary>'+esc(name)+'（'+items.length+'項）</summary><ul>'+items.map(e=>'<li><a data-core-index="'+esc(e.id)+'" href="#'+esc(e.id)+'">'+e.title+'</a></li>').join("")+'</ul></details>'}).join("")+'<p><a href="./history.html#library">返回探索館的原典入口</a></p></div></section>';
}

const sixClaim={
  "id": "C15-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "善生禮六方：三條早期傳承把禮敬方向轉成親子、師生、夫妻、親友、主僕及在家與修行者的雙向責任。",
  "story": "清晨，善生依父親臨終囑咐，沐浴後向六方合掌。佛陀在入城乞食時見到他，詢問為何如此行禮。善生說不願違背父親遺言，佛陀便解說另一種禮六方的方式：先遠離傷害人的行為，辨別有害與有益的交往，再把六方看成身邊實際的人際關係。兒女照顧父母，父母也有照顧與教導兒女的責任；學生尊重並學習，老師也應教導；夫妻、朋友、主僕、施主與修行者各有相對責任。三本所列責任和方向不完全一樣。",
  "differences": "巴利DN31與法藏部長阿含16將親友列北方、主僕列下方；中阿含135對調北方與下方。妻子對丈夫的條目分別五項、五項、十三項；主僕雙方分別五／五、五／五、五／九；修行者回應施主分別六、六、五項。父母養育、繼承、婚娶、技藝、勸善等細節各本有增省，不能合併成一張聲稱三本逐條一致的清單。別譯T16與T17本次亦實讀六方指定段，傳承獨立性尚未確定，另列待查。",
  "limitations": "CORE只限三傳承共有的六類關係、雙向責任、善生依父遺教禮方及佛陀重新解說的敘事。各本方向、責任細目與果報語句分本呈現；古代家父長制、婚娶安排、奴婢制度不等於現代應奉行的社會制度或勞動法。互動是現代虛構情境，不要求服從不當命令、不以照護換取回報、不判定福報，也不保證家庭安全、財富或生天。梵文殘片未取得，不宣稱窮盡。",
  "witnessIds": [
    "E22-DN31",
    "E22-DA16",
    "E22-MA135"
  ]
};
const sixWitnesses=[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C15-001-R9-01"
    ],
    "id": "E22-DN31",
    "textKey": "DN31",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《長部》DN 31 Siṅgālasutta",
    "locator": "DN 31:1.1–35.6（全篇；27.1–34.34 六方及偈）",
    "version": "SuttaCentral bilara-data published，root/pli/ms/sutta/dn/dn31_root-pli-ms.json；blob e3d6db7e3cc6279394cbd4a058b997019b636278；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/dn31/pli/ms",
    "support": "父臨終囑咐、清晨禮六方與佛陀問答；東父母、南師長、西妻兒、北親友、下奴僕及工作者、上沙門婆羅門；六對關係的雙向條目。",
    "independence": "與法藏部長阿含及說一切有部系中阿含分列，不將巴利同傳承平行重算。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C15-001-R9-01"
    ],
    "id": "E22-DA16",
    "textKey": "DA16",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部系漢譯長阿含",
    "language": "漢文",
    "title": "《長阿含》16 善生經",
    "locator": "T01.70a19–72c06（全經；71c05–72a27 六方）",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T01n0001.xml blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03 實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T0001_011",
    "support": "善生沐浴後禮方、父親遺命、佛陀解說；六方位置同巴利主要排列，親子、師徒、夫妻、親族、僮使、施主與沙門婆羅門雙向條目。",
    "independence": "法藏部系長阿含，與巴利及中阿含分列；共同祖源不明，非獨立歷史目擊。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C15-001-R9-01"
    ],
    "id": "E22-MA135",
    "textKey": "MA135",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部系漢譯中阿含",
    "language": "漢文",
    "title": "《中阿含》135 善生經",
    "locator": "T01.638c06–642a13（實讀至末偈前段；640c28–641c13 六方）",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T01n0026.xml blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T0026_033",
    "support": "父親遺教、沐浴著新衣持草葉向六方行禮；雙向親子師生夫妻主僕親友及施主修行者規範；主僕為北、親友為下，妻十三事、奴婢九事、沙門五事。",
    "independence": "說一切有部系中阿含，與巴利及法藏部系長阿含分列；不以漢譯語言相同視為同傳承，亦非獨立目擊。"
  }
];
const sixPairs=[
  {
    "key": "parent",
    "label": "親子",
    "roles": [
      "兒女",
      "父母"
    ],
    "moves": [
      "安排生活照護",
      "與孩子討論需要"
    ],
    "results": [
      "你安排了送餐與就醫交通。生活照護有了具體計畫，不等於子女須順從不當要求。",
      "父母聆聽孩子並討論能給的支持；孩子不必以服從交換照護。"
    ],
    "loc": [
      "DN31:28.1–6",
      "T01.71c08–17",
      "T01.640c29–641a11"
    ],
    "texts": [
      [
        "養育過我的父母，我也養育他們；為他們辦事、維持家族、承接家業、亡後施予。",
        "阻止惡行、導向善行、教授技藝、安排適當婚姻、適時交付財產。"
      ],
      [
        "生活供給、辦事先告知、恭順、遵從正當命令、延續正業。",
        "防止作惡、指示善處、深切慈愛、為子求婚配、適時供給需要。"
      ],
      [
        "增益財物、備辦事情、供給所需、不違所許、自有私物奉上。",
        "愛念、供給無缺、避免負債、婚娶稱可、將認可的財物交付。"
      ]
    ]
  },
  {
    "key": "teacher",
    "label": "師生",
    "roles": [
      "學生",
      "老師"
    ],
    "moves": [
      "帶著問題準時到課",
      "示範並解答"
    ],
    "results": [
      "學生帶著實際問題來學習。",
      "老師示範做法並回答疑問，知識不再只停在口號。"
    ],
    "loc": [
      "DN31:29.1–6",
      "T01.71c17–26",
      "T01.641a11–21"
    ],
    "texts": [
      [
        "起身、侍候、願聞教導、服務、認真接受技藝。",
        "良好訓練、使其掌握所學、教授全部技藝、引介親友、各方保護。"
      ],
      [
        "供給所需、禮敬供養、尊重、依教令、善記所學。",
        "依法調教、教授未知、解答疑問、引介善友、不吝所知。"
      ],
      [
        "恭順、承事、迅速起身、做好事情、敬奉老師。",
        "教技術、迅速教、盡教所知、安置善方、託付善知識。"
      ]
    ]
  },
  {
    "key": "spouse",
    "label": "伴侶",
    "roles": [
      "經文中的丈夫",
      "經文中的妻子"
    ],
    "moves": [
      "共同決定家用預算",
      "討論家務與生活安排"
    ],
    "results": [
      "家用預算放到兩人都能看見的位置。",
      "伴侶提出自己的需要並參與協調；任何一方都不應被強迫。"
    ],
    "loc": [
      "DN31:30.1–6",
      "T01.71c26–72a04",
      "T01.641a21–641b06"
    ],
    "texts": [
      [
        "尊重、不輕慢、不背叛、交付家務權限、給予飾物。",
        "妥善安排工作、善待家人僕役、忠貞、保護財物、勤於事務。"
      ],
      [
        "以禮相待、維持威儀、適時衣食、適時裝飾、委付家務。",
        "先起後坐、言語和順、敬順、預先承接意思。"
      ],
      [
        "憐愛妻兒、不輕慢、供給飾物、家中自在、顧念妻方親屬。",
        "十三項：敬愛、供養、善念丈夫，料理工作、照顧家人，前侍後愛、誠實、門不禁制、迎來讚善、備床、備飲食、供養修行者。"
      ]
    ]
  },
  {
    "key": "friend",
    "label": "親友",
    "roles": [
      "我",
      "親友"
    ],
    "moves": [
      "提供實際援助",
      "在困難時回應"
    ],
    "results": [
      "你把能提供的物資與時間說清楚。",
      "朋友在困難時協助尋找資源；互助不表示必須等價回報。"
    ],
    "loc": [
      "DN31:31.1–6",
      "T01.72a04–11",
      "T01.641b20–641c02"
    ],
    "texts": [
      [
        "布施、友善言語、做有益的事、平等相待、不欺騙。",
        "護放逸者及其財物、為恐懼者依靠、患難不離、尊重其後代。"
      ],
      [
        "給施、善言、利益、同利、不欺。",
        "護放逸、護其財物、救護恐懼者、私下規勸、相互稱讚。"
      ],
      [
        "愛敬、不輕慢、不欺、給予珍寶、救助。",
        "察覺資源用盡而給予、規勸放逸、愛念、急時可依靠。"
      ]
    ]
  },
  {
    "key": "worker",
    "label": "工作關係",
    "roles": [
      "現代雇主（古經主人）",
      "現代工作者（古經僕役）"
    ],
    "moves": [
      "調整工作量並安排休息",
      "回報工作與安全問題"
    ],
    "results": [
      "工作安排依能力調整，休息時間有了明確位置。",
      "工作者提出真實進度及安全疑慮。這不是對不當工時的服從。"
    ],
    "loc": [
      "DN31:32.1–6",
      "T01.72a11–18",
      "T01.641b06–19"
    ],
    "texts": [
      [
        "按能力安排工作、供食與報酬、照顧患病者、分享美食、適時休息。",
        "早起晚睡、只取所給、做好工作、傳揚主人名聲。"
      ],
      [
        "依能力使役、適時飲食、適時酬勞、患病給醫藥、允許休假。",
        "早起、辦事周密、不與不取、按次序工作、稱揚主名。"
      ],
      [
        "按力量工作、適時食飲、給予日間休息、患病給湯藥。",
        "九項：適時、專心、周全工作，前侍後愛、誠實、急時不離、外出讚歎、稱頌主人。"
      ]
    ]
  },
  {
    "key": "practitioner",
    "label": "施主與修行者",
    "roles": [
      "施主",
      "修行者"
    ],
    "moves": [
      "提供自願且可負擔的物資",
      "分享教導並回答疑問"
    ],
    "results": [
      "物資放入自願供給區，沒有附加求神通或保證果報的契約。",
      "修行者提供教導；本模型不評定身分、證悟或功德。"
    ],
    "loc": [
      "DN31:33.1–6",
      "T01.72a18–27",
      "T01.641c02–13"
    ],
    "texts": [
      [
        "以慈善身口意相待、開門接待、給予物資。",
        "阻止惡行、導向善行、善心憐念、教未聞、釐清已聞、指示生天之道。"
      ],
      [
        "身口意行慈、適時布施、開門接待。",
        "防惡、指善、教善心、教未聞、使已聞得理解、開示天路。"
      ],
      [
        "開門接待、迎來稱善、備座、備飲食、依法保護。",
        "教信、禁戒、多聞、布施、智慧。"
      ]
    ]
  }
];
const sixDirs=[["東方","南方","西方","北方","下方","上方"],["東方","南方","西方","北方","下方","上方"],["東方","南方","西方","下方","北方","上方"]];
function installSixDirections(pairs,dirs,doc=document){
 const root=doc.getElementById("china");if(!root)return;
 const q=id=>root.querySelector("#"+id);
 let version=0,selected=0;
 const states=pairs.map(()=>[false,false]);
 function draw(){
  const p=pairs[selected],state=states[selected];q("six-version").value=String(version);q("six-pair").value=String(selected);
  pairs.forEach((v,i)=>{q("six-opt-"+i).textContent=dirs[version][i]+"｜"+v.label;});
  q("six-direction").textContent=dirs[version][selected]+"｜"+p.label;
  q("six-out-role").textContent=p.roles[0];q("six-in-role").textContent=p.roles[1];
  q("six-ancient-out").textContent=p.texts[version][0];q("six-ancient-in").textContent=p.texts[version][1];q("six-locator").textContent=p.loc[version];
  for(let i=0;i<2;i++){
   q("six-action-"+i).textContent=(state[i]?"撤回：":"")+p.moves[i];q("six-action-"+i).setAttribute("aria-pressed",String(state[i]));
   q("six-arrow-"+i).setAttribute("opacity",state[i]?"1":".18");
   q("six-result-"+i).textContent=state[i]?p.results[i]:"尚未安排這一方的行動。";
  }
  q("six-status").textContent=state[0]&&state[1]?"兩方的行動都已安排，仍不代表保證回報。":state.some(Boolean)?"一方的行動已安排；另一方仍可獨立決定。":"兩方的行動尚未安排。";
 }
 q("six-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 q("six-pair").addEventListener("change",e=>{selected=Number(e.target.value);draw()});
 for(let i=0;i<2;i++)q("six-action-"+i).addEventListener("click",()=>{states[selected][i]=!states[selected][i];draw()});
 q("six-reset").addEventListener("click",()=>{for(const st of states){st[0]=false;st[1]=false}selected=0;version=0;draw()});
 draw();
}
function buildSixDirections({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="china"')&&claims.some(c=>c.id==="C15-001")&&evidence.some(e=>e.id==="E22"),"S15_REAL_SIX_DIRECTIONS_ROUTE");
 const p=projectQualifiedClaim(sixClaim,sixWitnesses);
 const list=sixPairs.map((v,i)=>'<option id="six-opt-'+i+'" value="'+i+'">'+esc(sixDirs[0][i]+"｜"+v.label)+'</option>').join("");
 const options=sixWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const select=' style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit"';
 const staticCases=sixWitnesses.map((w,j)=>'<section class="story-subbox"><h4>'+esc(w.title)+'</h4>'+sixPairs.map((v,i)=>'<article class="story-subbox"><h5>'+esc(sixDirs[j][i]+"｜"+v.label)+'</h5><p><strong>'+esc(v.roles[0])+'：</strong>'+esc(v.texts[j][0])+'</p><p><strong>'+esc(v.roles[1])+'：</strong>'+esc(v.texts[j][1])+'</p><p><a href="'+esc(w.url)+'">'+esc(v.loc[j])+'</a></p></article>').join("")+'</section>').join("");
 const art='<svg viewBox="0 0 320 126" width="100%" role="img" aria-label="兩端之間的雙向行動示意，兩條箭頭可以獨立開啟及撤回"><rect x="8" y="18" width="78" height="90" rx="12" fill="#8db6aa" fill-opacity=".22" stroke="currentColor"/><rect x="234" y="18" width="78" height="90" rx="12" fill="#e0b95c" fill-opacity=".22" stroke="currentColor"/><circle cx="47" cy="44" r="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 86Q47 52 70 86" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="273" cy="44" r="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M250 86Q273 52 296 86" fill="none" stroke="currentColor" stroke-width="3"/><g id="six-arrow-0" opacity=".18"><path d="M91 45H224m-14 -9 14 9-14 9" fill="none" stroke="#79b9a5" stroke-width="6" stroke-linejoin="round"/></g><g id="six-arrow-1" opacity=".18"><path d="M229 82H96m14 -9-14 9 14 9" fill="none" stroke="#e0b95c" stroke-width="6" stroke-linejoin="round"/></g><text x="160" y="19" font-size="13" text-anchor="middle" fill="currentColor">兩方各自能採取行動</text></svg>';
 const story='<section id="china" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜在家生活</div><h2>善生的六方禮：不是只向天空合掌</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本異文：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>把雙方的行動放進生活</h3><p>現代虛構情境。選一組關係，兩端各自安排或撤回行動。沒有分數，也不要求先付出才配得到幫助。切換古經傳本只改變參照的原典及方位，不改變生活中的安排。</p><div class="r83-workbench js-only"><label for="six-version">參照傳本</label><select id="six-version"'+select+'>'+options+'</select><label for="six-pair">人際關係</label><select id="six-pair"'+select+'>'+list+'</select><h4 id="six-direction"></h4>'+art+'<div class="story-subbox"><h4 id="six-out-role"></h4><button id="six-action-0" type="button" aria-pressed="false">安排第一方行動</button><p id="six-result-0"></p><p><strong>原典白話：</strong><span id="six-ancient-out"></span></p></div><div class="story-subbox"><h4 id="six-in-role"></h4><button id="six-action-1" type="button" aria-pressed="false">安排第二方行動</button><p id="six-result-1"></p><p><strong>原典白話：</strong><span id="six-ancient-in"></span></p></div><p id="six-status" role="status"></p><p id="six-locator" class="small"></p><button id="six-reset" type="button">重置六組情境</button></div><details id="six-static" class="story-more"><summary>三傳本完整六方白話對照（不用操作也能閱讀）</summary>'+staticCases+'</details><p class="source-door"><a id="six-source" class="button secondary" href="./history-research.html#china-adaptation">查閱善生經三傳本與異文</a></p></div></section>';
 const research='<section id="china-adaptation" class="research-sec wide"><div class="container" id="c15-001"><h2>善生經｜三傳承六方倫理與版本差異</h2><div id="e22">'+renderQualifiedClaim(sixClaim,sixWitnesses)+'</div>'+staticCases.replaceAll('id="six-static"','')+'<div class="story-subbox" id="six-pending" data-scope="PENDING"><h3>其他見證：已核指定段，不計獨立傳承</h3><p>《尸迦羅越六方禮經》T16 T01.251b01–251c17（固定 CBETA 同版 T01n0016.xml blob 7f79a24365b00ee151149fd1648bf040a8512cf4）亦列六方，北方親友的五條相助，僕役段有不妄撾捶、不奪私財，末方修行者教導者亦須自修；《善生子經》T17 T01.254a09–254c06（同版 T01n0017.xml blob c8cab798d7d89c43f30d03df919d0557c403a29f）六對關係，妻十四事、僕役十事、修行者五事。兩別譯的部派獨立性尚未確認，不納本次CORE見證。</p><p><a href="https://cbetaonline.dila.edu.tw/zh/T0016">T16 原典</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T0017">T17 原典</a></p><p><a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/dn31.html">平行經索引</a>另列 SF100、SHT Sutta 43；本次未取得梵文殘片正文，待查。</p></div><p><a href="./history.html#china">返回六方互動場景</a></p></div></section>';
 return {story,research,script:"("+installSixDirections.toString()+")("+JSON.stringify(sixPairs)+","+JSON.stringify(sixDirs)+");\n"};
}


function exactIds(html){return new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))}
function buildLegacyDoors(outputs,oldPages,routes){
 for(const name of Object.keys(oldPages)){
  let html=outputs[name];need(typeof oldPages[name]==="string","LEGACY_ORIGINAL_PAGE "+name);
  if(!exactIds(html).has("top"))html=onceReplace(html,'<main id="main"><div class="container">','<main id="main"><div class="container" id="top">');
  if(name==="history.html"){
   html=onceReplace(html,'<nav id="r9-quick-nav"','<p id="quick" class="small">先讀故事，再分辨原典、異文與實際效果。</p><nav id="r9-quick-nav"');
   html=onceReplace(html,'<details id="r9-topics"','<div id="menu"><div id="all"><details id="r9-topics"');
   html=onceReplace(html,'</nav></details>','</nav></details></div></div>');
  }
  const old=[...oldPages[name].matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m=>m[1]),have=exactIds(html),missing=old.filter(id=>!have.has(id)),rows=routes[name];
  need(new Set(old).size===old.length&&new Set(rows.map(r=>r[0])).size===rows.length&&missing.length===rows.length&&missing.every(id=>rows.some(r=>r[0]===id)),"LEGACY_UNREVIEWED_SECTION "+name+" "+missing.filter(id=>!rows.some(r=>r[0]===id)).join(","));
  const section='<section id="r9-legacy-doors" class="chapter theme-archive"><div class="container"><h2>舊書籤與新版閱讀入口</h2><p>以下為原網址的範圍說明，不是恢復原正文；推薦閱讀不代表原題材的等價替代或真偽裁決。</p><ul>'+rows.map(([id,reason,href,label])=>{need(/^\.\/(?:index|merit|history|history-research)\.html#[\w-]+$/.test(href)&&nonblank(reason)&&nonblank(label),"LEGACY_ROUTE_TARGET");return '<li id="'+esc(id)+'" tabindex="-1" class="story-subbox" data-r9-legacy-door="true"><strong>舊入口處置</strong><p>'+esc(reason)+'</p><p><a href="'+esc(href)+'">'+esc(label)+'</a></p></li>'}).join("")+'</ul></div></section>';
  outputs[name]=onceReplace(html,"</main>",section+"</main>");need(old.every(id=>exactIds(outputs[name]).has(id)),"LEGACY_SECTION_LOST "+name);
 }
}
const legacyDoorRoutes={
  "index.html": [
    [
      "first",
      "原生活傳聞案例尚未完整遷移。",
      "./history.html#kalama",
      "伽藍人的疑問"
    ],
    [
      "well",
      "井蛙為現代教學比喻，不冒稱共有佛說。",
      "./index.html#elephant",
      "摸象故事"
    ],
    [
      "detective",
      "原偵探案例暫由早期經律查證承接。",
      "./history.html#lab",
      "三軸查證"
    ],
    [
      "closing",
      "原結語暫以已遷移生活練習承接。",
      "./index.html#practice",
      "生活練習"
    ],
    [
      "sources",
      "舊混合書目不直接重刊。",
      "./history-research.html#library",
      "共同原典索引"
    ]
  ],
  "merit.html": [
    [
      "free-gifts",
      "未確認共同傳承的舊細節不列共有教法。",
      "./merit.html#metta",
      "慈心譬喻"
    ],
    [
      "library",
      "舊混合書目不直接重刊。",
      "./history-research.html#library",
      "共同原典索引"
    ]
  ],
  "history.html": [
    [
      "direction",
      "原AN8.53等方向清單尚未確認另一早期傳承；另有已核對的大人八念，不冒稱同一清單。",
      "./history.html#eight-thoughts",
      "大人八念（另一組早期經文）"
    ],
    [
      "truth",
      "原說法卡尚未完成跨傳承資格核對。",
      "./history.html#lab",
      "三軸查證"
    ],
    [
      "evidence",
      "原古物及寫本展牌尚未完整遷移；實物不等於共同經律。",
      "./history.html#lab",
      "證據界線"
    ],
    [
      "history",
      "原全球歷史年表封存；已核對的早期律藏結集記載另行遷移。",
      "./history.html#council-desk",
      "五百與七百結集"
    ],
    [
      "south",
      "原後期宗派制度史封存。",
      "./history.html#branches",
      "共同律制"
    ],
    [
      "mahayana",
      "原混合後期思想史封存；其中合格早期經文另行拆出。",
      "./history.html#sense-middle",
      "世間空與正見"
    ],
    [
      "texts",
      "原後期典籍案卷封存。",
      "./history.html#transmission",
      "早期異文保存"
    ],
    [
      "chan",
      "原後期祖師案卷封存。",
      "./history.html#transmission",
      "早期異文保存"
    ],
    [
      "tibet",
      "原後期宗派史封存。",
      "./history.html#library",
      "共同原典"
    ],
    [
      "politics",
      "原後期政治史封存。",
      "./history.html#transmission",
      "異文保存"
    ],
    [
      "japan",
      "原近代制度史封存。",
      "./history.html#china",
      "在家倫理"
    ],
    [
      "modern",
      "原近現代宗派史封存；身心效果須獨立核證。",
      "./history.html#lab",
      "三軸查證"
    ]
  ],
  "history-research.html": [
    [
      "overview-standards",
      "共同傳承、歷史與效果須分開查證。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "chapter-recovery",
      "原稿保存不等於公開資格。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "bairat-rahula",
      "原碑銘展牌待資格遷移，不代替經律共同性。",
      "./history-research.html#rahula-reflection",
      "羅睺羅原典"
    ],
    [
      "direction-tests",
      "原特定方向清單仍待跨傳承見證；另一組大人八念已實讀。",
      "./history-research.html#eight-thoughts-research",
      "大人八念原典對讀（不同經文）"
    ],
    [
      "truth-epistemology",
      "原特定單傳承經文尚待核對。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "ashoka-inscriptions",
      "考古輔證待核；不代替共同經律。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "gandhara-manuscripts",
      "原混合寫本書目待資格拆分。",
      "./history-research.html#anatta-research",
      "五蘊原典"
    ],
    [
      "historical-buddha",
      "歷史事件、年代與共同原典須分開。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "chronology",
      "原全球年表封存。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "councils",
      "原多次結集的混合記載未直接重刊；共同早期律藏部分已另行整理。",
      "./history-research.html#council-research",
      "三部早期律藏結集記載"
    ],
    [
      "school-schism",
      "原混合宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "traditions-comparison",
      "原混合宗派比較封存，不作宗派總體排名。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "theravada-history",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "mahayana-origins",
      "原後期思想史封存；可讀已核對的早期平行經。",
      "./history-research.html#sense-middle-research",
      "世間空與正見原典"
    ],
    [
      "text-attribution",
      "原後期典籍案卷封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "heart-sutra-origin",
      "原後期典籍研究封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "surangama-origin",
      "原後期典籍研究封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "flower-sermon",
      "原後期祖師敘事封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "chan-lineages",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "tantric-history",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "tibetan-lineages",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "politics-preservation",
      "原後期歷史案卷封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "india-decline",
      "原後期寺院衰退史封存。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "japan-institutions",
      "原近代制度史封存。",
      "./history-research.html#china-adaptation",
      "善生六方原典"
    ],
    [
      "buddhist-modernism",
      "外部身心效果尚待獨立研究。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "taiwan-history",
      "原近現代宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "evidence-risk",
      "查證練習不宣稱機率或宗派真偽。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "five-layers",
      "原混合歷史層級封存。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "source-restoration",
      "完整原稿封存，不恢復未合格正文。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "image-rights",
      "舊圖像權利清冊留存，未自動重刊。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "legacy-urls",
      "舊連結清冊保存，不自動准入舊文獻。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "bib",
      "新版索引僅列已准入命題。",
      "./history-research.html#library",
      "共同原典索引"
    ]
  ]
};

/* Preserve registered research bookmarks without restoring legacy source text or implying admission. */
function parseLegacyScopeDecisions(plan,claims,evidence){
 const read=(start,end,records,pattern,groups)=>{
  need(typeof plan==="string"&&plan.split(start).length===2&&plan.split(end).length===2,"LEGACY_SCOPE_PLAN_MISSING");
  const from=plan.indexOf(start),to=plan.indexOf(end);need(from>=0&&to>from,"LEGACY_SCOPE_PLAN_ORDER");
  const expected=uniqueMap(records,"legacy scope records"),result=new Map(),seenGroups=new Set();
  for(const line of plan.slice(from,to).split("\n")){
   if(!line.startsWith("|"))continue;
   const cells=line.split("|").map(s=>s.trim()),group=cells[1];
   if(!/^(?:PENDING|EXTERNAL|EXCLUDED|CORE)／/.test(group||""))continue;
   need(cells.length===6&&Object.hasOwn(groups,group)&&!seenGroups.has(group),"LEGACY_SCOPE_GROUP "+group);
   seenGroups.add(group);
   const ids=[...cells[3].matchAll(/`([^`]+)`/g)].map(m=>m[1]);
   need(/^\d+$/.test(cells[2])&&ids.length===Number(cells[2])&&cells[3]===ids.map(id=>"`"+id+"`").join("、"),"LEGACY_SCOPE_ROW "+group);
   for(const id of ids){need(pattern.test(id)&&expected.has(id)&&!result.has(id),"LEGACY_SCOPE_ID "+id);result.set(id,{scopeStatus:group.split("／")[0],group,reason:groups[group]});}
  }
  need(seenGroups.size===Object.keys(groups).length&&result.size===expected.size&&[...expected.keys()].every(id=>result.has(id)),"LEGACY_SCOPE_INCOMPLETE");
  return result;
 };
 const claimMap=read("### A3.","### A4.",claims,/^C\d{2}-\d+[A-Z]?$/,{
  "PENDING／共同候選優先":"原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
  "PENDING／單派或傳承待定":"原命題的獨立早期傳承尚未充分確認，不能作為共同教法。",
  "PENDING／混合命題拆分":"原命題含不同資格材料，須拆開核對；不恢復混合原文。",
  "EXTERNAL／考古／方法候選":"原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
  "EXCLUDED／歷史封存":"原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。"
 });
 const evidenceMap=read("### A4.","### A5.",evidence,/^E\d+[A-Z]?$/,{
  "PENDING／早期正文候選":"原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
  "PENDING／混合／須分離":"原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
  "EXTERNAL／相關輔證候選":"原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
  "EXCLUDED／封存原記錄":"原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。"
 });
 return {claims:claimMap,evidence:evidenceMap};
}

function buildLegacyResearchDoors(outputs,original,registry){
 const readIds=html=>new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
 const name="history-research.html",old=readIds(original);let html=outputs[name];const current=readIds(html);
 const core=[...html.matchAll(/<article\b[^>]*\bdata-scope="CORE"[^>]*\sid="([^"]+)"/g)].map(m=>m[1]);
 const row=(r,kind)=>({id:r.id.toLowerCase(),kind,scopeStatus:r.scopeStatus,reason:r.scopeReason,related:core.filter(id=>r.relatedCoreIds.some(c=>c.toLowerCase()===id))});
 const registered=[...registry.legacyClaims.map(r=>row(r,"claim")),...registry.legacyEvidence.map(r=>row(r,"evidence"))];
 need(new Set(registered.map(r=>r.id)).size===registered.length&&registered.every(r=>/^(?:c\d{2}-\d+[a-z]?|e\d+[a-z]?)$/.test(r.id)),"LEGACY_RESEARCH_REGISTRY");
 need(registered.every(r=>old.has(r.id)),"LEGACY_RESEARCH_ORIGINAL_ID_MISSING");
 for(const r of registered){
  need(r.scopeStatus!=="EXCLUDED"||!current.has(r.id),"LEGACY_EXCLUDED_DIRECT_ROUTE "+r.id);
  need(r.scopeStatus==="PENDING"||r.related.length===0,"LEGACY_NONPENDING_CLAIM_CORE_LINK "+r.id);
  if(!current.has(r.id))continue;
  // Archived record eligibility is independent of qualified sub-articles within the new anchor.
  html=onceReplace(html,'id="'+r.id+'"','id="'+r.id+'" data-legacy-scope="'+r.scopeStatus+'" data-legacy-route="reviewed-extract"');
 }
 const missing=registered.filter(r=>!current.has(r.id));
 const paragraphs=missing.map(r=>{
  const label={PENDING:"待核對",EXTERNAL:"外部輔證候選",EXCLUDED:"已排除"}[r.scopeStatus];
  const relation=r.scopeStatus==="PENDING"&&r.related.length?(r.kind==="claim"?"以下僅是同一舊命題已重新核對的限定部分，不代表原命題全部成立。":"以下是舊登錄曾連結的命題中已另行核對的部分，不代表這份舊證據已通過資格檢查；新版命題依其自身實讀的原典見證，這裡只是相關閱讀入口。"):"目前不提供與此舊登錄等價的新版正文；可從共同原典索引獨立查閱。";
  return '<div id="'+esc(r.id)+'" class="story-subbox r9-deep-door" data-r9-deep-door="'+r.kind+'" data-legacy-scope="'+r.scopeStatus+'" data-legacy-route="archive-notice" tabindex="-1"><h3>舊研究書籤 '+esc(r.id.toUpperCase())+'｜'+label+'</h3><p>'+esc(r.reason)+' '+esc(relation)+'</p>'+ (r.scopeStatus==="PENDING"&&r.related.length?'<ul>'+r.related.map(id=>'<li><a href="#'+esc(id)+'">'+(r.kind==="evidence"?"相關閱讀（非此卡證據）：":"閱讀已遷移命題 ")+esc(id.toUpperCase())+'</a></li>').join("")+'</ul>':"")+'<p><a href="#library">共同原典索引</a></p></div>';
 }).join("");
 const section='<aside id="r9-research-bookmarks" class="container" aria-label="舊研究書籤"><p class="note">舊命題或證據網址可能指向範圍說明或重新核對的限定片段。舊記錄的資格與新版子命題不同；歷史保存不等於公開資格，也不以舊證據卡的連結判定新命題的證據。</p>'+paragraphs+'</aside>';
 const style='<style id="r9-research-bookmark-style">.r9-deep-door:not(:target){display:none}.r9-deep-door:target{display:block;scroll-margin-top:1rem}#library [hidden]{display:none!important}</style>';
 outputs[name]=onceReplace(onceReplace(html,"</head>",style+"</head>"),"</main>",section+"</main>");
 const after=readIds(outputs[name]);
 need(registered.every(r=>after.has(r.id)),"LEGACY_RESEARCH_ID_LOST");
}


/* Archive bookmarks preserve addresses, not the archived text or its old endorsement.
 * The only adjudicated unit set here is the existing A5 receipt; every other
 * unit and whole chapter remains unpublished and unadjudicated at this level. */
function parseArchiveScopeDecisions(scopePlan,ledgerText,archive){
 const start="### A5.",end="### A6.";
 need(typeof scopePlan==="string"&&scopePlan.split(start).length===2&&scopePlan.split(end).length===2&&scopePlan.indexOf(start)<scopePlan.indexOf(end),"ARCHIVE_SCOPE_PLAN_MISSING");
 const section=scopePlan.slice(scopePlan.indexOf(start),scopePlan.indexOf(end));
 const ledger=parseArchiveLedger(ledgerText);
 const expected=[...ledger.values()].filter(r=>r.id.startsWith("SRC-")&&r.public_anchor==="#texts");
 const decisions=new Map();
 const add=(id,status,verification)=>{
  const row=ledger.get(id);
  need(row&&archive.unitIds.has(id.toLowerCase())&&row.public_anchor==="#texts"&&!decisions.has(id.toLowerCase()),"ARCHIVE_SCOPE_UNIT "+id);
  if(verification!==undefined)need(row.verification_state===verification,"ARCHIVE_SCOPE_HISTORICAL_STATE "+id);
  decisions.set(id.toLowerCase(),{scopeStatus:status,review:"R9_A5"});
 };
 const pending=section.match(/7個通用方法／早期文獻分類項暫列PENDING（([^）]+)）/);
 need(pending&&/^SRC-HIST-L\d+(?:、SRC-HIST-L\d+)*$/.test(pending[1]),"ARCHIVE_SCOPE_PENDING_ROW");
 const pendingIds=pending[1].split("、");need(pendingIds.length===7,"ARCHIVE_SCOPE_PENDING_COUNT");
 pendingIds.forEach(id=>add(id,"PENDING"));
 let excluded=0;
 for(const line of section.split("\n")){
  if(!/^\|\s*SRC-/.test(line))continue;
  const m=line.match(/^\|\s*(SRC-HIST-L\d+)\s*\|\s*(INVENTORY_ONLY|SEMANTIC_VERIFIED)\s*\|\s*$/);
  need(m,"ARCHIVE_SCOPE_EXCLUDED_ROW");add(m[1],"EXCLUDED",m[2]);excluded++;
 }
 need(excluded===31&&expected.length===38&&decisions.size===expected.length&&expected.every(r=>decisions.has(r.id.toLowerCase())),"ARCHIVE_SCOPE_INCOMPLETE");
 return decisions;
}
function buildArchiveBookmarkDoors(outputs,original,archive,registry){
 const name="history-research.html";
 let html=outputs[name];
 const decisions=new Map(registry.coverage.filter(r=>archive.unitIds.has(r.id.toLowerCase())).map(r=>[r.id.toLowerCase(),{scopeStatus:r.scopeStatus,review:r.scopeReview}]));
 const known=new Set([...archive.unitIds,...archive.sectionIds]),oldIds=exactIds(original),present=exactIds(html);
 const isArchiveId=id=>/^src-(?:hist|discern|early)-(?:l\d+|ch\d+)$/.test(id);
 need([...known].every(id=>oldIds.has(id))&&[...oldIds].filter(isArchiveId).every(id=>known.has(id)),"ARCHIVE_ORIGINAL_ANCHORS");
 need([...present].filter(isArchiveId).every(id=>known.has(id)),"ARCHIVE_UNKNOWN_PUBLIC_ANCHOR");
 const status=id=>decisions.get(id)||{scopeStatus:"PENDING",review:"UNREVIEWED"};
 const attrs=id=>{const d=status(id);return ' data-archive-scope="'+d.scopeStatus+'" data-archive-review="'+d.review+'" data-archive-kind="'+(archive.unitIds.has(id)?"unit":"chapter")+'"';};
 const missing=[];
 for(const id of known){
  if(!present.has(id)){missing.push(id);continue;}
  // Existing localized archive references are only neutral notices. An old ID
  // may not silently identify a CORE article or become an excluded text route.
  need(status(id).scopeStatus!=="EXCLUDED","ARCHIVE_EXCLUDED_DIRECT_ROUTE "+id);
  const notice=renderArchiveReference(id,archive);
  html=onceReplace(html,notice,notice.replace(" data-archive-reference>",' data-archive-reference'+attrs(id)+'>'));
 }
 const message=id=>{
  const d=status(id);
  if(d.scopeStatus==="EXCLUDED")return "已排除；不公開原文。";
  if(d.review==="R9_A5")return "待核對；尚非合格共同命題。";
  if(archive.sectionIds.has(id))return "章節定位；全章未取得共同經律資格。";
  return "未逐項裁決，預設不公開。";
 };
 const doors=missing.map(id=>'<p id="'+esc(id)+'" tabindex="-1" data-r9-source-door'+attrs(id)+'>'+esc(id)+'｜'+esc(message(id))+' <a href="#library">共同原典索引</a></p>').join("");
 const panel='<aside id="r9-source-bookmarks" class="container" aria-label="原底稿定位"><p class="note">舊底稿定位：原文及核證歷史只保留於版本紀錄。已排除者不恢復原文；待核對者尚非合格共同命題；未逐項裁決者預設不公開。舊核證或相關閱讀不等於入選，不是新的研究待辦或完成率。</p>'+doors+'</aside>';
 const style='<style id="r9-source-bookmark-style">[data-r9-source-door]:not(:target){display:none}[data-r9-source-door]:target{display:block;scroll-margin-top:1rem;overflow-wrap:anywhere}</style>';
 outputs[name]=onceReplace(onceReplace(html,"</head>",style+"</head>"),"</main>",panel+"</main>");
 const after=exactIds(outputs[name]);
 need([...known].every(id=>after.has(id)),"ARCHIVE_BOOKMARK_LOST");
}


/* Historical URL table is archival. Related reading does not endorse the old
 * edition, translation, mirror, index or evidence card. */
const legacyPreciseReadingRoutes={
 "https://agama.buddhason.org/DA/DA02.htm": [
  "c01-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01"
 ],
 "https://suttacentral.net/dn16": [
  "c01-001-r9-01",
  "https://suttacentral.net/dn16/pli/ms#4.7.1"
 ],
 "https://suttacentral.net/an4.180": [
  "c01-001-r9-01",
  "https://suttacentral.net/an4.180/pli/ms#1.1"
 ],
 "https://suttacentral.net/pli-tv-kd6": [
  "c15-002-r9-01",
  "https://suttacentral.net/pli-tv-kd6/pli/ms"
 ],
 "https://suttacentral.net/sn20.7": [
  "c02-001-r9-01",
  "https://suttacentral.net/sn20.7/pli/ms"
 ],
 "https://buddhaspace.org/agama/sub/1258.html": [
  "c02-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01"
 ],
 "https://suttacentral.net/mn47": [
  "c03-001-r9-01",
  "https://suttacentral.net/mn47/pli/ms"
 ],
 "https://agama.buddhason.org/MA/MA186.htm": [
  "c03-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0731b03"
 ],
 "https://suttacentral.net/MN47/en/bodhi": [
  "c03-001-r9-01",
  "https://suttacentral.net/mn47/pli/ms"
 ],
 "https://suttacentral.net/an3.65": [
  "c04-001-r9-01",
  "https://suttacentral.net/an3.65/pli/ms"
 ],
 "https://agama.buddhason.org/MA/MA016.htm": [
  "c04-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0438b14"
 ],
 "https://accesstoinsight.org/tipitaka/an/an03/an03.065.than.html": [
  "c04-001-r9-01",
  "https://suttacentral.net/an3.65/pli/ms"
 ],
 "https://suttacentral.net/mn61": [
  "c05-001-r9-01",
  "https://suttacentral.net/mn61/pli/ms"
 ],
 "https://agama.buddhason.org/MA/MA014.htm": [
  "c05-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19"
 ],
 "https://suttacentral.net/sn56.11": [
  "c11-002-r9-01",
  "https://suttacentral.net/sn56.11/pli/ms"
 ],
 "https://suttacentral.net/sa379": [
  "c11-002-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c13"
 ],
 "https://suttacentral.net/sn22.59": [
  "c11-002-r9-02",
  "https://suttacentral.net/sn22.59/pli/ms"
 ],
 "https://suttacentral.net/sa34": [
  "c11-002-r9-02",
  "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c13"
 ],
 "https://suttacentral.net/dn31": [
  "c15-001-r9-01",
  "https://suttacentral.net/dn31/pli/ms"
 ],
 "https://suttacentral.net/da16": [
  "c15-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T0001_011"
 ]
};
function auditLegacyUrlIsolation(legacyText,outputs,scopePlan,claims,evidence){
 need(typeof legacyText==="string","LEGACY_URL_ARCHIVE_MISSING");
 const lines=legacyText.trim().split(/\r?\n/);
 need(lines.shift()==="legacy_url\tdisposition\tevidence_id\tv2_target_url\thttp_check_20261128\trationale"&&lines.length===95,"LEGACY_URL_ARCHIVE_SHAPE");
 const decisions=parseLegacyScopeDecisions(scopePlan,claims,evidence).evidence;
 const seen=new Set(),relocated=new Set(),out=[];
 const current=outputs["history-research.html"];
 need(typeof current==="string","LEGACY_URL_PUBLIC_PAGE");
 const core=new Map([...current.matchAll(/<article class="card-box" data-scope="CORE" id="([^"]+)">([\s\S]*?)<\/article>/g)].map(m=>[m[1],new Set([...m[2].matchAll(/<li><a href="([^"]+)">/g)].map(x=>x[1].replace(/&amp;/g,"&")))]));
 // Exact literal public URI tokens across four HTML files and shared JS.
 // Not a general semantic or obfuscated-URI audit.
 const publicUris=new Set(Object.values(outputs).flatMap(s=>[...s.replace(/&amp;/g,"&").matchAll(/https?:\/\/[^\s"'<>\\\x60]+/g)].map(m=>m[0].replace(/[),;]+$/,""))));
 for(const line of lines){
  const cells=line.split("\t"),[url,oldDisposition,id,target,check,reason]=cells;
  need(cells.length===6&&/^https:\/\/[^\s<>"']+$/.test(url)&&/^https:\/\/[^\s<>"']+$/.test(target)&&nonblank(check)&&nonblank(reason)&&!seen.has(url),"LEGACY_URL_ARCHIVE_ROW "+url);
  need(["KEPT","RESTORED","REPLACED_EQUIVALENT","EXCLUDED_MIRROR_OR_REDUNDANT"].includes(oldDisposition),"LEGACY_URL_ARCHIVE_DISPOSITION "+url);
  seen.add(url);
  if(id==="SITE"){
   const sitePage="https://t14210184.github.io/The-Naked-Dhamma/history.html",social="https://t14210184.github.io/The-Naked-Dhamma/social-history.png";
   need(url===target&&(url===sitePage||url===social),"LEGACY_URL_SITE_ID "+url);
   if(url===sitePage)need(typeof outputs["history.html"]==="string"&&outputs["history.html"].includes('id="main"'),"LEGACY_URL_SITE_ROUTE");
   out.push({url,oldDisposition,id,route:url===sitePage?"SITE_PAGE":"ASSET_PENDING"});
   continue;
  }
  const d=decisions.get(id);need(d,"LEGACY_URL_EVIDENCE_ID "+id);
  const mapped=legacyPreciseReadingRoutes[url];
  // Old R8 KEPT status never grants new publication authority.
  need(!publicUris.has(url)&&!publicUris.has(target),"LEGACY_URL_UNREVIEWED_PUBLIC "+url);
  if(mapped){
   const [claim,source]=mapped;
   need(d.scopeStatus==="PENDING"&&core.get(claim)?.has(source)&&publicUris.has(source),"LEGACY_URL_PRECISE_ROUTE "+url);
   relocated.add(url);out.push({url,oldDisposition,id,oldRecordScope:d.scopeStatus,route:"RELATED_CORE_READING",claim,source});
  }else out.push({url,oldDisposition,id,oldRecordScope:d.scopeStatus,route:"ARCHIVE_ONLY"});
 }
 need(relocated.size===Object.keys(legacyPreciseReadingRoutes).length&&out.filter(r=>r.id==="SITE").length===2,"LEGACY_URL_REVIEW_COVERAGE");
 return out;
}

function transmissionCases(){
 const s=projectQualifiedClaim(sixClaim,sixWitnesses),a=projectQualifiedClaim(anattaClaim,anattaWitnesses);
 return [
 {title:"善生經：北方與下方",a:{label:s.sources[0].title,loc:"DN31:27.3、31.1–32.6",url:s.sources[0].url,text:"北方是親友，下方是奴僕及工作者。"},b:{label:s.sources[2].title,loc:"T01.641b07–641c02",url:s.sources[2].url,text:"北方是奴婢使人，下方是親友。"},result:"兩本都有親友與主僕雙向責任，但北、下位置不同；不能用甲本位置取代乙本。",href:"./history-research.html#c15-001-r9-01"},
 {title:"無我相經：可否控制身體",a:{label:a.sources[0].title,loc:"SN22.59:2.1–5.5",url:a.sources[0].url,text:"若色是我，便可任意令色如此；色非我，不能任意控制。"},b:{label:a.sources[1].title,loc:"T02.7c15–18",url:a.sources[1].url,text:"現行漢譯假設色是我時作「不得」，色非我時作「得」。"},result:"開首讀文表面反向；後段仍共同討論無常、苦、變易與非我。保留讀文，不擅改原文，不推定何人何時改動。",href:"./history-research.html#c11-002-r9-02"}
 ];
}
function installTransmission(cases,doc=document){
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
}
function buildTransmissionSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="transmission"')&&claims.some(c=>c.id==="C09-001")&&evidence.some(e=>e.id==="E14"),"S09_REAL_TRANSMISSION_ROUTE");
 const cases=transmissionCases();
 const cards=cases.map(c=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4>'+["a","b"].map(k=>'<p><strong>'+esc(c[k].label)+'</strong>：'+esc(c[k].text)+' <a href="'+esc(c[k].url)+'">'+esc(c[k].loc)+'</a></p>').join("")+'<p>'+esc(c.result)+'</p><p><a href="'+esc(c.href)+'">查閱完整見證</a></p></article>').join("");
 const story='<section id="transmission" class="chapter theme-archive"><div class="container"><h2>同一則教導，兩個版本</h2><div class="story-narrative"><p class="story-lead">你是現代虛構圖書室的整理者。試著保存兩份經文摘記，再故意用甲本覆寫乙本，看看失去了什麼。</p><p>這是資料整理的示範，不是實際抄傳歷史，不指認有人篡改；摘記為自撰白話。</p></div><div class="r83-workbench js-only"><label for="copy-case">選擇對讀案</label><select id="copy-case" style="display:block;width:100%;min-height:48px;font:inherit">'+cases.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("")+'</select>'+["a","b"].map(k=>'<div class="story-subbox"><h4 id="copy-source-'+k+'"></h4><p id="copy-text-'+k+'"></p><p><a id="copy-link-'+k+'" href="'+esc(cases[0][k].url)+'">閱讀原典</a></p><button id="copy-save-'+k+'" type="button" aria-pressed="false">保存摘記</button><p><strong>檔案：</strong><span id="copy-file-'+k+'"></span></p></div>').join("")+'<div class="controls"><button id="copy-overwrite" type="button">模擬錯誤覆寫</button><button id="copy-undo" type="button">撤回覆寫</button><button id="copy-compare" type="button">產生對讀記錄</button><button id="copy-reset" type="button">重置本案</button></div><p id="copy-result" class="result" role="status"></p><p><a id="copy-research" href="'+esc(cases[0].href)+'">本案原典與異文</a></p></div><details id="copy-static" class="story-more"><summary>兩案完整白話與差異</summary>'+cards+'</details><p><a id="copy-method" class="button secondary" href="./history-research.html#oral-transmission">早期異文分存方法</a></p></div></section>';
 const research='<section id="oral-transmission" class="research-sec wide"><div class="container"><h2>異文保存：先留兩本，不擅自統一</h2><p>EXTERNAL：現代查證練習。重用已准入的善生及五蘊共同命題。不推定傳抄先後、改動原因或作者動機。</p>'+cards+'<p><a href="./history.html#transmission">返回異文保存工作台</a></p></div></section>';
 return {story,research,script:"("+installTransmission.toString()+")("+JSON.stringify(cases)+");\n"};
}

const foodClaim={"id":"C15-002-R9-01","scopeStatus":"CORE","statement":"受食的三個判準：不是只看碗裡有什麼，而要查明是否為受食者特意殺生。","story":"私呵（師子）將軍邀請佛陀及比丘僧用餐。有人在街上指稱他為沙門瞿曇殺了牲畜，說佛陀明知如此仍吃下去。消息傳到將軍耳中，他否認故意殺生，供餐後佛陀向比丘制定受食規範。巴利律和《四分律》都保存這個邀請、傳聞、否認與制戒的故事骨架；《十誦律》另保存師子供肉引起議論的制戒敘事。共同規範是：見到、聽聞或有理由懷疑肉是特為自己而殺，不應食用；未見、未聞、未疑才符合這三項受食條件。","differences":"巴利律 Kd6 另記將軍令人尋找現成肉，明知故食為突吉羅；《四分律》列可信轉述、供食者習性與家中跡象等疑因，並另禁大祀處肉；《十誦律》也列可信人、當地來源與主人行為等疑因，另禁某些祭祀肉。巴利 MN55 是耆婆詢問的另一敘事（同一巴利傳承），並列為如來或弟子殺生的五項不善因緣，不當作第二個部派或將其逐句套入師子故事。","limitations":"CORE限三早期律傳承共有的受食條件與巴利律／四分律共有的師子將軍故事骨架。未見、未聞、未疑不等於證明供應鏈無殺生；其他禁食種類、戒律與例外須分別核對。這是古代出家受食規範，不是現代消費倫理、營養建議、對全部佛教徒的飲食命令，也不保證福報。個人選擇素食可與此並存；不以此裁判宗派。未確認其他部派完整相應段落，不宣稱窮盡。","witnessIds":["E23-KD6","E23-T1428","E23-T1435"]};
const foodWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C15-002-R9-01"],"id":"E23-KD6","textKey":"PLI-TV-KD6","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"巴利律《大品・藥犍度》Kd 6","locator":"Kd6:31.11.1–31.14.6（尤其31.12.7–8、31.13.1–8、31.14.4–6）","version":"SuttaCentral bilara-data 固定原文 blob 18832931733c19b76d2af8baecd038b296fcae6b；2026-12-03實讀","url":"https://suttacentral.net/pli-tv-kd6/pli/ms","support":"將軍邀餐，令人找現成肉，否認故意殺生；佛陀禁止明知為己殺的肉，列見聞疑三項；故食另列突吉羅。","independence":"巴利律傳承；MN55同屬此傳承，不增加獨立傳承數。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C15-002-R9-01"],"id":"E23-T1428","textKey":"T1428","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢文","title":"《四分律》卷42及卷末三法","locator":"T22.872a17–872b17；998b14–16","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T1428 blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03實讀","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0872a18","support":"私呵邀餐，街上傳為佛僧殺牛的指稱；將軍否認，佛制見聞疑與大祀處肉限制；三法彙列另保存相應規定。","independence":"法藏部漢譯廣律，與巴利上座部不同古代傳承；共同來源不等於獨立目擊。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位與自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C15-002-R9-01"],"id":"E23-T1435","textKey":"T1435","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部","language":"漢文","title":"《十誦律》藥法及調達相關段","locator":"T23.190b07–24；264c27–265a11","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T1435 blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03實讀","url":"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0190b09","support":"兩處均明列見、聞、疑及相反條件，可信人轉述、無屠賣或自死且主人可能殺生等疑因；另禁某些為客準備的祭祀用肉。","independence":"說一切有部漢譯廣律；兩處同一部律，不重複計為兩部派。"}];
const foodScenarios=[{"title":"熱心廚房：臨時加菜","initial":"原本只有米飯與蔬菜，贊助人提議為來賓另外訂一份肉菜。","receipt":"訂單寫明：為這次來訪的受食者另行宰殺。","cook":"廚房確認是特別訂單，尚未執行。","risk":1,"summary":"為來賓特意殺生的計畫已明確；不能把尚未看到宰殺當成符合條件。撤回尚未執行的訂單，才取消這筆特別要求；改供植物餐不會自動取消原訂單。"},{"title":"家中請客：現有菜餚","initial":"主人準備現成菜餚，來賓不知道來源。","receipt":"供餐記錄顯示：菜餚已備妥，沒有為來賓額外下訂。","cook":"可信的廚房工作者說：沒有為來賓另行殺生，現場亦無其他疑因。","risk":0,"summary":"依本虛構案所取得的資料，未見、未聞、未疑特為自己殺生，只表示通過這三項條件，不證明整個供應鏈無殺生。"},{"title":"宴席傳聞：來源仍待查","initial":"有人傳言宴席另有特別準備的肉，但沒有直接證據。","receipt":"沒有可查的來源或訂單；不能據此判定沒有為客殺生。","cook":"廚房無法確認來源，另有令人合理懷疑的線索未釐清。","risk":2,"summary":"有具體疑因，暫不符合三項受食條件；也不能因此指控任何人已殺生。可以先停下供餐安排，改供已備妥的植物餐。"}];
function installFood(cases,doc=document){
 const root=doc.getElementById("food-table");if(!root)return;const q=id=>root.querySelector("#"+id);let n=0;
 const empty=()=>({receipt:false,cook:false,receiptSeen:false,cookSeen:false,withdraw:false,plant:false});
 const state=cases.map(empty);
 function draw(){const c=cases[n],s=state[n],checked=s.receiptSeen&&s.cookSeen,specialKnown=c.risk===1&&(s.receiptSeen||s.cookSeen);
 q("food-case").value=String(n);q("food-scene").textContent=c.initial;
 q("food-receipt-text").textContent=s.receipt?c.receipt:s.receiptSeen?"訂單已查閱，資料已收起。":"訂單尚未查閱。";
 q("food-cook-text").textContent=s.cook?c.cook:s.cookSeen?"廚房回覆已取得，資料已收起。":"尚未向廚房詢問。";
 q("food-receipt").setAttribute("aria-pressed",String(s.receipt));q("food-cook").setAttribute("aria-pressed",String(s.cook));q("food-withdraw").disabled=!specialKnown;q("food-withdraw").setAttribute("aria-pressed",String(s.withdraw));q("food-plant").setAttribute("aria-pressed",String(s.plant));
 q("food-order").textContent=specialKnown?(s.withdraw?"特別訂單已撤回":"特別訂單尚未撤回"):checked&&c.risk===0?"兩項資料均未指出特別訂單":"尚未確認有無特別訂單";
 q("food-tray").setAttribute("transform",s.plant?"translate(114 0)":"translate(0 0)");q("food-ticket").setAttribute("opacity",specialKnown&&!s.withdraw?".8":"0");q("food-plant-label").textContent=s.plant?"已安排植物餐":"尚未改供植物餐";
 let result=checked?c.summary:"還沒有查完兩項來源資訊。不能把未知當成沒有為己殺生。";
 if(specialKnown)result="已發現特別殺生的訂單："+(s.withdraw?"尚未執行的訂單已撤回；不是對其他供應鏈的證明。":"不應接受這項特別安排，尚可撤回。")+(checked?" "+c.summary:"");
 if(s.cookSeen&&c.risk===2&&!checked)result="廚房回覆已有具體疑因；先暫停這項安排，未取得的來源資訊仍保留待查。";
 if(s.plant){result+=" 已改供本案現成植物餐；原來的肉品疑問仍按所取得資料保留。";if(specialKnown&&!s.withdraw)result+=" 原特別訂單仍未撤回；改供不等於取消訂單。";}
 q("food-result").textContent=result;}
 q("food-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["receipt","cook"])q("food-"+k).addEventListener("click",()=>{const s=state[n];s[k]=!s[k];if(s[k])s[k+"Seen"]=true;draw()});
 q("food-plant").addEventListener("click",()=>{state[n].plant=!state[n].plant;draw()});
 q("food-withdraw").addEventListener("click",()=>{const s=state[n];if(cases[n].risk===1&&(s.receiptSeen||s.cookSeen)){s.withdraw=!s.withdraw;draw()}});
 q("food-reset").addEventListener("click",()=>{for(let i=0;i<state.length;i++)state[i]=empty();n=0;draw()});draw();
}
function buildFoodSection({historyResearchHtml,claims,evidence}){
 need(historyResearchHtml.includes('id="food-vinaya"')&&claims.some(c=>c.id==="C15-002")&&evidence.some(e=>e.id==="E23"),"S15_REAL_FOOD_ROUTE");
 const p=projectQualifiedClaim(foodClaim,foodWitnesses);
 const options=foodScenarios.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("");
 const cases=foodScenarios.map(c=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4><p>'+esc(c.initial)+'</p><p><strong>查訂單：</strong>'+esc(c.receipt)+'</p><p><strong>問廚房：</strong>'+esc(c.cook)+'</p><p>'+esc(c.summary)+'</p></article>').join("");
 const art='<svg viewBox="0 0 320 118" width="100%" role="img" aria-label="廚房與供餐桌，撤回特別訂單或移動植物餐盤會改變畫面"><rect x="8" y="12" width="105" height="92" rx="9" fill="#8db6aa" fill-opacity=".17" stroke="currentColor"/><rect x="207" y="12" width="105" height="92" rx="9" fill="#e0b95c" fill-opacity=".18" stroke="currentColor"/><text x="60" y="29" fill="currentColor" text-anchor="middle" font-size="13">廚房</text><text x="259" y="29" fill="currentColor" text-anchor="middle" font-size="13">供餐桌</text><path d="M117 80H201m-10 -7 10 7-10 7" stroke="currentColor" fill="none" stroke-width="2"/><g id="food-ticket" opacity="0"><rect x="24" y="38" width="28" height="33" rx="3" stroke="currentColor" fill="none"/><path d="M29 45h18m-18 6h18m-18 6h18" stroke="currentColor"/></g><g id="food-tray" transform="translate(0 0)"><ellipse cx="145" cy="80" rx="23" ry="10" fill="#8db6aa" stroke="currentColor"/><circle cx="137" cy="77" r="5" fill="#77a77b"/><circle cx="149" cy="76" r="5" fill="#e0b95c"/></g></svg>';
 const story='<section id="food-table" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜供餐</div><h2>將軍請客，傳聞卻先上桌</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>廚房的訂單調查</h3><p>現代虛構供餐情境：可依任意順序查訂單、問廚房；收起已讀資料不會忘掉已取得的線索。可以撤回尚未執行的特別訂單，或另行改供已備妥植物餐；改供不等於取消訂單。切換案件不會覆蓋其他案卷。這不是實際戒律裁判。</p><div class="r83-workbench js-only"><label for="food-case">選擇供餐情境</label><select id="food-case" style="display:block;width:100%;min-height:48px;font:inherit">'+options+'</select><p id="food-scene"></p>'+art+'<div class="controls"><button id="food-receipt" type="button" aria-pressed="false">查閱／收起訂單</button><button id="food-cook" type="button" aria-pressed="false">詢問／收起廚房回覆</button></div><p id="food-receipt-text"></p><p id="food-cook-text"></p><div class="controls"><button id="food-withdraw" type="button" aria-pressed="false">撤回／恢復特別訂單</button><button id="food-plant" type="button" aria-pressed="false">改供／撤回植物餐</button><button id="food-reset" type="button">重置所有案件</button></div><p id="food-order"></p><p id="food-plant-label"></p><p id="food-result" role="status" class="result"></p></div><details id="food-static" class="story-more"><summary>三案完整白話及查證結果（無需操作）</summary>'+cases+'</details><p><a id="food-source" class="button secondary" href="./history-research.html#food-vinaya">三傳承受食原典與限制</a></p></div></section>';
 const research='<section id="food-vinaya" class="research-sec wide"><div class="container" id="c15-002"><h2>受食規則：三條早期傳承的共同條件</h2><div id="e23">'+renderQualifiedClaim(foodClaim,foodWitnesses)+'</div><article class="story-subbox"><h3>同傳承經藏的補充見證（不另計部派）</h3><p>MN55:1.1–5.6、12.1–9 記耆婆詢問，佛否認明知食用為己所殺之肉，列見聞疑，並另述令取生物、被帶來受苦、令殺、被殺受苦及供不適宜之食等五項不善因緣。只作巴利版本補充，不混入師子將軍故事。</p><p><a href="https://suttacentral.net/mn55/pli/ms">MN55 巴利正文</a>｜bilara-data blob 56268c9d428c4a3674d06b68305493891559db15。</p><p><a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/mn55.html">平行經索引</a>列梵文 SHT Sutta 76（SHT 1525V1–R1）；未取得正文，不計入CORE。五分律、僧祇律固定本初步字串檢索未定位相應食肉條，非證明不存在。</p></article><p><a href="./history.html#food-table">返回供餐情境</a></p></div></section>';
 return {story,research,script:"("+installFood.toString()+")("+JSON.stringify(foodScenarios)+");\n"};
}


const emptyClaim={"id":"C13-004-R9-01","scopeStatus":"CORE","statement":"「世間空」不是什麼都不存在：兩個早期經藏傳承以六種感官及其經驗說明其中不應執取我與我所。","story":"有人問佛陀：「大家說世間空，到底什麼叫空？」佛陀沒有叫他否定眼前世界，而是引導他看眼、所見的色、眼識、眼觸與依接觸而起的感受。其他感官乃至意識活動也依相應方式觀察。苦、樂、不苦不樂的感受仍是經文正在討論的經驗；兩本共同指向其中沒有可執為我所有的恆常主宰，不是說這些經驗從未出現。","differences":"SN35.85:1.1–9 為阿難問，以我或我所空表述；電子巴利本於眼觸後保留 …pe… 略文，末明列依意觸生的三類受。SA232 為三彌離提問，明列眼、色、眼識、眼觸及三類受，另有常、恒、不變易法空及此性自爾；耳鼻舌身意以亦復如是總括。不把任何一方的字句補成另一方的逐字正文。","limitations":"共同命題只限指定經文的六處及經驗之空、我所空語境，不將空解成物質不存在、無須照顧自己或他人，亦不證成全部後世空論。下面的感官條件桌是明示虛構的簡化觀察模型，不是神經科學、哲學證明、實際禪修成就或醫療建議。","witnessIds":["E77-SN35.85","E77-SA232"]};
const middleClaim={"id":"C13-004-R9-02","scopeStatus":"CORE","statement":"迦旃延問正見：不固守一切有或一切無，觀察苦如何依條件生起與止息。","story":"迦旃延向佛陀請教，怎樣才算正見？佛陀指出人往往依附於有、無兩端，又受執取與固著所束縛。不再取著，不立為我的自體，對苦的生起與苦的止息如實理解，不依他人斷言。看見世間生起，就不執世間無；看見世間止息，就不執世間有。經文把離開兩邊的說法接到以無明為條件的苦聚生起、以及無明止息的苦聚止息；並非把兩個絕對主張各取一半。","differences":"SN12.15:1.1–3.9 記地點舍衛城，先談世間集滅，再談執取與正見，明列一切有、一切無兩端；緣起鏈中有 …pe… 略文。SA301 地點那梨聚落待賓舍，先談取著與正見，後談集滅，明列此有故彼有、此起故彼起，亦用乃至略述緣起，末記迦旃延漏盡解脫成阿羅漢，巴利此經無該結語。梵文 NidSa 19.1–10 的順序、處所與解脫結尾近漢本，另列校本見證但不推定第三個獨立部派。","limitations":"共同內容是兩傳承明載的正見、離有無二邊、苦的緣起與止息；不聲稱全部形上學問題已被回答、古代對話逐字可證或修行效果已經科學實驗證實。簡化模型只演示條件改變、出現與消失的區別，不把開關直接等同十二支緣起，也不宣稱能控制所有感受。","witnessIds":["E78-SN12.15","E78-SA301"]};
const emptyWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代經文定位與自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C13-004-R9-01"],"id":"E77-SN35.85","textKey":"SN35.85","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《相應部》SN 35.85 Suññatalokasutta","locator":"SN35.85:1.1–1.9","version":"SuttaCentral bilara-data published Mahāsaṅgīti 原文 blob 0c1864212e49786e86f1c6a52ea6df36be56a72a；2026-12-03 實讀","url":"https://suttacentral.net/sn35.85/pli/ms","support":"阿難問世間空；眼、色、眼識、眼觸及意觸因緣三受空於我、我所；保留略文。","independence":"巴利上座部經藏；同一傳承內相似經不另計部派。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代經文定位與自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C13-004-R9-01"],"id":"E77-SA232","textKey":"SA232","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部系","language":"漢文","title":"《雜阿含經》第232經","locator":"T02.56b21–56c01","version":"CBETA xml-p5 master T/T02/T02n0099.xml，實讀 blob e1696cfedb4a60109965403c6cbe0ef8b7eafbdd；2026-12-03；先前指定 commit 回404，改由實際讀回版本記錄，不聲稱舊版逐字一致。","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0056b21","support":"三彌離提問；眼、色、眼識、眼觸及三受空、常恒不變易法空、我所空；其餘五處亦復如是。","independence":"說一切有部系《雜阿含》傳承；與巴利上座部不同經藏傳承，古代共有來源不等於獨立目擊。"}];
const middleWitnesses=[{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代經文定位與自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C13-004-R9-02"],"id":"E78-SN12.15","textKey":"SN12.15","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"《相應部》SN 12.15 Kaccānagottasutta","locator":"SN12.15:1.1–3.9","version":"SuttaCentral bilara-data published Mahāsaṅgīti 原文 blob f62b192efa378ad4d2ef11b4d24d6e1a493efaee；2026-12-03 實讀","url":"https://suttacentral.net/sn12.15/pli/ms","support":"迦旃延問正見，世間集滅、執取、苦的生滅、有無二邊與無明條件；保留略文。","independence":"巴利上座部經藏；同一傳承內相似經不另計部派。"},{"sourceQualification":"EARLY_TEXT","sourceKind":"SUTTA","access":"PRIMARY_CHECKED","rights":"古代經文定位與自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C13-004-R9-02"],"id":"E78-SA301","textKey":"SA301","transmissionKey":"sarvastivada","transmissionLabel":"說一切有部系","language":"漢文","title":"《雜阿含經》第301經〈迦旃延〉","locator":"T02.85c17–86a03","version":"CBETA xml-p5 master T/T02/T02n0099.xml，實讀 blob e1696cfedb4a60109965403c6cbe0ef8b7eafbdd；2026-12-03；先前指定 commit 回404，改由實際讀回版本記錄，不聲稱舊版逐字一致。","url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085c17","support":"正見、不計我、苦生苦滅、世間集滅、離二邊、此有故彼有及無明集滅；末有漏盡解脫敘事。","independence":"說一切有部系《雜阿含》傳承；與巴利上座部不同經藏傳承，古代共有來源不等於獨立目擊。"}];
const senseMiddleCases=[{"sense":"眼","object":"窗外的紅花","condition":"窗戶打開且視線可及","active":"畫面中的紅花可見","inactive":"這一刻模型未顯示所見紅花"},{"sense":"耳","object":"門鈴聲","condition":"聲音可傳到耳邊","active":"模型中的鈴聲可聞","inactive":"這一刻模型未顯示鈴聲經驗"},{"sense":"鼻","object":"柑橘香氣","condition":"香氣可到鼻端","active":"模型中的香氣可聞","inactive":"這一刻模型未顯示香氣經驗"},{"sense":"舌","object":"一口茶","condition":"茶可接觸舌頭","active":"模型中的茶味可感","inactive":"這一刻模型未顯示茶味經驗"},{"sense":"身","object":"柔軟布料","condition":"布料可接觸手指","active":"模型中的布料觸感出現","inactive":"這一刻模型未顯示布料觸感"},{"sense":"意","object":"一段記憶","condition":"假設當下具備注意該記憶的條件","active":"模型中的記憶被注意到","inactive":"這一刻模型未顯示該記憶；不代表它永遠不存在"}];
function installSenseMiddle(cases,doc=document){
 const root=doc.getElementById("sense-middle");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({object:false,contact:false,label:false,seenOn:false,seenOff:false});const states=cases.map(empty);let n=0;
 function draw(){const c=cases[n],s=states[n],active=s.object&&s.contact;q("sm-case").value=String(n);q("sm-scene").textContent=c.sense+"｜"+c.object+"；條件："+c.condition;
 for(const k of ["object","contact","label"]){q("sm-"+k).setAttribute("aria-pressed",String(s[k]));}
 q("sm-art-object").setAttribute("opacity",s.object?"1":".15");q("sm-art-gate").setAttribute("transform",s.contact?"translate(0 -28)":"translate(0 0)");q("sm-art-signal").setAttribute("opacity",active?"1":".12");q("sm-art-label").setAttribute("opacity",s.label?"1":"0");
 q("sm-observation").textContent=active?c.active:c.inactive;
 q("sm-tag").textContent=s.label?"已貼上「我的」標籤；模型的接觸條件並未因此改變。":"未貼「我的」標籤；不表示現實中的所有權、責任或個人經驗消失。";
 q("sm-log").textContent="本案模型紀錄："+(s.seenOn?"出現 ✓":"出現未記錄")+"；"+(s.seenOff?"未出現 ✓":"未出現未記錄");
 q("sm-result").textContent=s.seenOn&&s.seenOff?"你已比較同一情境的出現和未出現：不能因一次出現就斷言永遠存在，也不能因暫未出現就斷言從來沒有。經文進一步談苦的條件生滅；模型不證明無我或全部緣起。":"改變條件後按記錄，保留兩種狀態再比較。貼標籤不是取得另一條感官證據。";
 }
 q("sm-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["object","contact","label"])q("sm-"+k).addEventListener("click",()=>{states[n][k]=!states[n][k];draw()});
 q("sm-record").addEventListener("click",()=>{const s=states[n];if(s.object&&s.contact)s.seenOn=true;else s.seenOff=true;draw()});
 q("sm-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
}
function buildSenseMiddleSection({historyHtml,historyResearchHtml,claims,evidence}){
 need(historyHtml.includes('id="mahayana"')&&historyResearchHtml.includes('id="mahayana-origins"')&&claims.some(c=>c.id==="C13-004")&&["E77","E78"].every(id=>evidence.some(e=>e.id===id)),"S13_REAL_EMPTY_MIDDLE_ROUTE");
 const a=projectQualifiedClaim(emptyClaim,emptyWitnesses),b=projectQualifiedClaim(middleClaim,middleWitnesses);
 const art='<svg viewBox="0 0 320 154" width="100%" role="img" aria-label="對象、接觸閘門與經驗訊號的簡化模型；開啟條件才使訊號顯示"><rect x="8" y="20" width="304" height="112" rx="12" fill="#8db6aa" fill-opacity=".10" stroke="currentColor"/><g id="sm-art-object" opacity=".15"><circle cx="48" cy="77" r="22" fill="#e0b95c" stroke="currentColor"/><text x="48" y="82" text-anchor="middle" font-size="14" fill="#292117">對象</text></g><path d="M76 77H133m-10 -7 10 7-10 7" fill="none" stroke="currentColor" stroke-width="2"/><rect id="sm-art-gate" x="144" y="49" width="15" height="55" rx="4" fill="#a38b56" stroke="currentColor"/><path d="M168 77H207m-10 -7 10 7-10 7" fill="none" stroke="currentColor" stroke-width="2"/><g id="sm-art-signal" opacity=".12"><circle cx="253" cy="77" r="30" fill="#8db6aa" stroke="currentColor"/><path d="M235 77h10l5-12 7 24 5-12h9" fill="none" stroke="#203e35" stroke-width="3"/></g><g id="sm-art-label" opacity="0"><rect x="218" y="104" width="75" height="23" rx="5" fill="#e0b95c"/><text x="255" y="120" text-anchor="middle" font-size="13" fill="#292117">我的</text></g><g fill="currentColor" font-size="13" text-anchor="middle"><text x="151" y="145">接觸條件</text><text x="253" y="39">經驗訊號</text></g></svg>';
 const opts=senseMiddleCases.map((c,i)=>'<option value="'+i+'">'+esc(c.sense+'：'+c.object)+'</option>').join("");
 const staticRows=senseMiddleCases.map(c=>'<article class="story-subbox"><h4>'+esc(c.sense+'：'+c.object)+'</h4><p>本案假設條件：'+esc(c.condition)+'。條件具足時：'+esc(c.active)+'；未具足：'+esc(c.inactive)+'。貼上「我的」標籤不改變模型條件。</p></article>').join("");
 const narrative=p=>'<article class="story-subbox"><h3>'+esc(p.statement)+'</h3><p>'+esc(p.story)+'</p><p><strong>異文：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></article>';
 const story='<section id="sense-middle" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜感官與正見</div><h2>眼前的世界，真的只有「永遠有」或「完全沒有」嗎？</h2><div class="story-narrative">'+narrative(a)+narrative(b)+'</div><h3>六扇窗：讓條件改變，再觀察</h3><p>以下為現代虛構的簡化模型。選擇一種經驗，分別開關對象及接觸條件；觀察訊號，記下出現和未出現兩種狀態。貼上或移除「我的」標籤，看看條件是否因此改變。這不是能任意控制感官或記憶的實驗。</p><div class="r83-workbench js-only"><label for="sm-case">選擇觀察窗</label><select id="sm-case" style="display:block;width:100%;min-height:48px;font:inherit">'+opts+'</select><p id="sm-scene"></p>'+art+'<div class="controls"><button id="sm-object" type="button" aria-pressed="false">對象出現／移除</button><button id="sm-contact" type="button" aria-pressed="false">開啟／關閉接觸條件</button><button id="sm-label" type="button" aria-pressed="false">貼上／移除「我的」</button></div><p id="sm-observation"></p><p id="sm-tag"></p><div class="controls"><button id="sm-record" type="button">記錄現在的模型狀態</button><button id="sm-reset" type="button">重置全部觀察窗</button></div><p id="sm-log"></p><p class="result" id="sm-result" role="status"></p></div><details id="sm-static" class="story-more"><summary>六種情境的完整白話（無需操作）</summary>'+staticRows+'<p>任何一個模型狀態都不能獨立證明世間永遠有、永遠無或個人已證悟；經文的修道語境仍須回到原典。</p></details><p><a id="sm-source" class="button secondary" href="./history-research.html#sense-middle-research">閱讀兩組早期平行經、梵本及異文</a></p></div></section>';
 const research='<section id="sense-middle-research" class="research-sec wide"><div class="container" id="c13-004"><h2>世間空與離有無二邊：兩組共同早期經典</h2><p>此處僅遷移舊混合命題中已核對的早期經文，不恢復原後期思想史材料。</p><div id="e77">'+renderQualifiedClaim(emptyClaim,emptyWitnesses)+'</div><div id="e78">'+renderQualifiedClaim(middleClaim,middleWitnesses)+'</div><article class="story-subbox"><h3>梵文平行校本：SF 168／Nidānasaṃyukta 第19經</h3><p>實讀 Tripāṭhī 1962 校本電子轉錄 NidSa 19.1–19.10（頁167–170）。處所 Nādikā、Sandhākātyāyana 問正見；19.5a–b 不執取與苦生滅、19.7 世間集滅、19.8–9 離二邊與條件式、19.10 聽法漏盡的結尾，與漢譯順序相近。巴利本把集滅段前置且無此結尾。梵本以 pūrvavad 省略已述緣起部分，不補作逐字原文。這是學者整理的梵文電子校本，未親校殘片影像或校勘記，與漢譯的傳承依存須續查，不另計獨立部派。</p><p><a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_nidAnasaMyukta.htm">GRETIL NidSa 19.1–19.10</a>；<a href="https://dhammatalks.net/suttacentral/sc2016/sc/skt/sf168.html">SuttaCentral 舊版 SF168 梵文鏡像（同一校本）</a>。只使用原文定位與自撰中文說明。</p><p>平行經索引：<a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/sn35.85.html">SN35.85／SA232</a>、<a href="https://dhammatalks.net/suttacentral/sc2016/sc/sn12.15.html">SN12.15／SA301／SF168</a>；另列 SA262、SN22.90 部分相應，本輪未對其正文逐段核對，不計入CORE。</p></article><p><a href="./history.html#sense-middle">返回六扇窗模型</a></p></div></section>';
 return {story,research,script:"("+installSenseMiddle.toString()+")("+JSON.stringify(senseMiddleCases)+");\n"};
}


const councilFirst={"id":"C10-003-R9-01","scopeStatus":"CORE","statement":"五百結集的早期律藏記載：共同誦出經律，不等於所有異議消失或現存藏經當時已全部定稿。","story":"佛陀去世後，眾人哀慟。有人反而慶幸：從前老師常說這樣能做、那樣不能做，現在可以隨自己心意行事。大迦葉憂慮教法與戒律失去傳承，提議召集熟悉經律的比丘。眾人推薦常隨佛陀、多聞的阿難；律藏敘事又記阿難在會前精勤修行，身體欲躺下而頭未至枕時漏盡。眾人在王舍城聚集，迦葉問優波離戒條何處制定、因何人何事制定，再問阿難諸經在何處說等。阿難轉述佛陀曾允許僧眾廢除小小戒，但未問哪些戒屬小小戒，眾中有不同理解；迦葉主張保留已制定的戒，不另制定。富樓那在南方，後來到場，並未完全接受共同誦集的結果。巴利本記他仍保存親自從佛聽受的內容；兩部漢律另記他要求重述，並對食物相關規定提出異議。","differences":"Kd21:1.1.22–34 稱放言者為晚年出家的Subhadda；兩部漢律稱跋難陀。巴利本在會前選入阿難，四分律亦經勸請選入，五分律至其漏盡後才允入。巴利本以五部經、兩分別作總述；四分律列四阿含、雜藏、律藏及另列一藏，五分律記四阿含及雜藏合為修多羅藏、兩部律合為律藏。後者是各傳本記載的編排，不將被排除文類納為本館教法。富樓那：巴利Kd21:1.11.1–7未列異議條目或數量；四分律T22.968c04–16記八事，五分律T22.191c19–192a05原文稱七條，二漢本的列舉與說法並不全同。阿難受責、細節次序與人物亦有增省。","limitations":"CORE只限三條古代律傳承共同記載的誦集、問答分工、小小戒未明、保留戒律的決議，以及富樓那保留意見。這是現存早期律藏的敘事，不是三份同時代會議錄或獨立目擊，不能證明人數、發言逐字、神異／證果記載為歷史事實，亦不能據此倒推後世全部藏經在同一會議已定稿。其餘律傳承與梵藏異本尚待逐段核對；不從異文判定某宗派全真或全假。","witnessIds":["E56-KD21","E56-T1428-FIRST","E56-T1421-FIRST"]};
const councilSecond={"id":"C10-003-R9-02","scopeStatus":"CORE","statement":"七百結集的早期律藏記載：面對十項有爭議的做法，包括受取金銀，逐項回到戒律核查。","story":"律藏記載，佛陀入滅後約百年，毘舍離一群比丘宣稱十種做法可以接受，其中有收受金銀。布薩等時機，供養者給出金錢，僧眾分配。耶舍不肯接受自己的那份，說受取金銀不合釋子規範，遂引起爭論。他並向在家供養者解釋。不同地區的比丘和長老聚集，爭議繁多，推舉兩方人員核查。離婆多向一切去長老提問，把有爭議的做法、戒律依據、是否許可逐項檢視；三本均記十事判為不合規範，並以七百人結集作結。這不是以供養金額、誰人多或何人聲望決定戒律內容。","differences":"Kd22:1.1.2及2.8.7–16以角器存鹽為第一項；四分律T22.968c20–23、971b22–29以兩指抄食先列，存鹽排在後面；五分律T22.192a27–b03、193c29–194a05先列鹽薑合共宿，非巴利本完全相同措辭。五分律還有復坐食等不同列項，並記習俗有可習、不可習的區別，不將三本強拼為十個逐字對應的現代規則。巴利與五分記兩方各四人的程序；四分同樣記兩方提出四位平當人，另提堪任勸化者。三本均有逐事放籌的記載，場所、逐項問答詳略和程序細節不同。","limitations":"CORE限三本共同的毘舍離十事爭議、耶舍拒收金銀、依律逐項核查及七百結集敘事骨架。佛滅百年與七百人為傳本文字，不等於獨立斷代、精確人口記錄或根本分裂原因已證實。互動是今日整理不同古代記載的虛構編輯桌，不作現代財務、寺院制度或個案律學裁決；金錢規範的適用範圍仍須讀具體戒條。其餘律傳承、古寫本與歷史旁證仍待核。","witnessIds":["E56-KD22","E56-T1428-SECOND","E56-T1421-SECOND"]};
const councilFirstW=[{"id":"E56-KD21","textKey":"PLI-TV-KD21","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"巴利律《小品・五百結集》Kd 21","locator":"Kd21:1.1.1–34、1.2.2–7、1.4.3–14、1.6.1–6、1.7.7–37、1.8.8–19、1.9.1–43、1.10.1–23、1.11.1–7","version":"SuttaCentral bilara-data published Mahāsaṅgīti 巴利原文 blob 78bd33f3f2df96babaded6cc29b909054a55c91f；2026-12-03 指定正文實讀","url":"https://suttacentral.net/pli-tv-kd21/pli/ms","support":"聞佛滅、Subhadda放言、集經律，阿難入選與漏盡、迦葉問優波離及阿難、未問小小戒及不增不減決議、富樓那保留親聞。","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C10-003-R9-01"],"independence":"分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。"},{"id":"E56-T1428-FIRST","textKey":"T1428","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢文","title":"《四分律》卷54〈五百集法毘尼〉","locator":"T22.966b15–967a05、967a06–967c29、968a02–968a12、968b12–968c17","version":"CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1428.xml；blob 865c13852d4a4201d8835499a9a852f83ce29ed7","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0966b15","support":"跋難陀放言；王舍城集會、阿難受責、問優波離戒起因與阿難諸經；富羅那提出八事異議及迦葉以飢饉開許後復制回應。","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C10-003-R9-01"],"independence":"分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。"},{"id":"E56-T1421-FIRST","textKey":"T1421","transmissionKey":"mahisasaka","transmissionLabel":"化地部（彌沙塞部）","language":"漢文","title":"《五分律》卷30〈五百集法〉","locator":"T22.190b17–191a29、191b01–192a05、192a20–25","version":"CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1421.xml；blob a3b63250bd3399d9825bca571259baf96dbecbe0","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0190b17","support":"跋難陀放言、阿難漏盡後獲准、王舍城問經律、四阿含與雜藏編排、小小戒與富蘭那不接受七條的敘事。","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C10-003-R9-01"],"independence":"分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。"}];
const councilSecondW=[{"id":"E56-KD22","textKey":"PLI-TV-KD22","transmissionKey":"theravada-pali","transmissionLabel":"巴利上座部","language":"巴利文","title":"巴利律《小品・七百結集》Kd 22","locator":"Kd22:1.1.1–18、2.7.1–7、2.8.1–17、2.8.105–126、2.9.1","version":"SuttaCentral bilara-data published Mahāsaṅgīti 巴利原文 blob 06fba165e8f3be3a4e953d7c06c9430041842e94；2026-12-03 指定正文實讀","url":"https://suttacentral.net/pli-tv-kd22/pli/ms","support":"毘舍離十事、布薩集金錢、耶舍拒領、兩方各四人、離婆多問一切去、存鹽首項、金銀末項、十事判決、七百結集。","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C10-003-R9-02"],"independence":"分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。"},{"id":"E56-T1428-SECOND","textKey":"T1428","transmissionKey":"dharmaguptaka","transmissionLabel":"法藏部","language":"漢文","title":"《四分律》卷54〈七百集法毘尼〉","locator":"T22.968c18–969a26、970c28–971b29、971c01–02","version":"CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1428.xml；blob 865c13852d4a4201d8835499a9a852f83ce29ed7","url":"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968c18","support":"十事次序、布薩日供養及分金銀、耶舍拒受與說明、兩方平當人、別處及大眾中核查、兩指抄食先問、十事皆不合律、七百結集。","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C10-003-R9-02"],"independence":"分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。"},{"id":"E56-T1421-SECOND","textKey":"T1421","transmissionKey":"mahisasaka","transmissionLabel":"化地部（彌沙塞部）","language":"漢文","title":"《五分律》卷30〈七百集法〉","locator":"T22.192a26–192c28、193b03–25、193c15–194b20","version":"CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1421.xml；blob a3b63250bd3399d9825bca571259baf96dbecbe0","url":"https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192a26","support":"十事及盛鉢水求施、耶舍拒受且不轉施、試圖爭取長老支持、兩方各四人、鹽薑共宿首問、逐項下籌、金銀不淨、七百結集。","sourceQualification":"EARLY_TEXT","sourceKind":"VINAYA","access":"PRIMARY_CHECKED","rights":"古代正文定位及自撰白話；不重製現代譯文或電子校本長文","supportedClaimIds":["C10-003-R9-02"],"independence":"分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。"}];
const councilDeskCases=[{"title":"五百結集：一位沒參加的長老","question":"編一份會議紀錄：富樓那究竟對共同誦集保留了什麼？","shared":"所取傳本均記王舍城共同誦集經律，迦葉問優波離、阿難；富樓那後來到場，保留自己的意見。","different":"富樓那的異議有無具體條目及數量，三本不同；不能從漢本數字補進巴利本。","limit":"這些是律藏記載，不是同時代的逐字會議錄。","sources":[{"label":"巴利律","locator":"Kd21:1.11.1–7","detail":"長老們已善誦經律，但富樓那仍照親聞、親受的內容保持；此段未列條目或數量。","short":"不列數量"},{"label":"四分律","locator":"T22.968b28–968c16","detail":"重問經律後，富羅那接受其餘，保留八事。迦葉解釋這些是缺糧時暫許、後來復制的規範。","short":"八事"},{"label":"五分律","locator":"T22.191c19–192a05","detail":"富蘭那要求重論，對食物相關規範提出異議；本段後文明稱七條，仍不願遵行。迦葉說是飢饉時開許、其後重制。","short":"七條"}]},{"title":"七百結集：十事如何核對","question":"同樣有十項爭議，第一項和審查過程一定相同嗎？","shared":"所取傳本均記毘舍離十事、耶舍拒收金銀，離婆多問一切去長老，逐事檢查並結為七百集法。","different":"三本的首項及部分用語不同。共同爭議不代表每個項目、次序或制戒緣由逐字一致。","limit":"這些文字不能獨立證明精確年代、參與人數或根本分裂的歷史原因。","sources":[{"label":"巴利律","locator":"Kd22:1.1.1–18、2.8.7–17、2.8.114–126","detail":"角器儲鹽列首。核問可否儲鹽、在哪裡禁止、犯何戒；金銀為末項，結論十事不合律。","short":"角器存鹽"},{"label":"四分律","locator":"T22.968c19–29、971b22–971c02","detail":"先核兩指抄食：足食後不作餘食法再取食，不應如此；在舍衛國制。其餘逐事檢查，末記七百集。","short":"兩指抄食"},{"label":"五分律","locator":"T22.192a27–b03、193c29–194b20","detail":"先核鹽薑合共宿；另記習先所習有可習與不可習。金銀末問，不淨；逐事下籌，並再向大眾核問。","short":"鹽薑共宿"}]}];
function installCouncilDesk(cases,doc=document){
 const root=doc.getElementById("council-desk");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({selected:[false,false,false],mode:"parallel"});const states=cases.map(empty);let n=0;
 function draw(){const c=cases[n],s=states[n],count=s.selected.filter(Boolean).length;
 q("cd-case").value=String(n);q("cd-question").textContent=c.question;
 q("cd-count").textContent="案卷桌上："+count+"／3 份傳本（不是獨立目擊證詞數）";
 for(let i=0;i<3;i++){const v=c.sources[i],on=s.selected[i];
 q("cd-pick-"+i).setAttribute("aria-pressed",String(on));q("cd-pick-"+i).textContent=(on?"放回":"取出")+v.label;
 q("cd-scroll-"+i).setAttribute("transform",on?"translate(0 46)":"translate(0 0)");
 q("cd-mark-"+i).textContent=on?v.short:"未取閱";
 q("cd-record-"+i).textContent=on?v.label+"｜"+v.locator+"："+v.detail:v.label+"：尚未取閱。";}
 q("cd-parallel").setAttribute("aria-pressed",String(s.mode==="parallel"));q("cd-summary").setAttribute("aria-pressed",String(s.mode==="summary"));q("cd-variants").hidden=s.mode!=="parallel";
 q("cd-shared").textContent=count<2?(count===0?"先取出案卷。":"只有一個傳本，尚不能形成跨傳承共同摘要。"):c.shared+(count===2?" 此處僅比較已取閱的兩本。":" 三個指定傳本皆已取閱。");
 q("cd-variance").textContent=count<2?"尚不能從取閱的案卷比較異文。":s.mode==="summary"?"共同摘要不顯示版本細節，但不會刪除已取閱案卷；切換並排校讀即可復原。":c.different;
 q("cd-limit").textContent=c.limit;
 }
 q("cd-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(let i=0;i<3;i++)q("cd-pick-"+i).addEventListener("click",()=>{const s=states[n];s.selected[i]=!s.selected[i];draw()});
 for(const mode of ["parallel","summary"])q("cd-"+mode).addEventListener("click",()=>{states[n].mode=mode;draw()});
 q("cd-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
}
function buildCouncilDesk({historyHtml,historyResearchHtml,claims,evidence}){
 need(historyHtml.includes('id="history"')&&historyResearchHtml.includes('id="councils"')&&claims.some(c=>c.id==="C10-003")&&evidence.some(e=>e.id==="E56"),"S10_REAL_COUNCIL_ROUTE");
 const ps=[projectQualifiedClaim(councilFirst,councilFirstW),projectQualifiedClaim(councilSecond,councilSecondW)];
 const storyNarrative=ps.map(p=>'<article class="story-subbox"><h3>'+esc(p.statement)+'</h3><p>'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p><p><a href="./history-research.html#'+esc(p.id.toLowerCase())+'">閱讀這組原典與段落</a></p></article>').join("");
 const staticText=councilDeskCases.map(c=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4><p>'+esc(c.question)+'</p><p><strong>共有：</strong>'+esc(c.shared)+'</p>'+c.sources.map(v=>'<p><strong>'+esc(v.label)+'：</strong>'+esc(v.detail)+'（'+esc(v.locator)+'）</p>').join("")+'<p>'+esc(c.different)+' '+esc(c.limit)+'</p></article>').join("");
 const art='<svg viewBox="0 0 320 164" width="100%" role="img" aria-label="三個傳本的卷軸；取閱時從書架移到桌面，放回則移回書架"><rect x="8" y="8" width="304" height="64" rx="6" fill="#9c8858" fill-opacity=".14" stroke="currentColor"/><rect x="8" y="74" width="304" height="82" rx="8" fill="#8db6aa" fill-opacity=".13" stroke="currentColor"/><g font-size="11" fill="currentColor"><text x="14" y="23">書架</text><text x="14" y="87">比對桌</text></g>'+[0,1,2].map((i)=>{const x=26+i*96;return '<g id="cd-scroll-'+i+'"><rect x="'+x+'" y="29" width="76" height="37" rx="5" fill="'+["#d8b56b","#99b9aa","#bca7cb"][i]+'" stroke="#5b5544"/><path d="M'+(x+9)+' 40h58m-58 8h58m-58 8h41" stroke="#433f36" stroke-width="1.2"/><text x="'+(x+38)+'" y="25" text-anchor="middle" font-size="12" fill="currentColor">'+["巴利","四分","五分"][i]+'</text></g><text id="cd-mark-'+i+'" x="'+(x+38)+'" y="145" fill="currentColor" font-size="12" text-anchor="middle">未取閱</text>'}).join("")+'</svg>';
 const controls=[0,1,2].map(i=>'<button id="cd-pick-'+i+'" type="button" aria-pressed="false">取出'+["巴利律","四分律","五分律"][i]+'</button>').join("");
 const records=[0,1,2].map(i=>'<p id="cd-record-'+i+'" class="story-subbox">'+["巴利律","四分律","五分律"][i]+'：尚未取閱。</p>').join("");
 const story='<section id="council-desk" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期律藏｜結集的傳承記載</div><h2>老師不在了，誰來保管共同的教法？</h2><div class="story-narrative">'+storyNarrative+'</div><h3>三卷案卷：把共同部分和不同記載都留下</h3><p>你是今天的文獻整理者（現代虛構情境），不是古代結集的參與者。把古代律藏的案卷取到桌上，查看共同記載及差別。切換共同摘要、並排校讀，或放回案卷；缺少來源時不能冒稱已共同查證。</p><div class="r83-workbench js-only"><label for="cd-case">選擇案卷</label><select id="cd-case" style="display:block;width:100%;min-height:48px;font:inherit">'+councilDeskCases.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("")+'</select><p id="cd-question"></p>'+art+'<div class="controls">'+controls+'</div><p id="cd-count"></p><div class="controls"><button id="cd-parallel" type="button" aria-pressed="true">並排校讀</button><button id="cd-summary" type="button" aria-pressed="false">共同摘要</button></div><div id="cd-variants">'+records+'</div><p id="cd-shared" class="result" role="status"></p><p id="cd-variance"></p><p id="cd-limit" class="note"></p><button id="cd-reset" type="button">重置兩個案卷</button></div><details id="cd-static" class="story-more"><summary>兩個案卷的完整比較（無須操作）</summary>'+staticText+'</details><p><a id="cd-source" class="button secondary" href="./history-research.html#council-research">三部律藏六個指定段與異文</a></p></div></section>';
 const research='<section id="council-research" class="research-sec wide"><div class="container" id="c10-003"><h2>五百與七百結集：三個早期律藏傳承的指定記載</h2><p>只遷移舊混合研究命題中具共同早期律藏正文證據的部分，非完整編年史或後期結集故事。各見證的共同母材與傳承依存不等於事件史獨立證據。</p><div id="e56">'+renderQualifiedClaim(councilFirst,councilFirstW)+renderQualifiedClaim(councilSecond,councilSecondW)+'</div><p class="note">另檢索 SuttaCentral 平行律索引：<a href="https://mail.dhammatalks.net/suttacentral/sc2016/sc/pi-tv-kd21.html">Kd21</a>、<a href="https://dhammatalks.net/suttacentral/sc2016/sc/pi-tv-kd.html">Kd22及犍度總索引</a>。說一切有部十誦律 T1435 T23.445c08–450a26、根本說一切有部雜事 T1451 T24.382b09–408b25、大眾部僧祇律 T1425 T22.489c26–493a19 等為其餘待核線索，索引不是正文、此次尚未納入共同命題。不同電子版本及譯本不另計獨立傳承。第三、四次的後期編年史未重新刊載。</p><p><a href="./history.html#council-desk">返回結集案卷桌</a> · <a href="./history.html#branches">共同律制</a></p></div></section>';
 return {story,research,script:"("+installCouncilDesk.toString()+")("+JSON.stringify(councilDeskCases)+");\n"};
}


const patienceClaim={
  "id": "C13-005-R9-01",
  "scopeStatus": "CORE",
  "statement": "鋸喻與鞞陀提的故事：兩條早期經藏傳承以受批評時的反應、五種言語情境及譬喻，教導不以瞋恨和惡語回報。",
  "story": "佛陀住在舍衛城時，牟犁破群那比丘與比丘尼過度親近；有人批評其中一方，另一方便發怒爭執。佛陀問破群那情形是否屬實，又問他是否因信心出家，勸他離開在家式的執著。兩本接著回顧僧眾曾接受一坐食教導，以善駕馬車和照料娑羅樹林比喻容易受教、去除不善和培養善法。又說富有的鞞陀提素以溫和聞名；勤勞的婢女黑（巴利名 Kāḷī）想知道主人是真的不生氣，還是因為自己總把工作做好。她三次故意晚起，主人的不滿逐次加劇，第三次竟打傷她的頭。她向鄰人揭露此事，主人原先的好名聲便逆轉。經文用此例指出，沒有逆境時的平靜，未必代表遇到不合意的言語仍能不瞋；接受勸告也不應只為衣食等供養。佛陀再列他人言語的五種面向：適時或不適時、真或不真、柔和或粗暴、有益或無益、慈心或瞋心。用挖大地、在空中作畫、以草炬加熱恆河、擾動柔軟皮囊而不能令其發出原先聲響等譬喻，教導心不被惡意牽動；最後以遭盜賊用鋸傷害的極端假設，教導不讓心生瞋、不出惡語，對他人修慈。這不是叫人重演傷害。",
  "differences": "MN21 第6節特別展開受到批評或傷害時的訓練，MA193 T01.744b01–09 著重捨離依家之念；巴利描寫鞞陀提先皺眉、後責罵、第三次用門閂傷人，漢譯第三次晚至日晡並記閉門以杖打頭。巴利五言道的末兩項先利益後慈瞋，漢譯先慈瞋後有義無義；四個譬喻巴利順序為地、空、河、皮囊，漢本為地、河、空、皮囊。巴利勸敬重法而易受教，漢本強調遠離。鋸喻巴利著重慈心遍及世界；漢本另明列悲喜捨，末段又記修習所得果證與安樂，不能把漢本獨有表述稱為共同逐字教法。",
  "limitations": "CORE只限此二經共同敘事及教導方向，不宣稱故事為獨立可證的史實。古代奴婢制度與現代平等人權、勞動關係不同；一坐食的經中經驗不是普遍醫療或飲食處方；鋸喻是出家者不瞋的極端修習譬喻，絕非要求受害者忍受暴力、放棄逃離、求援、依法處理或辨別事實。現代互動只演示訊息處理的選擇與已設定後果，非預測人心、測量忍辱、保證和解或證果。增壹阿含50.8僅取得部分平行索引，未實讀，不計見證。",
  "witnessIds": [
    "E81-MN21",
    "E81-MA193"
  ]
};
const patienceWitnesses=[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-005-R9-01"
    ],
    "id": "E81-MN21",
    "textKey": "MN21",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《中部》21 Kakacūpamasutta（鋸喻經）",
    "locator": "MN 21:1.1–21.8；破群那1–6、馬車與林7–8、主人婢女9、易受教10、五言道11、地空河皮囊12–19、鋸20–21",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn21_root-pli-ms.json；blob 8388da261c4b895776318e7c9caf64c2ec63f7f5",
    "url": "https://suttacentral.net/mn21/pli/ms",
    "support": "經首互相護短而爭執；三次晚起令平日溫和名聲破滅。五言道含時機、真實、柔和、利益及慈瞋；地、空、河、柔皮囊與鋸喻依次教導不瞋和慈心。",
    "independence": "巴利中部見證；與漢譯中阿含不是同經的現代轉譯。共同前史、傳誦依存及年代仍須文獻學查證。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-005-R9-01"
    ],
    "id": "E81-MA193",
    "textKey": "MA193",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含・通常歸於說一切有部傳承",
    "language": "古漢語",
    "title": "《中阿含經》193〈牟犁破群那經〉",
    "locator": "T01.744a06–746b10；破群那744a06–744b09、馬車與林744b09–28、易受教744b28–744c04、鞞陀提744c12–745a21、五言道745a29–745b11、地河空皮囊745b11–746a12、鋸746a12–746b10",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；直接讀經文指定欄行，非古寫本",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0744a06",
    "support": "與巴利共同保存破群那、馬車樹林、三次晚起及名聲逆轉、五言道與五喻；部分敘事、譬喻順序及結尾有異，不將漢本新增細目混入共同核心。",
    "independence": "漢譯中阿含的另一早期傳承見證；部派歸屬為通常學術歸屬，非確證所有編輯層獨立。"
  }
];
const patienceCases=[
  {
    "name": "物資失蹤的傳言",
    "message": "群組有人說：一定是你把兩箱物資藏起來！",
    "evidence": "本案設定：清點單顯示兩箱移到隔壁倉庫；尚無證據顯示有人偷竊。",
    "retaliate": "你才是小偷，根本不懂就閉嘴！",
    "correction": "清點單顯示兩箱已移到隔壁倉庫，可以一起核對。請不要在沒有證據時指控任何人。",
    "effect": "模擬紀錄留下可核對的位置和停止指控的界線；並未設定對方一定接受。"
  },
  {
    "name": "報表真的晚交",
    "message": "同事說：你報表又晚交，拖累整組人！",
    "evidence": "本案設定：報表確實比約定晚一天，沒有資料能證明同事的內心動機。",
    "retaliate": "你自己也好不到哪裡去，少管我！",
    "correction": "這次報表晚了一天，我會補上並重訂交件時間。也請我們針對工作本身討論。",
    "effect": "模擬紀錄承認已知事實、提出補救和討論界線；不保證責備或矛盾消失。"
  }
];
const patienceSimiles=[
  [
    "大地",
    "挖地、拋土，不能使廣大土地不再是地。",
    "MN21:12–13；MA193 T01.745b11–26"
  ],
  [
    "虛空",
    "想用顏料在空中留下畫，無從留下原先設想的畫面。",
    "MN21:14–15；MA193 T01.745c12–27"
  ],
  [
    "恆河",
    "拿草炬想燒熱寬廣河流，不能如願。",
    "MN21:16–17；MA193 T01.745b26–745c11"
  ],
  [
    "柔軟皮囊",
    "柔軟處理過的皮囊受擾，不發出原先的聲響；兩本器具與細節有異。",
    "MN21:18–19；MA193 T01.745c27–746a12"
  ],
  [
    "鋸喻",
    "經文以受到極端傷害時不瞋與修慈為教誡，不是要求留在危險中。",
    "MN21:20–21；MA193 T01.746a12–746b10"
  ]
];
function installPatienceWorkshop(cases,doc=document){
 const root=doc.getElementById("patience-workshop");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({reviewed:false,draft:"",sent:false});const states=cases.map(empty);let n=0;
 function draw(){const c=cases[n],s=states[n];q("pw-case").value=String(n);q("pw-message").textContent=c.message;q("pw-facts").textContent=s.reviewed?c.evidence:"尚未查閱本案資料。";q("pw-review").setAttribute("aria-pressed",String(s.reviewed));q("pw-correct").disabled=!s.reviewed||s.sent;q("pw-retort").disabled=s.sent;q("pw-send").disabled=!s.draft||s.sent;q("pw-undo").disabled=!s.draft;q("pw-review").disabled=s.sent;
 q("pw-card").setAttribute("transform",s.sent?"translate(200 0)":s.draft?"translate(100 0)":"translate(0 0)");q("pw-stage").textContent=s.sent?"已模擬送出":s.draft?"草稿尚未送出":"收到訊息，尚未回覆";
 q("pw-draft").textContent=s.draft?c[s.draft==="correct"?"correction":"retaliate"]:"尚未草擬。";q("pw-result").textContent=s.sent?(s.draft==="correct"?c.effect:"模擬紀錄加入另一項人身指控，原本事實仍未獲澄清；不預測對方反應。"):s.draft?"現在仍可撤回草稿、改查資料或更換回覆。":"你也可以不回覆；先查證與確保安全，不必與敵意對抗。";}
 q("pw-case").addEventListener("change",e=>{const i=Number(e.target.value);if(Number.isInteger(i)&&i>=0&&i<states.length){n=i;draw()}});
 q("pw-review").addEventListener("click",()=>{if(!states[n].sent){states[n].reviewed=true;draw()}});
 q("pw-retort").addEventListener("click",()=>{if(!states[n].sent){states[n].draft="retort";draw()}});
 q("pw-correct").addEventListener("click",()=>{const s=states[n];if(s.reviewed&&!s.sent){s.draft="correct";draw()}});
 q("pw-send").addEventListener("click",()=>{const s=states[n];if(s.draft&&!s.sent){s.sent=true;draw()}});
 q("pw-undo").addEventListener("click",()=>{const s=states[n];s.draft="";s.sent=false;draw()});
 q("pw-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
}
function buildPatienceWorkshop({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="mahayana"')&&claims.some(c=>c.id==="C13-005")&&evidence.some(e=>e.id==="E81"),"S13_REAL_PATIENCE_ROUTE");
 const p=projectQualifiedClaim(patienceClaim,patienceWitnesses);
 const art='<svg viewBox="0 0 320 108" width="100%" role="img" aria-label="訊息卡從收到區移到草稿區，再移到模擬送出區"><rect x="5" y="5" width="310" height="98" rx="10" fill="#8db6aa" fill-opacity=".1" stroke="currentColor"/><g fill="none" stroke="currentColor" opacity=".5"><rect x="12" y="34" width="96" height="60" rx="6"/><rect x="112" y="34" width="96" height="60" rx="6"/><rect x="212" y="34" width="96" height="60" rx="6"/></g><g fill="currentColor" font-size="14" text-anchor="middle"><text x="60" y="25">收到</text><text x="160" y="25">草稿</text><text x="260" y="25">模擬送出</text></g><g id="pw-card"><rect x="22" y="43" width="76" height="41" rx="5" fill="#e0b95c" stroke="#68532c"/><path d="M29 51l31 17 31-17" stroke="#493a1d" stroke-width="2" fill="none"/></g></svg>';
 const simileRows=patienceSimiles.map(([name,body,loc])=>'<article class="story-subbox"><h4>'+esc(name)+'</h4><p>'+esc(body)+'</p><p class="small">'+esc(loc)+'</p></article>').join("");
 const staticRows=patienceCases.map(c=>'<article class="story-subbox"><h4>'+esc(c.name)+'</h4><p>'+esc(c.message)+'</p><p>'+esc(c.evidence)+'</p><p>回擊：'+esc(c.retaliate)+'（加入人身指控，原事實未澄清）</p><p>查證後回覆：'+esc(c.correction)+'</p><p>'+esc(c.effect)+'</p></article>').join("");
 const story='<section id="patience-workshop" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜不瞋與言語</div><h2>大家都說她脾氣好，為什麼一件小事就變了？</h2><div class="story-narrative"><p>'+esc(p.story)+'</p><p><strong>兩本不同之處：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><details class="story-more"><summary>五個經中譬喻與原典位置</summary>'+simileRows+'</details><h3>回信工作室：訊息不必立刻送出</h3><p>現代虛構情境，並非經中故事。先查資料，試寫回擊或查證後的回覆，觀察草稿與模擬送出的差別。也可不回覆。若面臨實際威脅或暴力，優先離開危險、求援及依法處理，不需要以身犯險來證明不瞋。</p><div class="r83-workbench js-only"><label for="pw-case">選擇訊息</label><select id="pw-case" style="display:block;width:100%;min-height:48px;font:inherit">'+patienceCases.map((c,i)=>'<option value="'+i+'">'+esc(c.name)+'</option>').join("")+'</select><p id="pw-message" class="story-subbox"></p>'+art+'<p id="pw-stage" role="status"></p><div class="controls"><button id="pw-review" type="button" aria-pressed="false">查閱本案資料</button><button id="pw-retort" type="button">草擬回擊</button><button id="pw-correct" type="button">草擬查證後回覆</button></div><p id="pw-facts" class="story-subbox"></p><p id="pw-draft" class="story-subbox"></p><div class="controls"><button id="pw-send" type="button">模擬送出</button><button id="pw-undo" type="button">回到未回覆狀態</button><button id="pw-reset" type="button">重置所有情境</button></div><p id="pw-result" class="result" role="status"></p><p class="note">所有操作只在本頁演練，不發送任何真實訊息；重置模擬並不表示現實中已送出的話可以收回。</p></div><details id="pw-static" class="story-more"><summary>兩個情境的全部資料與可能回覆（不需操作）</summary>'+staticRows+'</details><p><a id="pw-source" class="button secondary" href="./history-research.html#patience-research">閱讀兩個早期傳本及版本差異</a></p></div></section>';
 const research='<section id="patience-research" class="research-sec wide"><div class="container" id="c13-005"><h2>鞞陀提與鋸喻：兩部早期經藏的共同敘事</h2><p>限定原舊命題中早期經藏已取得並可實質互證的部分；不將後期忍辱體系回投早期經文。</p><div id="e81">'+renderQualifiedClaim(patienceClaim,patienceWitnesses)+'</div><h3>譬喻對照（自撰摘要，非逐字翻譯）</h3>'+simileRows+'<p class="note">另有 SuttaCentral <a href="https://suttacentral.net/mn21">MN21 平行索引</a>指向增壹阿含50.8部分相應；本批未取得並核對該正文，不升格。也未做古寫本全文校勘或現代心理效果驗證。</p><p><a href="./history.html#patience-workshop">返回回信工作室</a></p></div></section>';
 return {story,research,script:"("+installPatienceWorkshop.toString()+")("+JSON.stringify(patienceCases)+");\n"};
}


// R9 batch 163: directly checked two early texts; related EA excerpts are not counted as a third school.
const questClaim={
  "id": "C13-003-R9-01",
  "scopeStatus": "CORE",
  "statement": "兩條早期經藏共同保存佛陀覺前求道的敘事：學得高深禪定、獲得領眾機會，仍按是否通向究竟解脫來判斷；感官享受也不應等同於自由。",
  "story": "舍衛城，阿難請佛陀前往羅摩梵志的住處。比丘們正在談法，佛陀站在門外等他們談完，才清嗓敲門。入內後，他肯定出家人聚會應說法或默然，接著說明兩種追求：自己受到病、老、死、憂傷與染污的限制，卻執著同樣受限制的人事物；或者看見這些限制，追求經文所稱無上的安隱涅槃。此為對出家求道者的教導，不是說照顧家人、工作或治病沒有價值。 佛陀回憶自己尚未覺悟、年輕時，父母哭泣，他仍剃髮著袈裟離家學道。他來到阿羅羅伽羅摩（Āḷāra Kālāma）處，請求在其法中修學，詢問老師親自體證的是什麼。兩本都記載他修習達到無所有處，老師把他放在與自己相等的位置，邀請共同帶領弟子。他沒有否認已學到的成果，卻判斷它不能達成自己尋求的覺悟、涅槃，於是離開。 他又到欝陀羅羅摩子（Udaka Rāmaputta）處修學，詢問羅摩已證的法。經文記載他證得非想非非想處，受到高度敬重，又獲得領眾的機會。但他仍認為這種成就不通向自己所求的究竟安隱，選擇繼續。兩經皆敘述這一抉擇，不宜把兩位老師貶成完全沒有成就，也不能把經中禪定敘述當作科學已驗證的狀態。 他到了優樓頻螺（欝鞞羅）附近，見林地宜人、河水可親近，認為適合精勤修行，便留下。經文隨後敘述他達成原先尋求的涅槃，宣稱解脫、不再受生。他想到曾教導他的兩位修行者，希望先與他們分享，卻得知兩人已去世，於是想到過去曾幫助自己的五比丘，往波羅奈鹿野園去。兩傳本都有天神報訊及天眼觀察的敘事；這些是經文的記述，不是現代歷史或科學已證的事件。 路上一位異學修行者見他神色清淨，詢問他的老師是誰。他以偈答覆已斷貪愛、自覺而將去轉法輪；對方並未因此留下拜師，而是離去。五比丘遠見他來，彼此約定不迎接，認為他已放棄先前苦行；但當他走近，有人起身接衣鉢，有人備座，有人取水。他請他們聽法，五人仍質疑：過去艱苦修行尚未達成，今日怎會得到更高成就？經文記述他說服五人聽法，二人受教時三人乞食，三人受教時二人乞食，所得食物供六人共用。兩本都以五比丘後來解脫作結於此段；這是經文自身的宗教敘事。 經文列舉眼見色、耳聞聲、鼻聞香、舌嚐味、身觸等令人喜愛的感官對象。若貪著其中而看不見危險與出離，就像被獵人的網套困住的鹿；若不貪著、看見危險與出離，便如能離開捕捉處的鹿。兩本又以不在獵人掌控中的野鹿自在行、住、坐或臥比喻修行者的解脫。這不是動物捕獵教學，而是經中的自由譬喻；經文分別交代禪定及解脫的內容，不把感官經驗本身當罪過。",
  "differences": "巴利MN26:5–13有生、老、病、死、憂、染污六項，MA204 T01.776a03–26在相應段列病、老、死、愁憂慼、穢污，未另列生。巴利稱未覺悟時為bodhisatta並稱年輕，漢譯未用菩薩名相且明記29歲。第一師同等領眾；第二師邀請領眾，巴利明記讓求道者領眾，漢譯記共同領眾；都以羅摩為所證之法的前人，不把欝陀羅必然等同於已證者。MN26明列信、精進、念、定、慧，MA204列信、精進、慧。漢本於林中另記草席、誓不離坐至漏盡；巴利在覺後有梵天勸請及蓮花譬喻（19–21），MA204無此段而直接轉入選擇聽法者。兩本都記第一師已亡七日；第二師巴利記前一夜去世，漢譯為二七日。五人疑問後，MN26問是否曾這樣宣稱，MA204問過去是否見其清淨光明，漢本另明說二邊與八正道；MN26此處未逐列八支。鹿喻後，MN26明列四禪、四無色定、想受滅及慧見漏盡，MA204簡述至四禪再詳說漏盡。不可把這些差異揉成同一版本。",
  "limitations": "共同核心限定為兩部早期經典確實共有的敘事、目標與教誡；並非佛陀生平每一細節均由獨立史料證實，不證年齡、兩師實際成就、神通、涅槃或再生已獲科學驗證。經文記載捨家求道，不能據此要求現代人離家、停止醫療或強迫禪修。兩部增壹阿含的部分相應原文另外實讀，因傳承歸屬未確定，不作第三獨立部派計數。下方互動是教學假設路線，非真正禪定練習、證悟或歷史再演。",
  "witnessIds": [
    "E74-MN26",
    "E74-MA204"
  ]
};
const questWitnesses=[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰繁體中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-003-R9-01"
    ],
    "id": "E74-MN26",
    "textKey": "MN26",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《中部》26 Pāsarāsisutta（Ariyapariyesanā，聖求／網套喻經）",
    "locator": "MN26:1.1–42.8；5–13兩種求、14出家、15–16二師、17–18覺悟敘事、19–21梵天勸請、22–30首次教導、31–42五欲與鹿喻",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn26_root-pli-ms.json；blob 13c55a047999949e081742fa770cffb971acf12b；直接讀全經現行電子正文",
    "url": "https://suttacentral.net/mn26/pli/ms",
    "support": "兩次學習與離開、所求涅槃、鹿野園教導及五欲鹿喻皆可定位；省略符號依本版明示，不補作逐字全文。",
    "independence": "巴利上座部傳本；與漢譯中阿含非同一現代翻譯；共同祖本、編輯層及口傳依存待文獻學考察。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰繁體中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-003-R9-01"
    ],
    "id": "E74-MA204",
    "textKey": "MA204",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《中阿含經》204〈羅摩經〉",
    "locator": "T01.775c08–778c07；775c08–776a29兩種求、776b01–776c05出家與第一師、776c06–777a05第二師、777a06–777b11覺悟與選聽者、777b11–778a10教五比丘、778a11–778c07五欲與鹿喻",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；直接讀正文指定欄行",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0775c08",
    "support": "共享兩師、兩次離開、五比丘教導與鹿喻；保留29歲、二七日、二邊八道及結尾所列內容的異文。",
    "independence": "通常歸說一切有部系的中阿含傳本；歸屬及敘事層次仍具學術限制；不是獨立目擊報告。"
  }
];
const questParagraphs=[
  [
    "說法者在門外等候",
    "舍衛城，阿難請佛陀前往羅摩梵志的住處。比丘們正在談法，佛陀站在門外等他們談完，才清嗓敲門。入內後，他肯定出家人聚會應說法或默然，接著說明兩種追求：自己受到病、老、死、憂傷與染污的限制，卻執著同樣受限制的人事物；或者看見這些限制，追求經文所稱無上的安隱涅槃。此為對出家求道者的教導，不是說照顧家人、工作或治病沒有價值。",
    "MN26:1.1–13.4；MA204 T01.775c08–776a29"
  ],
  [
    "第一位老師：得到了，為何仍離開？",
    "佛陀回憶自己尚未覺悟、年輕時，父母哭泣，他仍剃髮著袈裟離家學道。他來到阿羅羅伽羅摩（Āḷāra Kālāma）處，請求在其法中修學，詢問老師親自體證的是什麼。兩本都記載他修習達到無所有處，老師把他放在與自己相等的位置，邀請共同帶領弟子。他沒有否認已學到的成果，卻判斷它不能達成自己尋求的覺悟、涅槃，於是離開。",
    "MN26:14.1–15.36；MA204 T01.776b01–776c05"
  ],
  [
    "第二位老師：更深的成就，也可能不是終點",
    "他又到欝陀羅羅摩子（Udaka Rāmaputta）處修學，詢問羅摩已證的法。經文記載他證得非想非非想處，受到高度敬重，又獲得領眾的機會。但他仍認為這種成就不通向自己所求的究竟安隱，選擇繼續。兩經皆敘述這一抉擇，不宜把兩位老師貶成完全沒有成就，也不能把經中禪定敘述當作科學已驗證的狀態。",
    "MN26:16.1–16.36；MA204 T01.776c06–777a05"
  ],
  [
    "林地、河流，以及新的開始",
    "他到了優樓頻螺（欝鞞羅）附近，見林地宜人、河水可親近，認為適合精勤修行，便留下。經文隨後敘述他達成原先尋求的涅槃，宣稱解脫、不再受生。他想到曾教導他的兩位修行者，希望先與他們分享，卻得知兩人已去世，於是想到過去曾幫助自己的五比丘，往波羅奈鹿野園去。兩傳本都有天神報訊及天眼觀察的敘事；這些是經文的記述，不是現代歷史或科學已證的事件。",
    "MN26:17.1–18.3、22.1–24.10；MA204 T01.777a06–777b11"
  ],
  [
    "路上的陌生人，以及不願起身的五比丘",
    "路上一位異學修行者見他神色清淨，詢問他的老師是誰。他以偈答覆已斷貪愛、自覺而將去轉法輪；對方並未因此留下拜師，而是離去。五比丘遠見他來，彼此約定不迎接，認為他已放棄先前苦行；但當他走近，有人起身接衣鉢，有人備座，有人取水。他請他們聽法，五人仍質疑：過去艱苦修行尚未達成，今日怎會得到更高成就？經文記述他說服五人聽法，二人受教時三人乞食，三人受教時二人乞食，所得食物供六人共用。兩本都以五比丘後來解脫作結於此段；這是經文自身的宗教敘事。",
    "MN26:25.1–30.3；MA204 T01.777b11–778a10"
  ],
  [
    "最後的鹿喻：能使用，不等於被綁住",
    "經文列舉眼見色、耳聞聲、鼻聞香、舌嚐味、身觸等令人喜愛的感官對象。若貪著其中而看不見危險與出離，就像被獵人的網套困住的鹿；若不貪著、看見危險與出離，便如能離開捕捉處的鹿。兩本又以不在獵人掌控中的野鹿自在行、住、坐或臥比喻修行者的解脫。這不是動物捕獵教學，而是經中的自由譬喻；經文分別交代禪定及解脫的內容，不把感官經驗本身當罪過。",
    "MN26:31.1–42.8；MA204 T01.778a11–778c07"
  ]
];
const questStops=[
  {
    "name": "第一位老師",
    "learn": "經文記載求道者達到無所有處（不是本頁引導禪定）。",
    "offer": "阿羅羅認為兩人證得同樣的法，邀請共同領眾。",
    "limit": "兩本都記載他認為這還不能達到覺悟及涅槃，於是離開。",
    "loc": "MN26:15.1–36；MA204 T01.776b08–776c05"
  },
  {
    "name": "第二位老師",
    "learn": "經文記載求道者達到非想非非想處（不是本頁判定你的證悟）。",
    "offer": "欝陀羅提供領眾機會；巴利記讓他領眾，漢譯記共同領眾。",
    "limit": "兩本都記載他仍判斷此法不通向究竟涅槃，再度離開。",
    "loc": "MN26:16.1–36；MA204 T01.776c06–777a05"
  }
];
function installQuestTrail(stops,doc=document){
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
  for(let i=0;i<stops.length;i++){
   q("qt-record-"+i).textContent=read[i]?stops[i].learn+" "+stops[i].offer:stops[i].name+"：尚未取閱。";
   q("qt-seal-"+i).setAttribute("opacity",read[i]?"1":".15");
  }
  q("qt-result").textContent=stay?"反事實分支（現代教學假設）：接受領眾，路線暫停；已取得的學習記錄還在，是否達到原先的解脫目的尚不能據此認定。按回退可重新決定。":active?(seen?"已取得經中成果與邀請的記錄。現在可試走反事實的留任分支，或沿原典繼續求道。":"尚未取閱此站資料；不能跳過就判斷已達目的。"):"走到兩部經所記繼續求道的路線。這只顯示文本中的兩次決定，沒有替讀者測量修行成果。";
 }
 q("qt-learn").addEventListener("click",()=>{if(has()&&!stay&&!read[place]){read[place]=true;draw()}});
 q("qt-stay").addEventListener("click",()=>{if(has()&&read[place]&&!stay){stay=true;draw()}});
 q("qt-go").addEventListener("click",()=>{if(has()&&read[place]&&!stay){place++;draw()}});
 q("qt-back").addEventListener("click",()=>{if(stay)stay=false;else if(place>0)place--;draw()});
 q("qt-reset").addEventListener("click",()=>{place=0;read=[false,false];stay=false;draw()});draw();
}
function buildQuestTrail({historyHtml,historyResearchHtml,claims,evidence}){
 need(historyHtml.includes('id="mahayana"')&&historyResearchHtml.includes('id="mahayana-origins"')&&claims.some(c=>c.id==="C13-003")&&evidence.some(e=>e.id==="E74"),"S13_REAL_QUEST_ROUTE");
 const p=projectQualifiedClaim(questClaim,questWitnesses);
 const art='<svg viewBox="0 0 320 140" width="100%" role="img" aria-label="三個位置：第一位老師、第二位老師、林地；標記隨抉擇前進或回退，兩個取閱記錄獨立保存"><rect x="4" y="4" width="312" height="132" rx="10" fill="#8db6aa" fill-opacity=".13" stroke="currentColor"/><path d="M56 81H264" stroke="currentColor" stroke-width="3" stroke-dasharray="5 5" opacity=".5"/>'+[0,1,2].map((i)=>{const x=56+i*104;return '<circle cx="'+x+'" cy="81" r="13" fill="#9c8858" stroke="currentColor"/><text x="'+x+'" y="119" text-anchor="middle" fill="currentColor" font-size="13">'+["第一師","第二師","林地"][i]+'</text>'}).join("")+'<g id="qt-marker"><path d="M56 52l-9 15h18z" fill="#e0b95c" stroke="#68532c"/><circle cx="56" cy="81" r="7" fill="#e0b95c" stroke="#493a1d"/></g>'+[0,1].map(i=>'<g id="qt-seal-'+i+'" opacity=".15"><rect x="'+(34+i*104)+'" y="16" width="44" height="24" rx="4" fill="#e0b95c" stroke="#68532c"/><path d="M'+(41+i*104)+' 24h30m-30 7h22" stroke="#493a1d"/></g>').join("")+'</svg>';
 const narrative=questParagraphs.map(([title,body,loc])=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small"><a href="./history-research.html#quest-research">'+esc(loc)+'</a></p></article>').join("");
 const staticRows=questStops.map(v=>'<article class="story-subbox"><h4>'+esc(v.name)+'</h4><p>'+esc(v.learn)+' '+esc(v.offer)+'</p><p><strong>原典路線：</strong>'+esc(v.limit)+'</p><p><strong>現代假設：</strong>若選擇留任，模型停在這裡；這不是經文的歷史結局，也不能從領眾機會判定解脫。</p><p class="small">'+esc(v.loc)+'</p></article>').join("");
 const story='<section id="quest-trail" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜聖求與鹿喻</div><h2>老師要請你一起帶領弟子，你卻還想往前走？</h2><div class="story-narrative">'+narrative+'<p class="note">'+esc(p.limitations)+'</p></div><details class="story-more"><summary>兩本經記得不一樣的地方</summary><p>'+esc(p.differences)+'</p></details><h3>求道路線簿：學到的成果與原來的目的分開記</h3><p>下列操作只是一個現代教學模型。取出兩位老師的經文記錄；比較學到的成果與邀請，試著留在老師那裡或沿經文的路線繼續。可以回退，已讀的記錄會留下；不以領眾、進度或按鈕判定真的證悟。</p><div class="r83-workbench js-only">'+art+'<p id="qt-position" role="status"></p><div class="controls"><button id="qt-learn" type="button">取閱此站記錄</button><button id="qt-stay" type="button">試走留任分支</button><button id="qt-go" type="button">沿原典繼續求道</button></div><p id="qt-notes" class="story-subbox"></p><p id="qt-result" class="result" role="status"></p><div class="controls"><button id="qt-back" type="button">回退一步</button><button id="qt-reset" type="button">重新探索</button></div><h4>已取閱的兩張記錄</h4><p id="qt-record-0" class="story-subbox"></p><p id="qt-record-1" class="story-subbox"></p></div><details id="qt-static" class="story-more"><summary>兩站與兩種路線的完整文字（不需要操作）</summary>'+staticRows+'<p>離開兩站後，經文記述求道者繼續在林地修行、後來覺悟並教導五比丘。模型沒有提供禪定修習或果位判定。</p></details><p><a id="qt-source" class="button secondary" href="./history-research.html#quest-research">兩部早期經的原典、異文及部分相應</a></p></div></section>';
 const research='<section id="quest-research" class="research-sec wide"><div class="container" id="c13-003"><h2>聖求與羅摩經：共同故事及版本差異</h2><p>原舊混合命題中只遷移本次實讀的共同早期經藏敘事；舊命題其他早期候選及後期材料不因本命題入選而取得資格。</p><div id="e74">'+renderQualifiedClaim(questClaim,questWitnesses)+'</div><article class="story-subbox" data-scope="PENDING" id="quest-ea-partial"><h3>部分相應：已讀原文，但不另算獨立部派</h3><p><a href="https://cbetaonline.dila.edu.tw/zh/T02n0125_p0593a24">增壹阿含19.1，T02.593a24–593b23</a>：佛陀不欲說法、梵天勸請及蓮花比喻；蓮花比喻置於梵天說話中。與MN26:19–21相應，但MA204此段缺，不能以之填補漢本。</p><p><a href="https://cbetaonline.dila.edu.tw/zh/T02n0125_p0618a27">增壹阿含24.5，T02.618a27–619b25</a>：兩位老師已亡、異學問師、五比丘接引、說四諦及輪流乞食；第二師記前一夜去世，五比丘疑問中佛陀問曾否妄語。CBETA xml-p5 master T/T02/T02n0125.xml blob 9c3a47e4baf35b2f54023ec25b096b012a4bbe74，已讀上述欄行。歸屬、與其他文本依存及較早層次尚未確認；不是完整MN26平行，也不作第三部派。</p><p>另依 <a href="https://dhammatalks.net/suttacentral/sc2016/sc/mn26.html">SuttaCentral舊版平行索引</a> 定位四分律、五分律相關線索。本次讀T22.779a06–779b24受戒犍度開首為佛傳前段，不能當二師證據；五分律T22.104b23–105a02是中道、四諦、三轉敘述，不據此聲稱整經對應。根有律、梵文殘片等尚未精確逐段核讀；不宣稱已窮盡。後期佛傳不作核心依據。</p></article><p><a href="./history.html#quest-trail">返回求道路線簿</a> · <a href="./history.html#jhana-similes">四禪譬喻的既有對讀</a></p></div></section>';
 return {story,research,script:"("+installQuestTrail.toString()+")("+JSON.stringify(questStops)+");\n"};
}

const twoArrowsClaim={
  "id": "C00-023-R9-01",
  "scopeStatus": "CORE",
  "statement": "兩箭譬喻：苦受本身與其後增加的心苦是可以區分的，聖弟子仍有身體感受。",
  "story": "佛陀問比丘：未曾聽聞教法的人與多聞聖弟子，都有樂受、苦受、不苦不樂受，差別在哪裡？兩本經都以中箭比喻：受到身體苦受時，若再有憂悲、怨歎等心的苦受，猶如又中一箭；多聞聖弟子也有身體苦受，但經文描述他不再增加那一層心苦。經文還將苦受引起的瞋恚、對感官樂受的貪著及對不苦不樂受的無知，與受的集起、消逝、滋味、過患與出離連起來，說明如何不被三種受束縛。最後以不隨順、不違逆及如實知受指向經中所說的解脫。",
  "differences": "巴利本用先中箭再中第二箭的連續譬喻，苦受後先說瞋恚，再說因不知道其他出離而轉向欲樂；漢譯有王舍城竹園的開場，明稱雙毒箭及一毒箭，另有大苦逼迫乃至奪命的敘述，先說欲樂貪使再說苦受恚使，偈文末及病、死等用語與巴利不同。巴利末偈有看見此世與彼世的文字；漢譯偈首明言多聞者並非沒有感覺，並說知受、盡漏與般涅槃。不能拼成一個逐字共同版本。",
  "limitations": "這是對修行者的古代教誡與解脫敘述，不是臨床疼痛實驗或保證痛覺能減輕，也不是指有悲傷、疼痛、創傷或需要治療的人做錯了。經文不要求以忍痛取代醫療、不把第一箭歸咎受苦者，亦不等於所有心苦皆能立刻控制。現代示範只是讓讀者比較經文兩種描述；不是心理健康評量、診斷或果位判定。現查平行索引列SN36.6及SA470，其他語系見證未確認。",
  "witnessIds": [
    "E00-ARROWS-SN366",
    "E00-ARROWS-SA470"
  ]
};
const twoArrowsWitnesses=[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-023-R9-01"
    ],
    "id": "E00-ARROWS-SN366",
    "textKey": "SN36.6",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 36.6 Sallasutta（箭經）",
    "locator": "SN36.6:1.1–6.5；1.1–4三受與問答，1.5–13雙箭，1.14–25三受與束縛，2.1–3.19單箭及離繫，4.1–6.5偈",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/sn/sn36/sn36.6_root-pli-ms.json；blob ef50974de894a35e7ffd542f128da6ba0deed79b；2026-12-03 實讀全篇",
    "url": "https://suttacentral.net/sn36.6/pli/ms",
    "support": "明分身受及心受；苦受後瞋恚、欲樂貪著、對不苦不樂受的無明；對照聖弟子如實知道受的生滅、味、患、出離與不被三受繫縛。末偈不能脫離開首及正文而解成完全不感受疼痛。",
    "independence": "不同於漢譯雜阿含所保存的早期傳承；不能單憑語言差異確定兩本祖源、先後或歷史逐字原說。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-023-R9-01"
    ],
    "id": "E00-ARROWS-SA470",
    "textKey": "SA470",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《雜阿含經》第470經〈箭〉",
    "locator": "T02 no.99, 119c28–120b14；119c28–120a05問答，120a05–14雙毒箭，120a14–22三受與繫縛，120a22–120b05單毒箭與離繫，120b06–14偈及結尾",
    "version": "CBETA xml-p5 master T/T02/T02n0099.xml；blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2；2026-12-03實讀第470經全段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0119c28",
    "support": "正文以雙毒箭、一毒箭比較身受與心受，明列貪使、恚使、癡使及受的集滅味患離；偈首明示多聞者不是沒有感受，並強調苦觸不增加憂惱。",
    "independence": "通常歸說一切有部系的漢譯見證；文獻歸屬及傳承關係有學術限制，不是事件的第二份獨立目擊。"
  }
];
const twoArrowsParagraphs=[
  [
    "兩種人都會感到痛、樂或平常",
    "《相應部》與《雜阿含》共同記載佛陀先提出問題：不熟悉教法的人與多聞聖弟子，感受到舒服、不舒服、既不舒服也不難受的經驗有什麼不同？比丘請他詳細說明。差別不在於誰有肉身、誰完全沒有感覺。",
    "SN36.6:1.1–4；T02.119c28–120a05"
  ],
  [
    "第一箭已經中了，第二箭又從哪來？",
    "佛陀用一個人中箭的譬喻來說明。身體受到苦受，若又隨之增加憂愁、怨歎、哭泣及困亂的心苦，猶如又中第二箭。相較之下，多聞聖弟子依經文描述仍感到身體苦受，但不再因它增加心苦。漢譯稱毒箭，巴利稱箭；不是要求讀者隱藏情緒或拒絕求助。",
    "SN36.6:1.5–13、2.1–3.6；T02.120a05–14、120a22–27"
  ],
  [
    "三種受，三種容易卡住的地方",
    "經文接著說：對苦受起瞋恚；對感官欲樂起貪著；不如實了解受的生起、消逝、滋味、過患與出離，與不苦不樂受中的無知相連。巴利另明說有人在痛苦時只知道轉向感官欲樂尋求出離。三種感受都可能成為被貪瞋癡繫縛的條件，不只是疼痛這一種。",
    "SN36.6:1.14–25；T02.120a14–22"
  ],
  [
    "不再被受拉著走，不是把感受刪除",
    "兩本經接著描寫聖弟子不因苦受起瞋恚、不因樂受染著，如實知受的生起、消逝、滋味、過患與出離，不被三受繫縛。末偈的共同方向是對可意與不可意不再貪隨或抗拒，通向經文所說的解脫。這是古代教法自身的主張，不能由本頁操作證明修行效果。",
    "SN36.6:3.7–6.5；T02.120a27–120b14"
  ]
];
const twoArrowsScenes=[
  {
    "title": "走路時踢到桌腳",
    "body": "腳趾痛（第一箭：身體苦受）",
    "reaction": "一直想著怎麼又是我、對桌腳發火（假設中的額外心苦）。",
    "alternate": "先辨識身體不適，與此刻心的反應分開記；是否受傷、如何照護仍要處理。"
  },
  {
    "title": "久坐後肩頸不舒服",
    "body": "肩頸有不適（第一箭：身體苦受）",
    "reaction": "陷入怨歎，又急著靠舒服的刺激逃開（假設中的額外心苦）。",
    "alternate": "把身體不適、心的反應以及可能需要的休息或求助分開記，不宣稱不適會消失。"
  }
];
const twoArrowsObservations=[
  [
    "苦受",
    "經文描述瞋恚可能伴隨苦受；比較不再生起瞋恚的描述。"
  ],
  [
    "樂受",
    "經文描述對感官欲樂的貪著；比較不再被欲樂繫縛的描述。"
  ],
  [
    "不苦不樂受",
    "經文將不如實理解受與無明相連；比較如實知道生滅、味、患、離的描述。"
  ]
];
function installTwoArrows(scenes,observations,doc=document){
 const root=doc.getElementById("two-arrows");if(!root)return;const q=id=>root.querySelector("#"+id);
 let current=0;let states=scenes.map(()=>({track:0,seen:[false,false,false]}));
 function draw(){
  const scene=scenes[current],state=states[current];
  q("ta-body").textContent=scene.body;
  q("ta-first").setAttribute("opacity","1");
  q("ta-second").setAttribute("opacity",state.track===1?"1":"0");
  q("ta-notes").textContent=state.track===1?scene.reaction:state.track===2?scene.alternate:"先保留身體感受，再比較兩種經文描述。";
  q("ta-double").setAttribute("aria-pressed",String(state.track===1));
  q("ta-single").setAttribute("aria-pressed",String(state.track===2));
  q("ta-result").textContent=state.track===1?"經文雙箭路線：身苦與增加的心苦並列。這只是虛構情境，不是說有情緒就錯了。":state.track===2?"經文單箭路線：圖上只移去額外心苦標記，第一箭仍在。這不是實際疼痛測量，也不保證心苦可以立即停止。":"尚未選擇比較路線；第一箭仍在。";
  for(let i=0;i<observations.length;i++){
   q("ta-observe-"+i).setAttribute("aria-expanded",String(state.seen[i]));
   q("ta-observation-"+i).hidden=!state.seen[i];
   q("ta-token-"+i).setAttribute("opacity",state.seen[i]?"1":".2");
  }
 }
 q("ta-scene").addEventListener("change",e=>{current=Number(e.target.value);draw()});
 q("ta-double").addEventListener("click",()=>{states[current].track=1;draw()});
 q("ta-single").addEventListener("click",()=>{states[current].track=2;draw()});
 q("ta-back").addEventListener("click",()=>{states[current].track=0;draw()});
 for(let i=0;i<observations.length;i++)q("ta-observe-"+i).addEventListener("click",()=>{states[current].seen[i]=!states[current].seen[i];draw()});
 q("ta-reset").addEventListener("click",()=>{states=scenes.map(()=>({track:0,seen:[false,false,false]}));current=0;q("ta-scene").value="0";draw()});draw();
}
function buildTwoArrowsSection(){
 const p=projectQualifiedClaim(twoArrowsClaim,twoArrowsWitnesses);
 const narrative=twoArrowsParagraphs.map(([title,body,loc])=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small"><a href="./history-research.html#two-arrows-research">'+esc(loc)+'</a></p></article>').join("");
 const art='<svg viewBox="0 0 320 132" width="100%" role="img" aria-label="兩張獨立標記，左邊為身體苦受，右邊為額外心苦。第一張固定保留，第二張依比較路線顯示。"><rect x="3" y="3" width="314" height="126" rx="10" fill="#88aa9e" fill-opacity=".12" stroke="currentColor"/><rect x="18" y="15" width="132" height="72" rx="10" fill="#9c8858" fill-opacity=".12" stroke="currentColor"/><rect x="170" y="15" width="132" height="72" rx="10" fill="#9c8858" fill-opacity=".12" stroke="currentColor"/><g id="ta-first"><circle cx="84" cy="50" r="20" fill="#d8aa62" stroke="currentColor"/><path d="M73 50h22m-8-8 8 8-8 8" fill="none" stroke="#493a1d" stroke-width="3"/></g><g id="ta-second" opacity="0"><circle cx="236" cy="50" r="20" fill="#d98b80" stroke="currentColor"/><path d="M225 50h22m-8-8 8 8-8 8" fill="none" stroke="#572c29" stroke-width="3"/></g><text x="84" y="105" font-size="13" text-anchor="middle" fill="currentColor">身體苦受</text><text x="236" y="105" font-size="13" text-anchor="middle" fill="currentColor">增加的心苦</text>'+[0,1,2].map(i=>'<circle id="ta-token-'+i+'" cx="'+(143+i*17)+'" cy="119" r="5" fill="#d8aa62" stroke="currentColor" opacity=".2"/>').join("")+'</svg>';
 const rows=twoArrowsObservations.map(([name,body],i)=>'<div class="story-subbox"><button id="ta-observe-'+i+'" type="button" aria-expanded="false" aria-controls="ta-observation-'+i+'">翻開：'+esc(name)+'</button><p id="ta-observation-'+i+'" hidden>'+esc(body)+'</p></div>').join("");
 const statics=twoArrowsScenes.map(s=>'<article class="story-subbox"><h4>'+esc(s.title)+'</h4><p>'+esc(s.body)+'</p><p><strong>雙箭假設：</strong>'+esc(s.reaction)+'</p><p><strong>單箭比較：</strong>'+esc(s.alternate)+'</p></article>').join("");
 const story='<section id="two-arrows" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜兩箭譬喻</div><h2>踢到桌腳，為什麼經文說中了兩箭？</h2><div class="story-narrative">'+narrative+'<p class="note">'+esc(p.limitations)+'</p></div><details class="story-more"><summary>兩本經的異文</summary><p>'+esc(p.differences)+'</p></details><h3>兩箭比較桌：保留第一張，分開第二張</h3><p>這是現代虛構的觀察模型。先選一個情境，再重播經文的兩種描述。第一箭不會因選擇消失；可任意比較、回退、翻開三種受的資料卡，切換情境會保留各自記錄。不是要求你忍痛、隱藏情緒或在現實中重現疼痛。</p><div class="r83-workbench js-only"><label for="ta-scene">選擇比較情境</label><select id="ta-scene">'+twoArrowsScenes.map((s,i)=>'<option value="'+i+'">'+esc(s.title)+'</option>').join("")+'</select>'+art+'<p id="ta-body" class="story-subbox"></p><div class="controls"><button id="ta-double" type="button" aria-pressed="false">重播雙箭描述</button><button id="ta-single" type="button" aria-pressed="false">比較單箭描述</button><button id="ta-back" type="button">回到未比較</button></div><p id="ta-notes"></p><p id="ta-result" role="status" class="result"></p><h4>翻閱三種受的經文記錄</h4>'+rows+'<button id="ta-reset" type="button">重置兩個情境</button></div><details id="ta-static" class="story-more"><summary>兩個情境與三種受的完整文字（不需要操作）</summary>'+statics+'<ul>'+twoArrowsObservations.map(([name,body])=>'<li><strong>'+esc(name)+'：</strong>'+esc(body)+'</li>').join("")+'</ul></details><p><a id="ta-source" class="button secondary" href="./history-research.html#two-arrows-research">兩部經的原典、異文及證據限制</a></p></div></section>';
 const research='<section id="two-arrows-research" class="research-sec wide"><div class="container"><h2>箭經與雜阿含470：身受、心受及三種受</h2><p>新收共同早期經藏內容，並非把舊底稿整章升格。直接實讀兩傳本全文，分別保留正文與偈頌的異同。</p>'+renderQualifiedClaim(twoArrowsClaim,twoArrowsWitnesses)+'<h3>逐段比對</h3>'+narrative.replaceAll('href="./history-research.html#two-arrows-research"','href="#c00-023-r9-01"')+'<p class="small">平行文獻索引：<a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/sn36.6.html">SuttaCentral 2016 SN36.6 條目</a>、<a href="https://dhammarain.github.io/canon/sutta/Sn-vs-Sa-dhammarain.htm">相應部／雜阿含對照表</a>均列SA470；索引不是原典或第三見證。未找到確定的其他獨立早期平行本，不能聲稱各部派全有。</p><p><a href="./history.html#two-arrows">返回兩箭比較桌</a> · <a href="./merit.html#myths">區分病痛、意向與因果主張</a></p></div></section>';
 return {story,research,script:"("+installTwoArrows.toString()+")("+JSON.stringify(twoArrowsScenes)+","+JSON.stringify(twoArrowsObservations)+");\n"};
}

function installReadingSettings(doc=document){
 const d=doc.documentElement,theme=doc.getElementById("r9-theme"),fonts=[...doc.querySelectorAll("[data-r9-font]")];
 const setTheme=value=>{d.dataset.theme=value;if(theme)theme.setAttribute("aria-pressed",String(value==="light"))};
 const setFont=value=>{if(!["20","24","28"].includes(value))return;d.style.setProperty("--base",value+"px");d.dataset.fontScale=Number(value)>=22?"large":"normal";for(const b of fonts)b.setAttribute("aria-pressed",String(b.dataset.r9Font===value))};
 setTheme(d.dataset.theme==="light"?"light":"dark");setFont("20");
 if(theme)theme.addEventListener("click",()=>setTheme(d.dataset.theme==="dark"?"light":"dark"));
 for(const b of fonts)b.addEventListener("click",()=>setFont(b.dataset.r9Font));
}

const eightThoughtsClaim={
  "id": "C06-002-R9-01",
  "scopeStatus": "CORE",
  "statement": "阿那律的大人八念：以少欲、知足、遠離、精勤、念、定、慧與不戲論作為出家修習的方向。",
  "story": "阿那律在安靜處獨自思惟七種方向：少欲而非多欲，知足而非無厭，遠離而非耽著聚會，精勤而非懈怠，建立念而非失念，定而非散亂，智慧而非愚昧。兩本記載佛陀知道他的思惟，來到面前稱許，再補充第八念：心樂於離開戲論（巴利 nippapañca，漢譯不戲），而非耽著戲論。經文接著把八念與四禪連起來，以知足者對衣、食、樹下住處與草席的安適，對照富家或王室的精美用品；不是說兩種物品的客觀品質完全相同。佛陀囑他在當地安居，又返回眾比丘處解說八念，包括不求別人知道自己的修行德目、斷不善而修善、觀生滅的智慧。兩本結尾皆記阿那律獨住精勤並自證解脫、作偈回顧老師補充第八念。",
  "differences": "巴利首項 appiccha 是少欲，漢譯中阿含用無欲；解釋念時巴利說能憶念久遠所作所說，漢譯說觀身受心法；遠離的詳細解釋也不同。巴利另列簡陋藥物與富家藥品譬喻，中阿含沒有該譬喻，另載四方安樂、善法增長及二果預期。巴利末偈記三明，中阿含末偈另有不樂死不願生與竹林般涅槃。其他兩漢譯傳本的八項順序與內容有異，不能湊成一套跨部派逐字相同的規條。",
  "limitations": "CORE限AN8.30與MA74實讀共有的七念加不戲論、四禪連結、四種資具譬喻、說法及安居解脫敘事。早期經文的神通敘事、禪定與證果並非現代實驗證明；不能把少欲知足解為拒絕必要醫療、食物、安全住所、社交支持或一般人的生活改善。離戲論不等於反對查證、討論、藝術或遊戲。這是對出家修行者的經文，不是以貧困評定修行的測驗。原S06 AN8.53、AN7.83及巴利律方向清單仍待獨立平行證據，不能用本經偷換證成。",
  "witnessIds": [
    "E06-THOUGHTS-AN830",
    "E06-THOUGHTS-MA74"
  ]
};
const eightThoughtsWitnesses=[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C06-002-R9-01"
    ],
    "id": "E06-THOUGHTS-AN830",
    "textKey": "AN8.30",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《增支部》AN 8.30 Anuruddhamahāvitakkasutta",
    "locator": "AN8.30:1.1–25.5；1–3七念與第八念；4–12四禪、資具與安居；13–21眾比丘問答；22–25結尾及偈",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an8/an8.30_root-pli-ms.json；blob 5428e75045509742e49a226a6a4279c7aa2b2ef8；2026-12-03實讀正文",
    "url": "https://suttacentral.net/an8.30/pli/ms",
    "support": "七念及不戲論、四禪、五類資具譬喻、八念逐項解釋、安居與解脫偈；其藥物例、念的解釋及三明保留為版本異文。",
    "independence": "與通常歸說一切有部的中阿含為兩個不同早期傳承；共同祖源及語句歷史先後未確定。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C06-002-R9-01"
    ],
    "id": "E06-THOUGHTS-MA74",
    "textKey": "MA74",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《中阿含經》第74經〈八念經〉",
    "locator": "T01 no.26, 540c18–542b01；540c20–541a12七念與第八念；541a12–541b18四禪、四資具及安居；541b19–542a09說法及逐項解釋；542a09–542b01結尾",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；2026-12-03實讀全經",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0540c18",
    "support": "同樣保留阿那律初七念、佛陀補不戲、四禪、衣食住座四譬喻、八念解說、夏坐及解脫；念、遠離與末偈異文另列。",
    "independence": "通常歸說一切有部系的漢譯正文；不能由語言差異直接確定文本獨立形成，更非神通的獨立目擊證明。"
  }
];
const eightThoughtsParts=[
  [
    "七個方向，少了一個什麼？",
    "阿那律獨坐思惟七項修行方向，從少欲、知足、遠離、精勤，到念、定與智慧。兩部經都說佛陀知道他心中所思，猶如屈伸手臂般來到他面前，稱許並補上第八念：不以戲論為樂。這些神通敘事是古經記載，不是實驗確認。",
    "AN8.30:1–3；MA74 T01.540c20–541a12"
  ],
  [
    "簡單用品與豪華用品的對照",
    "經文並不是把物品本身當修行成績，而是對阿那律說，具備八念及四禪的修行者，能對簡單資具感到安適。普通糞掃衣對照裝滿衣服的箱子，乞食對照美食，樹下住處對照樓閣，草席對照華美床座。這個條件不可省略；不是說普通人住樹下就能得禪定。巴利另有古代藥物的比較，漢譯中阿含沒有；不作今日醫療建議。",
    "AN8.30:4–12；MA74 T01.541a12–541b05"
  ],
  [
    "回到僧眾，逐項解說",
    "佛陀囑他安居，又回到比丘眾處逐項說明：少欲也包括不想讓別人知道自己具有那些德行；精勤用於斷不善、修善；定與四禪相連；智慧是觀察生滅、朝向苦的止息。不戲論的詳細詮釋須依兩本語境，不等於不准遊戲、藝術或提問。念、遠離及知足的解釋另有異文，不能互相補入正文。",
    "AN8.30:12.3–21.5；MA74 T01.541b16–542a09"
  ],
  [
    "安居後的偈頌",
    "兩本都記阿那律依教在當地安居，獨處、不放逸、努力修習，最終成為阿羅漢並說偈，回顧佛陀知道其思惟又教導超出原七念的內容。這是經文自身的解脫敘述，不以閱讀或操作本頁判斷讀者證果。",
    "AN8.30:22–25；MA74 T01.542a09–542b01"
  ]
];
const eightThoughtsRows=[
  [
    "少欲／無欲",
    "不以讓別人知道自己有德行為目的。",
    "不欲令他人知我有修習德行。",
    "AN8.30:14；T01.541c13–17"
  ],
  [
    "知足",
    "衣、食、住處及所需醫藥等資具知足。",
    "衣服可覆身、食物可充身。",
    "AN8.30:15；T01.541c17–20"
  ],
  [
    "遠離",
    "來訪者出現時，仍傾向遠離及出離的談話。",
    "身與心二者俱遠離。",
    "AN8.30:16；T01.541c20–23"
  ],
  [
    "精勤",
    "努力斷不善及成就善法，不放棄。",
    "斷惡不善、修善，堅固不捨方便。",
    "AN8.30:17；T01.541c23–26"
  ],
  [
    "念／正念",
    "能記得很久以前所做、所說。",
    "觀身、受（覺）、心、法。",
    "AN8.30:18；T01.541c26–28"
  ],
  [
    "定／定意",
    "由離欲離不善至第四禪。",
    "離欲離惡不善，至第四禪成就。",
    "AN8.30:19；T01.541c28–542a02"
  ],
  [
    "智慧",
    "觀生滅、朝向苦的止息。",
    "觀興衰，智慧明達，正盡苦。",
    "AN8.30:20；T01.542a02–05"
  ],
  [
    "不戲論／不戲",
    "心傾向止息戲論、安定及解脫。",
    "心滅戲，樂住涅槃。",
    "AN8.30:21；T01.542a05–09"
  ]
];
const eightThoughtsSupplies=[
  {
    "label": "衣物",
    "simple": "糞掃衣（以廢棄布料等製成的衣）",
    "rich": "裝滿精美衣物的箱子",
    "pali": "富家或家主之子",
    "han": "王或王臣可隨時取用衣箱",
    "loc": "AN8.30:8；T01.541a16–20"
  },
  {
    "label": "食物",
    "simple": "乞食所得的食物",
    "rich": "精美餐點",
    "pali": "精米飯與多種菜餚",
    "han": "王室廚宰調理甘美餚饌",
    "loc": "AN8.30:9；T01.541a20–24"
  },
  {
    "label": "住處",
    "simple": "樹下住處",
    "rich": "有門窗或樓閣的房舍",
    "pali": "有門窗的閣樓",
    "han": "屋舍、樓閣宮殿",
    "loc": "AN8.30:10；T01.541a24–28"
  },
  {
    "label": "座臥",
    "simple": "草席、草葉座",
    "rich": "華美床座與寢具",
    "pali": "精美床榻與床具",
    "han": "華美床座、被覆及枕頭",
    "loc": "AN8.30:11；T01.541a28–541b05"
  }
];
function installEightThoughts(rows,supplies,doc=document){
 const root=doc.getElementById("eight-thoughts");if(!root)return;const q=id=>root.querySelector("#"+id);
 let finalThought=false,index=0,version=0,states=supplies.map(()=>0);
 function draw(){
  q("et-eighth").hidden=!finalThought;q("et-reveal").setAttribute("aria-expanded",String(finalThought));q("et-reveal").textContent=finalThought?"收起第八念":"看看佛陀補充的第八念";
  for(let i=0;i<8;i++)q("et-dot-"+i).setAttribute("opacity",i===7&&!finalThought?".2":"1");
  const c=supplies[index],v=states[index];q("et-title").textContent=c.label+"｜"+(version===0?"巴利傳本":"漢譯傳本");
  q("et-token").setAttribute("transform","translate("+(v===1?0:v===2?192:96)+" 0)");
  q("et-token-label").textContent=v===1?"簡單":v===2?"華美":"尚未比較";
  q("et-simple").setAttribute("aria-pressed",String(v===1));q("et-rich").setAttribute("aria-pressed",String(v===2));
  q("et-caption").textContent=v===1?c.simple:v===2?c.rich+"；"+(version===0?c.pali:c.han):"選擇要比較的經文物件，圖中標記會移動。";
  q("et-result").textContent=(v?"經文譬喻的重點在具八念及四禪者的知足安適，不是簡單用品能保證解脫。":"尚未放入比較物件。")+" 原典："+c.loc;
 }
 q("et-reveal").addEventListener("click",()=>{finalThought=!finalThought;draw()});
 q("et-case").addEventListener("change",e=>{index=Number(e.target.value);draw()});
 q("et-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 q("et-simple").addEventListener("click",()=>{states[index]=1;draw()});q("et-rich").addEventListener("click",()=>{states[index]=2;draw()});q("et-back").addEventListener("click",()=>{states[index]=0;draw()});
 q("et-reset").addEventListener("click",()=>{finalThought=false;index=0;version=0;states=supplies.map(()=>0);q("et-case").value="0";q("et-version").value="0";draw()});draw();
}
function buildEightThoughts(){
 const c=projectQualifiedClaim(eightThoughtsClaim,eightThoughtsWitnesses);
 const narrative=eightThoughtsParts.map(([title,body,loc])=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small"><a href="./history-research.html#eight-thoughts-research">'+esc(loc)+'</a></p></article>').join("");
 const rows=eightThoughtsRows.map(([label,pali,han,loc])=>'<article class="story-subbox"><h4>'+esc(label)+'</h4><p><strong>巴利：</strong>'+esc(pali)+'</p><p><strong>中阿含：</strong>'+esc(han)+'</p><p class="small">'+esc(loc)+'</p></article>').join("");
 const supplyText=eightThoughtsSupplies.map(x=>'<article class="story-subbox"><h4>'+esc(x.label)+'</h4><p>'+esc(x.simple)+' ↔ '+esc(x.rich)+'</p><p>巴利：'+esc(x.pali)+'。漢譯：'+esc(x.han)+'。</p><p class="small">'+esc(x.loc)+'</p></article>').join("");
 const art='<svg viewBox="0 0 320 145" width="100%" role="img" aria-label="左邊簡單資具與右邊華美資具，標記依讀者選擇移動。沒有分數。"><rect x="3" y="3" width="314" height="139" rx="10" fill="#8db6aa" fill-opacity=".12" stroke="currentColor"/><path d="M22 83h276" stroke="currentColor" stroke-dasharray="5 4" opacity=".5"/><rect x="13" y="16" width="101" height="51" rx="7" fill="#9c8858" fill-opacity=".18" stroke="currentColor"/><rect x="206" y="16" width="101" height="51" rx="7" fill="#d8aa62" fill-opacity=".35" stroke="currentColor"/><path d="M28 50h70m-63-10h55" stroke="currentColor" stroke-width="3"/><path d="M220 50h73m-68-12h63m-52-12h40" stroke="currentColor" stroke-width="3"/><text x="64" y="123" fill="currentColor" text-anchor="middle" font-size="12">簡單資具</text><text x="256" y="123" fill="currentColor" text-anchor="middle" font-size="12">華美資具</text><g id="et-token"><circle cx="64" cy="83" r="11" fill="#d8aa62" stroke="currentColor"/><path d="M60 83l3 3 6-8" fill="none" stroke="#493a1d" stroke-width="2"/></g></svg>';
 const dots='<svg viewBox="0 0 320 58" width="100%" role="img" aria-label="原本七念與後補的第八念">'+eightThoughtsRows.map((_,i)=>'<g id="et-dot-'+i+'" opacity="'+(i===7?".2":"1")+'"><circle cx="'+(20+i*40)+'" cy="23" r="14" fill="#d8aa62" stroke="currentColor"/><text x="'+(20+i*40)+'" y="27" text-anchor="middle" fill="#493a1d" font-size="13">'+(i+1)+'</text></g>').join("")+'</svg>';
 const story='<section id="eight-thoughts" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜第06站・大人八念</div><h2>七個念頭，一個忘了補上的方向</h2><p class="note">這是另一組已核讀的早期平行經；原站AN8.53等特定方向清單仍待其他傳承確認，兩者不混算。</p><div class="story-narrative">'+narrative+'<p class="note">'+esc(c.limitations)+'</p></div><h3>把七念補成八念，然後看行囊</h3><div class="r83-workbench js-only">'+dots+'<button id="et-reveal" type="button" aria-expanded="false" aria-controls="et-eighth">看看佛陀補充的第八念</button><p id="et-eighth" hidden>不戲論：經文描述心不耽著戲論。它不是反對正當討論或遊戲。</p><h4>比較同一類用品</h4><p>此為經文譬喻的現代視覺模型；比較兩種用品不代表你修得禪定。切換項目會保留各項比較位置。</p><label for="et-case">用品類別</label><select id="et-case">'+eightThoughtsSupplies.map((x,i)=>'<option value="'+i+'">'+esc(x.label)+'</option>').join("")+'</select><label for="et-version">參照傳本</label><select id="et-version"><option value="0">巴利 AN8.30</option><option value="1">中阿含74</option></select><h4 id="et-title"></h4>'+art+'<p id="et-token-label" class="small"></p><div class="controls"><button id="et-simple" type="button" aria-pressed="false">放入簡單用品</button><button id="et-rich" type="button" aria-pressed="false">換成華美用品</button><button id="et-back" type="button">取回比較物件</button></div><p id="et-caption" class="story-subbox"></p><p id="et-result" class="result" role="status"></p><button id="et-reset" type="button">重置工作台</button></div><details id="et-static" class="story-more"><summary>完整八念、四類譬喻與巴漢差異（不需要操作）</summary>'+rows+supplyText+'</details><p><a id="et-source" class="button secondary" href="./history-research.html#eight-thoughts-research">兩個早期傳承原典及異文</a></p></div></section>';
 const research='<section id="eight-thoughts-research" class="research-sec wide"><div class="container"><h2>AN8.30 與中阿含74：大人八念</h2><p>新命題與舊C06-001不同。原AN8.53／AN7.83等仍保留待查；不能把八念當作它們的逐項平行。</p>'+renderQualifiedClaim(eightThoughtsClaim,eightThoughtsWitnesses)+'<h3>八項逐段對讀</h3>'+rows+'<h3>四種共同資具譬喻</h3>'+supplyText+'<article id="et-ea-pending" class="story-subbox" data-scope="PENDING"><h3>增壹阿含42.6：已讀，傳承歸屬未定</h3><p><a href="https://cbetaonline.dila.edu.tw/zh/T02n0125_p0754a12">T02.754a12–754c13</a>；CBETA xml-p5 T02n0125.xml blob 9c3a47e4baf35b2f54023ec25b096b012a4bbe74。阿那律另問戒與聞；七念含戒、多聞等，佛陀補充精進而非不戲，未見AN8.30／MA74的四資具譬喻。歸屬未定，不補入共同八念，不計第三獨立傳承。</p></article><article id="et-t46-pending" class="story-subbox" data-scope="PENDING"><h3>別譯T46：已讀，獨立性未定</h3><p><a href="https://cbetaonline.dila.edu.tw/zh/T01n0046_p0835c11">《佛說阿那律八念經》T01.835c11–837a02</a>；CBETA xml-p5 T01n0046.xml blob 08f26cd9331d9d4777be122603645f6436787efb。傳統題支曜譯；少欲、知足及部分資具譬喻相應，制心與定意的解說及四諦長段有異。古代病因及藥物記述不作醫學證據。部派及依存關係未確定，不計額外獨立見證。</p></article><p>其他語系的獨立早期平行本尚未確認。<a href="./history.html#eight-thoughts">返回行囊工作台</a> · <a href="./history.html#jhana-similes">既有四禪譬喻</a></p></div></section>';
 return {story,research,script:"("+installEightThoughts.toString()+")("+JSON.stringify(eightThoughtsRows)+","+JSON.stringify(eightThoughtsSupplies)+");\n"};
}


const leaksClaim={
  "id": "C00-024-R9-01",
  "scopeStatus": "CORE",
  "statement": "一切漏經與漏盡經：七種處理煩惱的不同方法，不以一種方法應付所有情境。",
  "story": "佛陀對比丘說，漏的止息在於知與見；不如理的作意可能使未生的欲漏、有漏、無明漏生起，已生者增長。兩本經都說，有些漏應由見而斷，有些須防護六根，有些須適當使用衣食住藥，有些須忍耐，有些須遠離危險，有些須除去已生的不善念，有些須培養七覺支。以四諦如實知取代陷於自我見解的糾纏；用藥與避開危險的教誡與忍耐並存，並非要忍受一切危害。最後說明七類各以適當方法處理，斷結而至苦的終點。",
  "differences": "巴利MN2排列見、護、用、忍、離、除、修習；中阿含10排列見、護、離、用、忍、除、思惟。漢譯護根明列不淨觀，巴利此段未明列；漢譯另有皮肉乾竭精進及初果七有敘事，巴利相應段未列這些細節。安世高譯T31與增壹阿含40.6亦已實讀，傳承或依存未確定，另列待查，不算第三、第四個獨立見證。",
  "limitations": "共同核心限兩條早期傳承直接核對的七類方法、基本知見、四諦與三結、六根防護、四資具、耐受、避險、不善念與七覺支；不把各本個別語句或排列當唯一順序。原經對出家人而說，並不要求一般人拒醫、挨餓或容忍虐待、危險。七類不是現代臨床療法、心理診斷或已證實療效，也不是遊戲分數或解脫認證。",
  "witnessIds": [
    "E00-LEAKS-MN2",
    "E00-LEAKS-MA10"
  ]
};
const leaksWitnesses=[
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-024-R9-01"
    ],
    "id": "E00-LEAKS-MN2",
    "textKey": "MN2",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《中部》MN 2 Sabbāsavasutta（一切漏經）",
    "locator": "MN2:1.1–22.5；3.1–4.1知見與七法；5.1–11.4見；12.1–11護；13.1–17.2用；18.1–4忍；19.1–5離；20.1–4除；21.1–10修；22.1–5結尾",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn2_root-pli-ms.json；blob 86d4c2a4384e0c7b933d2a047856c2784eabb7c9；2026-12-03實讀全篇",
    "url": "https://suttacentral.net/mn2/pli/ms",
    "support": "七類斷漏逐類分說；適切作意辨別三漏與四諦、斷三結，六根防護、衣食住藥、忍、避險、除欲恚害念、修七覺支；結尾七類各以其法處理。",
    "independence": "不同於漢譯中阿含保存的早期傳承；兩本非同一現代翻譯，祖源及歷史逐字原說仍不確定。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-024-R9-01"
    ],
    "id": "E00-LEAKS-MA10",
    "textKey": "MA10",
    "transmissionKey": "sarvastivada-madhyama",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《中阿含經》第10經〈漏盡經〉",
    "locator": "T01 no.26, 431c13–432c28；431c14–432a13知見與七法；432a13–b06見；432b06–13護；432b13–21離；432b21–c05用；432c05–13忍；432c13–16除；432c16–21思惟；432c21–28結尾",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；2026-12-03實讀第10經全段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0431c13",
    "support": "明列七斷漏法；同有如理思惟、四諦、三結、護六根、避險、衣食住藥、忍耐、除欲恚害念與七覺支；順序及個別細節不同。",
    "independence": "中阿含漢譯通常歸說一切有部系；是與巴利不同的早期傳承見證，不等於事件目擊。"
  }
];
const leaksRows=[
  {
    "label": "見｜看清問題",
    "pali": "MN2:5.1–11.4",
    "han": "T01.432a13–432b06",
    "body": "兩本由過去、未來與自我見解的困局轉向如實知苦、起因、止息及道路，並說三結斷除。",
    "diff": "漢譯另說初果、不墮惡法及最多七有；巴利此段未列。",
    "case": "同事未回訊息，你反覆猜測自己是否被所有人討厭。",
    "move": "把臆測與已知事實分開，先查明當下困擾、原因及可處理之處。",
    "effect": "卡片移到可查證的問題；沒有判定對方心意。"
  },
  {
    "label": "護｜守住六根",
    "pali": "MN2:12.1–11",
    "han": "T01.432b06–13",
    "body": "兩本均談眼、耳、鼻、舌、身、意防護，避免接觸後增長煩惱。",
    "diff": "中阿含明說不淨觀，巴利此段只列如理反省及防護。",
    "case": "一直滑購物推薦，越看越想買原本不需要的東西。",
    "move": "暫停推薦頁，辨識眼見與後續貪著是不同過程。",
    "effect": "接觸來源暫停；不代表欲望已消失。"
  },
  {
    "label": "用｜妥善使用",
    "pali": "MN2:13.1–17.2",
    "han": "T01.432b21–432c05",
    "body": "衣服遮身防寒熱；飲食支持身體與修行；住處休息、遮蔽；醫藥處理病苦。經文不是拒絕資具。",
    "diff": "資具功能細目各有增省。",
    "case": "出門忘了帶必要的藥，卻有人說吃藥代表修行不夠。",
    "move": "按醫療專業指示使用必要藥物，妥善照顧身體。",
    "effect": "用品送到所需之處；不把治療與修行程度綁定。"
  },
  {
    "label": "忍｜承受暫時不便",
    "pali": "MN2:18.1–4",
    "han": "T01.432c05–13",
    "body": "兩本談寒熱、飢渴、蟲擾、不善言語及身體苦受等情形的忍耐；是古代出家教誡。",
    "diff": "漢譯另有強烈精進及身體乾竭表述；不得當成要求傷身。",
    "case": "安全的公車站因車班延誤，要多等五分鐘。",
    "move": "在安全、可承受的情況下耐心等待，仍可選其他交通方式。",
    "effect": "暫時不便與危險分開；可離開，無須以忍耐換取分數。"
  },
  {
    "label": "離｜避開危險",
    "pali": "MN2:19.1–5",
    "han": "T01.432b13–21",
    "body": "兩本均列危險動物、道路或地形與不良交往，教導避開，而非硬闖。",
    "diff": "兩本地形、場所及交往項目與細節不完全相同。",
    "case": "路上有警示封鎖的崩塌邊坡，捷徑看似較快。",
    "move": "停止前進，改走安全且開放的道路。",
    "effect": "危險路線被繞開；不以忍耐或禪定取代安全措施。"
  },
  {
    "label": "除｜不再餵養害念",
    "pali": "MN2:20.1–4",
    "han": "T01.432c13–16",
    "body": "兩本都說已生的欲念、恚念、害念應除去，不繼續放任。",
    "diff": "巴利另總括反覆生起的不善法；漢譯此段較簡。",
    "case": "生氣時寫了一封刻意羞辱對方的訊息，還沒送出。",
    "move": "先停止發送，刪去傷害性的語句，必要時稍後再處理。",
    "effect": "攻擊訊息未送出；仍可陳述事實、設定界線或求助。"
  },
  {
    "label": "修｜培養七覺支",
    "pali": "MN2:21.1–10",
    "han": "T01.432c16–21",
    "body": "兩本均列念、擇法、精進、喜、輕安、定、捨七覺支，依遠離、離欲、止息而向出離。",
    "diff": "漢譯用思惟及念、法、精進、喜、息、定、捨等詞；巴利用修習。",
    "case": "你想了解經典所說的修習方向，而不想只背七個名稱。",
    "move": "展開七覺支的經文順序，逐項查讀；不把點擊視為修行完成。",
    "effect": "閱讀順序與原典定位顯示；未測量禪定或解脫。"
  }
];
function installLeaksWorkbench(rows,doc=document){
 const root=doc.getElementById("leaks-workbench");if(!root)return;
 const q=id=>root.querySelector("#"+id);
 let selectedCase=0,version=0,states=rows.map(()=>-1);
 const orders=[[0,1,2,3,4,5,6],[0,1,4,2,3,5,6]];
 function draw(){
  const chosen=states[selectedCase],row=rows[selectedCase],order=orders[version];
  q("leaks-case-text").textContent=row.case;
  q("leaks-order").textContent=(version===0?"巴利 MN2":"中阿含10")+"： "+order.map(i=>rows[i].label.split("｜")[0]).join(" → ");
  q("leaks-token").setAttribute("transform","translate("+(chosen<0?0:36+order.indexOf(chosen)*38)+" 0)");
  q("leaks-tool").textContent=chosen<0?"尚未放入方法":rows[chosen].label;
  for(let i=0;i<rows.length;i++){
   q("leaks-method-"+i).setAttribute("aria-pressed",String(chosen===i));
   q("leaks-status-"+i).textContent=states[i]<0?"未比較":"已放入："+rows[states[i]].label;
  }
  q("leaks-result").textContent=chosen<0?"先選擇一種要比較的方法。這是現代情境，不是經文事件。":chosen===selectedCase?row.move+" "+row.effect:"此方法在經中的用途是："+rows[chosen].body+"。本情境仍需要："+row.move+"。可取回並改放其他方法。";
  q("leaks-locator").textContent=chosen<0?"原典索引在下方；可切換傳本。":"所選方法："+(version===0?rows[chosen].pali:rows[chosen].han)+"；本情境所示方法："+(version===0?row.pali:row.han);
 }
 q("leaks-case").addEventListener("change",e=>{selectedCase=Number(e.target.value);draw()});
 q("leaks-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 rows.forEach((r,i)=>q("leaks-method-"+i).addEventListener("click",()=>{states[selectedCase]=i;draw()}));
 q("leaks-back").addEventListener("click",()=>{states[selectedCase]=-1;draw()});
 q("leaks-reset").addEventListener("click",()=>{states=rows.map(()=>-1);selectedCase=0;version=0;q("leaks-case").value="0";q("leaks-version").value="0";draw()});draw();
}
function buildLeaksWorkbench(){
 const c=projectQualifiedClaim(leaksClaim,leaksWitnesses);
 const methods=leaksRows.map(r=>'<article class="story-subbox"><h4>'+esc(r.label)+'</h4><p>'+esc(r.body)+'</p><p>異文：'+esc(r.diff)+'</p><p class="small">'+esc(r.pali+'；'+r.han)+'</p></article>').join("");
 const cases=leaksRows.map(r=>'<article class="story-subbox"><h4>'+esc(r.case)+'</h4><p>'+esc(r.move)+'</p><p>'+esc(r.effect)+'</p><p class="small">'+esc(r.pali+'；'+r.han)+'</p></article>').join("");
 const art='<svg viewBox="0 0 320 100" width="100%" role="img" aria-label="方法工具標記依兩傳本七種方法的順序移動；文字列出方法和情境結果。"><rect x="2" y="2" width="316" height="96" rx="10" fill="#8db6aa" fill-opacity=".12" stroke="currentColor"/><path d="M20 45h290" stroke="currentColor" stroke-dasharray="4 4"/>'+Array.from({length:7},(_,i)=>'<rect x="'+(42+i*38)+'" y="28" width="30" height="34" rx="5" fill="#9c8858" fill-opacity=".15" stroke="currentColor"/><text x="'+(57+i*38)+'" y="82" text-anchor="middle" fill="currentColor" font-size="12">'+(i+1)+'</text>').join("")+'<g id="leaks-token"><circle cx="20" cy="45" r="12" fill="#d8aa62" stroke="currentColor"/><path d="M14 45h12m-6-6v12" stroke="#493a1d" stroke-width="2"/></g></svg>';
 const story='<section id="leaks-workbench" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜七種斷漏方法</div><h2>不是每個問題都能用同一把工具處理</h2><div class="story-narrative"><article class="story-subbox"><h3>漏是什麼？</h3><p>兩部經談到欲漏、有漏、無明漏。佛陀說知與見很重要；不適切的作意會讓未生的漏生起、已生的漏增長，適切的作意則朝相反方向。這是經文的解脫教導，不是疾病名稱。</p><p class="small">MN2:3.1–4.1；T01.431c14–432a13</p></article><article class="story-subbox"><h3>不同情況需要不同方法</h3><p>'+esc(c.story)+'</p><p class="small">MN2:5.1–22.5；T01.432a13–432c28</p></article><p class="note">'+esc(c.limitations)+'</p></div><h3>把方法放到情境桌上</h3><p>下列是現代虛構情境；選一個情境，再把一項方法放入比較。工具位置、文字回饋與各情境記錄會改變。可換方法、取回、改看兩本經的順序；不計修行分數。</p><div class="r83-workbench js-only"><label for="leaks-case">情境</label><select id="leaks-case">'+leaksRows.map((r,i)=>'<option value="'+i+'">'+esc(r.case)+'</option>').join("")+'</select><p id="leaks-case-text" class="story-subbox"></p><label for="leaks-version">傳本順序</label><select id="leaks-version"><option value="0">巴利 MN2</option><option value="1">中阿含10</option></select><p id="leaks-order"></p>'+art+'<p id="leaks-tool"></p><div class="controls">'+leaksRows.map((r,i)=>'<button id="leaks-method-'+i+'" type="button" aria-pressed="false">'+esc(r.label)+'</button>').join("")+'</div><p id="leaks-result" class="result" role="status"></p><p id="leaks-locator" class="small"></p><div class="controls"><button id="leaks-back" type="button">取回方法</button><button id="leaks-reset" type="button">重置所有情境</button></div><details class="story-more"><summary>各情境的比較記錄</summary><ul>'+leaksRows.map((r,i)=>'<li>'+esc(r.case)+' <span id="leaks-status-'+i+'"></span></li>').join("")+'</ul></details></div><details id="leaks-static" class="story-more"><summary>七種方法、異文及七個生活情境（不需要操作）</summary>'+methods+cases+'</details><p><a id="leaks-source" class="button secondary" href="./history-research.html#leaks-research">兩部經原典、異文及其他平行本</a></p></div></section>';
 const research='<section id="leaks-research" class="research-sec wide"><div class="container"><h2>MN2 與中阿含10：七種斷漏方法</h2>'+renderQualifiedClaim(leaksClaim,leaksWitnesses)+'<h3>七類逐段比較</h3>'+methods+'<h3>另讀見證，尚不升格獨立傳承</h3><article id="leaks-t31-pending" class="story-subbox" data-scope="PENDING"><h4>安世高譯《一切流攝守因經》T31</h4><p><a href="https://cbetaonline.dila.edu.tw/zh/T01n0031_p0813a05">T01.813a05–814b05</a>；CBETA xml-p5 blob 77d681ee43cb367bddb9052b8c761b193f6c98c3。已讀全篇；七類順序近中阿含，忍耐段亦有強烈精進語句；除念段有殺欺盜等不同用詞。部派及依存未定，不算第三獨立見證。</p></article><article id="leaks-ea-pending" class="story-subbox" data-scope="PENDING"><h4>增壹阿含40.6</h4><p><a href="https://cbetaonline.dila.edu.tw/zh/T02n0125_p0740a25">T02.740a25–741b16</a>；CBETA xml-p5 blob 9c3a47e4baf35b2f54023ec25b096b012a4bbe74。已讀全段；開首列六類、正文含恭敬（耐受）及威儀（護根）共七段，結尾又省娛樂一類；不能簡化為與MN2逐項列表完全相同。部派歸屬未定，不另計獨立傳承。</p></article><p class="small">平行索引：<a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/mn2.html">SuttaCentral 2016 MN2 條目</a>另列AN6.58與藏譯Up2.069；本批未讀其原文，不納入CORE，不把同一巴利傳承重算。</p><p><a href="./history.html#leaks-workbench">返回情境工具桌</a> · <a href="./history.html#two-arrows">兩箭與三種受</a> · <a href="./history.html#eight-thoughts">大人八念</a></p></div></section>';
 return {story,research,script:"("+installLeaksWorkbench.toString()+")("+JSON.stringify(leaksRows)+");\n"};
}

function buildR9CoreRegistry(){
 const claims=[pilot,rahulaClaim,teacherClaim,fourClaim,worshipClaim,K,V,...everydayClaims,...continuationClaims,vinayaRules,vinayaUposatha,tenClaim,moneyClaim,simaClaim,quorumClaim,brahmaClaim,fruitClaim,sufferingClaim,intentionClaim,threeMeritClaim,dhammaGiftClaim,truthClaim,anattaClaim,dependentClaim,pathClaim,mindfulnessClaim,jhanaClaim,invitationClaim,womenClaim,retreatClaim,admonitionClaim,trainingClaim,sixClaim,foodClaim,emptyClaim,middleClaim,councilFirst,councilSecond,patienceClaim,questClaim,twoArrowsClaim,eightThoughtsClaim,leaksClaim];
 const evidence=[...witnesses,...rahulaWitnesses,...teacherWitnesses,...fourWitnesses,...worshipWitnesses,...KW,...VW,...everydayWitnesses,...continuationWitnesses,...vinayaRuleWitnesses,...vinayaUpWitnesses,...tenWitnesses,...moneyWitnesses,...simaWitnesses,...quorumWitnesses,...brahmaWitnesses,...fruitWitnesses,...sufferingWitnesses,...intentionWitnesses,...threeMeritWitnesses,...dhammaGiftWitnesses,...truthWitnesses,...anattaWitnesses,...dependentWitnesses,...pathWitnesses,...mindfulnessWitnesses,...jhanaWitnesses,...invitationWitnesses,...womenWitnesses,...retreatWitnesses,...admonitionWitnesses,...trainingWitnesses,...sixWitnesses,...foodWitnesses,...emptyWitnesses,...middleWitnesses,...councilFirstW,...councilSecondW,...patienceWitnesses,...questWitnesses,...twoArrowsWitnesses,...eightThoughtsWitnesses,...leaksWitnesses];
 const cm=uniqueMap(claims,"R9 CORE"),em=uniqueMap(evidence,"R9 evidence");
 for(const c of claims)projectQualifiedClaim(c,evidence);
 for(const w of evidence){
  need(w.supportedClaimIds.length>0&&new Set(w.supportedClaimIds).size===w.supportedClaimIds.length,"R9_SCOPE_WITNESS_CLAIMS "+w.id);
  for(const id of w.supportedClaimIds)need(cm.get(id)?.witnessIds.includes(w.id),"R9_SCOPE_ORPHAN_WITNESS "+w.id+" "+id);
 }
 return {claims,evidence};
}

// Registry projection used by the existing generator, not a new registry file.
// The historical records remain byte-frozen until the full atomic cutover.
// Unknown archive rows get a non-public default, NOT a substantive review.
function projectR9Registries({claims,evidence,ledger,archive,scopePlan}){
 const core=buildR9CoreRegistry(),decisions=parseLegacyScopeDecisions(scopePlan,claims,evidence);
 const reviewed=parseArchiveScopeDecisions(scopePlan,ledger,archive);
 const related=id=>core.claims.filter(c=>c.id.startsWith(id+"-R9-")).map(c=>c.id);
 const legacyClaims=claims.map(c=>{
  const d=decisions.claims.get(c.id),ids=related(c.id);
  need(d.scopeStatus==="PENDING"||!ids.length,"LEGACY_NONPENDING_CLAIM_CORE_LINK "+c.id);
  return {...c,scopeStatus:d.scopeStatus,scopeReason:d.reason,scopeReview:d.group,publicUse:"ARCHIVE_BOOKMARK_ONLY",relatedCoreIds:ids};
 });
 const legacyEvidence=evidence.map(e=>{
  const d=decisions.evidence.get(e.id);
  const ids=d.scopeStatus==="PENDING"?[...new Set(legacyClaims.filter(c=>c.evidenceIds.includes(e.id)).flatMap(c=>c.relatedCoreIds))]:[];
  return {...e,scopeStatus:d.scopeStatus,scopeReason:d.reason,scopeReview:d.group,publicUse:"ARCHIVE_BOOKMARK_ONLY",relatedCoreIds:ids};
 });
 const coverage=[...parseArchiveLedger(ledger).values()].map(r=>{
  const d=reviewed.get(r.id.toLowerCase());
  return {...r,scopeStatus:d?.scopeStatus??"PENDING",scopeReview:d?.review??"UNREVIEWED",scopeReason:d?.scopeStatus==="EXCLUDED"?"不符合共同早期經律核心範圍，歷史保存。":d?"已列待核對；尚非合格共同命題。":"未逐項裁決，預設不公開。",publicUse:"ARCHIVE_BOOKMARK_ONLY"};
 });
 return {core,legacyClaims,legacyEvidence,coverage};
}

// Validate the whole rendered CORE card, not merely its ID or headline.
// Rendered source lists must be the exact source records linked to that claim.
function validateCoreResearchCards(research,registry){
 const expected=new Map(registry.claims.map(c=>[c.id.toLowerCase(),renderQualifiedClaim(c,registry.evidence)]));
 const found=[...research.matchAll(/<article class="card-box" data-scope="CORE" id="([^"]+)">[\s\S]*?<\/article>/g)];
 need(found.length===expected.size&&new Set(found.map(m=>m[1])).size===expected.size,"R9_CORE_CARD_COVERAGE");
 for(const m of found)need(expected.get(m[1])===m[0],"R9_CORE_CARD_CONTENT "+m[1]);
 return found.map(m=>m[1]);
}

function buildIntegratedMigration(args){
 const s01=buildFourSection(args),s02=buildS02Migration(args),s05=buildS05Migration(args),s03=buildTeacherSection(args),other=buildFirstAndMeritSections(args),s04=buildKalamaSection(args),velama=buildVelamaSection(args),everyday=buildEverydaySections(args),continuation=buildContinuation(args),vinaya=buildVinayaSection(args),ten=buildTenDeeds(args),money=buildMoneySection(args),sima=buildSimaSection(args),quorum=buildQuorumSection(args),brahma=buildBrahmaSection(args),fruit=buildFruitSection(args),cases=buildMeritCases(args),practice=buildMeritPractice(args),truth=buildTruthSection(args),anatta=buildAnattaSection(args),dependent=buildDependentSection(args),eightfold=buildPathSection(args),mindfulness=buildMindfulnessSection(args),jhana=buildJhanaSection(args),invitation=buildInvitationSection(args),women=buildWomenSection(args),retreat=buildRetreatSection(args),admonition=buildAdmonitionSection(args),training=buildTrainingSection(args),lab=buildLabSection(args),six=buildSixDirections(args),copy=buildTransmissionSection(args),food=buildFoodSection(args),senseMiddle=buildSenseMiddleSection(args),council=buildCouncilDesk(args),patience=buildPatienceWorkshop(args),quest=buildQuestTrail(args),arrows=buildTwoArrowsSection(),eightThoughts=buildEightThoughts(),leaks=buildLeaksWorkbench();
 const body=(html,id)=>{const begin=html.indexOf('<section id="'+id+'"');const end=html.lastIndexOf("</main>");need(begin>=0&&end>begin,"INTEGRATED_SECTION "+id);return html.slice(begin,end)};
 const convert=(source,id,key)=>{
   const lines=source.split("\n"),kept=lines.filter(l=>!l.includes('$("#r9-theme")')&&!l.includes('allNodes("[data-r9-font]")')&&!l.includes('document.documentElement.classList.add("enhanced")'));
   need(lines.length-kept.length===3,"INTEGRATED_SHARED_CONTROLS "+key);
   const old='const $=s=>document.querySelector(s),allNodes=s=>[...document.querySelectorAll(s)];';
   need(kept.join("\n").includes(old),"INTEGRATED_SELECTOR "+key);
   return kept.join("\n").replace(old,'const root=document.getElementById("'+id+'");if(!root)return;const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];').replaceAll("r9-completion","r9-completion-"+key);
 };
 const scripts=[s01.script,convert(s02["s02.js"],"drum","s02"),onceReplace(s03.script,'const root=document.getElementById("teacher");','const root=document.getElementById("teacher");if(!root)return;'),s04.script,convert(s05["s05.js"],"rahula","s05"),other.script,velama.script,everyday.script,continuation.script,vinaya.script,ten.script,money.script,sima.script,quorum.script,brahma.script,fruit.script,cases.script,practice.script,truth.script,anatta.script,dependent.script,eightfold.script,mindfulness.script,jhana.script,invitation.script,women.script,retreat.script,admonition.script,training.script,lab.script,six.script,copy.script,food.script,senseMiddle.script,council.script,patience.script,quest.script,arrows.script,eightThoughts.script,leaks.script];
 const controls='<div class="controls js-only" role="group" aria-label="閱讀設定"><button id="r9-theme" type="button" aria-pressed="false">淺色主題</button><button type="button" data-r9-font="20" aria-label="字級 20 像素" aria-pressed="true">20px</button><button type="button" data-r9-font="24" aria-label="字級 24 像素" aria-pressed="false">24px</button><button type="button" data-r9-font="28" aria-label="字級 28 像素" aria-pressed="false">28px</button></div>';
 const nav=buildScopedNavigation([{"href":"./index.html#other-stories","label":"第一篇・故事"},{"href":"./index.html#arrow-story","label":"毒箭"},{"href":"./index.html#raft-story","label":"蛇筏"},{"href":"./index.html#footprints","label":"象跡"},{"href":"./index.html#elephant","label":"摸象"},{"href":"./index.html#salt","label":"鹽喻"},{"href":"./index.html#four","label":"四類與反例"},{"href":"./index.html#seven","label":"人生七問"},{"href":"./index.html#angulimala","label":"指鬘停步"},{"href":"./index.html#ten","label":"十善業"},{"href":"./index.html#brahma-net","label":"先後與因果"},{"href":"./index.html#path","label":"國王的難題"},{"href":"./merit.html#metta","label":"慈心"},{"href":"./merit.html#robe","label":"贈衣"},{"href":"./merit.html#monopoly","label":"不壟斷布施"},{"href":"./merit.html#ancestors","label":"亡者布施"},{"href":"./merit.html#king","label":"國王兩問"},{"href":"./merit.html#myths","label":"病痛、意向與布施"},{"href":"./merit.html#practice","label":"日常修福與法施"},{"href":"./merit.html#story","label":"第二篇・隨藍"},{"href":"./merit.html#worship","label":"花供養"},{"href":"./history.html#four","label":"第三篇・查驗"},{"href":"./history.html#drum","label":"古鼓"},{"href":"./history.html#teacher","label":"導師"},{"href":"./history.html#kalama","label":"伽藍"},{"href":"./history.html#rahula","label":"羅睺羅"},{"href":"./history.html#eight-thoughts","label":"大人八念"},{"href":"./history.html#transmission","label":"異文保存"},{"href":"./history.html#council-desk","label":"結集案卷"},{"href":"./history.html#four-truths","label":"四諦三轉"},{"href":"./history.html#five-aggregates","label":"五面觀察窗"},{"href":"./history.html#dependent-origination","label":"緣起十二扇窗"},{"href":"./history.html#eightfold-path","label":"八正道與群組訊息"},{"href":"./history.html#mindfulness-four","label":"四念住觀察窗"},{"href":"./history.html#jhana-similes","label":"四禪譬喻"},{"href":"./history.html#branches","label":"共同律制"},{"href":"./history.html#vinaya-retreat-comparison","label":"安居聯繫"},{"href":"./history.html#vinaya-admonition-comparison","label":"半月教誡"},{"href":"./history.html#vinaya-training-comparison","label":"學戒與授具"},{"href":"./history.html#vinaya-invitation-comparison","label":"安居後自恣"},{"href":"./history.html#women","label":"婆蹉六問"},{"href":"./history.html#china","label":"善生六方禮"},{"href":"./history.html#food-table","label":"供餐查證"},{"href":"./history.html#sense-middle","label":"六扇窗與正見"},{"href":"./history.html#patience-workshop","label":"鋸喻與回信工作室"},{"href":"./history.html#quest-trail","label":"聖求與兩位老師"},{"href":"./history.html#two-arrows","label":"兩箭與三種感受"},{"href":"./history.html#leaks-workbench","label":"七種斷漏方法"},{"href":"./history.html#lab","label":"查證工作台"},{"href":"./history-research.html#four-authority","label":"原典研究"}]);
 const shell=(title,main,js=false)=>{const social=title.startsWith("第一篇｜")?"social-index.png":title.startsWith("第二篇｜")?"social-merit.png":title.startsWith("第三篇｜")?"social-history.png":title.startsWith("共同早期經律｜")?"social-history-research.png":null;need(social,"INTEGRATED_SOCIAL_PAGE");const firstId=main.match(/<section id="([^"]+)"/)?.[1];need(firstId,"NAV_READING_START");const entry={
  "social-index.png":["other-stories","有人說：「這是老師親口講的。」你會直接相信嗎？從一則故事開始，再追到不同傳本。","開始讀故事"],
  "social-merit.png":["story","同樣是送出食物，為什麼經文還談到用心與修行？先跟著隨藍的故事探索。","開始隨藍故事"],
  "social-history.png":["four","有人帶來一段自稱佛說的話。你能從哪裡查起？先試第一個查證案，再自行選主題。","開始第一個查證案"],
  "social-history-research.png":["library","想知道一段教法出自哪部經？從原典索引找經號、共同內容與各本差異。","開始查原典"]
 }[social];need(entry&&firstId===entry[0],"NAV_ENTRY_ROUTE "+firstId);return '<!DOCTYPE html>\n<html lang="zh-Hant-TW" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta property="og:image" content="'+social+'"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/history/history.css"><style id="r9-entrance-style">#r9-preview-note{padding:.35em .65em;margin:.4em 0 .6em}#r9-quick-nav a,#r9-topics nav a{display:inline-flex;align-items:center;min-height:48px;min-width:48px;overflow-wrap:anywhere}#r9-quick-nav{row-gap:4px}</style>'+'<script defer src="r9-history.js"></script></head><body data-r9-mode="'+(js?'stories':'research')+'"><a class="skip" href="#'+esc(firstId)+'">直接跳到第一段內容</a><main id="main"><div class="container"><p class="note" id="r9-preview-note">R9 內部驗收｜內容尚未完整，未發布。</p><h1 id="r9-page-start" tabindex="-1">'+esc(title)+'</h1><p class="story-lead" id="r9-page-intro">'+esc(entry[1])+'</p><p><a class="button" id="r9-start-reading" href="#'+esc(firstId)+'">'+esc(entry[2])+'</a></p>'+controls+nav+'</div>'+main+'<footer class="container"><p><a class="button secondary" id="r9-back-to-start" href="#r9-page-start">回到篇章入口與閱讀設定</a></p></footer></main></body></html>\n';};
 const mergedScript="("+installReadingSettings.toString()+")();\ndocument.documentElement.dataset.r9ReadingReady=\"true\";\nif(document.body.dataset.r9Mode===\"stories\"){\n"+scripts.join("\n")+"\ndocument.documentElement.dataset.r9Ready=\"true\";\n}else if(document.body.dataset.r9Mode===\"research\"){\n("+installScopedLibrarySearch.toString()+")();\n}\ndocument.documentElement.classList.add(\"enhanced\");\n";
 const story=s01.story+body(s02["history.html"],"drum").replaceAll("r9-completion","r9-completion-s02")+s03.story+s04.story+body(s05["history.html"],"rahula").replaceAll("r9-completion","r9-completion-s05")+eightThoughts.story+copy.story+council.story+vinaya.story.replace(/<\/div><\/section>$/,()=>truth.story+anatta.story+dependent.story+eightfold.story+mindfulness.story+jhana.story+money.story+sima.story +quorum.story +retreat.story+admonition.story+training.story+invitation.story+'</div></section>')  +six.story+food.story+senseMiddle.story+patience.story+quest.story+arrows.story+leaks.story+women.story+lab.story+'<section id="library" class="chapter theme-archive"><div class="container"><h2>回到原典</h2><p>從完整的共同命題索引查閱每項實際傳承、原典段落、版本異文與限制。</p><p><a id="history-library-door" class="button secondary" href="./history-research.html#library">開啟已遷移共同經律原典索引</a></p></div></section>';
 const research=s01.research+body(s02["history-research.html"],"drum-parallels")+s03.research+s04.research+body(s05["history-research.html"],"rahula-reflection")+eightThoughts.research+other.research+velama.research+everyday.research+continuation.research+vinaya.research+ten.research+money.research+sima.research+quorum.research+brahma.research+fruit.research+cases.research+practice.research+truth.research+anatta.research+dependent.research+eightfold.research+mindfulness.research+jhana.research+invitation.research+women.research+retreat.research+admonition.research+training.research+six.research+food.research+senseMiddle.research+copy.research+council.research+patience.research+quest.research+arrows.research+leaks.research+lab.research;
 const registry=projectR9Registries(args);
 const outputs={"index.html":shell("第一篇｜看見的不是全部",other.firstBody+everyday.first+continuation.index+ten.first+brahma.first+fruit.first+'<section id="kalama-story" class="chapter theme-storybook"><div class="container"><h2>每個老師都說自己是對的？</h2><p>'+esc(projectQualifiedClaim(K,KW).story)+'</p><p><a href="./history.html#kalama">操作社區物資分配</a> · <a href="./history-research.html#kalama-context">AN 3.65／MA 16 原典與異文</a></p></div></section>',true),"merit.html":shell("第二篇｜供養與實際修行",velama.story+everyday.merit+continuation.merit+other.meritBody+cases.merit+practice.merit,true),"history.html":shell("第三篇｜共同早期經律探索",story,true),"history-research.html":shell("共同早期經律｜原典對讀",buildScopedLibrary(research,registry.core)+research),"r9-history.js":mergedScript};
 buildLegacyDoors(outputs,{"index.html":args.indexHtml,"merit.html":args.meritHtml,"history.html":args.historyHtml,"history-research.html":args.historyResearchHtml},legacyDoorRoutes);
 buildLegacyResearchDoors(outputs,args.historyResearchHtml,registry);
 buildArchiveBookmarkDoors(outputs,args.historyResearchHtml,args.archive,registry);
 const urlReview=auditLegacyUrlIsolation(args.legacyUrls,outputs,args.scopePlan,args.claims,args.evidence);
 const relocated=urlReview.filter(r=>r.route==="RELATED_CORE_READING").length,archived=urlReview.filter(r=>r.route==="ARCHIVE_ONLY").length;
 outputs["history-research.html"]=onceReplace(outputs["history-research.html"],"舊連結清冊保存，不自動准入舊文獻。","舊網址清冊保留於版本紀錄。"+relocated+"筆有重新核對的精確早期原典閱讀入口（不等同舊翻譯、鏡像或整份證據卡）；"+archived+"筆舊網址僅保存，不自動恢復舊網址或原文；另有網站入口及分享圖定位，分享圖待新版驗收。請從共同原典索引查閱各命題及其獨立見證。");
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html"))){
  assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"INTEGRATED_DUPLICATE_IDS "+name);
  for(const m of html.matchAll(/href="(?:\.\/)?((?:index|merit|history|history-research)\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"INTEGRATED_BROKEN_LINK "+m[0]);}
 }
 need(!mergedScript.includes("localStorage")&&!mergedScript.includes("recordTicket(")&&!mergedScript.includes("心經")&&!mergedScript.includes("碑銘"),"INTEGRATED_UNREVIEWED_JS");
 return outputs;
}

export { projectR9Registries, validateCoreResearchCards, validateSourceArchive, projectQualifiedClaim, renderQualifiedClaim, renderArchiveReference, assertNoLegacyRestoration, runScopeMigrationChecks, buildS02Migration, buildS05Migration, buildIntegratedMigration, parseLegacyScopeDecisions, auditLegacyUrlIsolation, makeFourDeskModel, deskCases };
