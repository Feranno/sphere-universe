// ================================================================
// SCENE: the three.js world: nested spheres, orbit rings, sparks,
// the camera's movement, and the animation loop.
// ================================================================

import * as THREE from "three";
import { SECTIONS } from "./content.js";
import {
  HOME_DISTANCE, CAMERA_EASE, RING_RADIUS, DOTS_PER_RING, RING_TILTS,
  SPARK_COUNT, SPARK_TRAVEL, REDUCED_MOTION,
} from "./config.js";
import { state } from "./state.js";
import { palette, sectionColor, onThemeChange } from "./theme.js";

// Build the whole scene. Throws if the browser can't do WebGL
// (main.js catches that and the site keeps working without 3D).
export function createScene() {

  // ---------- Renderer, camera, lights ----------

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });  // alpha: the page background shows through
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));   // sharp on retina, capped for speed
  renderer.setSize(innerWidth, innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
  camera.position.z = HOME_DISTANCE;

  scene.add(new THREE.AmbientLight("#ffffff", 0.6));
  const light = new THREE.PointLight("#ffffff", 1.5, 0, 0);   // infinite range, no fade
  light.position.set(10, 10, 10);
  scene.add(light);

  // Everything that spins lives in `world`, so one rotation moves it all
  const world = new THREE.Group();
  scene.add(world);


  // ---------- Spheres: a soft glow shell + a wireframe per section ----------

  const spheres = SECTIONS.map((section) => {
    const segments = Math.round(12 + section.radius * 8);   // fewer lines on small spheres

    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(section.radius, 64, 64),
      new THREE.MeshStandardMaterial({
        color: section.color,
        emissive: section.color,         // glows on its own
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,          // visible from inside too (the camera flies in)
        depthWrite: false,               // let inner spheres show through outer ones
      })
    );
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(section.radius, segments, segments),
      new THREE.MeshBasicMaterial({
        color: section.color, wireframe: true, transparent: true, opacity: 0.25, depthWrite: false,
      })
    );
    glow.renderOrder = wire.renderOrder = -section.radius;   // draw big spheres first

    world.add(glow, wire);
    return {
      section, glow, wire, color: section.color,
      pos: new THREE.Vector3(),                    // its center inside `world` (all nested at 0,0,0)
      offset: Math.random() * 10,                  // so they don't all breathe in sync
      peel: 0, peelGoal: 0,                        // 0 there … 1 peeled away (H, js/layers.js)
    };
  });


  // ---------- Orbit rings: one circle of dots, reused at several tilts ----------

  const dotTexture = makeDotTexture();

  const ringPositions = new Float32Array(DOTS_PER_RING * 3);
  for (let i = 0; i < DOTS_PER_RING; i++) {
    const angle = (i / DOTS_PER_RING) * Math.PI * 2;
    ringPositions[i * 3]     = RING_RADIUS * Math.cos(angle);
    ringPositions[i * 3 + 1] = RING_RADIUS * Math.sin(angle);
  }
  const ringGeometry = new THREE.BufferGeometry();
  ringGeometry.setAttribute("position", new THREE.BufferAttribute(ringPositions, 3));

  // Each ring is drawn twice on the same spot (big & faint + small & bright) = a cheap glow
  const haloDot = new THREE.PointsMaterial({ size: 0.3,  map: dotTexture, transparent: true, opacity: 0.15, depthWrite: false });
  const coreDot = new THREE.PointsMaterial({ size: 0.08, map: dotTexture, transparent: true, opacity: 0.9,  depthWrite: false });

  const rings = RING_TILTS.map((degrees, i) => {
    const ring = new THREE.Group();
    ring.add(new THREE.Points(ringGeometry, haloDot));
    ring.add(new THREE.Points(ringGeometry, coreDot));
    ring.rotation.x = THREE.MathUtils.degToRad(degrees);
    ring.userData.speed = 0.1 + 0.02 * i;            // each ring a little faster
    world.add(ring);
    return ring;
  });


  // ---------- Sparks: particles that fly out of the hovered sphere ----------

  const sparkData = Array.from({ length: SPARK_COUNT }, () => {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);     // this formula spreads directions evenly over a sphere
    return {
      dir: new THREE.Vector3().setFromSphericalCoords(1, phi, theta),
      speed: 0.1 + 0.1 * Math.random(),
      offset: Math.random() * 100,
    };
  });
  const sparkPositions = new Float32Array(SPARK_COUNT * 3);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  const sparks = new THREE.Points(sparkGeometry, new THREE.PointsMaterial({
    size: 0.12, map: dotTexture, transparent: true, opacity: 0.9, depthWrite: false,
    blending: THREE.AdditiveBlending,                 // overlaps get brighter, like light
  }));
  sparks.frustumCulled = false;                       // they move after creation, so never skip drawing them
  world.add(sparks);


  // ---------- Picking: which sphere is under a screen position? ----------
  // The spheres are nested, so a ray through the middle passes through all of
  // them. Of the spheres the ray passes through, pick the SMALLEST: that's the
  // one the visitor is aiming at. Peeled shells don't count.

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const center = new THREE.Vector3();

  function sectionAt(clientX, clientY) {
    pointer.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    world.updateMatrixWorld();
    let best = null;
    for (const { section, pos, peelGoal } of spheres) {
      if (peelGoal > 0) continue;
      center.copy(pos).applyMatrix4(world.matrixWorld);
      if (raycaster.ray.distanceToPoint(center) <= section.radius && (!best || section.radius < best.radius)) best = section;
    }
    return best;
  }


  // ---------- Theme: repaint when the palette changes ----------

  let colors = palette();

  function applyTheme() {
    colors = palette();
    for (const sphere of spheres) {
      sphere.color = sectionColor(sphere.section, SECTIONS);
      sphere.glow.material.color.set(sphere.color);
      sphere.glow.material.emissive.set(sphere.color);
    }
    for (const dot of [haloDot, coreDot]) dot.color.set(colors.dots.color);
    haloDot.opacity = colors.dots.halo;
    coreDot.opacity = colors.dots.core;
    sparks.material.blending = colors.additiveSparks ? THREE.AdditiveBlending : THREE.NormalBlending;
    sparks.material.needsUpdate = true;            // blending changes need the shader rebuilt
  }
  applyTheme();
  onThemeChange(applyTheme);


  // ---------- Animation: one small function per job ----------
  // Every "move toward a goal" uses k = 1 - exp(-rate * dt): a fraction of the
  // remaining distance per frame, based on elapsed time, so 60Hz and 120Hz
  // screens feel the same.

  // Slow breathing, a pulse on the hovered sphere, and peeling
  function animateSpheres(t, dt) {
    if (state.current) restore();                 // opening a section brings every shell back
    const k = REDUCED_MOTION ? 1 : 1 - Math.exp(-3 * dt);
    for (const sphere of spheres) {
      const { section, glow, wire, offset, color } = sphere;
      sphere.peel += (sphere.peelGoal - sphere.peel) * k;
      const gone = sphere.peel;                   // a peeled shell swells a little and fades out
      const breathe = (REDUCED_MOTION ? 1 : 1 + 0.008 * Math.sin(2 * t + offset)) * (1 + 0.35 * gone);
      glow.scale.setScalar(breathe);
      wire.scale.setScalar(breathe);
      glow.visible = wire.visible = gone < 0.98;

      const hot = section === state.hovered;
      wire.material.color.set(hot ? colors.hot : color);
      wire.material.opacity = colors.wire[hot ? 1 : 0] * (1 - gone);
      glow.material.opacity = colors.glow[hot ? 1 : 0] * (1 - gone);
      glow.material.emissiveIntensity = hot && !REDUCED_MOTION ? 1.5 + 0.3 * Math.sin(10 * t) : hot ? 1.5 : 0.4;
    }
  }

  // H peels shells (js/layers.js)
  function peel(i) { if (spheres[i]) spheres[i].peelGoal = 1; }
  function restore() { for (const s of spheres) s.peelGoal = 0; }

  // Holding still slows everything to a stop (js/stillness.js)
  let calm = 0, calmGoal = 0, spinTime = 0;
  function setCalm(on) { calmGoal = on ? 1 : 0; }

  // Spin each ring in its own tilted plane; setRings(false) draws them in to nothing
  let ringScale = 1, ringsOn = true;
  function setRings(on) { ringsOn = on; }
  function animateRings(dt) {
    ringScale += ((ringsOn ? 1 : 0) - ringScale) * (REDUCED_MOTION ? 1 : 1 - Math.exp(-3 * dt));
    for (const ring of rings) {
      ring.rotation.z = spinTime * ring.userData.speed;
      ring.scale.setScalar(Math.max(ringScale, 0.001));
      ring.visible = ringScale > 0.01;
    }
  }

  // Sparks fly SPARK_TRAVEL units out from the surface, then restart there (the % trick)
  function animateSparks(t) {
    const hovered = state.hovered;
    sparks.visible = hovered !== null && !REDUCED_MOTION;
    if (!sparks.visible) return;
    const sphere = spheres.find((s) => s.section === hovered);
    sparks.material.color.set(sphere.color);
    for (let i = 0; i < SPARK_COUNT; i++) {
      const p = sparkData[i];
      const distance = hovered.radius + ((t * p.speed + p.offset) % SPARK_TRAVEL);
      sparkPositions[i * 3]     = sphere.pos.x + p.dir.x * distance;
      sparkPositions[i * 3 + 1] = sphere.pos.y + p.dir.y * distance;
      sparkPositions[i * 3 + 2] = sphere.pos.z + p.dir.z * distance;
    }
    sparkGeometry.attributes.position.needsUpdate = true;   // send the new positions to the GPU
  }

  // Glide the camera toward its goal: the open sphere, or home
  const cameraGoal = new THREE.Vector3(0, 0, HOME_DISTANCE);
  const lookGoal = new THREE.Vector3();
  const look = new THREE.Vector3();

  function animateCamera(dt) {
    const current = state.current;
    if (current) {
      // Close enough to frame the sphere, shifted so it sits in the left half (the panel takes the right)
      const distance = current.radius * 3.2 + 1.5;
      const halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance * camera.aspect;
      const shift = camera.aspect > 1 ? halfWidth * 0.5 : 0;   // tall screens: no shift
      cameraGoal.set(shift, 0, distance);
      lookGoal.set(shift, 0, 0);
    } else {
      // Home: centered, leaning slightly toward the pointer
      cameraGoal.set(0, 0, HOME_DISTANCE);
      lookGoal.set(state.mouse.x * 0.5, state.mouse.y * 0.5, 0);
    }
    const k = REDUCED_MOTION ? 1 : 1 - Math.exp(-CAMERA_EASE * dt);
    camera.position.lerp(cameraGoal, k);
    look.lerp(lookGoal, k);
    camera.lookAt(look);
  }


  // ---------- The loop ----------

  const clock = new THREE.Clock();
  const autoSpin = REDUCED_MOTION ? 0 : 1;

  function loop() {
    const dt = Math.min(clock.getDelta(), 0.1);   // seconds since the last frame (capped after a background tab)
    const t = clock.elapsedTime;

    calm += (calmGoal - calm) * (REDUCED_MOTION ? 1 : 1 - Math.exp(-0.8 * dt));
    spinTime += dt * (1 - calm);                  // spin slows as things calm, stops when still
    world.rotation.y = autoSpin * 0.1 * spinTime + state.spin.y;
    world.rotation.x = autoSpin * 0.05 * spinTime + state.spin.x;
    animateSpheres(t, dt);
    animateRings(dt);
    animateSparks(t);
    animateCamera(dt);

    renderer.render(scene, camera);
    requestAnimationFrame(loop);                  // the browser pauses this in background tabs
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }

  // What the rest of the site can use
  return {
    canvas: renderer.domElement,
    sectionAt, peel, restore, setRings, setCalm,
    layers: () => spheres.map((s) => s.section),
    resize,
    start: loop,
  };
}


// A soft round dot, drawn once on a 2D canvas, used by rings and sparks
function makeDotTexture() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0,   "rgba(255,255,255,1)");
  grad.addColorStop(0.3, "rgba(255,255,255,0.8)");
  grad.addColorStop(1,   "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}
