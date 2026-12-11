#!/bin/bash
# muse-guard.sh v2.3 — fail-closed preconditions for ONE Muse (OpenCode) inference request.
# usage: muse-guard.sh dispatch|infer   -> prints "OK <seconds-left-until-inference-end>" (exit 0) or "DENY:<reason>" (exit 1)
#   dispatch: refuse at/after MUSE_DISPATCH_END (new tickets, reworks and retries all count as dispatch)
#   infer:    refuse at/after MUSE_INFER_END
# Both modes also require: the pinned model id is exactly opencode/muse-ember-1.1-free in the ticket config, the OpenCode
# Zen model list still offers it, and models.dev lists every price field of opencode/muse-ember-1.1-free as 0 and not
# deprecated. Anything unknown (network, JSON, missing field, non-zero price) -> DENY. No credentials are sent anywhere.
# Window (Asia/Taipei, holder's authorisation): defaults below; policy/muse-window.env may only make it EARLIER.
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; MODE=${1:-dispatch}; M=muse-ember-1.1-free
DEND=$(date -d '2026-12-16T15:30:00+08:00' +%s); IEND=$(date -d '2026-12-16T15:59:00+08:00' +%s)
if [ -f $S/policy/muse-window.env ]; then . $S/policy/muse-window.env
  [ -n "${MUSE_DISPATCH_END:-}" ] && { t=$(date -d "$MUSE_DISPATCH_END" +%s 2>/dev/null) || { echo "DENY:bad-window-file"; exit 1; }; [ $t -lt $DEND ] && DEND=$t; }
  [ -n "${MUSE_INFER_END:-}" ] && { t=$(date -d "$MUSE_INFER_END" +%s 2>/dev/null) || { echo "DENY:bad-window-file"; exit 1; }; [ $t -lt $IEND ] && IEND=$t; }
fi
[ -f $S/policy/MUSE_STOP ] && { echo "DENY:policy-MUSE_STOP"; exit 1; }
NOW=${MUSE_GUARD_NOW:-$(date +%s)}
[ $NOW -ge $IEND ] && { echo "DENY:inference-window-closed"; exit 1; }
[ "$MODE" = dispatch ] && [ $NOW -ge $DEND ] && { echo "DENY:dispatch-window-closed"; exit 1; }
CFG=${OCCFG:-$S/muse/opencode.json}
python3 - "$CFG" <<'PY' || { echo "DENY:config-not-pinned"; exit 1; }
import json,sys
c=json.load(open(sys.argv[1])); m="opencode/muse-ember-1.1-free"
ok=c.get("model")==m and c.get("small_model")==m and c.get("enabled_providers")==["opencode"]
sys.exit(0 if ok else 1)
PY
TMP=$(mktemp -d); trap 'rm -rf $TMP' EXIT
if [ -n "${MUSE_GUARD_FIXTURE_DIR:-}" ]; then cp $MUSE_GUARD_FIXTURE_DIR/zen.json $TMP/z.json; cp $MUSE_GUARD_FIXTURE_DIR/modelsdev.json $TMP/d.json
else curl -sf -m 20 -o $TMP/z.json https://opencode.ai/zen/v1/models || { echo "DENY:zen-unreachable"; exit 1; }
  curl -sf -m 40 -o $TMP/d.json https://models.dev/api.json || { echo "DENY:pricing-unreachable"; exit 1; }; fi
python3 -c '
import json,sys
m=sys.argv[1]
try:
  z=json.load(open(sys.argv[2])); d=json.load(open(sys.argv[3]))
except Exception: print("DENY:json"); sys.exit(1)
if m not in [x.get("id") for x in z.get("data",[])]: print("DENY:not-offered-by-zen"); sys.exit(1)
e=d.get("opencode",{}).get("models",{}).get(m)
if not e: print("DENY:no-pricing-entry"); sys.exit(1)
if e.get("status")=="deprecated": print("DENY:deprecated"); sys.exit(1)
c=e.get("cost")
if not isinstance(c,dict) or not c: print("DENY:cost-unknown"); sys.exit(1)
def zero(v):
  if isinstance(v,dict): return all(zero(x) for x in v.values())
  if isinstance(v,list): return all(zero(x) for x in v)
  if isinstance(v,(int,float)): return v==0
  return False
if not zero(c): print("DENY:nonzero-price"); sys.exit(1)
' "$M" $TMP/z.json $TMP/d.json || exit 1
echo "OK $((IEND-NOW))"
