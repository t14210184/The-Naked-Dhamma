# R11 supervisor: rebuildable tools and versions (no secrets)

Rebuild a scratch from GitHub: `bash content/ops/r11/restore.sh content/ops/r11 <new-scratch>`; then, with `S=<new-scratch>`:

| Tool | Version used | Rebuild |
|---|---|---|
| node | v22.23.5 | system |
| gh CLI | 2.89.0 | system; must be authenticated by the environment (never stored here) |
| python3 | 3.13.18 | system (stdlib only) |
| git | system | `git -C <repo> worktree add $S/wt-int2 feature/history-v2-evidence-museum` (detached at the live PR #10 HEAD is fine) |
| OpenCode (Muse) | opencode-ai 1.19.6 | `npm --prefix $S/muse/oc ci` (package.json + package-lock.json saved in muse/oc/) |
| Playwright | 1.57.0 | `npm --prefix $S install playwright@1.57.0 @axe-core/playwright@4.10.2` (used by gate.sh via NODE_PATH=$S/node_modules; Chromium is the pre-installed one) |
| flock | util-linux | system (commit-push.sh integrator lock) |

- `muse/home` is created empty; the free Muse model needs no key. `muse/ocenv.sh` and `muse/oc1.sh` start OpenCode with `env -i` and unset every Anthropic/OpenAI/Gemini/Google/GitHub token.
- `CA_BUNDLE` (optional) points at the proxy CA bundle; default `/root/.ccr/ca-bundle.crt`.
- `SCRATCH` defaults to the directory of each script; `r11d.sh` exports it and `R11_INTEGRATOR=1` (only it may move HEAD).
- AGY runs on the holder's own machine (Antigravity R3-A/R3-B1 watchdog): only `gemini-4-hydrogen-high`, effort high, no fallback, no paid mode. Nothing here starts AGY; tickets are GitHub issues.
- Offline check without any model quota: `bash drill/drill.sh <ops-dir>` (stub gh and stub opencode).
