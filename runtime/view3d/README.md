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
| `viewer.mjs` | `createObjectViewer`, the WebGL renderer, the 2D fallback, controls and CSS |

## Geometry (`geometry.mjs`)

A geometry is `{ positions: Float32Array, normals: Float32Array, uvs: Float32Array, indices: Uint16Array|Uint32Array }`.

- Triangles wind counter-clockwise when seen from outside.
- Normals have unit length, and UVs lie in 0..1.
- Invalid input throws `TypeError` or `RangeError`.

| export | description |
| --- | --- |
| `lathe(profile, segments = 24)` | Spins `[[r, y], …]` around the Y axis. Repeat a point to make a hard crease. Points with r = 0 make poles without degenerate triangles. |
| `cylinder({ radius, height, segments, caps })` | A lathed cylinder, with caps optional. |
| `prism(corners8)` | A hexahedron from 8 corners, with flat Newell normals. |
| `box({ width, height, depth })` | A box centred on the origin. |
| `merge(list)` | Concatenates geometries. |
| `computeNormals(g)` | Recomputes smooth vertex normals and returns a new geometry. |
| `transform(g, { scale, rotate:[x,y,z], translate })` | Applies a transform. Winding is flipped when the determinant is negative. |
| `bounds(geometryOrGroups)` | Returns `{ min, max, center, radius }`. |
| `assertGeometry(g, name)` | Throws if the arrays are malformed. |
| `drumGeometry({ cracks, pegs, hideWraps, segments = 40 })` | Builds the barrel drum groups. |
| `DRUM_LIMITS` | `{ cracks: 60, pegs: 60, hideWraps: 12 }` |
| `drumSlot(k)`, `drumWrapY(k)` | Deterministic slot placement. |
| `potGeometry({ shape: 'pot'\|'cup'\|'bowl', segments = 48 })` | A clay body plus an indigo band. |
| `raftGeometry(bundles = 5, { segments = 20 })` | Straw bundles, cord ties, and cross poles when there are at least 2 bundles. `RAFT_LIMITS.bundles = 16`. |

Builders that return scenes give an array of **groups**: `{ name, material, geometry }`. `material` is a key into `DEFAULT_MATERIALS` or an object `{ color, roughness, grain, kind }`.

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

```js
import { createObjectViewer } from "./runtime/view3d/viewer.mjs";
import { drumGeometry } from "./runtime/view3d/geometry.mjs";

const v = createObjectViewer(document.querySelector("#drum"), { label: "古鼓：三處裂縫已補木楔", comfort: false });
v.setMesh(drumGeometry({ cracks: 5, pegs: 3, hideWraps: 2 }));
v.setMaterial("peg", { color: "#e0b070" });
v.strike();          // a brief squash plus a light flash; returns false (and does nothing) when reducedMotion
// … later
v.dispose();
```

### Options

| option | default | meaning |
| --- | --- | --- |
| `label` | `"立體物件"` | the `aria-label` of the canvas, which has `role="img"`. Describe what the object shows. |
| `reducedMotion` | `prefers-reduced-motion` media query | Turns off the strike animation and the eased camera moves. |
| `comfort` | `false` | Adds `.v3d-comfort`: buttons are 56px or larger with a 28px font, and rotation is instant. `html.comfort` on the page has the same effect on the buttons. |
| `forceFallback` | `false` | Always uses the 2D canvas. Useful for testing. |
| `strings` | Traditional Chinese | Overrides the labels: `controls`, `left`, `right`, `up`, `down`, `reset`. |

### Methods and getters

| member | description |
| --- | --- |
| `setMesh(groups)` | Replaces the scene, uploads the buffers and refits the camera. Returns the viewer, so calls can be chained. |
| `setMaterial(nameOrMaterialKey, { color, roughness, grain, kind })` | Changes every group that matches by name or by material key. |
| `setVisible(nameOrMaterialKey, bool)` | Shows or hides the matching groups. |
| `rotateBy(dYaw, dPitch)` | Rotates by the given radians. Pitch is clamped to [-0.25, 1.35]. |
| `setRotation(yaw, pitch)` | Sets the rotation directly. |
| `getRotation()` | Returns `{ yaw, pitch }`. |
| `strike()` | Squashes the object and flashes the light for about 460ms. Returns `false` when reducedMotion is set. |
| `render()` | Draws a frame immediately. |
| `snapshot()` | Renders synchronously and returns a PNG data URL of the active canvas. |
| `isFallback`, `contextType` | `contextType` is `'webgl2'`, `'webgl'`, or `null` when the 2D fallback is active. |
| `element`, `canvas`, `animating` | `element` is the root `div.v3d`. `canvas` is the active canvas. `animating` is true while a frame is pending. |
| `dispose()` | Cancels the rAF, removes every listener, disconnects the ResizeObserver, deletes GL buffers and programs, calls `WEBGL_lose_context`, removes the DOM, and releases the shared stylesheet once nothing uses it. Calls made afterwards are no-ops. |

### Accessibility

- The canvas has `role="img"` and an `aria-label`. The active canvas is focusable (`tabindex=0`), and the inactive one is `hidden`.
- Rotate left, right, up and down, plus reset, are real `<button type="button">` elements in a `role="group"` that has an accessible name. Their icons are `aria-hidden`.
- When the canvas has focus, the arrow keys rotate by 15° and Home resets the rotation.
- Dragging with the pointer is an optional shortcut. A one-finger touch drag changes only yaw, and the stage uses `touch-action: pan-y` so vertical page scrolling keeps working.

### Fallback and context loss

- If `getContext('webgl2'|'webgl')` fails, or the shaders fail to compile or link, the viewer swaps to the 2D canvas.
- On `webglcontextlost` the viewer calls `preventDefault()`, drops its GL references and draws in 2D.
- On `webglcontextrestored` it rebuilds the programs and buffers and returns to WebGL.

## Tests

- `node --test tests/v2/view3d/` runs the geometry unit tests in Node. The folder includes an `index.js` shim for Node 22's directory resolution.
- `node tests/v2/view3d/e2e.mjs` runs the end-to-end tests in Chromium through the globally installed Playwright, using `tests/v2/view3d/harness.html` served by `server.mjs`.
  - It covers rendering, the buttons, the keyboard, comfort sizing, forced and `--disable-webgl` fallback, context loss and restore, dispose leaks, and console errors.
  - Screenshots go to `$SHOTS_DIR`, or by default to the session scratchpad, never inside the repo.
