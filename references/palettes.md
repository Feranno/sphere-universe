# Designing a palette

A palette in `js/theme.js` has to work in two places at once: the 3D spheres and the page behind them. Read this before adding one.

## Pick a structure, not just colors

The three shipped palettes show three structures. Choose one on purpose:

| Structure | Example | Feels |
|---|---|---|
| **Own hues** (`shades: null`): each section's `color` from `content.js` | midnight | playful, each section has an identity |
| **Value steps**: one neutral, light outside → dark inside | light | calm, editorial; depth reads as lightness |
| **One hue in steps**: pale → deep of a single hue | ocean | cohesive, atmospheric |

Others worth trying: neighbouring hues (greens from leaf to shade, with one warm accent at the core), or near-neutral metals (warm white, silver, graphite) with one accent only for `hot`.

When proposing palettes to someone, show about three with different structures, recommend one, and keep the others available.

## Rules

- `shades` run **outermost → innermost**, one per section (extras are ignored; if short, the last repeats).
- Neighbouring shells need a visible difference in **lightness**, not just hue, or they merge when nested.
- `bg` is the page background. On a dark `bg`, keep `additiveSparks: true`; on a light `bg`, set it `false` (additive sparks vanish on white) and set `base: "light"` so the page text turns dark.
- `hot` (the hovered wireframe) should be the highest-contrast color against `bg`: white on dark, black on light, or one accent.
- `wire` / `glow` are `[normal, hovered]` opacities. Wireframes usually sit around 0.2–0.4 normally and ~0.9 hovered; glow shells 0.05–0.12 normally. A one-hue palette can take a stronger glow (it reads as translucent glass).
- `dots` color the orbit rings; a pale tint of the palette works better than pure white on colored backgrounds.
- Check text contrast: `--text` on `bg` should be at least 4.5:1.

## Template

```js
myPalette: {
  label: "my palette", base: "midnight",
  shades: ["#…outer", "#…", "#…", "#…", "#…", "#…inner"],
  bg: "#…", hot: "#ffffff",
  wire: [0.22, 0.9], glow: [0.08, 0.2],
  dots: { color: "#…", halo: 0.15, core: 0.85 }, additiveSparks: true,
},
```

The first key in `PALETTES` is the default. `?palette=<key>` in the URL opens on any palette, which is handy for comparing them side by side.
