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
  need(!texts.has(w.textKey),"SCOPE_SAME_TEXT "+id);texts.add(w.textKey);transmissions.add(w.transmissionKey);
  sources.push({id:w.id,title:w.title,transmission:w.transmissionLabel,language:w.language,locator:w.locator,version:w.version,url:w.url,rights:w.rights,support:w.support,independence:w.independence});
 }
 need(transmissions.size>=2,"SCOPE_SAME_TRANSMISSION");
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
    "transmissionKey": "sarvastivada-sa",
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
 need(h.includes("SN 20.7")&&h.includes("第1258經")&&h.includes("木楔")&&h.includes("牛皮"),"SCOPE_PILOT_MISSING");assertNoLegacyRestoration(h);
 const notice=renderArchiveReference("src-hist-l0426",a);need(notice.includes('id="src-hist-l0426"')&&!notice.includes("Nattier")&&!notice.includes("心經"),"ARCHIVE_NOTICE_LEAK");assertNoLegacyRestoration(notice);
 need(!renderQualifiedClaim({...pilot,rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_CLAIM_FIELD_LEAK");
 need(!renderQualifiedClaim(pilot,[{...witnesses[0],rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses[1]]).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_WITNESS_FIELD_LEAK");
 for(const status of ["PENDING","EXCLUDED",undefined])expectReject(()=>projectQualifiedClaim({...pilot,scopeStatus:status},witnesses),"SCOPE_NOT_CORE");
 expectReject(()=>projectQualifiedClaim({...pilot,witnessIds:[witnesses[0].id]},witnesses),"SCOPE_WITNESS_IDS");
 const withSecond=(fields)=>[witnesses[0],{...witnesses[1],...fields}];
 for(const [fields,code] of [[{transmissionKey:witnesses[0].transmissionKey},"SCOPE_SAME_TRANSMISSION"],[{textKey:witnesses[0].textKey},"SCOPE_SAME_TEXT"],[{sourceKind:"COMMENTARY"},"SCOPE_SOURCE_KIND"],[{sourceQualification:"LATE_TEXT"},"SCOPE_SOURCE_KIND"],[{access:"CATALOG_ONLY"},"SCOPE_PRIMARY_NOT_READ"],[{supportedClaimIds:["C14-007"]},"SCOPE_WRONG_PROPOSITION"],[{locator:""},"SCOPE_WITNESS_FIELD"]])expectReject(()=>projectQualifiedClaim(pilot,withSecond(fields)),code);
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

export { validateSourceArchive, projectQualifiedClaim, renderQualifiedClaim, renderArchiveReference, assertNoLegacyRestoration, runScopeMigrationChecks };
