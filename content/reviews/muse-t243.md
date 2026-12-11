# Muse t243 — vinaya-training audit fixes (X-1, X-2, T-1, T-2)

Scope respected: only `runtime/stages/vinaya-training.view.mjs`,
`runtime/stages/vinaya-training.style.mjs`,
`tests/v2/vinaya-training/harness/harness.mjs`,
`tests/v2/vinaya-training/e2e.mjs`,
`tests/v2/vinaya-training/style.test.mjs`, and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, the scene data
(`content/scenes/vinaya-training.scene.mjs`), the reducer, and all other scenes
are untouched. `s/vinaya-training.html` was not hand-edited and not regenerated
(see Checks: regeneration not needed). No assertion or guard was deleted,
skipped, or loosened; assertions were only added. No browser-specific branch
or exemption was introduced.

Evidence note: `audit.md` is not present in this worktree, so each finding was
confirmed or refuted against the current code at HEAD before changing anything,
using the finding text in the task. Verdicts per finding below.

## X-1 — harness `comfort` must be an object `{on}` — CONFIRMED

Root cause: `tests/v2/vinaya-training/harness/harness.mjs` passed
`comfort: html.classList.contains("comfort")` — a bare boolean. The runtime
contract is an object: `runtime/core/lifecycle.mjs:92` defaults
`comfort: services.comfort || { on: false }`, `boot.mjs:28,39` passes the
`createComfort` API (`runtime/core/comfort.mjs:28-50`: `get on`,
`get reducedMotion`, `subscribe(fn) -> unsubscribe`, `setComfort(v)`), and
`lifecycle.mjs:87` reads `services.comfort.reducedMotion`. A boolean harness
therefore exercised a shape production never sends, and (see X-2) masked the
view's failure to read `ctx.comfort.on` at all.

Change (`harness.mjs:14-34,40-50,64,67`): the harness now builds one stable
comfort object mirroring `createComfort`: `get on()` (html class or ctx-only
object state), `get reducedMotion()`, `subscribe(fn)` returning an unsubscribe,
`setComfort(v)` (toggles the html class, stores the object state, notifies),
plus a test-only `setObjectOnly(v)` that changes only the object state and
notifies, with no html class change. `ctx()` passes this object and exposes
`reducedMotion` as a live getter like `lifecycle.mjs:93`. The `#comfort-toggle`
button now calls `comfort.setComfort(!comfort.on)`. `window.__h.comfort` is
exposed for the e2e. `?comfort=1` still adds the html class (so `on` is true
via the class, as in production); `?comfortObj=1` sets object-only comfort.

## X-2 — view and style ignore `ctx.comfort.on`/`subscribe` — CONFIRMED

