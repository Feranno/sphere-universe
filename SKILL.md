---
name: sphere-universe
description: Build a personal homepage where each section of the site is a glowing, nested 3D sphere (three.js), with orbit rings of dots, sparks on hover, drag-to-spin, click a sphere to fly the camera in and open a content panel, switchable palettes, and optional easter eggs (H peels the shells one by one; holding still slows everything to a stop). Use whenever the user wants a 3D homepage, a "sphere" or "planet" or "universe" style personal site or portfolio, nested spheres as navigation, a three.js landing page that isn't a template, or says they want a site "like feranno's" or "with the glowing spheres". Also use to add sections to, restyle, retune or debug a site already built from this template.
---

# Sphere Universe

A homepage where the navigation *is* the scene: every section is a sphere, all nested around one center, biggest outside, smallest at the core. Pointing at one lights it and throws off sparks; clicking flies the camera in and opens that section's text beside it. It's plain HTML, CSS and ES modules with no build step, and it still works without WebGL.

A complete, working starter lives in `assets/template/`. **Always start from it** rather than writing the scene from scratch: it already handles the parts that are easy to get wrong (picking nested spheres, transparency order, touch taps on iPhone, frame-rate-independent easing, reduced motion, the no-WebGL fallback).

## Workflow

1. **Ask for the content first**, briefly: the person's name and tagline, and their sections (3–7 works best). For each: a label, one-line blurb, some body text and links. If they don't know yet, keep the template's placeholders and say so.
2. **Copy the template** into the target folder (`cp -R <skill>/assets/template/. <target>/`). Don't overwrite an existing `index.html` or `js/` without asking.
3. **Fill `js/content.js`.** This is the file the user will edit most. Rules that keep the scene looking right:
   - List sections **biggest first**, and keep radii **strictly decreasing** (nested). The biggest should stay under `RING_RADIUS` (4) in `js/config.js`, so the orbit rings sit outside it.
   - A good spread for 6 sections is `3.2, 2.2, 1.5, 1.0, 0.6, 0.3`. For fewer, drop from the middle; for more, squeeze the gaps, but keep the smallest ≥ 0.25 so it's still clickable.
   - The innermost sphere is the hardest to reach, so put something small and personal there (contact, a riddle, "now"), not the main content.
   - Pick colors that differ in hue *and* lightness so neighbouring shells stay distinct.
4. **Set the name** in `index.html` (`<title>`, `<h1>`), and the tagline.
5. **Palettes** (`js/theme.js`): the template ships three (midnight uses each section's own color; light uses grays by size; ocean is one hue in steps). Offer to add one that matches the person. A palette's `shades` run outermost → innermost. Read `references/palettes.md` before designing one.
6. **Optional extras**: H-to-peel (`js/layers.js`) and stillness (`js/stillness.js`) are on by default. Each is one line in `js/main.js`; ask whether they want them, and set their lines (`STILL_LINE`, `LAST_LAYER_LINE` in `config.js`) in the person's own voice.
7. **Run and check it**: `python3 -m http.server 8000` in the folder (modules don't load from `file://`), then open `http://localhost:8000`. Check: no console errors; clicking the very center opens the *smallest* section; the URL becomes `?open=<name>`; Escape and "back" return home; the palette button cycles; H peels; at phone width the panel covers the screen and the spheres dim behind it.
8. **Deploy**: it's static, so GitHub Pages, Netlify or any static host works as-is.

## Changing the scene

Read `references/how-it-works.md` before changing `js/scene.js` or `js/input.js`. It explains each technique and why it's there, so a change doesn't quietly break picking, transparency or touch. Common requests:

| Request | Where |
|---|---|
| Faster/slower camera, spin, sparks | `js/config.js` (every knob is commented) |
| More or fewer rings, tilt angles | `RING_TILTS`, `DOTS_PER_RING` in `config.js` |
| Sphere looks too faint / too busy | the palette's `wire` and `glow` opacities in `theme.js` |
| Panel layout, fonts, colors | `css/style.css` (tokens on `:root`) |
| Rich content (images, cards) in a section | extend `openSection()` in `js/panel.js`; keep `content.js` as data only |
| Smaller download | `tools/build-three.sh` builds a trimmed three.js with only the classes `scene.js` uses (needs Node); then point the import map at `./js/vendor/three.js` |

## Principles

- **The scene is decoration over a working page.** Every section must be reachable from the plain menu, with keyboard, without WebGL and with reduced motion on. Never put content *only* in the 3D scene.
- **Content is data.** Sections live in `content.js`; the scene and panel are generated from it. Adding a section should never mean touching `scene.js`.
- **Keep the easter eggs quiet.** They reward curiosity; a single faint hint ("press h") is enough. Don't add popups or instructions that explain them.
- **Comment in plain words.** The template explains *why* in every file so its owner can change it later; keep that up in anything you add.

## Credit

This skill is extracted from the homepage of feranno.github.io. three.js is MIT-licensed.
