#!/bin/bash
# R11 autopilot v2.3. usage: autopilot.sh <queue.tsv>
# rows: ticket<TAB>gate-scenes<TAB>allowed globs (space-separated)<TAB>expected files (space-separated, optional)
# Per ticket, up to 3 rounds: dispatch (45 min cap) -> delivery checks -> scoped gate (40 min cap).
# Delivery checks run BEFORE any gate: globs well-formed, guard allowed, model verified (opencode/muse-ember-1.1-free),
# base SHA recorded, worktree changed by the engine, every expected file changed, no empty file, all paths allowed.
# A ticket with no delivery, GUARD_DENY, or MODEL_UNVERIFIED is never gated or reported complete.
# Bounded rework: GATEFAIL in round 1-2 re-dispatches with the current diff as base.patch and the gate log tail.
# Verdicts: muse/verdicts.tsv. Escalations: muse/escalations.tsv. Never commits product code, never merges.
# v2.3: up to MUSE_PARALLEL (default 4) concurrent Muse dispatches; gate.sh serialized via gate.lock to avoid
# Chromium/unit CPU thrash on 2-vCPU cloud VMs.
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; cd $S
MUSE_PARALLEL=${MUSE_PARALLEL:-4}
run() {
  T0=$1; SC=$2; A=$3; E=$4; T=$T0; [ "$SC" = "-" ] && SC=""
  case "$A" in *,*) printf "%s\t%s\tBADTICKET:comma-in-globs\n" $T0 "$(date -u +%FT%TZ)" >> muse/verdicts.tsv; return;; esac
  for r in 1 2 3; do
    timeout 2700 bash muse/dispatch.sh $T $A > muse/$T/dispatch.log 2>&1; drc=$?
    W=$S/wt-$T; D=muse/$T
    if grep -q '^GUARD_DENY ' $D/out.txt 2>/dev/null; then
      v="GUARD_DENY:$(grep -m1 '^GUARD_DENY ' $D/out.txt | cut -d' ' -f2- | cut -c1-120)"
      printf "%s\t%s\tbase=%s\tround=%s\tdispatch_rc=%s\tfiles=0\t%s\n" "$T" "$(date -u +%FT%TZ)" "-" $r "$drc" "$v" >> muse/verdicts.tsv
      break
    fi
    if grep -q '^MODEL_UNVERIFIED ' $D/out.txt 2>/dev/null; then
      v="MODEL_UNVERIFIED:$(grep -m1 '^MODEL_UNVERIFIED ' $D/out.txt | cut -d' ' -f2- | cut -c1-120)"
      printf "%s\t%s\tbase=%s\tround=%s\tdispatch_rc=%s\tfiles=0\t%s\n" "$T" "$(date -u +%FT%TZ)" "$(cut -c1-12 $D/base.sha 2>/dev/null)" $r "$drc" "$v" >> muse/verdicts.tsv
      break
    fi
    post=$(cd $W && git add -A -N . && git diff | sha1sum)
    ch=$(git -C $W status --porcelain -uall | sed -E 's/^.. //; s/.* -> //')  # renames: take the new path
    bad=""; for f in $ch; do ok=0; for a in $A; do case "$f" in $a) ok=1;; esac; done; [ $ok = 0 ] && bad="$bad $f"; done
    miss=""; for f in $E; do { echo "$ch" | grep -qx "$f" && [ -f "$W/$f" ]; } || miss="$miss $f"; done  # changed AND exists (a deletion is not a delivery)
    empty=""; for f in $ch; do [ -f "$W/$f" ] && [ ! -s "$W/$f" ] && empty="$empty $f"; done
    if [ ! -s $D/base.sha ]; then v="NODELIVERY:no-base-sha"
    elif [ "$post" = "$(cat $D/pre.sha 2>/dev/null)" ] || [ -z "$ch" ]; then v="NODELIVERY:engine-wrote-nothing"
    elif [ -n "$bad" ]; then v="OUTOFSCOPE:$bad"
    elif [ -n "$miss" ]; then v="NODELIVERY:expected-missing:$miss"
    elif [ -n "$empty" ]; then v="NODELIVERY:empty-file:$empty"
    else flock -w 2400 $S/gate.lock timeout 2400 bash gate.sh $W $T $SC > /dev/null 2>&1; grc=$?
      L=logs/gate-$T.log
      if [ $grc = 0 ] && grep -q '## DONE' $L && ! grep -q 'rc=[1-9]' $L && ! grep -q FAIL $L; then v="PASS"; else v="GATEFAIL:$(grep -m1 -e FAIL -e 'rc=[1-9]' $L | cut -c1-160)"; fi
    fi
    printf "%s\t%s\tbase=%s\tround=%s\tdispatch_rc=%s\tfiles=%s\t%s\n" "$T" "$(date -u +%FT%TZ)" "$(cut -c1-12 $D/base.sha 2>/dev/null)" $r "$drc" "$(echo $ch | wc -w)" "$v" >> muse/verdicts.tsv
    case "$v" in GATEFAIL*) ;; *) break;; esac
    [ $r = 3 ] && break
    N=${T0}r$r; mkdir -p muse/$N; { [ -s muse/$T0/orig ] && cat muse/$T0/orig || echo $T0; } > muse/$N/orig; (cd $W && git add -A && git diff --cached HEAD) > muse/$N/base.patch
    { cat muse/$T0/prompt.txt; printf '\n\nREPAIR ROUND %s: your previous work is already applied in this worktree. The quality gate failed. Fix the cause by editing files on disk. Do not weaken, skip or delete any existing test or assertion. Gate log tail:\n' $r; tail -40 logs/gate-$T.log | cut -c1-300
      for f in $(grep -o 'e2e-[a-z-]*-'$T'.log' logs/gate-$T.log 2>/dev/null); do :; done; } > muse/$N/prompt.txt
    T=$N
  done
  case "$v" in PASS) ;; *) printf "%s\t%s\t%s\n" $T0 "$(date -u +%FT%TZ)" "$v" >> muse/escalations.tsv;; esac
}
while IFS=$'\t' read -r T SC A E; do
  [ -z "$T" ] && continue; [ "${T:0:1}" = "#" ] && continue
  mkdir -p muse/$T
  while [ $(jobs -rp | wc -l) -ge $MUSE_PARALLEL ]; do sleep 30; done
  run $T "$SC" "$A" "$E" &
  sleep 5
done < "$1"
wait
echo "## ALLDONE $1 $(date -u +%FT%TZ)" >> muse/verdicts.tsv
# v2.1.1: no persistence push here. r11d.sh is the single integrator; it alone moves HEAD (common-base cycle).
