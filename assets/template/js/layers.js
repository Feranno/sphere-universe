// ================================================================
// LAYERS (optional): H peels the spheres one shell at a time.
//
// The first press draws the orbit rings away. Each press after that lifts
// the outermost remaining shell, and a note names the shell now on the
// outside (its blurb). With every shell gone, LAST_LAYER_LINE shows; the next
// press brings everything back. Opening a section restores the shells.
// ================================================================

import { goHome } from "./panel.js";
import { LAST_LAYER_LINE } from "./config.js";

export function initLayers(scene) {
  if (!scene) return;
  const layers = scene.layers();                 // biggest first (content.js order)
  const main = document.querySelector("main");
  const note = document.createElement("p");
  note.className = "layer-note";
  note.setAttribute("aria-live", "polite");
  note.hidden = true;
  document.body.append(note);

  let peeled = 0, ringsOff = false;

  function show(text) {
    note.textContent = text;
    note.hidden = false;
    note.classList.remove("in");
    void note.offsetWidth;                       // restart the fade
    note.classList.add("in");
  }
  function reset() {
    peeled = 0;
    ringsOff = false;
    scene.setRings(true);
    note.hidden = true;
  }

  // Opening a section starts over
  new MutationObserver(() => { if (!main.hidden) reset(); })
    .observe(main, { attributes: true, attributeFilter: ["hidden"] });

  addEventListener("keydown", (e) => {
    if (e.key !== "h" && e.key !== "H") return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (!main.hidden) goHome();

    if (!ringsOff) {                             // first press: only the rings go
      ringsOff = true;
      scene.setRings(false);
      show(layers[0].blurb ?? "");
    } else if (peeled < layers.length) {         // then one shell per press
      scene.peel(peeled++);
      show(peeled < layers.length ? layers[peeled].blurb ?? "" : LAST_LAYER_LINE);
    } else {                                     // at the center: everything returns
      scene.restore();
      reset();
    }
  });
}
