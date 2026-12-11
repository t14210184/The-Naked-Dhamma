# CI 7019d9a9 — anatta fix06 drag-then-keyboard: root cause and fix

Failing line (Chromium and WebKit runs, `content/ops/r11/ci-logs/7019d9a9/`):

```
FAIL fix06-drag-then-keyboard fix06: drag a tile away, then press Enter on another
tile — the second activation registers (no stale swallow) ::
drag lifted the formation tile: got "0" want "1"
```

## Root cause

The assertion is correct; the drag never starts. Two defects in the product
code combine at 390px:

1. **Layout / hit area (primary).** At narrow widths the tall decorative
   stage (aspect-ratio 320/210, ~240px at 390) plus the invite/panel text
   pushed the second tile row (perception/formation) so low that the
   formation tile's centre sat at/under the fixed `#source-bar` at the
   initial scroll position. The test's `scrollIntoViewIfNeeded()` does not
   rescue this: a tile already inside the viewport (even under the fixed
   bar) is not scrolled at all, and where a minimal scroll does happen,
   WebKit ignores `scroll-margin-bottom`. The real `mouse.down()` therefore
   lands on the source bar, never on the tile — no `pointerdown`, no drag,
   `data-dragging` stays `"0"`. This is the same mechanism documented in the
   kalama/vinaya-money/vinaya-sima e2e suites ("a real mouse-down there hits
   the bar, not the button, no drag starts"). The other anatta drags were
   unaffected for structural reasons: `dragTile()` also scrolls the window
   button into view (which scrolls the page further, lifting the tile clear
   of the bar, and then asserts both centres hit-testable), and the
   normal-motion drag runs at 1440px where the tile is well above the bar.

2. **Drag state (secondary, WebKit).** `anatta.view.mjs` ended any drag on
   `lostpointercapture`. WebKit can fire that mid-press without an up;
   capture loss alone is not a release while a button is still pressed and
   the window move/up tracking still owns the drag. Sibling views
   (kalama, vinaya-money, vinaya-sima, vinaya-parajika, …) already guard
   this with `if (ev.buttons) return;`; anatta did not, so a mid-press
   capture loss could cancel a live lift and reset `data-dragging` to "0".

## Change (product code first)

- `runtime/stages/anatta.style.mjs` — at `<=560px`: cap the decorative stage
  height at `34vw`, drop the invite to `1em` (still 28px under comfort's
  `max(28px, 1rem)` root), and trim stage/invite/panel-title margins. Tile
  rows now start high enough that even the second row's centre is above the
  fixed source bar at the initial scroll position. Stage art is
  `preserveAspectRatio="meet"` inside the capped box, so all art parts stay
  inside the stage; no text or control sizes change, comfort minima
  (28px text / 56px controls) unaffected.
- `runtime/stages/anatta.view.mjs` — `lostpointercapture` handler: ignore
  the event while `ev.buttons` is pressed (window tracking owns the drag);
  cancel only when no button is pressed (the up was genuinely missed).
  `pointercancel` handling is unchanged.
- `tests/v2/anatta/e2e.mjs` — fix06 test setup only: centre-scroll the
  formation tile (the scroll `hitTargetCheck` already uses in this file)
  instead of a minimal `scrollIntoViewIfNeeded`, then assert — before the
  drag — that the centre is in the viewport, strictly above the source-bar
  top, and hit-testable via `elementFromPoint`. No assertion was deleted,
  skipped, loosened or browser-exempted: the real `mouse.down/move/up` on
  the visible tile and every original `eq` (lift, release, no-open,
  Enter-on-feeling registers) are byte-for-byte unchanged, and the setup
  guard is strictly stronger, mirroring `dragTile`'s existing guard.
- `tests/v2/anatta/fix06.test.mjs` — pin all three fixes in the node suite
  so removing any of them fails unit tests (buttons guard, `34vw` cap,
  e2e hit guard).

No scene/content text changed (content stays within
`anatta.scene.mjs` and its registry claims); no dialogue invented;
`s/anatta.html` untouched (the view injects this CSS at runtime, so no
rebuild is needed); no version directories touched.

## Local checks

- Static verification only in this session (no execution tool available
  here, so no browser run is claimed): re-read all edited regions;
  cross-checked the mechanism and both fixes against the sibling
  precedents in-tree (`tests/v2/kalama/e2e.mjs`,
  `tests/v2/vinaya-money/e2e.mjs` scroll-above-bar notes;
  `runtime/stages/kalama.view.mjs` / `vinaya-money.view.mjs`
  lostpointercapture guard); confirmed no unit test pins the old stage
  aspect or invite size (`style.test.mjs` pins only comfort/base/motion/
  focus rules, all untouched); confirmed other anatta e2e paths
  (centre-scrolled hit checks, dragTile, 1440 normal-motion, comfort,
  reduced-motion, screenshots) do not depend on the uncapped narrow stage
  height — stage parts are checked by overlap inside the stage box, and
  the art letterboxes under `meet`.
- NOT_RUN locally: Chromium e2e and node unit suite (no runner in this
  environment); WebKit is CI-only per the R11 contract. CI on the new SHA
  must confirm `fix06-drag-then-keyboard` passes under both engines at
  320/390/1440, with the original drag-lift assertion unchanged.
