# Muse t161 — dhamma-gift WebKit-only drag failure (`dragCard(uv-craving)`)

Scope respected: only `tests/v2/dhamma-gift/e2e.mjs`,
`tests/v2/dhamma-gift/harness/index.html`,
`runtime/stages/dhamma-gift.style.mjs`, and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, scene files, and all other scenes
untouched. Generated `s/dhamma-gift.html` not hand-edited and not regenerated
(see Checks: regeneration not needed).

Note on evidence: `webkit0.log` is not present in this worktree (`**/*.log`
finds none, same as noted in `content/reviews/muse-fix-07.md`). The diagnosis
below is from the failing symptom quoted in the task
(`dragCard(uv-craving)` guard failure on WebKit only, Chromium green), the
exact code at the former `tests/v2/dhamma-gift/e2e.mjs:100-132`, and the
already-accepted dependent/jhana fix for the identical symptom
(`content/reviews/muse-fix-07.md` §§2 + Repair round 1).

## Root cause

Same mechanism as dependent/jhana — a scroll-position artefact, not a product
defect and not a guard defect:

- Harness viewport height is 844; the fixed `#source-bar` is 61px tall
  (48px-min button + padding + border), so `barTop = 783`.
- `dragCard` positioned both endpoints with `scrollIntoViewIfNeeded()`, which
  scrolls the *minimum* amount. On WebKit that leaves the drop target's bottom
  flush with the viewport bottom (844). The board is ≥96px tall
  (`runtime/stages/dhamma-gift.style.mjs`: `.dhamma-gift-card`/`.dhamma-gift-board{min-height:96px}`
  on the board), so its centre lands at y ≈ 796 (844 − 96/2), i.e. at/under
  `barTop` (783) — a real pointer release there would hit the fixed bar, which
  is exactly what the guard refuses (`p.y < p.barTop`). This fires for
  `uv-craving` at both call sites (`e2e.mjs` main flow and reduced-motion,
  now lines 307 and 544), since both go through the same `dragCard`.
- Chromium passes because its minimal scroll honours `scroll-margin-bottom`
  (96px on buttons; was `4rem` = 72px on card/board), stopping the board's
  bottom well above the viewport bottom. WebKit's minimal scroll evidently
  does not honour `scroll-margin-bottom` here (bottom flush at 844 despite the
  margin), and no amount of margin fixes a scroll the engine ignores.
- A real user is not bound by minimal scroll: the page has ample content below
  the board (comparison rows, note, closing), so the user simply scrolls a
  little further until card and board are both visible above the bar. For
  `uv-craving` (bottom-right card, immediately above the board) that span is
  small, so a feasible scroll position satisfying the unchanged guard exists
  with wide margin; the guard still verifies both centres and hit-testing
  simultaneously and would still fail if it did not fit.

## Change (accepted dependent/jhana pattern, adapted to dhamma-gift selectors)

- `tests/v2/dhamma-gift/e2e.mjs:100-159`: new `scrollEndpointsAboveBar(page, cardSel, targetSel)`
  helper, byte-for-byte the accepted dependent logic with "board" wording:
  reads document coordinates of card top/centre and target centre/bottom once,
  picks from five preference tiers a scrollY interval that always keeps both
  centres inside the viewport and strictly above `barTop`, and scrolls there
  in ONE computed `window.scrollTo`. Tier 1 (board bottom ≤ `barTop−12`, card
  centre ≥12px from top, card top ≥0) is the smallest move satisfying it, so
  positions Chromium already produced are preserved; fallback tiers relax
  only the helper's own preferences, never the guard. If even tier 5
  (centres only) is infeasible, the helper leaves the scroll alone and the
  unchanged guard reports it. Unconditional — no browser check, no exemption.
