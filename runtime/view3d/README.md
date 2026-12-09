# runtime/view3d — handcrafted object viewer

A small 3D viewer with no dependencies, for miniature objects that look hand-made (clay, wood, hide, straw, cloth), such as the ancient drum, cups and pots, and the grass raft.

- It uses raw WebGL2, or WebGL1, as ES modules with no build step. three.js is not used.
- Shading is procedural GLSL ES 1.00 and runs on both WebGL1 and WebGL2.
  - Light comes from a hemisphere fill plus a warm key light that moves with the camera.
  - Ambient occlusion is faked, and wood grain and clay or straw noise are generated in the shader.
  - An inverted-hull ink outline is drawn around the object, plus a soft contact shadow beneath it.
- Frames render on demand only. A `requestAnimationFrame` callback exists only while a frame is pending or a short animation is running. Device pixel ratio is capped at 1.5.
- Without WebGL the viewer falls back to a 2D canvas. It draws the same mesh with orthographic projection, painter's sorting and flat shading.

## Files

| file | role |
| --- | --- |
| `geometry.mjs` | pure mesh builders that can be tested in Node, with no DOM |
| `viewer.mjs` | `PALETTE`, `DEFAULT_MATERIALS`, `createObjectViewer`, the WebGL renderer, the 2D fallback, controls and CSS |

## Geometry (`geometry.mjs`)

A geometry is `{ positions: Float32Array, normals: Float32Array, uvs: Float32Array, indices: Uint16Array|Uint32Array }`.

- Triangles wind counter-clockwise when seen from outside.
- Normals have unit length, and UVs lie in 0..1.
- Invalid input throws `TypeError` or `RangeError`.

| export | description |
| --- | --- |
| `lathe(profile, segments = 24)` | Spins `[[r, y], …]` around the Y axis (`segments` in `3..512`). Repeat a point to make a hard crease. Points with `r = 0` make poles without degenerate triangles. Returns a geometry. |
| `cylinder({ radius = 0.5, height = 1, segments = 24, caps = true } = {})` | A lathed cylinder centred on the origin along Y, with caps optional. Returns a geometry. |
| `prism(corners)` | A six-sided flat-shaded solid from 8 `[x, y, z]` corners (`[x-y-z-, x+y-z-, x+y+z-, x-y+z-, x-y-z+, x+y-z+, x+y+z+, x-y+z+]`), with Newell normals. Returns a geometry. |
| `box({ width = 1, height = 1, depth = 1 } = {})` | An axis-aligned box centred on the origin. Returns a geometry. |
| `merge(list)` | Concatenates a non-empty array of geometries into one geometry. |
| `computeNormals(g)` | Recomputes smooth, area-weighted vertex normals (without welding seams) and returns a new geometry. |
| `transform(g, { scale = 1, rotate = [0, 0, 0], translate = [0, 0, 0] } = {})` | Applies `translate · rotZ · rotY · rotX · scale` (`scale` is `number \| [sx, sy, sz]`, `rotate` in radians) and returns a new geometry. Winding flips when `sx * sy * sz < 0`. |
| `bounds(input)` | Accepts a geometry or an array of geometries/groups. Returns `{ min, max, center, radius }`. |
| `assertGeometry(g, name = "geometry")` | Throws `TypeError` or `RangeError` if the arrays are malformed; returns `g`. |
| `drumGeometry({ cracks = 0, pegs = 0, hideWraps = 0, segments = 40 } = {})` | Builds the barrel drum groups (`[{ name, material, geometry }, …]`; `segments` in `8..256`). |
| `DRUM_LIMITS` | Frozen `{ cracks: 60, pegs: 60, hideWraps: 12 }`. |
| `drumSlot(k)` | Deterministic slot placement (`k` in `0..4096`). Returns `{ theta, y, tilt }`. |
| `drumWrapY(k)` | Deterministic wrap height (`k` in `0..4096`). Returns height `y` (number). |
| `potGeometry({ shape = 'pot', segments = 48 } = {})` | Builds `'pot' \| 'cup' \| 'bowl'` (`segments` in `8..256`). Returns two groups: `{ name: shape, material: 'clay', geometry }` and `{ name: 'band', material: 'clay-band', geometry }`. |
| `RAFT_LIMITS` | Frozen `{ bundles: 16 }`. |
| `raftGeometry(bundles = 5, { segments = 20 } = {})` | Builds straw bundle groups (`bundle-0..`), `ties`, and `poles` when `bundles >= 2` (`bundles` in `1..16`, `segments` in `6..128`). Returns `[{ name, material, geometry }, …]`. |

