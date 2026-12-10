#!/bin/bash
# usage: ci-chain.sh <sha> <ticket>  — wait CI; if red, auto Muse fix ticket + full gate; print 3-line summary only
S=$SCRATCH; R=t14210184/The-Naked-Dhamma; SHA=$1; T=$2; cd $S
q(){ gh api "repos/$R/commits/$SHA/check-runs?per_page=100" --jq "$1" 2>/dev/null; }
sleep 120; until [ "$(q '[.check_runs[]|select(.status!="completed")]|length')" = "0" ] && [ "$(q .total_count)" -ge 9 ]; do sleep 180; done
BAD=$(q '[.check_runs[]|select(.conclusion!="success" and (.name|test("progress")|not))|"\(.id)|\(.name|gsub(" ";"_"))"]|join(" ")')
if [ -z "$BAD" ]; then echo "CI_GREEN $SHA"; printf '\nCI green on %s\n' "$SHA" >> CHECKPOINT.md; exit 0; fi
mkdir -p muse/$T; : > muse/$T/fails.txt
for b in $BAD; do id=${b%%|*}; gh api repos/$R/actions/jobs/$id/logs > muse/$T/job-$id.log 2>/dev/null; echo "${b#*|} -> job-$id.log" >> muse/$T/fails.txt; grep -h "FAIL " muse/$T/job-$id.log | cut -c30-330 >> muse/$T/fails.txt; done
cat > muse/$T/prompt.txt <<P
Task: make CI green on the base commit. Failed jobs and their FAIL lines are in fails.txt; full logs job-*.log are next to this prompt. Diagnose each root cause from the logs and code, fix the product code or a stale test expectation. Rules: never delete, skip or loosen an assertion or guard; no browser-specific exemptions; if a test expectation is stale, align it exactly with the intended shared contract and say why. Never edit scripts/data/*, scripts/build-v2.mjs, CONSTITUTION.md, docs/*. Regenerate s/*.html only via scripts/build-v2.mjs. Content rules unchanged (no new Buddha speech, no merged variants, snippets exact registry substrings). Write content/reviews/muse-$T.md: root cause per failure, change, local checks (WebKit is CI-only).
P
cp muse/$T/fails.txt muse/$T/fails-ref.txt
# disabled (broad scope rejected t160,t170): printf '%s\tall\truntime/** tests/v2/** content/scenes/** content/reviews/muse-%s.md s/*.html assets/v2/**\tcontent/reviews/muse-%s.md\n' $T $T $T > muse/queue-$T.tsv
# disabled (broad scope rejected t160,t170): bash autopilot.sh muse/queue-$T.tsv > muse/autopilot-$T.log 2>&1
echo "SCENES $(cat muse/$T/job-*.log 2>/dev/null | grep -o "tests/v2/[a-z-]*" | sort | uniq -c | sort -rn | head -8 | tr "\n" " ")"; exit 0
V=$(grep "^$T" muse/verdicts.tsv | tail -1 | awk '{print $1, $NF}')
P=$(ls -d muse/$T* | tail -1)/patch.diff
DEL=$(awk '/^diff --git/{f=$3} /^-[^-]/ && f ~ /tests\// && /(ok\(|eq\(|assert|FAIL|throw)/' $P 2>/dev/null | wc -l)
echo "CI_RED $SHA: $(grep -c . muse/$T/fails.txt) fail lines"; echo "MUSE $V patch=$P removed_assert_lines=$DEL"
