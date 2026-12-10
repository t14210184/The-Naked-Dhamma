#!/bin/bash
# R11 offline recovery drill. usage: drill.sh <ops-dir> [live-scratch to compare against]
# Rebuilds a supervisor scratch ONLY from the saved ops directory into a fresh mktemp dir, puts a stub `gh` and a stub
# `opencode` first on PATH (no network, no model quota), and checks: restore, AGY dispatch path, Muse patch recovery,
# CI API failure / incomplete data / red / green, quota pause, original-identity requeue, single integrator, container stop.
set -u
O=$(cd "$1" && pwd); LIVE=${2:-}; D=$(mktemp -d); N=$D/s; B=$D/bin; FX=$D/fx; mkdir -p $B $FX
P=0; F=0; ok(){ echo "PASS $*"; P=$((P+1)); }; bad(){ echo "FAIL $*"; F=$((F+1)); }
t(){ d=$1; shift; if "$@" >/dev/null 2>&1; then ok "$d"; else bad "$d"; fi; }
e(){ d=$1; shift; if eval "$*" >/dev/null 2>&1; then ok "$d"; else bad "$d"; fi; }  # in-shell (sees sourced functions)
export CI_POLL=0 CI_MAXWAIT=0 CI_UNKNOWN_SLEEP=0 CI_RETRY=0
H=$(printf 'a%.0s' {1..40}); export DRILL_FX=$FX
cp $O/drill/gh-stub.py $B/gh; chmod +x $B/gh
printf '#!/bin/sh\necho "drill opencode stub: no model call" >&2\nexit 9\n' > $B/opencode; chmod +x $B/opencode
export PATH=$B:$PATH
echo "# R11 offline drill $(date -u +%FT%TZ)"; echo "ops dir: $O"; echo "fresh scratch: $N (mktemp)"; echo
# --- 1 restore from GitHub-saved files only
bash $O/restore.sh $O $N > $D/restore.log 2>&1; t "restore.sh rebuilds a scratch" test -f $N/r11d.sh
t "restore leaves r11d.stop (nothing auto-runs)" test -f $N/r11d.stop
for f in $N/*.sh $N/muse/*.sh; do bash -n $f || bad "syntax $(basename $f)"; done; ok "bash -n on every restored script"
t "no container path in restored scripts" bash -c "! grep -l '/tmp/claude-0' $N/*.sh $N/muse/*.sh"
t "agy-post Python reads SCRATCH from env (no literal '\$SCRATCH')" bash -c "grep -q 'os.environ\[\"SCRATCH\"\]' $N/agy-post.sh && ! grep -q \"S='\\\$SCRATCH'\" $N/agy-post.sh"
t "muse/oc1.sh dependency present" test -s $N/muse/oc1.sh
t "OpenCode lockfile present (rebuildable)" test -s $N/muse/oc/package-lock.json
t "autopilot no longer calls persist.sh" bash -c "! grep -q 'persist.sh' $N/autopilot.sh"
export SCRATCH=$N; cd $N
# --- 2 AGY dispatch path (stub gh): lock and post.json land in the drill scratch
printf '[{"title":"[AGY-TASK] drill x","body":"b"}]' > $D/t.json; : > $FX/open-issues
r=$(bash $N/agy-post.sh $D/t.json); echo "  agy-post -> $r"
t "agy-post posts through stub and writes the lock in the drill scratch" bash -c "grep -q \"posted \\['900'\\]\" <<<\"$r\" && test -f $N/agy-dispatch.lock"
r=$(GH_FAIL=1 bash $N/agy-post.sh $D/t.json); echo "  agy-post (API down) -> $r"
t "agy-post API failure: nothing posted" bash -c "grep -q ERR:api-failure <<<\"$r\" && [ \$(grep -c 'issues -f title' $FX/gh.log) = 1 ]"
printf '1\n2\n3\n' > $FX/open-issues; for i in 1 2 3; do echo '{"status":"PAUSED_QUOTA"}' > $FX/comments-$i; done
r=$(bash $N/agy-post.sh $D/t.json); echo "  agy-post (3 paused) -> $r"
t "three PAUSED_QUOTA tickets fill the AGY cap" grep -q 'cap reached' <<<"$r"
# --- 3 library functions
R11_LIB=1 source $N/r11d.sh 0
mkdir -p cycle; echo $H > cycle/base; date +%s > cycle/start
mkdir -p agy/queue.hold; mv agy/queue/*.json agy/queue.hold/ 2>/dev/null; printf '[{"title":"[AGY-TASK] scene drum","kind":"audit","paths":["s/drum.html"],"expected":["s/drum.html"],"prompt":"p"}]' > agy/queue/zz-drill.json
: > $FX/open-issues; agy_post
t "agy_post dispatch JSON: only gemini-4-hydrogen-high, effort high" bash -c "python3 -c 'import json,re,sys;b=json.load(open(\"agy/post.json\"))[0][\"body\"];d=json.loads(re.search(r\"\`\`\`json\n(.*?)\n\`\`\`\",b,re.S).group(1));s=d[\"subtasks\"];sys.exit(0 if all(x[\"model\"]==\"gemini-4-hydrogen-high\" and x[\"effort\"]==\"high\" for x in s) else 1)'"
t "agy_post records the issue in open.tsv/map.tsv" bash -c "grep -qx 901 agy/open.tsv && grep -q 'zz-drill.json' agy/map.tsv"
# quota / host pause
echo '{"status":"PAUSED_QUOTA"}' > $FX/comments-901; : > $FX/gh.log; agy_check
e "PAUSED_QUOTA: still open, slot held" 'grep -qx 901 agy/open.tsv && [ "$(agy_effective)" = 1 ]'
t "PAUSED_QUOTA: not closed, no failure ruling" bash -c "! grep -q 'PATCH' $FX/gh.log && ! grep -q '901' agy/rulings.tsv 2>/dev/null"
agy_check; e "PAUSED_QUOTA: one minor escalation, logged once" '[ "$(grep -c "901 PAUSED_QUOTA" agy/paused.log)" = 1 ]'
echo '{"status":"HOST_PAUSED"}' > $FX/comments-901; agy_check
t "HOST_PAUSED: slot held" bash -c "grep -qx 901 agy/open.tsv"
GH_FAIL=1 agy_check
t "API outage: ticket kept live, not failed" bash -c "grep -qx 901 agy/open.tsv"
# requeue once per ORIGINAL job
: > agy/requeued; agy_fail 901 OWNERSHIP_VIOLATION drill
t "first failure requeues the original job once" test -f agy/queue/r1-zz-drill.json
t "requeued title carries a single -r1" grep -q '"\[AGY-TASK\] scene drum-r1"' agy/queue/r1-zz-drill.json
mv agy/queue/r1-zz-drill.json agy/done/r1-zz-drill.json; printf '902\tr1-zz-drill.json\n' >> agy/map.tsv
agy_fail 902 NODELIVERY drill
t "failure of the r1 ticket is NOT requeued again" bash -c "! ls agy/queue/r1-r1-* agy/queue/r1-zz-drill.json 2>/dev/null"
t "requeue identity is the original job" grep -qx zz-drill.json agy/requeued
# Muse original ids
e "muse_orig strips rework suffixes only" '[ "$(muse_orig t305r2)" = t305 ] && [ "$(muse_orig ci7019d9ajhanaia)" = ci7019d9ajhana ] && [ "$(muse_orig ci7019d9aanatta)" = ci7019d9aanatta ]'
mkdir -p muse/x1r1; echo x1 > muse/x1r1/orig
e "muse_orig prefers the saved orig file" '[ "$(muse_orig x1r1)" = x1 ]'
# --- 4 Muse patch / ready / counters recovered byte-exact (against the live scratch when given)
if [ -n "$LIVE" ]; then m=0; c=0
  for p in $(cd $O/tickets && ls */patch.diff */base.patch 2>/dev/null); do c=$((c+1)); cmp -s $O/tickets/$p $LIVE/muse/$p && cmp -s $N/muse/$p $LIVE/muse/$p || { m=$((m+1)); echo "  mismatch $p"; }; done
  for p in $(cd $LIVE && ls ready/*.diff ready/*.meta ready/held/* ready/rejected/* 2>/dev/null); do c=$((c+1)); cmp -s $N/$p $LIVE/$p || { m=$((m+1)); echo "  mismatch $p"; }; done
  for p in $(cd $LIVE/muse && ls fixcount-* *.integ1 *.integ2 2>/dev/null); do c=$((c+1)); cmp -s $N/muse/$p $LIVE/muse/$p || { m=$((m+1)); echo "  mismatch $p"; }; done
  for q in $(cd $LIVE/muse/pending && ls); do c=$((c+1)); cmp -s $N/muse/pending/$q $LIVE/muse/pending/$q || { m=$((m+1)); echo "  mismatch pending/$q"; }
    for tk in $(cut -f1 $LIVE/muse/pending/$q); do [ -f $LIVE/muse/$tk/prompt.txt ] && { c=$((c+1)); [ -s $N/muse/$tk/prompt.txt ] || { m=$((m+1)); echo "  missing prompt $tk"; }; }; done; done
  echo "  compared $c files/tickets against the live scratch"; t "Muse patches, ready/, rework counters and queued tickets recovered ($c items)" test $m = 0
fi
t "every queued Muse ticket has its prompt after restore" bash -c "for q in muse/pending/*.tsv; do for tk in \$(cut -f1 \$q); do [ -s muse/\$tk/prompt.txt ] || exit 1; done; done"
# synthetic unintegrated work (independent of what happens to be queued today): sync -> restore -> byte-exact
mkdir -p muse/pending muse/zzq muse/zzqr1 muse/zzold ready/held logs
printf 'zzqr1\tdrill\n' > muse/pending/queue-99.tsv; echo zzq > muse/zzqr1/orig
for t in zzq zzqr1 zzold; do echo "prompt $t" > muse/$t/prompt.txt; head -c 4096 /dev/urandom | base64 > muse/$t/patch.diff; head -c 2048 /dev/urandom | base64 > muse/$t/base.patch; done
echo 3 > muse/fixcount-zzscene; head -c 3000 /dev/urandom | base64 > ready/zzr.diff; printf 'kind=muse\nticket=zzq\nscenes=zz\n' > ready/zzr.meta
head -c 900 /dev/urandom | base64 > ready/held/zzh.diff; printf 'kind=agy\nid=zzagy\n' > ready/held/zzh.meta
mkdir -p $D/w; ops_sync $D/w >/dev/null 2>&1; bash $D/w/content/ops/r11/restore.sh $D/w/content/ops/r11 $D/s2 >/dev/null 2>&1
m=0; for p in muse/zzq/patch.diff muse/zzq/base.patch muse/zzqr1/patch.diff muse/zzqr1/base.patch muse/zzqr1/orig muse/fixcount-zzscene \
  muse/pending/queue-99.tsv ready/zzr.diff ready/zzr.meta ready/held/zzh.diff ready/held/zzh.meta; do cmp -s $p $D/s2/$p || { m=$((m+1)); echo "  lost $p"; }; done
t "unintegrated Muse patches (queued + rework r1), ready/, held/, counters survive sync->restore byte-exact" test $m = 0
t "integrated/old ticket patch is not re-persisted (it lives in git); prompt kept" bash -c "[ ! -f $D/s2/muse/zzold/patch.diff ] && [ -s $D/s2/muse/zzold/prompt.txt ]"
t "ops mirror has no stale top-level files" bash -c "[ -z \"\$(ls $D/w/content/ops/r11/*.tsv 2>/dev/null)\" ] && [ ! -f $D/w/content/ops/r11/dispatch.sh ]"
rm -rf --one-file-system $D/w $D/s2 muse/zzq muse/zzqr1 muse/zzold muse/pending/queue-99.tsv muse/fixcount-zzscene ready/zzr.* ready/held/zzh.*
# --- 5 CI verdicts (stub API)
run(){ printf '{"workflow_runs":[{"id":77,"head_sha":"%s","event":"pull_request","run_number":5,"run_attempt":%s,"pull_requests":[{"number":10}]}]}' $H ${1:-1} > $FX/runs.json; }
jobs(){ python3 - "$@" > $FX/jobs.json <<'PY'
import json,sys
E=["browser-check"]+["history-browser (%s, %d)"%(e,b) for e in ("chromium","webkit") for b in range(4)]
mode=sys.argv[1]; J=[]
for i,n in enumerate(E):
  if mode=="eight" and i==8: continue
  c="failure" if (mode in ("red","rerun") and i==5) else "success"
  J.append({"id":1000+i,"name":n,"status":"completed","conclusion":c})
if mode=="rerun": J.append({"id":2005,"name":E[5],"status":"completed","conclusion":"success"})
print(json.dumps({"jobs":J}))
PY
}
cc(){ CI_POLL=0 CI_MAXWAIT=0 bash $N/ci-chain.sh $H drill; }
r=$(GH_FAIL=1 cc); echo "  $r"; t "CI API failure -> CI_UNKNOWN" grep -q "^CI_UNKNOWN $H .*api-failure" <<<"$r"
rm -f $FX/runs.json; r=$(cc); echo "  $r"; t "CI no pull_request run -> CI_UNKNOWN" grep -q "^CI_UNKNOWN" <<<"$r"
run; echo '{"jobs": [' > $FX/jobs.json; r=$(cc); echo "  $r"; t "CI truncated JSON -> CI_UNKNOWN" grep -q '^CI_UNKNOWN .*jobs-json' <<<"$r"
jobs eight; r=$(cc); echo "  $r"; t "CI 8 of 9 jobs (all success) -> CI_UNKNOWN, never green" grep -q '^CI_UNKNOWN .*missing:history-browser (webkit, 3)' <<<"$r"
jobs red; r=$(cc); echo "  $r"; t "CI one product job failed -> CI_RED" grep -q '^CI_RED .*1005:history-browser_(webkit,_0)=failure' <<<"$r"
jobs rerun; r=$(cc); echo "  $r"; t "CI rerun succeeded (latest job id per name) -> CI_GREEN 9/9" grep -q "^CI_GREEN $H run=77 9/9" <<<"$r"
jobs green; r=$(cc); echo "  $r"; t "CI nine success -> CI_GREEN" grep -q '^CI_GREEN' <<<"$r"
# supervisor ci(): UNKNOWN is its own outcome, and a red run whose failed jobs cannot be read is UNKNOWN
GH_FAIL=1 CI_UNKNOWN_MAX=1 CI_UNKNOWN_SLEEP=0 ci $H ci-drill; rc=$?; t "r11d ci(): API outage -> rc 2 (UNKNOWN), not green" test $rc = 2
jobs red; rm -f $FX/job-1005.tsv; ci $H ci-drill; rc=$?; t "r11d ci(): red but failed job unreadable -> rc 2 (UNKNOWN)" test $rc = 2
jobs green; ci $H ci-drill; rc=$?; t "r11d ci(): exact nine green -> rc 0" test $rc = 0
# --- 6 single integrator
r=$(env -u R11_INTEGRATOR bash $N/commit-push.sh $N/x $N/y); rc=$?
t "commit-push.sh refuses non-integrator callers (exit 7)" bash -c "[ $rc = 7 ] && grep -q ERR:not-integrator <<<'$r'"
# --- 7 container interruption: stale pid from a killed supervisor, stop file honoured, state untouched
cd $N; sleep 60 & k=$!; kill $k; wait $k 2>/dev/null; echo $k > r11d.pid
s0=$(cat muse/fixcount-* muse/pending/*.tsv ready/*.diff agy/open.tsv agy/requeued 2>/dev/null | sha256sum)
(cd $N && bash r11d.sh 1 > $D/run.out 2>&1); rc=$?
t "stale pid after container kill: supervisor starts, honours r11d.stop, exits 0" bash -c "[ $rc = 0 ] && grep -q 'stop requested' logs/r11d.log && [ ! -f r11d.pid ]"
s1=$(cat muse/fixcount-* muse/pending/*.tsv ready/*.diff agy/open.tsv agy/requeued 2>/dev/null | sha256sum)
t "state unchanged across the interrupted start" test "$s0" = "$s1"
sleep 60 & k=$!; echo $k > r11d.pid; r=$(bash r11d.sh 1 2>&1); kill $k
t "live pid: second supervisor refuses to start" grep -q 'already running' <<<"$r"
t "no real model call was attempted (stub opencode untouched)" bash -c "! grep -rq 'drill opencode stub' $D/*.out logs 2>/dev/null"
echo; echo "RESULT pass=$P fail=$F"; echo "gh calls (all stubbed, offline): $(wc -l < $FX/gh.log)"
rm -rf --one-file-system "$D" 2>/dev/null; [ $F = 0 ]
