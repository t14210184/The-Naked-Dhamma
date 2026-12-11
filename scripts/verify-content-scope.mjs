// R9.0 transition only. Replace with tested claim-level scope admission after P0-B/C.
// Not a semantic verifier or a security boundary. Never rebase the freeze to hide changes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, lstatSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, linkSync, renameSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { Script } from 'node:vm';
import { assertStoryScopeIsolation, projectR9Registries, validateCoreResearchCards, runScopeMigrationChecks, validateSourceArchive, buildS02Migration, buildS05Migration, buildIntegratedMigration, parseLegacyScopeDecisions, auditLegacyUrlIsolation, makeFourDeskModel, deskCases } from './scope-admission.mjs';
import { CLAIMS as STORED_CLAIMS } from './data/claims-registry.mjs';
import { EVIDENCE_ITEMS as STORED_EVIDENCE } from './data/evidence-registry.mjs';
// Historical fields remain usable for archive mapping and all original negative tests.
function stripScope(r){const {scopeStatus,scopeReason,scopeReview,publicUse,relatedCoreIds,...original}=r;return original}
const CLAIMS=STORED_CLAIMS.map(stripScope), EVIDENCE_ITEMS=STORED_EVIDENCE.map(stripScope);


const FROZEN = Object.freeze({
  "docs/HISTORY_ILLUSTRATIONS_RIGHTS.tsv": "036dd6e761f626a84b04867e93ccc5366ec04d2e",
  "docs/HISTORY_IMAGES_RIGHTS.tsv": "54d191df60f988a518e546a32c9907aefadf40d8",
  "index.html": "871604a66844bfa54a6d67225e3d3db005895ac1",
  "merit.html": "db31d6d93746736f778ece7f43662a73bc086303",
  "history.html": "99b3d239dff70fc9e999ceae24bb6c3e7566c1fb",
  "history-research.html": "f7ab41720130974975d699d925bbd561d7b36ec8",
  "inputs/research-corpus.json": "4785372a1a636e2ec4e95013b03c81599d57e084",
  "docs/HISTORY_COVERAGE.tsv": "5ae68c8035a170a5db4b38f061b9e88aa87b956f",
  "docs/HISTORY_LEGACY_URLS.tsv": "c5d9f99194deacd3c498d113325567b08b311fb1",
  "docs/SOURCE_INDEX.md": "7f22b7d03816b192ca1dfdd6a96444fe433aaca9",
  "scripts/build-history.mjs": "210b91d7f43e747f9b8087b94974ac9145487c2f",
  "scripts/prepare-site.mjs": "9a1ecac5d7b1430572b5937bc8036416a7c0d4f1",
  "assets/history/history.js": "5d1f5c549aeb13fa5cf7cf8ff1abc0aa730d27f2",
  "assets/history/research.js": "32db86f65f5bd8e02574e8e8f4ea7c515aae9cd4",
  "assets/history/history.css": "7987ab231bd64469f3452b84fd2ddaac16ae7fb2",
  "scripts/data/asia-map-data.mjs": "e7e132885c9acdc4cba2e8ebfa53881787514429",
  "scripts/data/claims-registry.mjs": "cbcc333c929ebe1b6905827df6a1748577e3b55b",
  "scripts/data/evidence-registry.mjs": "d39e07a2e496d54d2df70a2cd76a339746e10a15",
  "scripts/data/parallel-alignments.mjs": "c3ba68df3c77a63db305304318d86fba949be0d9",
  "scripts/data/source-restoration.mjs": "a3d026f275fa320e3fd537d6446e5abacfd7dff6",
  "scripts/data/stations-act1.mjs": "a1f620d925b4572755b4e061df70845dd203cfb2",
  "scripts/data/stations-act2.mjs": "00da2cce36ca8051ff97de123c8f6f4783af9bc7",
  "scripts/data/stations-act3.mjs": "b8ce05eb6502ba4e8ebdca4e8f683636f8438e43",
  "scripts/data/stations-act4.mjs": "615972bd7c91f09e6a73f115b9da2cafbff09cb8"
});
// Keep exact original freeze hashes, not a moving baseline. Migrated files'
// original bytes are read only from the historical Git objects.
const MIGRATED=new Set(["index.html","merit.html","history.html","history-research.html","docs/HISTORY_COVERAGE.tsv","scripts/data/claims-registry.mjs","scripts/data/evidence-registry.mjs","scripts/build-history.mjs","scripts/prepare-site.mjs"]);
const MIGRATED_CORE_IDS = Object.freeze( [
    "c00-001-r9-01",
    "c00-002-r9-01",
    "c00-003-r9-01",
    "c00-004-r9-01",
    "c00-005-r9-01",
    "c00-006-r9-01",
    "c00-007-r9-01",
    "c00-008-r9-01",
    "c00-009-r9-01",
    "c00-010-r9-01",
    "c00-011-r9-01",
    "c00-012-r9-01",
    "c00-013-r9-01",
    "c00-014-r9-01",
    "c00-015-r9-01",
    "c00-016-r9-01",
    "c00-017-r9-01",
    "c00-018-r9-01",
    "c00-019-r9-01",
    "c00-020-r9-01",
    "c00-021-r9-01",
    "c00-022-r9-01",
    "c00-023-r9-01",
    "c00-024-r9-01",
    "c01-001-r9-01",
    "c02-001-r9-01",
    "c03-001-r9-01",
    "c04-001-r9-01",
    "c05-001-r9-01",
    "c06-002-r9-01",
    "c10-003-r9-01",
    "c10-003-r9-02",
    "c11-002-r9-01",
    "c11-002-r9-02",
    "c11-002-r9-03",
    "c11-003-r9-01",
    "c11-003-r9-02",
    "c11-004-r9-01",
    "c11-006-r9-01",
    "c11-008-r9-01",
    "c11-009-r9-01",
    "c11-010-r9-01",
    "c11-011-r9-01",
    "c11-014-r9-01",
    "c11-015-r9-01",
    "c11-016-r9-01",
    "c11-017-r9-01",
    "c13-004-r9-01",
    "c13-004-r9-02",
    "c13-005-r9-01",
    "c13-003-r9-01",
    "c15-001-r9-01",
    "c15-002-r9-01",
    "c20-003-r9-01"
  ]);

// Preserve migrated identities without imposing a cap on subsequent admission.
// Additional claims still require registry qualification, component ownership and exact rendering.
function expectedAdmittedCoreIds(core){
 const ids=core.claims.map(c=>c.id.toLowerCase()).sort();
 assert.equal(new Set(ids).size,ids.length,"R9 duplicate admitted claim identities");
 assert.ok(MIGRATED_CORE_IDS.every(id=>ids.includes(id)),"R9 migrated CORE identity missing");
 assert.ok(core.claims.every(c=>c.publicUse==='CORE_STORY_AND_RESEARCH'&&c.scopeStatus==='CORE'));
 assert.ok(core.evidence.every(w=>w.publicUse==='CORE_WITNESS_ONLY'&&w.scopeStatus==='CORE'));
 const witnesses=core.evidence.map(w=>w.id);
 assert.equal(new Set(witnesses).size,witnesses.length,"R9 duplicate admitted witness identities");
 assert.ok(witnesses.length>=162,"R9 migrated witness coverage below baseline");
 return ids;
}

function checkAdmittedCoreCoverage(html,core){
 const expected=expectedAdmittedCoreIds(core);
 assert.deepEqual(validateCoreResearchCards(html,core).sort(),expected,"R9 exact admitted card coverage");
 const actual=[...html.matchAll(/<article\b[^>]*\bdata-scope="CORE"[^>]*\bid="([^"]+)"[^>]*>/g)].map(m=>m[1]).sort();
 assert.deepEqual(actual,expected,"R9 generated admitted claim identities");
 return expected;
}

function checkSuccessorInventoryFixture(core){
 const baseline=expectedAdmittedCoreIds(core);
 // Synthetic inventory-only fixture; this test admits no source claim.
 let n=999999;
 while(baseline.includes("c00-"+n+"-r9-01"))n++;
 const extra={id:"C00-"+n+"-R9-01",publicUse:"CORE_STORY_AND_RESEARCH",scopeStatus:"CORE"};
 const extraWitness={...core.evidence[0],id:"__inventory_fixture__"};
 const extended={claims:[...core.claims,extra],evidence:[...core.evidence,extraWitness]};
 assert.deepEqual(expectedAdmittedCoreIds(extended),[...baseline,extra.id.toLowerCase()].sort());
 assert.throws(()=>expectedAdmittedCoreIds({...extended,claims:extended.claims.filter(c=>c.id.toLowerCase()!==MIGRATED_CORE_IDS[0])}),/migrated CORE identity missing/);
 assert.throws(()=>expectedAdmittedCoreIds({...extended,claims:[...extended.claims,extra]}),/duplicate admitted claim identities/);
 assert.throws(()=>expectedAdmittedCoreIds({...extended,claims:[...core.claims,{...extra,scopeStatus:"PENDING"}]}));
 assert.throws(()=>expectedAdmittedCoreIds({...core,evidence:[...core.evidence,core.evidence[0]]}),/duplicate admitted witness identities/);
 assert.throws(()=>expectedAdmittedCoreIds({...core,evidence:core.evidence.slice(0,161)}),/migrated witness coverage below baseline/);
}

const originalCache=new Map();
function originalBytes(path){
 assert.ok(Object.hasOwn(FROZEN,path),"unknown archived file "+path);
 if(!originalCache.has(path)){
  let bytes;
  try{bytes=execFileSync("git",["cat-file","blob",FROZEN[path]],{maxBuffer:20*1024*1024})}catch(e){throw Error("R9 exact historical blob unavailable: "+path+"; fetch full Git history", {cause:e})}
  assert.equal(gitBlob(bytes),FROZEN[path],"R9 original archive integrity "+path);
  originalCache.set(path,bytes);
 }
 return originalCache.get(path);
}
const originalText=path=>originalBytes(path).toString("utf8");
const expectedModules = Object.keys(FROZEN).filter(p=>p.startsWith('scripts/data/')).map(p=>p.slice('scripts/data/'.length)).sort();
const docs = {
  'CONSTITUTION.md': ['最高內容憲法', '共同早期經律的強制入選門檻', '排除規則', '第七條'],
  'AGENTS.md': ['CONSTITUTION.md','docs/CONSTRUCTION_R9.md','Issue #11'],
  'README.md': ['CONSTITUTION.md','docs/CONSTRUCTION_R9.md'],
  'docs/CONSTRUCTION_R9.md': ['SCOPE_TRANSITION','P0-B','P0-C','EXCLUDED'],
  'docs/WORK_PROGRESS.md': ['CONSTITUTION.md','CONSTRUCTION_R9.md'],
  'docs/EVIDENCE_STANDARD.md': ['CONSTITUTION.md'],
  'docs/HISTORY_REDESIGN.md': ['CONSTITUTION.md','CONSTRUCTION_R9.md']
};
function gitBlob(bytes) {
  return createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex');
}
function readScopePhase(plan){
 const matches=[...plan.matchAll(/^狀態：([A-Z_]+)。/gm)];
 assert.equal(matches.length,1,"R9 scope plan must have exactly one authoritative phase");
 const phase=matches[0][1];
 assert.ok(["SCOPE_TRANSITION","CANDIDATE_ACCEPTANCE"].includes(phase),"R9 unknown scope phase "+phase);
 return phase;
}
function check({hash,read,modules,release=false,candidate=false}) {
  for (const [path,required] of Object.entries(docs)) {
    const content=read(path);
    for (const marker of required) assert.ok(content.includes(marker),'Missing R9 governance marker: '+path+' / '+marker);
  }
  for (const [path,sha] of Object.entries(FROZEN)) assert.equal(hash(path),sha,'R9 transition: frozen content changed: '+path);
  assert.deepEqual([...modules].sort(),expectedModules,'R9 transition: unreviewed data module added or removed');
  const phase=readScopePhase(read('docs/CONSTRUCTION_R9.md'));
  assert.ok(!release,'R9 no candidate or production release through --release; production retains the existing Human Gate');
  if(candidate)assert.equal(phase,"CANDIDATE_ACCEPTANCE","R9 SCOPE_TRANSITION: candidate scope release remains locked until P0-C exit");
  return phase;
}
function selfTest() {
  const good={hash:p=>FROZEN[p],read:p=>docs[p].join('\n')+(p==='docs/CONSTRUCTION_R9.md'?'\n狀態：SCOPE_TRANSITION。':''),modules:expectedModules};
  check(good);
  assert.throws(()=>check({...good,hash:p=>p==='history.html'?'changed':FROZEN[p]}),/frozen content changed/);
  assert.throws(()=>check({...good,hash:p=>p==='docs/HISTORY_COVERAGE.tsv'?'changed':FROZEN[p]}),/frozen content changed/);
  assert.throws(()=>check({...good,modules:[...expectedModules,'later-text.mjs']}),/unreviewed data module/);
  assert.throws(()=>check({...good,read:p=>p==='AGENTS.md'?'missing':good.read(p)}),/Missing R9 governance marker/);
  assert.throws(()=>check({...good,release:true}),/no candidate or production release/);
  assert.throws(()=>check({...good,candidate:true}),/candidate scope release remains locked/);
  const ready={...good,read:p=>good.read(p).replace('狀態：SCOPE_TRANSITION。','狀態：CANDIDATE_ACCEPTANCE。')};
  assert.equal(check({...ready,candidate:true}),"CANDIDATE_ACCEPTANCE");
  assert.throws(()=>check({...ready,release:true}),/no candidate or production release/);
  assert.throws(()=>check({...ready,hash:p=>p==='history.html'?'changed':FROZEN[p],candidate:true}),/frozen content changed/);
  assert.throws(()=>readScopePhase("狀態：SCOPE_TRANSITION。\n狀態：CANDIDATE_ACCEPTANCE。"),/exactly one/);
  assert.throws(()=>readScopePhase("狀態：UNKNOWN。"),/unknown scope phase/);
  assert.equal(gitBlob(Buffer.from('')), 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
  console.log('R9 scope gate self-test: transition and successor phase, archive protection and production refusal passed.');
}
selfTest();
selfTestScopedPackageTree();
selfTestScopedPackageReceipt();
selfTestScopedCandidateManifest();
selfTestScopedCandidateFinalization();
if (!process.argv.includes('--self-test')) {
  check({hash:p=>gitBlob(MIGRATED.has(p)?originalBytes(p):readFileSync(p)),read:p=>readFileSync(p,'utf8'),modules:readdirSync('scripts/data'),release:process.argv.includes('--release'),candidate:process.argv.includes('--candidate-package')});
  const migration = runScopeMigrationChecks(JSON.parse(readFileSync('inputs/research-corpus.json','utf8')), originalText('docs/HISTORY_COVERAGE.tsv'), CLAIMS, EVIDENCE_ITEMS);
  console.log('R9 migration component checks: '+JSON.stringify(migration));
  await validatePersistedScopeAndEntries({write:process.argv.includes("--write-r9-entries")});
  console.log('R9 persisted registry and scoped entry migration verified; phase-specific candidate gate, full product CI and independent acceptance still apply.');
}

async function verifyS02Staging(){
  const { mkdirSync, writeFileSync, copyFileSync } = await import("node:fs");
  const { resolve, dirname } = await import("node:path");
  const { pathToFileURL } = await import("node:url");
  const { chromium } = await import("playwright");
  const corpus=JSON.parse(readFileSync("inputs/research-corpus.json","utf8")),ledger=originalText("docs/HISTORY_COVERAGE.tsv");
  const archive=validateSourceArchive(corpus,ledger,CLAIMS,EVIDENCE_ITEMS);
  const args={historyHtml:originalText("history.html"),historyJs:readFileSync("assets/history/history.js","utf8"),claims:CLAIMS,evidence:EVIDENCE_ITEMS,archive,ledger};
  const outputs=buildS02Migration(args);
  const poison=buildS02Migration({...args,claims:CLAIMS.map(c=>({...c,plain:"EXCLUDED_LEGACY_BODY"})),evidence:EVIDENCE_ITEMS.map(e=>({...e,title:"EXCLUDED_LEGACY_CARD",summary:"EXCLUDED_LEGACY_BODY"}))});
  assert.deepEqual(poison,outputs,"unreviewed legacy card text must never be rendered");
  assert.throws(()=>buildS02Migration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E05")}),/S02_REAL_EVIDENCE_ROUTE/);
  assert.throws(()=>buildS02Migration({...args,historyHtml:args.historyHtml.replace('id="patch"','id="wrong-patch"')}),/S02_EXISTING_ART_AND_CONTROLS/);
  const root=resolve("qa-screenshots/r9-s02");
  mkdirSync(root,{recursive:true});
  for(const [name,content] of Object.entries(outputs))writeFileSync(resolve(root,name),content);
  for(const rel of ["assets/history/history.css","assets/history/illustrations/s02-workshop.webp"]){const to=resolve(root,rel);mkdirSync(dirname(to),{recursive:true});copyFileSync(rel,to);}
  const browser=await chromium.launch({headless:true});
  try{
    const url=pathToFileURL(resolve(root,"history.html")).href;
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];page.on("pageerror",e=>errors.push(String(e)));
    await page.goto(url);
    await page.locator("#patch").waitFor({state:"visible"});
    await page.locator("img.stage-art").evaluate(img=>img.decode());
    assert.equal(await page.locator("#s02-compare").isDisabled(),true);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    for(let i=0;i<5;i++)await page.locator("#patch").click();
    assert.equal(await page.locator(".drum-patch.visible").count(),5);
    assert.equal(await page.locator("#patch").isDisabled(),true);
    await page.locator("#unpatch").click();
    assert.equal(await page.locator(".drum-patch.visible").count(),4);
    assert.equal(await page.locator("#patch").isDisabled(),false);
    await page.locator("#mode-han").click();
    await page.locator("#patch").click();
    assert.equal(await page.locator("#leather").getAttribute("opacity"),"1");
    assert.equal(await page.locator("#s02-compare").isDisabled(),true);
    await page.locator("#patch").click();
    assert.equal(await page.locator("#leather-peel").getAttribute("opacity"),"1");
    await page.locator("#s02-compare").click();
    assert.equal(await page.locator("#s02-repair").isVisible(),true);
    assert.equal(await page.locator("#s02-repair-submit").isDisabled(),true);
    await page.locator("#s02-repair-0").selectOption("han");
    assert.equal(await page.locator("#s02-repair-submit").isDisabled(),true);
    await page.locator("#s02-repair-1").selectOption("pali");
    await page.locator("#s02-repair-2").selectOption("rate");
    await page.locator("#s02-repair-submit").click();
    assert.match(await page.locator("#s02-repair-feedback").textContent(),/0／3/);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    await page.locator("#unpatch").click();
    assert.equal(await page.locator("#s02-repair").isVisible(),false);
    await page.locator("#patch").click();await page.locator("#s02-compare").click();
    assert.equal(await page.locator("#s02-repair-0").inputValue(),"");
    await page.locator("#s02-repair-0").selectOption("pali");
    await page.locator("#s02-repair-1").selectOption("han");
    await page.locator("#s02-repair-2").selectOption("all");
    await page.locator("#s02-repair-submit").click();
    assert.match(await page.locator("#s02-repair-feedback").textContent(),/2／3/);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    await page.locator("#s02-repair-2").selectOption("bounded");
    await page.locator("#s02-repair-submit").click();
    assert.match(await page.locator("#s02-repair-feedback").textContent(),/3／3/);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"true");
    // Revisiting a comparison must preserve its completed evidence record.
    await page.locator("#s02-compare").click();
    assert.equal(await page.locator("#s02-repair-0").inputValue(),"pali");
    assert.match(await page.locator("#s02-repair-feedback").textContent(),/3／3/);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"true");
    // An actual edit clears all previous verdicts and requires rechecking.
    await page.locator("#s02-repair-0").selectOption("han");
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    assert.equal(await page.locator("#s02-repair-1-result").textContent(),"");
    await page.locator("#s02-repair-submit").click();
    assert.match(await page.locator("#s02-repair-feedback").textContent(),/2／3/);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    await page.locator("#s02-repair-0").selectOption("pali");
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    await page.locator("#s02-repair-submit").click();
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"true");
    await page.locator("#s02-repair-0").selectOption("");
    assert.equal(await page.locator("#s02-repair-submit").isDisabled(),true);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    await page.locator("#s02-repair-0").selectOption("pali");
    await page.locator("#s02-repair-submit").click();
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"true");
    const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
    assert.equal(await overflow(),false,"390px mobile horizontal overflow");
    await page.screenshot({path:resolve(root,"mobile-dark.png"),fullPage:true});
    await page.locator("#r9-theme").click();assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await page.locator('[data-r9-font="28"]').click();
    assert.equal(await page.locator("html").getAttribute("data-font-scale"),"large");
    assert.equal(await overflow(),false,"390px large text horizontal overflow");
    await page.screenshot({path:resolve(root,"mobile-light-large.png"),fullPage:true});
    await page.locator("#reset-drum").click();
    assert.equal(await page.locator("#leather").getAttribute("opacity"),"0");
    assert.equal(await page.locator("#s02-compare").isDisabled(),true);
    assert.equal(await page.locator("#r9-completion").getAttribute("data-completed"),"false");
    await page.locator("#s-drum a").click();
    assert.match(page.url(),/history-research\.html#drum-parallels$/);
    assert.equal(await page.locator('[data-scope="CORE"]').count(),1);
    assert.equal(await page.locator("[data-archive-reference]").count(),12);
    assert.equal(await page.locator("[data-input-unit], [data-field-row], [data-evidence-card]").count(),0);
    await page.locator('a[href="./history.html#drum"]').click();
    assert.match(page.url(),/history\.html#drum$/);
    assert.deepEqual(errors,[],"runtime errors");
    await page.close();
    const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
    const reader=await nojs.newPage();await reader.goto(url);
    assert.equal(await reader.locator("#patch").isVisible(),false);
    assert.equal(await reader.locator(".story-narrative").isVisible(),true);
    assert.equal(await reader.locator(".story-takeaway").isVisible(),true);
    await reader.locator("#s-drum a").click();
    assert.equal(await reader.locator('[data-scope="CORE"]').isVisible(),true);
    await nojs.close();
  }finally{await browser.close()}
  console.log("R9_S02_STAGING_PASS: existing illustration/interaction, scoped story, research route, negative repair, mobile themes and no-JS; NOT full site migration or release.");
}

if (process.argv.includes('--stage-s02') && !process.argv.includes('--self-test')) await verifyS02Staging();


async function verifyS05Staging(){
 const {mkdirSync,writeFileSync,copyFileSync}=await import("node:fs");
 const {resolve,dirname}=await import("node:path");
 const {pathToFileURL}=await import("node:url");
 const {chromium}=await import("playwright");
 const corpus=JSON.parse(readFileSync("inputs/research-corpus.json","utf8")),ledger=originalText("docs/HISTORY_COVERAGE.tsv");
 const archive=validateSourceArchive(corpus,ledger,CLAIMS,EVIDENCE_ITEMS);
 const args={historyHtml:originalText("history.html"),historyJs:readFileSync("assets/history/history.js","utf8"),claims:CLAIMS,evidence:EVIDENCE_ITEMS,archive,ledger};
 const outputs=buildS05Migration(args);
 assert.deepEqual(buildS05Migration({...args,claims:CLAIMS.map(c=>({...c,plain:"EXCLUDED_LEGACY_BODY"})),evidence:EVIDENCE_ITEMS.map(e=>({...e,title:"EXCLUDED_LEGACY_CARD",summary:"EXCLUDED_LEGACY_BODY"}))}),outputs);
 assert.throws(()=>buildS05Migration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E08B")}),/S05_REAL_EVIDENCE_ROUTE/);
 assert.throws(()=>buildS05Migration({...args,historyHtml:args.historyHtml.replace('id="basin-bowl"','id="wrong"')}),/S05_EXISTING_ART_AND_CONTROLS/);
 const root=resolve("qa-screenshots/r9-s05");mkdirSync(root,{recursive:true});
 for(const [name,content] of Object.entries(outputs))writeFileSync(resolve(root,name),content);
 for(const rel of ["assets/history/history.css",...["s05-rahula-courtyard.webp","s05-elephant-king.webp","s05-mirror-triptych.webp"].map(n=>"assets/history/illustrations/"+n)]){const to=resolve(root,rel);mkdirSync(dirname(to),{recursive:true});copyFileSync(rel,to);}
 const browser=await chromium.launch({headless:true});
 try{
  const url=pathToFileURL(resolve(root,"history.html")).href;
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto(url);
  const l=s=>page.locator(s),click=async s=>l(s).click();
  await l("#s05-story-send").waitFor({state:"visible"});
  const completed=()=>l("#r9-completion").getAttribute("data-completed");
  assert.equal(await completed(),"false");
  for(const img of await l("img.stage-art").all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());}
  assert.equal(await l("img.stage-art").count(),3);
  const step=async k=>click('[data-basin="'+k+'"]'), transform=()=>l("#basin-bowl").getAttribute("transform");
  await step("little");assert.equal(await l("#basin-water").getAttribute("height"),"28");
  await step("empty");assert.equal(await l("#basin-water").getAttribute("height"),"0");
  await step("flipped");assert.equal(await transform(),"rotate(180 150 108)");
  await step("upright");assert.equal(await transform(),"");
  await click("#s05-basin-vinaya");assert.equal(await l("#basin-water").getAttribute("height"),"86");
  await step("little");await step("empty");await step("flipped");assert.equal(await transform(),"rotate(50 150 108)");
  await step("upright");assert.equal(await transform(),"rotate(180 150 108)");assert.match(await l("#s05-basin-out").textContent(),/沒有最後翻仰/);
  await click("#s05-basin-sutta");assert.equal(await transform(),"");
  assert.equal(await completed(),"false");
  await click('[data-elstep="protect"]');assert.match(await l("#s05-el-out").textContent(),/動物行為學/);
  assert.match(await l("#s05-story-progress").textContent(),/事前預防尚未體驗；事後補救尚未體驗/);
  await l("#s05-story-hold").focus();await page.keyboard.press("Enter");assert.equal(await l("#s05-source-repair").isVisible(),false);
  assert.equal(await page.evaluate(()=>document.activeElement.id),"s05-story-status");
  assert.match(await l("#s05-story-progress").textContent(),/事前預防已體驗；事後補救尚未體驗/);
  await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.id),"s05-story-rewind");
  await page.keyboard.press("Enter");assert.equal(await page.evaluate(()=>document.activeElement.id),"s05-story-status");
  await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.id),"s05-story-hold");
  await click("#s05-story-send");await click("#s05-story-continue");await click("#s05-story-deny");
  assert.equal(await l("#s05-source-repair").isVisible(),false);assert.equal(await completed(),"false");
  await click("#s05-story-rewind");await click("#s05-story-send");await click("#s05-story-stop");await click("#s05-story-apologize");
  assert.equal(await l("#s05-source-repair").isVisible(),true);assert.equal(await l("#s05-source-repair-submit").isDisabled(),true);
  const choose=async values=>{for(let i=0;i<values.length;i++)await l("#s05-source-repair-"+i).selectOption(values[i]);};
  await choose(["finish","erase","ignore","guarantee"]);await click("#s05-source-repair-submit");
  assert.match(await l("#s05-source-repair-feedback").textContent(),/0／4/);assert.equal(await completed(),"false");
  await choose(["stop","disclose","mind","cultivate"]);await click("#s05-source-repair-submit");assert.equal(await completed(),"true");
  assert.match(await l("#s05-story-progress").textContent(),/事前預防已體驗；事後補救已體驗/);
  assert.match(await l("#s05-story-status").textContent(),/兩條生活路線與四張原典展牌都已完成/);
  await l("#s05-source-repair-0").selectOption("finish");assert.equal(await completed(),"false");
  assert.match(await l("#s05-story-status").textContent(),/重新查驗四張展牌/);
  assert.equal(await l("#s05-source-repair-1-result").textContent(),"");
  await click("#s05-source-repair-submit");assert.match(await l("#s05-source-repair-feedback").textContent(),/3／4/);assert.equal(await completed(),"false");
  await choose(["stop","disclose","mind","cultivate"]);await click("#s05-source-repair-submit");assert.equal(await completed(),"true");
  const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  assert.equal(await overflow(),false,"390px mobile overflow");
  await page.screenshot({path:resolve(root,"mobile-dark.png"),fullPage:true});
  await click("#r9-theme");assert.equal(await l("html").getAttribute("data-theme"),"light");
  await click('[data-r9-font="28"]');assert.equal(await l("html").getAttribute("data-font-scale"),"large");
  assert.equal(await overflow(),false,"390px large text overflow");
  await page.screenshot({path:resolve(root,"mobile-light-large.png"),fullPage:true});
  await click("#s05-story-reset");assert.equal(await completed(),"false");assert.equal(await l("#s05-source-repair").isVisible(),false);
  assert.match(await l("#s05-story-progress").textContent(),/事前預防尚未體驗；事後補救尚未體驗/);
  assert.equal(await page.evaluate(()=>document.activeElement.id),"s05-story-status");
  await click("#s05-story-hold");assert.equal(await l("#s05-source-repair").isVisible(),false);
  await click("#s05-vinaya-witness > summary");await click("#s05-witness-start");
  assert.equal(await l("#s05-witness-repair").isVisible(),true);
  for(const [i,v] of ["variant","separate","bounded"].entries())await l("#s05-witness-repair-"+i).selectOption(v);
  await click("#s05-witness-repair-submit");assert.match(await l("#s05-witness-repair-feedback").textContent(),/3／3/);assert.equal(await completed(),"false");
  await click("#s-rahula a");assert.match(page.url(),/history-research\.html#rahula-reflection$/);
  assert.equal(await l('[data-scope="CORE"]').count(),1);assert.equal(await l("[data-archive-reference]").count(),20);assert.equal(await l("[data-input-unit], [data-field-row], [data-evidence-card]").count(),0);
  await click('a[href="./history.html#rahula"]');assert.match(page.url(),/history\.html#rahula$/);assert.deepEqual(errors,[]);
  await page.close();
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const reader=await nojs.newPage();await reader.goto(url);
  assert.equal(await reader.locator('[data-basin="little"]').isVisible(),false);assert.equal(await reader.locator(".story-narrative").isVisible(),true);assert.equal(await reader.locator(".story-takeaway").isVisible(),true);
  await reader.locator("#s-rahula a").click();assert.equal(await reader.locator('[data-scope="CORE"]').isVisible(),true);await nojs.close();
 }finally{await browser.close()}
 console.log("R9_S05_STAGING_PASS: three witnesses, two basin sequences, reversible story and source repair, scoped research, mobile themes and no-JS; NOT full site migration or release.");
}

if (process.argv.includes('--stage-s05') && !process.argv.includes('--self-test')) await verifyS05Staging();



