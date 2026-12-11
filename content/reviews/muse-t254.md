# Muse t254 — vinaya-parajika: ctx.comfort honoured/subscribed, lostpointercapture guard, harness live comfort object

Scope respected: only the vinaya-parajika files — `runtime/stages/vinaya-parajika.view.mjs`,
`runtime/stages/vinaya-parajika.style.mjs`, `tests/v2/vinaya-parajika/harness/harness.mjs`,
`tests/v2/vinaya-parajika/e2e.mjs`, `tests/v2/vinaya-parajika/style.test.mjs`, and this review.
`content/scenes/vinaya-parajika.scene.mjs` and the reducer (`runtime/stages/vinaya-parajika.mjs`)
are unchanged (no finding touched them). `scripts/data/*` and `scripts/build-v2.mjs` untouched
(read-only). `s/vinaya-parajika.html` not hand-edited and not regenerated: the scene data is
unchanged and the built page embeds only scene JSON/static content, not the view or its CSS
(checked: `s/vinaya-parajika.html` has no view CSS; `scripts/build-v2.mjs` only iterates
`scene.styles`, which this scene does not define), so there is nothing for
`node scripts/build-v2.mjs` to change here. No assertion or guard was deleted, skipped, or
loosened; every change below only adds assertions, adds the `[data-comfort="1"]` selector
alternatives alongside (not instead of) the existing `html.comfort` selectors, and adds the
`ev.buttons` early-return to the `lostpointercapture` handler. No browser-specific exemption
was added anywhere.

Evidence note: the audit excerpt in the task is truncated mid-way through the `council-700`
section, so the three vinaya-parajika items are taken from the task's own enumeration
((1) view/style ignore `ctx.comfort`, (2) `lostpointercapture` ends a drag while the button is
still pressed, (3) harness comfort object with live getter). Each was confirmed against the
current code before changing it, as detailed per finding.

## (1) View/style ignore `ctx.comfort` — CONFIRMED

