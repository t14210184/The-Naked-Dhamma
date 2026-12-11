# Review: Precise Scan Exemption for Negated Claim Statement (`C11-002-R9-03` / `eightfold`)

- **Issue**: #42 (`[AGY-TASK] Precise scan exemption for negated claim statement (eightfold blocker)`)
- **Task ID**: `r11-agy-gate-20261210-08` (Slot `a`)
- **Base SHA**: `8c1aabb1238137b2f059e7693e7bcf9722be6521`

## Rule

Holder-delegated ruling (2026-12-10, same discipline as the `成就` story exemption):

1. Only exact copies (raw, HTML-escaped via `esc`, JSON-escaped as `scrubApparatus` does) of the scene's own `claim.statement` are scrubbed from the product-scan copy of rendered HTML (`<scene>.html (product)`).
2. Scrubbing occurs **only** if every occurrence of every `PRODUCT_FORBIDDEN` term inside `claim.statement` is immediately governed by one of the five statement negators (`並非`, `不是`, `不等於`, `不表示`, `沒有`) ending no more than 4 characters before the term, within the same clause (no `，`, `。`, `；`, `：`, `、` between negator and term), and no hidden/NFKC/zero-width `PRODUCT_FORBIDDEN` term remains after masking governed occurrences. Otherwise `scrubNegatedStatement` returns `html` unchanged.
3. `FORBIDDEN_TERMS`, `PRODUCT_FORBIDDEN`, `NEGATORS` and its existing caller (`checkMerged`), `scrubApparatus`, and `scrubRegistryStory` remain byte-identical. Partial copies of `claim.statement`, source files, stage/view files, and every other byte of the rendered page stay scanned.

## Changes (`file:line`)

- `scripts/build-v2.mjs:263-295` — Added `STATEMENT_NEGATORS`, `escRe`, and exported `scrubNegatedStatement(html, { claim } = {})`.
- `scripts/build-v2.mjs:504` — Applied `scrubNegatedStatement(...)` to the product-scan copy alongside `scrubApparatus` and `scrubRegistryStory`:
  `scanForbidden(scrubNegatedStatement(scrubApparatus(scrubRegistryStory(html, v), v), v), `${scene.id}.html (product)`, PRODUCT_FORBIDDEN);`
- `tests/v2/build/statement-exemption.test.mjs:1-103` — Added unit tests for `scrubNegatedStatement`.

## Tests (`tests/v2/build/statement-exemption.test.mjs`)

1. `(a)` `tests/v2/build/statement-exemption.test.mjs:30-46`: Verifies `C11-002-R9-03.statement` (`八正道的八支是兩早期傳承共同保留的修行框架，並非八種得分。`) passes the product scan after `scrubNegatedStatement` (including raw, HTML-escaped, and JSON-escaped exact copies).
2. `(b)` `tests/v2/build/statement-exemption.test.mjs:48-55`: Verifies an un-negated `得分` statement (`每支八種得分`) and a mixed statement with one negated and one un-negated `得分` still fail.
3. `(c)` `tests/v2/build/statement-exemption.test.mjs:57-59`: Verifies a negated statement plus `得分` elsewhere on the page (`<button>得分</button>`) still fails.
4. `(d)` `tests/v2/build/statement-exemption.test.mjs:61-65`: Verifies partial copies of the negated statement are never scrubbed and still fail.
5. `(e)` `tests/v2/build/statement-exemption.test.mjs:67-77`: Verifies a negator separated from the term by `，`, `。`, `；`, `：`, `、`, or `> 4` characters still fails, while a 4-character gap passes.
6. `(f)` `tests/v2/build/statement-exemption.test.mjs:79-86`: Verifies another claim's statement (both another negated statement in the page and using a different claim `C02-001-R9-01`) is not scrubbed.
7. `tests/v2/build/statement-exemption.test.mjs:88-103`: Verifies all five negators (`並非`, `不是`, `不等於`, `不表示`, `沒有`), rejects non-negating `NEGATORS` entries (`各自`, `兩本`, `另一個`), confirms `PRODUCT_FORBIDDEN` still enforces `得分`, and checks missing/empty `claim.statement` returns `html` unchanged.

## Checks Status

- `node --test tests/v2/build/statement-exemption.test.mjs`: **NOT_RUN** (shell commands disabled by dispatch policy in this agent environment).
- `node tests/v2/run.mjs`: **NOT_RUN** (shell commands disabled by dispatch policy in this agent environment).
- `node scripts/build-v2.mjs`: **NOT_RUN** (shell commands disabled by dispatch policy in this agent environment).
- Browser / E2E / human / real-device / screen-reader / audio checks: **NOT_RUN**.
