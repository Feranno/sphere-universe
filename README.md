# sphere-universe

A Claude skill that builds a personal homepage where each section of the site is a glowing, nested 3D sphere. Point at a sphere to light it up, click to fly in and read that section, drag to spin. It also comes with switchable palettes and a couple of quiet easter eggs.

It includes a complete working starter site (`assets/template/`): plain HTML, CSS and ES modules, three.js, with no build step.

## Install

**Claude Code:** copy this folder into `~/.claude/skills/`:

```bash
git clone https://github.com/Feranno/sphere-universe ~/.claude/skills/sphere-universe
```

**claude.ai:** download this repository as a zip and upload it under Settings → Capabilities → Skills.

Then ask Claude for "a homepage with glowing nested spheres".

## Try the starter without Claude

```bash
cd assets/template && python3 -m http.server 8000
```

Open http://localhost:8000 and edit `js/content.js`.

## Credit

Extracted from the homepage of [feranno.github.io](https://feranno.github.io). MIT License (see LICENSE); three.js is MIT-licensed too.
