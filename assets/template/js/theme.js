// ================================================================
// THEME: which palette the site wears. The button top-right cycles them.
// ?palette=light in the address opens on that palette.
//
//   Page colors   css/style.css (:root, [data-theme="light"])
//   3D colors     PALETTES below, read by scene.js
//
// Each palette:
//   base     "midnight" or "light": which page CSS it uses
//   shades   sphere colors, OUTERMOST sphere first; null = each section's own color
//   bg       page background behind the see-through canvas
//   hot      a hovered sphere's wireframe
//   wire     wireframe opacity [normal, hovered]
//   glow     glow-shell opacity [normal, hovered]
//   dots     orbit ring dots: color and two opacities (halo, core)
//   additiveSparks  additive blending glows on dark but vanishes on white
// ================================================================

export const PALETTES = {
  midnight: {
    label: "midnight", base: "midnight", shades: null, bg: "#0b0d17", hot: "#ffffff",
    wire: [0.25, 0.9], glow: [0.06, 0.15],
    dots: { color: "#ffffff", halo: 0.15, core: 0.9 }, additiveSparks: true,
  },
  light: {
    label: "light", base: "light",
    shades: ["#b4b4b4", "#9a9a9a", "#7c7c7c", "#5c5c5c", "#3a3a3a", "#171717"],
    bg: "#ffffff", hot: "#000000",
    wire: [0.4, 0.95], glow: [0.05, 0.12],
    dots: { color: "#6b6b6b", halo: 0.12, core: 0.75 }, additiveSparks: false,
  },
  // One hue in steps, pale to deep: a calmer structure than six different hues
  ocean: {
    label: "ocean", base: "midnight",
    shades: ["#d6efec", "#a8dcd8", "#5fc0c8", "#0095b6", "#00718c", "#0e4a66"],
    bg: "#071a24", hot: "#ffffff",
    wire: [0.2, 0.85], glow: [0.12, 0.26],
    dots: { color: "#d6efec", halo: 0.16, core: 0.85 }, additiveSparks: true,
  },
};

const ORDER = Object.keys(PALETTES);
const asked = new URLSearchParams(location.search).get("palette");
let current = PALETTES[asked] ? asked : ORDER[0];
const listeners = new Set();

export const palette = () => PALETTES[current];
export const onThemeChange = (fn) => listeners.add(fn);

// A section's sphere color in the current palette: its own color, or a shade
// ranked by size (biggest sphere = first shade).
export function sectionColor(section, sections) {
  const shades = palette().shades;
  if (!shades) return section.color;
  const rank = [...sections].sort((a, b) => b.radius - a.radius).indexOf(section);
  return shades[Math.min(rank, shades.length - 1)];
}

function apply(id) {
  current = id;
  const p = PALETTES[id];
  const root = document.documentElement;
  if (p.base === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  root.style.setProperty("--bg", p.bg);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", p.bg);
  const button = document.querySelector("#palette");
  if (button) button.textContent = p.label;
  for (const fn of listeners) fn(id);
}

export function initTheme() {
  apply(current);
  document.querySelector("#palette")?.addEventListener("click", () => {
    apply(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]);
  });
}
