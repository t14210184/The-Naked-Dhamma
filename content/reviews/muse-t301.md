# Muse t301 — D-4 art upgrade: `anatta` (五類觀察窗) paper-cut layers, clay/wood look

Scope: only the anatta stage art. `runtime/stages/anatta.mjs` (reducer), `content/scenes/anatta.scene.mjs`,
all labels/captions/scripture snippets, `scripts/data/*`, and `scripts/build-v2.mjs` are untouched.
No existing e2e assertion was deleted, skipped, or loosened (additions only, see below).

## Content boundary (what the picture may show)

The scene's own text describes a modern model only: a wooden board, five one-character tiles on it,
and an observation window that opens one tile at a time (`anatta.scene.mjs:80-84` static frames,
`:117-126` stage/panel labels, `text.stageLabel` 「牌格與觀察窗是現代改編的示意圖，不是歷史重建。」).
The registry claim story (`C11-002-R9-02`) narrates a teaching event with named participants and
places; the interactive model's frames do not, and the witnesses differ among themselves. Per the
task rule, the two are **not merged into one picture**: the new art depicts only the board / tiles /
window model. There are no people at all (so no Buddha face, front or back), no deer park, no
monks, no dialogue, and no cyclical emblem or other anachronistic symbol. The five miniature slabs
are blank (a punched grip dot only) — no per-aggregate pictograms were invented, and the miniature
in the window is never shown as a quantity, coin, or gauge of anything.

## What changed

1. **`runtime/stages/anatta.art.mjs` (new)** — original procedural SVG built on the shared
   `runtime/view2d/paper.mjs` / `svg.mjs` helpers (same pattern as accepted `salt.art.mjs` /
   `metta.art.mjs`):
   - `populateBackdrop` / `buildBackdrop` / `backdropSvg`: 4 cut-paper depth planes, each a
     material layer of the display itself, each `aria-hidden="true"`:
     `paper-back` (stacked backing paper sheets), `wood-planks` (aged horizontal planks with grain
     strokes and nail dots), `clay-ledge` (rammed clay ledge with pebbles), `cotton-runner`
     (woven plain cotton cloth with indigo stripes under the board and window).
   - `buildStageArt`: foreground `[data-layer]` groups `far` (board back rail, splayed feet),
     `mid` (terracotta clay feet blocks with throwing rings), `front` (lip planks), plus the board
     itself (`data-part="board"`: vertical planks, recessed inner panel, corner pegs), the timber
     observation window (`data-part="window-frame"`: posts, lintel, sill, cord lashings, pegs) with
     a folded paper shutter (`data-part="window-shutter"`, gently swaying curtain folds), and five
     miniature tile slabs (`data-mini-tile` in aggregate order). The slab whose tile button is in
     front slides into the window and the shutter closes behind it; on retry it slides back —
     a decorative mirror of state that never replaces it.
   - Both SVGs are `aria-hidden="true"`, `focusable="false"`, carry no `role`/`aria-label` and no
     `<text>` elements at all, so there is no SVG text fill that could fail contrast, and nothing
     for assistive tech to misread. Historical materials only (wood, clay, cotton, paper): no
     halos, lotus thrones, later temple architecture, or metal/glow effects.
2. **`runtime/stages/anatta.view.mjs` (updated, wiring only)** — imports the art builders, mounts
   `.anatta-stage` (backdrop + stage art) between the invite and the existing panel, binds
   `createParallax` across the 4 backdrop layers plus `far`/`mid`, adds
   `placeMinis(front)` in `render()` (same `data-front` value drives the shutter via CSS), and
   reads comfort as the production object shape (`ctx.comfort.on` / `.subscribe`, boolean and
   `html.comfort` still honoured), setting `data-comfort` alongside `data-calm`. Parallax and the
   comfort subscription are disposed in `dispose()`. Dispatch, drag/swallow logic, focus handling,
   captions, readout, and closing rendering are byte-unchanged.
3. **`runtime/stages/anatta.style.mjs` (updated)** — every text/surface colour is bound to
   `runtime/ui/v2.css` theme variables (`--an-ink`, `--an-muted`, `--an-surface`, `--an-line`,
   `--an-accent`, `--an-on-accent`, `--an-focus`, `--an-note`); the two opacity-dimmed text rules
   (`.anatta-note`, `blockquote cite`) now use `--an-muted` at full opacity (the accepted
   salt/metta pattern). Added `.anatta-stage` layering (`320/210`, bg absolute behind, art above,
   both `pointer-events:none` so hit-testing of the real buttons is unaffected), hand-cut
   irregular radii / inset shading on tiles and a timber double-frame on the window button
   (colours unchanged, so pressed-tile and window text pairs are the pre-existing ones),
   `.a-mini` / `.a-shutter` / `.a-curtain` motion with `@keyframes anatta-curtain`, and
   `[data-comfort="1"]` alongside every `html.comfort` selector. All selectors pinned by
   `tests/v2/anatta/style.test.mjs` (`html.comfort .anatta`, `.anatta button`,
   `html.comfort .anatta button`, the three motion-off rules, `:focus-visible`, and the
   keyframes-defined check for both `anatta-sway` and `anatta-curtain`) are preserved exactly.
