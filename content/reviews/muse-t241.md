# Muse t241 — vinaya-ovada: placed-slot note contrast, lostpointercapture guard, harness comfort object

Scope: only `runtime/stages/vinaya-ovada.style.mjs`,
`runtime/stages/vinaya-ovada.view.mjs`,
`tests/v2/vinaya-ovada/e2e.mjs`, `tests/v2/vinaya-ovada/style.test.mjs`,
`tests/v2/vinaya-ovada/harness/harness.mjs`, and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, scene/registry files, and all other
scenes untouched. No assertion or guard was deleted, skipped, or loosened;
the contrast threshold stays `>= 4.5` in both themes, and the only test
changes are added selectors/assertions. No browser-specific exemption or
branch was added.

Evidence note: `audit.md` is not present in this worktree (`**/audit.md`
finds none), so each finding below was confirmed or refuted against the
current code and the in-repo precedents named in the task
(`runtime/stages/vinaya-money.view.mjs`, `runtime/core/lifecycle.mjs` /
`runtime/core/comfort.mjs`), not against the audit file itself. All three
findings are **confirmed**; none is refuted, so code was changed for each.

## Finding 1 — BLOCKER contrast: placed-slot note text — CONFIRMED

Root cause: the placed slot button sets its own text to on-accent ink on the
accent background
(`runtime/stages/vinaya-ovada.style.mjs:40`,
`.vinaya-ovada-slot[aria-pressed="true"]{background:var(--vo-accent);color:var(--vo-on-accent)}`),
but the note is a child `<span class="vinaya-ovada-note">` inside the slot
(`runtime/stages/vinaya-ovada.view.mjs:83-87`) with its own colour rule
(`vinaya-ovada.style.mjs:47`,
`.vinaya-ovada .vinaya-ovada-note{…color:var(--vo-muted)}`). A child's own
`color` declaration beats the colour it would inherit from the pressed
button, so the hint text inside a filled slot rendered muted ink on the
accent background. Hand-computed WCAG relative-luminance ratios for
`--vo-muted` on `--vo-accent` (theme values in `runtime/ui/v2.css:2-3`):
light `#54463a` (L≈0.066) on `#7a4a1c` (L≈0.091) ≈ **1.22:1**; dark
`#cdbfa9` (L≈0.530) on `#e0a867` (L≈0.449) ≈ **1.16:1** — the audit's
~1.2:1 in both themes. The slot label/state spans have no own colour and
correctly inherited on-accent; the note was the only placed-slot text
rendered this way, and the existing e2e contrast lists measured the label
but never the note inside a pressed slot, so it was invisible to the suite.

Change:

- `runtime/stages/vinaya-ovada.style.mjs:41` — added
  `.vinaya-ovada .vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note{color:var(--vo-on-accent)}`.
  Specificity (ancestor class + slot class + attribute + note class) beats
  the base note rule regardless of order, and it applies only while the
  slot is pressed, so the unpressed slot note keeps muted ink on the
  surface background exactly as before. `--vo-on-accent` on `--vo-accent`
  hand-computes to ≈7.4:1 light (`#fff` on `#7a4a1c`) and ≈8.5:1 dark
  (`#1b1713` on `#e0a867`), comfortably ≥4.5:1.
