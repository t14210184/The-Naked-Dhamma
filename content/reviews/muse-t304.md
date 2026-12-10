# D-4 Art Upgrade Review — `council-700` (七百結集, `muse-t304`)

## What changed

1. **`runtime/stages/council-700.art.mjs` (new)** — original hand-made paper-cut / clay / wood art,
   following the accepted `metta`/`salt` pattern (separate backdrop SVG + foreground state SVG,
   `paperDefs`/`grainPattern`/`paperPiece`, wood-grain pattern, clay shading gradient):
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: `<svg class="council700-bg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">`
     with 4 cut-paper depth planes, each `aria-hidden="true"`:
     `sky-hills` (flat paper sun disk — no glow/halo — drifting clouds `.c7-clouds`, two hill ridges),
     `shelter` (thatch-and-timber eaves, cord lashing, plain woven cotton cloth),
     `far-edge` (timber fence rails, cut-paper reed tufts),
     `earth-ground` (layered rammed earth, contour strokes, pebbles).
   - `buildStageArt`: `<svg class="council700-art" role="img">` keeping every existing selector and
     geometry (`[data-layer="far"|"mid"]`, `[data-part="table"]`, `[data-part="slot-0..9"]` at the
     same `SLOT_X` positions, `[data-part="limit-card"]`, `[data-part="tray"]`, `[data-token="0"]`
     with `.c7-tx`/`.c7-ty`, token home `(160,216)`, slot spots) so drag, slot-fill state and puppet
     look-targets are unchanged:
     - Wooden council table: wood-grain `paperPiece` legs/top/lip, wood-grain stroke, peg dots.
     - Coiled clay tray: foot ring, throwing ring, rim ellipse + highlight, clay shade gradient.
     - Plain limit card on a wooden stand: terracotta top strip + clay circle motif only.
     - Wooden check token: clay shade overlay + carved circle motif only.
     - `far` layer keeps the two swaying pennants (`.c7-sway`) plus grass tufts; `mid` layer adds a
       woven cotton mat under the table and side stones, clear of tray/token.
   - **Oral recitation only / no writing:** the old fake text-lines on the token and limit card were
     removed. There are no `<text>` elements, books, palm-leaf manuscripts, or writing anywhere in
     the new art; the token and card carry a plain circle motif instead.

2. **`runtime/stages/council-700.view.mjs` (updated)** — `buildArt` moved out to `council-700.art.mjs`;
   the view now imports `buildBackdrop`/`buildStageArt`/`SVG_W`/`SVG_H`/`tokenHome`/`slotSpot`/`LIMIT_CARD`,
   mounts both SVGs into `.council700-stage` (backdrop behind, art above), and binds `createParallax`
   to the stage across the 4 backdrop layers plus `far`/`mid`. Reducer, events, labels, captions,
   readout/closing text, drag logic, puppet position/expressions, and dispose cleanup are unchanged.

3. **`runtime/stages/council-700.style.mjs` (updated)** — layered `.council700-bg` (absolute,
   `pointer-events:none`, z-0) behind `.council700-art` (z-1); `.c7-clouds` drift animation with its
   `@keyframes council700-drift`; `[data-comfort="1"]` selectors added alongside every `html.comfort`
   rule (same `>=28px` text / `>=56x56px` controls / motion-off declarations). All text colors still
   come from `runtime/ui/v2.css` theme variables (`--ink/--muted/--surface/--line/--accent/--on-accent/--focus/--note`).
   The new art contains **no SVG text**, so there are no SVG text fills to fall below 4.5:1; all HTML
   text pairs are unchanged and remain theme-variable driven in light and dark themes.

4. **`assets/v2/council-700/backdrop.svg`, `assets/v2/council-700/props-clay-wood.svg` (new)** —
   standalone hand-authored pure-ASCII SVG assets documenting the backdrop layers and the
   clay/wood/cotton props (wooden table with ten spaces, plain limit card on wooden stand,
   coiled clay tray, wooden token with circle motif, cotton mat), each `aria-hidden="true"`,
   `focusable="false"`, no text elements.

