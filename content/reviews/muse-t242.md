# Muse review — vinaya-quorum audit fixes (X-1, X-2, Q-1, Q-2)

Scope files changed (vinaya-quorum only):

- `tests/v2/vinaya-quorum/harness/harness.mjs` (X-1)
- `runtime/stages/vinaya-quorum.view.mjs` (X-2, Q-1, Q-2)
- `tests/v2/vinaya-quorum/e2e.mjs` (added checks only; no assertion deleted, skipped, or loosened, no browser-specific exemption added)

Not touched: `scripts/data/*`, `scripts/build-v2.mjs`, `content/scenes/vinaya-quorum.scene.mjs`, `runtime/stages/vinaya-quorum.mjs`, `runtime/stages/vinaya-quorum.style.mjs`, `s/vinaya-quorum.html` (see "Checks" for why no regeneration was needed).

Note on sources: `audit.md` was not present inside this worktree (searched), so the findings below are taken from the task prompt text and each was re-confirmed directly against the current code before any change. All four findings are **confirmed**; none was refuted, so code was changed for each.

## X-1 — harness comfort must be an object `{on}` matching `runtime/core/lifecycle.mjs`

- **Verdict: confirmed.**
- **Root cause:** `tests/v2/vinaya-quorum/harness/harness.mjs` passed `comfort: html.classList.contains("comfort")` — a boolean snapshot rebuilt on every `ctx()` call. The runtime contract is an object: `runtime/core/lifecycle.mjs:92` defaults `comfort: services.comfort || { on: false }`, and `runtime/core/comfort.mjs:28-48` exposes a live api (`get on()`, `get reducedMotion()`, `subscribe(fn)`, `setComfort(v)`). A boolean harness therefore cannot exercise the object path the production view consumes.
- **Change (`harness/harness.mjs:14-26,37-38,56,59`):** one stable live comfort object mirroring `comfort.mjs`: `get on()` reads the `html.comfort` class, `get reducedMotion()` is `on || prefers-reduced-motion`, `subscribe(fn)` returns an unsubscribe, `setComfort(v)` toggles the class and notifies subscribers. `ctx()` passes this object and a live `get reducedMotion()` getter (as in `lifecycle.mjs:87-93`). The `#comfort-toggle` button now calls `comfort.setComfort(!comfort.on)` instead of toggling the class directly, and `window.__h` exposes `comfort`/`setComfort` for the e2e shape check. `?comfort=1` still works because `on` reads the class live.
- **Checks:** new e2e test “harness ctx.comfort is a live `{ on }` object with subscribe/setComfort, matching lifecycle.mjs” (comfort-live group) asserts `typeof __h.comfort === "object"`, `typeof comfort.on === "boolean"`, and that `subscribe`/`setComfort` are functions.

## X-2 — view ignores `ctx.comfort.on`/`subscribe`

- **Verdict: confirmed.**
- **Root cause:** `runtime/stages/vinaya-quorum.view.mjs` computed calm as `!!(ctx.reducedMotion || html.classList.contains("comfort") || mq.matches)` only. It never read `ctx.comfort.on`, never subscribed to `ctx.comfort.subscribe`, and never unsubscribed on dispose. In production this was masked because `lifecycle.mjs` derives `ctx.reducedMotion` from the comfort service, but any direct mount with `comfort: { on: true }` (and `reducedMotion: false`, no `html.comfort`) rendered uncalmed. The pre-existing comfort-live e2e only toggled the `html.comfort` class (MutationObserver path), so it could not catch this.
- **Change (`vinaya-quorum.view.mjs:58,119-131,368`), mirroring `vinaya-retreat.view.mjs:197-212,430`:** added `isComfort()` reading `ctx.comfort.on` when `ctx.comfort` is an object (boolean fallback retained for legacy harnesses) OR the `html.comfort` class; `calm()` now includes `isComfort()`; the root gains a `data-comfort` attribute alongside `data-calm` in `applyCalm()`; the view subscribes via `ctx.comfort.subscribe(applyCalm)` when present and unsubscribes in `dispose()`. No CSS change: comfort sizing remains the existing `html.comfort` rules, and `[data-calm="1"]` already disables animation/transition for the ctx-driven path.
- **Checks (added, comfort-live group):** (1) static ctx mount with `comfort: { on: true }`, `reducedMotion: false`, no `html.comfort` asserts `data-calm="1"`, `data-comfort="1"`, sway `animationName === "none"`, seat `transitionDuration === "0s"`, and `html.comfort === false`; (2) live-subscribe mount flips a mutable comfort object on/off with notify and asserts calm/comfort/sway flip both ways with no `html.comfort` class, and that `dispose()` unsubscribes (notify cleared).

## Q-1 — `messageFor` uses `prev.seated > 0` instead of a tried count