4. **`tests/v2/anatta/e2e.mjs` (additions only)** —
   - New per-width test (320/390/1440): both SVGs present, `aria-hidden`, `focusable="false"`,
     stage art has no `role`; ≥4 backdrop layers (named above) and ≥3 art layers (`far`/`mid`/
     `front`), every layer itself `aria-hidden="true"`; ≥12 `.paper-piece` elements, ≥2 filters
     and ≥2 grain patterns; zero SVG `<text>`; forbidden/anachronistic motif scan negative; five
     miniatures in aggregate order, all aria-hidden and visible inside the stage; miniature moves
     board→window on open (`data-t translate(212px,-24px)` for form) and back on retry; state
     restored via reset; no horizontal overflow.
   - New assertions in the reduced-motion group (parallax transforms absent, feeling miniature
     already in window instantly, shutter opacity 1, curtain animation `none`) and in the
     normal-motion group (parallax transforms `mid` and the backdrop runner layer, perception
     miniature target `translate(148px,-24px)`, shutter reaches opacity >0.9, curtain animation
     `anatta-curtain` runs).
   - New `theme-contrast` group (320 and 1440, `data-theme` light and dark, `/runtime/ui/v2.css`
     loaded as in the salt suite): every visible text element in `.anatta` across start /
     form-open / closing states measures ≥4.5:1 from rendered colours, explicitly including SVG
     `<text>` fills via computed `fill` (currently and by design exactly zero such elements);
     no horizontal overflow in any state.

## Contrast (by inspection, gate NOT_RUN below)

Text pairs are the same token pairs the accepted salt/metta scenes ship: ink on note/surface/bg,
muted on note/surface, on-accent on accent, ink on pressed accent. Hand-computed from the
`v2.css` hex values: light — ink `#2a2118` on note `#efe3cc` ≈12.5:1, muted `#54463a` on note
≈7.1:1, white on accent `#7a4a1c` ≈7.4:1; dark — ink `#efe6d8` on note `#33291d` ≈11.4:1, muted
`#cdbfa9` on note ≈7.9:1, `#1b1713` on accent `#e0a867` ≈8.5:1. All ≥4.5:1 in both themes.
The stage art contains no text, so no SVG fill participates.

## Asset list (sizes & authorship)

All art is original, hand-authored for this task on `r11` base helpers (`view2d/paper.mjs`,
`view2d/svg.mjs`); no traced or copied artwork from any game or publication (D-6). No standalone
files were added under `assets/v2/anatta/` — the art is inline procedural SVG in the module below,
so the only new asset material is that one module.

| File | Authorship | Size |
|---|---|---|
| `runtime/stages/anatta.art.mjs` (new) | Original hand-authored procedural paper-cut/clay/wood SVG builders (this task): `populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt`, `TILE_BOARD`/`WINDOW_TILE`/`miniDelta` | 278 lines; <60 KB (exact stat NOT_RUN, shell disabled in this environment; even a generous 160 chars/line bound gives <45 KB) |
| `runtime/stages/anatta.style.mjs` (modified, pre-existing) | Scoped CSS updated in this task on `v2.css` theme tokens | 71 lines total |
| `runtime/stages/anatta.view.mjs` (modified, pre-existing) | DOM wiring updated in this task | 393 lines total |
| `tests/v2/anatta/e2e.mjs` (modified, additions only) | New D-4 / parallax / theme-contrast checks in this task | 801 lines total |
| `content/reviews/muse-t301.md` (this file) | Review note | — |

Total new asset material (the one new module; modifications are edits to existing files) is well
under the ≤60 KB per-asset and ≤150 KB total limits. No external fonts, network, three.js, or
esbuild anywhere; the only generated image reference is the existing inline paper-fibre data URI
from `paperBackground()`.

## Motion / comfort

Reduced-motion media, `data-calm="1"`, and comfort (`html.comfort` or `data-comfort="1"`) all stop
every animation/transition via the pre-existing blanket rules, disable parallax, and make the
miniature/shutter changes instant; comfort keeps ≥28px text and ≥56×56px controls (pinned rules
unchanged). The stage sits above the panel in normal flow and both SVGs are `pointer-events:none`,
so tile↔window drag geometry, hit targets, and the narrow-width together-in-viewport behaviour are
unchanged by construction.

## Checks NOT_RUN (no shell/browser in this environment — nothing below was executed)

- `NOT_RUN`: `node tests/v2/anatta/e2e.mjs` — Chromium at 320/390/1440 incl. the new D-4 layer,
  parallax, and theme-contrast assertions, comfort, reduced-motion, dispose/leak checks
  (dispose accounting argued above: parallax listeners attach to the stage element and are removed
  by `parallax.dispose()`; the comfort subscription is unsubscribed).
- `NOT_RUN`: `node --test tests/v2/anatta/*.test.mjs` (scene/reducer/style/gaps/fix06).
- `NOT_RUN`: `node scripts/build-v2.mjs` — `s/anatta.html` was **not** hand-edited and not
  regenerated. Expected diff: none, because the build output is rendered from the untouched scene
  and registry (no `staticFrames[].art` added, no `assets/v2/anatta/*.css` created); the new
  module will be picked up by the build's `anatta.*` source scan, for which it was inspected to
  contain none of the forbidden/product terms. Regenerate and include `s/anatta.html` only if that
  run produces a diff.
- `NOT_RUN`: cross-scene contrast gate (`tests/v2/contrast/e2e.mjs`, axe) and exact on-disk byte
  sizes (`wc -c`/`stat`).
- `NOT_RUN`: real-device, screen-reader, and human acceptance.
