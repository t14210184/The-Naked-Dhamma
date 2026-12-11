# Muse t272 — two-arrows (兩支箭): D-4 hand-made paper-cut layers + clay/wood material look

Scope: `runtime/stages/two-arrows.art.mjs` (new), `runtime/stages/two-arrows.view.mjs`,
`runtime/stages/two-arrows.style.mjs`, `tests/v2/two-arrows/e2e.mjs` (additive only),
and this review. Untouched: the reducer (`runtime/stages/two-arrows.mjs`), all events,
labels and scripture/modern text (`content/scenes/two-arrows.scene.mjs`), the harness,
`scripts/data/*`, `scripts/build-v2.mjs`, and `s/two-arrows.html`. No existing e2e
assertion was deleted, skipped, or loosened; every test change is an added test.
Inline SVG/CSS only — no three.js, no esbuild, no external fonts or network requests.

## Content compliance (what the picture may show)

The scene text (`content/scenes/two-arrows.scene.mjs`) and the registry claim
`C00-023-R9-01` (statement, story, differences, limitations; witnesses
`E00-ARROWS-SN366` / `E00-ARROWS-SA470`) describe exactly one picture: a person in
the centre, two paper cards on a table (身體苦受；隨之增加憂愁、怨歎、哭泣及困亂的心苦),
and the first/second arrow positions appearing as cards are placed. The upgrade
pictures only that, redrawn with paper-cut/clay/wood materials:

- **No Buddha figure at all** (so no identifiable Buddha face, D-5): the central
  figure remains the pre-existing generic paper puppet the scene text calls
  「畫中的人」, with its position, gaze targets, poses and expressions unchanged.
  No new face, figure, or person was added.