5. **`tests/v2/council-700/e2e.mjs` (updated, additions only)** — every existing assertion unchanged.
   Added, at 320/390/1440: backdrop SVG present + `aria-hidden` + `focusable="false"` + non-zero box;
   `>=4` backdrop layers (`sky-hills`, `shelter`, `far-edge`, `earth-ground`) and `far`/`mid` art layers,
   all `aria-hidden="true"`; `>=12` `.paper-piece`, `>=2` filters and patterns; zero SVG `<text>`;
   exactly 10 slots; no halo/lotus/throne/temple/gold/buddha strings in stage HTML; table, slots 0/9,
   limit-card, tray, token and puppet all visible inside the stage; no horizontal overflow.
   Added backdrop-parallax assertions (off under reduced-motion, moving in normal motion) next to the
   existing `far`/`mid` checks. The existing light/dark `theme-contrast` group is unchanged.

## Content compliance

- Depicts only the modern editorial-table metaphor already claimed by `content/scenes/council-700.scene.mjs`
  （編輯桌、十個空格、核查籌、托盤、限制卡、畫中人站在桌旁， all labelled 現代改編／示意） plus generic
  decorative landscape backdrop. No new event, dialogue, person, place, or prop detail was invented;
  nothing from one witness version is merged into another (the three registry columns remain separate
  HTML, and the illustration contains no wording at all).
- No books, palm-leaf manuscripts, or writing (see above). No identifiable Buddha face (the generic
  adult puppet beside the table is unchanged); no halos, lotus thrones, later temple architecture;
  historical materials only (thatch, wood, clay, cotton, earth). Nothing depicts merit/karma as a
  quantity, coin, or score, and the ten spaces/token remain the scene's existing checking-order model.
- `content/scenes/council-700.scene.mjs`, the reducer (`council-700.mjs`), `scripts/data/*`,
  `scripts/build-v2.mjs`, and `s/council-700.html` were not edited. Scene data is unchanged, so
  `s/council-700.html` should be byte-identical; it was **not** regenerated (see NOT_RUN).

## Asset list (authorship & sizes)

All new art is 100% original, hand-authored for this task (muse-t304) on the shared
`runtime/view2d/paper.mjs` earth/paper palette — no traced or copied art from any game or artwork (D-6),
no three.js/esbuild/external fonts/network. Exact on-disk byte counts are `NOT_RUN` (no shell in this
environment); sizes below are close estimates from line content, each far under the 60 KB per-asset
and 150 KB total limits.

| File | Authorship | Size (estimate) |
|---|---|---|
| `assets/v2/council-700/backdrop.svg` | Original hand-authored SVG (this task) | ~150 lines, ~8–9 KB |
| `assets/v2/council-700/props-clay-wood.svg` | Original hand-authored SVG (this task) | ~105 lines, ~6–7 KB |
| `runtime/stages/council-700.art.mjs` | Original procedural SVG module (this task) | 268 lines, ~14 KB |

Total new standalone SVG assets ≈ 15 KB (limit 150 KB); largest single asset ≈ 9 KB (limit 60 KB).

## Checks status

Static verification performed in this session: full read-back of the new/changed files, grep for
leftover `buildArt`/`h(doc` references in the view (none), grep for forbidden motif strings and SVG
`<text>` in the new art (none in rendered output), and selector/geometry cross-check against the
existing e2e expectations (slots, token, table, `.c7-sway`, far/mid parallax, comfort/reduced-motion).

`NOT_RUN` (no shell/browser execution available in this environment — nothing below was executed):

- `NOT_RUN`: `node tests/v2/council-700/e2e.mjs` (Playwright Chromium at 320/390/1440 incl. the new
  D-4 layer checks, drag, keyboard, comfort, reduced-motion, sound, dispose, light/dark contrast)
- `NOT_RUN`: `node --test tests/v2/council-700/scene.test.mjs tests/v2/council-700/reducer.test.mjs tests/v2/council-700/style.test.mjs`
- `NOT_RUN`: `node scripts/build-v2.mjs` (regeneration/diff check of `s/council-700.html`)
- `NOT_RUN`: exact byte-size measurement (`stat`/`wc -c`) for the asset list above
- `NOT_RUN`: screenshot/visual inspection, axe scan, human / real-device / screen-reader verification

Reviewer please run the `NOT_RUN` commands above before acceptance; if `build-v2` changes
`s/council-700.html`, include that regeneration (and only that) with the change.