Builders that return scenes give an array of **groups**: `{ name, material, geometry }`. `material` is a key into `DEFAULT_MATERIALS` (exported by `viewer.mjs`) or an object `{ color, roughness, grain, kind }`.

### Drum groups

`drumGeometry` returns these groups:

- `body` (wood) and `head` (hide, top and bottom).
- `rim` (cord).
- `crack-k` (crack): a dark zig-zag slit.
- `peg-k` (peg): a visible wedge with a head.
- `wrap-k` (hide-wrap): a lathed band of hide.

How the slots behave:

- Slot k is placed with the radical inverse of k plus the golden angle. Adding more cracks, pegs or wraps never moves the earlier ones.
- Peg k sits in crack slot k, so a crack that has been pegged is no longer drawn. Only cracks in `[pegs, cracks)` are visible.
- Counts above `DRUM_LIMITS` throw `RangeError`.

## Viewer (`viewer.mjs`)

現代改編／示意：下例的兩面古鼓分開呈現，兩傳本各自的補法不得合併成同一件鼓。巴利本以木楔修補，漢譯本以牛皮纏縛包鼓（命題 `C02-001-R9-01` 的 `differences` 欄，登錄摘要，非經文逐字）。標籤內的裂縫／木楔／牛皮纏縛數目是 `drumGeometry` 的示意幾何參數，與同處幾何一致，非經文數字。

```js
import { createObjectViewer } from "./runtime/view3d/viewer.mjs";
import { drumGeometry } from "./runtime/view3d/geometry.mjs";

// 現代改編／示意（巴利本）：E05-SN20.7，locator SN 20.7:1.1–2.5；PTS SN II 266–267
const v = createObjectViewer(document.querySelector("#drum"), { label: "現代改編／示意（巴利本）：古鼓，五處裂縫、三根木楔（數目為示意幾何參數，非經文數字；SN 20.7:1.1–2.5；PTS SN II 266–267）", comfort: false });
v.setMesh(drumGeometry({ cracks: 5, pegs: 3, hideWraps: 0 }));
v.setMaterial("peg", { color: "#e0b070" });
// 現代改編／示意（漢譯本）：另開一面鼓分開呈現，不與巴利本木楔合併。E05-SA1258，locator T02 no. 99, 345b01–23；故事 b01–08
const vHan = createObjectViewer(document.querySelector("#drum-han"), { label: "現代改編／示意（漢譯本）：古鼓，五處裂縫、兩道牛皮纏縛（數目為示意幾何參數，非經文數字；T02 no. 99, 345b01–23；故事 b01–08）", comfort: false });
vHan.setMesh(drumGeometry({ cracks: 5, pegs: 0, hideWraps: 2 }));
v.strike();          // a brief squash plus a light flash; returns false (no-op) when motion is disabled
// … later
v.dispose();
vHan.dispose();
```

### Exports

| export | description |
| --- | --- |
| `createObjectViewer(container, options = {})` | Mounts the viewer in `container` and returns the viewer API object. |
| `PALETTE` | Frozen map of 8 hex colors (`ochre`, `terracotta`, `straw`, `indigo`, `moss`, `hide`, `wood`, `ink`). |
| `DEFAULT_MATERIALS` | Frozen map of 11 preset material objects (`wood`, `peg`, `crack`, `hide`, `hide-wrap`, `cord`, `clay`, `clay-band`, `straw`, `cloth`, `moss`), each `{ color, roughness, grain, kind }`. |

### Options

| option | default | meaning |
| --- | --- | --- |
| `label` | `"立體物件"` | `aria-label` of the canvases, which have `role="img"`. Describe what the object shows. |
| `reducedMotion` | `prefers-reduced-motion` media query | When `true`, turns off the `strike()` animation and the 170ms rotation easing. |
| `comfort` | `false` | A truthy value (such as `true` or `{ on: true }`) adds `.v3d-comfort` (buttons at least 56px with a 28px font) and disables motion; `html.comfort` has the same effect dynamically. |
| `forceFallback` | `false` | Always uses the 2D canvas and ignores `webglcontextrestored`. Useful for testing. |
| `strings` | Traditional Chinese defaults | Overrides any subset of labels: `controls`, `left`, `right`, `up`, `down`, `reset`. |

### Methods and getters

