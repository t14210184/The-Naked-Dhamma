# Review t252 — council-700 audit-07a fixes

Scope: only the four council-700 MINOR items from audit 07a
(`content/reviews/agy-audit-07a.md` §1). No `scripts/data/*`, no
`scripts/build-v2.mjs`, no other scene touched. No assertion or guard was
deleted, skipped, or loosened; assertions were only added (plus the two
new-copy wording assertions tied to finding 1). The frozen scene default
export (`invite`, `quotes`, `extras.points` snippets, `closing`) is
unchanged, so `s/council-700.html` needs no regeneration: every copy
change is in the view-only `text` export, which the build does not embed.

## Finding 1 — Framing clarity (MINOR, Fidelity) — CONFIRMED

- Confirmed: `content/scenes/council-700.scene.mjs` labelled readout rows
  `第1項`–`第10項` (`text.pointHeading`) over snippets sliced from the
  registry `support` summaries, so e.g. `第6項` showed `存鹽首項` /
  `兩指抄食先問` / `鹽薑共宿首問` and `第10項` recycled earlier phrases.
- Root cause: the 10 desk slots are a walkthrough order over three
  narrative summaries, but the heading presented them as ten numbered
  rules. The always-visible `diffNote` snippet already warns against
  forcing ten word-for-word modern rules; the row headings contradicted
  that framing.
- Change (labelling only, no new registry claims, snippet text untouched):
  - `text.pointHeading`: `第${n}項` → `第${n}步`
    (`content/scenes/council-700.scene.mjs:94`).
  - `text.readoutNote` now states the ten steps walk the three registry
    summaries in checking order and are not ten one-to-one modern rules,
    before the pre-existing "columns stay separate / drag equals button"
    sentences (`content/scenes/council-700.scene.mjs:97`). The sentence
    restates the existing registry `differences` warning in design copy;
    it deliberately avoids the literal `逐字對應` / `強拼` substrings so
    `scene.test.mjs`'s adaptation-text guards still hold.
  - Comment above `extras.points` updated to say "steps, not rules".
- Checks: `scene.test.mjs` constraints re-checked by inspection — new
  copy contains no forbidden points/money/reward wording, no Arabic
  digits, no `逐字對應`/`強拼`/`完全相同`, no added names. E2E readout
  test now asserts each row heading equals `text.pointHeading(...)`
  (step wording), asserts `第N項` is absent, and asserts the readout
  note text is shown (whitespace-normalised).

## Finding 2 — Pointer drag robustness (MINOR, Interaction) — CONFIRMED

- Confirmed: in `runtime/stages/council-700.view.mjs` the drag
  `pointermove`/`pointerup` listeners were attached only to the token
  group `gx` and `art.svg`, not `window`. `beginDrag` swallowed
  `setPointerCapture` failures, so with capture unavailable and the
  pointer released outside the svg, `endDrag` never ran and `dragging`
  stayed `true` (token placement and new drags `beginDrag`-guard dead).
  Additionally `gx`'s `lostpointercapture` called `endDrag(ev, true)`
  unconditionally, and `art.svg` had no `lostpointercapture` handler.
- Root cause: the drag relied entirely on capture succeeding; there was
  no window-level tracking and no mid-press capture-loss guard.
- Change (following the `vinaya-money.view.mjs` pattern):
  - `beginDrag` records `dragPointerId` and calls
    `attachDragListeners()`, which attaches `pointermove` /
    `pointerup` / `pointercancel` on `win` for the live drag only;
    they are removed in `endDrag` and in `dispose`
    (`runtime/stages/council-700.view.mjs:347-354,401-407`).
  - New `onLostPointerCapture`: ignored unless it matches the drag
    pointer, and ignored while `ev.buttons` is pressed (capture loss
    alone is not a release; window tracking still owns the drag);
    otherwise it cancels the drag (`:339-343`). Wired on both `gx` and
    `art.svg` (svg handler added).
  - Existing `gx`/`art.svg` `pointermove`/`pointerup`/`pointercancel`
    handlers now filter through `samePointer(ev)`, so a second pointer
    cannot move or end the first drag; events with no numeric
    `pointerId` are treated as the drag pointer (synthetic-event
    tolerance, same as before). No pre-existing handler was removed.
- Checks: two e2e tests added in the drag group —
  (a) `setPointerCapture` forced to throw, release outside the stage:
  step unchanged, missed-drop caption shown, and a fresh drag then
  checks a point (proves `dragging` was cleared);
  (b) synthetic mid-press `lostpointercapture` with `buttons: 1` and
  the captured real `pointerId`: drag survives and the table drop
  still checks the point. Both fail against the pre-fix code paths
  described above. Existing drag-to-table / drop-on-sky tests unchanged.