- **Verdict: confirmed.**
- **Root cause:** `messageFor` (`vinaya-quorum.view.mjs`, pre-fix line 176) chose the reset announcement with `prev && prev.seated > 0 ? text.resetCaption : text.startCaption`. After seating to a skeleton size and unseating everyone (`prev.seated === 0`, `prev.tried > 0`), a RESET produces `game` with `triedCount(game) === 0` but `prev.seated === 0`, so it announced the start caption (“墊子上還沒有人坐…”) instead of the reset caption (“全部重來：墊子空下來，已經坐到過的數目也清掉了。”). Resetting directly from a seated state happened to work, which is why the existing keyboard test (seat 4, unseat 1, reset) did not catch it. The parallel correct pattern is `vinaya-retreat.view.mjs:245`, which tests the previous tried flags.
- **Change (`vinaya-quorum.view.mjs:184`):** `prev && (prev.seated > 0 || triedCount(prev) > 0) ? text.resetCaption : text.startCaption`. `triedCount` was already imported; first paint (`prev === null`) still yields the start caption, and unseat-to-empty after reaching a skeleton size still yields `retryCaption` via the unchanged `triedCount(game) > 0` branch. (Repair round 1: an intermediate version replaced `prev.seated > 0` with `triedCount(prev) > 0` outright, which broke reset-directly-from-seated-figures below the smallest skeleton size; the current union keeps both progress signals — see "Repair round 1" below.)
- **Checks (added, new e2e group “reset-announcement”):** seat 4 → unseat ×4 asserts seated 0 and the retry caption (“墊子上的人都離座了…”), then reset asserts caption and last live-region announcement are exactly `text.resetCaption` and `data-tried-count="0"`; a second test resets directly from seated figures and asserts the same reset caption. The fresh page start caption is also pinned first, so start vs reset captions cannot be confused.

## Q-2 — `swallowClick` not cleared when a drag ends off `seatBtn`

- **Verdict: confirmed.**
- **Root cause:** `endDrag` set `swallowClick = true` for every active drag (including cancelled and off-target releases), and the flag was cleared only by the `seatBtn`/`boardBtn` click handlers or by `startDrag` on a fresh seat press. When a drag ends off `seatBtn` (mouse-family release, unavailable/revoked pointer capture, or `pointercancel`/`lostpointercapture`), no click reaches those handlers (the click goes to the common ancestor, or none fires), so the flag stayed armed indefinitely. The next keyboard Enter/Space on `seatBtn` (a `click` with no preceding `pointerdown`, so `startDrag` never runs) or the next `boardBtn` click (no `startDrag` at all) had its first activation silently swallowed. This is the same cross-scene stale-swallow pattern previously fixed in `anatta`/`dependent`/`eightfold` (see `content/reviews/muse-fix-06-01.md`).
- **Change (`vinaya-quorum.view.mjs:238-261,290,322,328-348,364`):** the flag is now managed by `armSwallowClick()`/`clearSwallowClick()`/`consumeSwallow(ev)`:
  - armed in `endDrag` with a 350 ms `win.setTimeout` backstop (cleared on dispose and on consume);
  - cleared by `startDrag` (unchanged fresh-press behaviour), by a root `keydown` (Enter/Space/Spacebar, which also sets `keyboardClickPending`), by root `focusin`, and by root `pointerdown`/`mousedown`;
  - both click handlers go through `consumeSwallow(ev)`: a keyboard-made click (`keyboardClickPending && ev.detail === 0`) never consults the flag and clears it, while a pointer click consumes a still-armed flag exactly once — so a genuine drag still seats exactly one figure (existing drag assertions unchanged) and a completed on-board drop cannot double-seat.
- **Checks (added, new e2e group “drag-then-keyboard”):** a real mouse drag of the seat token released 120 px above its start (off the board) asserts `data-dragging="1"` mid-drag, seated unchanged, and the dropped-away caption; then keyboard Enter on seat must register on the first press (seated 0→1; the old code swallowed it). A second off-target drag followed by keyboard Space on the board button asserts the caption becomes exactly `text.boardHint` with seated unchanged (the old code swallowed the board click and left the dropped-away caption).

## Checks run

Execution was **NOT_RUN** in this environment: it provides file tools only (no shell), so no test command could be executed here and no green result is claimed. The gate must run, on Chromium:

- `node tests/v2/vinaya-quorum/e2e.mjs` (includes the new `reset-announcement`, `drag-then-keyboard`, and three new comfort-live tests; all pre-existing assertions retained verbatim)
- unit: `node --test tests/v2/vinaya-quorum/` (`reducer.test.mjs`, `scene.test.mjs`, `style.test.mjs`, `vinaya-quorum-gaps.test.mjs` — untouched by this change)
- `node scripts/build-v2.mjs` — **not needed**: scene data and styles are unchanged, and `s/vinaya-quorum.html` contains no view code (verified by searching it for `swallowClick`/`prev.seated`: no matches), so the generated page is unaffected by the view/harness/e2e edits. It was not hand-edited.

