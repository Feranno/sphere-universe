# sphere-universe

A Claude skill that builds a personal homepage where each section of the site is a glowing, nested 3D sphere. Point at a sphere to light it up, click to fly in and read that section, drag to spin. It also comes with switchable palettes and a couple of quiet easter eggs.

It includes a complete working starter site (`assets/template/`): plain HTML, CSS and ES modules, three.js, with no build step.

![Pointing at a sphere throws off sparks, dragging spins the scene, and clicking the center flies the camera in and opens that section](media/explore.gif)

<table>
  <tr>
    <td width="50%"><img src="media/palettes.gif" alt="The palette button switching between midnight, light and ocean"></td>
    <td width="50%"><img src="media/peel.gif" alt="Pressing H peels the shells away one at a time, naming each, until only the center is left"></td>
  </tr>
  <tr>
    <td><b>Palettes.</b> Each section's own color, grays by size, or one hue in steps. Add your own in <code>js/theme.js</code>.</td>
    <td><b>Press H.</b> The rings draw in, then the shells peel away one by one, each naming itself.</td>
  </tr>
</table>

<table>
  <tr>
    <td width="72%"><img src="media/section.png" alt="An open section: the camera frames its sphere on the left and the text sits in a panel on the right"></td>
    <td width="28%"><img src="media/phone.png" alt="The home view on a phone, in the ocean palette"></td>
  </tr>
  <tr>
    <td>An open section: its sphere on the left, its text on the right, and a link to it (<code>?open=photos</code>).</td>
    <td>On a phone.</td>
  </tr>
</table>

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
