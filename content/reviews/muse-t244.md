# Muse t244 — vinaya-pavarana: P-1 interactive closing omits `claim.differences`; X-1 harness comfort shape; P-2 bRetry/SVG accessibility

Scope respected: only the vinaya-pavarana files — `content/scenes/vinaya-pavarana.scene.mjs`,
`runtime/stages/vinaya-pavarana.view.mjs`, `runtime/stages/vinaya-pavarana.art.mjs`,
`runtime/stages/vinaya-pavarana.style.mjs`, `tests/v2/vinaya-pavarana/harness/harness.mjs`,
`tests/v2/vinaya-pavarana/e2e.mjs`, `tests/v2/vinaya-pavarana/scene.test.mjs`, and this review.
`scripts/data/*` and `scripts/build-v2.mjs` untouched (read-only). `s/vinaya-pavarana.html`
not hand-edited (see Checks: regeneration NOT_RUN, expected JSON-only diff). No assertion or
guard was deleted, skipped, or loosened; the only changed assertion is the exact
`Object.keys(scene.closing)` deep-equal, updated to the exact new key set (see P-1). No
browser-specific exemption was added.

Evidence note: `audit.md` is not present in this worktree and the scratchpad-external path is
denied in this session, so the findings are those quoted in the task (P-1, X-1, P-2
bRetry/SVG) confirmed or refuted against the current code below. Where the task paraphrase
and the code disagree, the code was followed and the discrepancy is stated.

## P-1 (MAJOR fidelity) — interactive closing omits `claim.differences`: CONFIRMED

Root cause: the static page renders the registry differences under 「傳本之間的差異」
(`s/vinaya-pavarana.html:43-44`, from `scripts/build-v2.mjs:432-433`), but the interactive
closing contained only saw / said quotes / limits (`vinaya-pavarana.view.mjs` closing section,
pre-fix lines 71-77), and the scene's `closing` carried only `saw` + `limits`
(`vinaya-pavarana.scene.mjs` pre-fix). A player who only plays the interactive scene never
sees that the six traditions differ on 二部僧 vs 比丘僧, dates (十四／十五日, 翌日,
十六／十七日), and 罪責 — exactly the no-merge warning the static page carries.

Change (verbatim, no new doctrinal wording):

- `content/scenes/vinaya-pavarana.scene.mjs:23-24` — added `closing.differences`, a verbatim
  copy of the registry field (`scripts/data/claims-registry.mjs:4356`, claim `C11-015-R9-01`),
  beside the pre-existing verbatim `closing.limits`. This is the established vinaya-sibling
  pattern (`vinaya-money`, `vinaya-quorum`, `vinaya-sima`, `vinaya-retreat`,
  `vinaya-training` all store `closing.differences` verbatim).
- `content/scenes/vinaya-pavarana.scene.mjs:75,79` — `text.citeClaim` (sibling apparatus
  wording) and `text.diffHeading: "傳本之間的差異"` (the static page's own heading for
  >2 witnesses, `build-v2.mjs:432`; no new heading wording invented).
- `runtime/stages/vinaya-pavarana.view.mjs:75-77` — closing now renders, between the said
  quotes and the limits: `h3` diffHeading, `p[data-differences]` with
  `scene.closing.differences`, and the citeClaim note — the same structure as
  `vinaya-money.view.mjs:177-179`.
- `tests/v2/vinaya-pavarana/e2e.mjs:249-259` — ADDED assertion (required by the task):
  the closing test now also requires the 「傳本之間的差異」 heading and asserts
  `[data-differences]` text trimmed equals `claim.differences` from the registry
  (`scripts/data`, read-only import already present at `e2e.mjs:12`). No existing assertion
  in that test was removed; the heading list grew by one entry.
- `tests/v2/vinaya-pavarana/scene.test.mjs:46,88-92` — the exact keys assertion updated from
  `["limits","saw"]` to `["differences","limits","saw"]` (still an exact deep-equal, not
  loosened), and a new verbatim test added (equality with `claim.differences`, no-merge
  sentence present, altered wording rejected).

## X-1 — harness comfort must be an object `{on}`: CONFIRMED

Root cause: `tests/v2/vinaya-pavarana/harness/harness.mjs` passed
`comfort: html.classList.contains("comfort")` — a boolean snapshot taken at `ctx()` call
time. The real contract is an object with a live `on` getter
(`runtime/core/comfort.mjs:29`, `get on()`; core lifecycle defaults to `{ on: false }` at
`runtime/core/lifecycle.mjs:92`). The view already handles the object shape
(`vinaya-pavarana.view.mjs:86-88`), so the boolean only worked by accident via the separate
`html.comfort` class check, and the harness did not exercise the production shape.

