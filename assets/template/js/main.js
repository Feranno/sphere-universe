// ================================================================
// MAIN: starts everything. Read this file first.
// ================================================================

import { initPanel, openSection } from "./panel.js";
import { initTheme } from "./theme.js";
import { createScene } from "./scene.js";
import { initInput } from "./input.js";
import { initLayers } from "./layers.js";
import { initStillness } from "./stillness.js";
import { SECTIONS } from "./content.js";

// 1. The menu and panel. Plain HTML, works on every browser.
initPanel();

// 2. The palette button.
initTheme();

// 3. The 3D scene. Without WebGL (old device, graphics disabled) skip it:
//    the menu still opens every section.
let scene = null;
try {
  scene = createScene();
} catch (error) {
  console.warn("3D disabled: WebGL is not available.", error);
  document.body.classList.add("no-webgl");
}

// 4. Put the canvas behind the page, connect the pointer, start animating.
if (scene) {
  document.body.prepend(scene.canvas);
  initInput(scene);
  addEventListener("resize", scene.resize);
  scene.start();
}

// 5. Optional extras. Delete a line to drop the feature.
initLayers(scene);       // H peels the shells
initStillness(scene);    // hold still and it goes quiet

// 6. A link can open a section directly: ?open=projects
const asked = new URLSearchParams(location.search).get("open");
const opening = SECTIONS.find((section) => section.name === asked);
if (opening) openSection(opening);