Root cause: `runtime/stages/vinaya-parajika.view.mjs` (pre-fix line 121) computed calm as
`ctx.reducedMotion || html.classList.contains("comfort") || mq.matches` — it never read
`ctx.comfort.on`, never called `ctx.comfort.subscribe`, set no `data-comfort` attribute, and
`dispose()` had nothing to unsubscribe. `runtime/stages/vinaya-parajika.style.mjs` (pre-fix
lines 60-63) applied all comfort sizing (28px text, 56px controls, motion off) only under
`html.comfort`. In production this was masked because the real comfort service
(`runtime/core/comfort.mjs:29,37-41`) derives `on` from the same `html.comfort` class and
toggles that class in `setComfort`, so the MutationObserver path happened to fire. But the
contract object is the source the lifecycle passes (`runtime/core/lifecycle.mjs:87,92`:
`comfort: services.comfort || { on: false }`, `reducedMotion` derived from
`services.comfort.reducedMotion`), and a `ctx.comfort.on === true` with no `html.comfort`
class (exactly what the sibling-fixed scenes' ctx-only tests construct) produced no comfort
sizing at all here. The pre-existing e2e "toggling comfort" test only exercised the
html-class path, because the harness toggle flipped the class and the harness passed a
boolean snapshot (see (3)), so `subscribe` was never exercised.

Change (mirrors the already-fixed siblings `council-700.view.mjs:158-180` /
`salt.view.mjs:74-106` and their styles):

- `runtime/stages/vinaya-parajika.view.mjs:57` — root now carries `"data-comfort": "0"`.
- `runtime/stages/vinaya-parajika.view.mjs:121-135` — new `isComfort()` reading
  `(ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
  html.classList.contains("comfort")` (object shape from lifecycle/comfort.mjs, boolean
  fallback kept so a bare boolean ctx still works); `calm()` now uses `isComfort()`;
  `applyCalm()` sets both `data-calm` and `data-comfort`; the view subscribes via
  `ctx.comfort.subscribe(applyCalm)` when available (`unsubComfort`), in addition to the
  existing mq listener and html-class MutationObserver (both unchanged).
- `runtime/stages/vinaya-parajika.view.mjs:347` — `dispose()` calls `unsubComfort()` when
  subscribed, beside the existing mq/MO teardown.
- `runtime/stages/vinaya-parajika.style.mjs:2,60-63` — each `html.comfort` comfort rule
  gained its `.vinaya-parajika[data-comfort="1"]` twin with identical declarations
  (root `font-size:max(28px,1rem)`, `*` motion off, tag/note/tokenstate/boardsub/rowcite/
  blockquote-cite `font-size:max(28px,1em)`, `button{min-height:56px;min-width:56px}`).
  The `html.comfort` selectors are kept verbatim, so the existing exact-selector unit
  tests still match one segment of each combined selector list.
- `tests/v2/vinaya-parajika/style.test.mjs:182` — ADDED unit test pinning the
  `[data-comfort="1"]` rules: exact main/button selectors, 28px covered text
  (tag/note/tokenstate/boardsub/rowcite/cite), ≥56px button min size, and motion-off via
  the existing `assertMotionOff` helper. No existing style assertion changed.
- `tests/v2/vinaya-parajika/e2e.mjs:544-622` — ADDED e2e toggling comfort through the
  object, not the class: (a) a fresh mount with `comfort: { on: true }`,
  `reducedMotion: false`, and no `html.comfort` asserts `data-calm=1`, `data-comfort=1`,
  sway `none`, transition `0s`, root font ≥28px, button min-height/min-width `56px`;
  (b) a fresh mount with a live `{ on, subscribe }` object asserts calm/comfort flip both
  ways on subscribe notify with `html.comfort` never present, sway stops/restores, and
  `dispose()` unsubscribes.
- `tests/v2/vinaya-parajika/e2e.mjs:627-674` — ADDED `comfort-object` group opening the
  harness with `?comfortObj=1` (object on, no html class): asserts `data-comfort=1`/
  `data-calm=1`, lays all seven cards by tap, then requires every scene button ≥56px,
  every scene text node ≥28px, sway/transition off, and no horizontal overflow; then
  toggles ctx-only comfort off and on again via `setObjectOnly` (subscribe path, html
  class asserted untouched both times) with sway restoring and re-stopping.

## (2) `lostpointercapture` ends drag while button still pressed — CONFIRMED

Root cause: pre-fix `runtime/stages/vinaya-parajika.view.mjs:305` was
`on(u.tokenBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); })`
with no `buttons` check. Capture loss alone is not a release: WebKit can fire
`lostpointercapture` mid-press without a following `pointerup`, and the old handler
cancelled the live drag (`drag = null`, window move/up listeners removed,
`data-dragging` back to `"0"`) while the user's button was still down — the exact defect
already guarded in `runtime/stages/vinaya-money.view.mjs:368-376`. Note the window
move/up tracking in this scene (`attachDragListeners`, lines 279-295 pre-fix) already owns
the drag independently of capture, so ignoring a mid-press capture loss is safe: the
subsequent real `pointerup`/`pointermove` still drive the same drag, and a normal
`pointerup` (handled before any genuine `lostpointercapture`, with `drag` already null)
is unaffected.

Change:

- `runtime/stages/vinaya-parajika.view.mjs:313-321` — handler now verbatim in structure
  the vinaya-money guard: bail unless the event matches the live pointer drag; `if
  (ev.buttons) return;` (button still pressed — window tracking still owns the drag);
  only with no button pressed (the up was missed) does it fall through to
  `endDrag(ev, true)`. The explanatory comment follows the money scene's wording.
- `tests/v2/vinaya-parajika/e2e.mjs:714-806` — ADDED `drag-lostpointercapture` group
  (1440, real geometry asserted first: token and board centres in viewport, above the
  fixed source bar, hit-testable). A synthetic pinned-pointerId drag lifts the dharm
  card, fires `lostpointercapture` with `buttons=1`, and asserts `data-dragging` stays
  `"1"`, the lifted visual stays, the drag still tracks over the table (`is-over`), and
  the subsequent `pointerup` on the table lays the card. A second synthetic drag then
  fires `lostpointercapture` with `buttons=0` and asserts the drag cancels
  (`data-dragging="0"`, visual cleared, previous card unchanged, nothing laid) — i.e.
  the missed-release path is preserved, not loosened.

## (3) Harness comfort is a boolean snapshot, not a live object — CONFIRMED

Root cause: pre-fix `tests/v2/vinaya-parajika/harness/harness.mjs:23` passed
`comfort: html.classList.contains("comfort")` inside `ctx()`, a boolean evaluated once
when the view was mounted. The production contract is a live service object:
`runtime/core/lifecycle.mjs:92` passes `services.comfort` (default `{ on: false }`) and
`runtime/core/comfort.mjs:28-48` defines `get on()`, `get reducedMotion()`,
`subscribe(fn) -> unsubscribe`, and `setComfort(v)`. The harness boolean therefore froze
at mount time, diverged from the contract after any later toggle, and made finding (1)
untestable. The harness `#comfort-toggle` likewise flipped only the html class.

Change (mirrors `runtime/core/comfort.mjs` / `vinaya-training` + `vinaya-quorum` harnesses):

- `tests/v2/vinaya-parajika/harness/harness.mjs:14-35` — one shared live `comfort`
  object: `get on()` returns the ctx-only object state OR the `html.comfort` class,
  `get reducedMotion()` is `on || matchMedia("(prefers-reduced-motion: reduce)").matches`,
  `subscribe(fn)` returns an unsubscribe, `setComfort(v)` sets object state + html class
  and notifies subscribers, and `setObjectOnly(v)` flips only the object state (no html
  class) and notifies — the latter exists solely so the e2e can prove the view honours
  `ctx.comfort.on`/`subscribe` without the class. `?comfortObj=1` starts the object on.
- `tests/v2/vinaya-parajika/harness/harness.mjs:46-47,65,68` — `ctx()` now passes the
  `comfort` object and a live `get reducedMotion()` (previously both were mount-time
  snapshots); `#comfort-toggle` calls `comfort.setComfort(!comfort.on)`; `window.__h`
  exposes `comfort` and `setComfort` for assertions.
- `tests/v2/vinaya-parajika/e2e.mjs:515-543` — ADDED harness-shape assertions in the
  comfort-live group: `window.__h.comfort` is an object (not a boolean), `on` is a
  boolean read through a live getter (own-property descriptor `get` is a function, as is
  `reducedMotion`'s), `on === false` after the toggle-back test with `html.comfort` off,
  `subscribe`/`setComfort`/`setObjectOnly` exist, `subscribe` returns an unsubscribe
  function, and `reducedMotion` tracks on/matchMedia. The pre-existing toggle test's
  assertions are unchanged and still drive the same class flip through the new
  `setComfort`.

## Checks run

Static, in this environment (only file tools are available here — no shell/browser — so
browser/unit/build runs are NOT_RUN below, stated plainly, not claimed):

- Re-read every edited region after editing: view comfort block + drag handler + dispose
  (`vinaya-parajika.view.mjs:57,119-135,313-321,341-349`), style comfort rules
  (`vinaya-parajika.style.mjs:60-63`, including catching and fixing a doubled
  `.vinaya-parajika` segment in the new boardsub selector before finalising), harness
  (`harness.mjs:1-69`), new e2e regions (`e2e.mjs:515-674,714-806`), and the new style
  test (`style.test.mjs:182-209` plus its parser at lines 60-104).
- Traced the pre-existing suites against the changes by inspection: the `?comfort=1`
  width groups (html-class path unchanged; the injected `!important` mutation styles
  still override both the html and `[data-comfort]` normal declarations, so the
  40px-control and removed-min-height detectors behave as before); comfort-live toggle
  (now via `setComfort`, which flips the same class and additionally notifies);
  reduced-motion group (harness `reducedMotion` getter still true under emulated
  `prefers-reduced-motion`, drag code path unchanged for real trusted drags —
  `pointerup` ends the drag before any genuine `lostpointercapture`, which then sees
  `drag === null`); dispose group's tracked listeners/observers (the comfort
  subscription is not a DOM listener and is now explicitly unsubscribed on dispose);
  sound/keyboard/source flows (untouched code paths; `ctx.reducedMotion` is now a live
  getter with the same values).
- Traced the new assertions against the view code: `isComfort()` handles object,
  boolean, and absent `ctx.comfort`; `applyCalm` runs at mount (initial
  `data-comfort` correct for `?comfort=1`, `?comfortObj=1`, and plain mounts) and on
  mq change, html-class mutation, and comfort notify; the style test's exact-selector
  lookups match single segments of the combined selector lists, and its
  `[data-comfort="1"] *` motion-off lookup matches the second segment of the motion
  rule. For the synthetic drag test: token/board centres at 1440 are in-viewport and
  hit-testable (same geometry the existing real-mouse `dragCard` asserts at this width),
  the synthetic `pointerdown`'s `setPointerCapture(77)` failure is caught by the view's
  existing try/catch, window move/up handlers require the pinned pointerId, and the
  `buttons=0` case asserts cancellation rather than laying.
- Grepped the scope: no remaining boolean `comfort:` snapshot in the harness; no
  `lostpointercapture` handler without the `buttons` guard in the view; unit tests
  (`scene.test.mjs`, `reducer.test.mjs`, `vinaya-parajika-gaps.test.mjs`) pin no view
  comfort/drag source strings and are unaffected (stage reducer and scene data
  unchanged); `style.test.mjs`'s pre-existing html.comfort assertions still match (see
  above).

NOT_RUN here (gate/CI to confirm):

- Chromium e2e: `node tests/v2/vinaya-parajika/e2e.mjs` (expected green per the traces
  above; includes the new comfort-live object/subscribe, comfort-object ctx-only, and
  drag-lostpointercapture tests alongside all pre-existing groups).
- Unit tests: `node --test tests/v2/vinaya-parajika/scene.test.mjs tests/v2/vinaya-parajika/reducer.test.mjs tests/v2/vinaya-parajika/style.test.mjs tests/v2/vinaya-parajika/vinaya-parajika-gaps.test.mjs`.
- `node scripts/build-v2.mjs` regeneration: not needed (scene data unchanged; view/style
  are not embedded in `s/vinaya-parajika.html`) and NOT_RUN here — no shell. The page was
  not hand-edited.
- Real-device, screen-reader, and human acceptance: NOT_RUN, not claimed.