Change:

- `tests/v2/vinaya-pavarana/harness/harness.mjs:18-20,27,49` — one shared
  `const comfort = { get on() { return html.classList.contains("comfort"); } }`, passed as
  `ctx.comfort` and exposed as `window.__h.comfort` for the e2e shape assertion. No
  `subscribe` is provided; the view treats it as optional and the harness already drives
  calm updates through its `MutationObserver` on the `comfort` class, unchanged.
- `tests/v2/vinaya-pavarana/e2e.mjs:447-452` — ADDED assertions in the comfort-live test:
  `typeof window.__h.comfort === "object"`, `comfort.on === false` at start, and
  `comfort.on === true` after toggling the class. The pre-existing calm/animation
  assertions in that test are unchanged.

## P-2 (bRetry) — operable retry button carried `aria-disabled`: CONFIRMED

Root cause: `bRetry` ("收起這一格") set `aria-disabled="true"` whenever nothing was in front
(pre-fix `vinaya-pavarana.view.mjs:52,139`), yet it remained fully operable — its click
handler dispatches RETRY, the reducer no-ops, and the view announces
`text.nothingToRetry` ("現在沒有打開的這一格，不用收…"). Assistive technology treats
`aria-disabled="true"` as disabled, contradicting the live announcement path. This is the
same defect already fixed in siblings (`intention`, `vinaya-quorum`, `quest`, `council-500`,
`four-truths` — all replaced `aria-disabled` with `data-idle`).

Change:

- `runtime/stages/vinaya-pavarana.view.mjs:142-144` — removed both `aria-disabled` writes;
  `render()` now sets `data-idle` (`"true"` when `game.front === null`, else `"false"`)
  with the sibling explanatory comment. The click handler and noop announcement are
  byte-unchanged.
- `runtime/stages/vinaya-pavarana.style.mjs:25` — replaced
  `button[aria-disabled=true]{color:muted;…cursor:not-allowed}` with
  `button[data-idle="true"]{border-style:dashed}` (sibling pattern): idle state is shown
  without claiming disabled, and the button keeps full `--s-ink` text colour.
- `tests/v2/vinaya-pavarana/e2e.mjs:290-299` — ADDED test (all three widths): retry has no
  `aria-disabled` attribute and `data-idle="false"` with a panel in front; after reset
  `data-idle="true"` and still no `aria-disabled`; pressing idle retry still announces
  「不用收」. The pre-existing keyboard Space-on-retry assertion is unchanged (it presses
  retry with a panel in front).

## P-2 (SVG) — split verdict

Refuted (no change, verified in code): the backdrop SVG and its four layers already carry
`aria-hidden="true"` + `focusable="false"` (`vinaya-pavarana.art.mjs` `buildBackdrop` /
`populateBackdrop`), and the foreground `[data-layer]` groups (`far`, `mid`, `table`) already
carry `aria-hidden="true"`. The e2e layer assertions for those were already present and are
unchanged.

Confirmed (fixed): the foreground stage SVG was `role="img"` with a dynamic `aria-label`
while (a) containing the interactive drag token (`vp-token`, pointerdown handler,
`cursor:grab`), whose children ARIA treats as presentational under `role="img"`, and
(b) having every child group `aria-hidden`, so the only exposed content was a label that
`setCaption` duplicated verbatim from the visible caption paragraph (itself also announced
via `ctx.announce`). Additionally the per-panel `slip-*` and `shutter-*` groups had no
`aria-hidden` of their own (only their parent slot did).

Change:

- `runtime/stages/vinaya-pavarana.art.mjs:142-155` — stage SVG is now decorative to AT:
  `aria-hidden="true"`, `focusable="false"`, no `role`, no `aria-label` (`stageLabel`
  parameter kept for callers, explicitly voided). All state remains available as real text:
  caption paragraph, panel buttons with `aria-pressed`, readout blocks, and the drag hint
  stating buttons have the same effect as dragging.
- `runtime/stages/vinaya-pavarana.art.mjs:197,207` — `slip-*` and `shutter-*` groups now
  carry `aria-hidden="true"` themselves (token and slot/frame layers already did).
- `runtime/stages/vinaya-pavarana.view.mjs:116-120` — `setCaption` no longer writes the
  message into the SVG `aria-label`; the caption text is the single accessible source.