| member | description |
| --- | --- |
| `setMesh(list)` | Replaces the scene with a non-empty array of `{ name, geometry, material }` (optional `hidden`), uploads buffers, and refits the camera. Returns the viewer (no-op after `dispose()`). |
| `setMaterial(nameOrMaterialKey, props)` | Updates `{ color, roughness, grain, kind }` on groups matching by exact `name`, or by `materialKey` if no name matches. Throws `RangeError` if none match. Returns the viewer. |
| `setVisible(nameOrMaterialKey, visible)` | Shows or hides groups matching by exact `name`, or by `materialKey` if no name matches. Throws `RangeError` if none match. Returns the viewer. |
| `rotateBy(dx, dy)` | Rotates by the given finite radians without easing. Pitch is clamped to `[-0.25, 1.35]`. Returns the viewer. |
| `setRotation(yaw, pitch = currentPitch)` | Sets the rotation directly without easing (`pitch` defaults to the current pitch). Pitch is clamped to `[-0.25, 1.35]`. Returns the viewer. |
| `getRotation()` | Returns `{ yaw, pitch }`. |
| `strike()` | Squashes the object and flashes the light for about 460ms, returning `true`. Returns `false` (and is a no-op) when disposed or when `reducedMotion`, `comfort`, or `html.comfort` is active. |
| `render()` | Cancels any pending rAF, draws a frame immediately, and re-schedules if an animation is active. Returns the viewer. |
| `snapshot()` | Renders synchronously and returns a PNG data URL of the active canvas. |
| `isFallback`, `contextType` | `isFallback` is a boolean. `contextType` is `'webgl2'`, `'webgl'`, or `null` when the 2D fallback is active. |
| `element`, `canvas`, `animating` | `element` is the root `div.v3d`. `canvas` is the active canvas. `animating` is `true` while a frame is pending or an ease/strike animation is running. |
| `dispose()` | Cancels the rAF, removes every listener, disconnects the ResizeObserver, deletes GL buffers and programs, calls `WEBGL_lose_context`, removes the DOM, and releases the shared stylesheet once nothing uses it. Idempotent; afterwards `setMesh`, `render`, and `strike` are no-ops (while `setMaterial`/`setVisible` throw `RangeError` because groups are cleared). |

### Accessibility

- The canvas has `role="img"` and an `aria-label`. The active canvas is focusable (`tabindex=0`), and the inactive one is `hidden`.
- Rotate left, right, up and down, plus reset, are real `<button type="button">` elements in a `role="group"` that has an accessible name. Their icons are `aria-hidden`.
- When the canvas has focus, the arrow keys rotate by 15° and Home resets the rotation.
- Dragging with the pointer is an optional shortcut. A one-finger touch drag changes only yaw, and the stage uses `touch-action: pan-y` so vertical page scrolling keeps working.

### Fallback and context loss

- If `getContext('webgl2'|'webgl')` fails, or the shaders fail to compile or link, the viewer swaps to the 2D canvas.
- On `webglcontextlost` the viewer calls `preventDefault()`, drops its GL references and draws in 2D.
- On `webglcontextrestored` it rebuilds the programs and buffers and returns to WebGL.

## Comfort and reduced motion

Motion is disabled when `reducedMotion` is `true` (defaulting from `prefers-reduced-motion: reduce`), `options.comfort` is truthy (such as `true` or a `{ on: true }` object), or `html.comfort` is present on `document.documentElement`:

- There is no auto-rotation (the viewer renders on demand only and has no continuous rotation loop).
- `strike()` is a no-op and returns `false` (no squash/shake or flash animation).
- Button and keyboard rotations jump directly to the target angle without the 170ms easing transition.
- State changes (`setMesh`, `setMaterial`, `setVisible`, `rotateBy`, `setRotation`, and pointer/button/keyboard rotation) still schedule and render statically.
- Under `options.comfort` (which adds `.v3d-comfort`) or `html.comfort`, control buttons grow to at least `56px` by `56px` with a `28px` font. Under `@media (prefers-reduced-motion: reduce)`, button `:active` press translation is disabled.

## Tests

- `node --test tests/v2/view3d/` runs the geometry unit tests in Node. The folder includes an `index.js` shim for Node 22's directory resolution.
- `node tests/v2/view3d/e2e.mjs` runs the end-to-end tests in Chromium through the globally installed Playwright, using `tests/v2/view3d/harness.html` served by `server.mjs`.
  - It covers rendering, the buttons, the keyboard, comfort sizing, forced and `--disable-webgl` fallback, context loss and restore, dispose leaks, and console errors.
  - Screenshots go to `$SHOTS_DIR`, or by default to the session scratchpad, never inside the repo.
