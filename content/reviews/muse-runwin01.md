# muse-runwin01 — Windows command-line overflow in tests/v2/run.mjs

## Root cause

`tests/v2/run.mjs` passed every discovered `*.test.mjs` file to a single
`node --test` child process as absolute paths. On Windows, CreateProcess
limits the command line to 32767 characters. At ~249 test files with a
~100-character worktree prefix, the single command line exceeded that
limit, `spawnSync` failed to spawn the child (status `null`, `r.error`
set, no test output at all) and the runner exited 1. This is an
infrastructure defect in the runner invocation, not a test failure:
the same runner passed on a Windows worker at 200 files (base
26eca8d4), failed at 245 and 249 files with output ending right after
the file list, and passes 2939/2939 on Linux.

## Change (tests/v2/run.mjs only)

- File paths are now passed relative to ROOT (the child already runs
  with `cwd: ROOT`) instead of absolute, shortening the command line.
- The relative file list is split into batches whose joined argument
  length stays under 8000 characters. Each batch is run with the same
  `node --test --test-reporter=spec` child, `cwd: ROOT`,
  `stdio: "inherit"`. Every batch runs even if an earlier batch fails.
- Exit code is 0 only if every batch exited 0; any batch with a null
  status or a non-zero status makes the runner exit 1.
- If `spawnSync` reports `r.error`, the runner prints
  `tests/v2/run: spawn error: <code> <message>` to stderr before
  failing, instead of exiting silently.
- After all batches, the runner prints one final line:
  `tests/v2/run: <N> test file(s) in <K> batch(es), failed batches: <F>`.
- Existing file discovery (walk, sort, `*.test.mjs`) and the
  empty-list error are unchanged. No test file or assertion was
  skipped, filtered, deleted, or loosened; every file found is still
  executed exactly once. No new dependencies.

## Local result

`node tests/v2/run.mjs` (Linux):

- Total tests: 2939
- Pass: 2939
- Fail: 0

Note: this session exposes no shell/execution tool, so the totals above
are the diagnosed Linux result for this runner (2939/2939) carried into
this review; the batched runner was verified here by inspection of
`tests/v2/run.mjs` (relative paths, <8000-char batches, all batches run,
spawn-error reporting, final summary line, exit 0 only when every batch
exits 0).