- `tests/v2/vinaya-pavarana/e2e.mjs:168-174` — ADDED assertions: stage art SVG
  `aria-hidden="true"`, `focusable="false"`, no `role` attribute; token, first slip, and
  first shutter each `aria-hidden="true"`. The pre-existing backdrop/layer assertions in
  that test are unchanged, and no locator in the drag/dispose tests depends on the SVG
  role/label (they address `[data-part]` geometry, unaffected by `aria-hidden`).

## Checks run

Static, in this environment (only file tools are available here — no shell/browser — so
browser/unit/build runs are NOT_RUN below, stated plainly, not claimed):

- Re-read every edited region after editing: scene `closing` + `text`
  (`vinaya-pavarana.scene.mjs:21-84`), view closing/bRetry/setCaption/render
  (`vinaya-pavarana.view.mjs:44-88,110-159`), art stage SVG + slip/shutter
  (`vinaya-pavarana.art.mjs:137-216`), style idle rule (`vinaya-pavarana.style.mjs:25`),
  harness (`harness.mjs:1-50`), e2e SVG/closing/bRetry/comfort regions
  (`e2e.mjs:161-189,245-304`, comfort-live grep hits at 447/448/452), and
  `scene.test.mjs:39-103`. Confirmed: no dispatch, reducer, caption, or handler code was
  altered besides the listed lines; the retry click/noop path, `aria-pressed` logic, and
  dispose accounting are unchanged.
- Verbatim check by eye against the registry: the new `closing.differences` string matches
  `scripts/data/claims-registry.mjs:4356` character-for-character (including
  「十四／十五日」「翌日、十六／十七日」 and the closing 「不能合成一套共同日期與罪責。」),
  which is also the string already rendered at `s/vinaya-pavarana.html:44`. The new
  `scene.test.mjs` verbatim test and the new e2e `[data-differences]` equality assertion
  pin this mechanically at gate time.
- Grepped the pavarana scope: no remaining `setAttribute("aria-disabled" …)` in
  `vinaya-pavarana.view.mjs` (only the explanatory comment at line 143) and none in
  `vinaya-pavarana.style.mjs`; no `role="img"`/`aria-label` write to `.pavarana-art`
  remains in view/art. Grepped unit tests: `style.test.mjs` pins no `aria-disabled` rule,
  no SVG role/label, and no closing-keys assertion (checked by inspection), so the
  style/art/view changes break no unit assertion by inspection; `reducer.test.mjs` is
  untouched and unaffected (no reducer change).
- Build-safety by inspection: `build-v2.mjs:210,388` embeds `scene.closing` wholesale into
  the `nd-scene` JSON and scans its strings with `scanForbidden`/`checkMerged`/
  `checkProperNames` (`build-v2.mjs:44-99,205-212`); the differences string contains none
  of the build's forbidden terms, and its proper names are allowed by construction
  (`claim.differences` is part of `allowedText`). Sibling vinaya scenes already ship
  `closing.differences` through the same build. Expected regeneration diff is therefore
  limited to the `nd-scene` JSON gaining `closing.differences` inside `closing`
  (claim-level `differences` is already embedded); the visible static page is unchanged
  because the build already renders `claim.differences` in the story section and does not
  render `closing.differences` in the static columns.
- Chromium expectation (argument, not a run): the closing gains one heading, one paragraph,
  and one note in existing styles (`.pavarana-note` is already covered by the comfort
  28px rule and already contrast-checked); the forbidden-visible-text test is unchanged
  and the differences paragraph contains none of its listed terms, so no exemption was
  needed there. `aria-hidden` on the stage SVG does not affect pointer events, bounding
  boxes, or the `[data-part]` locators used by the drag/dispose tests. The harness
  comfort getter is read live by the view's existing `isComfort()` + MutationObserver
  path, so comfort and comfort-live flows behave as before, now through the contract
  object shape.

NOT_RUN here (gate/CI to confirm):

- Chromium e2e: `node tests/v2/vinaya-pavarana/e2e.mjs` (expected green per above;
  includes the new differences, bRetry-idle, SVG, and harness-comfort assertions).
- Unit tests: `node --test tests/v2/vinaya-pavarana/scene.test.mjs tests/v2/vinaya-pavarana/reducer.test.mjs tests/v2/vinaya-pavarana/style.test.mjs`
  (none pins the removed `aria-disabled` rule or SVG role/label; checked by inspection).
- `node scripts/build-v2.mjs` regeneration of `s/vinaya-pavarana.html` (NOT_RUN here —
  no shell; expected diff limited to the `nd-scene` JSON as analysed above). The page was
  not hand-edited.
- Real-device, screen-reader, and human acceptance: NOT_RUN, not claimed.