const scopedSocial={"index.html":"social-index.png","merit.html":"social-merit.png","history.html":"social-history.png","history-research.html":"social-history-research.png"};
const scopedCss="assets/history/history.css";
const scopedArt=["act4-diorama.webp","s01-visitors.webp","s02-workshop.webp","s04-town-square.webp","s05-rahula-courtyard.webp","s05-elephant-king.webp","s05-mirror-triptych.webp"].map(n=>"assets/history/illustrations/"+n);
function planScopedAssets(outputs,css,ledger){
 const expectedEntries=[...Object.keys(scopedSocial),"r9-history.js"].sort();
 assert.deepEqual(Object.keys(outputs).sort(),expectedEntries,"R9 unexpected generated entries");
 const refs=new Set();
 for(const [name,body] of Object.entries(outputs)){
  for(const m of body.matchAll(/(?:^|[^a-zA-Z0-9_./-])(assets\/[a-zA-Z0-9_./-]+)/g))refs.add(m[1]);
  if(!name.endsWith(".html"))continue;
  // Generated-page resource contract, not a general-purpose HTML sanitizer.
  // Review every new metadata or stylesheet form before admitting it.
  const metadata=[...body.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]);
  assert.deepEqual(metadata,[
   '<meta charset="utf-8">',
   '<meta name="viewport" content="width=device-width, initial-scale=1">',
   '<meta name="robots" content="noindex,nofollow">',
   '<meta property="og:image" content="'+scopedSocial[name]+'">'
  ],"R9 unreviewed metadata or wrong social preview "+name);
  const stylesheets=[...body.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]);
  assert.deepEqual(stylesheets,['<link rel="stylesheet" href="'+scopedCss+'">'],"R9 unreviewed link resource "+name);
  assert.ok(!/<(?:object|base|image|use|frame|frameset|portal|track)\b/i.test(body),"R9 unreviewed resource element "+name);
  for(const m of body.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>|\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)){
   const value=m[1]??m[2]??m[3]??m[4];
   const error="R9 unreviewed inline stylesheet resource "+name;
   // Generated inline CSS uses no quoted strings, escapes, entities or comments.
   // Review any new CSS function/at-rule before permitting it.
   assert.ok(!/[&\\'"]|\/\*/.test(value)&&!/(?:url\s*\(|@import\b)/i.test(value),error);
   const functions=[...value.matchAll(/([a-z-]+)\s*\(/gi)].map(x=>x[1]);
   const atRules=[...value.matchAll(/@[a-z-]+/gi)].map(x=>x[0]);
   assert.ok(m[1]!==undefined?functions.every(f=>["var","env","max","not","media"].includes(f))&&atRules.every(a=>a==="@media"):!/[()@]/.test(value),error);
  }
  // Review the actual generated input and SVG forms, not only img/script.
  // No external SVG references or image inputs are admitted.
  const svgTags=new Set(["svg","rect","circle","text","g","path","ellipse","defs","linearGradient","stop","radialGradient","clipPath","title","desc"]);
  const svgAttrs=new Set(["aria-hidden","aria-label","aria-labelledby","class","clip-path","cx","cy","d","fill","fill-opacity","font-size","font-weight","height","id","offset","opacity","r","role","rx","ry","stop-color","stroke","stroke-dasharray","stroke-linecap","stroke-linejoin","stroke-opacity","stroke-width","style","text-anchor","transform","viewBox","width","x","x1","x2","xmlns","y","y1","y2"]);
  function attrsFor(tag,element,error){
   const attrs=[...tag.matchAll(/ ([a-zA-Z][a-zA-Z0-9-]*)(?:="([^"]*)")?/g)];
   assert.ok("<"+element+attrs.map(a=>a[0]).join("")+(tag.endsWith("/>")?"/>":">")===tag,error);
   assert.equal(new Set(attrs.map(a=>a[1])).size,attrs.length,error);
   return attrs;
  }
  // Navigation is not an embedded asset or a tracking endpoint. Admit only
  // the generated anchor shapes, including JS-populated source placeholders.
  // Source qualification of the destination remains the generator's responsibility.
  assert.ok(!/<(?:form|area|map)\b/i.test(body),"R9 unreviewed navigation element "+name);
  for(const m of body.matchAll(/<a\b[^>]*>/gi)){
   const error="R9 unreviewed navigation resource "+name;
   const attrs=attrsFor(m[0],"a",error);
   // A research-only source marker is admitted only in the exact generated
   // shape on the research page. No generic title/data-* relaxation.
   const researchMarker=attrs.some(a=>a[1]==="data-r9-research-link"||a[1]==="title");
   if(researchMarker){
    assert.equal(name,"history-research.html",error);
    assert.deepEqual(attrs.map(a=>a[1]),["data-r9-research-link","title","href"],error);
    assert.equal(attrs[0][2],"PENDING",error);
    assert.equal(attrs[1][2],"僅供研究對讀，不列入共同經律見證",error);
    assert.match(attrs[2][2],/^https:\/\/[^<>"\s]+$/,error);
   }else{
    assert.ok(attrs.every(a=>a[1]==="hidden"?a[2]===undefined:["id","class","href","data-story-witness","data-core-index"].includes(a[1])&&a[2]!==undefined),error);
   }
   const href=attrs.find(a=>a[1]==="href")?.[2];
   if(href===undefined)assert.ok(attrs.some(a=>a[1]==="id"&&a[2]),error);
   else assert.match(href,/^(?:https:\/\/[^<>"\s]+|\.\/(?:index|merit|history|history-research)\.html(?:#[A-Za-z0-9_-]+)?|#[A-Za-z0-9_-]+)$/,error);
  }
  for(const m of body.matchAll(/<input\b[^>]*>/gi)){
   const error="R9 unreviewed input resource "+name;
   const attrs=attrsFor(m[0],"input",error);
   assert.ok(attrs.every(a=>a[2]!==undefined&&["id","type","min","max","step","value","style","autocomplete","placeholder","aria-describedby"].includes(a[1])),error);
   assert.ok(["range","search"].includes(attrs.find(a=>a[1]==="type")?.[2]),error);
  }
  const svgBlocks=[...body.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg\s*>/gi)];
  assert.equal(svgBlocks.length,[...body.matchAll(/<svg\b/gi)].length,"R9 unreviewed SVG structure "+name);
  for(const block of svgBlocks){
   for(const m of block[0].matchAll(/<([a-z][a-z0-9:-]*)\b[^>]*>/gi)){
    const error="R9 unreviewed SVG resource "+name;
    assert.ok(svgTags.has(m[1]),error);
    for(const a of attrsFor(m[0],m[1],error)){
     const k=a[1],value=a[2];
     assert.ok(svgAttrs.has(k)&&value!==undefined||/^data-[a-z0-9-]+$/.test(k),error);
     if(["fill","stroke","clip-path","stop-color"].includes(k))
      assert.match(value,/^(?:#[a-f0-9]{3,8}|currentColor|none|transparent|url\(#[a-zA-Z][a-zA-Z0-9_-]*\))$/i,error);
    }
   }
  }
  const og=[...body.matchAll(/<meta property="og:image" content="([^"]+)">/g)].map(m=>m[1]);
  assert.deepEqual(og,[scopedSocial[name]],"R9 wrong social preview "+name);
  // Admit only the generated script and illustration tag forms. A substring
  // such as data-src or a duplicate attribute is not the browser's src.
  let scriptCount=0;
  for(const m of body.matchAll(/<(?:img|script|source|video|audio|iframe|embed)\b[^>]*>/gi)){
   const tag=m[0],error="R9 unreviewed resource "+tag.slice(0,160);
   if(tag==='<script defer src="r9-history.js">'){scriptCount++;continue;}
   const attrs=[...tag.matchAll(/ ([a-z][a-z0-9-]*)="([^"]*)"/g)];
   assert.ok("<img"+attrs.map(a=>a[0]).join("")+">"===tag,error);
   const names=attrs.map(a=>a[1]),allowed=["class","id","src","width","height","loading","style","alt"];
   assert.ok(new Set(names).size===names.length&&names.every(n=>allowed.includes(n)),error);
   const src=attrs.find(a=>a[1]==="src");
   assert.ok(src&&scopedArt.includes(src[2]),error);
  }
  assert.equal(scriptCount,1,"R9 unreviewed resource script count "+name);
 }
 for(const m of css.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)\s]+))\s*\)/gi)){
  const value=m[1]??m[2]??m[3];
  assert.match(value,/^illustrations\/[a-z0-9-]+\.webp$/,"R9 unreviewed stylesheet resource");
  refs.add("assets/history/"+value);
 }
 assert.ok(!/@import\b/i.test(css),"R9 unreviewed stylesheet import");
 const expected=[scopedCss,...scopedArt].sort();
 assert.deepEqual([...refs].sort(),expected,"R9 missing or unreviewed local asset");
 const rows=ledger.trim().split(/\r?\n/),cols=rows.shift().split("\t"),data=rows.map(r=>r.split("\t"));
 for(const c of ["local_file","license_status","attribution","file_SHA256"])assert.ok(cols.includes(c),"R9 rights ledger shape");
 const records=new Map();
 for(const path of scopedArt){
  const matching=data.filter(row=>row[cols.indexOf("local_file")]===path);
  assert.equal(matching.length,1,"R9 rights row count "+path);
  const row=matching[0],hash=row[cols.indexOf("file_SHA256")];
  assert.ok(row[cols.indexOf("license_status")]==="PROJECT_ORIGINAL_PUBLIC_RELEASE"&&row[cols.indexOf("attribution")]?.trim()&&/^[0-9a-f]{64}$/.test(hash),"R9 rights or digest "+path);
  records.set(path,hash);
 }
 return {assets:expected,records,social:Object.values(scopedSocial).sort()};
}
function assertScopedSocialImage(name,bytes,expected){
 assert.ok(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),"PNG signature "+name);
 assert.equal(bytes.readUInt32BE(16),1200,"PNG width "+name);assert.equal(bytes.readUInt32BE(20),630,"PNG height "+name);
 assert.ok(bytes.equals(expected),"R9 staged social byte mismatch "+name);
}
async function verifyScopedSocialImages(root,names,render,{checkLegacy=false}={}){
 const {mkdtempSync,rmSync}=await import("node:fs");
 const {resolve}=await import("node:path");
 const {tmpdir}=await import("node:os");
 const expectedRoot=mkdtempSync(resolve(tmpdir(),"dhamma-r9-social-"));
 try{
  render(expectedRoot,true);
  for(const name of names)assertScopedSocialImage(name,readFileSync(resolve(root,name)),readFileSync(resolve(expectedRoot,name)));
  assert.throws(()=>assertScopedSocialImage("social-history.png",readFileSync(resolve(expectedRoot,"social-merit.png")),readFileSync(resolve(expectedRoot,"social-history.png"))),/R9 staged social byte mismatch/);
  if(checkLegacy){
   const legacyRoot=resolve(expectedRoot,"legacy");render(legacyRoot,false);
   for(const name of names)assert.throws(()=>assertScopedSocialImage(name,readFileSync(resolve(legacyRoot,name)),readFileSync(resolve(expectedRoot,name))),/R9 staged social byte mismatch/);
  }
 }finally{rmSync(expectedRoot,{recursive:true,force:true});}
}
function assertScopedStageLocation(root){
 for(const dir of [dirname(root),root]){
  const entry=lstatSync(dir,{throwIfNoEntry:false});
  assert.ok(!entry||entry.isDirectory(),"R9 unsafe staging directory "+dir);
 }
}
function assertScopedPackageTree(root,expected){
 assertScopedStageLocation(root);
 const directories=new Set([""]),seen=[];
 for(const file of expected){
  const parts=file.split("/");
  for(let i=1;i<parts.length;i++)directories.add(parts.slice(0,i).join("/"));
 }
 function walk(rel){
  const path=resolve(root,rel),entry=lstatSync(path);
  if(directories.has(rel)){
   assert.ok(entry.isDirectory(),"R9 staged non-directory "+rel);
   for(const name of readdirSync(path))walk(rel?rel+"/"+name:name);
  }else{
   assert.ok(entry.isFile(),"R9 staged non-regular entry "+rel);
   assert.equal(entry.nlink,1,"R9 staged hard-linked entry "+rel);
   seen.push(rel);
  }
 }
 walk("");
 assert.deepEqual(seen.sort(),[...expected].sort(),"R9 staging must contain exactly reviewed entries, assets and social previews");
}
function selfTestScopedPackageTree(){
 const tmp=mkdtempSync(resolve(tmpdir(),"dhamma-package-tree-"));
 try{
  const root=resolve(tmp,"stage"),assets=resolve(root,"assets"),outside=resolve(tmp,"outside"),expected=["index.html","assets/image.webp"];
  mkdirSync(assets,{recursive:true});mkdirSync(outside);writeFileSync(resolve(root,"index.html"),"story");writeFileSync(resolve(assets,"image.webp"),"art");writeFileSync(resolve(outside,"image.webp"),"art");
  assertScopedPackageTree(root,expected);
  rmSync(resolve(assets,"image.webp"));symlinkSync(resolve(outside,"image.webp"),resolve(assets,"image.webp"));
  assert.throws(()=>assertScopedPackageTree(root,expected),/staged non-regular entry/);
  rmSync(assets,{recursive:true});symlinkSync(outside,assets,"dir");
  assert.throws(()=>assertScopedPackageTree(root,expected),/staged non-directory/);
  rmSync(assets);mkdirSync(assets);writeFileSync(resolve(assets,"image.webp"),"art");
  mkdirSync(resolve(root,"unexpected"));
  assert.throws(()=>assertScopedPackageTree(root,expected),/staged non-regular entry/);
  rmSync(resolve(root,"unexpected"),{recursive:true});writeFileSync(resolve(root,"extra.html"),"archive");
  assert.throws(()=>assertScopedPackageTree(root,expected),/exactly reviewed entries/);
  rmSync(resolve(root,"extra.html"));rmSync(resolve(assets,"image.webp"));
  assert.throws(()=>assertScopedPackageTree(root,expected),/exactly reviewed entries/);
  writeFileSync(resolve(assets,"image.webp"),"art");
  const alias=resolve(tmp,"alias");symlinkSync(root,alias,"dir");
  assert.throws(()=>assertScopedPackageTree(alias,expected),/unsafe staging directory/);
  const parentAlias=resolve(tmp,"parent-alias");symlinkSync(tmp,parentAlias,"dir");
  assert.throws(()=>assertScopedStageLocation(resolve(parentAlias,"stage")),/unsafe staging directory/);
  assertScopedPackageTree(root,expected);
 }finally{rmSync(tmp,{recursive:true,force:true});}
 console.log("R9 package tree: exact regular files; seven negative fixtures passed.");
}

function buildScopedPackageReceipt(root,expected,checkoutSha){
 assert.match(checkoutSha,/^[a-f0-9]{40}$/,"R9 internal receipt checkout SHA");
 assertScopedPackageTree(root,expected);
 const files=[...expected].sort().map(path=>{
  const bytes=readFileSync(resolve(root,path));
  return {path,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex")};
 });
 const bundleSha256=createHash("sha256").update(files.map(f=>f.sha256+"  "+f.path).join("\n")).digest("hex");
 return {schema:1,channel:"r9-internal-qa",checkoutSha,fileCount:files.length,bundleSha256,files};
}
function verifyScopedPackageReceipt(root,expected,checkoutSha,receipt){
 const actual=buildScopedPackageReceipt(root,expected,checkoutSha);
 assert.deepEqual(receipt,actual,"R9 internal receipt identity, inventory or byte digest mismatch");
 return actual;
}
function writeOrVerifyScopedPackageReceipt(root,expected,checkoutSha,{reuse=false}={}){
 assertScopedStageLocation(root);
 const path=resolve(dirname(root),"r9-integrated-receipt.json"),entry=lstatSync(path,{throwIfNoEntry:false});
 assert.ok(!entry||(entry.isFile()&&entry.nlink===1),"R9 internal receipt must be a single-link regular file");
 if(!reuse){
  const receipt=buildScopedPackageReceipt(root,expected,checkoutSha);
  const temp=mkdtempSync(resolve(dirname(root),".r9-receipt-"));
  try{
   const pending=resolve(temp,"receipt.json");
   writeFileSync(pending,JSON.stringify(receipt,null,2)+"\n",{encoding:"utf8",flag:"wx"});
   renameSync(pending,path);
  }finally{rmSync(temp,{recursive:true,force:true});}
 }else assert.ok(entry,"R9 internal receipt missing for prebuilt package");
 return verifyScopedPackageReceipt(root,expected,checkoutSha,JSON.parse(readFileSync(path,"utf8")));
}
function selfTestScopedPackageReceipt(){
 const tmp=mkdtempSync(resolve(tmpdir(),"dhamma-package-receipt-"));
 try{
  const root=resolve(tmp,"stage"),expected=["story.html","assets/art.webp"],sha="a".repeat(40);
  mkdirSync(resolve(root,"assets"),{recursive:true});writeFileSync(resolve(root,"story.html"),"story");writeFileSync(resolve(root,"assets/art.webp"),Buffer.from([0,255,128]));
  const receipt=writeOrVerifyScopedPackageReceipt(root,expected,sha);
  assert.deepEqual(receipt,writeOrVerifyScopedPackageReceipt(root,[...expected].reverse(),sha,{reuse:true}));
  assert.deepEqual(receipt,buildScopedPackageReceipt(root,[...expected].reverse(),sha));
  verifyScopedPackageReceipt(root,expected,sha,JSON.parse(JSON.stringify(receipt)));
  for(const broken of [
   {...receipt,channel:"candidate-preview"},
   {...receipt,checkoutSha:"b".repeat(40)},
   {...receipt,fileCount:1},
   {...receipt,bundleSha256:"0".repeat(64)},
   {...receipt,files:[receipt.files[0],receipt.files[0]]},
   {...receipt,files:receipt.files.slice(1)},
   {...receipt,files:[...receipt.files].reverse()},
   {...receipt,files:[{...receipt.files[0],bytes:receipt.files[0].bytes+1},receipt.files[1]]},
   {...receipt,files:[{...receipt.files[0],sha256:"0".repeat(64)},receipt.files[1]]}
  ])assert.throws(()=>verifyScopedPackageReceipt(root,expected,sha,broken),/internal receipt identity, inventory or byte digest mismatch/);
  writeFileSync(resolve(root,"story.html"),"alter");
  assert.throws(()=>verifyScopedPackageReceipt(root,expected,sha,receipt),/internal receipt identity, inventory or byte digest mismatch/);
  writeFileSync(resolve(root,"story.html"),"story");
  verifyScopedPackageReceipt(root,expected,sha,receipt);
  const path=resolve(tmp,"r9-integrated-receipt.json");rmSync(path);
  assert.throws(()=>writeOrVerifyScopedPackageReceipt(root,expected,sha,{reuse:true}),/internal receipt missing/);
  symlinkSync(resolve(root,"story.html"),path);
  assert.throws(()=>writeOrVerifyScopedPackageReceipt(root,expected,sha),/internal receipt must be a single-link regular file/);
  assert.throws(()=>writeOrVerifyScopedPackageReceipt(root,expected,sha,{reuse:true}),/internal receipt must be a single-link regular file/);
  rmSync(path);const outside=resolve(tmp,"outside");writeFileSync(outside,"do not change");linkSync(outside,path);
  assert.throws(()=>writeOrVerifyScopedPackageReceipt(root,expected,sha),/receipt must be a single-link regular file/);
  assert.equal(readFileSync(outside,"utf8"),"do not change");rmSync(path);
  assert.deepEqual(writeOrVerifyScopedPackageReceipt(root,expected,sha),receipt);
  assert.deepEqual(writeOrVerifyScopedPackageReceipt(root,expected,sha),receipt);
  const alias=resolve(tmp,"receipt-copy");linkSync(path,alias);
  assert.throws(()=>writeOrVerifyScopedPackageReceipt(root,expected,sha,{reuse:true}),/receipt must be a single-link regular file/);rmSync(alias);
  assert.deepEqual(writeOrVerifyScopedPackageReceipt(root,expected,sha,{reuse:true}),receipt);
  rmSync(resolve(root,"story.html"));linkSync(outside,resolve(root,"story.html"));
  assert.throws(()=>assertScopedPackageTree(root,expected),/staged hard-linked entry/);
  assert.equal(readFileSync(outside,"utf8"),"do not change");
  assert.deepEqual(readdirSync(tmp).sort(),["outside","r9-integrated-receipt.json","stage"]);
 }finally{rmSync(tmp,{recursive:true,force:true});}
 console.log("R9 internal package receipt: deterministic SHA-256; sixteen negative fixtures passed.");
}

function readScopedCheckoutIdentity(){
 const checkoutSha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
 assert.match(checkoutSha,/^[a-f0-9]{40}$/,"R9 checkout SHA");
 if(process.env.GITHUB_EVENT_NAME!=="pull_request")return {checkoutSha,sourceRepo:null,sourceBranch:null};
 const pr=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8")).pull_request;
 assert.equal(checkoutSha,pr.head.sha,"R9 QA checkout must be the exact PR head, not its merge commit");
 return {checkoutSha,sourceRepo:pr.head.repo.full_name,sourceBranch:pr.head.ref};
}
// Exercise the existing isolated preview manifest contract on the actual staged
// bytes. This is an in-memory projection only: no release artifact or permission
// is issued while SCOPE_TRANSITION remains active.
function projectScopedCandidateManifest(root,expected,identity,receipt,generatedAt){
 assert.equal(identity.sourceRepo,"t14210184/The-Naked-Dhamma","R9 candidate source repository");
 assert.ok(typeof identity.sourceBranch==="string"&&identity.sourceBranch.length>0&&identity.sourceBranch!=="main"&&identity.sourceBranch!=="HEAD","R9 candidate source branch");
 assert.ok(typeof generatedAt==="string"&&Number.isFinite(Date.parse(generatedAt)),"R9 candidate manifest timestamp");
 const actual=verifyScopedPackageReceipt(root,expected,identity.checkoutSha,receipt);
 assert.ok(expected.includes(".nojekyll")&&readFileSync(resolve(root,".nojekyll")).length===0,"R9 candidate .nojekyll must be present and empty");
 return {sourceRepo:identity.sourceRepo,sourceBranch:identity.sourceBranch,commitSha:identity.checkoutSha,channel:"candidate-preview",generatedAt,fileCount:actual.fileCount,bundleSha256:actual.bundleSha256,files:actual.files};
}
function verifyScopedCandidateManifestProjection(root,expected,identity,receipt,manifest){
 assert.deepEqual(manifest,projectScopedCandidateManifest(root,expected,identity,receipt,manifest.generatedAt),"R9 candidate manifest projection mismatch");
}
function selfTestScopedCandidateManifest(){
 const tmp=mkdtempSync(resolve(tmpdir(),"dhamma-candidate-contract-"));
 try{
  const root=resolve(tmp,"stage"),expected=[".nojekyll","history.html"],sha="a".repeat(40),identity={checkoutSha:sha,sourceRepo:"t14210184/The-Naked-Dhamma",sourceBranch:"feature/test"};
  mkdirSync(root);writeFileSync(resolve(root,".nojekyll"),"");writeFileSync(resolve(root,"history.html"),"reviewed");
  const receipt=buildScopedPackageReceipt(root,expected,sha),stamp="2026-12-06T00:00:00.000Z";
  const manifest=projectScopedCandidateManifest(root,expected,identity,receipt,stamp);
  verifyScopedCandidateManifestProjection(root,expected,identity,receipt,JSON.parse(JSON.stringify(manifest)));
  assert.equal(manifest.bundleSha256,receipt.bundleSha256);
  assert.deepEqual(readdirSync(root).sort(),expected);
  for(const changed of [{...manifest,channel:"production-staging"},{...manifest,sourceBranch:"other"},{...manifest,commitSha:"b".repeat(40)},{...manifest,fileCount:1,files:manifest.files.slice(1)}])assert.throws(()=>verifyScopedCandidateManifestProjection(root,expected,identity,receipt,changed),/candidate manifest projection mismatch/);
  assert.throws(()=>projectScopedCandidateManifest(root,expected,{...identity,sourceRepo:"other/repo"},receipt,stamp),/candidate source repository/);
  assert.throws(()=>projectScopedCandidateManifest(root,expected,{...identity,sourceBranch:"main"},receipt,stamp),/candidate source branch/);
  writeFileSync(resolve(root,".nojekyll"),"bad");
  assert.throws(()=>projectScopedCandidateManifest(root,expected,identity,buildScopedPackageReceipt(root,expected,sha),stamp),/candidate \.nojekyll/);
 }finally{rmSync(tmp,{recursive:true,force:true});}
 console.log("R9 candidate manifest contract: actual staged bytes, seven negative fixtures; no release manifest written.");
}

function finalizeScopedCandidatePackage(root,expected,identity,receipt,destination,generatedAt){
 assertScopedStageLocation(destination);
 assert.ok(!lstatSync(destination,{throwIfNoEntry:false}),"R9 candidate destination already exists; refusing to replace it");
 const manifest=projectScopedCandidateManifest(root,expected,identity,receipt,generatedAt);
 const pending=mkdtempSync(resolve(dirname(destination),".r9-candidate-"));
 try{
  for(const file of manifest.files){
   const to=resolve(pending,file.path);mkdirSync(dirname(to),{recursive:true});
   writeFileSync(to,readFileSync(resolve(root,file.path)),{flag:"wx"});
  }
  writeFileSync(resolve(pending,"release-manifest.json"),JSON.stringify(manifest,null,2)+"\n",{encoding:"utf8",flag:"wx"});
  assertScopedPackageTree(pending,[...expected,"release-manifest.json"]);
  assert.deepEqual(JSON.parse(readFileSync(resolve(pending,"release-manifest.json"),"utf8")),manifest);
  for(const file of manifest.files){
   const bytes=readFileSync(resolve(pending,file.path));
   assert.equal(bytes.length,file.bytes,"R9 candidate file length "+file.path);
   assert.equal(createHash("sha256").update(bytes).digest("hex"),file.sha256,"R9 candidate file hash "+file.path);
  }
  assert.ok(!lstatSync(destination,{throwIfNoEntry:false}),"R9 candidate destination appeared during staging");
  renameSync(pending,destination);
  return manifest;
 }finally{rmSync(pending,{recursive:true,force:true});}
}
function selfTestScopedCandidateFinalization(){
 const tmp=mkdtempSync(resolve(tmpdir(),"dhamma-candidate-finalization-"));
 try{
  const root=resolve(tmp,"stage"),destination=resolve(tmp,"candidate"),expected=[".nojekyll","history.html","assets/art.webp"],sha="a".repeat(40),identity={checkoutSha:sha,sourceRepo:"t14210184/The-Naked-Dhamma",sourceBranch:"feature/test"},stamp="2026-12-06T00:00:00.000Z";
  mkdirSync(resolve(root,"assets"),{recursive:true});writeFileSync(resolve(root,".nojekyll"),"");writeFileSync(resolve(root,"history.html"),"reviewed");writeFileSync(resolve(root,"assets/art.webp"),Buffer.from([0,128,255]));
  const receipt=buildScopedPackageReceipt(root,expected,sha);
  const manifest=finalizeScopedCandidatePackage(root,expected,identity,receipt,destination,stamp);
  assert.equal(manifest.bundleSha256,receipt.bundleSha256);assertScopedPackageTree(destination,[...expected,"release-manifest.json"]);
  for(const file of expected)assert.ok(readFileSync(resolve(destination,file)).equals(readFileSync(resolve(root,file))));
  assert.deepEqual(JSON.parse(readFileSync(resolve(destination,"release-manifest.json"),"utf8")),manifest);
  assert.throws(()=>finalizeScopedCandidatePackage(root,expected,identity,receipt,destination,stamp),/destination already exists/);
  assert.deepEqual(JSON.parse(readFileSync(resolve(destination,"release-manifest.json"),"utf8")),manifest);
  writeFileSync(resolve(root,"history.html"),"modified");const blocked=resolve(tmp,"blocked");
  assert.throws(()=>finalizeScopedCandidatePackage(root,expected,identity,receipt,blocked,stamp),/receipt identity, inventory or byte digest mismatch/);
  assert.ok(!lstatSync(blocked,{throwIfNoEntry:false}));assert.deepEqual(readdirSync(tmp).sort(),["candidate","stage"]);
 }finally{rmSync(tmp,{recursive:true,force:true});}
 console.log("R9 synthetic candidate finalization: exact copy, manifest and destination/changed-byte rejection passed; fixture removed.");
}

async function stageScopedAssets(root,outputs,{mkdirSync,writeFileSync,copyFileSync,rmSync,statSync,resolve,dirname},{reuse=false}={}){
 const {execFileSync}=await import("node:child_process");
 const render=(to,staged)=>execFileSync("/usr/bin/python3",["scripts/render-social.py",to,...(staged?["--r9-stage"]:[])],{stdio:"inherit"});
 const css=readFileSync(scopedCss,"utf8"),ledger=readFileSync("docs/HISTORY_ILLUSTRATIONS_RIGHTS.tsv","utf8");
 const planned=planScopedAssets(outputs,css,ledger);
 for(const [path,hash] of planned.records)assert.equal(createHash("sha256").update(readFileSync(path)).digest("hex"),hash,"R9 illustration bytes "+path);
 assert.throws(()=>planScopedAssets({...outputs,"history.html":outputs["history.html"]+'<img src="assets/history/evidence/img05-platform-sutra-1310.jpg">'},css,ledger),/unreviewed resource/);
 assert.throws(()=>planScopedAssets(outputs,css+'\n.x{background:url("illustrations/s16-song-library.webp")}',ledger),/unreviewed local asset/);
 assert.throws(()=>planScopedAssets(outputs,css,ledger.replace(/(S01\t[^\n]*?)PROJECT_ORIGINAL_PUBLIC_RELEASE/,"$1INVALID")),/rights or digest/);
 assert.throws(()=>planScopedAssets({...outputs,"history.html":outputs["history.html"].replace('content="social-history.png"','content="social-merit.png"')},css,ledger),/wrong social preview/);
 assert.throws(()=>planScopedAssets({...outputs,"history.html":outputs["history.html"].replace(/<img[^>]*s05-mirror-triptych\.webp[^>]*>/,"")},css,ledger),/missing or unreviewed local asset/);
 for(const [fixture,error] of [
  // Navigation hooks belong in reviewed CSS classes, not extra anchor attributes.
  ['<a class="button secondary" href="#four-truths" data-r9-branch-link>fixture</a>',/navigation resource/],
  ["<a href=\"https://suttacentral.net/sn22.59\" ping=\"https://example.invalid/old\">fixture</a>",/navigation resource/],
  ["<a href=\"https://suttacentral.net/sn22.59\" href=\"https://example.invalid/old\">fixture</a>",/navigation resource/],
  ["<a href=\"https://suttacentral.net/sn22.59\" download=\"old.html\">fixture</a>",/navigation resource/],
  ["<a href=\"javascript:void(0)\">fixture</a>",/navigation resource/],
  ["<a href=\"data:text/html,fixture\">fixture</a>",/navigation resource/],
  ["<a href=\"//example.invalid/old\">fixture</a>",/navigation resource/],
  ["<a href=\"https://suttacentral.net/sn22.59\" onclick=\"void(0)\">fixture</a>",/navigation resource/],
  ["<a href=https://suttacentral.net/sn22.59>fixture</a>",/navigation resource/],
  ["<form action=\"https://example.invalid/old\"></form>",/navigation element/],
  ["<map name=\"fixture\"><area href=\"https://example.invalid/old\"></map>",/navigation element/],
  ['<link rel="stylesheet" href="https://example.invalid/unreviewed.css">',/unreviewed link resource/],
  ["<meta property='og:image' content='https://example.invalid/old.png'>",/unreviewed metadata/],
  ['<object data="https://example.invalid/old.html"></object>',/unreviewed resource element/],
  ['<base href="https://example.invalid/">',/unreviewed resource element/],
  ["<input type=\"image\" src=\"https://example.invalid/old.png\">",/unreviewed input resource/],
  ["<svg><filter id=\"f\"><feImage href=\"https://example.invalid/old.png\"/></filter></svg>",/unreviewed SVG resource/],
  ["<svg><path fill=\"url(https://example.invalid/old.svg#paint)\" d=\"M0 0\"/></svg>",/unreviewed SVG resource/],
  ["<svg><linearGradient href=\"https://example.invalid/old.svg#paint\" id=\"x\"/></svg>",/unreviewed SVG resource/],
  ["<div style=\"background-image:u&#114;l(https://example.invalid/old.png)\">x</div>",/unreviewed inline stylesheet resource/],
  ["<div style=\"background-image:image-set(&quot;https://example.invalid/old.png&quot; 1x)\">x</div>",/unreviewed inline stylesheet resource/],
  ["<style>.unreviewed{background:image-set(\"https://example.invalid/old.png\" 1x)}</style>",/unreviewed inline stylesheet resource/],
  ["<svg><path fill=\"u&#114;l(https://example.invalid/old.svg#paint)\" d=\"M0 0\"/></svg>",/unreviewed SVG resource/],
  ["<script data-src=\"r9-history.js\" src=\"https://example.invalid/old.js\"></script>",/unreviewed resource/],
  ["<script src=https://example.invalid/old.js data-src=\"r9-history.js\"></script>",/unreviewed resource/],
  ["<script src=\"r9-history.js\" src=\"https://example.invalid/old.js\"></script>",/unreviewed resource/],
  ["<img data-src=\"assets/history/illustrations/s01-visitors.webp\" src=\"https://example.invalid/old.png\">",/unreviewed resource/],
  ["<img src=\"assets/history/illustrations/s01-visitors.webp\" src=\"https://example.invalid/old.png\">",/unreviewed resource/],
  ["<iframe src=\"r9-history.js\"></iframe>",/unreviewed resource/],
  ["<img src=\"r9-history.js\">",/unreviewed resource/],
  ["<script src=\"assets/history/illustrations/s01-visitors.webp\"></script>",/unreviewed resource/],
  ["<script defer src=\"r9-history.js\"></script>",/unreviewed resource/],
  ['<style>.unreviewed{background:url(https://example.invalid/old.png)}</style>',/unreviewed inline stylesheet resource/],
  ['<div style="background:url(https://example.invalid/old.png)">fixture</div>',/unreviewed inline stylesheet resource/]
 ]){
  assert.throws(()=>planScopedAssets({...outputs,"history.html":outputs["history.html"].replace("</head>",fixture+"</head>")},css,ledger),error);
 }
 // The newly tagged PENDING research links are not a blanket navigation exception.
 const researchTag='<a data-r9-research-link="PENDING" title="僅供研究對讀，不列入共同經律見證" href="https://suttacentral.net/sa1043">';
 const researchBody=outputs["history-research.html"];
 assert.ok(researchBody.includes(researchTag),"R9 missing actual research-only navigation fixture");
 for(const fixture of [
  researchTag.replace('PENDING','CORE'),
  researchTag.replace('僅供研究對讀，不列入共同經律見證','任意標題'),
  researchTag.replace(' href=',' ping="https://example.invalid/old" href='),
  researchTag.replace('https://suttacentral.net/sa1043','javascript:void(0)')
 ]){
  assert.throws(()=>planScopedAssets({...outputs,"history-research.html":researchBody.replace(researchTag,fixture)},css,ledger),/navigation resource/);
 }
 assert.throws(()=>planScopedAssets({...outputs,"history.html":outputs["history.html"]+researchTag+"研究</a>"},css,ledger),/navigation resource/);
 assert.equal(root,resolve("qa-screenshots/r9-integrated"));
 assertScopedStageLocation(root);
 const expected=[...Object.keys(outputs),...planned.assets,...planned.social,".nojekyll"].sort();
 if(!reuse){
  rmSync(root,{recursive:true,force:true});mkdirSync(root,{recursive:true});
  for(const [name,body] of Object.entries(outputs))writeFileSync(resolve(root,name),body);
  for(const rel of planned.assets){const to=resolve(root,rel);mkdirSync(dirname(to),{recursive:true});copyFileSync(rel,to);}
  render(root,true);
  writeFileSync(resolve(root,".nojekyll"),"");
 }
 // The staged browser exercises the same generated files, rather than silently
 // replacing a prebuilt package. Any altered text, CSS or image must fail.
 assertScopedPackageTree(root,expected);
 assert.equal(readFileSync(resolve(root,".nojekyll")).length,0,"R9 candidate .nojekyll bytes");
 for(const [name,body] of Object.entries(outputs))assert.ok(readFileSync(resolve(root,name)).equals(Buffer.from(body,"utf8")),"R9 generated byte mismatch "+name);
 for(const rel of planned.assets)assert.ok(readFileSync(resolve(root,rel)).equals(readFileSync(rel)),"R9 staged asset byte mismatch "+rel);
 await verifyScopedSocialImages(root,planned.social,render,{checkLegacy:!reuse});
 const identity=readScopedCheckoutIdentity(),{checkoutSha}=identity;
 const receipt=writeOrVerifyScopedPackageReceipt(root,expected,checkoutSha,{reuse});
 if(identity.sourceRepo==="t14210184/The-Naked-Dhamma"&&identity.sourceBranch!=="main"){
  const projection=projectScopedCandidateManifest(root,expected,identity,receipt,new Date().toISOString());
  verifyScopedCandidateManifestProjection(root,expected,identity,receipt,JSON.parse(JSON.stringify(projection)));
  console.log("R9_CANDIDATE_CONTRACT_DRY_RUN: "+JSON.stringify({commitSha:projection.commitSha,sourceBranch:projection.sourceBranch,fileCount:projection.fileCount,bundleSha256:projection.bundleSha256,releaseManifestWritten:false}));
 }
 console.log("R9_INTERNAL_RECEIPT_PASS: "+JSON.stringify({checkoutSha,fileCount:receipt.fileCount,bundleSha256:receipt.bundleSha256,reuse}));
 console.log("R9_SCOPED_ASSETS_PASS: "+JSON.stringify({files:expected.length,illustrations:planned.records.size,stagedSocial:planned.social,bytes:expected.reduce((sum,p)=>sum+statSync(resolve(root,p)).size,0)}));
 return {expected,identity,receipt};
}

function readIntegratedInputs(){
 const corpus=JSON.parse(readFileSync("inputs/research-corpus.json","utf8")),ledger=originalText("docs/HISTORY_COVERAGE.tsv");
 const archive=validateSourceArchive(corpus,ledger,CLAIMS,EVIDENCE_ITEMS);
 const args={historyHtml:originalText("history.html"),historyJs:readFileSync("assets/history/history.js","utf8"),indexHtml:originalText("index.html"),meritHtml:originalText("merit.html"),historyResearchHtml:originalText("history-research.html"),claims:CLAIMS,evidence:EVIDENCE_ITEMS,archive,ledger,scopePlan:readFileSync('docs/CONSTRUCTION_R9.md','utf8'),legacyUrls:readFileSync('docs/HISTORY_LEGACY_URLS.tsv','utf8')};
 return args;
}

// Persisted qualification must match the existing reviewed decisions, while
// new pages exactly match the scoped generator. No legacy HTML is copied.
async function validatePersistedScopeAndEntries({write=false}={}){
 const archivedClaims=await import("data:text/javascript;base64,"+originalBytes("scripts/data/claims-registry.mjs").toString("base64"));
 const archivedEvidence=await import("data:text/javascript;base64,"+originalBytes("scripts/data/evidence-registry.mjs").toString("base64"));
 assert.deepEqual(CLAIMS,archivedClaims.CLAIMS,"R9 original claim fields preserved");
 assert.deepEqual(EVIDENCE_ITEMS,archivedEvidence.EVIDENCE_ITEMS,"R9 original evidence fields preserved");
 const args=readIntegratedInputs(),projected=projectR9Registries(args);
 assert.deepEqual(STORED_CLAIMS,projected.legacyClaims,"R9 persisted legacy claim qualification");
 assert.deepEqual(STORED_EVIDENCE,projected.legacyEvidence,"R9 persisted legacy evidence qualification");
 const [header,...rows]=args.ledger.trimEnd().split(/\r?\n/),byId=new Map(projected.coverage.map(r=>[r.id,r]));
 assert.equal(rows.length,byId.size,"R9 archive row preservation");
 const expected=[header+"\tscope_status\tscope_review\tscope_reason\tpublic_use",...rows.map(line=>{
  const r=byId.get(line.split("\t")[0]);assert.ok(r,"R9 archive row missing");
  return line+"\t"+[r.scopeStatus,r.scopeReview,r.scopeReason,r.publicUse].join("\t");
 })].join("\n")+"\n";
 assert.equal(readFileSync("docs/HISTORY_COVERAGE.tsv","utf8"),expected,"R9 persisted archive scope and historical fields");
 const outputs=buildIntegratedMigration(args);
 new Script(outputs["r9-history.js"],{filename:"r9-history.js"});
 for(const [path,body] of Object.entries(outputs)){
  if(write)writeFileSync(path,body,"utf8");
  assert.equal(readFileSync(path,"utf8"),body,"R9 checked-in generated entry mismatch "+path);
 }
 checkAdmittedCoreCoverage(outputs["history-research.html"],projected.core);
  checkSuccessorInventoryFixture(projected.core);
 console.log("R9_ATOMIC_DATA_AND_ENTRY_PASS: "+JSON.stringify({entries:Object.keys(outputs),coreClaims:projected.core.claims.length,coreWitnesses:projected.core.evidence.length,oldClaims:CLAIMS.length,oldEvidence:EVIDENCE_ITEMS.length,archiveRows:projected.coverage.length}));
}

// Reuse the admitted four-page generator and existing rights/staging checks.
// This command builds an internal QA package only; it has no release manifest or deployment path.
async function buildGuardedCandidatePackage(){
 const identity=readScopedCheckoutIdentity();
 assert.equal(identity.sourceRepo,"t14210184/The-Naked-Dhamma","R9 candidate package requires exact same-repository PR job");
 assert.ok(identity.sourceBranch&&identity.sourceBranch!=="main","R9 candidate source branch");
 const {mkdirSync,writeFileSync,copyFileSync,rmSync,statSync}=await import("node:fs");
 const {resolve,dirname}=await import("node:path");
 const root=resolve("qa-screenshots/r9-integrated"),args=readIntegratedInputs(),outputs=buildIntegratedMigration(args);
 const verified=await stageScopedAssets(root,outputs,{mkdirSync,writeFileSync,copyFileSync,rmSync,statSync,resolve,dirname},{reuse:true});
 const manifest=finalizeScopedCandidatePackage(root,verified.expected,verified.identity,verified.receipt,resolve("_site"),new Date().toISOString());
 console.log("R9_CANDIDATE_PACKAGE_FINALIZED: "+JSON.stringify({commitSha:manifest.commitSha,sourceBranch:manifest.sourceBranch,fileCount:manifest.fileCount,bundleSha256:manifest.bundleSha256,channel:manifest.channel}));
}

async function buildIntegratedStage(){
 const {mkdirSync,writeFileSync,copyFileSync,rmSync,statSync}=await import("node:fs");
 const {resolve,dirname}=await import("node:path");
 const args=readIntegratedInputs(),outputs=buildIntegratedMigration(args);
 await stageScopedAssets(resolve("qa-screenshots/r9-integrated"),outputs,{mkdirSync,writeFileSync,copyFileSync,rmSync,statSync,resolve,dirname});
 console.log("R9_INTERNAL_BUILD_PASS: qa-screenshots/r9-integrated/index.html (SCOPE_TRANSITION, not deployable)");
}

async function verifyIntegratedStaging(){
 const {mkdirSync,writeFileSync,copyFileSync,rmSync,statSync}=await import("node:fs");
 const {resolve,dirname}=await import("node:path");
 const {pathToFileURL}=await import("node:url");
 const {chromium}=await import("playwright");
 const args=readIntegratedInputs(),{archive}=args;
 const outputs=buildIntegratedMigration(args);
 const scoped=projectR9Registries(args);
 assert.equal(scoped.legacyClaims.length,CLAIMS.length);
 assert.equal(scoped.legacyEvidence.length,EVIDENCE_ITEMS.length);
 assert.equal(scoped.coverage.length,1162);
 assert.equal(scoped.coverage.filter(r=>r.scopeReview==="R9_A5"&&r.scopeStatus==="EXCLUDED").length,31);
 assert.equal(scoped.coverage.filter(r=>r.scopeReview==="R9_A5"&&r.scopeStatus==="PENDING").length,7);
 assert.equal(scoped.coverage.filter(r=>r.scopeReview==="UNREVIEWED"&&r.scopeStatus==="PENDING").length,1124);
 assert.ok([...scoped.legacyClaims,...scoped.legacyEvidence,...scoped.coverage].every(r=>r.publicUse==="ARCHIVE_BOOKMARK_ONLY"&&r.scopeStatus!=="CORE"));
 for(const [old,projected] of [[CLAIMS,scoped.legacyClaims],[EVIDENCE_ITEMS,scoped.legacyEvidence]]){
  assert.deepEqual(projected.map(r=>{const {scopeStatus,scopeReason,scopeReview,publicUse,relatedCoreIds,...original}=r;return original}),old,"R9 historical registry fields preserved");
 }
 const researchHtml=outputs["history-research.html"];
 for(const name of ["index.html","merit.html","history.html"])assertStoryScopeIsolation(outputs[name],name);
 const pendingQuorum=researchHtml.match(/<aside id="quorum-sarva-partial" data-scope="PENDING"[^>]*>[\s\S]*?<\/aside>/)?.[0];
 assert.ok(pendingQuorum,"R9 research-only quorum original");
 assert.ok(outputs["history.html"].includes('id="quorum-sarva-partial" class="story-subbox" data-r9-research-route="PENDING"'));
 assert.ok(outputs["history.html"].includes('href="./history-research.html#quorum-sarva-partial"'));
 assert.throws(()=>assertStoryScopeIsolation(outputs["history.html"]+pendingQuorum,"history.html"),/R9_RESEARCH_ONLY_SCOPE_IN_STORY/);
 assert.throws(()=>assertStoryScopeIsolation(outputs["history.html"]+pendingQuorum.replace(' data-scope="PENDING"',''),"history.html"),/R9_QUORUM_PENDING_BODY_IN_STORY/);
 assert.throws(()=>assertStoryScopeIsolation(outputs["index.html"]+'<aside data-scope="EXCLUDED">archive only</aside>',"index.html"),/R9_RESEARCH_ONLY_SCOPE_IN_STORY/);

 assert.throws(()=>validateCoreResearchCards(researchHtml.replace('data-scope="CORE" id="c02-001-r9-01"','data-scope="PENDING" id="c02-001-r9-01"'),scoped.core),/R9_CORE_CARD_COVERAGE/);
 const card=researchHtml.match(/<article class="card-box" data-scope="CORE" id="c02-001-r9-01">[\s\S]*?<\/article>/)?.[0];
 assert.ok(card);
 assert.throws(()=>validateCoreResearchCards(researchHtml.replace(card,card.replace(/<a href="[^"]+"/,'<a href="https://example.invalid/wrong-source"')),scoped.core),/R9_CORE_CARD_CONTENT/);
 console.log("R9_REGISTRY_PROJECTION_PASS: "+JSON.stringify({coreClaims:scoped.core.claims.length,qualifiedWitnessRecords:scoped.core.evidence.length,legacyClaims:scoped.legacyClaims.length,legacyEvidence:scoped.legacyEvidence.length,archiveRows:scoped.coverage.length,archiveUnreviewed:1124}));
  // Explicit admitted IDs: replacing an earlier CORE, duplicating one, or leaking an unrelated CORE must fail even if the count matches.
  const expectedCoreIds = checkAdmittedCoreCoverage(researchHtml,scoped.core);
 assert.deepEqual(buildIntegratedMigration({...args,claims:CLAIMS.map(c=>({...c,plain:"EXCLUDED_LEGACY_BODY"})),evidence:EVIDENCE_ITEMS.map(e=>({...e,title:"EXCLUDED_LEGACY_CARD",summary:"EXCLUDED_LEGACY_BODY"}))}),outputs);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="s22-dossier"','id="missing"')}),/S22_REAL_LAB_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E31")}),/S22_REAL_LAB_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E22")}),/S15_REAL_SIX_DIRECTIONS_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyResearchHtml:args.historyResearchHtml+'<section id="not-reviewed"></section>'}),/LEGACY_UNREVIEWED_SECTION/);
 for(const [name,source] of Object.entries({"index.html":args.indexHtml,"merit.html":args.meritHtml,"history.html":args.historyHtml,"history-research.html":args.historyResearchHtml})){
  const ids=new Set([...outputs[name].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  for(const m of source.matchAll(/<section\b[^>]*\bid="([^"]+)"/g))assert.ok(ids.has(m[1]),"legacy section missing "+name+"#"+m[1]);
 }
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E14")}),/S09_REAL_TRANSMISSION_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="china"','id="missing"')}),/S15_REAL_SIX_DIRECTIONS_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E06")}),/S03_REAL_EVIDENCE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="s03-diary-card"','id="missing"')}),/S03_EXISTING_CONTROLS/);


 // Deep bookmarks refer only to actual registered legacy claims/evidence, never their raw text.
 const oldResearchIds=new Set([...args.historyResearchHtml.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
 const newResearchIds=new Set([...outputs["history-research.html"].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
 const registeredResearchIds=[...CLAIMS,...EVIDENCE_ITEMS].map(r=>r.id.toLowerCase()).filter(id=>oldResearchIds.has(id));
 assert.equal(registeredResearchIds.length,209);
 assert.ok(registeredResearchIds.every(id=>newResearchIds.has(id)));
 assert.equal([...outputs["history-research.html"].matchAll(/data-r9-deep-door=/g)].length,160); // C13-003/E74 now also resolve to qualified portions.

 // Original precise locations and chapter links are preserved without reviving the source-restoration DOM.
 const exactArchiveIds=[...archive.unitIds,...archive.sectionIds];
 const sourceTags=new Map([...outputs["history-research.html"].matchAll(/<[^>]+\bid="(src-(?:hist|discern|early)-(?:l\d+|ch\d+))"[^>]*>/g)].map(m=>[m[1],m[0]]));
 assert.equal(sourceTags.size,exactArchiveIds.length);
 assert.ok(exactArchiveIds.every(id=>oldResearchIds.has(id)&&newResearchIds.has(id)&&sourceTags.has(id)));
 assert.equal([...sourceTags.values()].filter(t=>t.includes('data-archive-kind="unit"')).length,885);
 assert.equal([...sourceTags.values()].filter(t=>t.includes('data-archive-kind="chapter"')).length,48);
 assert.equal([...sourceTags.values()].filter(t=>t.includes('data-archive-review="R9_A5"')&&t.includes('data-archive-scope="EXCLUDED"')).length,31);
 assert.equal([...sourceTags.values()].filter(t=>t.includes('data-archive-review="R9_A5"')&&t.includes('data-archive-scope="PENDING"')).length,7);
 assert.equal([...sourceTags.values()].filter(t=>t.includes('data-archive-review="UNREVIEWED"')&&t.includes('data-archive-scope="PENDING"')).length,895);
 assert.equal([...sourceTags.values()].filter(t=>t.includes("data-r9-source-door")).length,818);
 assert.ok([...sourceTags.values()].every(t=>!t.includes('data-scope="CORE"')&&!t.includes('data-archive-scope="CORE"')));
 assert.ok([...sourceTags.values()].filter(t=>t.includes('data-archive-scope="EXCLUDED"')).every(t=>t.includes("data-r9-source-door")));
 const archived=outputs["history-research.html"].match(/<aside id="r9-source-bookmarks"[\s\S]*?<\/aside>/)?.[0]||"";
 assert.ok(archived.includes('href="#library"')&&!archived.includes("Nattier")&&!archived.includes("心經")&&!archived.includes("楞嚴經"));
 assert.throws(()=>buildIntegratedMigration({...args,scopePlan:args.scopePlan.replace("### A6.","### Missing A6.")}),/ARCHIVE_SCOPE_PLAN_MISSING/);
 assert.throws(()=>buildIntegratedMigration({...args,scopePlan:args.scopePlan.replace("| SRC-HIST-L0407 | INVENTORY_ONLY |","| SRC-HIST-L0407 | SEMANTIC_VERIFIED |")}),/ARCHIVE_SCOPE_HISTORICAL_STATE/);
 assert.throws(()=>buildIntegratedMigration({...args,scopePlan:args.scopePlan.replace("| SRC-HIST-L0408 | INVENTORY_ONLY |","| SRC-HIST-L0407 | INVENTORY_ONLY |")}),/ARCHIVE_SCOPE_UNIT/);
 assert.throws(()=>buildIntegratedMigration({...args,scopePlan:args.scopePlan.replace("| SRC-HIST-L0407 | INVENTORY_ONLY |\n","")}),/ARCHIVE_SCOPE_INCOMPLETE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyResearchHtml:args.historyResearchHtml.replace('id="src-hist-l0426"','id="missing-source-unit"')}),/ARCHIVE_ORIGINAL_ANCHORS/);
 // Preserve 95 historical rows without requiring public restoration of unqualified URLs.
 const legacyAudit=auditLegacyUrlIsolation(args.legacyUrls,outputs,args.scopePlan,CLAIMS,EVIDENCE_ITEMS);
 assert.equal(legacyAudit.length,95);
 assert.equal(legacyAudit.filter(r=>r.route==="RELATED_CORE_READING").length,20);
 assert.equal(legacyAudit.filter(r=>r.route==="ARCHIVE_ONLY").length,73);
 assert.equal(legacyAudit.filter(r=>r.route==="SITE_PAGE").length,1);
 assert.equal(legacyAudit.filter(r=>r.route==="ASSET_PENDING").length,1);
 assert.ok(legacyAudit.filter(r=>r.route==="RELATED_CORE_READING").every(r=>r.oldRecordScope==="PENDING"&&r.source!==r.url));
 const oldExcluded=legacyAudit.find(r=>r.oldRecordScope==="EXCLUDED");
 const oldPending=legacyAudit.find(r=>r.route==="ARCHIVE_ONLY"&&r.oldRecordScope==="PENDING");
 for(const item of [oldExcluded,oldPending]){
  assert.throws(()=>auditLegacyUrlIsolation(args.legacyUrls,{...outputs,"history.html":outputs["history.html"]+'<a href="'+item.url+'">old link</a>'},args.scopePlan,CLAIMS,EVIDENCE_ITEMS),/LEGACY_URL_UNREVIEWED_PUBLIC/);
  assert.throws(()=>auditLegacyUrlIsolation(args.legacyUrls,{...outputs,"r9-history.js":outputs["r9-history.js"]+'\nconst poison='+JSON.stringify(item.url)+';'},args.scopePlan,CLAIMS,EVIDENCE_ITEMS),/LEGACY_URL_UNREVIEWED_PUBLIC/);
 }
 const relocatedExample=legacyAudit.find(r=>r.route==="RELATED_CORE_READING");
 assert.throws(()=>auditLegacyUrlIsolation(args.legacyUrls,{...outputs,"history-research.html":outputs["history-research.html"].replaceAll('href="'+relocatedExample.source+'"','href="https://example.invalid/unreviewed"')},args.scopePlan,CLAIMS,EVIDENCE_ITEMS),/LEGACY_URL_PRECISE_ROUTE/);
 assert.throws(()=>auditLegacyUrlIsolation(args.legacyUrls.trim().split("\n").slice(0,-1).join("\n"),outputs,args.scopePlan,CLAIMS,EVIDENCE_ITEMS),/LEGACY_URL_ARCHIVE_SHAPE/);
 assert.ok(archived.length<200000,"archive bookmark markup should not grow back to the verbose 172 representation");



 const scopeDecisions=parseLegacyScopeDecisions(args.scopePlan,CLAIMS,EVIDENCE_ITEMS);
 const tally=m=>Object.fromEntries(["PENDING","EXTERNAL","EXCLUDED"].map(k=>[k,[...m.values()].filter(x=>x.scopeStatus===k).length]));
 assert.deepEqual(tally(scopeDecisions.claims),{PENDING:43,EXTERNAL:10,EXCLUDED:33});
 assert.deepEqual(tally(scopeDecisions.evidence),{PENDING:49,EXTERNAL:10,EXCLUDED:64});
 for(const [id,decision] of [...scopeDecisions.claims,...scopeDecisions.evidence]){
  const tag=outputs["history-research.html"].match(new RegExp('<[^>]+\\bid="'+id.toLowerCase()+'"[^>]*>'))?.[0]||"";
  assert.ok(tag.includes('data-legacy-scope="'+decision.scopeStatus+'"'),"missing explicit legacy scope "+id);
  if(decision.scopeStatus==="EXCLUDED")assert.ok(tag.includes('data-legacy-route="archive-notice"'),"excluded record must not use direct content anchor "+id);
 }
 for(const id of ["e07b","e35","e57","e65","e66","e75","e76","e79","e82","e110"]){
  const tag=outputs["history-research.html"].match(new RegExp('<div id="'+id+'"[^]*?</div>'))?.[0]||"";
  assert.ok(tag.includes('data-legacy-scope="EXCLUDED"')&&tag.includes('href="#library"'),"excluded scope notice "+id);
  assert.ok(!tag.includes("閱讀已遷移命題")&&!/href="#c\d/.test(tag),"excluded legacy edge must not become a new evidence link "+id);
 }
 const pendingE04=outputs["history-research.html"].match(/<div id="e04"[^]*?<\/div>/)?.[0]||"";
 assert.ok(pendingE04.includes('data-legacy-scope="PENDING"')&&pendingE04.includes('href="#c01-001-r9-01"')&&pendingE04.includes("不代表這份舊證據已通過資格檢查")&&pendingE04.includes("相關閱讀（非此卡證據）"),"keep the pending evidence route with a non-endorsement notice");
 for(const [id,d] of [...scopeDecisions.claims,...scopeDecisions.evidence]){
  if(d.scopeStatus==="PENDING")continue;
  const notice=outputs["history-research.html"].match(new RegExp('<div id="'+id.toLowerCase()+'"[^]*?</div>'))?.[0]||"";
  if(notice.includes('data-legacy-route="archive-notice"'))assert.ok(!/href="#c\d/.test(notice),"nonpending archive notice must not link CORE "+id);
 }
 assert.throws(()=>parseLegacyScopeDecisions(args.scopePlan.replace("### A3.","### Missing."),CLAIMS,EVIDENCE_ITEMS),/LEGACY_SCOPE_PLAN_MISSING/);
 assert.throws(()=>parseLegacyScopeDecisions(args.scopePlan.replace("`C01-001`、`C02-001`","`C01-001`、`C01-001`"),CLAIMS,EVIDENCE_ITEMS),/LEGACY_SCOPE_ID/);
 assert.throws(()=>parseLegacyScopeDecisions(args.scopePlan.replace("`C01-001`、`C02-001`","`C01-001`、`C99-999`"),CLAIMS,EVIDENCE_ITEMS),/LEGACY_SCOPE_ID/);
 assert.throws(()=>parseLegacyScopeDecisions(args.scopePlan.replace("PENDING／共同候選優先 | 20","CORE／共同候選優先 | 20"),CLAIMS,EVIDENCE_ITEMS),/LEGACY_SCOPE_GROUP/);
 assert.throws(()=>parseLegacyScopeDecisions(args.scopePlan.replace("PENDING／共同候選優先 | 20","PENDING／共同候選優先 | 19"),CLAIMS,EVIDENCE_ITEMS),/LEGACY_SCOPE_ROW/);

 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E23")}),/S15_REAL_FOOD_ROUTE/);
 for(const id of ["E77","E78"])assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!==id)}),/S13_REAL_EMPTY_MIDDLE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E56")}),/S10_REAL_COUNCIL_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E81")}),/S13_REAL_PATIENCE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E74")}),/S13_REAL_QUEST_ROUTE/);
 assert.ok(!buildIntegratedMigration({...args,historyResearchHtml:args.historyResearchHtml+'<div id="e999999"></div>'})["history-research.html"].includes('id="e999999"'));
 const model=makeFourDeskModel(deskCases);assert.equal(model.decide("align"),false);assert.equal(model.inspect("pali"),false);
 for(const c of deskCases){model.chooseVisitor(c.id);model.capture();model.inspect("pali");assert.equal(model.decide(c.expected),false);model.inspect("han");assert.equal(model.decide(c.expected),true);assert.equal(model.snapshot().current.valid,true)}
 assert.equal(model.snapshot().complete,true);model.switchContext("modern");assert.equal(model.snapshot().complete,false);model.switchContext("canon");assert.equal(model.snapshot().complete,true);model.chooseVisitor("v1");model.decide("conflict");assert.equal(model.snapshot().complete,false);model.decide("align");assert.equal(model.snapshot().complete,true);model.shortcut("believe");assert.equal(model.snapshot().complete,false);model.reset();assert.equal(model.snapshot().complete,false);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E02")}),/S01_REAL_EVIDENCE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="s-worship"','id="missing"')}),/MERIT_ACTUAL_WORSHIP_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E07")}),/S04_REAL_EVIDENCE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="s-velama"','id="missing"')}),/MERIT_ACTUAL_VELAMA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replaceAll("第221經","缺失")}),/FIRST_ACTUAL_ARROW_RAFT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="s-metta"','id="missing"')}),/MERIT_ACTUAL_METTA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="s-robe"','id="missing"')}),/MERIT_ACTUAL_ROBE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-footprints"','id="missing"')}),/FIRST_ACTUAL_TRACK_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="s-vaccha"','id="missing"')}),/MERIT_ACTUAL_GIVE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="s-dead"','id="missing"')}),/MERIT_ACTUAL_DEAD_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-elephant"','id="missing"')}),/FIRST_ACTUAL_ELEPHANT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-4"','id="missing"')}),/FIRST_ACTUAL_SALT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="s-gift"','id="missing"')}),/MERIT_ACTUAL_KING_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-1"','id="missing"')}),/FIRST_ACTUAL_KAMMA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-2"','id="missing"')}),/FIRST_ACTUAL_LIFE_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-3"','id="missing"')}),/FIRST_ACTUAL_ANG_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-6"','id="missing"')}),/FIRST_ACTUAL_TEN_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-brahma"','id="missing"')}),/FIRST_ACTUAL_BRAHMA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,indexHtml:args.indexHtml.replace('id="source-path"','id="missing"')}),/FIRST_ACTUAL_FRUIT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="myths"','id="missing"')}),/MERIT_ACTUAL_CAUSAL_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,meritHtml:args.meritHtml.replace('id="practice"','id="missing"')}),/MERIT_ACTUAL_PRACTICE_ROUTE/);
 assert.equal(outputs["index.html"].includes("T0600"),false);assert.equal(outputs["index.html"].includes("toh154"),false);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-four-defeats"','id="missing"')}),/S11_REAL_VINAYA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E40")}),/S11_REAL_VINAYA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="s-core"','id="missing"')}),/S11_REAL_TRUTH_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E17")}),/S11_REAL_TRUTH_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="s-core-variants"','id="missing"')}),/S11_REAL_ANATTA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E17B")}),/S11_REAL_ANATTA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('data-field-row="src-early-l0259"','data-field-row="missing"')}),/S11_REAL_DEPENDENT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E33")}),/S11_REAL_DEPENDENT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('data-field-row="src-early-l0260"','data-field-row="missing"')}),/S11_REAL_EIGHTFOLD_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('data-field-row="src-early-l0261"','data-field-row="missing"')}),/S11_REAL_MINDFULNESS_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('data-field-row="src-early-l0238"','data-field-row="missing"')}),/S11_REAL_JHANA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E39")}),/S11_REAL_MONEY_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E45")}),/S11_REAL_SIMA_ROUTE/);
  assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E41")}),/S11_REAL_QUORUM_ROUTE/);
  assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-quorum-comparison"','id="missing"')}),/S11_REAL_QUORUM_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-sima-comparison"','id="missing"')}),/S11_REAL_SIMA_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-money-comparison"','id="missing"')}),/S11_REAL_MONEY_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-invitation-comparison"','id="missing"')}),/S11_REAL_INVITATION_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E50")}),/S11_REAL_INVITATION_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E49")}),/S11_REAL_RETREAT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E51")}),/S11_REAL_ADMONITION_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E52")}),/S11_REAL_TRAINING_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-training-comparison"','id="missing"')}),/S11_REAL_TRAINING_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-admonition-comparison"','id="missing"')}),/S11_REAL_ADMONITION_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="vinaya-retreat-comparison"','id="missing"')}),/S11_REAL_RETREAT_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,historyHtml:args.historyHtml.replace('id="early-nuns-witness"','id="missing"')}),/S20_REAL_WOMEN_ROUTE/);
 assert.throws(()=>buildIntegratedMigration({...args,evidence:EVIDENCE_ITEMS.filter(e=>e.id!=="E64")}),/S20_REAL_WOMEN_ROUTE/);
 assert.equal(outputs["history.html"].includes("mā anussavena"),false);assert.equal(outputs["merit.html"].includes("起於世間不可樂想"),false);
 const root=resolve("qa-screenshots/r9-integrated");const verifiedPackage=await stageScopedAssets(root,outputs,{mkdirSync,writeFileSync,copyFileSync,rmSync,statSync,resolve,dirname},{reuse:process.argv.includes("--use-prebuilt")});
 const browser=await chromium.launch({headless:true});
 try{
  const url=pathToFileURL(resolve(root,"history.html")).href;
  const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  const l=s=>page.locator(s);
  async function waitForIntegratedPage(){
   await page.waitForLoadState("domcontentloaded");
   const interactive=/(?:^|\/)(?:index|merit|history)\.html$/.test(new URL(page.url()).pathname);
   await l('html[data-r9-reading-ready="true"].enhanced').waitFor({state:"attached"});
   if(interactive){
    assert.equal(await l("body").getAttribute("data-r9-mode"),"stories");
    await l('html[data-r9-ready="true"].enhanced').waitFor({state:"attached"});
   }else{
    assert.equal(await l("body").getAttribute("data-r9-mode"),"research");
    assert.equal(await l('html[data-r9-ready]').count(),0,"research page must never report story initialization");
   }
   assert.deepEqual(errors,[]);
  }
  const goto=async target=>{await page.goto(target);await waitForIntegratedPage()};
  const click=async s=>{
   const el=l(s),href=await el.getAttribute("href");
   const target=href&&/^\.\/(?:index|merit|history|history-research)\.html(?:#.*)?$/.test(href)?new URL(href,page.url()).href:null;
   await el.click();
   if(target){await page.waitForURL(target);await waitForIntegratedPage()}
  };
  // Each chapter has an immediately usable first-story/reading route and a way back.
  // No extra teaching claims, no JS dependency for entry navigation.
  const entryPages=[["index.html","other-stories"],["merit.html","story"],["history.html","four"],["history-research.html","library"]];
  const searchCases=[["生活故事總覽","./index.html#other-stories"],["隨藍","./merit.html#story"],["四大教法","./history.html#four"],["原典索引","./history-research.html#library"],["慈心","./merit.html#metta"],["善友","./history.html#successor-c00-025-r9-01"],["善知識","./history.html#successor-c00-025-r9-01"],["波羅夷","./history.html#vinaya-four-defeats"],["布薩","./history.html#vinaya-uposatha-comparison"],["收錢","./history.html#vinaya-money-comparison"],["金銀","./history.html#vinaya-money-comparison"],["結界","./history.html#vinaya-sima-comparison"],["羯磨","./history.html#vinaya-quorum-comparison"],["四聖諦","./history.html#four-truths"],["四念處","./history.html#mindfulness-four"],["說謊","./history.html#rahula"],["吃肉","./history.html#food-table"]];
  const startContext=await browser.newContext({viewport:{width:320,height:740},javaScriptEnabled:false});
  try{
   const startPage=await startContext.newPage();
   for(const [name,id] of entryPages){
    await startPage.goto(pathToFileURL(resolve(root,name)).href);
    const start=startPage.locator("#r9-start-reading");
    assert.equal(await start.count(),1);
    assert.equal(await startPage.locator("main > .container#top").count(),1,"R9 legacy top bookmark "+name);
    assert.equal(await startPage.locator("h1#r9-page-start").count(),1,"R9 accessible reading heading "+name);
    assert.equal(await start.getAttribute("href"),"#"+id);
    assert.ok(await start.isVisible());
    const box=await start.boundingBox();
    assert.ok(box&&box.width>=48&&box.height>=48,"R9 entry touch target "+name);
    assert.ok(box.y>=0&&box.y+box.height<=740,"R9 primary entry must fit first 320px viewport "+name);
    assert.match(await startPage.locator("#r9-preview-note").textContent(),/內容仍在完善，尚未正式發布/);
    for(const link of await startPage.locator("#r9-quick-nav a").all()){const b=await link.boundingBox();assert.ok(b&&b.width>=48&&b.height>=48,"R9 quick navigation touch target "+name);}
    assert.ok(box.y<400,"R9 start should appear earlier than batch 176 "+name);
    assert.ok(await startPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"R9 entry overflow "+name);
    await startPage.screenshot({path:resolve(root,"..","r9-integrated-entry-"+name.replace(".html","")+"-320-nojs.png")});
    await start.click();
    assert.equal(new URL(startPage.url()).hash,"#"+id);
    assert.equal(await startPage.locator("#"+id).count(),1);
    const back=startPage.locator("#r9-back-to-start");
    await back.click();assert.equal(new URL(startPage.url()).hash,"#r9-page-start");
    assert.equal(await startPage.locator("#r9-page-intro").isVisible(),true);
    await startPage.locator("#r9-topics summary").click();
    const topicHrefs=await startPage.locator("#r9-topics nav a").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href")));
    assert.equal(topicHrefs.length,57,"R9 complete topic index "+name);assert.equal(new Set(topicHrefs).size,topicHrefs.length,"R9 unique topic routes "+name);
    for(const [target,anchor] of entryPages){assert.ok(topicHrefs.includes("./"+target+"#"+anchor),"R9 primary route missing from full index "+target);assert.equal(await startPage.locator('#r9-topics nav a[href="./'+target+'#'+anchor+'"]').isVisible(),true);}
    for(const anchor of ["four-truths","five-aggregates","dependent-origination","eightfold-path","successor-c00-025-r9-01","mindfulness-four","jhana-similes","vinaya-four-defeats","vinaya-uposatha-comparison","vinaya-money-comparison","vinaya-sima-comparison","vinaya-quorum-comparison","vinaya-retreat-comparison","vinaya-admonition-comparison","vinaya-training-comparison","vinaya-invitation-comparison"]){const href="./history.html#"+anchor;assert.ok(topicHrefs.includes(href),"R9 missing S11 direct route "+name+" "+anchor);const link=startPage.locator('#r9-topics nav a[href="'+href+'"]');assert.equal(await link.isVisible(),true);const b=await link.boundingBox();assert.ok(b&&b.width>=48&&b.height>=48,"R9 S11 topic touch target "+anchor);}
    assert.equal(await startPage.locator("#r9-topic-search").isVisible(),false);
   }
  }finally{await startContext.close();}
  await goto(url);
  for(const img of await l("img.stage-art").all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());assert.equal(await img.evaluate(i=>i.naturalWidth),1200);}
  assert.equal(await l("img.stage-art").count(),6);
  await l("#s03-sort-0").waitFor({state:"visible"});
  assert.equal(await l("#four #s01-desk").count(),1);assert.equal(await l("#four #kamma-record").count(),0);assert.deepEqual(errors,[]);
  assert.equal(await l("#s03-diary-review").isDisabled(),true);
  assert.equal(await l("section[data-station]").count(),6);
  assert.equal(await l("#truth-wheel").getAttribute("transform"),"rotate(0 160 76)");
  await click("#truth-next");assert.equal(await l("#truth-wheel").getAttribute("transform"),"rotate(120 160 76)");assert.match(await l("#truth-task-1").textContent(),/斷除苦的集起/);
  await click("#truth-han");assert.match(await l("#truth-task-1").textContent(),/已知當斷/);assert.equal(await l("#truth-locator").textContent(),"T02.103c17–24");assert.deepEqual(await l("#four-truths a[id^=truth-passage-]").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c17","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c19","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c20","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c22"]);assert.equal(await l("#truth-han").getAttribute("aria-pressed"),"true");
  await click("#truth-next");assert.equal(await l("#truth-wheel").getAttribute("transform"),"rotate(240 160 76)");assert.match(await l("#truth-status").textContent(),/不代表已完成/);
  await click("#truth-next");assert.equal(await l("#truth-wheel").getAttribute("transform"),"rotate(0 160 76)");await click("#truth-prev");assert.equal(await l("#truth-wheel").getAttribute("transform"),"rotate(240 160 76)");await click("#truth-reset");assert.equal(await l("#truth-task-0").textContent(),"這是苦聖諦");assert.deepEqual(await l("#four-truths a[id^=truth-passage-]").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/sn56.11/pli/ms#5.1","https://suttacentral.net/sn56.11/pli/ms#6.1","https://suttacentral.net/sn56.11/pli/ms#7.1","https://suttacentral.net/sn56.11/pli/ms#8.1"]);
  await click("#s-core a");assert.equal(await l('#early-core [data-scope="CORE"] li').count(),2);await click('#early-core a[href="./history.html#four-truths"]');
  assert.equal(await l("#anatta-release").isDisabled(),true);assert.equal(await l("#anatta-steam").getAttribute("opacity"),"1");await click("#anatta-record");const teaSaved=await l("#anatta-before-0").textContent();
  await click("#anatta-touch");assert.equal(await l("#anatta-cup").getAttribute("transform"),"translate(78 -28)");assert.equal(await l("#anatta-before-0").textContent(),teaSaved);assert.match(await l("#anatta-now-1").textContent(),/不舒服/);
  await click("#anatta-cool");assert.equal(await l("#anatta-steam").getAttribute("opacity"),"0");assert.match(await l("#anatta-now-1").textContent(),/舒適/);assert.equal(await l("#anatta-cool").isDisabled(),true);
  await click("#anatta-light");assert.equal(await l("#anatta-cup-body").getAttribute("fill"),"#4e80b1");assert.match(await l("#anatta-now-2").textContent(),/藍色/);
  await l("#anatta-version").selectOption("sa");assert.match(await l("#anatta-version-text").textContent(),/不得/);assert.deepEqual(await l("#anatta-version-loc a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c15","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c19","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c24"]);await l("#anatta-version").selectOption("mahi");assert.deepEqual(await l("#anatta-version-loc a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a17","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a20"]);await l("#anatta-version").selectOption("sa");assert.equal(await l("#anatta-before-0").textContent(),teaSaved);assert.equal(await l("#anatta-cup").getAttribute("transform"),"translate(78 -28)");
  await click("#anatta-release");assert.equal(await l("#anatta-cup").getAttribute("transform"),"translate(0 0)");await click("#anatta-reset");assert.equal(await l("#anatta-steam").getAttribute("opacity"),"1");assert.equal(await l("#anatta-before-0").textContent(),"尚未留存先前記錄");assert.equal(await l("#anatta-version").inputValue(),"pali");
  await click("#s-core-variants a");assert.equal(await l('#anatta-research [data-scope="CORE"] li').count(),5);assert.deepEqual(await l('#anatta-research [data-anatta-edition] a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/sn22.59/pli/ms#2.1","https://suttacentral.net/sn22.59/pli/ms#6.1","https://suttacentral.net/sn22.59/pli/ms#7.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c15","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c19","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c24","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a12","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a17","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a23","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a17","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a20","https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b16","https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b20","https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128c02"]);assert.equal(await l('#e17b[data-scope="PENDING"]').count(),1);await click('#anatta-research a[href="./history.html#five-aggregates"]');
  assert.equal(await l("#dep-back").isDisabled(),true);await click("#dep-next");await click("#dep-next");assert.equal(await l('#dependent-origination [data-shown="true"]').count(),2);
  for(const [i,pali,han] of [["0","https://suttacentral.net/sn12.2/pli/ms#14.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a17"],["1","https://suttacentral.net/sn12.2/pli/ms#13.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a25"],["2","https://suttacentral.net/sn12.2/pli/ms#12.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a26"],["3","https://suttacentral.net/sn12.2/pli/ms#11.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a28"],["4","https://suttacentral.net/sn12.2/pli/ms#10.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b02"],["5","https://suttacentral.net/sn12.2/pli/ms#9.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b04"],["6","https://suttacentral.net/sn12.2/pli/ms#8.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b06"],["7","https://suttacentral.net/sn12.2/pli/ms#7.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b07"],["8","https://suttacentral.net/sn12.2/pli/ms#6.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b08"],["9","https://suttacentral.net/sn12.2/pli/ms#5.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b09"],["10","https://suttacentral.net/sn12.2/pli/ms#4.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b10"],["11","https://suttacentral.net/sn12.2/pli/ms#3.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b13"]]){await l("#dep-inspect").selectOption(i);assert.equal(await l("#dep-pali-source").getAttribute("href"),pali);assert.equal(await l("#dep-han-source").getAttribute("href"),han);}
  await l("#dep-inspect").selectOption("3");assert.match(await l("#dep-pali").textContent(),/作意/);assert.match(await l("#dep-han").textContent(),/四無色陰/);assert.equal(await l('#dependent-origination [data-shown="true"]').count(),2);
  await click("#dep-cease");assert.equal(await l('#dependent-origination [data-shown="true"]').count(),0);assert.match(await l("#dep-formula").textContent(),/無明滅/);await click("#dep-next");
  await click("#dep-arise");assert.equal(await l('#dependent-origination [data-shown="true"]').count(),2);await click("#dep-back");assert.equal(await l('#dependent-origination [data-shown="true"]').count(),1);
  await click("#dep-cease");assert.equal(await l('#dependent-origination [data-shown="true"]').count(),1);for(let i=1;i<12;i++)await click("#dep-next");assert.equal(await l("#dep-next").isDisabled(),true);assert.match(await l("#dep-count").textContent(),/不表示現實的苦已止息/);
  await click("#dep-reset");assert.equal(await l('#dependent-origination [data-shown="true"]').count(),0);assert.equal(await l("#dep-arise").getAttribute("aria-pressed"),"true");
  await click("#dep-source");assert.equal(await l('#dependent-research [data-scope="CORE"] li').count(),4);assert.equal(await l('#dependent-research [data-scope="PENDING"]').count(),1);await click('#dependent-research a[href="./history.html#dependent-origination"]');
  assert.equal(await l("#path-inbox").textContent(),"群組目前未收到訊息。");assert.equal(await l("#path-correct").isDisabled(),true);
  await click("#path-send");assert.match(await l("#path-inbox").textContent(),/偷了零錢/);
  await click("#path-inspect");assert.match(await l("#path-receipt").textContent(),/不能證明故意偷竊/);
  await click("#path-revise");assert.match(await l("#path-draft").textContent(),/先請店員核對/);assert.match(await l("#path-inbox").textContent(),/偷了零錢/);
  await click("#path-correct");assert.match(await l("#path-correction").textContent(),/先請店員核對/);assert.match(await l("#path-inbox").textContent(),/偷了零錢/);
  await click("#path-reset");await click("#path-inspect");await click("#path-revise");await click("#path-send");assert.match(await l("#path-inbox").textContent(),/先請店員核對/);assert.equal(await l("#path-correct").isDisabled(),true);
  await click("#path-source");assert.equal(await l('#eightfold-research [data-scope="CORE"] li').count(),4);await click('#eightfold-research a[href="./history.html#eightfold-path"]');assert.equal(await l('#successor-c00-025-r9-01[data-scope="CORE"] li').count(),3);await click('#successor-c00-025-r9-01 a[href="./history-research.html#successor-c00-025-r9-01-research"]');assert.equal(await l('#c00-025-r9-01[data-scope="CORE"] li').count(),3);await click('#successor-c00-025-r9-01-research a[href="./history.html#successor-c00-025-r9-01"]');await click('#successor-c00-025-r9-01 a[href="#eightfold-path"]');
  assert.match(await l("#path-static").textContent(),/遠離殺生、不與取、非梵行/);
  for(const [i,readings] of [[1,[["https://suttacentral.net/sn45.8/pli/ms#3.1","SN45.8:3.1–3.3"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a04","T02.203a04–09"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0735c13","T01.735c13–27"]]],[2,[["https://suttacentral.net/sn45.8/pli/ms#4.1","SN45.8:4.1–4.3"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a09","T02.203a09–10"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0735c28","T01.735c28–736a07"]]],[3,[["https://suttacentral.net/sn45.8/pli/ms#5.1","SN45.8:5.1–5.3"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a10","T02.203a10–11"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0736a07","T01.736a07–15"]]],[4,[["https://suttacentral.net/sn45.8/pli/ms#6.1","SN45.8:6.1–6.3"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a11","T02.203a11–12"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0736a15","T01.736a15–24"]]],[5,[["https://suttacentral.net/sn45.8/pli/ms#7.1","SN45.8:7.1–7.3"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a12","T02.203a12–13"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0736a24","T01.736a24–736b08"]]],[6,[["https://suttacentral.net/sn45.8/pli/ms#8.1","SN45.8:8.1–8.6"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a13","T02.203a13–15"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0736b08","T01.736b08–14"]]],[7,[["https://suttacentral.net/sn45.8/pli/ms#9.1","SN45.8:9.1–9.6"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a15","T02.203a15–16"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0736b14","T01.736b14–16"]]],[8,[["https://suttacentral.net/sn45.8/pli/ms#10.1","SN45.8:10.1–10.6"],["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a16","T02.203a16–17"],["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0736b16","T01.736b16–17"]]]]){const row=l("#path-reading-"+i);assert.equal(await row.locator("a").count(),3);for(const [n,[url,label]] of readings.entries()){assert.equal(await row.locator("a").nth(n).getAttribute("href"),url);assert.equal(await row.locator("a").nth(n).textContent(),label);}}
  assert.match(await l("#path-reading-4").textContent(),/非梵行/);assert.match(await l("#path-reading-4").textContent(),/邪婬/);
  await click("#mind-record");const savedMind=await l("#mind-before-0").textContent();
  await click("#mind-posture");assert.equal(await l("#mind-person").getAttribute("transform"),"translate(62 -8)");assert.equal(await l("#mind-before-0").textContent(),savedMind);
  await click("#mind-notice");assert.equal(await l("#mind-phone").getAttribute("opacity"),"1");assert.match(await l("#mind-now-2").textContent(),/心有欲貪/);assert.match(await l("#mind-now-3").textContent(),/欲貪蓋/);
  await click("#mind-putaway");assert.equal(await l("#mind-phone").getAttribute("opacity"),".2");assert.match(await l("#mind-now-3").textContent(),/不等於永久斷除/);assert.equal(await l("#mind-before-0").textContent(),savedMind);
  await click("#mind-reset");assert.equal(await l("#mind-before-0").textContent(),"尚未留存");assert.equal(await l("#mind-putaway").isDisabled(),true);
  await click("#mind-source");assert.equal(await l('#mindfulness-research [data-scope="CORE"] li').count(),2);assert.equal(await l('#mindfulness-research [data-scope="PENDING"]').count(),1);await click('#mindfulness-research a[href="./history.html#mindfulness-four"]');
  assert.deepEqual(await l("#jh-loc a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/mn39/pli/ms#15.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c20"]);assert.equal(await l("#jh-undo").isDisabled(),true);await click("#jh-add");await click("#jh-add");assert.equal(await l("#jh-fill-0-1").getAttribute("opacity"),"1");
  await click("#jh-choice-1");assert.deepEqual(await l("#jh-loc a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/mn39/pli/ms#16.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c27"]);assert.equal(await l("#jh-scene-0").isVisible(),false);assert.equal(await l("#jh-scene-1").isVisible(),true);assert.equal(await l("#jh-fill-1-0").getAttribute("opacity"),"0");await click("#jh-add");
  await click("#jh-choice-0");assert.equal(await l("#jh-fill-0-1").getAttribute("opacity"),"1");await click("#jh-undo");assert.equal(await l("#jh-fill-0-1").getAttribute("opacity"),"0");
  await click("#jh-choice-2");assert.deepEqual(await l("#jh-loc a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/mn39/pli/ms#17.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0583a07"]);await click("#jh-add");assert.equal(await l("#jh-fill-2-0").getAttribute("opacity"),"1");
  await click("#jh-choice-3");assert.deepEqual(await l("#jh-loc a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/mn39/pli/ms#18.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0583a15"]);for(let i=0;i<3;i++)await click("#jh-add");assert.equal(await l("#jh-add").isDisabled(),true);assert.match(await l("#jh-status").textContent(),/不表示達到任何禪定/);await click("#jh-reset");assert.equal(await l("#jh-fill-3-0").getAttribute("opacity"),"0");await click("#jh-choice-1");assert.equal(await l("#jh-fill-1-0").getAttribute("opacity"),"0");
  await click("#jh-source");assert.equal(await l('#jhana-research [data-scope="CORE"] li').count(),5);await click('#jhana-research a[href="./history.html#jhana-similes"]');

  assert.equal(await l("#inv-return-seen").isDisabled(),true);
  assert.match(await l("#rt-status").textContent(),/道路暢通/);
  await l("#rt-road").focus();await l("#rt-road").press("Enter");assert.equal(await l("#rt-barrier").getAttribute("opacity"),"1");assert.match(await l("#rt-status").textContent(),/無法前往諮詢/);
  await click("#rt-move");assert.equal(await l("#rt-group").getAttribute("transform"),"translate(65 54)");assert.match(await l("#rt-status").textContent(),/當面諮詢/);
  await l("#rt-version").selectOption("4");assert.match(await l("#rt-current").textContent(),/越敬法/);assert.equal(await l("#rt-barrier").getAttribute("opacity"),"1");
  await click("#rt-person");assert.match(await l("#rt-status").textContent(),/聯絡人不在/);assert.equal(await l("#rt-contact").getAttribute("opacity"),".15");
  await click("#rt-person");await click("#rt-move");assert.match(await l("#rt-status").textContent(),/道路中斷/);
  await click("#rt-road");assert.match(await l("#rt-status").textContent(),/道路暢通/);
  await click("#rt-reset");assert.equal(await l("#rt-version").inputValue(),"0");assert.equal(await l("#rt-group").getAttribute("transform"),"translate(252 54)");
  assert.equal(await l("#ad-answer").isDisabled(),true);assert.equal(await l("#ad-reply").getAttribute("opacity"),"0");
  await l("#ad-send").focus();await l("#ad-send").press("Enter");assert.equal(await l("#ad-envelope").getAttribute("transform"),"translate(160 75)");assert.match(await l("#ad-status").textContent(),/尚未受教/);
  await click("#ad-available");await click("#ad-deliver");assert.equal(await l("#ad-envelope").getAttribute("transform"),"translate(160 75)");
  await l("#ad-version").selectOption("4");assert.match(await l("#ad-current").textContent(),/謹慎莫放逸/);assert.equal(await l("#ad-reply").getAttribute("opacity"),"0");
  await click("#ad-available");await click("#ad-deliver");assert.equal(await l("#ad-envelope").getAttribute("transform"),"translate(262 75)");assert.match(await l("#ad-status").textContent(),/仍未回覆/);
  await click("#ad-retract");assert.equal(await l("#ad-envelope").getAttribute("transform"),"translate(58 75)");assert.equal(await l("#ad-answer").isDisabled(),true);
  await click("#ad-send");await click("#ad-deliver");await click("#ad-available");await click("#ad-answer");assert.equal(await l("#ad-reply").getAttribute("opacity"),"0");await click("#ad-available");await click("#ad-answer");assert.equal(await l("#ad-reply").getAttribute("opacity"),"1");assert.equal(await l("#ad-retract").isDisabled(),true);
  await click("#ad-reset");assert.equal(await l("#ad-reply").getAttribute("opacity"),"0");assert.equal(await l("#ad-version").inputValue(),"0");
  await click("#ad-source");assert.equal(await l('#admonition-research [data-scope="CORE"] li').count(),6);await click('#admonition-research a[href="./history.html#vinaya-admonition-comparison"]');
  assert.equal(await l("#tr-review").isDisabled(),true);
  await l("#tr-year").focus();await l("#tr-year").press("Enter");await click("#tr-year");
  assert.equal(await l("#tr-time-bar").getAttribute("width"),"182");assert.equal(await l("#tr-practice-bar").getAttribute("width"),"0");assert.match(await l("#tr-status").textContent(),/年數已滿，實作紀錄不足/);
  await click("#tr-learn");await click("#tr-learn");assert.equal(await l("#tr-seal").getAttribute("opacity"),"0");assert.match(await l("#tr-status").textContent(),/尚未複核/);
  await click("#tr-review");assert.equal(await l("#tr-seal").getAttribute("opacity"),"1");
  await l("#tr-version").selectOption("4");assert.match(await l("#tr-current").textContent(),/十八事/);assert.equal(await l("#tr-seal").getAttribute("opacity"),"1");
  await click("#tr-learn-back");assert.equal(await l("#tr-seal").getAttribute("opacity"),"0");assert.equal(await l("#tr-review").isDisabled(),true);
  await click("#tr-learn");assert.equal(await l("#tr-seal").getAttribute("opacity"),"0");await click("#tr-review");await click("#tr-year-back");assert.equal(await l("#tr-seal").getAttribute("opacity"),"0");
  await click("#tr-reset");assert.equal(await l("#tr-version").inputValue(),"0");assert.equal(await l("#tr-time-bar").getAttribute("width"),"0");assert.equal(await l("#tr-practice-bar").getAttribute("width"),"0");
  await click("#tr-source");assert.equal(await l('#training-research [data-scope="CORE"] li').count(),6);assert.equal(await l('#training-research a[href="https://suttacentral.net/pli-tv-bi-vb-pc64/pli/ms"]').count(),1);await click('#training-research a[href="./history.html#vinaya-training-comparison"]');
  // S09: save distinct witnesses, overwrite, undo, compare, independently reset.
  assert.equal(await l("#copy-compare").isDisabled(),true);
  await l("#copy-save-a").focus();await l("#copy-save-a").press("Enter");assert.match(await l("#copy-file-a").textContent(),/北方是親友/);
  assert.equal(await l("#copy-compare").isDisabled(),true);await click("#copy-save-b");assert.match(await l("#copy-file-b").textContent(),/北方是奴婢/);
  await click("#copy-overwrite");assert.match(await l("#copy-file-b").textContent(),/錯置/);assert.equal(await l("#copy-compare").isDisabled(),true);
  await click("#copy-undo");await click("#copy-compare");assert.match(await l("#copy-result").textContent(),/位置不同/);
  await l("#copy-case").selectOption("1");assert.equal(await l("#copy-compare").isDisabled(),true);await click("#copy-save-a");await click("#copy-save-b");await click("#copy-compare");assert.match(await l("#copy-result").textContent(),/表面反向/);
  await l("#copy-case").selectOption("0");assert.match(await l("#copy-result").textContent(),/位置不同/);await click("#copy-reset");assert.equal(await l("#copy-compare").isDisabled(),true);
  await click("#copy-method");assert.equal(await l("#oral-transmission").isVisible(),true);await click('#oral-transmission a[href="./history.html#transmission"]');
  // S15: independent reciprocal actions; version changes must not alter the scenario.
  assert.equal(await l("#six-arrow-0").getAttribute("opacity"),".18");
  assert.equal(await l("#six-arrow-1").getAttribute("opacity"),".18");
  await l("#six-pair").selectOption("3");assert.match(await l("#six-direction").textContent(),/北方/);
  await l("#six-action-1").focus();await l("#six-action-1").press("Enter");assert.equal(await l("#six-arrow-1").getAttribute("opacity"),"1");assert.equal(await l("#six-arrow-0").getAttribute("opacity"),".18");
  await l("#six-version").selectOption("2");assert.match(await l("#six-direction").textContent(),/下方/);assert.equal(await l("#six-arrow-1").getAttribute("opacity"),"1");assert.equal(await l("#six-passage-link").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b20");assert.match(await l("#six-ancient-in").textContent(),/知道對方財物用盡、知道後供給財物/);assert.match(await l("#six-common").textContent(),/親友互相愛護/);
  await l("#six-pair").selectOption("4");assert.match(await l("#six-direction").textContent(),/北方/);assert.equal(await l("#six-arrow-1").getAttribute("opacity"),".18");assert.equal(await l("#six-passage-link").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b06");assert.match(await l("#six-ancient-out").textContent(),/適時給食、適時給飲/);assert.match(await l("#six-common").textContent(),/未共同明列完全相同的報酬條款/);
  await click("#six-action-0");assert.match(await l("#six-result-0").textContent(),/休息時間/);assert.equal(await l("#six-arrow-0").getAttribute("opacity"),"1");
  await l("#six-pair").selectOption("3");assert.equal(await l("#six-arrow-1").getAttribute("opacity"),"1");await click("#six-action-0");assert.match(await l("#six-status").textContent(),/兩方/);
  await click("#six-action-1");assert.equal(await l("#six-arrow-1").getAttribute("opacity"),".18");assert.equal(await l("#six-arrow-0").getAttribute("opacity"),"1");
  await click("#six-reset");assert.equal(await l("#six-version").inputValue(),"0");assert.equal(await l("#six-arrow-0").getAttribute("opacity"),".18");

  // S15: arranging is not executing; changed feasibility blocks one party independently.
  assert.equal(await l("#six-do-0").isDisabled(),true);
  await l("#six-pair").selectOption("4");await click("#six-action-0");
  assert.equal(await l("#six-do-0").isDisabled(),false);assert.equal(await l("#six-artifact-0").getAttribute("opacity"),".28");
  await click("#six-condition-0");assert.equal(await l("#six-do-0").isDisabled(),true);assert.match(await l("#six-result-0").textContent(),/條件不足/);
  await click("#six-action-1");await click("#six-do-1");assert.equal(await l("#six-artifact-1").getAttribute("transform"),"translate(-146 0)");assert.equal(await l("#six-do-0").isDisabled(),true);
  await l("#six-version").selectOption("2");assert.equal(await l("#six-artifact-1").getAttribute("opacity"),"1");
  await l("#six-pair").selectOption("3");assert.equal(await l("#six-artifact-1").getAttribute("opacity"),".28");
  await l("#six-pair").selectOption("4");await click("#six-condition-0");await click("#six-do-0");assert.equal(await l("#six-artifact-0").getAttribute("transform"),"translate(146 0)");assert.match(await l("#six-status").textContent(),/兩方各自/);
  assert.equal(await l("#six-action-0").isDisabled(),true);await click("#six-replay");assert.equal(await l("#six-artifact-0").getAttribute("opacity"),".28");assert.equal(await l("#six-artifact-1").getAttribute("opacity"),".28");
  await click("#six-reset");

  // S15: evidence knowledge persists independently of disclosure visibility and meal/withdraw actions.
  assert.equal(await l("#food-withdraw").isDisabled(),true);
  assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");assert.match(await l("#food-order").textContent(),/尚未確認/);
  await l("#food-receipt").focus();await l("#food-receipt").press("Enter");assert.match(await l("#food-result").textContent(),/特別殺生/);assert.equal(await l("#food-ticket").getAttribute("opacity"),".8");
  // Finding an order is not evidence that it is still pending. Only the kitchen reply establishes that in this fictional case.
  assert.equal(await l("#food-withdraw").isDisabled(),true);
  assert.match(await l("#food-order").textContent(),/執行狀態尚未查明/);
  assert.match(await l("#food-result").textContent(),/請先詢問廚房/);
  assert.doesNotMatch(await l("#food-result").textContent(),/廚房確認尚未執行|尚未執行的訂單已撤回/);
  await l("#food-withdraw").dispatchEvent("click");assert.equal(await l("#food-withdraw").getAttribute("aria-pressed"),"false");assert.equal(await l("#food-ticket").getAttribute("opacity"),".8");
  await click("#food-receipt");assert.equal(await l("#food-withdraw").isDisabled(),true);assert.match(await l("#food-order").textContent(),/執行狀態尚未查明/);
  await click("#food-plant");assert.equal(await l("#food-tray").getAttribute("transform"),"translate(114 0)");assert.equal(await l("#food-ticket").getAttribute("opacity"),".8");assert.equal(await l("#food-withdraw").isDisabled(),true);assert.match(await l("#food-result").textContent(),/改供不等於取消訂單/);await click("#food-plant");
  await click("#food-receipt");await click("#food-cook");assert.equal(await l("#food-withdraw").isDisabled(),false);assert.match(await l("#food-order").textContent(),/廚房確認尚未執行/);
  await click("#food-cook");assert.equal(await l("#food-withdraw").isDisabled(),false);assert.match(await l("#food-cook-text").textContent(),/回覆已取得/);
  await click("#food-withdraw");assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");assert.match(await l("#food-order").textContent(),/已撤回/);
  await click("#food-receipt");assert.equal(await l("#food-receipt").getAttribute("aria-pressed"),"false");assert.match(await l("#food-receipt-text").textContent(),/已查閱/);assert.equal(await l("#food-withdraw").getAttribute("aria-pressed"),"true");assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");assert.equal(await l("#food-withdraw").isDisabled(),false);assert.match(await l("#food-result").textContent(),/已撤回/);
  await click("#food-plant");assert.equal(await l("#food-tray").getAttribute("transform"),"translate(114 0)");
  await l("#food-case").selectOption("1");assert.equal(await l("#food-tray").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#food-withdraw").isDisabled(),true);assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");
  await click("#food-receipt");await click("#food-cook");assert.match(await l("#food-result").textContent(),/不證明整個供應鏈/);
  await click("#food-receipt");await click("#food-cook");assert.match(await l("#food-result").textContent(),/不證明整個供應鏈/);assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");
  await l("#food-case").selectOption("2");await click("#food-cook");assert.match(await l("#food-result").textContent(),/具體疑因/);await click("#food-cook");assert.match(await l("#food-result").textContent(),/具體疑因/);await click("#food-receipt");assert.match(await l("#food-result").textContent(),/具體疑因/);assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");
  await l("#food-case").selectOption("0");assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");assert.equal(await l("#food-tray").getAttribute("transform"),"translate(114 0)");
  await click("#food-withdraw");assert.equal(await l("#food-ticket").getAttribute("opacity"),".8");assert.equal(await l("#food-withdraw").isDisabled(),false);assert.match(await l("#food-result").textContent(),/改供不等於取消訂單/);
  await click("#food-withdraw");assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");
  await click("#food-reset");assert.equal(await l("#food-withdraw").isDisabled(),true);assert.equal(await l("#food-tray").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#food-ticket").getAttribute("opacity"),"0");
  await click("#food-cook");assert.equal(await l("#food-withdraw").isDisabled(),false);assert.match(await l("#food-result").textContent(),/特別殺生/);await click("#food-cook");assert.equal(await l("#food-withdraw").isDisabled(),false);await click("#food-withdraw");assert.match(await l("#food-order").textContent(),/已撤回/);
  await click("#food-reset");
  // S13: independently vary two conditions and a label, compare saved observations without conflating cases.
  assert.equal(await l("#sm-art-signal").getAttribute("opacity"),".12");
  await click("#sm-record");assert.match(await l("#sm-log").textContent(),/未出現 ✓/);
  await l("#sm-object").focus();await l("#sm-object").press("Enter");assert.equal(await l("#sm-art-object").getAttribute("opacity"),"1");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),".12");
  await click("#sm-contact");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),"1");
  await click("#sm-label");assert.equal(await l("#sm-art-label").getAttribute("opacity"),"1");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),"1");
  await click("#sm-record");assert.match(await l("#sm-result").textContent(),/不證明無我/);
  await l("#sm-case").selectOption("5");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),".12");assert.match(await l("#sm-log").textContent(),/出現未記錄/);
  await click("#sm-object");await click("#sm-contact");assert.match(await l("#sm-observation").textContent(),/記憶被注意到/);await click("#sm-record");await click("#sm-contact");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),".12");await click("#sm-record");
  await l("#sm-case").selectOption("0");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),"1");assert.equal(await l("#sm-art-label").getAttribute("opacity"),"1");assert.match(await l("#sm-result").textContent(),/不證明無我/);
  await click("#sm-object");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),".12");await click("#sm-label");assert.equal(await l("#sm-art-signal").getAttribute("opacity"),".12");
  await click("#sm-reset");assert.match(await l("#sm-log").textContent(),/出現未記錄/);assert.equal(await l("#sm-art-label").getAttribute("opacity"),"0");
  // Four combinations are distinct; a label is not a new condition.
  await click("#sm-record");assert.match(await l("#sm-comparison").textContent(),/1／4/);
  await click("#sm-label");await click("#sm-record");assert.match(await l("#sm-comparison").textContent(),/1／4/);
  await click("#sm-object");await click("#sm-record");assert.match(await l("#sm-combo-2").textContent(),/未出現/);
  await click("#sm-contact");await click("#sm-record");assert.match(await l("#sm-comparison").textContent(),/3／4/);
  await click("#sm-object");await click("#sm-record");assert.match(await l("#sm-comparison").textContent(),/四種組合都已記錄/);
  await l("#sm-case").selectOption("5");assert.match(await l("#sm-comparison").textContent(),/0／4/);
  await l("#sm-case").selectOption("0");assert.match(await l("#sm-comparison").textContent(),/四種組合都已記錄/);
  await click("#sm-reset");assert.match(await l("#sm-comparison").textContent(),/0／4/);
  assert.equal(await l('#sense-middle [data-sm-passages] article').count(),6);
  assert.equal(await l('#sense-middle [data-sm-passages] article a').count(),12);
  await click("#sm-source");assert.equal(await l('#sense-middle-research [data-sm-passages] article a').count(),12);await click('#sense-middle-research a[href="./history.html#sense-middle"]');
  // Council desk: evidence collection, reversible layout and per-case preservation.
  assert.equal(await l("#cd-scroll-0").getAttribute("transform"),"translate(0 0)");
  assert.match(await l("#cd-shared").textContent(),/先取出/);
  await l("#cd-pick-0").focus();await l("#cd-pick-0").press("Enter");assert.equal(await l("#cd-scroll-0").getAttribute("transform"),"translate(0 46)");assert.match(await l("#cd-shared").textContent(),/尚不能形成/);assert.match(await l("#cd-record-0").textContent(),/未列條目或數量/);
  await click("#cd-pick-1");assert.match(await l("#cd-shared").textContent(),/僅比較已取閱的兩本/);assert.match(await l("#cd-record-1").textContent(),/八事/);assert.match(await l("#cd-record-2").textContent(),/尚未取閱/);
  await click("#cd-pick-2");assert.match(await l("#cd-record-2").textContent(),/七條/);assert.match(await l("#cd-shared").textContent(),/三個指定傳本/);
  await click("#cd-summary");assert.equal(await l("#cd-variants").isVisible(),false);assert.match(await l("#cd-variance").textContent(),/不會刪除/);
  await l("#cd-case").selectOption("1");assert.match(await l("#cd-shared").textContent(),/先取出/);assert.equal(await l("#cd-variants").isVisible(),true);
  await click("#cd-pick-2");await click("#cd-pick-1");assert.match(await l("#cd-record-1").textContent(),/兩指抄食/);assert.match(await l("#cd-record-2").textContent(),/鹽薑合共宿/);assert.match(await l("#cd-shared").textContent(),/耶舍拒收金銀/);
  await l("#cd-case").selectOption("0");assert.equal(await l("#cd-variants").isVisible(),false);assert.match(await l("#cd-shared").textContent(),/三個指定傳本/);
  await click("#cd-parallel");assert.match(await l("#cd-record-2").textContent(),/七條/);await click("#cd-pick-1");assert.match(await l("#cd-record-1").textContent(),/尚未取閱/);assert.match(await l("#cd-shared").textContent(),/兩本/);await click("#cd-pick-2");assert.match(await l("#cd-shared").textContent(),/尚不能形成/);
  await click("#cd-reset");assert.match(await l("#cd-count").textContent(),/0／3/);await l("#cd-case").selectOption("1");assert.match(await l("#cd-count").textContent(),/0／3/);
  await click("#cd-source");assert.equal(await l('#c10-003-r9-01[data-scope="CORE"] li').count(),3);assert.equal(await l('#c10-003-r9-02[data-scope="CORE"] li').count(),3);await click('#council-research a[href="./history.html#council-desk"]');
  // Council summary is bounded by sources actually on the desk; saved records retain their provenance.
  await l("#cd-case").selectOption("0");assert.equal(await l("#cd-save").isDisabled(),true);
  await click("#cd-pick-0");assert.equal(await l("#cd-save").isDisabled(),true);assert.equal(await l("#cd-link-0-0").isVisible(),true);
  await click("#cd-pick-1");assert.equal(await l("#cd-link-2-0").isVisible(),false);assert.doesNotMatch(await l("#cd-variance").textContent(),/七條/);
  await click("#cd-save");const savedCouncil=await l("#cd-report").textContent();assert.match(savedCouncil,/八事/);assert.doesNotMatch(savedCouncil,/七條/);
  await click("#cd-pick-2");assert.match(await l("#cd-report-status").textContent(),/先前保存/);assert.equal(await l("#cd-report").textContent(),savedCouncil);
  await click("#cd-save");assert.match(await l("#cd-report").textContent(),/七條/);assert.match(await l("#cd-report-status").textContent(),/一致/);
  await l("#cd-case").selectOption("1");assert.match(await l("#cd-report-status").textContent(),/尚未保存/);
  await l("#cd-case").selectOption("0");assert.match(await l("#cd-report").textContent(),/七條/);
  await click("#cd-pick-1");await click("#cd-pick-2");assert.equal(await l("#cd-save").isDisabled(),true);assert.match(await l("#cd-report-status").textContent(),/先前保存/);
  await click("#cd-clear-report");assert.match(await l("#cd-report-status").textContent(),/尚未保存/);await click("#cd-reset");
  await click("#cd-source");assert.equal(await l('#council-research [data-cd-passages] article a').count(),14);await click('#council-research a[href="./history.html#council-desk"]');
  // Patience workshop: visible draft and send moves, actual evidence gate, independent cases, reversible simulation.
  assert.equal(await l("#pw-correct").isDisabled(),true);assert.equal(await l("#pw-send").isDisabled(),true);
  for(const id of ["pw-compare-retort","pw-compare-correct"])assert.match(await l("#"+id).textContent(),/尚未模擬送出/);
  await click("#pw-retort");await click("#pw-undo");assert.match(await l("#pw-compare-retort").textContent(),/尚未模擬送出/);assert.equal(await l("#pw-retort").evaluate(e=>e===document.activeElement),true);
  await l("#pw-retort").focus();await l("#pw-retort").press("Enter");assert.equal(await l("#pw-card").getAttribute("transform"),"translate(100 0)");
  await click("#pw-send");assert.equal(await l("#pw-card").getAttribute("transform"),"translate(200 0)");assert.match(await l("#pw-result").textContent(),/人身指控/);
  assert.match(await l("#pw-compare-retort").textContent(),/原本事實仍未獲澄清/);assert.match(await l("#pw-compare-correct").textContent(),/尚未模擬送出/);assert.match(await l("#pw-undo").textContent(),/另試一輪/);assert.equal(await l("#pw-undo").evaluate(e=>e===document.activeElement),true);
  await l("#pw-case").selectOption("1");assert.match(await l("#pw-compare-retort").textContent(),/尚未模擬送出/);assert.equal(await l("#pw-card").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#pw-correct").isDisabled(),true);
  await click("#pw-review");await click("#pw-correct");await click("#pw-send");assert.match(await l("#pw-result").textContent(),/承認已知事實/);assert.match(await l("#pw-compare-correct").textContent(),/承認已知事實/);assert.match(await l("#pw-compare-retort").textContent(),/尚未模擬送出/);
  await l("#pw-case").selectOption("0");assert.match(await l("#pw-result").textContent(),/人身指控/);await click("#pw-undo");assert.match(await l("#pw-compare-retort").textContent(),/原本事實仍未獲澄清/);assert.equal(await l("#pw-review").evaluate(e=>e===document.activeElement),true);
  await click("#pw-review");await click("#pw-correct");await click("#pw-send");assert.match(await l("#pw-result").textContent(),/可核對/);assert.match(await l("#pw-compare-retort").textContent(),/原本事實仍未獲澄清/);assert.match(await l("#pw-compare-correct").textContent(),/可核對/);assert.match(await l("#pw-compare-status").textContent(),/並列比較/);
  await click("#pw-undo");assert.match(await l("#pw-compare-status").textContent(),/並列比較/);await l("#pw-case").selectOption("1");assert.match(await l("#pw-compare-retort").textContent(),/尚未模擬送出/);assert.match(await l("#pw-compare-correct").textContent(),/承認已知事實/);
  await click("#pw-reset");for(const id of ["pw-compare-retort","pw-compare-correct"])assert.match(await l("#"+id).textContent(),/尚未模擬送出/);await l("#pw-case").selectOption("1");for(const id of ["pw-compare-retort","pw-compare-correct"])assert.match(await l("#"+id).textContent(),/尚未模擬送出/);assert.equal(await l("#pw-correct").isDisabled(),true);assert.equal(await l("#pw-send").isDisabled(),true);
  await click("#pw-source");assert.equal(await l('#c13-005-r9-01[data-scope="CORE"] li').count(),2);await click('#patience-research a[href="./history.html#patience-workshop"]');
  // Quest trail: evidence gate, independent acquired records, hypothetical stay, exact route and reversible decisions.
  const questRecord=async(i,seen)=>{const urls=[["https://suttacentral.net/mn26/pli/ms#15.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0776b08"],["https://suttacentral.net/mn26/pli/ms#16.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0776c06"]];assert.equal(await l("#qt-record-links-"+i).isVisible(),seen);for(const [k,suffix] of ["pali","han"].entries()){const a=l("#qt-record-"+i+"-"+suffix);assert.equal(await a.isVisible(),seen);assert.equal(await a.getAttribute("href"),seen?urls[i][k]:null);}};
  const questKey=async(id,next)=>{await l("#"+id).focus();await l("#"+id).press("Enter");assert.equal(await page.evaluate(()=>document.activeElement.id),next);};
  await questRecord(0,false);await questRecord(1,false);
  assert.equal(await l("#qt-go").isDisabled(),true);assert.equal(await l("#qt-stay").isDisabled(),true);
  await l("#qt-learn").focus();await l("#qt-learn").press("Enter");assert.equal(await l("#qt-seal-0").getAttribute("opacity"),"1");assert.equal(await l("#qt-reading-links").isVisible(),true);assert.equal(await l("#qt-reading-0").getAttribute("href"),"https://suttacentral.net/mn26/pli/ms#15.1");assert.equal(await l("#qt-reading-1").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0776b08");assert.equal(await page.evaluate(()=>document.activeElement.id),"qt-stay");await questRecord(0,true);await questRecord(1,false);assert.match(await l("#qt-record-0").textContent(),/覺悟及涅槃/);
  await click("#qt-stay");assert.match(await l("#qt-result").textContent(),/反事實分支/);assert.equal(await l("#qt-go").isDisabled(),true);assert.equal(await l("#qt-marker").getAttribute("transform"),"translate(0 0)");
  await click("#qt-back");assert.equal(await l("#qt-go").isDisabled(),false);await click("#qt-go");assert.equal(await l("#qt-marker").getAttribute("transform"),"translate(104 0)");assert.equal(await l("#qt-go").isDisabled(),true);assert.equal(await l("#qt-seal-0").getAttribute("opacity"),"1");
  await click("#qt-learn");assert.equal(await l("#qt-reading-0").getAttribute("href"),"https://suttacentral.net/mn26/pli/ms#16.1");assert.equal(await l("#qt-reading-1").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0776c06");await click("#qt-stay");assert.match(await l("#qt-result").textContent(),/尚不能據此認定/);await click("#qt-back");await click("#qt-go");assert.equal(await l("#qt-marker").getAttribute("transform"),"translate(208 0)");assert.match(await l("#qt-result").textContent(),/沒有替讀者測量/);await questRecord(0,true);await questRecord(1,true);assert.match(await l("#qt-record-1").textContent(),/究竟涅槃/);assert.equal(await l("#qt-reading-0").getAttribute("href"),null);
  await click("#qt-back");assert.equal(await l("#qt-marker").getAttribute("transform"),"translate(104 0)");assert.equal(await l("#qt-seal-1").getAttribute("opacity"),"1");assert.equal(await l("#qt-go").isDisabled(),false);
  await click("#qt-reset");assert.equal(await l("#qt-reading-links").isVisible(),false);assert.equal(await l("#qt-seal-0").getAttribute("opacity"),".15");assert.equal(await l("#qt-seal-1").getAttribute("opacity"),".15");assert.equal(await l("#qt-go").isDisabled(),true);await questRecord(0,false);await questRecord(1,false);
  // Explicit keyboard route: disabled active controls hand off focus rather than dropping to BODY.
  await questKey("qt-learn","qt-stay");await questKey("qt-stay","qt-back");await questKey("qt-back","qt-stay");await questKey("qt-go","qt-learn");await questRecord(0,true);await questRecord(1,false);
  await questKey("qt-learn","qt-stay");await questKey("qt-stay","qt-back");await questKey("qt-back","qt-back");await questKey("qt-go","qt-back");await questRecord(0,true);await questRecord(1,true);
  await questKey("qt-back","qt-back");await questKey("qt-back","qt-stay");await questKey("qt-go","qt-go");await questKey("qt-go","qt-back");await questKey("qt-reset","qt-reset");await questRecord(0,false);await questRecord(1,false);
  await click("#qt-source");assert.equal(await l('#c13-003-r9-01[data-scope="CORE"] li').count(),2);assert.equal(await l('#quest-ea-partial[data-scope="PENDING"]').count(),1);assert.equal(await l('#quest-ea-partial li').count(),2);assert.deepEqual(await l('#quest-ea-partial a[data-r9-research-link="PENDING"]').evaluateAll(rows=>rows.map(row=>row.getAttribute("href"))),["https://cbetaonline.dila.edu.tw/zh/T02n0125_p0593a24","https://cbetaonline.dila.edu.tw/zh/T02n0125_p0618a27","https://dhammatalks.net/suttacentral/sc2016/sc/mn26.html"]);assert.match(await l('#quest-ea-partial').textContent(),/632a11230ebbcf8bb74e803dbdf900c8160f96c2/);await click('#quest-research a[href="./history.html#quest-trail"]');
  await click("#sm-source");assert.equal(await l('#c13-004-r9-01[data-scope="CORE"] li').count(),2);assert.equal(await l('#c13-004-r9-02[data-scope="CORE"] li').count(),2);assert.equal(await l('#sense-sf168-pending[data-scope="PENDING"] li').count(),1);assert.equal(await l('#sense-sf168-pending a[data-r9-research-link="PENDING"]').count(),4);assert.match(await l('#sense-sf168-pending').textContent(),/GRETIL TEI 2020-07-31/);await click('#sense-middle-research a[href="./history.html#sense-middle"]');
  assert.equal(await l("#food-rule-links a").count(),3);assert.equal(await l("#food-rule-links a").nth(0).getAttribute("href"),"https://suttacentral.net/pli-tv-kd6/pli/ms#31.14.4");assert.equal(await l("#food-rule-links a").nth(1).getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T22n1428_p0872b05");assert.equal(await l("#food-rule-links a").nth(2).getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T23n1435_p0190b09");await click("#food-source");assert.equal(await l('#c15-002-r9-01[data-scope="CORE"] li').count(),3);assert.equal(await l('#food-mn55-pending[data-scope="PENDING"] li').count(),1);assert.equal(await l('#food-mn55-pending a[data-r9-research-link="PENDING"]').count(),2);assert.match(await l('#food-mn55-pending').textContent(),/56268c9d428c4a3674d06b68305493891559db15/);assert.equal(await l("#food-research-rule-links a").count(),3);await click('#food-vinaya a[href="./history.html#food-table"]');
  await click("#six-source");assert.equal(await l('#c15-001-r9-01[data-scope="CORE"] li').count(),3);assert.equal(await l('#six-pending[data-scope="PENDING"]').count(),1);await click('#china-adaptation a[href="./history.html#china"]');

  // Two arrows: first bodily feeling remains, two hypothetical tracks and independent observation records.
  assert.equal(await l("#ta-first").getAttribute("opacity"),"1");assert.equal(await l("#ta-second").getAttribute("opacity"),"0");assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"false");await click("#ta-care");assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"true");assert.match(await l("#ta-care-log").textContent(),/沒有把第一箭移除/);assert.equal(await l("#ta-first").getAttribute("opacity"),"1");assert.equal(await l("#ta-second").getAttribute("opacity"),"0");
  assert.equal(await l("#ta-route-double").isVisible(),false);assert.equal(await l("#ta-route-single").isVisible(),false);
  await l("#ta-double").focus();await l("#ta-double").press("Enter");assert.equal(await l("#ta-second").getAttribute("opacity"),"1");assert.equal(await l("#ta-first").getAttribute("opacity"),"1");assert.equal(await l("#ta-route-double").isVisible(),true);assert.equal(await l("#ta-route-single").isVisible(),false);assert.equal(await l("#ta-route-double a").nth(0).getAttribute("href"),"https://suttacentral.net/sn36.6/pli/ms#1.5");assert.equal(await l("#ta-route-double a").nth(1).getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0120a08");
  await click("#ta-observe-0");assert.equal(await l("#ta-observation-0").isVisible(),true);assert.equal(await l("#ta-observe-0").getAttribute("aria-expanded"),"true");assert.equal(await l("#ta-observation-0 a").count(),4);assert.equal(await l("#ta-observation-0 a").nth(2).getAttribute("href"),"https://suttacentral.net/sn36.6/pli/ms#3.7");
  await l("#ta-scene").selectOption("1");assert.equal(await l("#ta-second").getAttribute("opacity"),"0");assert.equal(await l("#ta-observation-0").isVisible(),false);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"false");
  await click("#ta-single");assert.equal(await l("#ta-first").getAttribute("opacity"),"1");assert.match(await l("#ta-result").textContent(),/不是實際疼痛測量/);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"false");assert.equal(await l("#ta-route-double").isVisible(),false);assert.equal(await l("#ta-route-single").isVisible(),true);assert.equal(await l("#ta-route-single a").nth(0).getAttribute("href"),"https://suttacentral.net/sn36.6/pli/ms#2.1");assert.equal(await l("#ta-route-single a").nth(1).getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0120a22");
  await click("#ta-observe-1");await l("#ta-scene").selectOption("0");assert.equal(await l("#ta-second").getAttribute("opacity"),"1");assert.equal(await l("#ta-observation-0").isVisible(),true);assert.equal(await l("#ta-observation-1").isVisible(),false);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"true");
  await click("#ta-back");assert.equal(await l("#ta-first").getAttribute("opacity"),"1");assert.equal(await l("#ta-second").getAttribute("opacity"),"0");assert.equal(await l("#ta-observation-0").isVisible(),true);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"true");await click("#ta-care");assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"false");assert.equal(await l("#ta-first").getAttribute("opacity"),"1");await click("#ta-care");
  const taDoubleRecord=await l("#ta-compare-double").textContent();assert.notEqual(taDoubleRecord,"尚未重播雙箭描述。");assert.equal(await l("#ta-compare-single").textContent(),"尚未比較單箭描述。");
  await click("#ta-single");const taSingleRecord=await l("#ta-notes").textContent();assert.equal(await l("#ta-compare-single").textContent(),taSingleRecord);assert.equal(await l("#ta-compare-double").textContent(),taDoubleRecord);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"true");assert.equal(await l("#ta-first").getAttribute("opacity"),"1");
  await click("#ta-back");assert.equal(await l("#ta-compare-double").textContent(),taDoubleRecord);assert.equal(await l("#ta-compare-single").textContent(),taSingleRecord);assert.equal(await l("#ta-route-single").isVisible(),false);
  await l("#ta-scene").selectOption("1");assert.equal(await l("#ta-compare-double").textContent(),"尚未重播雙箭描述。");const taOtherSingle=await l("#ta-compare-single").textContent();assert.notEqual(taOtherSingle,taSingleRecord);assert.notEqual(taOtherSingle,"尚未比較單箭描述。");await click("#ta-double");assert.equal(await l("#ta-compare-double").textContent(),await l("#ta-notes").textContent());assert.equal(await l("#ta-compare-single").textContent(),taOtherSingle);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"false");
  await l("#ta-scene").selectOption("0");assert.equal(await l("#ta-compare-double").textContent(),taDoubleRecord);assert.equal(await l("#ta-compare-single").textContent(),taSingleRecord);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"true");
  await click("#ta-reset");assert.equal(await l("#ta-route-double").isVisible(),false);assert.equal(await l("#ta-route-single").isVisible(),false);assert.equal(await l("#ta-observation-0").isVisible(),false);assert.equal(await l("#ta-care").getAttribute("aria-pressed"),"false");await l("#ta-scene").selectOption("1");assert.equal(await l("#ta-observation-1").isVisible(),false);assert.equal(await l("#ta-single").getAttribute("aria-pressed"),"false");assert.equal(await l("#ta-compare-double").textContent(),"尚未重播雙箭描述。");assert.equal(await l("#ta-compare-single").textContent(),"尚未比較單箭描述。");await l("#ta-scene").selectOption("0");assert.equal(await l("#ta-compare-double").textContent(),"尚未重播雙箭描述。");assert.equal(await l("#ta-compare-single").textContent(),"尚未比較單箭描述。");
  await click("#ta-source");assert.equal(await l('#c00-023-r9-01[data-scope="CORE"] li').count(),2);assert.equal(await l("#ta-research-paired article").count(),8);assert.equal(await l("#ta-research-paired article a").count(),16);assert.match(await l("#ta-research-paired").textContent(),/二受與二使/);await click('#two-arrows-research a[href="./history.html#two-arrows"]');

  // Anuruddha: seven thoughts plus the eighth, reversible four-requisite comparison.
  assert.equal(await l("#et-eighth").isVisible(),false);assert.equal(await l("#et-dot-7").getAttribute("opacity"),".2");
  await l("#et-reveal").focus();await l("#et-reveal").press("Enter");assert.equal(await l("#et-eighth").isVisible(),true);assert.equal(await l("#et-eighth a").count(),2);assert.equal(await l("#et-eighth a").first().getAttribute("href"),"https://suttacentral.net/an8.30/pli/ms#3.10");assert.equal(await l("#et-eighth a").last().getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0541a10");assert.equal(await l("#et-dot-7").getAttribute("opacity"),"1");
  await click("#et-simple");assert.equal(await l("#et-token").getAttribute("transform"),"translate(0 0)");assert.match(await l("#et-caption").textContent(),/糞掃衣/);assert.equal(await l("#et-packed").getAttribute("opacity"),".15");await click("#et-pack");assert.equal(await l("#et-packed").getAttribute("opacity"),"1");await click("#et-rich");assert.equal(await l("#et-token").getAttribute("transform"),"translate(192 0)");assert.equal(await l("#et-packed").getAttribute("opacity"),"1");assert.equal(await l("#et-pack").isDisabled(),true);assert.match(await l("#et-pack-log").textContent(),/行囊仍保留原件/);await click("#et-back");assert.equal(await l("#et-packed").getAttribute("opacity"),"1");assert.match(await l("#et-pack-log").textContent(),/目前沒有預覽用品/);await click("#et-simple");await l("#et-condition").selectOption("1");assert.equal(await l("#et-packed").getAttribute("opacity"),".15");await click("#et-pack");assert.match(await l("#et-pack-log").textContent(),/尚未備妥/);await click("#et-rich");await click("#et-pack");assert.equal(await l("#et-packed").getAttribute("opacity"),"1");await l("#et-condition").selectOption("2");assert.equal(await l("#et-packed").getAttribute("opacity"),".15");await click("#et-pack");assert.match(await l("#et-pack-log").textContent(),/尚未備妥/);await click("#et-simple");await click("#et-pack");assert.equal(await l("#et-packed").getAttribute("opacity"),"1");
  await l("#et-case").selectOption("1");assert.equal(await l("#et-token").getAttribute("transform"),"translate(96 0)");assert.equal(await l("#et-condition").inputValue(),"0");assert.equal(await l("#et-packed").getAttribute("opacity"),".15");await click("#et-rich");assert.equal(await l("#et-token").getAttribute("transform"),"translate(192 0)");await click("#et-pack");assert.equal(await l("#et-packed").getAttribute("opacity"),"1");
  await l("#et-version").selectOption("1");assert.match(await l("#et-caption").textContent(),/王室/);
  await l("#et-case").selectOption("0");assert.equal(await l("#et-token").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#et-condition").inputValue(),"2");assert.equal(await l("#et-packed").getAttribute("opacity"),"1");await click("#et-unpack");assert.equal(await l("#et-packed").getAttribute("opacity"),".15");await click("#et-back");assert.equal(await l("#et-token").getAttribute("transform"),"translate(96 0)");
  await click("#et-reset");assert.equal(await l("#et-dot-7").getAttribute("opacity"),".2");await l("#et-case").selectOption("1");assert.equal(await l("#et-token").getAttribute("transform"),"translate(96 0)");assert.equal(await l("#et-active-pali").getAttribute("href"),"https://suttacentral.net/an8.30/pli/ms#9.1");assert.equal(await l("#et-active-han").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0541a20");assert.equal(await l("#et-version").inputValue(),"0");assert.equal(await l("#et-condition").inputValue(),"0");assert.equal(await l("#et-packed").getAttribute("opacity"),".15");
  await click("#et-source");assert.equal(await l("#et-paired article").count(),12);assert.equal(await l("#et-paired article a").count(),24);assert.equal(await l("#et-version-detail a").count(),5);assert.equal(await l('#c06-002-r9-01[data-scope="CORE"] li').count(),2);assert.equal(await l('#et-ea-pending[data-scope="PENDING"], #et-t46-pending[data-scope="PENDING"]').count(),2);await click('#eight-thoughts-research a[href="./history.html#eight-thoughts"]');
  await l("#leaks-case").selectOption("4");assert.match(await l("#leaks-case-text").textContent(),/崩塌/);
  await click("#leaks-method-3");assert.match(await l("#leaks-result").textContent(),/改走安全/);
  await click("#leaks-apply");assert.match(await l("#leaks-action").textContent(),/不能單獨完成/);await click("#leaks-method-4");assert.match(await l("#leaks-result").textContent(),/危險路線被繞開/);assert.equal(await l("#leaks-token").getAttribute("transform"),"translate(188 0)");assert.match(await l("#leaks-action").textContent(),/只有方法預覽/);await click("#leaks-apply");assert.match(await l("#leaks-action").textContent(),/已模擬執行/);
  await l("#leaks-version").selectOption("1");assert.equal(await l("#leaks-token").getAttribute("transform"),"translate(112 0)");assert.match(await l("#leaks-locator").textContent(),/432b13/);
  await l("#leaks-case").selectOption("2");assert.match(await l("#leaks-tool").textContent(),/尚未放入/);
  await click("#leaks-method-2");assert.match(await l("#leaks-result").textContent(),/醫療專業/);assert.match(await l("#leaks-action").textContent(),/只有方法預覽/);await click("#leaks-apply");assert.match(await l("#leaks-action").textContent(),/已模擬執行/);
  await l("#leaks-case").selectOption("3");assert.equal(await l("#leaks-wait-controls").isVisible(),true);assert.match(await l("#leaks-wait-records").textContent(),/安全候車：尚未嘗試；封鎖警示：尚未嘗試/);await click("#leaks-method-3");assert.match(await l("#leaks-wait-records").textContent(),/安全候車：尚未嘗試/);await click("#leaks-apply");assert.match(await l("#leaks-wait-records").textContent(),/安全候車：已模擬安排安全等待/);assert.match(await l("#leaks-wait-label").textContent(),/安全候車，等待安排已記下/);await click("#leaks-condition");assert.match(await l("#leaks-case-text").textContent(),/封鎖線/);assert.equal(await l("#leaks-wait-person").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#leaks-apply").isEnabled(),true);await click("#leaks-apply");assert.match(await l("#leaks-action").textContent(),/不能單獨完成/);assert.match(await l("#leaks-wait-records").textContent(),/封鎖警示：嘗試「忍｜承受暫時不便」，未完成情境/);assert.equal(await l("#leaks-wait-person").getAttribute("transform"),"translate(0 0)");await click("#leaks-method-4");assert.match(await l("#leaks-locator").textContent(),/本情境所示方法：T01.432b13/);await click("#leaks-apply");assert.equal(await l("#leaks-wait-person").getAttribute("transform"),"translate(146 0)");assert.match(await l("#leaks-wait-label").textContent(),/車尚未到/);assert.match(await l("#leaks-wait-records").textContent(),/安全候車：已模擬安排安全等待；封鎖警示：已模擬移到安全位置/);await l("#leaks-version").selectOption("0");assert.equal(await l("#leaks-wait-person").getAttribute("transform"),"translate(146 0)");await l("#leaks-version").selectOption("1");await click("#leaks-condition");assert.equal(await l("#leaks-wait-person").getAttribute("transform"),"translate(0 0)");assert.match(await l("#leaks-wait-label").textContent(),/尚未採取行動/);assert.match(await l("#leaks-wait-records").textContent(),/安全候車：已模擬安排安全等待；封鎖警示：已模擬移到安全位置/);
  await l("#leaks-case").selectOption("4");assert.match(await l("#leaks-tool").textContent(),/避開危險/);assert.match(await l("#leaks-action").textContent(),/已模擬執行/);assert.equal(await l("#leaks-wait-controls").isVisible(),false);
  await click("#leaks-back");assert.match(await l("#leaks-tool").textContent(),/尚未放入/);
  await click("#leaks-reset");assert.equal(await l("#leaks-case").inputValue(),"0");assert.equal(await l("#leaks-version").inputValue(),"0");assert.match(await l("#leaks-wait-records").textContent(),/安全候車：尚未嘗試；封鎖警示：尚未嘗試/);
  await l("#leaks-case").selectOption("2");assert.match(await l("#leaks-tool").textContent(),/尚未放入/);assert.equal(await l("#leaks-apply").isEnabled(),false);await l("#leaks-case").selectOption("3");assert.equal(await l("#leaks-condition").getAttribute("aria-pressed"),"false");assert.equal(await l("#leaks-wait-person").getAttribute("transform"),"translate(0 0)");
  await l("#leaks-case").selectOption("6");await click("#leaks-method-3");await click("#leaks-apply");assert.equal(await l("#leaks-factor-desk").isVisible(),false);await click("#leaks-method-6");assert.equal(await l("#leaks-factor-desk").isVisible(),false);await click("#leaks-apply");assert.equal(await l("#leaks-factor-desk").isVisible(),true);assert.equal(await l("#leaks-factor-step").textContent(),"1／7｜念");assert.equal(await l("#leaks-selected-link").getAttribute("href"),"https://suttacentral.net/mn2/pli/ms#21.1");await click("#leaks-factor-next");assert.equal(await l("#leaks-factor-step").textContent(),"2／7｜擇法");await l("#leaks-version").selectOption("1");assert.equal(await l("#leaks-factor-step").textContent(),"2／7｜法");assert.equal(await l("#leaks-factor-han").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18");await click("#leaks-factor-6");assert.equal(await l("#leaks-factor-next").isEnabled(),false);await l("#leaks-case").selectOption("0");assert.equal(await l("#leaks-factor-desk").isVisible(),false);await l("#leaks-case").selectOption("6");assert.equal(await l("#leaks-factor-step").textContent(),"7／7｜捨");await click("#leaks-back");assert.equal(await l("#leaks-factor-desk").isVisible(),false);await click("#leaks-reset");assert.equal(await l("#leaks-factor-desk").isVisible(),false);
  await click("#leaks-source");assert.equal(await l("#leaks-factor-research li").count(),7);assert.equal(await l("#leaks-factor-research a").count(),14);assert.equal(await l("#leaks-paired article").count(),7);assert.equal(await l("#leaks-paired article a").count(),14);assert.equal(await l('#c00-024-r9-01[data-scope="CORE"] li').count(),2);assert.equal(await l('#leaks-t31-pending[data-scope="PENDING"], #leaks-ea-pending[data-scope="PENDING"]').count(),2);await click('#leaks-research a[href="./history.html#leaks-workbench"]');

  // S22: independent drafts, actual tray moves, wrong-axis rejection and reversible revision.
  assert.equal(await l("#lab-static").getAttribute("open"),null);await l("#lab-illustration").scrollIntoViewIfNeeded();await l("#lab-illustration").evaluate(i=>i.decode());assert.equal(await l("#lab-illustration").evaluate(i=>i.naturalWidth===640&&i.naturalHeight===640),true);
  assert.equal(await l("#lab-revise").isDisabled(),true);
  for(let i=0;i<3;i++)await l("#lab-initial-"+i).selectOption("尚未確定");
  await l("#lab-move-effect").focus();await l("#lab-move-effect").press("Enter");
  assert.match(await l("#lab-tray-effect").textContent(),/追溯來源/);assert.match(await l("#lab-card-placement").textContent(),/需重查/);
  assert.equal(await l("#lab-revise").isDisabled(),true);
  await click("#lab-move-history");await click("#lab-next");assert.equal(await l("#lab-card").inputValue(),"1");assert.equal(await page.evaluate(()=>document.activeElement.id),"lab-card-title");
  const labOrder=["history","history","history","doctrine","context","effect","context"];
  for(let i=0;i<7;i++){await l("#lab-card").selectOption(String(i));await click("#lab-move-"+labOrder[i]);}
  assert.equal(await l("#lab-revise").isDisabled(),false);await click("#lab-revise");
  assert.match(await l("#lab-original").textContent(),/一定減壓/);assert.match(await l("#lab-revision").textContent(),/尚待實證/);
  assert.match(await l("#lab-verdict-2").textContent(),/未取得/);assert.equal(await l("#lab-next").isDisabled(),true);
  const unchangedLabPoster=await l("#lab-revision").textContent();await click("#lab-move-context");assert.equal(await l("#lab-revision").textContent(),unchangedLabPoster,"S22 idempotent move must retain revision");
  await l("#lab-case").selectOption("1");assert.equal(await l("#lab-revise").isDisabled(),true);assert.match(await l("#lab-status").textContent(),/0／7/);
  await l("#lab-case").selectOption("0");assert.match(await l("#lab-revision").textContent(),/尚待實證/);
  await click("#lab-remove");assert.equal(await l("#lab-revise").isDisabled(),true);assert.match(await l("#lab-revision").textContent(),/尚未產生/);
  await click("#lab-reset");assert.match(await l("#lab-status").textContent(),/0／7/);
  await click("#lab-method");assert.equal(await l("#method").isVisible(),true);await click('#method a[href="./history.html#lab"]');
  await l("#inv-next-seen").focus();await l("#inv-next-seen").press("Enter");assert.equal(await l("#inv-next-seen").evaluate(el=>el===el.ownerDocument.activeElement),true);assert.equal(await l("#inv-desk #inv-card-seen").count(),1);assert.equal(await l("#inv-question-seen").isVisible(),true);assert.equal(await l("#inv-reply-seen").isVisible(),false);
  await l("#inv-next-seen").press("Enter");assert.equal(await l("#inv-return-seen").evaluate(el=>el===el.ownerDocument.activeElement),true);assert.equal(await l("#inv-reply-seen").isVisible(),true);assert.match(await l("#inv-status").textContent(),/1／3/);
  await l("#inv-version").selectOption("4");assert.match(await l("#inv-current").textContent(),/越敬法/);assert.equal(await l("#inv-reply-seen").isVisible(),true);assert.equal(await l("#inv-shelf #inv-card-heard").count(),1);
  await click("#inv-next-heard");await click("#inv-next-heard");assert.match(await l("#inv-status").textContent(),/2／3/);
  await click("#inv-return-seen");assert.equal(await l("#inv-reply-seen").isVisible(),false);assert.equal(await l("#inv-desk #inv-card-seen").count(),1);
  await l("#inv-return-seen").focus();await l("#inv-return-seen").press("Enter");assert.equal(await l("#inv-next-seen").evaluate(el=>el===el.ownerDocument.activeElement),true);assert.equal(await l("#inv-shelf #inv-card-seen").count(),1);assert.equal(await l("#inv-reply-heard").isVisible(),true);
  await click("#inv-next-suspect");await click("#inv-next-suspect");assert.match(await l("#inv-reply-suspect").textContent(),/不能當作已有過失/);
  await click("#inv-reset");assert.equal(await l("#inv-shelf article").count(),3);assert.equal(await l("#inv-desk article").count(),0);assert.match(await l("#inv-status").textContent(),/0／3/);
  await click("#inv-source");assert.equal(await l('#c11-015 [data-scope="CORE"] li').count(),6);await click('#c11-015 a[href="./history.html#vinaya-invitation-comparison"]');

  assert.equal(await l("#women-next").isDisabled(),true);assert.equal(await l("#women-text").getAttribute("href"),"https://suttacentral.net/mn73/pli/ms#7.2");assert.equal(await l("#women-stream-nuns").getAttribute("opacity"),".12");
  await l("#women-reveal").focus();await l("#women-reveal").press("Enter");assert.equal(await l("#women-next").evaluate(el=>el===el.ownerDocument.activeElement),true);assert.equal(await l("#women-stream-monks").getAttribute("opacity"),"1");
  await l("#women-next").press("Enter");assert.equal(await l("#women-reveal").evaluate(el=>el===el.ownerDocument.activeElement),true);assert.match(await l("#women-question").textContent(),/比丘尼/);
  await click("#women-reveal");assert.match(await l("#women-answer").textContent(),/慧解脫/);assert.equal(await l("#women-stream-nuns").getAttribute("opacity"),"1");
  await l("#women-version").selectOption("1");assert.match(await l("#women-question").textContent(),/第 1 問/);assert.equal(await l("#women-stream-nuns").getAttribute("opacity"),".12");
  for(let i=0;i<3;i++){await click("#women-reveal");await click("#women-next")}assert.match(await l("#women-question").textContent(),/在家修梵行的女性/);assert.equal(await l("#women-text").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c21");
  await l("#women-version").selectOption("0");assert.match(await l("#women-question").textContent(),/比丘尼/);assert.equal(await l("#women-text").getAttribute("href"),"https://suttacentral.net/mn73/pli/ms#8.2");assert.equal(await l("#women-stream-nuns").getAttribute("opacity"),"1");
  await click("#women-back");assert.equal(await l("#women-stream-nuns").getAttribute("opacity"),".12");await click("#women-reveal");
  await click("#women-next");await click("#women-reveal");await click("#women-next");assert.match(await l("#women-question").textContent(),/有家庭欲樂的男性/);assert.equal(await l("#women-text").getAttribute("href"),"https://suttacentral.net/mn73/pli/ms#10.2");
  for(let i=0;i<2;i++){await click("#women-reveal");await click("#women-next")}await click("#women-reveal");assert.equal(await l("#women-river").getAttribute("opacity"),"1");assert.match(await l("#women-status").textContent(),/並非人人已達同一果位/);
  await click("#women-reset");assert.equal(await l("#women-stream-monks").getAttribute("opacity"),".12");await l("#women-version").selectOption("1");assert.match(await l("#women-question").textContent(),/第 1 問/);
  await click("#women-source");assert.equal(await l('#c20-003 [data-scope="CORE"] li').count(),2);assert.equal(await l('#women-third-witness[data-scope="PENDING"]').count(),1);assert.deepEqual(await l('#c20-003 > section.story-subbox article .small a').evaluateAll(els=>els.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn73/pli/ms#7.2","https://suttacentral.net/mn73/pli/ms#8.2","https://suttacentral.net/mn73/pli/ms#9.2","https://suttacentral.net/mn73/pli/ms#10.2","https://suttacentral.net/mn73/pli/ms#11.2","https://suttacentral.net/mn73/pli/ms#12.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c08","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c12","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c16","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c21","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c26","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0247a02"]);await click('#c20-003 a[href="./history.html#women"]');





  await l("#four").scrollIntoViewIfNeeded();
  assert.equal(await l("#s01-arrival #s01-slip-card").count(),1);
  assert.equal(await l('[data-s01judge="align"]').isDisabled(),true);
  await click('[data-vaction="believe"]');assert.equal(await l('#r9-completion-s01').getAttribute("data-completed"),"false");
  await click('[data-vaction="check"]');assert.equal(await l("#s01-desk #s01-slip-card").count(),1);
  await click('[data-s01-source="pali"]');assert.equal(await l("#s01-pali-panel").isVisible(),true);assert.equal(await l('[data-s01judge="align"]').isDisabled(),true);
  await click('[data-s01-source="han"]');assert.equal(await l("#s01-han-panel").isVisible(),true);
  assert.equal(await l("#s01-pali-panel a").getAttribute("href"),"https://suttacentral.net/dn16/pli/ms#4.8.4");assert.equal(await l("#s01-han-panel a").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c03");
  await click('[data-s01judge="conflict"]');assert.match(await l("#s01-judge-out").textContent(),/仍未核實/);
  await click('[data-s01judge="align"]');assert.equal(await l('[data-s01-record="v1"]').getAttribute("data-status"),"align");
  for(const [id,decision] of [["v2","conflict"],["v3","conflict"],["v4","insufficient"]]){
   await click('[data-visitor="'+id+'"]');await click('[data-vaction="check"]');await click('[data-s01-source="pali"]');await click('[data-s01-source="han"]');await click('[data-s01judge="'+decision+'"]');
   const editionLinks={v2:["4.9.2","0017c14"],v3:["4.10.2","0017c26"],v4:["4.11.2","0018a09"]}[id];assert.equal(await l("#s01-pali-panel a").getAttribute("href"),"https://suttacentral.net/dn16/pli/ms#"+editionLinks[0]);assert.equal(await l("#s01-han-panel a").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0001_p"+editionLinks[1]);
   assert.equal(await l('[data-s01-record="'+id+'"]').getAttribute("data-status"),decision);
  }
  assert.equal(await l("#r9-completion-s01").getAttribute("data-completed"),"true");
  await click('[data-s01ctx="modern"]');assert.equal(await l("#r9-completion-s01").getAttribute("data-completed"),"false");
  await click('[data-s01ctx="canon"]');assert.equal(await l("#r9-completion-s01").getAttribute("data-completed"),"true");
  await click('[data-visitor="v1"]');await click('[data-vaction="reject"]');assert.equal(await l("#r9-completion-s01").getAttribute("data-completed"),"false");
  await click("#s01-reset");assert.match(await l("#s01-progress").textContent(),/0／4/);
  assert.equal(await l("#four .stage-art").evaluate(img=>img.complete&&img.naturalWidth>0),true);
  assert.equal(await l("#s03-diary-next").isDisabled(),true);assert.equal(await l("#s03-evidence-drawers").getAttribute("open"),null);assert.equal(await l("#s03-quick-check").getAttribute("open"),null);
  await click('[data-tstage="critic"]');assert.match(await l("#s03-vis-log").textContent(),/目前顯示第三期/);assert.match(await l("#s03-diary-status").textContent(),/0／3/);
  await click("#s03-diary-save");assert.match(await l("#s03-diary-status").textContent(),/尚未分對/);
  const sort=async values=>{for(let i=0;i<values.length;i++)await l("#s03-sort-"+i).selectOption(values[i]);await click("#s03-diary-save");};
  await sort(["mind","visible","hearsay"]);assert.match(await l("#s03-diary-status").textContent(),/1／3/);
  assert.equal(await l("#s03-diary-next").isEnabled(),true);await click("#s03-diary-next");assert.equal(await l('[data-tstage="early"]').getAttribute("aria-pressed"),"true");assert.equal(await page.evaluate(()=>document.activeElement.id),"s03-time-badge");assert.equal(await l("#s03-diary-next").isDisabled(),true);
  await click('[data-tstage="early"]');await sort(["visible","hearsay","mind"]);
  await click('[data-tstage="famous"]');await sort(["hearsay","mind","visible"]);
  assert.equal(await l("#s03-diary-next").isDisabled(),true);await click("#s03-diary-review");assert.notEqual(await l("#s03-archive-list").getAttribute("open"),null);
  const complete=key=>l("#r9-completion-"+key).getAttribute("data-completed");
  await click('[data-s03-followup="certify"]');assert.equal(await complete("s03"),"false");assert.match(await l("#s03-poster-text").textContent(),/超出資料/);
  await click('[data-s03-followup="bounded"]');assert.equal(await complete("s03"),"true");assert.match(await l("#s03-poster-text").textContent(),/不保證其覺悟程度/);
  const s03Poster=await l("#s03-poster-text").textContent();
  for(const stage of ["critic","early","famous"]){await click('[data-tstage="'+stage+'"]');assert.equal(await complete("s03"),"true","S03 read-only revisit must retain the verified poster");assert.equal(await l("#s03-poster-text").textContent(),s03Poster);assert.equal(await l("#s03-followup").isVisible(),true);}
  await click("#s03-diary-save");assert.equal(await complete("s03"),"true","S03 identical re-save must retain completion");assert.equal(await l("#s03-poster-text").textContent(),s03Poster);
  assert.equal(await complete("s02"),"false");assert.equal(await complete("s05"),"false");
  await click('#s05-basin-vinaya');await click('[data-basin="flipped"]');assert.equal(await l("#basin-bowl").getAttribute("transform"),"rotate(50 150 108)");
  await click("#patch");assert.equal(await l(".drum-patch.visible").count(),1);
  assert.equal(await complete("s03"),"true");
  await l("#s03-sort-0").selectOption("visible");assert.equal(await complete("s03"),"false");assert.equal(await l("#s03-diary-review").isDisabled(),true);assert.equal(await l("#s03-followup").isVisible(),false);assert.match(await l("#s03-poster-text").textContent(),/尚未送出有效背書/);
  assert.equal(await l(".drum-patch.visible").count(),1);assert.equal(await l("#basin-bowl").getAttribute("transform"),"rotate(50 150 108)");
  await click("#s03-reset");assert.match(await l("#s03-diary-status").textContent(),/0／3/);assert.equal(await l("#s03-diary-next").isDisabled(),true);assert.equal(await complete("s03"),"false");
  const boxes=()=>l("#kalama [data-s04-box-slot] .s04-box-icons span").count();
  assert.equal(await boxes(),6);
  for(const id of ["greed","anger","delusion"]){
   await click('[data-s04case="'+id+'"]');await click("#s04-bad");
   assert.equal(await l('[data-s04-box-slot="2"] .s04-box-icons span').count(),0);assert.equal(await l('[data-s04-box-slot="3"] .s04-box-icons span').count(),2);assert.equal(await boxes(),6);
   await click("#s04-good");assert.equal(await l('[data-s04-box-slot="2"] .s04-box-icons span').count(),2);assert.equal(await l('[data-s04-box-slot="3"] .s04-box-icons span').count(),0);assert.equal(await boxes(),6);
   assert.match(await l("#s04-comparison").textContent(),/兩條路都已試過/);
  }
  assert.equal(await complete("s04"),"true");await click("#s04-rewind");assert.equal(await complete("s04"),"false");
  await click('[data-s04world="3"]');assert.match(await l("#s04-world-pali").textContent(),/作惡沒有惡果/);assert.match(await l("#s04-world-han").textContent(),/慈愍一切/);assert.match(await l("#s04-world-boundary").textContent(),/未明列/);
  await click("#s04-reset");assert.equal(await complete("s04"),"false");assert.equal(await l('[data-s04-box-slot="3"] .s04-box-icons span').count(),6);
  // S04 manual draft is independent of the two demonstration routes.
  const manualCounts=async()=>Promise.all(Array.from({length:5},(_,i)=>l("#s04-manual-count-"+i).textContent().then(t=>parseInt(t))));
  assert.deepEqual(await manualCounts(),[0,0,0,0,6]);assert.equal(await l("#s04-manual-return-0").isDisabled(),true);
  for(let i=0;i<6;i++)await click("#s04-manual-add-0");
  assert.deepEqual(await manualCounts(),[6,0,0,0,0]);assert.equal(await l("#s04-manual-add-1").isDisabled(),true);
  await click("#s04-manual-return-0");await click("#s04-manual-add-3");assert.deepEqual(await manualCounts(),[5,0,0,1,0]);assert.match(await l("#s04-manual-result").textContent(),/公物被分到管理者私用/);
  await click("#s04-bad");assert.deepEqual(await manualCounts(),[5,0,0,1,0]);assert.match(await l('[data-s04-box-slot="3"] strong').textContent(),/管理者私用/);
  await click("#s04-manual-send");assert.equal(await l("#s04-manual-return-0").isDisabled(),true);assert.equal(await l("#s04-manual-send").isDisabled(),true);assert.equal(await complete("s04"),"false");
  await click('[data-s04case="delusion"]');assert.deepEqual(await manualCounts(),[0,0,0,0,6]);await click("#s04-manual-add-2");await click("#s04-manual-send");assert.match(await l("#s04-manual-result").textContent(),/送出時尚未查閱/);
  await click("#s04-manual-evidence");assert.match(await l("#s04-manual-result").textContent(),/先前分配紀錄不因此改寫/);assert.deepEqual(await manualCounts(),[0,0,1,0,5]);
  await click('[data-s04case="greed"]');assert.deepEqual(await manualCounts(),[5,0,0,1,0]);await click("#s04-manual-replay");assert.deepEqual(await manualCounts(),[0,0,0,0,6]);
  await click('[data-s04case="delusion"]');assert.deepEqual(await manualCounts(),[0,0,1,0,5]);await click("#s04-reset");await click('[data-s04case="delusion"]');assert.deepEqual(await manualCounts(),[0,0,0,0,6]);await click("#s04-reset");
  // Manual workbench: independent previous dispatch, local case selection and keyboard continuity.
  const prior=l("#s04-manual-prior"),focused=()=>page.evaluate(()=>document.activeElement.id);
  const keyClick=async s=>{await l(s).focus();await page.keyboard.press("Enter")};
  const localCase=async id=>{await click('[data-s04-manual-choice="'+id+'"]');assert.equal(await l('[data-s04case="'+id+'"]').getAttribute("aria-pressed"),"true")};
  assert.equal(await prior.isVisible(),false);
  for(let i=0;i<6;i++)await keyClick("#s04-manual-add-0");
  assert.equal(await focused(),"s04-manual-return-0");
  for(let i=0;i<6;i++)await keyClick("#s04-manual-return-0");
  assert.equal(await focused(),"s04-manual-add-0");assert.deepEqual(await manualCounts(),[0,0,0,0,6]);
  for(const i of [0,0,1,1,3,3])await click("#s04-manual-add-"+i);
  await keyClick("#s04-manual-send");assert.equal(await focused(),"s04-manual-result");
  await page.keyboard.press("Tab");assert.equal(await focused(),"s04-manual-replay");
  await page.keyboard.press("Enter");assert.equal(await focused(),"s04-manual-case");
  assert.deepEqual(await manualCounts(),[0,0,0,0,6]);assert.equal(await prior.isVisible(),true);
  const firstDispatch=(await prior.textContent()).split("。")[0];assert.match(firstDispatch,/第三戶 0 箱、私用 2 箱/);
  for(const i of [0,0,1,1,2,2])await click("#s04-manual-add-"+i);
  await click("#s04-manual-send");assert.deepEqual(await manualCounts(),[2,2,2,0,0]);assert.equal((await prior.textContent()).split("。")[0],firstDispatch);assert.match(await prior.textContent(),/本輪已執行：第一戶 2 箱、第二戶 2 箱、第三戶 2 箱/);
  await localCase("delusion");assert.equal(await prior.isVisible(),false);
  await click("#s04-manual-send");await keyClick("#s04-manual-evidence");assert.equal(await focused(),"s04-manual-evidence-text");
  await click("#s04-manual-replay");assert.match(await prior.textContent(),/送出時未查閱紀錄/);
  await click("#s04-manual-evidence");await click("#s04-manual-send");assert.match(await prior.textContent(),/送出時未查閱紀錄.*送出時已查閱紀錄/);
  await localCase("anger");assert.equal(await prior.isVisible(),false);assert.deepEqual(await manualCounts(),[0,0,0,0,6]);
  await localCase("greed");assert.deepEqual(await manualCounts(),[2,2,2,0,0]);assert.equal((await prior.textContent()).split("。")[0],firstDispatch);
  await click("#s04-manual-replay");await click("#s04-manual-replay");assert.match(await prior.textContent(),/上一輪已執行：第一戶 2 箱、第二戶 2 箱、第三戶 2 箱/);
  await click("#s04-reset");assert.equal(await prior.isVisible(),false);await localCase("delusion");assert.equal(await prior.isVisible(),false);await click("#s04-reset");
  // The sixteen existing topics retain native keyboard-operable entry and return routes.
  const branchNav=l("#r9-branch-nav"),branchGroups=[["four-truths","five-aggregates","dependent-origination","eightfold-path","successor-c00-025-r9-01","mindfulness-four","jhana-similes"],["vinaya-four-defeats","vinaya-uposatha-comparison","vinaya-money-comparison","vinaya-sima-comparison","vinaya-quorum-comparison"],["vinaya-retreat-comparison","vinaya-admonition-comparison","vinaya-training-comparison","vinaya-invitation-comparison"]];
  assert.deepEqual(await l("#branches [data-r9-branch-topic]").evaluateAll(nodes=>nodes.map(n=>n.id)),branchGroups.flat());
   assert.equal(await branchNav.locator("details").count(),3);assert.equal(await branchNav.locator("a:visible").count(),0);
   const waitForBranchNavigation=async(expectedHash,expectedFocusId)=>{
    try{
     await page.waitForFunction(({hash,focusId})=>location.hash===hash&&document.activeElement?.id===focusId,{hash:expectedHash,focusId:expectedFocusId},{timeout:5000});
    }catch(error){
     const actualHash=await page.evaluate(()=>location.hash).catch(()=>"unavailable"),actualFocusId=await page.evaluate(()=>document.activeElement?.id??"").catch(()=>"unavailable");
     throw new Error("branch-nav keyboard navigation timed out after 5000ms waiting for hash "+expectedHash+" and focus "+expectedFocusId+"; actual hash "+actualHash+", focus "+actualFocusId+": "+error.message,{cause:error});
    }
   };
   for(const [i,ids] of branchGroups.entries()){
    const group=branchNav.locator("details").nth(i);await group.locator("summary").focus();await page.keyboard.press("Enter");
    assert.deepEqual(await group.locator("a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),ids.map(id=>"#"+id));
    for(const link of await group.locator("a").all()){const bounds=await link.boundingBox();assert.ok(bounds&&bounds.width>=48&&bounds.height>=48);}
    await group.locator("a").first().focus();await page.keyboard.press("Enter");await waitForBranchNavigation("#"+ids[0],ids[0]);assert.equal(new URL(page.url()).hash,"#"+ids[0]);assert.equal(await page.evaluate(()=>document.activeElement.id),ids[0]);
    await l("#"+ids[0]+" .branch-next").focus();await page.keyboard.press("Enter");await waitForBranchNavigation("#"+ids[1],ids[1]);assert.equal(new URL(page.url()).hash,"#"+ids[1]);assert.equal(await page.evaluate(()=>document.activeElement.id),ids[1]);
    await l("#"+ids[1]+" .branch-back").focus();await page.keyboard.press("Enter");await waitForBranchNavigation("#r9-branch-nav","r9-branch-nav");assert.equal(new URL(page.url()).hash,"#r9-branch-nav");assert.equal(await page.evaluate(()=>document.activeElement.id),"r9-branch-nav");
    assert.equal(await group.locator("a:visible").count(),ids.length);await group.locator("summary").click();
   }
  assert.equal(await l("#branches [data-vin-row]:visible").count(),0);
  await click('[data-vin-rule="0"]');await click('[data-vin-rule="1"]');await click('[data-vin-rule="2"]');await click('[data-vin-rule="3"]');
  assert.equal(await l("#branches [data-vin-row]:visible").count(),4);assert.match(await l("#vinaya-rule-result").textContent(),/不同古代傳承/);
  await click("#vinaya-undo");assert.equal(await l("#branches [data-vin-row]:visible").count(),3);
  await l("#vinaya-left").selectOption("mahi-a");await l("#vinaya-right").selectOption("mahi-b");
  assert.equal(await l("#branches [data-vin-row]:visible").count(),0);assert.match(await l("#vinaya-rule-result").textContent(),/同一古代傳承/);
  await click('[data-vin-rule="3"]');assert.match(await l("#vinaya-l-3").textContent(),/除增上慢/);assert.match(await l("#vinaya-r-3").textContent(),/除增上慢/);
  await click("#vinaya-reset");assert.equal(await l("#branches [data-vin-row]:visible").count(),0);
  assert.match(await l("#up-actual").textContent(),/實際到場 1 人/);assert.equal(await l("#up-away").isDisabled(),true);
  await click("#up-add");assert.match(await l("#up-text").textContent(),/兩人互相/);await click("#up-add");assert.match(await l("#up-text").textContent(),/三人先告知/);
  await click("#up-add");assert.equal(await l("#up-add").isDisabled(),true);assert.match(await l("#up-text").textContent(),/四人可誦/);
  await click("#up-away");await click("#up-notice");assert.match(await l("#up-actual").textContent(),/實際到場 3 人/);assert.match(await l("#up-text").textContent(),/不得將通知算成到場/);assert.equal(await l("#up-note-icon").getAttribute("opacity"),"1");assert.equal(await l('[data-up-seat="4"]').getAttribute("opacity"),".2");
  await l("#uposatha-version").selectOption("mula");assert.match(await l("#up-locator").textContent(),/469a17/);assert.match(await l("#up-text").textContent(),/五人以上/);
  await click("#up-return");assert.match(await l("#up-actual").textContent(),/實際到場 4 人/);assert.equal(await l("#up-note-icon").getAttribute("opacity"),"0");
  await click("#up-reset");assert.match(await l("#up-actual").textContent(),/實際到場 1 人/);assert.equal(await l("#up-remove").isDisabled(),true);
  await click("#s-six-vinaya a");assert.equal(await l('#c11-006 [data-scope="CORE"] li').count(),7);await click('#c11-006 a[href="./history.html#vinaya-four-defeats"]');
  await click("#s-vinaya-uposatha-comparison a");assert.equal(await l('#c11-009 [data-scope="CORE"] li').count(),6);await click('#c11-009 a[href="./history.html#vinaya-uposatha-comparison"]');
  assert.equal(await l("#money-coin").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#money-undo").isDisabled(),true);
  await click("#money-direct");assert.equal(await l("#money-coin").getAttribute("transform"),"translate(100 0)");assert.equal(await l("#money-proxy").isDisabled(),true);
  await l("#money-version").selectOption("maha");assert.match(await l("#money-note").textContent(),/貪著/);assert.equal(await l("#money-coin").getAttribute("transform"),"translate(100 0)");
  await click("#money-undo");assert.equal(await l("#money-coin").getAttribute("transform"),"translate(0 0)");
  await click("#money-proxy");assert.equal(await l("#money-coin").getAttribute("transform"),"translate(200 0)");assert.match(await l("#money-interpretation").textContent(),/沒有把.*代收條款消除/);
  await l("#money-version").selectOption("sarva");assert.match(await l("#money-locator").textContent(),/473b29/);assert.equal(await l("#money-coin").getAttribute("transform"),"translate(200 0)");
  await click("#money-reset");assert.equal(await l("#money-version").inputValue(),"pali");assert.equal(await l("#money-coin").getAttribute("transform"),"translate(0 0)");
  await click("#s-vinaya-money-comparison a");assert.equal(await l('#c11-008 [data-scope="CORE"] li').count(),6);await click('#c11-008 a[href="./history.html#vinaya-money-comparison"]');
  assert.equal(await l("#sima-overlap").getAttribute("opacity"),"0");assert.equal(await l("#sima-old").getAttribute("opacity"),"1");
  await click("#sima-shift");assert.equal(await l("#sima-new").getAttribute("transform"),"translate(-88 0)");assert.equal(await l("#sima-overlap").getAttribute("opacity"),"1");assert.match(await l("#sima-result").textContent(),/相涉/);
  await l("#sima-version").selectOption("maha");assert.match(await l("#sima-note").textContent(),/河中有洲五處/);assert.equal(await l("#sima-overlap").getAttribute("opacity"),"1");
  await click("#sima-remove");assert.equal(await l("#sima-overlap").getAttribute("opacity"),"0");assert.equal(await l("#sima-old").getAttribute("opacity"),"0");assert.match(await l("#sima-result").textContent(),/不是實際解界/);
  await click("#sima-restore");assert.equal(await l("#sima-overlap").getAttribute("opacity"),"1");
  await click("#sima-separate");assert.equal(await l("#sima-new").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#sima-overlap").getAttribute("opacity"),"0");
  await l("#sima-version").selectOption("mula");assert.match(await l("#sima-note").textContent(),/兩瑜膳那半/);await click("#sima-reset");assert.equal(await l("#sima-version").inputValue(),"pali");assert.equal(await l("#sima-shift").isDisabled(),false);
  await click("#s-vinaya-sima a");assert.equal(await l('#c11-011 [data-scope="CORE"] li').count(),6);await click('#c11-011 a[href="./history.html#vinaya-sima-comparison"]');
  assert.equal(await l('[data-quorum-seat][data-state="qualified"]').count(),4);assert.match(await l("#quorum-result").textContent(),/尚差 6 人/);
  await click('[data-quorum-count="10"]');assert.match(await l("#quorum-result").textContent(),/不是效力認證/);
  await click("#quorum-exclude");assert.equal(await l('[data-quorum-seat][data-state="excluded"]').count(),1);assert.equal(await l('[data-quorum-seat][data-state="qualified"]').count(),9);assert.match(await l("#quorum-result").textContent(),/尚差 1 人/);
  await click("#quorum-add");assert.equal(await l('[data-quorum-seat][data-state="qualified"]').count(),10);await click("#quorum-remove");await click("#quorum-exclude");assert.equal(await l('[data-quorum-seat][data-state="qualified"]').count(),10);
  await click('[data-quorum-count="5"]');await l("#quorum-act").selectOption("border");assert.match(await l("#quorum-result").textContent(),/所列 5 人門檻/);await l("#quorum-act").selectOption("center");assert.match(await l("#quorum-result").textContent(),/尚差 5 人/);
  await l("#quorum-version").selectOption("mahi");await l("#quorum-act").selectOption("invite");assert.match(await l("#quorum-result").textContent(),/保留待查/);assert.match(await l("#quorum-note").textContent(),/未單列自恣/);
  await l("#quorum-version").selectOption("maha");await l("#quorum-act").selectOption("forfeit");assert.match(await l("#quorum-result").textContent(),/所列 5 人門檻/);await l("#quorum-version").selectOption("pali");assert.match(await l("#quorum-result").textContent(),/保留待查/);
  await l("#quorum-act").selectOption("restore");await click('[data-quorum-count="20"]');assert.equal(await l("#quorum-add").isDisabled(),true);assert.match(await l("#quorum-result").textContent(),/所列 20 人門檻/);
  await click("#quorum-reset");assert.equal(await l("#quorum-version").inputValue(),"pali");assert.equal(await l("#quorum-act").inputValue(),"center");assert.equal(await l('[data-quorum-seat][data-state="qualified"]').count(),4);
  assert.equal(await l("#quorum-version option").count(),5);
  assert.equal(await l('[data-scope="PENDING"], [data-scope="EXCLUDED"]').count(),0);
  await click('#quorum-sarva-partial a');assert.equal(await l('#quorum-sarva-partial[data-scope="PENDING"]').isVisible(),true);
  await click('#c11-010 a[href="./history.html#vinaya-quorum-comparison"]');
  await click("#s-vinaya-quorum a");assert.equal(await l('#c11-010 [data-scope="CORE"] li').count(),5);assert.match(await l('#quorum-sarva-partial[data-scope="PENDING"]').textContent(),/卷55/);assert.match(await l('#quorum-sarva-partial').textContent(),/與受具者得罪/);await click('#c11-010 a[href="./history.html#vinaya-quorum-comparison"]');

  await click("#r9-theme");assert.equal(await l("html").getAttribute("data-theme"),"light");await click('[data-r9-font="28"]');assert.equal(await l("html").getAttribute("data-font-scale"),"large");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2),false);
  await l("#teacher").scrollIntoViewIfNeeded();await l("#teacher").screenshot({path:resolve(root,"..","r9-integrated-s03-mobile-light-large.png")});
  await click("#s-teacher a");assert.match(page.url(),/history-research\.html#teacher-investigation$/);
  const readCoreIds = await l('[data-scope="CORE"]').evaluateAll(nodes=>nodes.map(node=>node.id).sort());
  assert.deepEqual(readCoreIds,expectedCoreIds,"R9 integrated admitted claim identities");
  assert.equal(await l('#e41 > #c11-010-r9-01[data-scope="CORE"]').count(),1);
  assert.equal(await l('#quorum-sarva-partial[data-scope="PENDING"]').count(),1);assert.equal(await l("[data-archive-reference]").count(),115);assert.equal(await l('#velama-ea27-3[data-scope="PENDING"]').count(),1);assert.equal(await l("[data-input-unit], [data-field-row], [data-evidence-card]").count(),0);
  assert.equal(await l('a[href="./history.html#teacher"]').count(),2);
  await click('#teacher-investigation a[href="./history.html#teacher"]');assert.match(page.url(),/history\.html#teacher$/);
  await goto(pathToFileURL(resolve(root,"history-research.html")).href);
  // R9 integrated research page shares accessible reading controls, not game installers.
  assert.equal(await page.locator("body").getAttribute("data-r9-mode"),"research");
  await page.locator("#r9-theme").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
  assert.equal(await page.locator("#r9-theme").getAttribute("aria-pressed"),"true");
  await page.locator('[data-r9-font="28"]').focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("html").getAttribute("data-font-scale"),"large");
  assert.equal(await page.locator('[data-r9-font="28"]').getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator('[data-r9-font="20"]').getAttribute("aria-pressed"),"false");
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--base").trim()),"28px");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"research large text horizontal overflow");
  await page.locator('[data-r9-font="20"]').click();
  await page.locator("#r9-theme").click();
  assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
  assert.equal(await page.locator("html").getAttribute("data-font-scale"),"normal");
  assert.equal(await l("#r9-topics").getAttribute("open"),null);
  assert.equal(await l("#r9-quick-nav a").count(),4);
  assert.equal(await l('nav[aria-label="全部閱讀主題"] a[href="./history.html#teacher"]').isVisible(),false);
  await l("#r9-topics summary").focus();await l("#r9-topics summary").press("Enter");
  assert.equal(await l('nav[aria-label="全部閱讀主題"] a[href="./history.html#teacher"]').isVisible(),true);
  for(const [term,href] of searchCases){await l("#r9-topic-search").fill(term);assert.equal(await l('#r9-topics nav a[href="'+href+'"]').isVisible(),true,"R9 searchable topic "+term);assert.match(await l("#r9-topic-search-status").textContent(),/找到/);}
  // Readers can locate existing stories by ordinary wording, common teaching terms or exact cited numbers.
  for(const [term,href] of [["無我","./history.html#five-aggregates"],["苦集滅道","./history.html#four-truths"],["十二因緣","./history.html#dependent-origination"],["MN 26","./history.html#quest-trail"],["生氣","./history.html#patience-workshop"],["ＭＮ　２６","./history.html#quest-trail"],["MN 26 聖求","./history.html#quest-trail"],["SN 56 . 11","./history.html#four-truths"],["MA 204","./history.html#quest-trail"],["SN36.6","./history.html#two-arrows"],["MN 2","./history.html#leaks-workbench"],["AN 9.20","./merit.html#story"],["MN 63","./index.html#arrow-story"]]){
   await l("#r9-topic-search").fill(term);assert.equal(await l('#r9-topics nav a[href="'+href+'"]').isVisible(),true,"R9 ordinary term or exact number "+term);assert.match(await l("#r9-topic-search-status").textContent(),/找到/);
  }
  for(const term of ["MN 2","MN 26","SN 36.6"]){await l("#r9-topic-search").fill(term);assert.equal(await l("#r9-topics nav a:visible").count(),1,"R9 exact number must not match a different number "+term);}
  for(const term of ["MN 99999","SN 36.60","心經","不存在的檢索詞","MN26 慈心"]){await l("#r9-topic-search").fill(term);assert.equal(await l("#r9-topics nav a:visible").count(),0,"R9 unrelated or excluded query "+term);assert.match(await l("#r9-topic-search-status").textContent(),/沒有符合/);}
  await l("#r9-topic-search").press("Escape");assert.equal(await l("#r9-topic-search").inputValue(),"");assert.equal(await l("#r9-topic-search").evaluate(e=>e===document.activeElement),true);assert.equal(await l("#r9-topics nav a:visible").count(),57);assert.equal(await l("#r9-topic-search-clear").isDisabled(),true);
  assert.match(await l("#r9-topic-search-status").textContent(),/不是全文搜尋/);
  await l("#r9-topic-search").fill("慈心");assert.equal(await l('nav[aria-label="全部閱讀主題"] a[href="./merit.html#metta"]').isVisible(),true);assert.equal(await l('nav[aria-label="全部閱讀主題"] a[href="./history.html#teacher"]').isVisible(),false);assert.match(await l("#r9-topic-search-status").textContent(),/找到/);await l("#r9-topic-search").fill("不存在的檢索詞");assert.match(await l("#r9-topic-search-status").textContent(),/沒有符合/);await click("#r9-topic-search-clear");assert.equal(await l('nav[aria-label="全部閱讀主題"] a[href="./history.html#teacher"]').isVisible(),true);
  assert.equal(await l("#r9-topics nav a:visible").count(),57,"R9 clearing restores all topic routes");
  await l("#r9-topics summary").press("Enter");assert.equal(await l("#r9-topics").getAttribute("open"),null);
  const libraryIds=await l("#library [data-core-index]").evaluateAll(nodes=>nodes.map(n=>n.dataset.coreIndex).sort());
  assert.deepEqual(libraryIds,expectedCoreIds,"all admitted CORE articles are directly indexed");

  assert.equal(await l("#core-search").isVisible(),true);
  assert.equal(await l("#core-search-clear").isDisabled(),true);
  assert.match(await l("#core-search-status").textContent(),new RegExp(String(expectedCoreIds.length)));
  const priorGroups=await l("#library details[data-core-index-group]").evaluateAll(nodes=>nodes.map(n=>n.open));
  for(const [term,id] of [["T01.540c","c06-002-r9-01"],["苦集滅道","c11-002-r9-01"],["十二因緣","c11-004-r9-01"],["生氣","c13-005-r9-01"],["大象","c00-007-r9-01"]]){
   await l("#core-search").fill(term);assert.equal(await l('#library a[data-core-index="'+id+'"]').isVisible(),true,"core search "+term);
  }
  for(const [term,id] of [["MN 2","c00-024-r9-01"],["ＭＮ２","c00-024-r9-01"],["MN 26","c13-003-r9-01"]]){
   await l("#core-search").fill(term);assert.deepEqual(await l("#library a[data-core-index]:visible").evaluateAll(aa=>aa.map(a=>a.dataset.coreIndex)),[id],"exact canon number "+term);
  }
  await l("#core-search").fill("AN 8.30");assert.equal(await l('#library a[data-core-index="c06-002-r9-01"]').isVisible(),true);
  assert.equal(await l('#library a[data-core-index="c02-001-r9-01"]').isVisible(),false);assert.match(await l("#core-search-status").textContent(),/找到/);
  await l("#core-search").fill("SN36.6");assert.equal(await l('#library a[data-core-index="c00-023-r9-01"]').isVisible(),true);assert.equal(await l('#library a[data-core-index="c06-002-r9-01"]').isVisible(),false);
  await l("#core-search").fill("SN 45.2");assert.equal(await l('#library a[data-core-index="c00-025-r9-01"]').isVisible(),true);await l("#core-search").fill("E110");assert.match(await l("#core-search-status").textContent(),/找不到/);assert.equal(await l("#library details[data-core-index-group]:visible").count(),0);
  await l("#core-search").fill("般若波羅蜜多心經");assert.match(await l("#core-search-status").textContent(),/找不到/);
  await l("#core-search").press("Escape");assert.equal(await l("#core-search").inputValue(),"");assert.deepEqual(await l("#library details[data-core-index-group]").evaluateAll(nodes=>nodes.map(n=>n.open)),priorGroups);assert.equal(await l("#core-search-clear").isDisabled(),true);
  await l("#core-search").fill("大人八念");await click("#core-search-clear");assert.equal(await l("#core-search").inputValue(),"");assert.equal(await l("#core-search").evaluate(e=>e===document.activeElement),true);
  await click("#library-group-1 summary");await click('#library a[data-core-index="c02-001-r9-01"]');assert.match(page.url(),/#c02-001-r9-01$/);
  assert.equal(await l('#c02-001-r9-01[data-scope="CORE"]').isVisible(),true);
  await click("#r9-topics summary");
  await click('nav[aria-label="全部閱讀主題"] a[href="./history.html#teacher"]');assert.match(page.url(),/history\.html#teacher$/);assert.deepEqual(errors,[]);
  await click("#r9-topics summary");await l("#r9-topic-search").fill("收錢");await click('nav[aria-label="全部閱讀主題"] a[href="./history.html#vinaya-money-comparison"]');assert.match(page.url(),/history\.html#vinaya-money-comparison$/);assert.equal(await l("#vinaya-money-comparison").isVisible(),true);assert.deepEqual(errors,[]);

  await goto(pathToFileURL(resolve(root,"index.html")).href);
  assert.match(await l("#arrow-story h2").textContent(),/中了毒箭.*誰射/);assert.match(await l("#arrow-story .story-narrative").textContent(),/兩組問題不同/);assert.match(await l("#footprints h2").textContent(),/大腳印.*那頭大象/);assert.match(await l("#track-story-detail").textContent(),/證據是否足夠/);assert.match(await l("#raft-story h2").textContent(),/過了河/);assert.match(await l("#footprints .story-narrative").textContent(),/四禪/);assert.match(await l("#seven .story-narrative").textContent(),/不能反過來/);
  assert.equal(await l("#other-stories").isVisible(),true);assert.equal(await l("#practice").isVisible(),true);
  assert.deepEqual(await l("#other-stories [data-story-claim=\"C01-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/dn16/pli/ms#4.7.1","https://suttacentral.net/an4.180/pli/ms#1.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01"]);
  assert.deepEqual(await l("#practice [data-story-claim=\"C05-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn61/pli/ms#2.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19","https://cbetaonline.dila.edu.tw/zh/T23n1442_p0760b16"]);
  assert.deepEqual(await l("#angulimala [data-story-claim=\"C00-015-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn86/pli/ms#2.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0280c18"]);
  assert.deepEqual(await l("#kalama-story [data-story-claim=\"C04-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an3.65/pli/ms#3.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0438b14"]);
  assert.equal(await l("#four #kamma-record").count(),1);assert.equal(await l("#four #s01-desk").count(),0);assert.deepEqual(errors,[]);

  assert.equal(await l("#brahma-later").getAttribute("opacity"),"0");
  assert.equal(await l("#brahma-inspect").isDisabled(),true);assert.equal(await l("#brahma-assume").isDisabled(),true);
  await click("#brahma-next");assert.equal(await l("#brahma-wish").getAttribute("opacity"),"1");assert.equal(await l("#brahma-later").getAttribute("opacity"),"0");
  await click("#brahma-next");assert.equal(await l("#brahma-later").getAttribute("opacity"),"1");await click("#brahma-assume");
  assert.equal(await l("#brahma-claim-arrow").getAttribute("opacity"),"1");assert.match(await l("#brahma-result").textContent(),/尚無證據支持/);
  await click("#brahma-inspect");assert.equal(await l("#brahma-log").getAttribute("opacity"),"1");assert.match(await l("#brahma-result").textContent(),/待撤回/);
  await click("#brahma-retract");assert.equal(await l("#brahma-claim-arrow").getAttribute("opacity"),"0");assert.match(await l("#brahma-result").textContent(),/分開/);
  await click("#brahma-prev");assert.equal(await l("#brahma-later").getAttribute("opacity"),"0");assert.equal(await l("#brahma-log").getAttribute("opacity"),"0");
  await click("#brahma-reset");assert.equal(await l("#brahma-wish").getAttribute("opacity"),"0");assert.equal(await l("#brahma-next").isDisabled(),false);
  assert.equal(await l('#brahma-story-detail article').count(),7);assert.equal(await l('#brahma-story-detail article a').count(),14);
  assert.equal(await l("#brahma-window-later").isDisabled(),true);assert.equal(await l('#brahma-window-list li').count(),1);assert.equal(await l('[data-brahma-window-hidden="0"]').getAttribute("opacity"),"1");assert.match(await l("#brahma-window-conclusion").textContent(),/不能.*永遠/);
  await click("#brahma-window-save");await click("#brahma-window-earlier");assert.equal(await l('#brahma-window-list li').count(),2);assert.equal(await l('[data-brahma-window-record="2"]').getAttribute("opacity"),"1");assert.match(await l("#brahma-window-saved").textContent(),/更早的紀錄/);assert.match(await l("#brahma-window-conclusion").textContent(),/不足以確認因果/);
  await click("#brahma-window-earlier");await click("#brahma-window-earlier");assert.equal(await l("#brahma-window-earlier").isDisabled(),true);assert.equal(await l('#brahma-window-list li').count(),4);assert.equal(await l('[data-brahma-window-hidden="0"]').getAttribute("opacity"),"0");assert.match(await l("#brahma-window-conclusion").textContent(),/通知/);assert.equal(await l("#brahma-wish").getAttribute("opacity"),"0");
  await click("#brahma-window-save");await click("#brahma-window-later");assert.equal(await l('#brahma-window-list li').count(),3);assert.match(await l("#brahma-window-saved").textContent(),/視窗縮小/);await click("#brahma-window-reset");assert.equal(await l('#brahma-window-list li').count(),1);assert.match(await l("#brahma-window-saved").textContent(),/尚未/);

  await click("#source-brahma a");assert.equal(await l('#brahma-research [data-scope="CORE"] li').count(),2);assert.equal(await l('#brahma-third-witness[data-scope="PENDING"]').count(),1);
  await click('#brahma-research a[href="./index.html#brahma-net"]');assert.equal(await l("#brahma-later").getAttribute("opacity"),"0");
  assert.equal(await l("#fruit-prev").isDisabled(),true);assert.equal(await l("#fruit-seat").getAttribute("opacity"),"0");
  await click("#fruit-next");assert.equal(await l("#fruit-robe").getAttribute("opacity"),"1");assert.equal(await l("#fruit-work").getAttribute("opacity"),"0");
  await click("#fruit-next");assert.equal(await l("#fruit-seat").getAttribute("opacity"),"1");assert.equal(await l("#fruit-next").isDisabled(),true);assert.match(await l("#fruit-outcome").textContent(),/不是保證/);
  await click("#fruit-dependent");assert.match(await l("#fruit-role-note").textContent(),/納稅務農.*寄居/);assert.equal(await l("#fruit-seat").getAttribute("opacity"),"0");
  await click("#fruit-next");await click("#fruit-next");await click("#fruit-prev");assert.equal(await l("#fruit-seat").getAttribute("opacity"),"0");
  await click("#fruit-reset");assert.equal(await l("#fruit-servant").getAttribute("aria-pressed"),"true");assert.equal(await l("#fruit-robe").getAttribute("opacity"),"0");
  assert.equal(await l("#fruit-impact").isDisabled(),true);assert.equal(await l("#fruit-end-back").isDisabled(),true);
  await click("#fruit-ack");assert.match(await l("#fruit-ack-text").textContent(),/未來防護/);assert.equal(await l("#fruit-impact-sheet").getAttribute("opacity"),".25");
  await click("#fruit-impact");assert.match(await l("#fruit-impact-text").textContent(),/若未殺父/);assert.equal(await l("#fruit-ack-sheet").getAttribute("opacity"),"1");assert.equal(await l("#fruit-impact-sheet").getAttribute("opacity"),"1");
  await click("#fruit-end-han");assert.equal(await l("#fruit-impact").isDisabled(),true);assert.match(await l("#fruit-ending-note").textContent(),/五戒/);assert.equal(await l("#fruit-ack-link").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0001_p0109b13");
  await click("#fruit-ack");await click("#fruit-impact");assert.match(await l("#fruit-impact-text").textContent(),/罪咎損減.*本可得法眼淨/);await click("#fruit-end-back");assert.equal(await l("#fruit-impact-sheet").getAttribute("opacity"),".25");
  await click("#fruit-end-pali");assert.equal(await l("#fruit-impact-sheet").getAttribute("opacity"),"1");assert.match(await l("#fruit-end-result").textContent(),/不等於/);await click("#fruit-end-reset");assert.equal(await l("#fruit-ack").isDisabled(),false);await click("#fruit-end-han");assert.equal(await l("#fruit-ack").isDisabled(),false);await click("#fruit-end-reset");
  await click("#source-path a");assert.equal(await l('#fruit-research [data-scope="CORE"] li').count(),2);assert.equal(await l('#fruit-third-witness[data-scope="PENDING"]').count(),1);
  await click('#fruit-research a[href="./index.html#path"]');assert.equal(await l("#fruit-prev").isDisabled(),true);

  assert.equal(await l("#arrow-clock").getAttribute("transform"),"translate(0 0)");
  await click("#arrow-ask");await click("#arrow-ask");
  assert.equal(await l("#arrow-clock").getAttribute("transform"),"translate(62 0)");assert.equal(await l("#arrow-queue li").count(),2);assert.match(await l("#arrow-queue").textContent(),/姓名與身分.*外貌與來處/s);await l("#arrow-question-select").selectOption("0");assert.equal(await l("#arrow-ask").isDisabled(),true);assert.equal(await l("#arrow-pali-link").getAttribute("href"),"https://suttacentral.net/mn63/pli/ms#5.9");await click("#arrow-undo");assert.equal(await l("#arrow-queue li").count(),1);assert.equal(await l("#arrow-clock").getAttribute("transform"),"translate(31 0)");assert.equal(await l("#arrow-question-select").inputValue(),"1");await click("#arrow-ask");assert.equal(await l("#arrow-clock").getAttribute("transform"),"translate(62 0)");
  assert.match(await l("#arrow-state").textContent(),/仍把未答問題/);
  await click("#arrow-care");assert.equal(await l("#arrow-doctor").getAttribute("transform"),"translate(-116 0)");assert.equal(await l("#arrow-ask").isDisabled(),true);assert.equal(await l("#arrow-undo").isDisabled(),true);assert.equal(await l("#arrow-queue li").count(),0);assert.equal(await l("#arrow-later li").count(),5);assert.match(await l("#arrow-later").textContent(),/箭羽與箭的纏束/);
  await click("#arrow-reset");assert.equal(await l("#arrow-clock").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#arrow-queue li").count(),0);assert.equal(await l("#arrow-later-box").isVisible(),false);
  assert.equal(await l("#raft-cross").isDisabled(),true);await click("#raft-leave");assert.match(await l("#raft-state").textContent(),/尚未渡越/);assert.equal(await l("#raft-build").isDisabled(),true);
  await click("#raft-reset");for(let i=0;i<3;i++)await click("#raft-build");assert.equal(await l("#raft-logs").getAttribute("opacity"),"1");
  await click("#raft-cross");assert.match(await l("#raft-stage").textContent(),/渡越中.*1／3/);assert.match(await l("#raft-state").textContent(),/還沒有到岸/);await click("#raft-leave");assert.equal(await l("#raft-cross").isDisabled(),true);assert.equal(await l("#raft-revise").isDisabled(),false);await click("#raft-revise");assert.equal(await l("#raft-logs").getAttribute("opacity"),"1");assert.equal(await l("#raft-moving").getAttribute("transform"),"translate(66 0)");assert.equal(await l("#raft-revise").isDisabled(),true);for(let i=0;i<2;i++)await click("#raft-cross");assert.equal(await l("#raft-moving").getAttribute("transform"),"translate(222 0)");assert.match(await l("#raft-stage").textContent(),/已到彼岸/);assert.equal(await l("#raft-reading a").count(),8);
  await click("#raft-carry");assert.equal(await l("#raft-logs").getAttribute("transform"),"translate(6 -48)");await click("#raft-leave");assert.equal(await l("#raft-logs").getAttribute("transform"),"translate(0 0)");assert.match(await l("#raft-state").textContent(),/已渡越並留下筏/);
  await click("#raft-reset");assert.equal(await l("#raft-cross").isDisabled(),true);
  await click("#track-next");await click("#track-declare");assert.match(await l("#track-result").textContent(),/尚未親見/);assert.equal(await l("#track-sighting").getAttribute("opacity"),"0");
  for(let i=0;i<3;i++)await click("#track-next");assert.equal(await l("#track-sighting").getAttribute("opacity"),"1");await click("#track-declare");assert.match(await l("#track-result").textContent(),/親見對象/);await click('[data-track-version="han"]');assert.equal(await l("#track-sighting").getAttribute("opacity"),"0");await click("#track-next");await click("#track-next");assert.match(await l("#track-count").textContent(),/其他母象/);await click("#track-reset");assert.equal(await l("#track-mark").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#track-log li").count(),0);
  await click('[data-track-version="pali"]');assert.equal(await l("#track-sighting").getAttribute("opacity"),"1");assert.equal(await l("#track-log li").count(),4);assert.match(await l("#track-result").textContent(),/親見對象/);
  await click("#track-back");assert.equal(await l("#track-sighting").getAttribute("opacity"),"0");assert.equal(await l('[data-track-trace="tusk"]').getAttribute("opacity"),"1");assert.match(await l("#track-result").textContent(),/目前已退回/);await click("#track-declare");assert.match(await l("#track-result").textContent(),/尚未親見/);assert.equal(await l("#track-evidence-link").getAttribute("href"),"https://suttacentral.net/mn27/pli/ms#10.14");await click("#track-next");assert.match(await l("#track-result").textContent(),/可重新記下判斷/);
  await click('[data-track-version="han"]');for(let i=0;i<3;i++)await click("#track-next");assert.equal(await l("#track-sighting").getAttribute("opacity"),"0");assert.match(await l("#track-count").textContent(),/婆惒㝹/);assert.equal(await l('[data-track-trace="foot"]').getAttribute("opacity"),"1");assert.equal(await l('[data-track-trace="tusk"]').getAttribute("opacity"),"0");await click("#track-next");assert.equal(await l('[data-track-trace="deep"]').getAttribute("opacity"),"1");assert.equal(await l("#track-evidence-link").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c23");await click("#track-reset");await click('[data-track-version="pali"]');await click("#track-reset");

  assert.equal(await l("#ele-compare").isDisabled(),true);await l('[data-ele-part="ear"]').focus();await l('[data-ele-part="ear"]').press("Enter");
  assert.equal(await l("#r9-ele-art").getAttribute("viewBox"),"255 43 360 236");assert.match(await l("#ele-notes").textContent(),/耳：像簸箕/);
  await click("#ele-declare");assert.match(await l("#ele-result").textContent(),/保留判斷/);
  await click('[data-ele-part="tail"]');assert.equal(await l("#ele-notes li").count(),2);assert.match(await l("#ele-notes").textContent(),/尾：像杵/);
  await click('[data-ele-part="tailtip"]');assert.equal(await l("#ele-notes li").count(),3);assert.match(await l("#ele-notes").textContent(),/尾端：像掃帚/);assert.equal(await l('#elephant [data-ele-part]:visible').count(),9);
  await click("#ele-compare");assert.equal(await l("#r9-ele-art").getAttribute("viewBox"),"0 0 960 630");
  await click('[data-ele-version="han"]');assert.equal(await l("#ele-notes li").count(),0);assert.equal(await l("#ele-other-notes li").count(),3);assert.equal(await l('#elephant [data-ele-part]:visible').count(),10);assert.equal(await l('[data-ele-part="tailtip"]').isVisible(),false);
  await click('[data-ele-part="tail"]');assert.match(await l("#ele-notes").textContent(),/像繩/);assert.match(await l("#ele-result").textContent(),/兩個傳本/);
  await click('[data-ele-part="tusk"]');assert.match(await l("#ele-notes").textContent(),/牙：像杵/);
  await click('[data-ele-part="track"]');assert.match(await l("#ele-window").textContent(),/不以足代跡/);assert.equal(await l("#r9-ele-art").getAttribute("viewBox"),"0 0 960 630");
  await click('[data-ele-version="pali"]');assert.equal(await l("#ele-notes li").count(),3);assert.equal(await l("#ele-other-notes li").count(),3);assert.equal(await l('[data-ele-part="track"]').isVisible(),false);await click('[data-ele-part="tusk"]');assert.match(await l("#ele-notes").textContent(),/牙：像樁/);
  await click("#ele-full");assert.equal(await l("#r9-ele-art").getAttribute("viewBox"),"0 0 960 630");await click("#ele-reset");assert.equal(await l("#ele-notes li").count(),0);assert.equal(await l("#ele-other-notes li").count(),0);
  await click("#salt-add");assert.match(await l("#salt-result").textContent(),/1000 mL 約 1 g\/L/);
  await l("#salt-volume-input").fill("100");assert.match(await l("#salt-result").textContent(),/100 mL 約 10 g\/L/);assert.equal(await l("#salt-large-water").getAttribute("height"),"13");assert.equal(await l("#salt-large-water").getAttribute("height"),await l("#salt-small-water").getAttribute("height"));assert.equal(await l("#salt-add").isDisabled(),true);
  await click("#salt-reset");assert.equal(await l("#salt-volume-input").inputValue(),"1000");assert.equal(await l("#salt-large-water").getAttribute("height"),"130");assert.match(await l("#salt-result").textContent(),/尚未投入/);
  await click("#r9-theme");await click('[data-r9-font="28"]');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2),false);
  await l("#elephant").scrollIntoViewIfNeeded();await l("#elephant").screenshot({path:resolve(root,"..","r9-integrated-elephant-mobile-light-large.png")});
  await click("#source-elephant a");assert.equal(await l('#elephant-research [data-scope="CORE"]').isVisible(),true);await click('#elephant-research a[href="./index.html#elephant"]');
  assert.equal(await l("#salt-story-detail a").count(),4);assert.match(await l("#salt-story-detail").textContent(),/恆河/);
  await click("#source-4 a");assert.equal(await l('#salt-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l("#salt-research-detail article").count(),2);assert.equal(await l("#salt-research-detail article").nth(0).locator("ol li").count(),5);assert.equal(await l("#salt-research-detail article").nth(1).locator("ol li").count(),5);assert.match(await l("#salt-research-detail article").nth(1).textContent(),/對應與巴利本相反/);assert.equal(await l('#salt-research-detail a[href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433b13"]').count(),1);assert.equal(await l('#salt-research-detail a[href="https://suttacentral.net/an3.100/pli/ms#13.3"]').count(),1);await click('#salt-research a[href="./index.html#salt"]');
  assert.equal(await l("#kamma-story-detail article").count(),5);assert.equal(await l("#kamma-story-detail a").count(),10);assert.equal(await l("#kamma-judgments article").count(),4);assert.equal(await l("#kamma-judgments a").count(),8);assert.match(await l("#kamma-story-detail").textContent(),/不把後報偷換成後來才做/);
  await click('[data-kamma-draft="all-on"]');assert.match(await l("#kamma-result").textContent(),/不代表已證明/);assert.equal(await l("#kamma-record").isDisabled(),true);
  await click('[data-kamma-case="a"]');await click("#kamma-record");assert.equal(await l("#kamma-notes li").count(),1);assert.equal(await l("#kamma-record").isDisabled(),true);assert.match(await l("#kamma-notes li").first().textContent(),/符合一例/);
  await click('[data-kamma-case="b"]');await click("#kamma-record");assert.match(await l("#kamma-result").textContent(),/發現反例/);assert.match(await l("#kamma-notes li").nth(1).textContent(),/反例/);assert.match(await l("#kamma-result").textContent(),/符合 1 筆、反例 1 筆、不屬於此假設對象 0 筆/);await click("#kamma-remove");assert.match(await l("#kamma-result").textContent(),/不代表已證明/);assert.match(await l("#kamma-result").textContent(),/移除紀錄不會讓已發生的事件消失/);
  await click('[data-kamma-draft="all-late"]');assert.match(await l("#kamma-notes li").first().textContent(),/不屬於此假設對象/);await click('[data-kamma-case="c"]');await click("#kamma-record");assert.match(await l("#kamma-result").textContent(),/發現反例/);await click('[data-kamma-case="d"]');await click("#kamma-record");assert.match(await l("#kamma-result").textContent(),/符合 1 筆、反例 1 筆、不屬於此假設對象 1 筆/);await click('[data-kamma-draft="all-on"]');assert.match(await l("#kamma-result").textContent(),/符合 1 筆、反例 0 筆、不屬於此假設對象 2 筆/);assert.equal(await l("#kamma-notes li").count(),3);await click("#kamma-reset");assert.equal(await l("#kamma-notes li").count(),0);
  await click('[data-life-ask="visitor"]');await click('[data-life-ask="manager"]');assert.equal(await l("#life-advice li").count(),2);await click("#life-move");assert.equal(await l("#life-box").getAttribute("transform"),"translate(114 0)");assert.match(await l("#life-result").textContent(),/恢復暢通/);await click("#life-return");assert.equal(await l("#life-box").getAttribute("transform"),"translate(0 0)");await click("#life-reset");assert.equal(await l("#life-advice li").count(),0);
  await click("#life-test");assert.equal(await l("#life-marker").getAttribute("transform"),"translate(0 -50)");await click("#life-test");assert.match(await l("#life-trial-result").textContent(),/停在室內/);assert.equal(await l("#life-marker").getAttribute("transform"),"translate(0 -50)");
  await click("#life-door");assert.equal(await l("#life-box").getAttribute("transform"),"translate(-14 45)");assert.equal(await l("#life-marker").getAttribute("transform"),"translate(0 0)");assert.match(await l("#life-path-status").textContent(),/室內無障礙/);await click("#life-test");assert.match(await l("#life-trial-result").textContent(),/停在入口外/);assert.equal(await l("#life-marker").getAttribute("transform"),"translate(0 0)");
  await click('[data-life-ask="visitor"]');await click("#life-move");await click("#life-test");await click("#life-test");assert.equal(await l("#life-marker").getAttribute("transform"),"translate(0 -124)");assert.match(await l("#life-trial-result").textContent(),/到達目的地/);assert.equal(await l("#life-test").isDisabled(),true);await click("#life-trial-reset");assert.equal(await l("#life-advice li").count(),1);assert.equal(await l("#life-box").getAttribute("transform"),"translate(114 0)");assert.equal(await l("#life-marker").getAttribute("transform"),"translate(0 0)");await click("#life-reset");assert.equal(await l("#life-advice li").count(),0);
  await click("#source-1 a");assert.equal(await l('#kamma-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l("#kamma-research-detail article").count(),2);assert.equal(await l("#kamma-research-detail article").nth(0).locator("ol li").count(),6);assert.equal(await l("#kamma-research-detail article").nth(1).locator("ol li").count(),6);assert.match(await l("#kamma-research-detail article").nth(0).textContent(),/未見㮈果譬喻/);assert.match(await l("#kamma-research-detail article").nth(1).textContent(),/不熟似熟/);await click('#kamma-research a[href="./index.html#four"]');
  await click("#source-2 a");assert.equal(await l('#life-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l("#life-research-detail article").count(),7);assert.equal(await l("#life-research-detail article a").count(),14);await click('#life-research a[href="./index.html#seven"]');
  assert.equal(await l("#ang-forward").isDisabled(),true);assert.equal(await l("#ang-correct").isDisabled(),true);
  await click('[data-ang-target="b"]');await click("#ang-forward");assert.equal(await l("#ang-log li").count(),2);assert.equal(await l("#ang-forward").isDisabled(),true);
  await click("#ang-stop");await click('[data-ang-target="c"]');assert.equal(await l("#ang-forward").isDisabled(),true);assert.equal(await l("#ang-correct").isDisabled(),true);
  await click('[data-ang-target="a"]');await click("#ang-correct");assert.equal(await l("#ang-log li").count(),2);assert.equal(await l('[data-ang-fix="a"]').getAttribute("opacity"),"1");assert.match(await l("#ang-result").textContent(),/已收到原訊息：2 人；已收到更正：1 人/);
  await click("#ang-reset");assert.equal(await l("#ang-log li").count(),1);assert.equal(await l("#ang-gate").getAttribute("opacity"),"0");assert.equal(await l('[data-ang-fix="a"]').getAttribute("opacity"),"0");
  await click("#source-3 a");assert.equal(await l('#angulimala-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l('#angulimala-other-witnesses[data-scope="PENDING"] li').count(),4);await click('#angulimala-research a[href="./index.html#angulimala"]');
  assert.equal(await l("#ten-bag").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#ten-receipt").getAttribute("opacity"),"0");
  assert.equal(await l("#ten-retrieve").isDisabled(),true);assert.match(await l("#ten-record").textContent(),/尚未填寫/);assert.match(await l("#ten-result").textContent(),/無流程貼紙/);
  await click("#ten-claim");assert.match(await l("#ten-record").textContent(),/包包仍在活動室，卻寫成已歸還/);assert.equal(await l("#ten-receipt").getAttribute("opacity"),"0");
  await click("#ten-stamp");assert.equal(await l("#ten-receipt").getAttribute("opacity"),"1");assert.equal(await l("#ten-bag").getAttribute("transform"),"translate(0 0)");assert.match(await l("#ten-record").textContent(),/包包仍在活動室，卻寫成已歸還/);
  await click("#ten-stamp");assert.equal(await l("#ten-receipt").getAttribute("opacity"),"0");assert.match(await l("#ten-record").textContent(),/包包仍在活動室，卻寫成已歸還/);
  await click("#ten-stamp");
  await click("#ten-claim");assert.match(await l("#ten-record").textContent(),/錯誤紀錄/);await click("#ten-truth");assert.match(await l("#ten-record").textContent(),/尚未交回/);
  await click("#ten-return");assert.equal(await l("#ten-bag").getAttribute("transform"),"translate(160 0)");assert.match(await l("#ten-record").textContent(),/如實紀錄.*尚未交回/);assert.match(await l("#ten-record-current").textContent(),/現在位置已變.*另行更新/);assert.match(await l("#ten-prior-record").textContent(),/錯誤紀錄/);
  await click("#ten-truth");assert.match(await l("#ten-record").textContent(),/如實紀錄.*已交回/);assert.match(await l("#ten-prior-record").textContent(),/如實紀錄.*尚未交回/);await click("#ten-retrieve");assert.equal(await l("#ten-bag").getAttribute("transform"),"translate(0 0)");assert.match(await l("#ten-record").textContent(),/如實紀錄.*已交回/);assert.match(await l("#ten-record-current").textContent(),/現在位置已變/);await click("#ten-claim");await click("#ten-return");assert.match(await l("#ten-record").textContent(),/錯誤紀錄/);assert.match(await l("#ten-record-current").textContent(),/後來碰巧吻合.*不能/);await click("#ten-truth");assert.match(await l("#ten-record").textContent(),/如實紀錄.*已交回/);assert.match(await l("#ten-prior-record").textContent(),/錯誤紀錄/);
  await click("#ten-reset");assert.equal(await l("#ten-receipt").getAttribute("opacity"),"0");assert.equal(await l("#ten-retrieve").isDisabled(),true);assert.match(await l("#ten-record").textContent(),/尚未填寫/);assert.match(await l("#ten-prior-record").textContent(),/尚無前一筆/);assert.match(await l("#ten-record-current").textContent(),/尚無紀錄/);
  await click("#source-6 a");assert.equal(await l('#ten-deeds-research [data-scope="CORE"] li').count(),4);assert.deepEqual(await l('#ten-deeds-research [data-ten-course]').evaluateAll(rows=>rows.map(row=>row.getAttribute("data-ten-course"))),["kill","steal","sexual","lie","divide","harsh","idle","covet","illwill","view"]);assert.equal(await l('#ten-sa1043-pending[data-scope="PENDING"] li').count(),1);assert.deepEqual(await l('#ten-sa1043-pending a[data-r9-research-link="PENDING"]').evaluateAll(rows=>rows.map(row=>row.getAttribute("href"))),["https://cbetaonline.dila.edu.tw/zh/T02n0099_p0273a28","https://suttacentral.net/sa1043"]);assert.equal(await l('#ten-deeds-research [data-ten-course] a').count(),60);for(const row of await l('#ten-deeds-research [data-ten-course]').all())assert.equal(await row.locator("a").count(),6);await click('#ten-deeds-research a[href="./index.html#ten"]');
  await click("#source-footprints a");assert.equal(await l('#tracks-research [data-scope="CORE"]').isVisible(),true);await click('#tracks-research a[href="./index.html#footprints"]');
  await click('#s-arrow a');assert.equal(await l('#arrow-research [data-scope="CORE"]').isVisible(),true);
  await click('#arrow-research a[href="./index.html#arrow-story"]');assert.match(page.url(),/index\.html#arrow-story$/);
  await click('#s-raft a');assert.equal(await l('#raft-research [data-scope="CORE"]').isVisible(),true);assert.match(await l("#raft-compare").textContent(),/巴利錯抓部位另列尾部/);
  await click('#raft-research a[href="./index.html#raft-story"]');
  await click('#other-stories a[href="./history.html#four"]');assert.match(page.url(),/history\.html#four$/);
  await goto(pathToFileURL(resolve(root,"merit.html")).href);
  assert.match(await l("#story .story-subgrid").textContent(),/金盤盛銀、銀盤盛金、銅盤盛金/);
  assert.equal(await l('#story a[href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0678a05"]').count(),1);
  assert.match(await l("#robe .story-subgrid").textContent(),/巴利本由阿難繼續說出佛陀對她的教法助益.*漢譯本則由佛陀親自承認養育之恩/);
  assert.match(await l("#velama-tray").textContent(),/尚未交付/);
  await click('[data-vmeal="fine"]');await click('[data-vcare="rush"]');await click("#velama-send");assert.match(await l("#velama-tray").textContent(),/精緻餐點.*匆忙/);assert.equal(await l("#velama-art").getAttribute("transform"),"translate(130 0)");
  await click('[data-vmeal="rough"]');assert.match(await l("#velama-tray").textContent(),/尚未交付/);assert.equal(await l("#velama-art").getAttribute("transform"),"translate(0 0)");
  await click('[data-vcare="care"]');await click("#velama-send");assert.match(await l("#velama-tray").textContent(),/普通餐點.*親自妥善交付/);
  await click("#velama-reset");assert.match(await l("#velama-tray").textContent(),/尚未交付/);
  await l("#velama-case").selectOption("food");await click('[data-vmeal="fine"]');await click("#velama-send");assert.match(await l("#velama-tray").textContent(),/尚未交付/);assert.equal(await l("#velama-art").getAttribute("transform"),"translate(0 0)");await click('[data-vcare="rush"]');await click("#velama-send");assert.match(await l("#velama-receipt").textContent(),/咬不動/);assert.equal(await l("#velama-art").getAttribute("transform"),"translate(130 0)");await click('[data-vmeal="rough"]');await click('[data-vcare="care"]');await click("#velama-send");assert.match(await l("#velama-receipt").textContent(),/軟粥合適/);await l("#velama-case").selectOption("time");await click('[data-vcare="rush"]');await click("#velama-send");assert.match(await l("#velama-receipt").textContent(),/打不開餐盒/);await l("#velama-case").selectOption("budget");assert.match(await l("#velama-tray").textContent(),/尚未交付/);
  assert.equal(await l("#velama-version-panel").getAttribute("open"),null);await click("#velama-version-panel summary");
  assert.equal(await l("#velama-version-end").textContent(),"無常想");assert.equal(await l("#velama-version-steps li").count(),13);assert.match(await l("#velama-version-note").textContent(),/省略記號/);assert.match(await l("#velama-version-steps").textContent(),/佛為首的比丘僧團/);
  assert.deepEqual(await l("#velama-version-steps li a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#7.1","https://suttacentral.net/an9.20/pli/ms#8.1","https://suttacentral.net/an9.20/pli/ms#8.2","https://suttacentral.net/an9.20/pli/ms#8.3","https://suttacentral.net/an9.20/pli/ms#8.4","https://suttacentral.net/an9.20/pli/ms#8.5","https://suttacentral.net/an9.20/pli/ms#8.6","https://suttacentral.net/an9.20/pli/ms#8.7","https://suttacentral.net/an9.20/pli/ms#8.8","https://suttacentral.net/an9.20/pli/ms#8.9","https://suttacentral.net/an9.20/pli/ms#9.9"]);
  await click('[data-vversion="ma"]');assert.equal(await l("#velama-version-end").textContent(),"無常、苦、空及非神");assert.equal(await l("#velama-version-steps li").count(),12);assert.match(await l("#velama-version-steps").textContent(),/歸命三尊及受戒/);assert.match(await l("#velama-version-steps").textContent(),/沒有明列供食如來或佛為首僧團/);assert.match(await l("#velama-version-note").textContent(),/累加比較/);assert.match(await l("#velama-version-note").textContent(),/末項未指定一彈指/);
  assert.deepEqual(await l("#velama-version-steps li a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b21","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b23","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b25","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b28","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c03","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c06","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c09","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c13","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c17","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c28"]);
  await click('[data-vversion="pali"]');assert.equal(await l("#velama-version-steps li").count(),13);assert.equal(await l("#velama-version-end").textContent(),"無常想");
  assert.deepEqual(await l("#velama-version-steps li a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#7.1","https://suttacentral.net/an9.20/pli/ms#8.1","https://suttacentral.net/an9.20/pli/ms#8.2","https://suttacentral.net/an9.20/pli/ms#8.3","https://suttacentral.net/an9.20/pli/ms#8.4","https://suttacentral.net/an9.20/pli/ms#8.5","https://suttacentral.net/an9.20/pli/ms#8.6","https://suttacentral.net/an9.20/pli/ms#8.7","https://suttacentral.net/an9.20/pli/ms#8.8","https://suttacentral.net/an9.20/pli/ms#8.9","https://suttacentral.net/an9.20/pli/ms#9.9"]);assert.deepEqual(await l("#compare .story-more ol li a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#7.1","https://suttacentral.net/an9.20/pli/ms#8.1","https://suttacentral.net/an9.20/pli/ms#8.2","https://suttacentral.net/an9.20/pli/ms#8.3","https://suttacentral.net/an9.20/pli/ms#8.4","https://suttacentral.net/an9.20/pli/ms#8.5","https://suttacentral.net/an9.20/pli/ms#8.6","https://suttacentral.net/an9.20/pli/ms#8.7","https://suttacentral.net/an9.20/pli/ms#8.8","https://suttacentral.net/an9.20/pli/ms#8.9","https://suttacentral.net/an9.20/pli/ms#9.9","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b21","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b23","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b25","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b28","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c03","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c06","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c09","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c13","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c17","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c28"]);assert.equal(await l("#story .story-subgrid .small a").count(),8);
  await l("#compare .story-more summary").click();assert.equal(await l("#compare .story-more article").nth(0).locator("ol li").count(),13);assert.equal(await l("#compare .story-more article").nth(1).locator("ol li").count(),12);
  await click('#s-velama a');assert.equal(await l('#velama-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l('#velama-ea27-3[data-scope="PENDING"]').isVisible(),true);
  assert.deepEqual(await l("#velama-research .research-grid-2 ol li a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#7.1","https://suttacentral.net/an9.20/pli/ms#8.1","https://suttacentral.net/an9.20/pli/ms#8.2","https://suttacentral.net/an9.20/pli/ms#8.3","https://suttacentral.net/an9.20/pli/ms#8.4","https://suttacentral.net/an9.20/pli/ms#8.5","https://suttacentral.net/an9.20/pli/ms#8.6","https://suttacentral.net/an9.20/pli/ms#8.7","https://suttacentral.net/an9.20/pli/ms#8.8","https://suttacentral.net/an9.20/pli/ms#8.9","https://suttacentral.net/an9.20/pli/ms#9.9","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b21","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b23","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b25","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b28","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c03","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c06","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c09","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c13","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c17","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c28"]);
  await click('#velama-research a[href="./merit.html#story"]');assert.match(page.url(),/merit\.html#story$/);
  assert.match(await l("#pot-version-text").textContent(),/各百鍋/);
  assert.equal(await l("#pot-edition-options").getAttribute("open"),null);assert.equal(await l('[data-pot-practice="pali:0"]').isVisible(),false);await click("#pot-edition-options summary");
  assert.equal(await l("#pot-source").getAttribute("href"),"https://suttacentral.net/sn20.4/pli/ms#1.2");assert.equal(await l("#pot-training-source").getAttribute("href"),"https://suttacentral.net/sn20.4/pli/ms#1.4");
  await click("#pot-give");assert.match(await l("#pot-meal-result").textContent(),/共 100/);
  assert.equal(await l("[data-pot-meal]").nth(0).locator("[data-pot-status]").textContent(),"已送出");await click('[data-pot-practice="pali:0"]');await click('[data-pot-practice="pali:2"]');assert.match(await l("#pot-practice-result").textContent(),/早晨、傍晚/);assert.match(await l("#pot-meal-result").textContent(),/共 100/);await click('[data-pot-practice="pali:0"]');assert.match(await l("#pot-practice-result").textContent(),/本版示意安排：傍晚/);assert.equal(await l("#pot-practice-han").isVisible(),false);
  assert.match(await l("#metta .reader-cue").textContent(),/兩本都未列親疏階梯/);assert.equal(await l("#pot-world circle").count(),8);assert.equal(await l("#pot-world").getAttribute("opacity"),".25");await click("#pot-expand");assert.equal(await l("#pot-kindness").getAttribute("r"),"50");assert.equal(await l("#pot-world").getAttribute("opacity"),"1");assert.match(await l("#pot-kind-result").textContent(),/一切眾生安好，不分親疏/);assert.equal(await l("#pot-expand").isDisabled(),true);assert.match(await l("#pot-meal-result").textContent(),/共 100/);
  await click('[data-pot-version="han"]');assert.match(await l("#pot-version-text").textContent(),/三百釜/);assert.equal(await l("#pot-source").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0344b27");assert.equal(await l("#pot-training-source").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0344c02");assert.match(await l("#pot-meal-result").textContent(),/0／3/);assert.equal(await l("#pot-kindness").getAttribute("r"),"50");assert.equal(await l("#pot-world").getAttribute("opacity"),"1");
  for(let i=0;i<3;i++)await click("#pot-give");assert.match(await l("#pot-meal-result").textContent(),/共 900/);assert.equal(await l("#pot-give").isDisabled(),true);
  assert.equal(await l("#pot-practice-pali").isVisible(),false);assert.equal(await l("#pot-practice-han").isVisible(),true);assert.match(await l("#pot-practice-result").textContent(),/尚未安排/);await click('[data-pot-practice="han:0"]');assert.match(await l("#pot-practice-result").textContent(),/向一切眾生的短暫慈心/);await click("#pot-undo-meal");assert.match(await l("#pot-meal-result").textContent(),/共 600/);assert.equal(await l("[data-pot-meal]").nth(2).locator("[data-pot-status]").textContent(),"待送出");await click('[data-pot-version="pali"]');assert.match(await l("#pot-meal-result").textContent(),/共 100/);assert.match(await l("#pot-practice-result").textContent(),/本版示意安排：傍晚/);await click('[data-pot-version="han"]');assert.match(await l("#pot-meal-result").textContent(),/共 600/);assert.match(await l("#pot-practice-result").textContent(),/向一切眾生的短暫慈心/);await click("#pot-shrink");assert.equal(await l("#pot-kindness").getAttribute("r"),"8");assert.equal(await l("#pot-world").getAttribute("opacity"),".25");assert.equal(await l("#pot-shrink").isDisabled(),true);
  await click("#pot-reset");assert.equal(await l("#pot-kindness").getAttribute("r"),"8");assert.equal(await l("#pot-world").getAttribute("opacity"),".25");assert.equal(await l("#pot-shrink").isDisabled(),true);assert.match(await l("#pot-meal-result").textContent(),/0／3/);assert.match(await l("#pot-practice-result").textContent(),/尚未安排/);assert.equal(await l("#pot-undo-meal").isDisabled(),true);await click('[data-pot-version="han"]');assert.match(await l("#pot-meal-result").textContent(),/0／3/);assert.match(await l("#pot-practice-result").textContent(),/尚未安排/);
  await click("#robe-send");assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(-82 65)");
  await click('[data-robe-dest="common"]');assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(0 0)");
  await click("#robe-send");assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(82 65)");assert.equal(await l("#robe-send").isDisabled(),true);
  assert.match(await l("#robe-condition-result").textContent(),/尚未設定完整/);await l("#robe-donor-condition").selectOption("y");assert.equal(await l("#robe-condition-links").isVisible(),false);await l("#robe-recipient-condition").selectOption("n");assert.match(await l("#robe-condition-result").textContent(),/只由施者方面清淨/);assert.equal(await l("#robe-pali-condition").getAttribute("href"),"https://suttacentral.net/mn142/pli/ms#10.1");await l("#robe-donor-condition").selectOption("n");assert.match(await l("#robe-condition-result").textContent(),/兩方面均未清淨/);await l("#robe-recipient-condition").selectOption("y");assert.match(await l("#robe-condition-result").textContent(),/只由受者方面清淨/);await l("#robe-donor-condition").selectOption("y");assert.match(await l("#robe-condition-result").textContent(),/由施者與受者兩方面清淨/);assert.equal(await l("#robe-han-condition").getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c17");assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(82 65)");await click("#robe-condition-clear");assert.equal(await l("#robe-condition-links").isVisible(),false);assert.equal(await l("#robe-send").isDisabled(),true);assert.equal(await l("#robe-condition-static article").count(),4);
  await click("#robe-reset");assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(0 0)");
  await click("#robe-send");assert.match(await l("#robe-receipt").textContent(),/甲個人/);
  await click('[data-robe-dest="representative"]');assert.equal(await l("#robe-send").isDisabled(),true);assert.equal(await l("#robe-assignment").isVisible(),true);assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(0 0)");
  await click("#robe-check-assignment");assert.equal(await l("#robe-send").isDisabled(),false);await click("#robe-send");assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(-82 65)");assert.match(await l("#robe-receipt").textContent(),/團體（依本案/);
  await l("#robe-donor-condition").selectOption("y");assert.match(await l("#robe-receipt").textContent(),/團體（依本案/);assert.equal(await l("#robe-send").isDisabled(),true);
  await click('[data-robe-dest="common"]');await click("#robe-send");assert.equal(await l("#robe-cloth").getAttribute("transform"),"translate(82 65)");
  await click('[data-robe-dest="representative"]');assert.equal(await l("#robe-send").isDisabled(),true);await click("#robe-reset");
  assert.equal(await l("#robe-reading details").nth(0).locator("ol li").count(),14);assert.equal(await l("#robe-reading details").nth(1).locator("ol li").count(),7);assert.match(await l("#robe-reading").textContent(),/沒有同一句普遍比較/);
  await click('#s-metta a');assert.equal(await l('#metta-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l("#pot-parallel-details a").count(),4);assert.match(await l("#pot-parallel-details").textContent(),/不重列三時/);await click('#metta-research a[href="./merit.html#metta"]');
  assert.equal(await l("#giving-story-detail article").count(),4);assert.equal(await l("#giving-story-detail a").count(),8);assert.match(await l("#giving-story-detail").textContent(),/阻礙者自身先受損/);assert.equal(await l('#giving-story-detail a[href="https://cbetaonline.dila.edu.tw/zh/T02n0099_p0026a20"]').count(),1);
  await click("#s-vaccha a");assert.equal(await l("#giving-research-detail article").count(),2);assert.equal(await l("#giving-research-detail article").nth(0).locator("ol li").count(),5);assert.equal(await l("#giving-research-detail article").nth(1).locator("ol li").count(),5);assert.match(await l("#giving-research-detail article").nth(0).textContent(),/無學的戒/);assert.match(await l("#giving-research-detail article").nth(1).textContent(),/作禮離去/);await click('#giving-research a[href="./merit.html#monopoly"]');
  await click('[data-give-target="b"]');await click("#give-block");await click("#give-send");assert.equal(await l("#give-parcel").getAttribute("transform"),"translate(0 0)");assert.match(await l("#give-result").textContent(),/被阻擋/);await click("#give-block");await click("#give-send");assert.equal(await l("#give-parcel").getAttribute("transform"),"translate(96 65)");assert.equal(await l("#give-record-b-closed").textContent(),"嘗試交付，未送達");assert.equal(await l("#give-record-b-open").textContent(),"已模擬送達");await click('[data-give-target="b"]');assert.equal(await l("#give-parcel").getAttribute("transform"),"translate(96 65)");assert.equal(await l("#give-send").isDisabled(),true);await click('[data-give-target="a"]');assert.equal(await l("#give-parcel").getAttribute("transform"),"translate(0 0)");await click("#give-send");assert.equal(await l("#give-parcel").getAttribute("transform"),"translate(-96 65)");assert.equal(await l("#give-record-a-open").textContent(),"已模擬送達");assert.equal(await l("#give-record-a-closed").textContent(),"尚未嘗試");await click("#give-block");await click("#give-send");assert.equal(await l("#give-record-a-closed").textContent(),"已模擬送達");assert.equal(await l("#give-record-b-closed").textContent(),"嘗試交付，未送達");await click("#give-reset");for(const k of ["a-open","b-open","a-closed","b-closed"])assert.equal(await l("#give-record-"+k).textContent(),"尚未嘗試");
  assert.match(await l("#dead-result").textContent(),/未知/);await click('[data-dead-case="none"]');assert.match(await l("#dead-result").textContent(),/不可能/);await click('[data-dead-version="han"]');assert.match(await l("#dead-result").textContent(),/明作無其他符合者的假設/);await click('[data-dead-case="match"]');assert.match(await l("#dead-result").textContent(),/入處餓鬼/);await click("#dead-reset");assert.match(await l("#dead-result").textContent(),/未知/);
  await click('[data-dead-case="heaven"]');assert.match(await l("#dead-result").textContent(),/缺否定詞/);await click('[data-dead-version="han"]');assert.match(await l("#dead-result").textContent(),/未明列天界/);
  assert.match(await l("#dead-receipt").textContent(),/紀錄：無/);await click("#dead-availability");await click("#dead-dispatch");assert.match(await l("#dead-delivery-result").textContent(),/交付未完成/);assert.equal(await l("#dead-crate").getAttribute("transform"),"translate(0 0)");assert.match(await l("#dead-receipt").textContent(),/紀錄：無/);
  await click('[data-dead-dest="b"]');await click("#dead-dispatch");assert.equal(await l("#dead-crate").getAttribute("transform"),"translate(86 62)");assert.match(await l("#dead-receipt").textContent(),/食物分享站接收/);assert.equal(await l("#dead-dispatch").isDisabled(),true);assert.equal(await l("#dead-availability").isDisabled(),true);
  await click('[data-dead-case="match"]');assert.match(await l("#dead-result").textContent(),/入處餓鬼/);assert.match(await l("#dead-receipt").textContent(),/食物分享站接收/);
  await click("#dead-reset");assert.match(await l("#dead-result").textContent(),/未知/);assert.match(await l("#dead-receipt").textContent(),/食物分享站接收/);await click("#dead-delivery-reset");assert.match(await l("#dead-receipt").textContent(),/紀錄：無/);assert.equal(await l("#dead-crate").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#dead-dispatch").isDisabled(),false);
  await click('[data-dead-case="heaven"]');await click("#dead-dispatch");assert.equal(await l("#dead-crate").getAttribute("transform"),"translate(-86 62)");assert.match(await l("#dead-result").textContent(),/缺否定詞/);await click("#dead-delivery-reset");await click("#dead-reset");
  await click('#s-vaccha a');assert.equal(await l('#giving-research [data-scope="CORE"]').isVisible(),true);await click('#giving-research a[href="./merit.html#monopoly"]');await click('#s-dead a');assert.equal(await l('#dead-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l("#dead-research-detail").isVisible(),true);assert.match(await l("#dead-research-detail").textContent(),/同一巴利傳承/);await click('#dead-research a[href="./merit.html#ancestors"]');

  assert.equal(await l("#king-story-detail article").count(),5);assert.equal(await l("#king-story-detail a").count(),10);assert.match(await l("#king-story-detail").textContent(),/無學戒、定、慧、解脫、解脫知見/);
  await click("#king-give");assert.equal(await l("#king-crate").getAttribute("transform"),"translate(-89 66)");assert.match(await l("#king-gift-result").textContent(),/診所/);
  await click('[data-king-gift="clinic"]');assert.equal(await l("#king-crate").getAttribute("transform"),"translate(-89 66)");assert.equal(await l("#king-give").isDisabled(),true);
  await click('[data-king-gift="reading"]');assert.equal(await l("#king-crate").getAttribute("transform"),"translate(0 0)");await click("#king-give");assert.match(await l("#king-gift-result").textContent(),/讀書會/);
  await click("#king-deliver");assert.equal(await l("#king-delivery-crate").getAttribute("transform"),"translate(0 0)");assert.match(await l("#king-delivery-result").textContent(),/尚未學會/);
  await click('[data-king-role="b"]');await click("#king-deliver");assert.equal(await l("#king-delivery-crate").getAttribute("transform"),"translate(112 0)");
  await click('[data-king-role="b"]');assert.equal(await l("#king-delivery-crate").getAttribute("transform"),"translate(112 0)");assert.equal(await l("#king-deliver").isDisabled(),true);assert.match(await l("#king-gift-result").textContent(),/讀書會/);
  await click('[data-king-role="a"]');await click("#king-train");await click("#king-deliver");assert.equal(await l("#king-delivery-crate").getAttribute("transform"),"translate(112 0)");assert.match(await l("#king-gift-result").textContent(),/讀書會/);
  await click("#king-reset");assert.equal(await l("#king-crate").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#king-delivery-crate").getAttribute("transform"),"translate(0 0)");
  await click("#s-gift a");assert.equal(await l('#king-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l("#king-research-detail article").count(),2);assert.equal(await l("#king-research-detail article").nth(0).locator("ol li").count(),5);assert.equal(await l("#king-research-detail article").nth(1).locator("ol li").count(),5);assert.match(await l("#king-research-detail article").nth(0).textContent(),/省略/);assert.match(await l("#king-research-detail article").nth(1).textContent(),/作禮離去/);await click('#king-research a[href="./merit.html#king"]');
  await click('#s-robe a');assert.equal(await l('#robe-research [data-scope="CORE"]').isVisible(),true);assert.equal(await l("#robe-parallel-details details").count(),3);await click('#robe-research a[href="./merit.html#robe"]');
  assert.equal(await l("#myth-incident").getAttribute("opacity"),"0");assert.equal(await l("#myth-repair").isDisabled(),true);
  await click("#myth-attribute");assert.equal(await l("#myth-arrow").getAttribute("opacity"),"1");
  await click("#myth-inspect");assert.equal(await l("#myth-incident").getAttribute("opacity"),"1");assert.match(await l("#myth-verdict").textContent(),/不足以證明/);
  await click("#myth-withdraw");assert.equal(await l("#myth-arrow").getAttribute("opacity"),"0");
  assert.equal(await l("#sivaka-story-detail article").count(),6);assert.equal(await l("#sivaka-story-detail ol").nth(0).locator("li").count(),8);assert.equal(await l("#sivaka-story-detail ol").nth(1).locator("li").count(),7);assert.equal(await l("#sivaka-story-detail article a").count(),23);assert.match(await l("#sivaka-story-detail ol").nth(0).textContent(),/業果/);
  await click("#myth-inspect-more");assert.match(await l("#myth-observation").textContent(),/沒有醫療評估/);assert.equal(await l("#myth-inspect-more").isDisabled(),true);
  await click("#myth-help");assert.equal(await l("#myth-help-mark").getAttribute("opacity"),"1");
  await click('[data-myth-case="weather"]');assert.equal(await l("#myth-incident").getAttribute("opacity"),"0");assert.equal(await l("#myth-help-mark").getAttribute("opacity"),"0");assert.equal(await l("#myth-inspect").isDisabled(),false);assert.equal(await l("#myth-inspect-more").isDisabled(),true);await click("#myth-inspect");assert.equal(await l("#myth-weather-incident").getAttribute("opacity"),"1");assert.match(await l("#myth-observation").textContent(),/冷風/);
  await click('[data-myth-case="unknown"]');await click("#myth-attribute");await click("#myth-inspect");await click("#myth-inspect-more");assert.equal(await l("#myth-unknown-incident").getAttribute("opacity"),"1");assert.match(await l("#myth-observation").textContent(),/仍找不到足夠資料/);assert.match(await l("#myth-verdict").textContent(),/不足以證明/);await click("#myth-withdraw");assert.match(await l("#myth-verdict").textContent(),/不知道原因就是不知道/);await click("#myth-help");await click("#myth-case-reset");assert.equal(await l("#myth-help-mark").getAttribute("opacity"),"0");assert.equal(await l("#myth-unknown-incident").getAttribute("opacity"),"0");
  await click('[data-myth-case="box"]');assert.equal(await l("#myth-incident").getAttribute("opacity"),"1");assert.equal(await l("#myth-help-mark").getAttribute("opacity"),"1");assert.match(await l("#myth-case-log").textContent(),/2／2/);assert.equal(await l("#myth-message").getAttribute("opacity"),"0");

  assert.equal(await l("#intention-story-detail article").count(),7);
  assert.equal(await l("#intention-story-detail article a").count(),15);assert.equal(await l('#intention-story-detail a[href="https://suttacentral.net/an6.63/pli/ms#6.1"]').count(),1);assert.match(await l("#intention-story-detail").textContent(),/第33.1節用省略記號重述/);
  assert.equal(await l('#myths a[href*="T01n0057"]').count(),0);
  await click("#myth-discard");
  assert.match(await l("#myth-action-result").textContent(),/群組沒有收到/);
  assert.equal(await l("#myth-send").isDisabled(),true);
  assert.equal(await l("#myth-repair").isDisabled(),true);
  await click("#myth-donate");
  assert.equal(await l("#myth-box").getAttribute("transform"),"translate(94 0)");
  assert.equal(await l("#myth-message").getAttribute("opacity"),"0");
  assert.equal(await l("#myth-help-mark").getAttribute("opacity"),"1");
  await click("#myth-reset");
  assert.equal(await l("#myth-discard").isEnabled(),true);
  await click("#myth-send");assert.equal(await l("#myth-message").getAttribute("opacity"),"1");await click("#myth-donate");assert.equal(await l("#myth-box").getAttribute("transform"),"translate(94 0)");assert.equal(await l("#myth-message").getAttribute("opacity"),"1");assert.equal(await l("#myth-correction").getAttribute("opacity"),"0");
  assert.equal(await l("#myth-discard").isDisabled(),true);await click("#myth-repair");assert.equal(await l("#myth-message").getAttribute("opacity"),"1");assert.equal(await l("#myth-correction").getAttribute("opacity"),"1");
  await click("#myth-reset");assert.equal(await l("#myth-box").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#myth-incident").getAttribute("opacity"),"0");assert.equal(await l("#myth-message").getAttribute("opacity"),"0");assert.equal(await l("#myth-repair").isDisabled(),true);
  await click("#sivaka-door");assert.equal(await l('#sivaka-research [data-scope="CORE"] li').count(),2);assert.equal(await l('#sivaka-third-witness[data-scope="PENDING"]').count(),1);await click('#sivaka-research a[href="./merit.html#myths"]');
  await click("#intention-door");assert.equal(await l('#intention-research [data-scope="CORE"] li').count(),2);assert.equal(await l("#intention-research-detail article a").count(),15);assert.equal(await l('#intention-research-detail a[href="https://suttacentral.net/an6.63/pli/ms#6.1"]').count(),1);assert.match(await l('#intention-t57-pending[data-scope="PENDING"]').textContent(),/愛欲/);assert.equal(await l('#intention-t57-pending li').count(),1);assert.equal(await l('#intention-t57-pending a[data-r9-research-link="PENDING"]').getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0057_p0853a21");assert.match(await l('#intention-t57-pending').textContent(),/a2902aee75be6cb931a1f470b73446906aee9ed9/);await click('#intention-research a[href="./merit.html#myths"]');
  assert.equal(await l("#myth-repair").isDisabled(),true);
  assert.equal(await l("#practice-parcel").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#practice-card").getAttribute("opacity"),"0");
  assert.equal(await l("#three-main-detail article").count(),3);assert.equal(await l("#dhamma-main-detail article").count(),5);assert.match(await l("#dhamma-main-detail").textContent(),/指定梵文兩讀沒有法味/);assert.equal(await l("#practice-clarify").isDisabled(),true);
  await click("#practice-share");assert.equal(await l("#practice-card").getAttribute("opacity"),"1");assert.equal(await l("#practice-parcel").getAttribute("transform"),"translate(0 0)");assert.match(await l("#practice-share-state").textContent(),/理解與實踐仍是另一件事/);
  assert.match(await l("#practice-dialogue").textContent(),/不用還借來的工具/);await click("#practice-clarify");assert.match(await l("#practice-dialogue").textContent(),/鄰居是否理解仍未知/);assert.equal(await l("#practice-tool").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#practice-clarify").isDisabled(),true);
  await click("#practice-gift");assert.equal(await l("#practice-parcel").getAttribute("transform"),"translate(112 0)");assert.equal(await l("#practice-tool").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#practice-space").getAttribute("opacity"),"0");
  await click("#practice-return");await click("#practice-pause");assert.equal(await l("#practice-tool").getAttribute("transform"),"translate(112 0)");assert.equal(await l("#practice-space").getAttribute("opacity"),"1");
  await click("#practice-reset");assert.equal(await l("#practice-card").getAttribute("opacity"),"0");assert.equal(await l("#practice-space").getAttribute("opacity"),"0");assert.equal(await l("#practice-parcel").getAttribute("transform"),"translate(0 0)");assert.equal(await l("#practice-tool").getAttribute("transform"),"translate(0 0)");
  assert.equal(await l("#practice-clarify").isDisabled(),true);assert.match(await l("#practice-dialogue").textContent(),/還未交付/);
  await click("#three-door");assert.equal(await l("#three-research-detail article").count(),3);assert.equal(await l('#three-research [data-scope="CORE"] li').count(),2);await click('#three-research a[href="./merit.html#practice"]');
  await click("#dhamma-door");assert.equal(await l("#dhamma-research-detail article").count(),5);assert.match(await l("#dhamma-research-detail").textContent(),/指定巴利偈沒有這一項/);assert.equal(await l('#dhamma-research [data-scope="CORE"] li').count(),2);assert.equal(await l('#dhamma-t210-pending[data-scope="PENDING"]').count(),1);await click('#dhamma-research a[href="./merit.html#practice"]');

  assert.deepEqual(await l("#worship [data-story-claim=\"C00-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/dn16/pli/ms#5.1.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0021a02"]);
  assert.deepEqual(await l("#worship [data-story-claim=\"C05-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn61/pli/ms#9.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19","https://cbetaonline.dila.edu.tw/zh/T23n1442_p0760b16"]);
  assert.match(await l("#worship-message").textContent(),/仍未更正/);
  await click("#worship-flower");await click("#worship-flower");assert.equal(await l("#worship-extra-flowers circle").count(),2);
  assert.match(await l("#worship-message").textContent(),/仍未更正/);
  await click("#worship-correct");assert.match(await l("#worship-message").textContent(),/已送出更正/);
  assert.equal(await l("#worship-correct").isDisabled(),true);await click("#worship-reset");
  assert.equal(await l("#worship-extra-flowers circle").count(),0);assert.match(await l("#worship-message").textContent(),/仍未更正/);
  await click("#r9-theme");await click('[data-r9-font="28"]');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2),false);
  await click('#s-worship a[href="./history-research.html#worship-research"]');assert.equal(await l("#worship-research [data-scope='CORE']").isVisible(),true);
  assert.deepEqual(errors,[]);
  await page.close();
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const reader=await nojs.newPage();await reader.goto(url);
  assert.equal(await reader.locator("#teacher .story-narrative").isVisible(),true);
  const branchReader=reader.locator("#r9-branch-nav");assert.equal(await branchReader.isVisible(),true);assert.equal(await branchReader.locator("a:visible").count(),0);
  for(const [i,first] of ["four-truths","vinaya-four-defeats","vinaya-retreat-comparison"].entries()){
   const route=branchReader.locator("details").nth(i);await route.locator("summary").click();
   await route.locator('a[href="#'+first+'"]').click();assert.equal(new URL(reader.url()).hash,"#"+first);assert.equal(await reader.locator("#"+first+" h3").first().isVisible(),true);
   await reader.locator("#"+first+" .branch-back").click();assert.equal(new URL(reader.url()).hash,"#r9-branch-nav");await route.locator("summary").click();
  }
  assert.equal(await reader.locator("#truth-static").isVisible(),true);assert.equal(await reader.locator("#truth-static article").count(),3);assert.deepEqual(await reader.locator("#truth-static article a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/sn56.11/pli/ms#5.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c14","https://suttacentral.net/sn56.11/pli/ms#6.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c16","https://suttacentral.net/sn56.11/pli/ms#7.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c16","https://suttacentral.net/sn56.11/pli/ms#8.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c16","https://suttacentral.net/sn56.11/pli/ms#5.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c17","https://suttacentral.net/sn56.11/pli/ms#6.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c19","https://suttacentral.net/sn56.11/pli/ms#7.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c20","https://suttacentral.net/sn56.11/pli/ms#8.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c22","https://suttacentral.net/sn56.11/pli/ms#5.3","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c24","https://suttacentral.net/sn56.11/pli/ms#6.3","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c26","https://suttacentral.net/sn56.11/pli/ms#7.3","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c27","https://suttacentral.net/sn56.11/pli/ms#8.3","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c29"]);assert.equal(await reader.locator("#truth-next").isVisible(),false);assert.equal(await reader.locator("#s-core a").isVisible(),true);
  assert.equal(await reader.locator("#anatta-static").isVisible(),true);assert.equal(await reader.locator("#anatta-static article").count(),5);assert.deepEqual(await reader.locator("#anatta-static article a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/sn22.59/pli/ms#2.1","https://suttacentral.net/sn22.59/pli/ms#6.1","https://suttacentral.net/sn22.59/pli/ms#7.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c15","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c19","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c24","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a12","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a17","https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a23","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a17","https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a20","https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b16","https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b20","https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128c02"]);assert.equal(await reader.locator("#anatta-touch").isVisible(),false);assert.equal(await reader.locator("#s-core-variants a").isVisible(),true);
  assert.equal(await reader.locator("#dep-static").isVisible(),true);assert.equal(await reader.locator("#dep-static article").count(),12);assert.equal(await reader.locator("#dep-static article a").count(),24);assert.equal(await reader.locator("#dep-next").isVisible(),false);assert.equal(await reader.locator("#dep-source").isVisible(),true);
  assert.equal(await reader.locator("#path-static article").count(),8);assert.equal(await reader.locator("#path-static article a").count(),24);assert.equal(await reader.locator("#path-static").isVisible(),true);assert.equal(await reader.locator("#path-send").isVisible(),false);assert.equal(await reader.locator("#path-source").isVisible(),true);assert.equal(await reader.locator("#successor-c00-025-r9-01").isVisible(),true);assert.equal(await reader.locator("#successor-c00-025-r9-01 li a").count(),3);
  assert.equal(await reader.locator("#mind-static").isVisible(),true);assert.equal(await reader.locator("#mind-static article").count(),4);assert.deepEqual(await reader.locator("#mind-static article a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/mn10/pli/ms#4.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582b20","https://suttacentral.net/mn10/pli/ms#32.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0583c24","https://suttacentral.net/mn10/pli/ms#34.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0584a06","https://suttacentral.net/mn10/pli/ms#36.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0584a14"]);assert.equal(await reader.locator("#mind-record").isVisible(),false);assert.equal(await reader.locator("#mind-source").isVisible(),true);
  assert.equal(await reader.locator("#jh-static").isVisible(),true);assert.equal(await reader.locator("#jh-static article").count(),4);assert.deepEqual(await reader.locator("#jh-static article a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/mn39/pli/ms#15.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c20","https://suttacentral.net/mn39/pli/ms#16.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c27","https://suttacentral.net/mn39/pli/ms#17.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0583a07","https://suttacentral.net/mn39/pli/ms#18.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0583a15"]);assert.equal(await reader.locator("#jh-add").isVisible(),false);assert.equal(await reader.locator("#jh-source").isVisible(),true);
  assert.equal(await reader.locator("#r9-quick-nav a").count(),4);assert.equal(await reader.locator("#r9-topics").getAttribute("open"),null);
  await reader.locator("#r9-topics summary").click();assert.equal(await reader.locator('nav[aria-label="全部閱讀主題"] a[href="./history.html#teacher"]').isVisible(),true);
  await reader.locator("#r9-topics summary").click();assert.equal(await reader.locator("#r9-topics").getAttribute("open"),null);
  assert.equal(await reader.locator("#history-library-door").isVisible(),true);
  await reader.locator("#history-library-door").click();assert.equal(await reader.locator("#library [data-core-index]").count(),expectedCoreIds.length);
  assert.equal(await reader.locator("#core-search").isVisible(),false);assert.equal(await reader.locator("#library details[data-core-index-group]").count(),3);
  assert.equal(await reader.locator("#r9-theme").isVisible(),false);
  assert.equal(await reader.locator('html[data-r9-reading-ready], html[data-r9-ready]').count(),0,"no-JS must not report initialization");
  await reader.locator("#library-group-1 summary").click();await reader.locator('#library a[data-core-index="c02-001-r9-01"]').click();assert.match(reader.url(),/#c02-001-r9-01$/);
  await reader.goto(url);
  assert.equal(await reader.locator("#transmission .story-narrative").isVisible(),true);assert.equal(await reader.locator("#copy-compare").isVisible(),false);await reader.locator("#copy-static summary").click();assert.equal(await reader.locator("#copy-static article").count(),2);

  const deepUrl=pathToFileURL(resolve(root,"history-research.html")).href;
  await reader.goto(deepUrl+"#c11-003");
  assert.equal(await reader.locator('#c11-003[data-r9-deep-door="claim"]').isVisible(),true);
  assert.equal(await reader.locator('#c11-003 a[href="#c11-003-r9-01"]').count(),1);
  assert.equal(await reader.locator('#c11-003 a[href="#c11-003-r9-02"]').count(),1);
  assert.equal(await reader.locator("#e110").isVisible(),false);
  await reader.locator('#c11-003 a[href="#c11-003-r9-01"]').click();
  assert.match(reader.url(),/#c11-003-r9-01$/);
  assert.equal(await reader.locator("#c11-003").isVisible(),false);
  await reader.goto(deepUrl+"#e07b");assert.equal(await reader.locator('#e07b[data-legacy-scope="EXCLUDED"]').isVisible(),true);assert.equal(await reader.locator("#e07b a").count(),1);assert.match(await reader.locator("#e07b").textContent(),/已排除/);
  await reader.goto(deepUrl+"#c06-001");assert.equal(await reader.locator('#c06-001[data-legacy-scope="PENDING"]').isVisible(),true);assert.match(await reader.locator("#c06-001").textContent(),/獨立早期傳承尚未充分確認/);
  await reader.goto(deepUrl+"#e17b");assert.equal(await reader.locator('#e17b[data-legacy-scope="EXTERNAL"][data-scope="PENDING"]').count(),1);
  await reader.goto(deepUrl+"#e110");assert.equal(await reader.locator('#e110[data-r9-deep-door="evidence"]').isVisible(),true);
  assert.equal(await reader.locator('#e110 a[href="#library"]').count(),1);
  assert.match(await reader.locator("#e110").textContent(),/不能把舊證據視為已入選/);
  await reader.locator('#e110 a[href="#library"]').click();assert.match(reader.url(),/#library$/);
  await reader.goto(deepUrl+"#e04");assert.equal(await reader.locator('#e04 a[href="#c01-001-r9-01"]').isVisible(),true);
  assert.match(await reader.locator("#e04").textContent(),/不代表這份舊證據已通過資格檢查/);
  // Real no-JS bookmark navigation, including explicit exclusions and unknown old material.
  await reader.goto(deepUrl+"#src-hist-l0426");
  assert.equal(await reader.locator('#src-hist-l0426[data-archive-scope="EXCLUDED"][data-archive-review="R9_A5"]').isVisible(),true);
  assert.match(await reader.locator("#src-hist-l0426").textContent(),/已排除/);
  assert.equal(await reader.locator('#r9-source-bookmarks [data-r9-source-door]:visible').count(),1);
  await reader.locator('#src-hist-l0426 a[href="#library"]').click();assert.match(reader.url(),/#library$/);
  assert.equal(await reader.locator('#r9-source-bookmarks [data-r9-source-door]:visible').count(),0);
  await reader.goto(deepUrl+"#src-hist-l0399");
  assert.equal(await reader.locator('#src-hist-l0399[data-archive-scope="PENDING"][data-archive-review="R9_A5"]').isVisible(),true);
  await reader.goto(deepUrl+"#src-hist-l0002");
  assert.equal(await reader.locator('#src-hist-l0002[data-archive-scope="PENDING"][data-archive-review="UNREVIEWED"]').isVisible(),true);
  assert.match(await reader.locator("#src-hist-l0002").textContent(),/預設不公開/);
  await reader.goto(deepUrl+"#src-hist-ch00");
  assert.equal(await reader.locator('#src-hist-ch00[data-archive-kind="chapter"]').isVisible(),true);
  assert.match(await reader.locator("#src-hist-ch00").textContent(),/全章未取得/);
  await reader.goto(deepUrl+"#src-discern-l0003");
  assert.equal(await reader.locator('#src-discern-l0003[data-archive-reference][data-archive-review="UNREVIEWED"]').count(),1);

  await reader.goto(url+"#quorum-sarva-partial");assert.equal(await reader.locator('#quorum-sarva-partial[data-r9-research-route="PENDING"]').isVisible(),true);assert.equal(await reader.locator('[data-scope="PENDING"], [data-scope="EXCLUDED"]').count(),0);
  await reader.locator("#quorum-sarva-partial a").click();assert.equal(await reader.locator('#quorum-sarva-partial[data-scope="PENDING"]').isVisible(),true);assert.match(await reader.locator("#quorum-sarva-partial").textContent(),/與受具者得罪/);
  await reader.goto(url+"#texts");assert.equal(await reader.locator('#texts[data-r9-legacy-door="true"]').isVisible(),true);assert.match(await reader.locator("#texts").textContent(),/封存/);
  await reader.locator("#texts a").click();assert.match(reader.url(),/#transmission$/);
  await reader.goto(pathToFileURL(resolve(root,"history-research.html")).href+"#heart-sutra-origin");assert.equal(await reader.locator('#heart-sutra-origin[data-r9-legacy-door="true"]').isVisible(),true);await reader.locator("#heart-sutra-origin a").click();assert.match(reader.url(),/#oral-transmission$/);await reader.goto(url);
  assert.equal(await reader.locator("#eight-thoughts .story-narrative article").count(),4);assert.equal(await reader.locator("#eight-thoughts .story-narrative article a").count(),8);assert.equal(await reader.locator("#eight-thoughts .story-narrative article a").first().getAttribute("href"),"https://suttacentral.net/an8.30/pli/ms#1.1");assert.equal(await reader.locator("#et-reveal").isVisible(),false);await reader.locator("#et-static summary").click();assert.equal(await reader.locator("#et-static article").count(),12);assert.equal(await reader.locator("#et-static article a").count(),24);assert.equal(await reader.locator("#et-modern-static").isVisible(),true);assert.equal(await reader.locator("#et-modern-static li").count(),4);assert.equal(await reader.locator("#et-pack").isVisible(),false);assert.equal(await reader.locator("#et-source").isVisible(),true);
  assert.equal(await reader.locator("#leaks-workbench .story-narrative").isVisible(),true);assert.equal(await reader.locator("#leaks-method-0").isVisible(),false);await reader.locator("#leaks-static summary").click();assert.equal(await reader.locator("#leaks-static article").count(),14);assert.equal(await reader.locator("#leaks-static article a").count(),28);assert.equal(await reader.locator("#leaks-factor-static li").count(),7);assert.equal(await reader.locator("#leaks-factor-static a").count(),14);assert.equal(await reader.locator("#leaks-factor-static a").last().getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0432c18");assert.equal(await reader.locator("#leaks-wait-static").isVisible(),true);assert.match(await reader.locator("#leaks-wait-static").textContent(),/操作紀錄不等於目前情況已處理/);assert.equal(await reader.locator("#leaks-apply").isVisible(),false);assert.equal(await reader.locator("#leaks-source").isVisible(),true);
  assert.equal(await reader.locator("#two-arrows .story-narrative").isVisible(),true);assert.equal(await reader.locator("#ta-comparison").isVisible(),false);assert.equal(await reader.locator("#two-arrows .story-narrative article").count(),4);assert.equal(await reader.locator("#ta-double").isVisible(),false);await reader.locator("#ta-static summary").click();assert.equal(await reader.locator("#ta-static article").count(),2);assert.equal(await reader.locator("#ta-static-routes a").count(),4);assert.equal(await reader.locator("#ta-static ul a").count(),12);assert.equal(await reader.locator("#ta-static ul a").last().getAttribute("href"),"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0120b01");assert.equal(await reader.locator("#ta-source").isVisible(),true);assert.equal(await reader.locator("#ta-care").isVisible(),false);assert.equal(await reader.locator("#ta-care-static").isVisible(),true);await reader.locator("#ta-paired summary").click();assert.equal(await reader.locator("#ta-paired article").count(),8);assert.equal(await reader.locator("#ta-paired article a").count(),16);for(let i=0;i<8;i++)assert.equal(await reader.locator("#ta-paired article").nth(i).isVisible(),true);
  assert.equal(await reader.locator("#quest-trail .story-narrative").isVisible(),true);assert.equal(await reader.locator("#quest-trail .story-narrative article").count(),6);assert.equal(await reader.locator('#quest-trail .story-narrative a[href^="https://suttacentral.net/mn26/pli/ms#"]').count(),6);assert.equal(await reader.locator('#quest-trail .story-narrative a[href^="https://cbetaonline.dila.edu.tw/zh/T01n0026_p"]').count(),6);assert.equal(await reader.locator("#qt-go").isVisible(),false);await reader.locator("#qt-static summary").click();assert.equal(await reader.locator("#qt-static article").count(),2);assert.equal(await reader.locator("#qt-source").isVisible(),true);assert.equal(await reader.locator("#qt-record-0").isVisible(),false);assert.equal(await reader.locator("#qt-static article a").count(),4);
  assert.equal(await reader.locator("#patience-workshop .story-narrative").isVisible(),true);assert.equal(await reader.locator("#pw-send").isVisible(),false);await reader.locator("#pw-static summary").click();assert.equal(await reader.locator("#pw-static article").count(),2);assert.equal(await reader.locator("#pw-source").isVisible(),true);
  assert.equal(await reader.locator("#council-desk .story-narrative").isVisible(),true);assert.equal(await reader.locator("#cd-pick-0").isVisible(),false);await reader.locator("#cd-static summary").click();assert.equal(await reader.locator("#cd-static article").count(),2);assert.equal(await reader.locator("#cd-static article a").count(),14);assert.equal(await reader.locator("#cd-static-report").isVisible(),true);assert.equal(await reader.locator("#cd-source").isVisible(),true);
  assert.equal(await reader.locator("#sense-middle .story-narrative").isVisible(),true);assert.equal(await reader.locator("#sm-object").isVisible(),false);await reader.locator("#sm-static summary").click();assert.equal(await reader.locator("#sm-static article").count(),6);assert.equal(await reader.locator("#sm-static-comparison").isVisible(),true);assert.equal(await reader.locator("#sense-middle [data-sm-passages] article a").count(),12);assert.equal(await reader.locator("#sm-source").isVisible(),true);
  assert.equal(await reader.locator("#food-table .story-narrative").isVisible(),true);assert.equal(await reader.locator("#food-receipt").isVisible(),false);await reader.locator("#food-static summary").click();assert.equal(await reader.locator("#food-static article").count(),3);assert.equal(await reader.locator("#food-source").isVisible(),true);assert.equal(await reader.locator("#food-rule-links a").count(),3);
  assert.equal(await reader.locator("#china .story-narrative").isVisible(),true);assert.equal(await reader.locator("#six-action-0").isVisible(),false);await reader.locator("#six-static summary").click();assert.equal(await reader.locator("#six-static article").count(),18);assert.equal(await reader.locator("#six-static article a").count(),18);assert.equal(await reader.locator("#six-static a[href=\"https://suttacentral.net/dn31/pli/ms#28.1\"]").count(),1);assert.equal(await reader.locator("#six-static a[href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b06\"]").count(),1);assert.equal(await reader.locator("#six-source").isVisible(),true);assert.equal(await reader.locator("#six-do-0").isVisible(),false);await reader.locator("#six-modern-static summary").click();assert.equal(await reader.locator("#six-modern-static > ol > li").count(),6);assert.match(await reader.locator("#six-modern-static").textContent(),/無人接班/);
  assert.equal(await reader.locator("#lab .story-narrative").isVisible(),true);assert.equal(await reader.locator("#lab-revise").isVisible(),false);assert.notEqual(await reader.locator("#lab-static").getAttribute("open"),null);assert.equal(await reader.locator("#lab-next").isVisible(),false);assert.equal(await reader.locator("#lab-static article").count(),2);assert.equal(await reader.locator("#lab-static li").count(),14);assert.match(await reader.locator("#lab-static").textContent(),/不能承諾效果/);assert.equal(await reader.locator("#lab-method").isVisible(),true);
  assert.equal(await reader.locator("#tr-year").isVisible(),false);assert.equal(await reader.locator("#tr-source").isVisible(),true);await reader.locator("#tr-static summary").click();assert.equal(await reader.locator("#tr-static article").count(),6);assert.match(await reader.locator("#tr-static").textContent(),/不是受戒證明/);
  assert.equal(await reader.locator("#ad-send").isVisible(),false);assert.equal(await reader.locator("#ad-source").isVisible(),true);await reader.locator("#ad-static summary").click();assert.equal(await reader.locator("#ad-static article").count(),6);assert.match(await reader.locator("#ad-static").textContent(),/不是古代律制完成紀錄/);
  assert.equal(await reader.locator("#rt-move").isVisible(),false);assert.equal(await reader.locator("#rt-source").isVisible(),true);await reader.locator("#rt-static summary").click();assert.equal(await reader.locator("#rt-static article").count(),6);assert.match(await reader.locator("#rt-static").textContent(),/不是安居羯磨或罪責判定/);
  assert.equal(await reader.locator("#inv-next-seen").isVisible(),false);assert.equal(await reader.locator("#inv-source").isVisible(),true);await reader.locator("#inv-static summary").click();assert.equal(await reader.locator("#inv-static article").count(),3);assert.match(await reader.locator("#inv-static").textContent(),/轉述和書籍缺席不能直接證成違規/);
  assert.equal(await reader.locator("#women-reveal").isVisible(),false);assert.equal(await reader.locator("#women-source").isVisible(),true);await reader.locator("#women-static summary").click();assert.equal(await reader.locator("#women-static article").count(),12);assert.deepEqual(await reader.locator("#women-static article .small a").evaluateAll(els=>els.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn73/pli/ms#7.2","https://suttacentral.net/mn73/pli/ms#8.2","https://suttacentral.net/mn73/pli/ms#9.2","https://suttacentral.net/mn73/pli/ms#10.2","https://suttacentral.net/mn73/pli/ms#11.2","https://suttacentral.net/mn73/pli/ms#12.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c08","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c12","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c16","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c21","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c26","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0247a02"]);assert.match(await reader.locator("#women-static").textContent(),/不能當作女性能力的上限/);
  assert.equal(await reader.locator("#vinaya-four-defeats .story-narrative").isVisible(),true);assert.equal(await reader.locator("#vinaya-uposatha-comparison .story-narrative").isVisible(),true);assert.equal(await reader.locator("#up-add").isVisible(),false);assert.equal(await reader.locator("#s-six-vinaya a").isVisible(),true);assert.equal(await reader.locator("#s-vinaya-uposatha-comparison a").isVisible(),true);assert.equal(await reader.locator("#vinaya-money-comparison .story-narrative").isVisible(),true);assert.equal(await reader.locator("#money-direct").isVisible(),false);assert.equal(await reader.locator("#s-vinaya-money-comparison a").isVisible(),true);assert.equal(await reader.locator("#vinaya-sima-comparison .story-narrative").isVisible(),true);assert.equal(await reader.locator("#sima-shift").isVisible(),false);assert.equal(await reader.locator("#s-vinaya-sima a").isVisible(),true);assert.equal(await reader.locator("#vinaya-quorum-comparison .story-narrative").isVisible(),true);assert.equal(await reader.locator("#quorum-add").isVisible(),false);assert.equal(await reader.locator("#s-vinaya-quorum a").isVisible(),true);
  assert.equal(await reader.locator('[data-tstage="early"]').isVisible(),false);assert.equal(await reader.locator('#teacher a[href="#s03-workbench"]').isVisible(),false);
  await reader.locator("#teacher .story-more summary").click();assert.match(await reader.locator("#teacher .story-more").textContent(),/不因一次道歉/);
  await reader.locator("#s-teacher a").click();assert.equal(await reader.locator("#teacher-investigation [data-scope='CORE']").isVisible(),true);await reader.goto(url);assert.equal(await reader.locator("#kalama .story-narrative").isVisible(),true);assert.equal(await reader.locator("#s04-bad").isVisible(),false);await reader.locator("#s04-static summary").click();assert.match(await reader.locator("#s04-static").textContent(),/第三戶/);assert.equal(await reader.locator("#s04-manual-send").isVisible(),false);await reader.locator("#s04-manual-static summary").click();assert.equal(await reader.locator("#s04-manual-static li").count(),3);assert.match(await reader.locator("#s04-manual-static").textContent(),/並未發生私用/);assert.equal(await reader.locator("#kalama .story-narrative a").count(),6);await reader.goto(pathToFileURL(resolve(root,"merit.html")).href);assert.equal(await reader.locator("#story .story-narrative").isVisible(),true);assert.equal(await reader.locator("#velama-send").isVisible(),false);assert.equal(await reader.locator("#r9-topic-search").isVisible(),false);assert.equal(await reader.locator("#velama-story-bridge").isVisible(),true);assert.match(await reader.locator("#velama-story-bridge").textContent(),/布施是不是修行的全部/);assert.equal(await reader.locator('#story a[href="#ladder"]').count(),1);await reader.locator('#story a[href="#ladder"]').click();assert.match(reader.url(),/merit\.html#ladder$/);assert.equal(await reader.locator("#ladder h2").isVisible(),true);assert.equal(await reader.locator("#pot-reading-details summary").isVisible(),true);await reader.locator("#pot-reading-details summary").click();assert.match(await reader.locator("#pot-static-comparison").textContent(),/不重列三時/);await reader.locator("#compare .story-more summary").click();assert.match(await reader.locator("#compare .story-more").textContent(),/無常、苦、空及非神/);assert.equal(await reader.locator("#velama-version-steps").isVisible(),false);assert.equal(await reader.locator("#compare .story-more article").nth(0).locator("ol li").count(),13);assert.equal(await reader.locator("#compare .story-more article").nth(1).locator("ol li").count(),12);assert.deepEqual(await reader.locator("#compare .story-more ol li a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#6.1","https://suttacentral.net/an9.20/pli/ms#7.1","https://suttacentral.net/an9.20/pli/ms#8.1","https://suttacentral.net/an9.20/pli/ms#8.2","https://suttacentral.net/an9.20/pli/ms#8.3","https://suttacentral.net/an9.20/pli/ms#8.4","https://suttacentral.net/an9.20/pli/ms#8.5","https://suttacentral.net/an9.20/pli/ms#8.6","https://suttacentral.net/an9.20/pli/ms#8.7","https://suttacentral.net/an9.20/pli/ms#8.8","https://suttacentral.net/an9.20/pli/ms#8.9","https://suttacentral.net/an9.20/pli/ms#9.9","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b21","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b23","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b25","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677b28","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c03","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c06","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c09","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c13","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c17","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c22","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677c28"]);assert.equal(await reader.locator("#story .story-subgrid .small a").count(),8);assert.match(await reader.locator("#compare .story-more article").nth(1).textContent(),/累加比較/);assert.equal(await reader.locator("#worship .story-narrative").isVisible(),true);assert.equal(await reader.locator("#worship-flower").isVisible(),false);assert.match(await reader.locator("#worship .story-narrative").textContent(),/親自送出更正/);await reader.goto(pathToFileURL(resolve(root,"index.html")).href);assert.equal(await reader.locator("#other-stories").isVisible(),true);assert.equal(await reader.locator("#salt-story-detail").isVisible(),true);assert.equal(await reader.locator("#salt-story-detail a").count(),4);assert.equal(await reader.locator("#salt-add").isVisible(),false);await reader.locator("#source-4 a").click();assert.equal(await reader.locator("#salt-research-detail").isVisible(),true);assert.equal(await reader.locator("#salt-research-detail a").count(),10);assert.match(await reader.locator("#salt-research-detail").textContent(),/對應與巴利本相反/);await reader.locator('#salt-research a[href="./index.html#salt"]').click();assert.equal(await reader.locator("#salt-story-detail").isVisible(),true);assert.equal(await reader.locator("#arrow-story .story-narrative").isVisible(),true);assert.equal(await reader.locator("#raft-story .story-narrative").isVisible(),true);assert.equal(await reader.locator("#arrow-ask").isVisible(),false);assert.match(await reader.locator("#arrow-story .story-narrative").textContent(),/若不知道，請直說不知道/);assert.equal(await reader.locator("#arrow-views li").count(),10);assert.equal(await reader.locator("#arrow-common li").count(),5);assert.equal(await reader.locator("#arrow-common a[href=\"https://suttacentral.net/mn63/pli/ms#5.9\"]").count(),1);assert.equal(await reader.locator("#raft-build").isVisible(),false);assert.equal(await reader.locator("#raft-revise").isVisible(),false);assert.equal(await reader.locator("#raft-reading").isVisible(),true);assert.equal(await reader.locator("#raft-reading a").count(),8);assert.match(await reader.locator("#raft-story .story-narrative").textContent(),/眾人回答不合適/);await reader.goto(pathToFileURL(resolve(root,"merit.html")).href);assert.equal(await reader.locator("#metta .story-narrative").isVisible(),true);assert.equal(await reader.locator("#robe .story-narrative").isVisible(),true);assert.equal(await reader.locator("#pot-give").isVisible(),false);assert.equal(await reader.locator("#pot-practice-pali").isVisible(),false);assert.equal(await reader.locator("#pot-reading-details summary").isVisible(),true);assert.equal(await reader.locator("#pot-static-comparison").isVisible(),false);await reader.locator("#pot-reading-details summary").click();assert.equal(await reader.locator("#pot-static-comparison").isVisible(),true);assert.equal(await reader.locator("#pot-static-comparison a").count(),4);assert.match(await reader.locator("#pot-static-comparison").textContent(),/沒有為第二位逐一指定早中晚/);assert.equal(await reader.locator("#robe-send").isVisible(),false);assert.equal(await reader.locator("#robe-condition-workbench").isVisible(),false);assert.equal(await reader.locator("#robe-condition-static").isVisible(),true);assert.equal(await reader.locator("#robe-condition-static article a").count(),8);assert.equal(await reader.locator("#robe-reading details").nth(0).locator("ol li").count(),14);assert.equal(await reader.locator("#robe-reading details").nth(1).locator("ol li").count(),7);assert.equal(await reader.locator("#robe-receipt-static").isVisible(),true);assert.match(await reader.locator("#robe-reading").textContent(),/沒有記載瞿曇彌最後/);assert.match(await reader.locator("#robe-condition-static").textContent(),/四種布施，三淨施/);assert.equal(await reader.locator("#monopoly .story-narrative").isVisible(),true);assert.equal(await reader.locator("#ancestors .story-narrative").isVisible(),true);assert.equal(await reader.locator("#give-send").isVisible(),false);assert.equal(await reader.locator("#dead-reset").isVisible(),false);assert.equal(await reader.locator("#dead-dispatch").isVisible(),false);assert.equal(await reader.locator("#dead-story-detail").isVisible(),true);assert.equal(await reader.locator('#dead-story-detail a[href="https://suttacentral.net/an10.177/pli/ms#6.4"]').count(),1);assert.equal(await reader.locator('#dead-story-detail a[href="https://buddhadust.net/dhamma-vinaya/pali/an/10_tens/an10.177.pali.bd.htm"]').count(),1);await reader.goto(pathToFileURL(resolve(root,"index.html")).href);assert.equal(await reader.locator("#footprints .story-narrative").isVisible(),true);assert.equal(await reader.locator("#track-next").isVisible(),false);assert.equal(await reader.locator("#elephant .story-narrative").isVisible(),true);assert.equal(await reader.locator("#r9-ele-art").isVisible(),true);assert.equal(await reader.locator("#ele-compare").isVisible(),false);await reader.locator("#ele-source-lists summary").click();assert.equal(await reader.locator("#ele-list-pali li").count(),9);assert.equal(await reader.locator("#ele-list-han li").count(),10);assert.equal(await reader.locator("#ele-list-han li").last().isVisible(),true);assert.match(await reader.locator("#ele-list-pali li").nth(2).textContent(),/牙：像樁.*Ud 6\.4:23\.2/);assert.match(await reader.locator("#ele-list-han li").nth(8).textContent(),/跡（原字）：像臼.*T01\.128c28/);assert.equal(await reader.locator("#salt .story-narrative").isVisible(),true);assert.equal(await reader.locator("#salt-add").isVisible(),false);assert.equal(await reader.locator("#case1").isVisible(),true);assert.equal(await reader.locator("#case4").isVisible(),true);assert.equal(await reader.locator("#kamma-record").isVisible(),false);assert.equal(await reader.locator("#kamma-story-detail a").count(),10);assert.equal(await reader.locator("#kamma-judgments a").count(),8);assert.match(await reader.locator("#four .play").textContent(),/移除板上的反例只改變眼前紀錄/);await reader.locator("#source-1 a").click();assert.equal(await reader.locator("#kamma-research-detail").isVisible(),true);assert.equal(await reader.locator("#kamma-research-detail a").count(),12);await reader.locator('#kamma-research a[href="./index.html#four"]').click();assert.equal(await reader.locator("#kamma-judgments").isVisible(),true);assert.equal(await reader.locator("#seven .story-narrative").isVisible(),true);assert.equal(await reader.locator("#life-move").isVisible(),false);assert.equal(await reader.locator("#life-test").isVisible(),false);assert.equal(await reader.locator("#life-story-detail article").count(),7);assert.equal(await reader.locator("#life-story-detail article a").count(),14);assert.match(await reader.locator("#life-story-detail").textContent(),/no ce…sace/);assert.equal(await reader.locator("#angulimala .story-narrative").isVisible(),true);assert.equal(await reader.locator("#ang-forward").isVisible(),false);assert.equal(await reader.locator("#source-3 a").isVisible(),true);assert.equal(await reader.locator("#brahma-net .story-narrative").isVisible(),true);assert.equal(await reader.locator("#brahma-next").isVisible(),false);assert.equal(await reader.locator("#brahma-window").isVisible(),false);assert.equal(await reader.locator("#brahma-story-detail").isVisible(),true);assert.equal(await reader.locator("#brahma-story-detail article").count(),7);assert.equal(await reader.locator("#brahma-story-detail article a").count(),14);assert.match(await reader.locator("#brahma-story-detail").textContent(),/六觸.*出離/s);assert.match(await reader.locator("#brahma-net").textContent(),/不操作也能理解：完整的虛構紀錄/);assert.equal(await reader.locator("#path .story-narrative").isVisible(),true);assert.equal(await reader.locator("#track-story-detail article").count(),8);assert.equal(await reader.locator("#track-story-detail ol li").count(),8);assert.equal(await reader.locator("#track-story-detail article a").count(),20);assert.equal(await reader.locator("#track-next").isVisible(),false);assert.match(await reader.locator("#track-story-detail").textContent(),/四禪仍非最後確認/);assert.equal(await reader.locator("#fruit-next").isVisible(),false);assert.equal(await reader.locator("#fruit-ending").isVisible(),false);assert.equal(await reader.locator("#fruit-dialogue article").count(),8);assert.match(await reader.locator("#fruit-dialogue").textContent(),/王離開後.*本可得法眼淨/s);assert.equal(await reader.locator("#fruit-dialogue article a").count(),16);assert.equal(await reader.locator("#source-path a").isVisible(),true);assert.equal(await reader.locator("#source-brahma a").isVisible(),true);assert.equal(await reader.locator("#ten .story-narrative").isVisible(),true);assert.equal(await reader.locator("#ten .story-subbox li").count(),10);assert.equal(await reader.locator("#ten [data-ten-course] a").count(),60);for(const row of await reader.locator("#ten [data-ten-course]").all())assert.equal(await row.locator("a").count(),6);assert.equal(await reader.locator("#ten-return").isVisible(),false);assert.match(await reader.locator("#ten .play").textContent(),/舊紀錄並非因此變成故意說謊/);assert.deepEqual(await reader.locator("#ten .play a").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("href"))),["https://suttacentral.net/an10.176/pli/ms#26.1","https://suttacentral.net/an10.176/pli/ms#29.2","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0271c24","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0271c26"]);assert.equal(await reader.locator("html[data-r9-ready],html.enhanced").count(),0);assert.equal(await reader.locator("#source-6 a").isVisible(),true);await reader.goto(pathToFileURL(resolve(root,"merit.html")).href);assert.equal(await reader.locator("#king .story-narrative").isVisible(),true);assert.equal(await reader.locator("#king-give").isVisible(),false);assert.equal(await reader.locator("#king-story-detail").isVisible(),true);assert.equal(await reader.locator("#king-story-detail a").count(),10);await reader.locator("#s-gift a").click();assert.equal(await reader.locator("#king-research-detail").isVisible(),true);assert.equal(await reader.locator("#king-research-detail a").count(),10);await reader.locator('#king-research a[href="./merit.html#king"]').click();assert.equal(await reader.locator("#king-story-detail").isVisible(),true);assert.equal(await reader.locator("#myths .story-narrative").isVisible(),true);assert.equal(await reader.locator("#checks").isVisible(),true);assert.equal(await reader.locator("#myth-inspect").isVisible(),false);assert.equal(await reader.locator("#myth-discard").isVisible(),false);assert.match(await reader.locator("#myth-message-static").textContent(),/群組收不到.*兩則訊息/);assert.equal(await reader.locator("#intention-story-detail").isVisible(),true);assert.equal(await reader.locator("#sivaka-story-detail").isVisible(),true);assert.equal(await reader.locator("#sivaka-story-detail article a").count(),23);assert.equal(await reader.locator("#myth-static-cases article").count(),3);assert.equal(await reader.locator("#myth-static-cases").isVisible(),true);assert.match(await reader.locator("#myth-static-cases").textContent(),/不知道原因就是不知道/);assert.equal(await reader.locator("#myth-help").isVisible(),false);assert.equal(await reader.locator("#sivaka-door").isVisible(),true);assert.equal(await reader.locator("#intention-door").isVisible(),true);const practiceNarrative=reader.locator("#practice > .container > .story-narrative");assert.equal(await practiceNarrative.count(),1,"no-JS merit practice must have one outer narrative");assert.equal(await practiceNarrative.isVisible(),true);for(const [selector,expected] of [["#three-main-detail article",3],["#dhamma-main-detail article",5]]){const cards=reader.locator(selector);assert.equal(await cards.count(),expected);for(let i=0;i<expected;i++)assert.equal(await cards.nth(i).isVisible(),true,"no-JS merit comparison must expose every card: "+selector+" "+i);}assert.equal(await reader.locator("#takeaway").isVisible(),true);assert.equal(await reader.locator("#practice-kit").isVisible(),false);assert.equal(await reader.locator("#dhamma-door").isVisible(),true);assert.equal(await reader.locator("#three-main-detail article").count(),3);assert.equal(await reader.locator("#three-main-detail").isVisible(),true);assert.equal(await reader.locator("#dhamma-main-detail article").count(),5);assert.equal(await reader.locator("#dhamma-main-detail").isVisible(),true);assert.equal(await reader.locator("#practice-clarify").isVisible(),false);
  await reader.goto(pathToFileURL(resolve(root,"index.html")).href);
  for(const link of await reader.locator("#other-stories [data-story-claim=\"C01-001-R9-01\"] a").all())assert.equal(await link.isVisible(),true);assert.deepEqual(await reader.locator("#other-stories [data-story-claim=\"C01-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/dn16/pli/ms#4.7.1","https://suttacentral.net/an4.180/pli/ms#1.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01"]);
  for(const link of await reader.locator("#practice [data-story-claim=\"C05-001-R9-01\"] a").all())assert.equal(await link.isVisible(),true);assert.deepEqual(await reader.locator("#practice [data-story-claim=\"C05-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn61/pli/ms#2.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19","https://cbetaonline.dila.edu.tw/zh/T23n1442_p0760b16"]);
  for(const link of await reader.locator("#angulimala [data-story-claim=\"C00-015-R9-01\"] a").all())assert.equal(await link.isVisible(),true);assert.deepEqual(await reader.locator("#angulimala [data-story-claim=\"C00-015-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn86/pli/ms#2.1","https://cbetaonline.dila.edu.tw/zh/T02n0099_p0280c18"]);
  for(const link of await reader.locator("#kalama-story [data-story-claim=\"C04-001-R9-01\"] a").all())assert.equal(await link.isVisible(),true);assert.deepEqual(await reader.locator("#kalama-story [data-story-claim=\"C04-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/an3.65/pli/ms#3.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0438b14"]);
  await reader.goto(pathToFileURL(resolve(root,"merit.html")).href);
  for(const link of await reader.locator("#worship [data-story-claim=\"C00-001-R9-01\"] a").all())assert.equal(await link.isVisible(),true);assert.deepEqual(await reader.locator("#worship [data-story-claim=\"C00-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/dn16/pli/ms#5.1.1","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0021a02"]);
  for(const link of await reader.locator("#worship [data-story-claim=\"C05-001-R9-01\"] a").all())assert.equal(await link.isVisible(),true);assert.deepEqual(await reader.locator("#worship [data-story-claim=\"C05-001-R9-01\"] a").evaluateAll(aa=>aa.map(a=>a.getAttribute("href"))),["https://suttacentral.net/mn61/pli/ms#9.1","https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19","https://cbetaonline.dila.edu.tw/zh/T23n1442_p0760b16"]);
  await nojs.close();
 }finally{await browser.close()}
 // Exercise the exact already-tested package through the existing finalizer.
 // The fixture is transient, never a release artifact; the phase gate above
 // still controls the real _site candidate path.
 if(verifiedPackage.identity.sourceRepo==="t14210184/The-Naked-Dhamma"&&verifiedPackage.identity.sourceBranch!=="main"){
  const scratch=mkdtempSync(resolve(tmpdir(),"dhamma-scoped-finalization-"));
  try{
   const destination=resolve(scratch,"candidate");
   const manifest=finalizeScopedCandidatePackage(root,verifiedPackage.expected,verifiedPackage.identity,verifiedPackage.receipt,destination,new Date().toISOString());
   assert.equal(manifest.commitSha,verifiedPackage.identity.checkoutSha);
   assert.equal(manifest.bundleSha256,verifiedPackage.receipt.bundleSha256);
   assertScopedPackageTree(destination,[...verifiedPackage.expected,"release-manifest.json"]);
   console.log("R9_ACTUAL_CANDIDATE_FINALIZATION_QA: "+JSON.stringify({checkoutSha:manifest.commitSha,fileCount:manifest.fileCount,bundleSha256:manifest.bundleSha256,temporary:true,deployable:false}));
  }finally{rmSync(scratch,{recursive:true,force:true});}
 }
 console.log("R9_INTEGRATED_STAGING_PASS: six scoped history stations including four grave rules and uposatha attendance, Velama and first/merit fragments, both teacher links, reversible market and meal, version-specific ladders, first/merit stories, original elephant art, salt concentration, independent gift and training actions, reversible action state and prior checks; NOT release.");
}

if (process.argv.includes("--build-integrated") && !process.argv.includes("--self-test")){
 assert.ok(!process.argv.includes("--stage-integrated")&&!process.argv.includes("--use-prebuilt"),"R9 build and browser verification are separate modes");
 await buildIntegratedStage();
}
if(process.argv.includes("--use-prebuilt"))assert.ok(process.argv.includes("--stage-integrated"),"R9 --use-prebuilt requires --stage-integrated");
if (process.argv.includes('--stage-integrated') && !process.argv.includes('--self-test')) await verifyIntegratedStaging();

async function verifyScopedNativeMatrix(){
 const {resolve,extname}=await import("node:path");
 const {createServer}=await import("node:http");
 const {chromium,webkit}=await import("playwright");
 const {default:AxeBuilder}=await import("@axe-core/playwright");
 const engine=process.env.ENGINE,batch=Number(process.env.MATRIX_BATCH);
 const pages=["index.html","merit.html","history.html","history-research.html"];
 assert.ok(["chromium","webkit"].includes(engine)&&Number.isInteger(batch)&&batch>=0&&batch<pages.length,"R9 native matrix parameters");
 const root=resolve("qa-screenshots/r9-integrated"),args=readIntegratedInputs(),outputs=buildIntegratedMigration(args);
 const planned=planScopedAssets(outputs,readFileSync(scopedCss,"utf8"),readFileSync("docs/HISTORY_ILLUSTRATIONS_RIGHTS.tsv","utf8"));
 const files=new Set([...Object.keys(outputs),...planned.assets,...planned.social,".nojekyll"]);
 const {checkoutSha}=readScopedCheckoutIdentity();
 const receipt=writeOrVerifyScopedPackageReceipt(root,[...files],checkoutSha,{reuse:true});
 console.log("R9_INTERNAL_RECEIPT_NATIVE_PASS: "+JSON.stringify({checkoutSha,fileCount:receipt.fileCount,bundleSha256:receipt.bundleSha256}));
 for(const [name,body] of Object.entries(outputs))assert.ok(readFileSync(resolve(root,name)).equals(Buffer.from(body,"utf8")),"R9 native bundle byte mismatch "+name);
 const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".webp":"image/webp",".png":"image/png"};
 const server=createServer((req,res)=>{
  const path=(req.url||"").split("?")[0].replace(/^\//,"");
  if(!files.has(path)){res.writeHead(404);res.end();return}
  res.writeHead(200,{"Content-Type":types[extname(path)]||"application/octet-stream","Cache-Control":"no-store"});res.end(readFileSync(resolve(root,path)));
 });
 await new Promise((ok,fail)=>{server.once("error",fail);server.listen(0,"127.0.0.1",ok)});
 let browser;
 try{
  browser=await (engine==="chromium"?chromium:webkit).launch({headless:true});
  const name=pages[batch],url="http://127.0.0.1:"+server.address().port+"/"+name;
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto(url);
  await page.locator('html[data-r9-reading-ready="true"].enhanced').waitFor({state:"attached"});
  if(name!=="history-research.html")await page.locator('html[data-r9-ready="true"].enhanced').waitFor({state:"attached"});
  await page.locator("#r9-start-reading").click();
  assert.ok(new URL(page.url()).hash,"R9 native start route");
  await page.locator("#r9-back-to-start").click();
  assert.equal(new URL(page.url()).hash,"#r9-page-start");
  // The long scoped pages previously offered a return link only at their footer.
  // Navigate deep into the page before checking the sticky link, not by auto-scrolling it.
  async function checkReturnBar(p){
   await p.goto(url+"#r9-legacy-doors");
   await p.waitForFunction(()=>{
    const a=document.querySelector("#r9-return-bar a");
    if(!a)return false;
    const b=a.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
    return scrollY>0&&b.top>=-1&&b.top<=32&&b.width>=48&&b.height>=48&&b.right<=innerWidth+1&&b.bottom<=innerHeight&&a.contains(document.elementFromPoint(x,y));
   });
   await p.locator("#r9-return-bar a").click();
   assert.equal(new URL(p.url()).hash,"#r9-page-start","R9 deep return route "+name);
  }
  let cells=0;
  for(const width of [320,375,390,430,768,1024,1440]){
   await page.setViewportSize({width,height:844});
   for(const theme of ["dark","light"]){
    if(await page.locator("html").getAttribute("data-theme")!==theme)await page.locator("#r9-theme").click();
    for(const font of ["20","28"]){
     await page.locator('[data-r9-font="'+font+'"]').click();
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,"R9 native overflow "+name+" "+engine+" "+width+" "+theme+" "+font);
     if(name==="history.html"&&width===390&&font==="20"){
      // S03 evidence drawers failed WebKit axe at 3.28 / 3.41:1 on batch 178.
      // Verify the actual opaque text backgrounds in both themes; keep full-page axe below.
      const contrast=await page.evaluate(()=>{
       const luminance=rgb=>{const c=rgb.slice(0,3).map(x=>{const v=x/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return c[0]*.2126+c[1]*.7152+c[2]*.0722};
       return ["s03-vis-log","s03-hearsay-log","s03-mind-lock"].map(id=>{
        const el=document.getElementById(id),s=getComputedStyle(el);
        const fg=(s.color.match(/[\d.]+/g)||[]).map(Number),bg=(s.backgroundColor.match(/[\d.]+/g)||[]).map(Number);
        const a=luminance(fg),b=luminance(bg);
        return {id,foreground:s.color,background:s.backgroundColor,opaque:fg.length>=3&&bg.length>=3&&(fg[3]??1)===1&&(bg[3]??1)===1,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
       });
      });
      for(const row of contrast)assert.ok(row.opaque&&row.ratio>=4.5,"R9 S03 drawer contrast "+engine+" "+theme+" "+JSON.stringify(row));
      console.log("R9_S03_DRAWER_CONTRAST "+theme+" "+JSON.stringify(contrast));
     }
     cells++;
    }
   }
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-r9-font="20"]').click();
  if(await page.locator("html").getAttribute("data-theme")!=="dark")await page.locator("#r9-theme").click();
  await page.setViewportSize({width:320,height:740});
  await page.locator('[data-r9-font="28"]').click();
  await checkReturnBar(page);
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-r9-font="20"]').click();
  await page.evaluate(()=>scrollTo(0,0));
  const ax=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
  if(ax.violations.length)console.error("R9 native axe",JSON.stringify(ax.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))));
  assert.equal(ax.violations.length,0,"R9 native axe violations "+name+" "+engine);
  assert.deepEqual(errors,[],"R9 native runtime errors");
  await page.screenshot({path:resolve(root,"..","r9-integrated-native-"+engine+"-"+name.replace(".html","")+".png")});
  await context.close();
  const nojs=await browser.newContext({viewport:{width:320,height:740},javaScriptEnabled:false});
  const reader=await nojs.newPage();await reader.goto(url);
  await reader.locator("#r9-start-reading").click();
  assert.ok(new URL(reader.url()).hash,"R9 no-JS start "+name);
  await reader.locator("#r9-back-to-start").click();
  assert.equal(new URL(reader.url()).hash,"#r9-page-start");
  await checkReturnBar(reader);
  await nojs.close();
  console.log("R9_NATIVE_MATRIX_PASS: "+JSON.stringify({engine,name,cells,axeViolations:0,nojs:true}));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
}
if(process.argv.includes("--native-matrix")&&!process.argv.includes("--self-test"))await verifyScopedNativeMatrix();

if(process.argv.includes("--candidate-package")&&!process.argv.includes("--self-test")){assert.deepEqual(process.argv.slice(2),["--candidate-package"]);await buildGuardedCandidatePackage();}
