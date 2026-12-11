# D-4 Art Upgrade Review — `friend` (`muse-t312`)

## What changed

Scope honoured: reducer (`runtime/stages/friend.mjs`), events, labels, scripture/registry text
(`content/scenes/friend.scene.mjs`, claim `C00-025-R9-01`, witnesses `E00-FRIEND-SN452` /
`E00-FRIEND-SA768` / `E00-FRIEND-SA726`), and every existing e2e assertion are unchanged.
`scripts/data/*` and `scripts/build-v2.mjs` were not edited. `s/friend.html` is unchanged (scene
data untouched; the page loads the view dynamically and the static storyboard frames carry captions
only, same pattern as the accepted `salt`/`metta` upgrades), so no rebuilt output is included — see
NOT_RUN below.

1. **`runtime/stages/friend.art.mjs` (new)** — original procedural inline SVG built with the shared
   `runtime/view2d/paper.mjs` helpers (`paperDefs`, `grainPattern`, `paperPiece`, `EARTH`, `PAPER`,
   `shade`, `mix`), following the accepted `salt`/`metta` pattern. No three.js, no esbuild, no
   external fonts/network, no traced or copied art (D-6).
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: a separate
     `<svg class="friend-bg" aria-hidden="true" focusable="false">` with 4 cut-paper depth planes,
     each `aria-hidden`: `sky-hills` (flat paper sun disk, drifting cut-paper clouds, two moss
     hill ridges carried over from the base art), `verge-grass` (grass tufts and pebbles along the
     horizon), `earth-ground` (rammed-earth bands with contour lines), and `foreground-verge`
     (darker foreground earth strip with corner tufts/pebbles).
   - `buildStageArt`: the foreground `<svg class="friend-art" role="img">` (aria-label still set
     from the caption by the view), keeping the exact hooks the existing tests rely on:
     `[data-layer="far"]`, `[data-part="path"]`, `[data-part="station-0..3"]`,
     `[data-part="beside-spot"]`, `[data-part="learner"]`, `[data-part="friend"]`,
     `[data-part="pointing-arm"]`, `.f-mover`, `.f-drift`, and the frozen geometry
     (`STATION_X=[52,124,196,268]`, `FEET_Y=208`, beside at station+32/+14, waiting spot (34,214)).
     Clay/wood material look: the named path is a layered rammed-clay band (clay-shading gradient,
     wood-grain pattern at low opacity, worn lighter centre, contour strokes, pebbles between the
     stones); each stepping stone is an irregular hand-authored clay-paper blob (soft shadow, pale
     cut edge, clay-shaded face whose fill the view recolours as stones are walked past, fibre
     grain, specks); the beside stone is the same construction in moss rim.
   - **Figures, from behind (D-5)**: both people are plain paper-cut figures seen from behind —
     hair cap and bun covering the back of the head, neck/ears/hands/feet only, no facial
     features, no halo, no raised seat. The walker has a stepping pose (feet below a woven cotton
     hem band, centre back seam, shoulder yoke). The friend has the same body with standing feet
     and a resting right arm while waiting at the roadside; once joined, CSS cross-fades to
     stepping feet and the raised pointing arm (`data-part="pointing-arm"`, sleeve + hand +
     index finger toward the path ahead) — exactly the "抬手指出前面的路" the captions name, and
     nothing more. Anatomy is kept simple and correct: head/neck, torso robe to the knees, two
     arms with hands, two legs/feet.
   - **Text-only depiction**: the picture shows only what the scene text names — a small path,
     stepping stones on it, the person in the picture, and a good friend standing off to the side
     of the path who walks beside the walker only after JOIN. No buildings, shelters, fences,
     vehicles, animals or named places are drawn: the witnesses disagree on location (SN 45.2 in a
     Sakya town; SA 768/726 at Rājagṛha), so no single place is depicted and no witness details are
     merged into one picture. Background is generic paper landscape only (sky/hills/earth/grass).
     The friend never walks for the walker and nothing is shown as a quantity, coin or score.
     Historical materials only: paper, clay-toned earth/stone, wood-tone grain, plain woven cotton
     robe hems.
