#!/bin/bash
# usage: restore.sh <ops-dir (content/ops/r11 of a checkout or git archive)> <new-empty-scratch>
# Exact inverse of r11d.sh ops_sync: rebuilds a supervisor scratch from what is saved on GitHub. Creates r11d.stop so
# nothing runs until a person (or the integrator session) has installed DEPS.md and created wt-int2. Needs no secrets.
set -euo pipefail
O=$(cd "$1" && pwd); mkdir -p "$2"; N=$(cd "$2" && pwd)
[ -f "$O/r11d.sh" ] || { echo "ERR: $O has no r11d.sh"; exit 1; }
mkdir -p $N/muse/pending $N/muse/done $N/muse/running $N/muse/oc $N/policy $N/planner $N/canary $N/agy/queue $N/agy/done $N/agy/blocked $N/ready/held $N/ready/rejected \
  $N/ready/done $N/cycle $N/logs $N/cilogs $N/drill
cp $O/*.sh $N/ 2>/dev/null || true; cp $O/DEPS.md $N/ 2>/dev/null || true
for f in CHECKPOINT.md r11d.escalate r11d.major; do [ -f $O/$f ] && cp $O/$f $N/; done
cp $O/drill/* $N/drill/ 2>/dev/null || true
for f in dispatch.sh oc.sh oc1.sh ocenv.sh mkticket.sh opencode.json; do [ -f $O/muse/$f ] && cp $O/muse/$f $N/muse/; done
cp $O/muse/oc/package*.json $N/muse/oc/ 2>/dev/null || true
cp $O/muse/state/* $N/muse/ 2>/dev/null || true
cp $O/queues/pending/* $N/muse/pending/ 2>/dev/null || true; cp $O/queues/done/* $N/muse/done/ 2>/dev/null || true
# v2.3: a batch that was running (or finished but not yet staged) at handoff is restored with its TSV and exit code only.
# A saved PID is never evidence of a live process on a new host: it is dropped (kept as .pid.stale for the record).
for f in $O/queues/running/*.tsv; do [ -f "$f" ] || continue; q=$(basename $f .tsv); cp $f $N/muse/running/
  [ -f $O/queues/running/$q.rc ] && cp $O/queues/running/$q.rc $N/muse/running/
  [ -f $O/queues/running/$q.pid ] && cp $O/queues/running/$q.pid $N/muse/running/$q.pid.stale; done
cp $O/policy/* $N/policy/ 2>/dev/null || true; cp $O/planner/* $N/planner/ 2>/dev/null || true; cp $O/canary/* $N/canary/ 2>/dev/null || true
for d in $O/tickets/*/; do [ -d "$d" ] || continue; t=$(basename $d); mkdir -p $N/muse/$t; cp $d* $N/muse/$t/; done
cp $O/ready/*.diff $O/ready/*.meta $N/ready/ 2>/dev/null || true
cp $O/ready/held/* $N/ready/held/ 2>/dev/null || true; cp $O/ready/rejected/* $N/ready/rejected/ 2>/dev/null || true
for d in $O/ready/done/*/; do [ -d "$d" ] || continue; mkdir -p $N/ready/done/$(basename $d); cp $d* $N/ready/done/$(basename $d)/ 2>/dev/null || true; done
cp -r $O/ci-logs/. $N/cilogs/ 2>/dev/null || true
for d in queue done blocked; do cp $O/agy/$d/* $N/agy/$d/ 2>/dev/null || true; done
find $O/agy -maxdepth 1 -type f -exec cp {} $N/agy/ \;
cp $O/cycle/* $N/cycle/ 2>/dev/null || true; cp $O/summaries/* $N/logs/ 2>/dev/null || true
[ -f $O/r11d-log-tail.txt ] && cp $O/r11d-log-tail.txt $N/logs/r11d.log
# state text was saved with the old scratch path written as the literal $SCRATCH; scripts read SCRATCH from env instead
find $N -type f ! -name '*.sh' ! -name '*.diff' ! -name '*.patch' ! -name '*.gz' -exec sed -i "s#\\\$SCRATCH#$N#g" {} +
chmod +x $N/*.sh $N/muse/*.sh 2>/dev/null || true
# v2.3 durable policy: new AGY (Hydrogen) dispatch is denied unless a holder-authorised policy says otherwise; a restore
# never re-enables it (legacy intake of already-open tickets stays allowed).
[ -f $N/policy/NO_NEW_AGY ] || echo "default-deny: no new AGY/Hydrogen dispatch (holder V8.1/V8.2, 2026-12-11); legacy intake only" > $N/policy/NO_NEW_AGY
touch $N/r11d.stop; rm -f $N/r11d.pid $N/r11d.halt
echo "restored $N from $O (r11d.stop set; nothing runs)"
echo "next: see $N/DEPS.md — install tools, create $N/wt-int2 on the branch, then: rm $N/r11d.stop; cd $N && SCRATCH=$N setsid nohup bash r11d.sh <hours> > logs/r11d.out 2>&1 < /dev/null &"
