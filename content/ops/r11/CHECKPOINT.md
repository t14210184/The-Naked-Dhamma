# CHECKPOINT (2026-12-09)
STATE 2026-12-09 V7: base e2be554; autopilot v2 (delivery checks before gate, 3-round bounded rework, escalations.tsv, persist.sh -> content/ops/r11 on branch). Running: queue-2 (t70r-t72r, v1 script), gate t69b; queued: queue-3 t73-t78 (12 UNSURE reclassified, content/reviews/r11-unsure-reclassification-01.md). Opus reads only escalations.tsv + PASS verdicts; integrates PASS after short diff review; full gate + same-SHA CI on the batch.
- t58: raft, tracks, elephant, four-authority, rahula published in candidate (not deployed). All 7 scenes published.
- CI 9951d37: chromium shard 1 success, rest in progress at push of c5f51e2.
- Open: independent review of newly published scenes; human/device acceptance NOT_RUN (D-7 non-blocking).
- Meta API disabled. No engines running. wt-t41r preserved.

## 2026-12-09 batch1/batch2
- 7855a78 batch1 pushed (t75 t76 t73r1 t74r1 t78 t70r arrow t72r teacher); full gate rc=0.
- 08405c0 batch2 pushed (t77 rahula + build-v2 multi-witness heading).
- t71s kalama narrow-width drag rework running via autopilot muse/queue-4.tsv; integrate on PASS (also register kalama in tests/v2/shared/shared-contracts.test.mjs).
- Pending: same-SHA CI read for 08405c0.

## 2026-12-09 batch 11 / quest / AGY re-enable
- 4963f0f batch 11 pushed: T1442 卷25 erratum (registry 卷24 kept, shown title carries 「登錄書目作卷24」; build-v2 shownTitle guard), fruit snap-back fix, sivaka published. Same-SHA CI read at check time: 6/9 success, 3 in progress.
- Every Muse PASS verdict up to t102r1 is integrated and persisted as commits on the branch. No PASS patch is held only in the scratch area.
- gate.sh exits 0 only with "## DONE", no rc=[1-9] and no ^FAIL; autopilot checks expected files exist before gating (copies in this folder).
- quest: builder scrubRegistryStory exempts only exact claim.story <p> paragraphs inside the single story section from the product scan. PRODUCT_FORBIDDEN is unchanged (成就 stays banned everywhere else; tests/v2/build/story-exemption.test.mjs has 7 negative/positive cases). quest is published.
- Muse queue-14 finished, all 4 PASS round 1 (integration pending review): t107 twin-sala, t108 middle, t109 dhamma-gift, t110 intention. The original t103/t104 prompt.txt files were overwritten by a ticket-ID collision; verdicts and other files remain.
- AGY tickets #28-#31 on base 4963f0f (#24-#27 closed as superseded; #27 recorded NODELIVERY). Worker heartbeat confirmed by the #28 RUNNING lease receipt. #29 and #31 returned COMPLETED in 5-31 s with no delivery branch: NODELIVERY. Likely cause: 6 slots dispatched at once, above the real parallel capacity. Reissue serially. Remaining quota is not observable from the cloud: UNCONFIRMED.
- Worker-side gap (not fixable from here): COMPLETED is accepted with an empty diff or missing expected_files. Every AGY delivery is read back independently (branch, manifest, non-empty diff, expected files, allowed paths) before use.

## 2026-12-10 batches 13/14, AGY re-enable round 2
- f684baa batch 13: AGY #28 fruit drag root-cause fix integrated; reviews agy-fruit-rootcause-01, agy-audit-02b/02c. #28 closed.
- a78ab8e batch 14 (remote HEAD): Muse t111-t114 contrast (central fixes: tracks moss/terra hues kept distinct; four-authority disabled = dashed outline), permanent axe contrast e2e (tests/v2/contrast/e2e.mjs, 146/146, negative injection fails), browser-check installs axe-core@4.10.3; AGY #32 elephant WebKit race fix (151 assertions kept). Gate b14 PASS. Same-SHA CI: all in progress at last read; close #32 only after WebKit green.
- AGY open: #33 audit group a, #34 salt art, #35 audit batch-12 + quest (base a78ab8e). Quota UNCONFIRMED; serial capacity ~3. Muse must not touch salt or content/reviews while #34/#33/#35 open.
- Muse queue-16 running from a78ab8e: t115 three-merits, t116 vaccha, t117 vinaya-uposatha, t118 vinaya-sima, t119 council-500, t120 four-truths. Remaining free CORE claims after this: anatta, dependent, eightfold, mindfulness, jhana, council-700, vinaya parajika/money/quorum/pavarana/retreat/ovada/training (13).

## 2026-12-10 batch 15 pushed
- HEAD 26eca8d (parent 399477e) "R11 batch 15": six scenes, contrast probe (HTML+SVG fill), arrow/dead terracotta -0.25, AGY 04b audit integrated (hash-verified).
- Local gate PASS (b15-full1 + b15b). Same-SHA CI was in progress at push; read once when next woken; close #32 only if WebKit green.
- AGY tickets on 26eca8d: #36 audit 05a (group a), #37 audit 05b (batch-15 scenes), #38 salt art, #39 04b minors (intention/quest). #33/#34 closed superseded; #35 accepted comment.
- Muse queue-17 (t121-t126 anatta,dependent,eightfold,mindfulness,jhana,council-700) launched from wt-int2 @26eca8d, task bohx0reyf, log logs/autopilot-q17.log.
- On AGY delivery: fetch agy-delivery/<task>, diff vs base allowed paths only, sha256 vs receipt, then gate.

## 2026-12-10 batch 16 pushed (fadd8c6, parent 26eca8d)
- AGY #39 fix (intention/quest) + #37 audit 05b integrated; gate PASS; #35/#37/#39 closed accepted.
- Resource rules (holder 12-10): Opus ~0.25 pt/h; AGY unfinished work cap 3 (agy-post.sh); empty delivery never complete (agy-verify.sh: EMPTY/REJECT/VERIFIED one-liner).
- Race fix: agy-hold removed; agy-post.sh writes agy-dispatch.lock; persist.sh defers only until all listed tickets show a worker receipt or 20 min, then removes lock.
- Open AGY: #36 audit 05a (running), #38 salt art (running), #40 05b fixes + aria-disabled contrast gate (posted on fadd8c6). #32 waits for same-SHA WebKit green (26eca8d run superseded; read fadd8c6 run).
- Muse queue-17 running (bohx0reyf). Next on wake: verify AGY deliveries with agy-verify.sh, gate, integrate.