## Finding 3 — Missing dark-theme e2e coverage (MINOR, Test coverage) — CONFIRMED

- Confirmed: `tests/v2/council-700/e2e.mjs` had no dark-theme /
  theme-contrast group, unlike the sibling scenes named in the audit.
- Root cause: the harness inline styles define only light variables and
  the suite never loaded `runtime/ui/v2.css` nor set
  `html[data-theme="dark"]`, so dark variables (`--muted #cdbfa9` on
  `--surface #26201a`, `--note #33291d`, idle-button colours) were never
  exercised in a browser.
- Change: added a `dark-theme` group (widths 320 and 1440) that loads
  `/runtime/ui/v2.css`, then for both `light` and `dark` sets
  `data-theme`, resets, and asserts ≥ 4.5:1 for every text-bearing
  element in `.council700` at start / one-step / closing states, with
  overflow checks. It also asserts the audit-named targets explicitly:
  `button[data-idle="true"]` (retry at start, check-next at closing)
  and `.council700-always p` (both always-visible blocks), each
  ≥ 4.5:1 with minimum counts. Contrast ratios were pre-checked against
  the audit's computed values (e.g. muted-on-surface 9.07:1 light /
  8.92:1 dark) so the new assertions are expected to pass against the
  current CSS; no style change was needed or made.
- Checks: NOT_RUN in this environment (see below); the helper is the
  same effective-background/luminance computation used by
  `vinaya-money`'s theme-contrast group, retargeted at `.council700`.

## Finding 4 — Harness passes comfort as bare boolean (MINOR, Test harness contract) — CONFIRMED

- Confirmed: `tests/v2/council-700/harness/harness.mjs` passed
  `comfort: html.classList.contains("comfort")` — a boolean snapshot
  taken when `ctx()` ran — instead of the object contract in
  `runtime/core/comfort.mjs:28-36` / `runtime/core/lifecycle.mjs:92`.
  The view tolerated it only via its boolean fallback plus the
  `html.comfort` MutationObserver, masking the stale snapshot.
- Root cause: the harness stand-in did not mirror the real comfort
  service shape.
- Change: harness now defines
  `const comfort = { get on() { return html.classList.contains("comfort"); } }`,
  passes that object as `ctx.comfort`, and exposes it as
  `window.__h.comfort` (same pattern as the already-fixed
  `vinaya-ovada` / `vinaya-pavarana` harnesses).
- Checks: new e2e `harness-contract` group asserts
  `typeof __h.comfort === "object"`, that `comfort.on` equals the live
  `html.comfort` class at mount, and that it follows both toggles of
  `#comfort-toggle` without a remount (on → true → false). Nothing in
  the view changed for this item.

## Files changed

- `content/scenes/council-700.scene.mjs` — step labelling + readout note
  (finding 1); registry snippets and frozen schema untouched.
- `runtime/stages/council-700.view.mjs` — window drag tracking,
  pointer-id filtering, guarded `lostpointercapture` on token + svg,
  `dispose` cleanup (finding 2).
- `tests/v2/council-700/harness/harness.mjs` — live comfort object
  (finding 4).
- `tests/v2/council-700/e2e.mjs` — framing assertions (1), drag
  robustness tests (2), `dark-theme` contrast group (3),
  `harness-contract` comfort assertions (4). Assertions only added.

## Checks run

- NOT_RUN: `node --test tests/v2/council-700/*.test.mjs` and
  `node tests/v2/council-700/e2e.mjs` were **not executed** — this
  environment exposes no shell/browser execution tool, so nothing here
  is claimed green from execution. Re-run before merge:
  `node --test tests/v2/council-700/*.test.mjs` and
  `node tests/v2/council-700/e2e.mjs` (Chromium).
- Static verification actually performed:
  - Each finding re-confirmed line-by-line against current code
    (scene `text.pointHeading`/`readoutNote`; view drag handlers at
    former lines 334–360; e2e had no dark group; harness boolean at
    former line 23). No finding was refuted.
  - Edited regions re-read for brace balance and handler wiring;
    `dispose` removes the new window drag listeners, so the existing
    TRACK-based dispose test's listener accounting is unaffected
    (window drag listeners exist only while a drag is live).
  - New copy checked against every `scene.test.mjs` adaptation guard
    (forbidden terms, digits, forced-correspondence phrases, names).
  - Dark/light contrast expectations cross-checked from the exact
    variables in `runtime/ui/v2.css` and `council-700.style.mjs`
    against the audit's computed ratios before adding ≥ 4.5:1 asserts.
  - Drag tests designed to fail pre-fix: (a) needs the window
    `pointerup` after a forced capture failure outside the svg;
    (b) needs the `ev.buttons` guard — pre-fix `gx`
    `lostpointercapture` cancelled unconditionally.
