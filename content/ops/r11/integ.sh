#!/bin/bash
# usage: integ.sh <queue.tsv> <wt-name> — run queue, apply PASS patches on wt-int2 HEAD, gate, print summary
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; cd $S; Q=$1; W=$S/$2
bash autopilot.sh $Q > muse/autopilot-$(basename $Q .tsv).log 2>&1
git -C $S/wt-int2 worktree add -f --detach $W HEAD >/dev/null 2>&1; SC=""
for t in $(cut -f1 $Q); do r=$(grep "^$t" muse/verdicts.tsv | tail -1); id=$(echo "$r"|cut -f1); v=${r##*	}
 p=muse/$id/patch.diff; del=$(awk '/^diff --git/{f=$3} /^-[^-]/ && f ~ /tests\// && /(ok\(|eq\(|assert|throw)/' $p 2>/dev/null|wc -l)
 if [ "$v" = PASS ] && git -C $W apply --index $S/$p 2>/dev/null; then SC="$SC $(grep "^$t" $Q|cut -f2)"; echo "$id PASS applied del_assert=$del"; else echo "$id $v NOT_APPLIED del_assert=$del"; fi; done
[ -n "$SC" ] && { bash gate.sh $W $(basename $W) $SC contrast >/dev/null 2>&1; tail -1 logs/gate-$(basename $W).log; grep -h "checks passed\|^FAIL" logs/gate-$(basename $W).log | head -8 | cut -c1-200; }
