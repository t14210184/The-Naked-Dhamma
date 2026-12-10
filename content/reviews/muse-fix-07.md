# Muse fix 07 — drum-view footer expectation + WebKit drag reachability (dependent, jhana)

Scope respected: only `tests/v2/drum-view/**`, `tests/v2/dependent/**`,
`tests/v2/jhana/**`, `runtime/stages/dependent.style.mjs`,
`runtime/stages/jhana.style.mjs`, and this review. `runtime/stages/drum.view.mjs`,
`scripts/data/*`, `scripts/build-v2.mjs`, scene files, and `runtime/core/**` /
`runtime/ui/**` untouched. Generated `s/*.html` not hand-edited (see NOT_RUN).

Note on evidence: the full log files (`webkit0.log`, `browser-check.log`) are not
present in this worktree (`**/*.log` finds none); diagnoses below are from the FAIL
lines quoted in the task plus code inspection of the exact lines involved.

## 1. Drum-view footer — test expectation was stale, view is correct

Root cause: `tests/v2/drum-view/e2e.mjs` built the expected closing-quote footer as
`登錄摘要，不是經文原句｜出處：…` (and used the *line* witness as the source for
claim quotes). The view, per the shared attribution contract, renders
`登錄摘要，不是經文原句<identity><optional field>｜出處：…` where identity is
`｜命題 <claim id>` for claim quotes (`q.witness === "claim"`, source = 命題說明（登錄）)
and `｜證據 <witness id>` otherwise, and the field segment `｜登錄欄位：<field>` appears
only when the quote has a field — `runtime/stages/drum.view.mjs:312-317`. This is the
same contract pinned in `tests/v2/shared/shared-contracts.test.mjs:48`
(`｜證據 W1｜登錄欄位：support｜出處：…`).

Change (`tests/v2/drum-view/e2e.mjs:217-224` only): the expected footer is now built
segment-for-segment exactly as the view builds it — `claimId` from
`scene.claim` (string or `.id`, mirroring the view), `identity` = `｜命題 …` for claim
quotes else `｜證據 <q.witness>`, `fieldSeg` only when `q.field`, `src = null` for claim
quotes so `from` falls back to `命題說明（登錄）`. The per-blockquote
`eq(data.blockquotes[i].footer, expectedFooter, …)` comparison is kept for every
blockquote; no assertion deleted or loosened. `drum.view.mjs` unchanged.

## 2. WebKit drag reachability — minimal scroll puts the target under the fixed bar

Root cause (dependent board and jhana shelves, same mechanism):

- Harness viewport height 844; the fixed `#source-bar` is 61px tall
  (48px-min button + 12px padding + 1px border), so `barTop = 783`.
- `dragCard` positioned both endpoints with `scrollIntoViewIfNeeded()`, which scrolls
  the *minimum* amount. On WebKit that leaves the drop target's bottom flush with the
  viewport bottom (844). The board/shelves are ≥96px tall, so their centre lands at
  y ≈ 796 (shelf: 844 − 96/2; dependent reduced-motion board centre 787.6), i.e.
  at/under `barTop` (783) — a real pointer release there would hit the fixed bar,
  exactly what the guard refuses.
- Chromium passes because its minimal scroll honours `scroll-margin-bottom`
  (96px on buttons, was 72px = 4rem on cards/board/shelves), stopping the target's
  bottom ≥72px above the viewport bottom. WebKit's minimal scroll evidently does not
  honour `scroll-margin-bottom` here (bottom flush at 844 despite the ≥72px margin),
  and no amount of margin fixes a scroll the engine ignores.
- A real user is not bound by minimal scroll: the page has ample content below the
  board/shelves (source notes, readout) plus body bottom padding, so the user simply
  scrolls ~73px further until the whole target sits above the bar, with the card
  still visible (the card→target span fits the 783px visible-above-bar area; the
  unchanged guard verifies both centres and hit-testing simultaneously and would
  still fail if it did not fit).
- The dependent w320 "card and board in the viewport together" check failed the same
  way from the other direction: centring the card alone
  (`scrollIntoView({block:"center"})`) can leave the (taller, chain-wrapping) board's
  centre under the bar on WebKit; scrolling a little further, as a user would, puts
  the board's bottom above the bar while the card stays in view.

Changes:

