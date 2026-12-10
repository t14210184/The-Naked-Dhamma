# Muse t263 — saw (鋸喻): D-4 hand-made paper-cut layers + clay/wood material look

Scope: `runtime/stages/saw.art.mjs` (new), `runtime/stages/saw.view.mjs`,
`runtime/stages/saw.style.mjs`, `assets/v2/saw/backdrop.svg` (new),
`assets/v2/saw/props-clay-wood.svg` (new), `tests/v2/saw/e2e.mjs` (additive only),
and this review. Untouched: the reducer (`runtime/stages/saw.mjs`), all events,
labels, scene/scripture text (`content/scenes/saw.scene.mjs`), the harness,
`scripts/data/*`, `scripts/build-v2.mjs`, and `s/saw.html`. No existing e2e
assertion was deleted, skipped, or loosened; every test change is an added
test. Inline SVG/CSS only — no three.js, no esbuild, no external fonts or
network requests (the `xmlns` identifier in the standalone assets is the usual
SVG namespace declaration, not a fetch).

## Content compliance (what the picture may show)

The scene text (`content/scenes/saw.scene.mjs`) and the registry claim
`C13-005-R9-01` describe an abstract three-panel card exercise on a table:
three empty panels, three cards resting on a tray, panels revealed in story
order, the saw panel beside its limitations summary, and — in the scene's own
closing — "傷害的場面沒有畫出來" (the scene of harm is not drawn). The upgrade
therefore adds **no figures at all** (so no identifiable person, and no Buddha
in any form), invents no event, dialogue, or narrative prop, and depicts no
version-specific detail: the two witnesses differ in injury-method and other
wording details (kept apart in the text below the stage), and none of those
details is pictured here — not merged, not selected. The three card marks are
the pre-existing abstract marks only (a plain door frame with a sun disk,
three rising step marks, a plain saw lying as an object on its card), redrawn
with wood/clay paper materials. Nothing depicts merit or karma as a quantity,
coin, or score. Materials are historical only: thatch, timber wood, terracotta
clay, woven cotton, straw, rammed earth, stone. No halos, lotus thrones,
temple architecture, gold, or later-period props anywhere (asserted in e2e).

## What changed

1. **`runtime/stages/saw.art.mjs` (new, 287 lines)** — original procedural SVG
   builders on the shared `runtime/view2d/paper.mjs` helpers (`paperDefs`,
   `paperPiece` cut-edge/grain pieces, `grainPattern`, clay shading gradient),
   mirroring the accepted `salt.art.mjs` / `metta.art.mjs` structure:
   - `populateBackdrop` / `buildBackdrop` / `backdropSvg`: a separate
     `<svg class="saw-bg" aria-hidden="true" focusable="false">` with 4
     decorative cut-paper planes — `sky-hills` (fibre-grain sky sheet, flat
     sun disk with no glow, drifting clouds keeping the existing `.w-drift`
     class, two hill ridges), `shelter` (layered thatch eave with straw
     strokes on two timber posts, cord lashings, plain woven cotton cloth),
     `far-reeds` (reed tufts visible in the gaps between the slots),
     `earth-ground` (rammed-earth bands, contour lines, pebbles). The backdrop
     is drawn behind the foreground stage and is `pointer-events: none`.
   - `buildStageArt`: the foreground `<svg class="saw-art" role="img">`,
     keeping the exact prior slot/card geometry (`SLOT_X/Y/W/H`, `REST`,
     320x240 viewBox) and every existing part (`[data-part="slot-*"]`,
     `[data-part="card-*"]`, `.w-slot-fill`, `.w-card`). Added material
     layers, all `aria-hidden="true"`: `mid` wooden tabletop the slots stand
     on (wood-grain plank, darker front lip, peg heads), `far` slot contact
     shadows and two tabletop stones, `wood-tray` resting tray (wood grain,
     front lip, pegs). Slot panels gained a clay-tinted fill (existing
     `.w-slot-fill` opacity behaviour, now with clay shading gradient),
     wooden top/bottom rails and corner pegs. Cards gained a thin clay
     header band; their marks are now cut-paper/wood pieces (wooden door
     frame posts + lintel and a flat sun disk; three wooden step blocks in
     place of the three rising lines — same abstract count, no figure; plain
     saw blade with teeth and a wooden handle with a grip hole, lying on the
     card and in use by nobody). No `<text>` elements anywhere in the art:
     all readable text remains the existing themed HTML below/around the stage.

