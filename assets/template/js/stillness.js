// ================================================================
// STILLNESS (optional): hold still on the home view and the site goes quiet.
// After STILL_SECONDS with no input, the spin slows to a stop and
// STILL_LINE fades in. Any movement wakes it. The reward goes to attention.
// ================================================================

import { STILL_SECONDS, STILL_LINE } from "./config.js";

export function initStillness(scene) {
  const main = document.querySelector("main");
  const line = document.createElement("p");
  line.className = "still-line";
  line.textContent = STILL_LINE;
  line.setAttribute("aria-hidden", "true");
  document.body.append(line);

  let timer = 0, still = false;

  function wake() {
    if (still) {
      still = false;
      line.classList.remove("shown");
      scene?.setCalm(false);
    }
    clearTimeout(timer);
    timer = setTimeout(settle, STILL_SECONDS * 1000);
  }
  function settle() {
    if (!main.hidden || document.hidden) { timer = setTimeout(settle, STILL_SECONDS * 1000); return; }   // home view only
    still = true;
    line.classList.add("shown");
    scene?.setCalm(true);
  }

  for (const type of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"]) {
    addEventListener(type, wake, { passive: true });
  }
  wake();
}