Static verification actually performed here:

- Read in full before editing: `runtime/core/lifecycle.mjs`, `runtime/core/comfort.mjs`, `runtime/stages/vinaya-quorum.view.mjs`, `runtime/stages/vinaya-retreat.view.mjs` (reference pattern), `tests/v2/vinaya-quorum/harness/harness.mjs`, `tests/v2/vinaya-quorum/e2e.mjs`, plus the scene/reducer/style tests.
- Read back every edited region after editing (view comfort block, `messageFor`, drag/swallow block, dispose; harness; new e2e groups).
- Grep confirmations: no remaining `prev.seated > 0` in the view (the legitimate `wentDown` comparison at `vinaya-quorum.view.mjs:177` is untouched); `swallowClick = true` now occurs only inside `armSwallowClick()`; no `comfort: html.classList.contains(...)` boolean remains in the harness (the class check now lives only inside the comfort object's `on` getter).
- Dispose-safety reasoning checked against the e2e tracker: the comfort subscription is a Set entry (not an `EventTarget` listener), the new root listeners are registered through the view's tracked `on()` helper and removed in `dispose()`, `unsubComfort()` is called in `dispose()`, and the swallow backstop timer is cleared in `dispose()` via `clearSwallowClick()`.

## Remaining risks / gate notes

- The new drag-then-keyboard test reuses the existing e2e's proven “move 120 px up from the token centre” drop-away geometry (with the panel scrolled to `block: "start"`, as in `dragSeat`), and asserts `data-dragging="1"` before release so a non-lifting drag fails loudly rather than passing vacuously.
- If the gate's Chromium run shows the 350 ms backstop interacting with a slow synthetic click in the existing drag test, note the existing `dragSeat` assertion (exactly one figure seated) is unchanged and must still pass via `consumeSwallow`; do not loosen it.

## Repair round 1 — gate failure `reset-announcement` (reset directly from seated figures)

- **Gate result on the previous work:** build/tests/product/scope/yaml green; e2e `vinaya-quorum` 66/67, failing only `reset-announcement` — “reset directly from seated figures also announces the reset”: got the start caption (`墊子上還沒有人坐…`), want `text.resetCaption` (`全部重來：墊子空下來，已經坐到過的數目也清掉了。`).
- **Verdict: confirmed; cause was the Q-1 fix itself, in this scene's view only.** The intermediate Q-1 change *replaced* `prev.seated > 0` with `triedCount(prev) > 0`. Seating two figures (below the smallest skeleton size, four) leaves `triedCount(prev) === 0`, so a RESET from `{seated: 2, tried: ∅}` to the initial game fell through to `text.startCaption`. The other reset path (seat to four, unseat everyone, then reset) passed because `triedCount(prev) > 0` there.
- **Root cause:** treating the two progress signals as alternatives instead of a union. A reset clears *both* the figures on the mat and the tried sizes, so reaching the empty, untried game from a previous game that had either figures seated or sizes tried is the reset announcement. This mirrors `kalama.view.mjs:191` (`prev.last || triedCount(prev) > 0`) and `friend.view.mjs:208` (`prev.steps > 0 || … || prev.tried…`).
- **Change (`runtime/stages/vinaya-quorum.view.mjs:184`, one line; no test, assertion, or other file changed this round):**
  `prev && (prev.seated > 0 || triedCount(prev) > 0) ? text.resetCaption : text.startCaption`.
- **Case trace after the fix:** first paint (`prev === null`, initial game) → start caption, unchanged; seat four → unseat ×4 (`triedCount(game) > 0`) → retry caption, unchanged branch; then RESET (`prev.seated === 0`, `triedCount(prev) === 1`) → reset caption (Q-1, live region included, unchanged from the passing test); RESET directly from two seated figures (`prev.seated === 2`, `triedCount(prev) === 0`) → reset caption (the failing gate check); RESET of an untouched mat is still the same-object no-op handled by `act()`'s noop caption, unchanged.
- **Checks run:** execution was again **NOT_RUN** in this environment (file tools only, no shell), so no green result is claimed here. Static verification performed: re-read the edited `messageFor`/`update` region (`vinaya-quorum.view.mjs:173-226`), traced every caption case above against `vinaya-quorum.mjs` (reducer: UNSEAT keeps `tried`, RESET returns `initialGame()`) and both store implementations (`runtime/core/store.mjs:43-44`, harness `test-store.mjs:18-19`), and grepped the e2e for all `startCaption`/`resetCaption` assertions (lines 367, 374, 376, 382 — all covered by the trace; none edited). The gate must re-run `node tests/v2/vinaya-quorum/e2e.mjs` on Chromium, where this check is expected to pass with the suite at 67/67; `node scripts/build-v2.mjs` remains unnecessary (view code is not embedded in `s/vinaya-quorum.html`; verified by grep that the generated page contains no `prev.seated`/`triedCount(prev)` text).
