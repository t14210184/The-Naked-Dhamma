# R11 v2.1.1 offline recovery drill: result

- Source: content/ops/r11 at pushed commit 879f30b684fa8ea5b39fcf86dcbaba1f9421e9f2, extracted with git archive into a fresh mktemp directory. Nothing was copied from the live container.
- Isolation: a stub `gh` (drill/gh-stub.py, fixtures only, 28 calls, no network) and a stub `opencode` (exit 9) come first on PATH. No model quota was used.
- Result: **44 pass / 0 fail**. Full lines are in receipt-879f30b.txt.

| Area | What the drill proves |
|---|---|
| Restore | restore.sh rebuilds a working scratch from GitHub files alone. `bash -n` passes on every script, no container path remains, r11d.stop is left in place, and muse/oc1.sh and the OpenCode lockfile are present. |
| AGY dispatch | agy-post Python reads `os.environ["SCRATCH"]`. The lock lands in the drill scratch. The dispatch JSON names only gemini-4-hydrogen-high with high effort. An API outage gives ERR:api-failure and posts nothing. |
| Quota and host pause | PAUSED_QUOTA and HOST_PAUSED keep their slot and stay open. The ticket is neither closed nor ruled failed, and one minor escalation is logged. During an API outage the ticket stays live. |
| Requeue identity | The original job is requeued once as r1-<file> with a single -r1. A failed r1 ticket is not requeued again. muse_orig maps rework names back to the original ticket. |
| Muse recovery | The current queue (40 items) matches the live scratch byte-exact. Synthetic unintegrated patches (queued and r1 rework), ready/, held/ and counters survive ops_sync → restore byte-exact. Integrated patches are not re-persisted. |
| CI | API failure, no PR run, truncated JSON and 8 of 9 jobs all give CI_UNKNOWN. One failure gives CI_RED. A rerun or all nine success gives CI_GREEN 9/9. r11d ci() returns 2 for UNKNOWN or an unreadable red, and 0 only for the exact nine. |
| Single integrator | commit-push.sh refuses callers without R11_INTEGRATOR (exit 7). autopilot does not call persist.sh. |
| Container interruption | A stale pid from a killed supervisor lets it start, honour r11d.stop and exit 0 with the pid removed and state unchanged. A live pid refuses a second supervisor. |
