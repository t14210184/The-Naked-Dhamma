#!/bin/bash
# R11 offline recovery drill v2.3. usage: drill.sh <ops-dir> [live-scratch to compare against]
# Rebuilds a supervisor scratch ONLY from the saved ops directory into a fresh mktemp dir, puts a stub `gh` and a stub
# `opencode` first on PATH (no network, no model quota), and checks: restore (incl. running queues + stale PID drop),
# ws.sh dynamic ACTIVE_WORKSTREAM resolution, durable NO_NEW_AGY across all entry points, legacy AGY dispatch/pause/
# requeue/R3-A, aggregated & idempotent muse_fix_from_audit + cap->planner escalation, muse_poll without PID file,
# muse-guard.sh window/price/pin/deprecated DENY, Muse patch recovery, CI verdicts, single integrator, container stop.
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
echo "# R11 offline drill v2.3 $(date -u +%FT%TZ)"; echo "ops dir: $O"; echo "fresh scratch: $N (mktemp)"; echo
# --- 1 restore from GitHub-saved files only
bash $O/restore.sh $O $N > $D/restore.log 2>&1; t "restore.sh rebuilds a scratch" test -f $N/r11d.sh
t "restore leaves r11d.stop (nothing auto-runs)" test -f $N/r11d.stop
t "restore creates durable policy/NO_NEW_AGY by default" test -f $N/policy/NO_NEW_AGY
for f in $N/*.sh $N/muse/*.sh; do bash -n $f || bad "syntax $(basename $f)"; done; ok "bash -n on every restored script"
t "no container path in restored scripts" bash -c "! grep -l '/tmp/claude-0' $N/*.sh $N/muse/*.sh"
t "agy-post Python reads SCRATCH from env (no literal '\$SCRATCH')" bash -c "grep -q 'os.environ\[\"SCRATCH\"\]' $N/agy-post.sh && ! grep -q \"S='\\\$SCRATCH'\" $N/agy-post.sh"
t "muse/oc1.sh dependency present" test -s $N/muse/oc1.sh
t "OpenCode lockfile present (rebuildable)" test -s $N/muse/oc/package-lock.json
t "autopilot no longer calls persist.sh" bash -c "! grep -q 'persist.sh' $N/autopilot.sh"
t "ws.sh and muse-guard.sh restored" bash -c "test -x $N/ws.sh && test -x $N/muse-guard.sh"
if [ -f $O/queues/running/q04.tsv ]; then
  t "restore.sh restores queues/running/q04.tsv and q04.rc" bash -c "cmp -s $O/queues/running/q04.tsv $N/muse/running/q04.tsv && cmp -s $O/queues/running/q04.rc $N/muse/running/q04.rc"
  t "restore.sh drops saved q04.pid (never trusts stale PID)" test ! -f $N/muse/running/q04.pid
fi
export SCRATCH=$N; cd $N
# --- 1b ws.sh dynamic ACTIVE_WORKSTREAM resolution (positive + negative)
cat > $FX/issue-11 <<'EOF'
<!-- ACTIVE_WORKSTREAM_BEGIN -->
```json
{"schema":1,"repository":"t14210184/The-Naked-Dhamma","active":{"pr":10,"head_ref":"feature/history-v2-evidence-museum","base_ref":"main","profile":"history-r8"},"previous":null}
```
<!-- ACTIVE_WORKSTREAM_END -->
EOF
printf 'open\tfeature/history-v2-evidence-museum\tmain\tt14210184/The-Naked-Dhamma\tt14210184/The-Naked-Dhamma\t%s\tfalse\n' $H > $FX/pull-10
r=$(bash $N/ws.sh); t "ws.sh resolves Issue #11 + open PR #10" grep -q "^PR=10 BRANCH=feature/history-v2-evidence-museum BASE=main HEAD=$H$" <<<"$r"
printf 'closed\tfeature/history-v2-evidence-museum\tmain\tt14210184/The-Naked-Dhamma\tt14210184/The-Naked-Dhamma\t%s\ttrue\n' $H > $FX/pull-10
r=$(bash $N/ws.sh); rc=$?; t "ws.sh rejects closed/merged PR (fail closed)" bash -c "[ $rc = 1 ] && grep -q '^ERR:pr-not-open' <<<'$r'"
printf 'open\tfeature/history-v2-evidence-museum\tmain\tt14210184/The-Naked-Dhamma\tt14210184/The-Naked-Dhamma\t%s\tfalse\n' $H > $FX/pull-10
bash $N/ws.sh >/dev/null
# --- 1c NO_NEW_AGY blocks ALL new AGY entry points (manual agy-post, agy_post, agy_audit/seed-audit, agy_fail requeue, muse_rework integ-cap)
printf '[{"title":"[AGY-TASK] drill x","body":"b"}]' > $D/t.json; : > $FX/open-issues; : > $FX/gh.log
r=$(bash $N/agy-post.sh $D/t.json); rc=$?
t "NO_NEW_AGY: manual agy-post.sh refused (exit 8, 0 gh calls)" bash -c "[ $rc = 8 ] && grep -q '^ERR:no-new-agy' <<<'$r' && [ ! -s $FX/gh.log ]"
R11_LIB=1 source $N/r11d.sh 0
mkdir -p cycle agy/queue.hold; echo $H > cycle/base; date +%s > cycle/start
mv agy/queue/*.json agy/queue.hold/ 2>/dev/null || true
printf '[{"title":"[AGY-TASK] scene drum","kind":"audit","paths":["content/reviews/x.md"],"expected":["content/reviews/x.md"],"prompt":"p"}]' > agy/queue/zz-blocked.json
agy_post
t "NO_NEW_AGY: r11d agy_post posts nothing even with queued json" bash -c "[ ! -s $FX/gh.log ] && test -f agy/queue/zz-blocked.json"
rm -f agy/queue/zz-blocked.json
agy_audit $H "fruit intention"
t "NO_NEW_AGY: agy_audit queues no AGY json, writes planner escalation" bash -c "! ls agy/queue/*.json 2>/dev/null && grep -q 'audit-needed' planner/escalations.tsv"
bash $N/r11d.sh 0 seed-audit $H "fruit" >/dev/null 2>&1
t "NO_NEW_AGY: seed-audit CLI entry point queues no AGY json" bash -c "! ls agy/queue/*.json 2>/dev/null"
mkdir -p muse/zzcap; echo "prompt" > muse/zzcap/prompt.txt; touch muse/zzcap.integ1 muse/zzcap.integ2
muse_rework zzcap fruit "assets/v2/fruit/*" "content/reviews/muse-zzcap.md" nonexistent
t "NO_NEW_AGY: muse_rework at integ cap escalates to planner (no AGY diag json)" bash -c "! ls agy/queue/diag-*.json 2>/dev/null && grep -q 'muse-integ-cap' planner/escalations.tsv"
rm -rf muse/zzcap muse/zzcap.integ1 muse/zzcap.integ2
cp agy/done/audit-aa192cb5.json agy/done/zz-no-requeue.json 2>/dev/null || printf '[{"title":"[AGY-TASK] legacy","kind":"audit","paths":["content/reviews/x.md"],"expected":["content/reviews/x.md"],"prompt":"p"}]' > agy/done/zz-no-requeue.json
printf '998\tzz-no-requeue.json\n' >> agy/map.tsv
agy_fail 998 FAILED drill
t "NO_NEW_AGY: agy_fail closes legacy issue but does NOT requeue" bash -c "! ls agy/queue/r1-* 2>/dev/null && grep -q 'agy-failed-no-requeue' planner/escalations.tsv"
rm -f agy/done/zz-no-requeue.json
# --- 2 legacy AGY dispatch path (temporarily disable NO_NEW_AGY inside isolated drill sandbox to verify legacy invariants)
mv $N/policy/NO_NEW_AGY $D/NO_NEW_AGY.bak; : > $FX/gh.log
r=$(bash $N/agy-post.sh $D/t.json); echo "  agy-post (legacy mode) -> $r"
t "agy-post posts through stub and writes the lock in the drill scratch" bash -c "grep -q \"posted \\['900'\\]\" <<<\"$r\" && test -f $N/agy-dispatch.lock"
r=$(GH_FAIL=1 bash $N/agy-post.sh $D/t.json); echo "  agy-post (API down) -> $r"
t "agy-post API failure: nothing posted" bash -c "grep -q ERR:api-failure <<<\"$r\" && [ \$(grep -c 'issues -f title' $FX/gh.log) = 1 ]"
printf '1\n2\n3\n' > $FX/open-issues; for i in 1 2 3; do echo '{"status":"PAUSED_QUOTA"}' > $FX/comments-$i; done
r=$(bash $N/agy-post.sh $D/t.json); echo "  agy-post (3 paused) -> $r"
t "three PAUSED_QUOTA tickets fill the AGY cap" grep -q 'cap reached' <<<"$r"
# --- 3 library functions (legacy AGY pause & requeue identity; isolate restored open.tsv)
cp agy/open.tsv $D/open.tsv.bak 2>/dev/null || : > $D/open.tsv.bak; : > agy/open.tsv
printf '[{"title":"[AGY-TASK] scene drum","kind":"audit","paths":["s/drum.html"],"expected":["s/drum.html"],"prompt":"p"}]' > agy/queue/zz-drill.json
: > $FX/open-issues; agy_post
t "agy_post dispatch JSON: only gemini-4-hydrogen-high, effort high" bash -c "python3 -c 'import json,re,sys;b=json.load(open(\"agy/post.json\"))[0][\"body\"];d=json.loads(re.search(r\"\`\`\`json\n(.*?)\n\`\`\`\",b,re.S).group(1));s=d[\"subtasks\"];sys.exit(0 if all(x[\"model\"]==\"gemini-4-hydrogen-high\" and x[\"effort\"]==\"high\" for x in s) else 1)'"
t "agy_post records the issue in open.tsv/map.tsv" bash -c "grep -qx 901 agy/open.tsv && grep -q 'zz-drill.json' agy/map.tsv"
echo '{"status":"PAUSED_QUOTA"}' > $FX/comments-901; : > $FX/gh.log; agy_check
e "PAUSED_QUOTA: still open, slot held" 'grep -qx 901 agy/open.tsv && [ "$(agy_effective)" = 1 ]'
t "PAUSED_QUOTA: not closed, no failure ruling" bash -c "! grep -q 'PATCH' $FX/gh.log && ! grep -q '901' agy/rulings.tsv 2>/dev/null"
agy_check; e "PAUSED_QUOTA: one minor escalation, logged once" '[ "$(grep -c "901 PAUSED_QUOTA" agy/paused.log)" = 1 ]'
echo '{"status":"HOST_PAUSED"}' > $FX/comments-901; agy_check
t "HOST_PAUSED: slot held" bash -c "grep -qx 901 agy/open.tsv"
GH_FAIL=1 agy_check
t "API outage: ticket kept live, not failed" bash -c "grep -qx 901 agy/open.tsv"
: > agy/requeued; agy_fail 901 OWNERSHIP_VIOLATION drill
t "first failure requeues the original job once" test -f agy/queue/r1-zz-drill.json
t "requeued title carries a single -r1" grep -q '"\[AGY-TASK\] scene drum-r1"' agy/queue/r1-zz-drill.json
mv agy/queue/r1-zz-drill.json agy/done/r1-zz-drill.json; printf '902\tr1-zz-drill.json\n' >> agy/map.tsv
agy_fail 902 NODELIVERY drill
t "failure of the r1 ticket is NOT requeued again" bash -c "! ls agy/queue/r1-r1-* agy/queue/r1-zz-drill.json 2>/dev/null"
t "requeue identity is the original job" grep -qx zz-drill.json agy/requeued
# Restore NO_NEW_AGY and restored open.tsv immediately
mv $D/NO_NEW_AGY.bak $N/policy/NO_NEW_AGY; mv $D/open.tsv.bak agy/open.tsv
# --- 3b FIX aggregation, deduplication, idempotency, and quest cap=3 -> planner escalation
mkdir -p $N/wt-int2/content/scenes
: > $N/wt-int2/content/scenes/friend.scene.mjs; : > $N/wt-int2/content/scenes/quest.scene.mjs
rm -f muse/fixcount-friend muse/pending/fx-12345678.tsv planner/unresolved-audit-12345678-quest.md; rm -rf muse/fx12345678friend muse/fx12345678quest
echo 3 > muse/fixcount-quest
cat > $D/audit-test.md <<'EOF'
FIX friend: Update calm() to read ctx.comfort.
FIX friend: Bind active drag pointer listeners on window.
FIX friend: Update calm() to read ctx.comfort.
FIX quest: Pass comfort as an object in harness.
FIX quest: Use dark-earth stroke for .q-stop-ring.
FIX quest: Connect deer front leg to body ellipse.
EOF
muse_fix_from_audit $D/audit-test.md 12345678
t "FIX aggregation: 2 distinct + 1 dup friend findings -> 1 queue row, both findings in prompt" bash -c "[ \$(grep -c '^fx12345678friend	' muse/pending/fx-12345678.tsv) = 1 ] && grep -q 'ctx.comfort' muse/fx12345678friend/prompt.txt && grep -q 'listeners on window' muse/fx12345678friend/prompt.txt && grep -q 'ALL 2 independent audit' muse/fx12345678friend/prompt.txt"
t "FIX aggregation: friend fixcount incremented ONCE (not per FIX line)" bash -c "[ \$(cat muse/fixcount-friend) = 1 ]"
muse_fix_from_audit $D/audit-test.md 12345678
t "FIX aggregation: second call is idempotent (fixcount stays 1, still 1 row)" bash -c "[ \$(cat muse/fixcount-friend) = 1 ] && [ \$(grep -c '^fx12345678friend	' muse/pending/fx-12345678.tsv) = 1 ]"
t "FIX cap: quest (already 3/3) gets NO Muse ticket, fixcount stays 3, all 3 findings preserved in planner/" bash -c "[ ! -d muse/fx12345678quest ] && [ \$(cat muse/fixcount-quest) = 3 ] && grep -q 'harness' planner/unresolved-audit-12345678-quest.md && grep -q 'dark-earth' planner/unresolved-audit-12345678-quest.md && grep -q 'deer front leg' planner/unresolved-audit-12345678-quest.md && grep -q 'audit-fix-cap' planner/escalations.tsv"
rm -f muse/fixcount-friend muse/pending/fx-12345678.tsv planner/unresolved-audit-12345678-quest.md; rm -rf muse/fx12345678friend $N/wt-int2
# --- 3c muse_poll without PID file (must NOT treat kill -0 0 as alive!; isolate restored q04)
mkdir -p $D/run.bak muse/running muse/pending muse/done
mv muse/running/* $D/run.bak/ 2>/dev/null || true
printf 'zznopid\tdrill\tassets/v2/drill/*\tcontent/reviews/muse-zznopid.md\n' > muse/running/zzq.tsv
muse_poll
t "muse_poll without .pid/.rc does not hang on kill -0 0; re-pends unfinished once" bash -c "test -f muse/pending/zzq-resume.tsv && test ! -f muse/running/zzq.tsv"
rm -f muse/pending/zzq-resume.tsv muse/done/zzq.tsv
mv $D/run.bak/* muse/running/ 2>/dev/null || true
# --- 3d muse-guard.sh offline negative tests (window, price, deprecated, pin)
mkdir -p $D/mgfx
cat > $D/mgfx/zen.json <<'EOF'
{"data":[{"id":"muse-ember-1.1-free"}]}
EOF
cat > $D/mgfx/modelsdev.json <<'EOF'
{"opencode":{"models":{"muse-ember-1.1-free":{"cost":{"input":0,"output":0,"cache_read":0},"status":null}}}}
EOF
r=$(MUSE_GUARD_FIXTURE_DIR=$D/mgfx MUSE_GUARD_NOW=$(date -d '2026-12-16T15:29:00+08:00' +%s) bash $N/muse-guard.sh dispatch)
t "muse-guard: before 12/16 15:30 +08 free pinned -> OK" grep -q '^OK ' <<<"$r"
r=$(MUSE_GUARD_FIXTURE_DIR=$D/mgfx MUSE_GUARD_NOW=$(date -d '2026-12-16T15:30:00+08:00' +%s) bash $N/muse-guard.sh dispatch)
t "muse-guard: at 12/16 15:30 +08 dispatch -> DENY:dispatch-window-closed" grep -q '^DENY:dispatch-window-closed' <<<"$r"
r=$(MUSE_GUARD_FIXTURE_DIR=$D/mgfx MUSE_GUARD_NOW=$(date -d '2026-12-16T15:59:00+08:00' +%s) bash $N/muse-guard.sh infer)
t "muse-guard: at 12/16 15:59 +08 infer -> DENY:inference-window-closed" grep -q '^DENY:inference-window-closed' <<<"$r"
cat > $D/mgfx/modelsdev.json <<'EOF'
{"opencode":{"models":{"muse-ember-1.1-free":{"cost":{"input":0.1,"output":0},"status":null}}}}
EOF
r=$(MUSE_GUARD_FIXTURE_DIR=$D/mgfx MUSE_GUARD_NOW=$(date -d '2026-12-11T15:00:00+08:00' +%s) bash $N/muse-guard.sh dispatch)
t "muse-guard: nonzero price -> DENY:nonzero-price" grep -q '^DENY:nonzero-price' <<<"$r"
cat > $D/mgfx/modelsdev.json <<'EOF'
{"opencode":{"models":{"muse-ember-1.1-free":{"cost":{"input":0,"output":0},"status":"deprecated"}}}}
EOF
r=$(MUSE_GUARD_FIXTURE_DIR=$D/mgfx MUSE_GUARD_NOW=$(date -d '2026-12-11T15:00:00+08:00' +%s) bash $N/muse-guard.sh dispatch)
t "muse-guard: deprecated model -> DENY:deprecated" grep -q '^DENY:deprecated' <<<"$r"
echo '{"model":"opencode/muse-ember-1.0","small_model":"opencode/muse-ember-1.0","enabled_providers":["opencode"]}' > $D/badoc.json
r=$(OCCFG=$D/badoc.json MUSE_GUARD_FIXTURE_DIR=$D/mgfx MUSE_GUARD_NOW=$(date -d '2026-12-11T15:00:00+08:00' +%s) bash $N/muse-guard.sh dispatch)
t "muse-guard: wrong model pin -> DENY:config-not-pinned" grep -q '^DENY:config-not-pinned' <<<"$r"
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
# synthetic unintegrated work + running queue + policy: sync -> restore -> byte-exact
mkdir -p muse/pending muse/running muse/zzq muse/zzqr1 muse/zzold ready/held logs policy planner
printf 'zzqr1\tdrill\n' > muse/pending/queue-99.tsv; echo zzq > muse/zzqr1/orig
printf 'zzq\tdrill\n' > muse/running/qrun.tsv; echo 0 > muse/running/qrun.rc; echo 99999 > muse/running/qrun.pid
for t in zzq zzqr1 zzold; do echo "prompt $t" > muse/$t/prompt.txt; head -c 4096 /dev/urandom | base64 > muse/$t/patch.diff; head -c 2048 /dev/urandom | base64 > muse/$t/base.patch; done
echo 3 > muse/fixcount-zzscene; head -c 3000 /dev/urandom | base64 > ready/zzr.diff; printf 'kind=muse\nticket=zzq\nscenes=zz\n' > ready/zzr.meta
head -c 900 /dev/urandom | base64 > ready/held/zzh.diff; printf 'kind=agy\nid=zzagy\n' > ready/held/zzh.meta
mkdir -p $D/w; ops_sync $D/w >/dev/null 2>&1; bash $D/w/content/ops/r11/restore.sh $D/w/content/ops/r11 $D/s2 >/dev/null 2>&1
m=0; for p in muse/zzq/patch.diff muse/zzq/base.patch muse/zzqr1/patch.diff muse/zzqr1/base.patch muse/zzqr1/orig muse/fixcount-zzscene \
  muse/pending/queue-99.tsv muse/running/qrun.tsv muse/running/qrun.rc policy/NO_NEW_AGY ready/zzr.diff ready/zzr.meta ready/held/zzh.diff ready/held/zzh.meta; do cmp -s $p $D/s2/$p || { m=$((m+1)); echo "  lost $p"; }; done
t "unintegrated Muse patches, running TSV/RC, policy/NO_NEW_AGY, ready/, held/, counters survive sync->restore byte-exact" test $m = 0
t "ops_sync->restore never carries a live .pid file into muse/running" test ! -f $D/s2/muse/running/qrun.pid
t "integrated/old ticket patch is not re-persisted (it lives in git); prompt kept" bash -c "[ ! -f $D/s2/muse/zzold/patch.diff ] && [ -s $D/s2/muse/zzold/prompt.txt ]"
t "ops mirror has no stale top-level files" bash -c "[ -z \"\$(ls $D/w/content/ops/r11/*.tsv 2>/dev/null)\" ] && [ ! -f $D/w/content/ops/r11/dispatch.sh ]"
rm -rf --one-file-system $D/w $D/s2 muse/zzq muse/zzqr1 muse/zzold muse/pending/queue-99.tsv muse/running/qrun.* muse/fixcount-zzscene ready/zzr.* ready/held/zzh.*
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