2. **`runtime/stages/saw.view.mjs`** — art building moved out: imports
   `buildBackdrop` / `buildStageArt` / `SVG_W` / `SVG_H` from `./saw.art.mjs`
   (`saw.view.mjs:11`), stage mounts backdrop + foreground
   (`saw.view.mjs:44-47`). Motion/comfort now follows the accepted sibling
   pattern: `isComfort()` reads `ctx.comfort.on` for an object or the legacy
   boolean, plus the `html.comfort` class (`:96-99`); root gains
   `data-comfort` (`:38`, `:113`); `ctx.comfort.subscribe` is honoured when
   present (`:118`); `createParallax` (maxShift 5) is bound to the four
   backdrop layers plus foreground `far`/`mid`, never to slots, tray, or
   cards, and is disabled under reduced motion/comfort (`:101-115`).
   `dispose()` unsubscribes comfort and disposes parallax (`:280-282`).
   Reducer calls, dispatch events, captions, drag/drop logic, and all DOM
   text are unchanged.

3. **`runtime/stages/saw.style.mjs`** — tokens bound to
   `runtime/ui/v2.css` theme variables: new `--w-muted: var(--muted, …)`;
   `.saw-note` and `blockquote cite` switched from `opacity:.85` to
   `color:var(--w-muted)`, disabled-button text likewise, and explicit
   `color:var(--w-ink)` on tag/caption/readout/closing/blockquote
   (`:6-7,14,20,25,30-34`). Stage layering added: `.saw-bg` absolute behind,
   `.saw-art` relative above, `width/max-width:100%` overflow guard
   (`:16-19`). Comfort rules gained `[data-comfort="1"]` twins alongside the
   verbatim `html.comfort` selectors (`:46-49`); the existing
   `saw-drift` keyframes and the reduced-motion / `[data-calm="1"]` /
   `html.comfort` motion-off rules are unchanged.

4. **`assets/v2/saw/backdrop.svg` (new)** and
   **`assets/v2/saw/props-clay-wood.svg` (new)** — standalone hand-authored
   pure-ASCII SVG documents of the backdrop planes and of the
   table/tray/slot-panel/card clay-and-wood props, each
   `aria-hidden="true"` and `focusable="false"`, in the same expanded
   cut-edge + fill + grain style as the accepted `assets/v2/salt/` files.
   Neither is referenced by the scene's static frames, so the no-JS page is
   unaffected.

5. **`tests/v2/saw/e2e.mjs` (additive only)** — new checks, all pre-existing
   assertions left byte-identical:
   - D-4 layers test at 320/390/1440 (`e2e.mjs:176-220`): backdrop svg
     present, `aria-hidden`, `focusable="false"`, non-zero box; foreground
     svg present with `role="img"`; ≥4 backdrop `[data-layer]` and ≥3
     foreground `[data-layer]` groups, every one `aria-hidden="true"`;
     ≥12 `.paper-piece`, ≥2 `<filter>`, ≥2 `<pattern>`; zero SVG `<text>`
     elements; no halo/lotus/throne/temple/gold/buddha motifs in stage
     markup; state parts (`slot-vede`, `card-vede`, `card-saw`, `tray`,
     `.w-drift`) visible inside the stage box; no horizontal overflow.
   - Reduced-motion parallax-off test (`:496-502`) and normal-motion
     parallax test (`:514-524`), following the salt/metta precedent.
   - `theme-contrast` group at 320 and 1440 in light and dark themes
     (`:603-677`): loads `/runtime/ui/v2.css`, then measures every visible
     `.saw` HTML text pair at ≥4.5:1 across start / vede / saw-closing
     states, plus zero horizontal overflow. (There are no SVG text fills to
     measure — asserted by the zero-`<text>` check above — so the measured
     rendered colours are exactly the themed HTML colours.)

## Asset list (sizes and authorship)

All art is original and hand-authored for this task on top of the shared
`paper.mjs` palette/helpers; nothing was traced or copied from any game or
artwork (D-6). Slot/card geometry values are carried over unchanged from the
previous view so drag targets and state markers keep their positions.

