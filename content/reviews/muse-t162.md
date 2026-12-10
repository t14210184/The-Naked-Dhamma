# Muse t162 — kalama WebKit-only failure: `dragging state while lifted` reads `0`

Scope respected: only `runtime/stages/kalama.view.mjs`, `runtime/stages/kalama.style.mjs`,
`tests/v2/kalama/e2e.mjs`, and this review. `scripts/data/*`, `scripts/build-v2.mjs`, scene
files, and all other scenes untouched. `s/kalama.html` not hand-edited (see NOT_RUN below).

Evidence note: `webkit0.log` is not present in this worktree (`**/*.log` finds none), so the
diagnosis is from the FAIL quoted in the task (`dragging state while lifted: got "0" want "1"`,
`tests/v2/kalama/e2e.mjs` normal-motion group), the harness/layout geometry, the view code,
and the in-repo precedent documenting the same WebKit scroll behaviour
(`tests/v2/dependent/e2e.mjs:99-104`). WebKit itself was not run locally (task reserves it for CI).

## Root cause

Two defects compound; either alone leaves `data-dragging="0"` on WebKit while Chromium passes.

1. **The real `mouse.down()` in the failing test never lands on the card on WebKit.**
   The normal-motion drag is the only kalama drag that scrolls only the card
   (`scrollIntoViewIfNeeded()` on `lie`, then `boundingBox()` → `mouse.move/down`).
   Every other kalama drag goes through `dragCard`, which first scrolls a *tray* into view —
   that extra scroll is what lifts the card centre clear of the fixed source bar, which is why
   those drags pass on WebKit.
   At 1440×900 the tall stage (`aspect-ratio:320/204`, ~390px) pushes the second-row `lie` card
   below the fold. Chromium's `scrollIntoViewIfNeeded` honours `scroll-margin-bottom`, stopping
   the card bottom ≥72px (now ≥120px) above the viewport bottom, so its centre sits above the
   fixed bar (top ≈839 of 900). WebKit's minimal scroll does not honour `scroll-margin-bottom`
   (documented in-repo at `tests/v2/dependent/e2e.mjs:99-104`): it leaves the card bottom flush
   with the viewport bottom (900), putting the ~76px-tall card's centre at ≈862 — at/under the
   bar top (839). A real mouse-down at that centre hits the fixed `#source-bar`, not the card;
   no `pointerdown`/`mousedown` reaches the view, no drag starts, and `data-dragging` correctly
   stays `0`. The view cannot set a state for a press it never received.

2. **The view's drag was fragile to WebKit event order / capture loss even when the press lands.**
   - *Family lock-in (pointer events order):* `startDrag` recorded whichever of
     `pointerdown`/`mousedown` arrived first as `drag.kind`, and the window move/up handlers
     then ignored the other family (`drag.kind === "pointer"` / `"mouse"` gates). If an engine
     delivers a mouse drag as only one family after the other family won the press (or in the
     opposite order), every move is ignored and the card never lifts.
   - *Capture-loss reset:* `lostpointercapture` unconditionally called `endDrag(ev, true)`,
     clearing the visual and `data-dragging="0"`. A mid-press capture loss (no release) would
     cancel a live lift even though the window move/up tracking — added precisely so the drop
     is seen when capture is unavailable or the pointer leaves the lagging rect — still owns
     the drag.

## Change

- `runtime/stages/kalama.view.mjs:326-355` — while a drag is live, both event families are
  accepted regardless of which won the press: `pointermove` still checks `pointerId` for a
  pointer-started drag (`moveDrag(ev, fromMouse)`), `mousemove` is accepted for any live drag,
  `pointerup` ends a pointer-started drag on matching `pointerId`, and `mouseup` is a fallback
  end for any live drag. A duplicate-family event for the same physical move recomputes the
  same transform/drop (idempotent); the first up ends the drag, removes the listeners, and arms
  the existing click swallow, so tap/keyboard/click behaviour is unchanged. The registered
  listener set is identical (pointermove/pointerup/pointercancel/mousemove/mouseup), so the
  dispose listener accounting is unchanged.
- `runtime/stages/kalama.view.mjs:372-380` — `lostpointercapture` now cancels only when no
  button is pressed (`ev.buttons === 0`, i.e. the up was genuinely missed). A mid-press
  capture loss is ignored because the window tracking still owns the drag.
