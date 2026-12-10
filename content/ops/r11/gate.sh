#!/bin/bash
# usage: gate.sh <worktree> <logtag> [e2e scenes...]
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; W=$1; T=$2; shift 2
L=$S/logs/gate-$T.log; mkdir -p $S/logs; cd $W || exit 9
{
echo "## build"; NODE_PATH=$S/node_modules timeout 300 node scripts/build-v2.mjs >/dev/null; echo "rc=$?"; if ! git diff --quiet -- s/; then git diff --stat -- s/; echo "BUILD_STALE s/ differs from committed/staged pages"; echo GATE_FAIL; exit 1; fi
echo "## tests"; timeout 600 node tests/v2/run.mjs 2>&1 | tail -5; echo "rc=${PIPESTATUS[0]}"
echo "## product"; timeout 300 node scripts/verify-product-state.mjs 2>&1 | tail -2; echo "rc=${PIPESTATUS[0]}"
echo "## scope"; timeout 300 node scripts/verify-content-scope.mjs >/dev/null 2>$S/logs/scope-$T.err; echo "rc=$?"; tail -3 $S/logs/scope-$T.err
echo "## yaml"; python3 -c 'import yaml;yaml.safe_load(open(".github/workflows/merit-qa.yml"))'; echo "rc=$?"
if [ "$1" = all ]; then set -- $(ls tests/v2/*/e2e.mjs | xargs -n1 dirname | xargs -n1 basename); fi
for sc in "$@"; do echo "## e2e $sc"; R11_BROWSER=chromium NODE_PATH=$S/node_modules timeout 420 node tests/v2/$sc/e2e.mjs > $S/logs/e2e-$sc-$T.log 2>&1; echo "rc=$?"; grep -m8 "^FAIL" $S/logs/e2e-$sc-$T.log | cut -c1-400; tail -3 $S/logs/e2e-$sc-$T.log; done
echo "## DONE"
} > $L 2>&1
# exit code is the verdict: 0 only when every step ran (## DONE), every rc is 0 and no FAIL line appeared
if grep -q '^## DONE' $L && ! grep -q 'rc=[1-9]' $L && ! grep -q '^FAIL' $L; then echo "GATE_PASS" >> $L; exit 0; fi
echo "GATE_FAIL" >> $L; exit 1