| File | Authorship | Size |
|---|---|---|
| `assets/v2/saw/backdrop.svg` | Original hand-authored SVG (this task, muse-t263) | 131 lines, pure ASCII; approx. 13–15 KB estimated — exact byte count **NOT_RUN** (no shell in this environment); well under the 60 KB per-asset limit |
| `assets/v2/saw/props-clay-wood.svg` | Original hand-authored SVG (this task, muse-t263) | 124 lines, pure ASCII; approx. 11–13 KB estimated — exact byte count **NOT_RUN**; well under 60 KB |
| `runtime/stages/saw.art.mjs` | Original procedural inline-SVG builders (this task, muse-t263) | 287 lines; approx. 20–24 KB estimated — exact byte count **NOT_RUN** |

Total new art is on the order of 45–50 KB, well under the 150 KB total limit.

## Checks run here (static only — this environment has no shell/browser tool)

- Full post-edit re-reads: `saw.view.mjs` (complete), `saw.style.mjs`
  (complete), the inserted regions of `tests/v2/saw/e2e.mjs`
  (`:176-220`, `:496-524`, `:603-682`), and line counts of both new assets
  and of `saw.art.mjs` (287 lines).
- Greps over `runtime/stages/saw.*`: no build-v2 product-forbidden terms, no
  forbidden registry terms, no `createPuppet`; `saw.view.mjs` contains no
  quoted face marker (the apparatus-verbatim unit test's two source checks).
  Assets contain no halo/lotus/throne/temple/buddha strings.
- Hand WCAG arithmetic for the themed text pairs (v2.css values): muted
  `#54463a` on surface `#fff` ≈ 9.1:1 and on note `#efe3cc` ≈ 7.1:1 (light);
  muted `#cdbfa9` on surface `#26201a` ≈ 8.9:1 and on note `#33291d` ≈ 7.9:1
  (dark); ink/on-accent pairs are higher in both themes. All ≥4.5:1 before
  the browser run confirms.
- Traced every pre-existing e2e flow against the new code: card transform
  (`data-t` includes `-104`, via the unchanged `placeCards`/`put`), slot/card
  bounding-box drag targeting (geometry values identical; parallax never
  transforms slots, tray, or cards), `.w-drift` animation name in
  normal/comfort-live/reduced-motion tests, 56px/28px comfort rules
  (selectors kept verbatim, `[data-comfort]` twins added), and the dispose
  leak snapshot (parallax listeners are added on the stage element while
  mounted and removed by `parallax.dispose()`; comfort subscription is
  unsubscribed; the boolean-harness path needs no subscription).

## NOT_RUN

Nothing was executed in this environment (no shell/browser tool available),
so no pass is claimed for any of the following:

- `node tests/v2/saw/e2e.mjs` — Chromium e2e at 320/390/1440 incl. the new
  D-4 layer checks, parallax checks, and light/dark theme-contrast group.
- `node --test tests/v2/saw/scene.test.mjs tests/v2/saw/reducer.test.mjs tests/v2/saw/style.test.mjs tests/v2/saw/saw-gaps.test.mjs tests/v2/saw/apparatus-verbatim.test.mjs`
  (static inspection indicates they are unaffected: reducer and scene files
  untouched, style selectors preserved, but they were not executed).
- `node scripts/build-v2.mjs` — not run, and not needed for `s/saw.html`:
  the scene data and static frames are unchanged, the build embeds only
  scene JSON/static content plus any `assets/v2/saw/*.css` links (none were
  added), so the regenerated page would be byte-identical. `s/saw.html` was
  not hand-edited.
- Exact on-disk byte sizes (`wc -c` / `fs.statSync`) for the new assets.
- Human, real-device, and screen-reader acceptance.

## Four-field summary

- Work-Completed: saw D-4 paper-cut/clay/wood art upgrade (new `saw.art.mjs`, backdrop + props SVG assets, view/style wiring, additive e2e layer/parallax/contrast checks); reducer, events, labels, and scripture text unchanged.
- Validation: static re-reads, greps, and hand contrast arithmetic as above; browser/unit/build runs NOT_RUN (no shell tool here).
- Blockers: none in scope; verification is NOT_RUN until run with a shell/Chromium.
- Next: run `node tests/v2/saw/e2e.mjs` and the saw unit tests, then `node scripts/build-v2.mjs` to confirm `s/saw.html` is unchanged.