- `runtime/stages/kalama.style.mjs:8-11,37` — card/return/tray `scroll-margin-bottom`
  `4rem` → `120px` (above the fixed bar's ~61px, ~69px in comfort), following the
  dependent/jhana precedent, for engines that honour scroll-margin. Comment states the WebKit
  caveat explicitly.
- `tests/v2/kalama/e2e.mjs:142-193,623-633` — new `scrollCardCentreAboveBar(page, sel)` helper
  applied in the normal-motion drag after `scrollIntoViewIfNeeded()`: one computed `scrollTo`
  (tiered preferences, as in dependent/jhana) that scrolls as a real user would until the card
  centre is above the bar — smallest move first, so Chromium's already-correct position is
  preserved exactly (tier 1 clamps to the current scroll when it already satisfies). A new
  check at the call site then *requires* the centre to be above `barTop` and hit-testable
  (`elementFromPoint`) before `mouse.down()`. Unconditional — no browser branch, no exemption.

Not weakened: no assertion or guard was deleted, skipped, or loosened, and one check was
added. In particular the `dragCard` guard refusing any centre outside the viewport,
at/under the fixed source-bar top, or not hit-testable (`tests/v2/kalama/e2e.mjs:120-140`,
including `p.y < p.barTop` at line 127) is byte-identical, as are the lift/drop/release
assertions in the failing test (now lines 637-641: `data-dragging "1"` while lifted,
`is-dragging`, `"0"` on release, release-away selects).

## Checks run (static — this session has only file tools, no shell/browser)

- Re-read the edited view drag code (`kalama.view.mjs:326-381`): family acceptance, pointerId
  gates, first-up ends + removes listeners, swallow-click only for active drags, plain-tap path
  unchanged; `lostpointercapture` guard keeps the missed-up cleanup (`buttons === 0`).
- Re-read the `dragCard` guard after editing (`e2e.mjs:120-140`): viewport bounds,
  `p.y < p.barTop`, hit-test, lift/drop/state assertions all present and unchanged.
- Re-read the helper + call site (`e2e.mjs:142-193,620-642`) and hand-checked the tier
  arithmetic for both engines at 1440×900: Chromium (bottom 120px above viewport bottom after
  the style change) → tier 1 keeps the current scroll; WebKit (bottom flush at 900) → tier 1
  scrolls ~73px further, centre ≈789 < barTop 839, card fully on screen. Fallback tiers only
  relax the helper's own bottom/top preferences, never the centre-above-bar requirement, and
  the call-site check fails loudly if no feasible scroll exists.
- Grepped `tests/v2/kalama/**`: no `.skip`/`test.skip`/`skip(`, no `R11_BROWSER`/engine branch
  introduced by this change.
- Grepped `runtime/stages/kalama.view.mjs`: the five window drag listeners are registered
  exactly once each, same types as before; card listeners (click/pointerdown/mousedown/
  lostpointercapture) unchanged in count.
- Grepped `s/kalama.html` for `scroll-margin|is-dragging|setPointerCapture`: no matches — the
  generated page loads the runtime modules and does not embed the changed view/style code, and
  scene/registry inputs are unchanged, so regeneration is expected byte-identical.

## NOT_RUN (no shell/browser in this environment; gate/CI to confirm)

- Chromium e2e: NOT_RUN here. Command for the gate: `node tests/v2/kalama/e2e.mjs`
  (Chromium default). Expected unchanged on Chromium: tier-1 helper is a no-op at Chromium's
  scroll position, and the view's duplicate-family moves are idempotent recomputations.
- WebKit e2e (`R11_BROWSER=webkit`, webkit0 shard): NOT_RUN here by design — this is the CI
  confirmation the task reserves. Expected: `mouse.down()` now lands on the card (centre above
  the bar, hit-tested by the new check), and the lift registers via whichever event family
  WebKit delivers, immune to a mid-press `lostpointercapture`.
- Unit tests: NOT_RUN here. Commands: `node --test tests/v2/kalama/kalama-gaps.test.mjs
  tests/v2/kalama/style.test.mjs` (neither pins `scroll-margin-bottom` or the drag listener
  predicates; checked by inspection/grep).
- `node scripts/build-v2.mjs` regeneration of `s/kalama.html`: NOT_RUN here (no shell);
  expected no-op per the grep above — CI/browser-check will produce/verify it.
- Real-device / real-iPhone WebKit, screen-reader, and human acceptance: NOT_RUN, not claimed.