- `tests/v2/dependent/e2e.mjs:99-127,134` and `tests/v2/jhana/e2e.mjs:101-129,136`:
  new `scrollEndpointsAboveBar(page, cardSel, targetSel)` helper, called in `dragCard`
  after the existing `scrollIntoViewIfNeeded()` calls. It scrolls the window (as a
  user scrolls the page) until the target's bottom is 12px above the fixed bar and
  the card centre is above the bar, backing off if the card would be pushed off the
  top; bounded to 4 iterations and stops when `scrollY` no longer changes (no scroll
  room). It is unconditional — no browser check, no exemption.
- `tests/v2/dependent/e2e.mjs:326-329`: the w320 co-visibility check applies the same
  helper after centring the card, before its unchanged assertions
  (card/board in viewport, `board.bottom <= barTop + 0.5`, board centre hit-testable).
- Scroll room in the harness pages (`tests/v2/dependent/harness/index.html`,
  `tests/v2/jhana/harness/index.html`): `html { scroll-padding-bottom: 96px }` (above
  the bar's 61px height, 69px in comfort) and body bottom padding 120px → 160px, so
  even the last target on the page can always be scrolled fully above the fixed bar.
- `runtime/stages/dependent.style.mjs:27` and `runtime/stages/jhana.style.mjs:27`:
  card/board/shelf `scroll-margin-bottom` 4rem (72px) → 120px, so engines that honour
  scroll-margin (Chromium, and WebKit programmatic-scroll paths that do) stop well
  clear of the bar; header comments updated to state the WebKit minimal-scroll caveat.

Guard strictness unchanged: in both files `dragCard` still asserts, for card and
target alike, centre inside the viewport, `p.y < p.barTop` ("at/under the fixed
source bar top … a real drag could not land there"), and `elementFromPoint(centre)`
hits the element itself (`tests/v2/dependent/e2e.mjs:152-161`,
`tests/v2/jhana/e2e.mjs:154-162`), plus the existing drag-lift / drop-target /
state-change assertions. No test skipped, no browser-specific branch (grep finds no
`webkit`/`skip` in `tests/v2/dependent/**` or `tests/v2/jhana/**`).

## Local checks run (static only — this session has no shell/browser tool)

- Re-read the drum footer construction in `tests/v2/drum-view/e2e.mjs:214-225`
  against `runtime/stages/drum.view.mjs:308-317` and
  `tests/v2/shared/shared-contracts.test.mjs:48`, segment by segment.
- Re-read both `dragCard` implementations after editing: guard lines byte-identical
  in effect (`p.y < p.barTop`, hit-test, viewport bounds), helper selectors match
  the guard's own centre selectors, helper is bounded (≤4 iterations, breaks when
  `scrollY` is unchanged), and the w320 dependent check keeps all four assertions.
- Grepped `tests/v2/dependent/**` and `tests/v2/jhana/**`: no `webkit`, `skip(`,
  `.skip`, or `test.skip` introduced (none found at all).
- Confirmed by inspection that `scripts/build-v2.mjs` inputs are the scene files +
  registries (unchanged here) and that generated `s/*.html` do not embed the stage
  CSS (no `scroll-margin` in `s/`), i.e. this change set should regenerate to
  byte-identical pages; pages were not hand-edited.

## NOT_RUN (no shell in this environment; gate/CI to confirm)

- `node scripts/build-v2.mjs` regeneration of `s/*.html`: NOT_RUN here (no shell);
  expected no-op for this change set per the inspection above — CI/browser-check
  will produce/verify them.
- Chromium browser e2e: NOT_RUN here. Commands for the gate:
  `node tests/v2/drum-view/e2e.mjs`, `node tests/v2/dependent/e2e.mjs`,
  `node tests/v2/jhana/e2e.mjs` (Chromium only is available locally per the task).
- WebKit e2e (`R11_BROWSER=webkit`, webkit0 shard): NOT_RUN here by design — this is
  the CI confirmation the task reserves for later. The helper's extra scroll is a
  no-op-to-small adjustment under Chromium (margin honoured: target bottom already
  ≥120px above the viewport bottom after this change) and the decisive ~73px under
  WebKit's minimal scroll, so Chromium behaviour is not expected to change.
- Unit tests (`tests/v2/dependent/*.test.mjs`, `tests/v2/jhana/*.test.mjs`,
  `tests/v2/shared/shared-contracts.test.mjs`): NOT_RUN here; no test in them pins
  the old `4rem` margin or the old footer string (checked by grep/inspection).
- Real-device / real-iPhone WebKit, screen-reader, and human acceptance: NOT_RUN,
  not claimed.

## Repair round 1 — jhana `formula-first` card centre at y=-0.3 (gate FAIL 55/56)

Gate result after the change above: drum-view 25/25, dependent 58/58, unit tests
and product/scope/yaml all pass; jhana 55/56 with the single failure
`dragCard(formula-first): card centre (107.9,-0.3) is outside the viewport
(390x844)` in the drag-then-keyboard group.

Root cause: the §2 `scrollEndpointsAboveBar` helper looped between two aims that
are jointly impossible for the topmost card. It scrolled down until the shelf
bottom sat 12px above the bar (bottom = 783 − 12 = 771), then, finding the card
centre above the viewport top, scrolled back up until the centre reached y=0,
which put the shelf bottom at 771.3 — again above its 771 target — and so on
until the 4-iteration cap stopped it on a down-step. The observed −0.3 is
exactly that arithmetic: shelf-bottom-to-card-centre span ≈771.3px (shelf
bottom at 771.0, card centre at −0.3), wider than the 771px the
"bottom ≤ barTop−12 AND centre ≥ 0" combination leaves. Other drags passed
because their cards sit closer to the shelf/board (simile rows, volition), so
the combination was feasible there. The guard itself was correct throughout:
it refused a centre outside the viewport, unchanged.

Fix (both files, same defect class): `tests/v2/jhana/e2e.mjs:101-159` and
`tests/v2/dependent/e2e.mjs:99-159` — the loop is replaced by one computed
`window.scrollTo`. Document coordinates of card top/centre and target
centre/bottom are read once, and the helper picks, from preference tiers, a
scrollY interval [lo,hi] that always keeps both centres inside the viewport
and strictly above barTop:

1. target bottom ≤ barTop−12, card centre ≥12px from the top, card top ≥0
   (smallest move from the current scroll — preserves positions Chromium's
   scroll-margin already produced, and the dependent w320 co-visibility
   assertions' feasible region);
2. target bottom ≤ barTop, card top ≥0;
3. target bottom ≤ barTop, card centre ≥8px from the top (card-top dropped);
4. target bottom ≤ barTop, card centre ≥1px from the top;
5. centres only (target bottom may pass under the bar; its centre may not).

For `formula-first` tiers 1–2 are infeasible (span 771.3px; tier 1 allows
759px, tier 2 with card-top needs the top-to-bottom span ≤783px), tier 3 is
feasible and its midpoint puts the card centre ≈9.9px from the top and the
shelf bottom ≈781.2 (still above the bar, centre ≈733.2) — both centres
comfortably hit-testable, which the unchanged guard verifies immediately
after. Dependent got the identical helper because its top-row cards
(volition drag, consciousness co-visibility) have the same latent conflict
under engine font-metric differences; its guard and the w320 assertions
(card/board fully in viewport, `board.bottom <= barTop + 0.5`, board centre
hit-test) are untouched, and tiers 1–2 are exactly their feasible region.

Not weakened: every assertion in both `dragCard` guards is byte-identical
(centre in viewport, `p.y < p.barTop`, centre hit-test, drag lift/drop/state
checks); no test skipped, no browser-specific branch (grep: no
`webkit`/`skip` in `tests/v2/dependent/**` or `tests/v2/jhana/**`). Only the
helper's own scroll *preferences* are tiered; if even tier 5 is infeasible
the helper leaves the scroll alone and the unchanged guard fails the drag,
as before.

Local checks this round (static only — this session again has no shell/browser
tool): re-read both helpers and both guards after editing (guard lines
identical to round 0); hand-computed the tier intervals for the failing
geometry above (barTop 783, span 771.3px → tier 3 midpoint, card centre
≈+9.9, shelf bottom ≈781.2, shelf centre ≈733.2); confirmed no
skip/browser-branch strings introduced. Chromium e2e and WebKit confirmation
remain for the gate/CI: `node tests/v2/jhana/e2e.mjs`,
`node tests/v2/dependent/e2e.mjs`, WebKit shard `R11_BROWSER=webkit`.