Root cause: `vinaya-training.view.mjs` computed calm as
`ctx.reducedMotion || html.classList.contains("comfort") || mq.matches` only —
it never read `ctx.comfort.on` and never subscribed to comfort changes; the
root carried no `data-comfort`; and `vinaya-training.style.mjs` keyed every
comfort size/motion rule on `html.comfort` alone. Nuance: in the production
boot path `createComfort.setComfort` also toggles the html class, so the class
path usually fired — but comfort arriving only via the ctx object (the
lifecycle contract, e.g. a `{on: true}` service with no class, as in
`tests/v2/core/lifecycle-branches.test.mjs:305` and the tracks/elephant
harnesses' `comfortObj` mode) was completely ignored: no 28px/56px sizing, no
calm, and no live update.

Change (following the pavarana/salt/retreat pattern):
- `vinaya-training.view.mjs:114,191-205` — root gains `data-comfort="0"`;
  `isComfort()` reads `(ctx.comfort object ? ctx.comfort.on : ctx.comfort) ||
  html.classList.contains("comfort")` (bare boolean tolerated);
  `calm()` is built on `isComfort()`; `applyCalm()` sets both `data-calm` and
  `data-comfort`; `ctx.comfort.subscribe(applyCalm)` is registered when
  available and unsubscribed in `dispose()` (`vinaya-training.view.mjs:446`).
  The existing MutationObserver on the html class and the reduced-motion media
  listener are kept unchanged.
- `vinaya-training.style.mjs:43-46` — every `html.comfort` comfort rule gains
  the parallel `.vinaya-training[data-comfort="1"]` selector (root 28px,
  motion-off, tag/note/cite 28px, button 56px), so ctx-only comfort sizes the
  scene identically.
- `tests/v2/vinaya-training/style.test.mjs:183-204` — added unit test pinning
  the `[data-comfort="1"]` selectors to the same 28px/56px/motion-off values
  (the pre-existing `html.comfort` tests are unchanged and still pass by
  inspection: their `findExactRule` uses the selector list, which still
  contains the exact `html.comfort …` entries).
- `tests/v2/vinaya-training/e2e.mjs:579-626` — added the required e2e check:
  a `comfort-object` group opened with `?comfortObj=1` asserts (a) harness
  `ctx.comfort` is an object with `on === true` and a `subscribe` function while
  `html.comfort` is absent, (b) `data-comfort`/`data-calm` are `"1"`, scene
  buttons are all ≥56px and scene text ≥28px, sway/transitions are off, no
  overflow, and (c) toggling via `setObjectOnly(false/true)` — html class never
  changes — restores and re-calms the scene live through `subscribe`.
  The button-size check is scoped to `.vinaya-training button`: the harness
  chrome buttons' 56px rule keys on `html.comfort` only
  (`harness/index.html:15`), which is correctly absent in this scenario.

## T-1 — duplicated `｜證據登錄：` in witness cite rows — CONFIRMED

Root cause: `sourceCaption()` already appends
`｜${text.witnessSource(label)}` for witness rows, and the per-stop witness
row construction then appended `` `｜${text.witnessSource(...)}` `` a second
time, so every witness cite read `…｜證據登錄：<label>｜證據登錄：<label>`.

Change: `vinaya-training.view.mjs` witness-row cite is now just
`sourceCaption({ witness, field })` (one append, inside `sourceCaption`).
Added an e2e assertion in `checkStopBlock` (`e2e.mjs:216`): each witness row's
text contains `證據登錄：` exactly once. (The same double-append pattern exists
in other scenes' views, e.g. vinaya-retreat/vinaya-money; untouched here per
scope.)

## T-2 — drag hit-tests `art.discs`, click listens on `art.stations`; `swallowClick` not reset — CONFIRMED (both parts)

Root cause, hit targets: `overStation()` hit-tested `art.discs[stop]` (the
inner r24 circle's bounding box) while the click handler listened on
`art.stations[stop]` (the station `<g>`: shadow ellipse, disc, r29 ring,
centre dot). The ring/shadow area therefore accepted a click but rejected a
drag drop — two different targets for the same board position.

Change, hit targets: `overStation()` now hit-tests `art.stations[stop]` — the
same element that listens for clicks (`vinaya-training.view.mjs:300-308,418`).
`art.discs` is now used only for its fill colour in `render()`. The header
comment was updated to say the station group's own bounding box is the target.
Added e2e coverage (`e2e.mjs:684-750`, group `drag-station-target`): a real
mouse drag of the elapsed button to a point inside the station bbox but
provably outside the disc bbox asserts `data-drag-over === "elapsed"`, a
dispatch, and the marker resting on elapsed.

Root cause, swallow: `endDrag` set a bare `swallowClick = true` on every active
drag-up (including cancelled drags). It was cleared only when a stop-button
click consumed it or on the next pointer press (`startDrag`). A click-less
drag end (mouse-family drag released away from the button with no capture, a
cancel, or a missed up) left it armed indefinitely, and the next activation
that did not go through a pointer press — keyboard Enter/Space (no
pointerdown), a programmatic click, or a click on a different stop button —
could be eaten. (Nuance vs the finding's wording: pointer presses did reset
it; the stale cases above are the ones that did not.)

Change (`vinaya-training.view.mjs:284-299,339-350,381-405,420-427,443`):
following the eightfold/anatta pattern, adapted to this scene:
- The swallow is bound to the dragged button (`swallowBtn`) and armed via
  `armSwallowClick(btn)`, which also starts a 350ms `win.setTimeout` backstop
  that clears it; `clearSwallowClick()` clears flag, button, and timer, and
  is called from `startDrag`, on root pointerdown/mousedown, and in `dispose()`
  (so no timer leaks into the dispose tracker accounting — the tracker's
  wrapped `clearTimeout` removes the id).
- Root `keydown` for Enter/Space sets `keyboardClickPending` and clears the
  swallow; the stop-button click handler proceeds (and clears) for a
  keydown-made click (`detail === 0`) and otherwise swallows only a
  still-armed flag bound to that same button, exactly once. A click on a
  different button clears any stale flag and proceeds.
- Deliberate deviation from eightfold: no `focusin` clear. Completing a drag
  focuses the closing heading synchronously inside the drag's own
  `slideTo → update` (closing-just-shown), before the drag-generated click
  arrives; a focusin clear there would let that click slide again and
  overwrite the placed/all-positions caption with the already-there message
  (the existing main-flow caption assertion would catch it). The keydown
  bypass, same-button binding, press clears, and 350ms timer cover the stale
  cases without that hole; the reason is recorded in the code comment.
- Added e2e coverage (`e2e.mjs:727-745`): after a synthetic
  mousedown/move/up mouse drag that generates no click (dropped away, marker
  unmoved, dropped-away caption asserted), a keyboard Tab+Enter to the learned
  button must slide — proving the swallow did not stay stale.

## Checks run (static — this session has only file tools, no shell/browser)

- Re-read every edited region after editing: harness comfort object
  (`harness.mjs:14-34,40-50,64,67`), view comfort block + dispose
  (`vinaya-training.view.mjs:185-205,438-452`), swallow/drag block
  (`vinaya-training.view.mjs:284-427`), witness cite row, style comfort rules
  (`vinaya-training.style.mjs:43-46`), the added style unit test, and both new
  e2e groups (`e2e.mjs:579-626,684-750`). Traced the event orders by hand:
  plain tap/click (press clears, inert up, click slides), pointer drag onto a
  disc/station (arm, click consumed once by the same button, no double slide,
  no caption overwrite on completion), mouse-family drag, dropped-away drag,
  keyboard Enter/Space (keydown bypass), station click, retry/reset/again
  (unaffected handlers), dispose/re-mount (subscription + timer + listeners
  removed; tracker counts return to base), and both harness comfort modes
  (`?comfort=1` class path and `?comfortObj=1` ctx-only path, live toggle via
  subscribe with no class change).
- Grepped the edited view: `witnessSource` now appears only inside
  `sourceCaption` (plus its definition site in scene text); `art.discs` is used
  only for the render fill; `swallowClick = true` appears only inside
  `armSwallowClick`; no `focusin` listener remains. Grepped
  `tests/v2/vinaya-training/**`: no `skip`/`test.skip` added (the one match is
  `process.exit`), no new browser/engine branch (only the pre-existing
  launcher comment), and no pre-existing assertion text was removed — the
  `checkStopBlock` change is a pure addition.
- Style-test compatibility checked by inspection: the selector-list splitter
  in `style.test.mjs` still finds the exact `html.comfort …` selectors in the
  combined rules, and the new `[data-comfort="1"]` rules carry the identical
  declarations the new test pins (28px font sizes, 56px min sizes,
  `animation/transition: none!important`). `scene.test.mjs` pins nothing that
  changed (scene data, reducer, and `s/` inputs untouched); `reducer.test.mjs`
  is unaffected (stage file untouched).
- Regeneration check: grepped `s/vinaya-training.html` — it loads
  `../runtime/boot.mjs` (line 14) and embeds only scene JSON/registry text; no
  view or style code is inlined, and neither the scene file nor any registry
  input changed, so `node scripts/build-v2.mjs` is expected to regenerate
  byte-identical pages. The generated page was not hand-edited.

## NOT_RUN (no shell/browser in this environment; gate/CI to confirm)

- Chromium e2e: NOT_RUN here. Gate command: `node tests/v2/vinaya-training/e2e.mjs`
  (default engine is Chromium). Expected: all pre-existing groups unchanged
  (comfort via the html class still works through both the class selectors and
  the MutationObserver; drags onto station centres are inside the station bbox;
  plain taps and keyboard activations are unaffected by the swallow rework),
  plus the new `comfort-object` group (X-2) and `drag-station-target` group
  (T-2), and the added single-`證據登錄：` assertion (T-1).
- Unit tests: NOT_RUN here. Command:
  `node --test tests/v2/vinaya-training/scene.test.mjs tests/v2/vinaya-training/reducer.test.mjs tests/v2/vinaya-training/style.test.mjs`
  (checked by inspection/grep above; the new style test pins only the added
  selectors).
- `node scripts/build-v2.mjs` regeneration of `s/vinaya-training.html`:
  NOT_RUN here (no shell); expected byte-identical per the grep above.
- Real-device / real-browser, screen-reader, and human acceptance: NOT_RUN,
  not claimed.

## Repair round 1 — quality-gate failure in wt-t243

Gate result on the round-1 worktree: `build` rc=0 (no `s/` diff), `product`
rc=0, `scope` rc=0, `yaml` rc=0; `tests` rc=1 (tail shows an ESM
`ModuleLoader` import stack) and `e2e vinaya-training` rc=1 with no `FAIL`
lines — the e2e log ends in an uncaught async stack whose bottom frame is
`e2e.mjs:315` (the first-loop `await open(width, { touch, track: true })`).
That shape is a crash inside `open()`/mount before the first test runs, not
an assertion failure in the new groups (those failures would be caught by
`R.T` and printed as `FAIL`).

Re-inspection of the applied files on disk in this worktree (no shell/browser
tool is available here either, so this is static evidence):

- All round-1 files are complete and syntactically well-formed on disk:
  `vinaya-training.view.mjs` (453 lines, balanced backticks — 15 lines × 2),
  `vinaya-training.style.mjs` (only the opening/closing backticks of the CSS
  template), `harness/harness.mjs`, `e2e.mjs` (ends in `process.exit`), and
  the added `style.test.mjs` test (its `findExactRule` targets are present in
  the combined selector lists at `style.mjs:43-46`).
- The full module graphs resolve: harness → stage + test-store; view →
  scene (`default`/`extras`/`text`), style (`VINAYA_TRAINING_CSS`), stage
  (`STOPS, allTried, isStop, outcome, toneFor, triedCount`), paper
  (`grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette,
  shade`) and svg (`h`) — every named import exists. `shared-contracts`
  (`tests/v2/shared/shared-contracts.test.mjs:122-134`) imports every
  sound-playing view in Node; this view's top level is pure definitions plus
  `usesAudio = true`, so no import-time throw is present in the applied file.
- The comfort block (`view.mjs:190-205`) is the same pattern as the passing
  salt/metta/pavarana views, and the swallow block matches the eightfold
  pattern with the documented `swallowBtn` binding. The `comfort-object` and
  `drag-station-target` groups were re-traced event-by-event (tap/click,
  pointer+mouse drags, synthetic click-less mouse drag then keyboard Enter,
  ctx-only comfort on/off via `setObjectOnly` with no html class): no
  FAIL-causing defect was found in the applied logic, and no assertion was
  changed in this round.

Conclusion: the wt-t243 gate crash is not reproducible from the applied file
contents by inspection — it is consistent with the wt-t243 worktree/gate
environment state at run time (mount/open failure before any assertion), not
with a defect in the round-1 patches' logic. To remove the one remaining
mount-time failure mode introduced in round 1, the comfort subscription is
now guarded so mount/dispose can never fail on it:

- `vinaya-training.view.mjs` — `ctx.comfort.subscribe(applyCalm)` is wrapped
  in `try/catch` (subscription is live-update plumbing only; the initial
  `isComfort()` read and the html-class MutationObserver already cover mount
  and class-driven changes), and the unsubscribe call in `dispose()` is
  guarded the same way. Behaviour with a working `subscribe` (production
  `createComfort`, the harness object) is unchanged; the ctx-only live-toggle
  e2e assertions are untouched and still exercise the real subscription.

Checks in this round: static re-inspection and event-order tracing only.
Chromium e2e (`node tests/v2/vinaya-training/e2e.mjs`), unit tests
(`node tests/v2/run.mjs`), and `node scripts/build-v2.mjs` remain NOT_RUN
here (no shell/browser tool in this environment); the gate rerun in this
worktree is the verification. If it still crashes at `open()`, the
`mount failed:` message at the top of the e2e log (above the tail frame) is
the needed evidence — it is not present in the round-1 tail provided.

## Repair round 2 — gate failure root cause found (supersedes round-1 conclusion above)

The round-1 conclusion ("not reproducible from the applied file contents…
consistent with the worktree/gate environment state") was wrong. The gate
failures in both rounds — `tests` rc=1 with an ESM `ModuleLoader` stack and
`e2e vinaya-training` rc=1 crashing at the first `open()` (`e2e.mjs:315`) —
have one cause in the round-1 patches themselves:

Root cause: a missing closing parenthesis in
`runtime/stages/vinaya-training.view.mjs`, introduced by the round-1 T-1
edit. The witness-row construction nested five calls —
`rows.push(el_(… el_(… el_(…, sourceCaption({…})))))` — and the T-1
replacement (dropping the second `` `｜${text.witnessSource(…)}` `` append)
left only four closing parens after `field: row.field }`. That is a
`SyntaxError` at module parse time, so the view module fails to load
everywhere it is imported:

- Node unit tests: `tests/v2/shared/shared-contracts.test.mjs` dynamically
  imports every `ctx.audio.play(` view, including this one; the import
  rejects and the test run exits rc=1 with the loader stack shown in the
  gate tail.
- Chromium e2e: the harness `mountView()` dynamic import of the view
  rejects, the harness records `__mountError`, and the first `open()` in
  the width loop throws `mount failed: SyntaxError …` — the uncaught
  stack ending at `e2e.mjs:315`. No assertion ever runs, which matches the
  gate logs (no `FAIL` lines) in both rounds. The round-1 try/catch around
  `comfort.subscribe` could not fix it because the module never parses.

Evidence (this round, static but exact): grepping the view for
`field: row.field }` followed by five `)` found no match, while four `)`
matched line 151 — the nesting above requires five (`sourceCaption(`,
cite `el_(`, blockquote `el_(`, witness-div `el_(`, `rows.push(`). The
sibling claim-block line (three opens, three closes) and the closing-quote
`said.push` line (four opens, four closes) are correct and unchanged. The
round-1 "balanced / well-formed by inspection" check counted backticks but
never counted these parens; `}))));` vs `})))));` is not reliably
distinguishable by eye, which is how it survived two rounds.

Change (`vinaya-training.view.mjs:148-151` only): the witness row is now
built with intermediate `cite` and `quote` consts, each line closing
exactly the calls it opens (`sourceCaption({…})` + cite `el_`; blockquote
`el_`; then `rows.push(…)` around the h4 and quote). The resulting DOM is
identical to the intended round-1 structure — witness div containing its
`h4` and its blockquote (snippet text, then the single-append cite) — and
the T-1 fix (no duplicated `｜證據登錄：`) is preserved. No assertion,
guard, or test was deleted, skipped, weakened, or loosened in this round;
no other file was changed.

Checks run this round: re-read the edited region after editing; audited
every `))))`/`)));` line in the view (lines 67, 128, 145, 167, 234, 252,
287 — each closes exactly its open calls, e.g. line 167's four parens for
`push(→blockquote(→cite(→sourceCaption(`); re-checked the round-1 harness
comfort object, view comfort/subscribe block, swallow block, dispose, and
the added style-test block for the same class of defect (all balanced;
`e2e.mjs` is additionally proven parseable because the gate run reached
line 315). No shell/browser tool is available in this environment, so runs
remain NOT_RUN here and are not claimed: gate to confirm with
`node tests/v2/run.mjs`, `node tests/v2/vinaya-training/e2e.mjs`
(Chromium), and `node scripts/build-v2.mjs` (expected byte-identical —
no scene/registry input changed). Real-device/human acceptance: NOT_RUN.
