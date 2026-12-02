# How the scene works

Read this before changing `js/scene.js` or `js/input.js`. Each section names a technique, why it's there, and what breaks if you remove it.

## File flow

`main.js` starts things in this order: panel (plain HTML menu) → theme → scene (in a `try`, so no WebGL = no scene, but the menu still works) → input → optional extras → `?open=` deep link. Shared changing values (`current`, `hovered`, `mouse`, `spin`) live on one object in `state.js`, because ES modules can't reassign each other's exports but can all mutate one object.

`createScene()` returns a small API (`canvas, sectionAt, peel, restore, setRings, setCalm, layers, resize, start`). Other files talk to the scene only through it.

## Spheres: glow shell + wireframe

Each section is two meshes at the same radius:
- a **glow** `MeshStandardMaterial` with `emissive` = its color (glows without light), very low opacity, `side: DoubleSide` so it's still visible once the camera flies inside;
- a **wire** `MeshBasicMaterial` with `wireframe: true`. Its segment count scales with radius (`12 + r*8`) so small spheres aren't a solid tangle of lines.

**Transparency order.** All materials use `transparent: true, depthWrite: false`, and `renderOrder = -radius` draws big spheres first. Without `depthWrite: false` the outer shell would hide everything inside it; without the render order, inner shells flicker in and out as the scene turns.

All spheres sit inside one `THREE.Group` called `world`. Rotating `world` spins everything at once (auto-spin + drag).

## Picking a nested sphere

A normal raycast against nested spheres hits the *outermost* one first, every time. Instead, `sectionAt()` measures how close the pointer's ray passes to each sphere's center (`ray.distanceToPoint(center) <= radius`). Of all the spheres the ray passes through, it picks the **smallest**. That matches intent: pointing near the center means the inner sphere. Peeled shells are skipped.

If you ever move spheres off-center (planets on orbits), this still works because it uses each sphere's `pos` transformed by `world.matrixWorld`.

## Orbit rings and the "cheap glow"

One `BufferGeometry` circle of `DOTS_PER_RING` points is reused for every ring; each ring is a `Group` rotated to a tilt from `RING_TILTS` (90° is skipped because edge-on it's a flat line). Every ring is drawn **twice** with the same geometry: a big, faint dot and a small, bright one. Stacked, they read as a glowing point without a bloom pass.

The dot texture is a radial gradient painted once on a 64×64 2D canvas (`makeDotTexture`). No image files.

## Sparks: the % trick

150 random directions, spread evenly over a sphere using `phi = acos(2·rand − 1)` (plain random angles bunch up at the poles). Each frame, a spark's distance is `radius + ((t·speed + offset) % SPARK_TRAVEL)`: it flies out, then wraps back to the surface. No spawn/despawn bookkeeping, no per-spark state beyond three numbers. `frustumCulled = false` because the geometry's bounds are computed once at creation and the points move afterwards.

Sparks use `AdditiveBlending` (overlaps brighten, like light), but additive is invisible on white, so light palettes set `additiveSparks: false`.

## Frame-rate-independent easing

Every "move toward a goal" (camera, peel, rings, calm) uses

```js
const k = 1 - Math.exp(-rate * dt);
value += (goal - value) * k;      // or vector.lerp(goal, k)
```

It covers a fixed fraction of the remaining distance per *second*, not per frame, so 60 Hz and 120 Hz screens feel identical. `dt` is capped at 0.1 s so returning from a background tab doesn't jump. With reduced motion, `k = 1` (snap).

## Camera

Home: centered at `HOME_DISTANCE`, looking slightly toward the pointer (parallax). Open section: distance `radius·3.2 + 1.5` frames the sphere, and on wide screens the camera and its look-at point both shift right by half the visible half-width, which puts the sphere in the **left** half while the panel covers the right. On tall screens there's no shift; the panel covers everything and CSS dims the canvas.

## Input: pointer events, taps, drags

- One code path for mouse, touch and pen (`pointerdown/move/up`).
- iPhone Safari doesn't fire `click` for taps on a bare canvas, so a tap is a `pointerup` whose total movement stayed under `CLICK_TOLERANCE` (doubled for fingers).
- Movement is measured from `clientX` deltas, because Safari reports `movementX = 0` for touches.
- `canvas.style.touchAction = "none"` lets a finger drag the spheres instead of scrolling the page.
- Events whose target is inside `UI_ELEMENTS` (menu, panel, links) are ignored by the scene, so clicking a link doesn't also send you home.
- Hovering or focusing a menu button sets `state.hovered`, which lights its sphere: the menu and the scene stay in sync.

## Theme

`theme.js` holds the palettes and calls listeners on change. `scene.js` repaints materials in `applyTheme()`; CSS repaints the page through `data-theme="light"` and `--bg`. The canvas is created with `alpha: true` so the page background shows through, which means a palette only has to change `--bg`, not the WebGL clear color.

## Calm and peel

`setCalm(true)` eases a `calm` value to 1; the loop advances a separate `spinTime` by `dt·(1 − calm)`, so the spin and rings slow smoothly to a stop and resume where they were (no jump). `peel(i)` sets a shell's `peelGoal`; the animation swells it by up to 35% while fading it out, and `sectionAt` stops counting it.

## Performance notes

- Pixel ratio is capped at 2.
- `requestAnimationFrame` pauses in background tabs on its own.
- The CDN import pins `three@0.170.0`. `tools/build-three.sh` greps `THREE.*` names in `scene.js` and bundles only those with esbuild, a fraction of the full library's size. Re-run it whenever `scene.js` starts using a new `THREE.` class.