2. **`runtime/stages/friend.view.mjs` (updated)** — the old inline `buildFigure`/`buildArt` moved
   into the art module (same coordinates, same `role="img"` + caption aria-label behaviour). The
   view now mounts `buildBackdrop` + `buildStageArt` into `.friend-stage` and binds
   `createParallax` over the stage across the 4 backdrop layers plus stage `far`/`mid`.
   `placeFigures` now moves the beside stone with `put()` relative to its home spot instead of
   setting `cx`/`cy` (the stone is a `<g>` now; its bounding box — the drag drop target — is
   unchanged in meaning). Drag, buttons, readout, captions, audio, closing, calm/comfort handling
   and `dispose()` are unchanged.
3. **`runtime/stages/friend.style.mjs` (updated)** — text colours now come explicitly from
   `runtime/ui/v2.css` theme variables (`--ink`, `--muted`, `--surface`, `--line`, `--accent`,
   `--on-accent`, `--focus`, `--note`); notes and blockquote cites use `--muted` at full opacity
   instead of opacity-blended ink. `.friend-bg` is layered behind `.friend-art`
   (pointer-events none on the backdrop, so dragging still targets the friend figure/stone).
   Added joined-state cross-fades for the friend's resting/pointing right arm and standing/stepping
   feet. All previously tested rules are kept byte-compatible (comfort ≥28px text / ≥56px controls,
   base buttons ≥48px, motion-off selectors, `@keyframes friend-drift`, focus outline, idle rule).
   Reduced-motion media, `data-calm` and `html.comfort` stop the cloud drift, all transitions and
   parallax, as before.
4. **`tests/v2/friend/e2e.mjs` (updated, additions only)** — every existing assertion kept; two
   groups inserted:
   - `D-4 art` at 320 and 1440: backdrop present/`aria-hidden`/`focusable`/non-zero box, ≥4
     backdrop layers and ≥2 stage layers all `aria-hidden`, paper-pieces/filters/patterns present,
     zero SVG `<text>`, zero face features, hair caps present, forbidden motifs absent, all state
     parts (path, both figures, beside stone, four station stones, pointing arm) visible inside the
     stage before and after step+join+step, pointing arm visible once joined, and no horizontal
     overflow at 320 or 1440 in either state.
   - `theme-contrast` at 320/1440 × light/dark: loads the real `/runtime/ui/v2.css`, applies
     `data-theme`, and measures every rendered `.friend` text pair across
     start/alone/together-closing states (≥4.5:1), plus no-overflow checks.
5. **`tests/v2/friend/art.test.mjs` (new)** — unit checks: `backdropSvg()` deterministic,
   ≥4 named layers, aria-hidden/focusable, no text/script/image/href, no banned motifs,
   ≤60 KB string; geometry constants match the frozen view model (beside spot beside, never ahead
   of, each station); art source has no SVG text, no network/three/esbuild references, and stays
   within the ≤60 KB per-file budget.

## Contrast (hand-checked from `runtime/ui/v2.css`, to be re-measured rendered by the e2e group)

The SVG contains no text elements (asserted in e2e and unit tests), so there are no SVG text fills
to measure. For HTML text, pairs use the v2.css variables in both themes. Approximate WCAG ratios
from the token values (light: ink `#2a2118`, muted `#54463a`, surface `#fff`, note `#efe3cc`,
accent `#7a4a1c`, on-accent `#fff`, bg `#faf6ee`; dark: ink `#efe6d8`, muted `#cdbfa9`,
surface `#26201a`, note `#33291d`, accent `#e0a867`, on-accent `#1b1713`, bg `#1b1713`):
ink-on-bg/surface/note ≈ 13–17:1 light, ≈ 12–15:1 dark; muted-on-surface ≈ 9.3:1 light / 9.7:1
dark; muted-on-note (blockquote cites) ≈ 7.4:1 light / 8.4:1 dark (weakest pair); muted-on-bg
≈ 8.7:1 / 10.6:1; on-accent-on-accent (pressed join button) ≈ 7.6:1 light / 9.1:1 dark.
All pairs are comfortably ≥ 4.5:1 in both themes by this calculation; the browser measurement is
NOT_RUN below.

