// ================================================================
// PANEL: the menu (one button per section) and the content panel.
// Plain HTML: it works even when the 3D scene can't start.
// ================================================================

import { SECTIONS } from "./content.js";
import { state } from "./state.js";

const nav = document.querySelector("nav");
const main = document.querySelector("main");

// The section a menu button stands for, if `el` is inside one
export function sectionFromMenu(el) {
  const name = el?.closest?.("nav [data-section]")?.dataset.section;
  return SECTIONS.find((s) => s.name === name) ?? null;
}

export function openSection(section) {
  state.current = section;
  main.querySelector("h2").textContent = section.label;
  main.querySelector(".blurb").textContent = section.blurb ?? "";
  const prose = main.querySelector(".prose");
  prose.replaceChildren(...(section.body ?? []).map((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }));
  if (section.links?.length) {
    const list = document.createElement("ul");
    for (const { text, href } of section.links) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = href;
      a.textContent = text;
      li.append(a);
      list.append(li);
    }
    prose.append(list);
  }
  main.hidden = false;
  for (const b of nav.querySelectorAll("button")) {
    b.setAttribute("aria-current", String(b.dataset.section === section.name));
  }
  history.replaceState(null, "", `?open=${section.name}${location.hash}`);
  // Move focus into the panel for keyboard and screen-reader users, without
  // drawing a focus ring on a mouse click (focusVisible)
  main.querySelector(".back").focus({ preventScroll: true, focusVisible: false });
}

export function goHome() {
  state.current = null;
  main.hidden = true;
  for (const b of nav.querySelectorAll("button")) b.setAttribute("aria-current", "false");
  history.replaceState(null, "", location.pathname);
}

export function initPanel() {
  for (const section of SECTIONS) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.section = section.name;
    b.textContent = section.label;
    b.addEventListener("click", () => (state.current === section ? goHome() : openSection(section)));
    // Keyboard focus lights the sphere, like pointing at it
    b.addEventListener("focus", () => (state.hovered = section));
    b.addEventListener("blur", () => (state.hovered = null));
    b.addEventListener("pointerleave", () => (state.hovered = null));
    nav.append(b);
  }
  main.querySelector(".back").addEventListener("click", goHome);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && state.current) goHome(); });
}
