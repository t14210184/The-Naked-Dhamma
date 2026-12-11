# R11 v2.3 offline recovery & takeover drill: result

- Date: 2026-12-11T14:58Z (Antigravity Gemini 4 Neon HIGH takeover)
- Isolation: stub `gh` (`drill/gh-stub.py`, 28 stubbed calls, no network) and stub `opencode` (exit 9) first on PATH. Zero model quota used.
- Result: **68 pass / 0 fail**. Full lines in `receipt-v2.3.txt` (previous v2.1.1 receipt kept in `receipt-879f30b.txt`).

| Area | Verified in v2.3 |
|---|---|
| Restore & running queue | `restore.sh` restores `queues/running/q04.{tsv,rc}` byte-exact, drops saved `.pid` (`.pid.stale`), restores `policy/`, `planner/`, `canary/`, `ws.sh`, `muse-guard.sh`, and enforces default `policy/NO_NEW_AGY` + `r11d.stop`. |
| Dynamic workstream | `ws.sh` resolves Issue #11 + open PR #10; fails closed (`ERR:pr-not-open`) on closed/merged PR. |
| Durable `NO_NEW_AGY` | Blocks manual `agy-post.sh` (exit 8, 0 gh calls), `r11d agy_post`, `agy_audit`, `seed-audit`, `muse_rework` integ-cap, and `agy_fail` requeue; routes escalations to `planner/escalations.tsv`. Legacy intake preserved. |
| FIX aggregation & cap | 2 distinct + 1 duplicate `FIX friend:` lines -> 1 ticket, both findings preserved, `fixcount-friend` incremented once, second call idempotent. 3 `FIX quest:` lines at cap 3/3 -> no Muse ticket, no AGY fallback, `fixcount-quest` stays 3, all 3 findings preserved in `planner/unresolved-audit-<sha8>-quest.md`. |
| `muse_poll` PID safety | Missing `.pid`/`.rc` no longer hits `kill -0 0`; re-pends unfinished tickets once as `-resume`. |
| `muse-guard.sh` | Allows free pinned `opencode/muse-ember-1.1-free` before 2026-12-16 15:30 +08; denies dispatch at/after 15:30, infer at/after 15:59, nonzero price, deprecated status, and wrong model pin. |
| Legacy 44 invariants | Quota/host pause slot holding, API failure safety, single requeue per original job, Muse patch/ready/held sync->restore round-trip, exact 9-job CI/UNKNOWN/RED/GREEN, single integrator (`R11_INTEGRATOR`), stale/live PID checks all pass. |