## Asset list (sizes & authorship)

All art is original and hand-authored in this session (Muse Spark) as procedural inline SVG using
the repo's shared paper helpers; nothing was traced, copied, or generated from external artwork.
No separate `.svg` asset files were added — the art is inline in the module below, as permitted.
(`runtime/view2d/paper.mjs` and `runtime/view2d/svg.mjs` are pre-existing shared helpers, reused
unchanged; they are not new assets.)

| File | Authorship | Size / extent | Notes |
|---|---|---|---|
| `runtime/stages/friend.art.mjs` | Original procedural SVG module (this task) | 344 lines, ≈19 KB (exact disk bytes `NOT_RUN` — shell disabled; asserted ≤60 KB by `art.test.mjs` when run) | `populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt`, stone/figure builders, geometry constants |
| `runtime/stages/friend.view.mjs` | Edited (this task) | 276 lines (was 346) | Imports art builders; mounts backdrop + stage art; parallax over stage; beside stone via `put()`; all interaction logic unchanged |
| `runtime/stages/friend.style.mjs` | Edited (this task) | 56 lines (was 45) | Theme-variable text colours, layered stage, joined-state arm/feet cross-fades |
| `tests/v2/friend/e2e.mjs` | Edited, additions only (this task) | 661 lines (was 523) | New `D-4 art` and `theme-contrast` groups; no existing assertion altered |
| `tests/v2/friend/art.test.mjs` | New (this task) | 52 lines | Backdrop determinism/layers/size, geometry, source scans |

Total new inline art ≈19 KB — well under the ≤150 KB total limit, each file well under 60 KB.
`s/friend.html` unchanged (no scene/content change; regenerate with `node scripts/build-v2.mjs`
only if it changes — see NOT_RUN).

## Checks NOT_RUN

No shell/browser execution is available in this workspace session, so the following were **not
executed** and must be run by the integrator:

- `NOT_RUN`: `node tests/v2/friend/e2e.mjs` (includes the new D-4 layer checks and theme-contrast
  groups, plus the existing click/tap/keyboard/drag/comfort/reduced-motion/sound/dispose flows at
  320–1440)
- `NOT_RUN`: `node --test tests/v2/friend/scene.test.mjs tests/v2/friend/reducer.test.mjs tests/v2/friend/friend-gaps.test.mjs tests/v2/friend/style.test.mjs tests/v2/friend/art.test.mjs`
- `NOT_RUN`: `node scripts/build-v2.mjs` (expected: `s/friend.html` byte-identical, since no
  scene/registry text changed and no `assets/v2/friend/` CSS was added; if it does change, include
  the regenerated file only — never hand-edit it, and never edit `scripts/data/*` or
  `scripts/build-v2.mjs`)
- `NOT_RUN`: exact byte-size measurement (`wc -c`)
- `NOT_RUN`: rendered-colour contrast measurement in a browser (the added e2e `theme-contrast`
  group performs this; ratios above are hand-computed from `runtime/ui/v2.css`)
- `NOT_RUN`: screenshot/visual inspection, screen-reader, real-device and human checks

Static verification performed instead: full re-read of the new art module, view, style, e2e
additions and unit test; selector/geometry compatibility against the existing e2e and style-test
expectations (`[data-layer="far"]` parallax under normal/reduced motion, `.f-drift` name, learner
`data-t` translate, beside-stone drag hit-testing, pointing-arm opacity hook, comfort/calm motion
rules, style-test exact selectors); forbidden-term scans of all `friend.*` stage sources (product
terms and registry forbidden terms: no matches); banned-motif scans of the art source and backdrop
string (no matches); hand contrast computation from `runtime/ui/v2.css` light/dark variables for
every text pair used; confirmation that `friend.mjs`, `friend.scene.mjs`, `s/friend.html`,
`scripts/data/*` and `scripts/build-v2.mjs` were not modified.