- `tests/v2/dhamma-gift/e2e.mjs:166`: `dragCard` calls the helper (selectors
  `[data-act="place"][data-card="…"]` / `[data-act="board"]`, matching the
  guard's own centre selectors) after the existing two
  `scrollIntoViewIfNeeded()` calls, before measuring centres. Guard itself
  untouched (lines 184-193: centre inside viewport, `p.y < p.barTop`
  "at/under the fixed source bar top … a real drag could not land there",
  `elementFromPoint(centre)` hits the element itself), as are the
  drag-lift / drop-target / state-change assertions (lines 194-206).
- `tests/v2/dhamma-gift/e2e.mjs:328-330`: the narrow-width co-visibility test
  (`a card and the board are in the viewport together at narrow width`)
  applies the same helper after centring the card, before its unchanged
  assertions (lines 340-343: card/board in viewport,
  `board.bottom <= barTop + 0.5`, board centre hit-testable, card not under
  the board). Tier 1 is exactly that test's feasible region for `uv-craving`
  (card top ≥0, board bottom ≤ `barTop−12`, card above board in flow), so no
  assertion is loosened by the scroll.
- `runtime/stages/dhamma-gift.style.mjs:26`: card/board
  `scroll-margin-bottom` `4rem` (72px) → `120px`, so engines that honour
  scroll-margin stop well clear of the bar; header comment (lines 6-9)
  updated to state the WebKit minimal-scroll caveat, mirroring
  dependent/jhana. Buttons already carry 96px.
- `tests/v2/dhamma-gift/harness/index.html:9-12`: `scroll-padding-bottom: 96px`
  on `html` (above the bar's 61px / 69px-comfort height) and body bottom
  padding 120px → 160px, mirroring dependent/jhana harness, so any target —
  including the last one on the page — can always be scrolled fully above the
  fixed bar. (The board here is not last on the page, but this keeps the
  computed scroll reachable in comfort mode too, where the bar is taller.)

Nothing deleted, skipped, or loosened: no assertion or guard changed, no
`webkit`/`skip` strings introduced (grep over `tests/v2/dhamma-gift/**`
finds none), no browser-specific branch. `style.test.mjs` pins no margin
value (checked: it asserts comfort/base control sizes, motion-off, keyframes,
focus outline, idle opacity only), so the 120px change needs no test edit.

## Checks run (static only — this session has no shell/browser tool)

- Re-read all edited regions after editing: helper (e2e.mjs:100-159), guard
  (184-193, identical in effect and text to the pre-edit guard: viewport
  bounds, `p.y < p.barTop`, centre hit-test), drag assertions (194-206),
  w320 co-visibility assertions (340-343, unchanged), style header + rule,
  harness head. Helper selectors match the guard's own centre selectors;
  helper is one bounded computed scroll (no loop, no oscillation), clamped
  at 0, and a no-op when the current scroll already satisfies tier 1.
- Hand-checked the failing geometry: WebKit minimal scroll puts board bottom
  at 844, centre ≈796 ≥ `barTop` 783 → guard correctly refused. Helper tier 1
  scrolls ≈73px further (bottom to `barTop−12` = 771); `uv-craving` sits
  immediately above the board, so its centre/top remain comfortably in view —
  the same arithmetic accepted for dependent/jhana. Under Chromium the
  120px margin already stops the board bottom ≥120px above the viewport
  bottom (724 < 771), so the helper is a no-op-to-small adjustment and
  Chromium positions are preserved (tier 1 smallest-move).
- Grepped `tests/v2/dhamma-gift/**`: no `webkit`, `skip(`, `.skip`, or
  `test.skip`; `scrollEndpointsAboveBar` appears exactly 3 times (definition
  + dragCard call + w320 call); both `dragCard(page, "uv-craving")` call
  sites (main flow, reduced-motion) go through the fixed helper.
- Confirmed by inspection that regeneration is not needed: the change set
  touches no scene file or registry (the inputs `scripts/build-v2.mjs`
  validates and embeds), and generated `s/*.html` do not embed the stage CSS
  (no `scroll-margin`/`DHAMMA_GIFT_CSS` under `s/`; the CSS is injected at
  runtime by `runtime/stages/dhamma-gift.view.mjs`). `s/dhamma-gift.html`
  therefore regenerates byte-identical; it was not hand-edited.

## NOT_RUN (no shell in this environment; gate/CI to confirm)

- Chromium e2e for dhamma-gift: NOT_RUN here (no shell/browser tool in this
  session). Gate command: `node tests/v2/dhamma-gift/e2e.mjs`. Expected green
  unchanged: under Chromium the extra scroll-margin (120px) and helper tier 1
  are no-ops relative to positions that already passed (see arithmetic
  above); no assertion changed.
- WebKit e2e (`R11_BROWSER=webkit`, webkit0 shard): NOT_RUN here by design —
  WebKit is not available locally; this is the CI confirmation the task
  reserves for later. The decisive change under WebKit is the helper's
  computed extra scroll (~73px), which the guard then verifies with the
  identical strictness as before.
- Unit tests (`tests/v2/dhamma-gift/*.test.mjs`): NOT_RUN here; no test pins
  the old `4rem` margin (checked by grep/inspection above).
- `node scripts/build-v2.mjs` regeneration: NOT_RUN and not needed for this
  change set (see above); if the gate regenerates, `s/dhamma-gift.html` is
  expected byte-identical. Never hand-edit `s/*.html`.
- Real-device / real-iPhone WebKit, screen-reader, and human acceptance:
  NOT_RUN, not claimed.
