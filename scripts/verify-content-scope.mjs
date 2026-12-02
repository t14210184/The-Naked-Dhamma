// R9.0 transition only. Replace with tested claim-level scope admission after P0-B/C.
// Not a semantic verifier or a security boundary. Never rebase the freeze to hide changes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { runScopeMigrationChecks } from './scope-admission.mjs';
import { CLAIMS } from './data/claims-registry.mjs';
import { EVIDENCE_ITEMS } from './data/evidence-registry.mjs';


const FROZEN = Object.freeze({
  "index.html": "871604a66844bfa54a6d67225e3d3db005895ac1",
  "merit.html": "db31d6d93746736f778ece7f43662a73bc086303",
  "history.html": "99b3d239dff70fc9e999ceae24bb6c3e7566c1fb",
  "history-research.html": "f7ab41720130974975d699d925bbd561d7b36ec8",
  "inputs/research-corpus.json": "4785372a1a636e2ec4e95013b03c81599d57e084",
  "docs/HISTORY_COVERAGE.tsv": "5ae68c8035a170a5db4b38f061b9e88aa87b956f",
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
function check({hash,read,modules,release=false}) {
  for (const [path,required] of Object.entries(docs)) {
    const content=read(path);
    for (const marker of required) assert.ok(content.includes(marker),'Missing R9 governance marker: '+path+' / '+marker);
  }
  for (const [path,sha] of Object.entries(FROZEN)) assert.equal(hash(path),sha,'R9 transition: frozen content changed: '+path);
  assert.deepEqual([...modules].sort(),expectedModules,'R9 transition: unreviewed data module added or removed');
  assert.ok(!release,'R9 SCOPE_TRANSITION: no candidate or production release until tested claim-level scope migration; see docs/CONSTRUCTION_R9.md');
}
function selfTest() {
  const good={hash:p=>FROZEN[p],read:p=>docs[p].join('\n'),modules:expectedModules};
  check(good);
  assert.throws(()=>check({...good,hash:p=>p==='history.html'?'changed':FROZEN[p]}),/frozen content changed/);
  assert.throws(()=>check({...good,hash:p=>p==='docs/HISTORY_COVERAGE.tsv'?'changed':FROZEN[p]}),/frozen content changed/);
  assert.throws(()=>check({...good,modules:[...expectedModules,'later-text.mjs']}),/unreviewed data module/);
  assert.throws(()=>check({...good,read:p=>p==='AGENTS.md'?'missing':good.read(p)}),/Missing R9 governance marker/);
  assert.throws(()=>check({...good,release:true}),/no candidate or production release/);
  assert.equal(gitBlob(Buffer.from('')), 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
  console.log('R9 transition self-test: positive and five negative cases passed.');
}
selfTest();
if (!process.argv.includes('--self-test')) {
  check({hash:p=>gitBlob(readFileSync(p)),read:p=>readFileSync(p,'utf8'),modules:readdirSync('scripts/data'),release:process.argv.includes('--release')});
  const migration = runScopeMigrationChecks(JSON.parse(readFileSync('inputs/research-corpus.json','utf8')), readFileSync('docs/HISTORY_COVERAGE.tsv','utf8'), CLAIMS, EVIDENCE_ITEMS);
  console.log('R9 migration component checks: '+JSON.stringify(migration));
  console.log('R9 transition baseline intact; scope migration and semantic acceptance still pending.');
}
