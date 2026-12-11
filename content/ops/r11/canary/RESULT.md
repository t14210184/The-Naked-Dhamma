# Muse canary on Antigravity Remote Agent (2026-12-11T14:48Z) — PASS

- Host: Ubuntu 24.04 VM, 2 vCPU, 7.8 GiB RAM, 98 GB disk; systemd PID1; no crontab; uptime-scoped (not assumed permanent).
- Tools: node v22.23.5, python 3.12.16, git 2.56.1, gh 2.103.3 (authenticated by environment, never stored), flock/setsid/tmux present.
- Installed: `npm --prefix $S/muse/oc ci` -> opencode-ai 1.19.6 (npm skipped postinstall: run `cd $S/muse/oc/node_modules/opencode-ai && node postinstall.mjs`);
  playwright 1.57.0 + @axe-core/playwright 4.10.2 in $S/node_modules; `npx playwright install --with-deps chromium`; apt fonts-noto-cjk python3-pil python3-yaml.
- Pricing check (muse-guard.sh): Zen /zen/v1/models offers muse-ember-1.1-free; models.dev opencode cost input/output/cache_read = 0, not deprecated.
  NOTE muse-ember-1.0 (no -free) is PAID (0.1/0.5) — pin must stay exact.
- Canary: oc1.sh (env -i, isolated HOME, no keys, no auth.json) `run --print-logs`, edit allowed only canary.txt: rc=0, 9 s, file written exactly,
  log shows only providerID=opencode modelID=muse-ember-1.1-free (model-evidence.txt).
- Guard negative tests: dispatch after 2026-12-16 15:30 +08 -> DENY:dispatch-window-closed; infer at 15:59 -> DENY:inference-window-closed;
  price fixture input=0.1 -> DENY:nonzero-price; config pinned to muse-ember-1.0 -> DENY:config-not-pinned.