- `tests/v2/vinaya-ovada/e2e.mjs:313` (light) and `:435` (dark) — added
  both `'.vinaya-ovada-slot[aria-pressed="true"]'` and
  `'.vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note'` to the
  existing `contrastRatios(...)` lists. The helper (`e2e.mjs:155-166`) is
  unchanged and measures actual rendered colours: foreground from
  `getComputedStyle(n).color`, background by walking up ancestors to the
  first non-transparent `backgroundColor` (the pressed slot's accent), so
  the note entry measures muted→on-accent against accent, not a token
  comparison. Both measurement points run with both slots placed
  (light: after the click/drag flow at `e2e.mjs:254-315`; dark: after
  `placeBoth` at `e2e.mjs:434-436`), so `aria-pressed="true"` matches.
  Threshold unchanged: `ok(c.ratio >= 4.5, …)` in both themes. Before the
  CSS fix the note entries would have reported ≈1.2 and failed; after it
  they report the on-accent ratios above.
- `tests/v2/vinaya-ovada/style.test.mjs:238-244` — added one unit
  assertion (new test, nothing removed) pinning the exact pressed-slot
  note rule and requiring `var(--vo-on-accent)` and not
  `var(--vo-muted)`, so the fix is also locked without a browser.

## Finding 2 — MINOR: lostpointercapture ends drag while still pressed — CONFIRMED

Root cause: `runtime/stages/vinaya-ovada.view.mjs` formerly registered
`lostpointercapture` as a one-liner that called `endDrag(ev, true)`
whenever the pointer id matched the live drag. Capture loss is not a
release: an engine (WebKit in the in-repo precedents) can fire
`lostpointercapture` mid-press with no preceding up, and the view's
window-level `pointermove`/`pointerup` tracking
(`vinaya-ovada.view.mjs:291-300`, present precisely so the drop is still
seen when capture is unavailable) would have been torn down,
`data-dragging` reset to `"0"`, and the lifted card cancelled while the
user's button was still down. `runtime/stages/vinaya-money.view.mjs:368-376`
already carries the guard for exactly this; ovada's handler lacked it.

Change: `runtime/stages/vinaya-ovada.view.mjs:317-325` now copies the
vinaya-money guard: keep the existing `drag` / `kind === "pointer"` /
`pointerId` checks (same conditions, inverted early-return form), then
`if (ev.buttons) return;` — while any button is still pressed the window
tracking still owns the drag, so the capture loss is ignored; with no
button pressed the up was genuinely missed and `endDrag(ev, true)`
cancels as before (the missed-up cleanup is retained, not deleted). The
listener is registered exactly once per card button as before, so
dispose accounting (the e2e leak tracker) is unchanged in count; plain
tap/click/keyboard paths do not go through this handler.

## Finding 3 — MINOR: harness passes comfort as a bare boolean — CONFIRMED

Root cause: `tests/v2/vinaya-ovada/harness/harness.mjs` formerly passed
`comfort: html.classList.contains("comfort")` — a boolean snapshot taken
once when `ctx()` ran at mount. The production contract is an object:
`runtime/core/lifecycle.mjs:92` passes `services.comfort` through as
`ctx.comfort` (default `{ on: false }`), and the real service
(`runtime/core/comfort.mjs:29`) exposes `get on()` reading the live
`html.comfort` class. The ovada view reads object form first
(`vinaya-ovada.view.mjs:133-136`: `ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort`),
so the harness was exercising only the legacy boolean branch and a later
comfort toggle would not be reflected through `ctx.comfort.on` at all
(the suite still passed comfort-live because the view additionally
checks `html.classList` and observes class mutations — which masked the
shape mismatch instead of testing it).

Change: `tests/v2/vinaya-ovada/harness/harness.mjs:17-19` defines one
shared `comfort` object with `get on() { return html.classList.contains("comfort"); }`
(mirroring `runtime/core/comfort.mjs:29`), and `ctx()` now passes
`comfort` (`harness.mjs:30`). No `subscribe` is added: the view already
tolerates its absence (`unsubComfort` stays null,
`vinaya-ovada.view.mjs:145`, guarded on dispose) and live toggles still
arrive via its `MutationObserver` on the `html` class, so the
comfort-live e2e path is unchanged in behaviour, now through the
production object shape. `reducedMotion` in the harness ctx is untouched.

## Checks run

Static, in this environment (only file tools are available here, so the
browser/unit runs are listed under NOT_RUN below — stated plainly, not
claimed):

- Re-read every edited region after editing: style pressed-slot rules
  (`vinaya-ovada.style.mjs:37-48`), the view drag lifecycle handlers
  (`vinaya-ovada.view.mjs:289-325`), the full harness
  (`harness/harness.mjs:1-53`), the new style test
  (`style.test.mjs:238-244`), and both e2e contrast lists.
- Hand-computed the WCAG contrast ratios quoted above from the theme
  token values in `runtime/ui/v2.css:2-3` (light and dark), for both the
  defective muted-on-accent pair (≈1.22:1 / ≈1.16:1) and the fixed
  on-accent-on-accent pair (≈7.4:1 / ≈8.5:1).
- Grepped `tests/v2/vinaya-ovada/e2e.mjs` for `aria-pressed`: both new
  selectors present in the light list (`:313`) and the dark list
  (`:435`), threshold `>= 4.5` unchanged on the following lines.
- Grepped the view for `lostpointercapture`: single registration site per
  card button at `vinaya-ovada.view.mjs:317`, now with the `ev.buttons`
  guard at `:323`, matching `vinaya-money.view.mjs:368-376`; no other
  drag-termination path was altered.
- Grepped `tests/v2/vinaya-ovada/**` for the old bare-boolean comfort
  form: no matches remain; the getter object is at `harness.mjs:17-19`.
- Read `tests/v2/vinaya-ovada/style.test.mjs` in full: its CSS parser
  treats the new rule as an ordinary exact-selector rule, and no existing
  assertion pins the absence of a pressed-slot note rule, so the added
  test and rule break no unit assertion by inspection.
- Checked `s/vinaya-ovada.html`: it loads `../runtime/boot.mjs` and
  embeds no `vinaya-ovada-note`/`--vo-muted`/`--vo-on-accent` CSS or view
  code (grep: no matches in `s/`), and scene/registry inputs are
  unchanged, so `node scripts/build-v2.mjs` regeneration is expected to
  be a no-op and was not needed (not run here; no shell).

## NOT_RUN (no shell/browser in this environment; gate/CI to confirm)

- Chromium e2e (gate must confirm stays green):
  `node tests/v2/vinaya-ovada/e2e.mjs`. Expected: the two added contrast
  entries pass at ≈7.4:1 (light) and ≈8.5:1 (dark) with both slots
  placed; drag lift/drop, comfort (including live toggle through the
  getter object), reduced-motion, sound, and dispose checks are
  behaviourally unchanged — the pointer guard only *skips* a cancel
  while `ev.buttons` is non-zero, and Chromium fires
  `lostpointercapture` on release with buttons already cleared, so the
  Chromium drag sequence is unaffected.
- Unit tests: `node --test tests/v2/vinaya-ovada/scene.test.mjs
  tests/v2/vinaya-ovada/reducer.test.mjs tests/v2/vinaya-ovada/style.test.mjs`
  (the new placed-slot-note test included).
- `node scripts/build-v2.mjs` regeneration of `s/vinaya-ovada.html`:
  expected no-op per the grep above.
- Real-device / screen-reader / human acceptance: NOT_RUN, not claimed.