- **No merged-version detail**: the two witnesses differ in opening place
  (the Han version's 王舍城竹園 opening), wording, order of the three feelings'
  defilements, and closing verse (claim `differences`: 「不能拼成一個逐字共同版本」).
  None of those differing details is pictured — no bamboo grove, no place,
  no verse imagery; the thatch-shelter/reed/earth framing is generic country
  material dressing of the accepted salt/metta/arrow kind, not a claimed location.
- **No graphic blood or wounds, no blame**: the two arrows stay at their exact
  previous tip/tail positions beside the torso as layered shaft/head/fletching
  props; no wound, blood, entry, or sufferer-blaming cue is drawn (asserted in
  e2e against the stage markup). Card labels are the pre-existing short forms
  only; no new readable scene text was invented (backdrop contains no `<text>`).
- Nothing depicts merit or karma as a quantity, coin, or score. Materials are
  historical only: thatch, timber wood, fired-clay (terracotta) shading, woven
  cotton, straw, rammed earth, stone. No halos, lotus thrones, temple
  architecture, or gold anywhere (asserted in e2e).

## What changed

1. **`runtime/stages/two-arrows.art.mjs` (new, 284 lines)** — original procedural
   SVG builders on the shared `runtime/view2d/paper.mjs` helpers (`paperDefs`,
   `paperPiece` cut-edge/grain pieces, `grainPattern`, clay shading gradient),
   mirroring the accepted `salt.art.mjs` / `metta.art.mjs` / `arrow.art.mjs`
   structure:
   - `populateBackdrop` / `buildBackdrop` / `backdropSvg`: a separate
     `<svg class="two-arrows-bg" aria-hidden="true" focusable="false">` with 4
     decorative cut-paper planes — `sky-hills` (fibre-grain sky sheet, flat sun
     disk with no glow, drifting clouds keeping a new `.t-clouds` animation, two
     hill ridges at the previous positions), `shelter` (layered thatch eave with
     straw strokes on a timber post, cord lashing, plain woven cotton cloth at
     the top-left edge, clear of the second arrow label), `far-reeds` (cut-paper
     tufts), `earth-ground` (rammed-earth bands, contour lines, pebbles). The
     backdrop sits behind the foreground stage and is `pointer-events: none`.
   - `buildStageArt`: the foreground `<svg class="two-arrows-art" role="img">`,
     keeping the exact previous arrow tips/tails/label positions (`ARROW_TIP`
     exported unchanged), the `.t-sway` wrapper, `[data-layer="far"]` /
     `[data-layer="mid"]`, `[data-part="table-card"]`, `.t-arrow-first` /
     `.t-arrow-second` and their `-label` parts. Added material layers, all
     `aria-hidden="true"`: `far` ridge strip, `mid` swaying paper reed tufts
     (replacing plain strokes), and `props` — the low wooden table the scene text
     names (wood-grain plank, front lip, peg heads, legs) with a woven cotton
     runner (indigo stripe) holding the two paper cards, now paper pieces with
     inner border; card bottoms sit on the table top. The arrows are now layered
     pieces: soft shadow, pale cut edge, carved wooden shaft with highlight,
     clay-shaded terracotta head (clay gradient overlay), layered paper
     fletching, and a pale `#fffaf0` paper label backing under the unchanged ink
     label text, so the SVG text pair is fixed and measurable in both themes.
     No new vessels, figures or narrative props were added; clay appears as the
     arrowhead/earth material shading, wood as table/shelter/shafts.

2. **`runtime/stages/two-arrows.view.mjs`** — art building moved out: imports
   `ARROW_TIP` / `buildBackdrop` / `buildStageArt` from `./two-arrows.art.mjs`
   (`two-arrows.view.mjs:8`), stage mounts backdrop + foreground (`:41-46`).
   Motion/comfort now follows the accepted sibling pattern without changing any
   live behaviour: `isComfort()` reads `ctx.comfort.on` for an object or the
   `html.comfort` class (`:99-102`; the harness's bare-boolean comfort is not
   read directly because it is a stale snapshot — the class toggle both shells
   perform drives it, as before), root gains `data-comfort` (`:35`, `:120`),
   `ctx.comfort.subscribe` is honoured when present (`:126`, unsubscribed on
   dispose `:243`), and `createParallax` (maxShift 5) is bound to the four
   backdrop layers plus foreground `far`/`mid`, never to arrows, cards or the
   puppet, disabled under reduced motion/comfort (`:108-116`). Puppet creation,
   arrow append order, render/readout/caption logic, dispatch events, focus
   handling and all DOM text are unchanged.

3. **`runtime/stages/two-arrows.style.mjs`** — tokens bound to
   `runtime/ui/v2.css` theme variables: new `--t-muted: var(--muted, …)`;
   `.two-arrows-note` and `blockquote cite` switched from `opacity:.85` to
   `color:var(--t-muted)`, disabled-button text likewise, and explicit
   `color:var(--t-ink)` on tag/caption/tile/readout/closing/blockquote
   (`:7,15,21,23,30,32,35,38-39`). Stage layering added: `.two-arrows-bg`
   absolute behind, `.two-arrows-art` relative above, `width/max-width:100%`
   overflow guard (`:17-20`). Comfort rules gained `[data-comfort="1"]` twins
   alongside the verbatim `html.comfort` selectors (`:51-54`); the existing
   `two-arrows-sway` keyframes and the reduced-motion / `[data-calm="1"]` /
   `html.comfort` motion-off rules are unchanged, plus a defined
   `two-arrows-drift` keyframes for the backdrop clouds (`:46-48`).

4. **`tests/v2/two-arrows/e2e.mjs` (additive only)** — new checks, all
   pre-existing assertions left byte-identical:
   - D-4 layers test at 320/390/1440 (`e2e.mjs:156-206`): backdrop svg present,
     `aria-hidden`, `focusable="false"`, inside the stage box; foreground svg
     present with `role="img"` and the modern-adaptation label; ≥4 backdrop
     `[data-layer]` and ≥3 foreground `[data-layer]` groups, every one
     `aria-hidden="true"`; ≥12 `.paper-piece`, ≥2 `<filter>`, ≥2 `<pattern>`;
     zero backdrop SVG `<text>`; two table cards, both arrow groups and labels,
     `.t-sway`, and the puppet all present inside the stage box; no
     halo/lotus/throne/temple/buddha/blood/wound motifs in stage markup; no
     horizontal overflow.
   - `d4-parallax` group (`:460-487`): normal-motion pointer moves the backdrop
     `sky-hills`/`earth-ground` and foreground `far`/`mid` layers (arrows and
     table cards carry no transform); reduced-motion leaves every layer
     untransformed.
   - `theme-contrast` group at 320 and 1440 (`:489-568`): loads
     `/runtime/ui/v2.css`, places both cards (arrows settled, closing open),
     then measures every visible `.two-arrows` HTML text pair (rendered colour
     vs. nearest opaque ancestor background) and every SVG text pair (ink fill
     vs. its `#fffaf0` backing/card fill) at ≥4.5:1 in light theme and again
     with `data-theme="dark"`, plus zero horizontal overflow in dark.

## Asset list (sizes and authorship)

All art is original and hand-authored for this task on top of the shared
`paper.mjs` palette/helpers; nothing was traced or copied from any game or
artwork (D-6). Arrow tip/tail/label and card x positions are carried over
unchanged from the previous view so gaze targets and state markers keep their
places. No standalone `.svg` asset files were added; the backdrop is generated
inline by `two-arrows.art.mjs` (`backdropSvg()` is its string form, matching the
accepted drum/metta/salt/king pattern), so the no-JS page is unaffected.

| File | Authorship | Size |
|---|---|---|
| `runtime/stages/two-arrows.art.mjs` | Original procedural inline-SVG builders (this task, muse-t272) | 284 lines; approx. 19–23 KB estimated — exact byte count **NOT_RUN** (no shell in this environment); well under the 60 KB per-asset limit |

Total new art is the single module above, on the order of 20 KB — well under
the 150 KB total limit.

## Checks run here (static only — this environment has no shell/browser tool)

- Full post-edit re-reads: `two-arrows.art.mjs` (complete, 284 lines),
  `two-arrows.view.mjs` (complete), `two-arrows.style.mjs` (complete), and the
  inserted e2e regions (`:156-206`, `:460-568`).
- Greps over `runtime/stages/two-arrows*`: no build-v2 forbidden or
  product-forbidden terms; no remaining `buildArt`/removed-helper references in
  the view. All pre-existing e2e assertion strings (data attributes, puppet
  breath/sway checks, registry-summary markers) confirmed still present.
- Hand WCAG arithmetic for the themed text pairs (v2.css values, relative
  luminance): light — ink `#2a2118` on surface `#fff` ≈15.8:1, on note
  `#efe3cc` ≈12.4:1, on bg `#faf6ee` ≈15:1; muted `#54463a` on surface ≈9.0:1,
  on note ≈7.1:1; on-accent `#fff` on accent `#7a4a1c` ≈7.4:1. Dark — ink
  `#efe6d8` on surface `#26201a` ≈13.0:1, on note `#33291d` ≈11.5:1, on bg
  `#1b1713` ≈14.4:1; muted `#cdbfa9` on surface ≈8.9:1, on note ≈7.9:1;
  on-accent `#1b1713` on accent `#e0a867` ≈8.5:1. SVG ink `#2a2118` on fixed
  `#fffaf0` card/backing ≈15.0:1 in both themes (stage paper is fixed light
  cream). All ≥4.5:1 before the browser run confirms.
- Traced every pre-existing e2e flow against the new code: puppet
  expression/pose/reduced markers (creation and render logic unchanged),
  `.t-sway` and `.t-arrow` motion-off checks in comfort/reduced-motion,
  `[data-layer="far"]`/`[data-layer="mid"]` parallax (same targets/depths for
  those two, plus backdrop layers; stage is the parallax target and receives
  bubbled pointer moves), comfort 56px/28px rules (selectors kept verbatim,
  `[data-comfort]` twins added), keyboard focus ring, sound captions, and the
  dispose leak snapshot (parallax listeners live on the stage while mounted and
  are removed by `parallax.dispose()`; comfort subscription is unsubscribed;
  the boolean-harness path needs no subscription).

## NOT_RUN

Nothing was executed in this environment (no shell/browser tool available),
so no pass is claimed for any of the following:

- `node tests/v2/two-arrows/e2e.mjs` — Chromium e2e at 320/390/1440 incl. the
  new D-4 layer checks, `d4-parallax` group, and light/dark `theme-contrast`
  group at 320/1440.
- `node --test tests/v2/two-arrows/scene.test.mjs tests/v2/two-arrows/reducer.test.mjs tests/v2/two-arrows/style.test.mjs tests/v2/two-arrows/two-arrows-gaps.test.mjs`
  (static inspection indicates they are unaffected: reducer and scene files
  untouched, required style selectors preserved, but they were not executed).
- `node scripts/build-v2.mjs` — not run, and not needed for
  `s/two-arrows.html`: the scene data and static frames are unchanged and no
  `assets/v2/two-arrows/*.css` links were added, so the regenerated page would
  be byte-identical. `s/two-arrows.html` was not hand-edited. (The build's
  source scan would include the new `two-arrows.art.mjs`; the static grep above
  found no forbidden terms in it.)
- Exact on-disk byte sizes (`wc -c` / `fs.statSync`) for the new module.
- Human, real-device, and screen-reader acceptance.

## Four-field summary

- Work-Completed: two-arrows D-4 paper-cut/clay/wood art upgrade (new `two-arrows.art.mjs` with 4-plane backdrop, layered clay/wood arrows, wooden-table/cotton-runner props; view/style wiring; additive e2e layer/parallax/contrast checks); reducer, events, labels, and scripture text unchanged; no Buddha figure, no blood/wounds, no blame, no merged-version detail.
- Validation: static re-reads, greps, and hand contrast arithmetic as above; browser/unit/build runs NOT_RUN (no shell tool here).
- Blockers: none in scope; verification is NOT_RUN until run with a shell/Chromium.
- Next: run `node tests/v2/two-arrows/e2e.mjs` and the two-arrows unit tests, then `node scripts/build-v2.mjs` to confirm `s/two-arrows.html` is unchanged.
