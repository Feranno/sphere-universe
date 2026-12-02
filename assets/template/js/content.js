// ================================================================
// CONTENT: the sections. One sphere and one menu item each.  ← edit this most
//
//   name    short id, used in links: ?open=projects
//   label   what the menu shows
//   radius  sphere size. Keep them NESTED: list biggest first, each smaller
//           than the one before, and the biggest under RING_RADIUS (config.js).
//   color   the sphere's own color (used by the "midnight" palette)
//   blurb   one line under the title; H (js/layers.js) also shows it
//   body    paragraphs of text (strings), shown in the panel
//   links   optional: [{ text, href }]
// ================================================================

export const SECTIONS = [
  {
    name: "about",
    label: "about",
    radius: 3.2,
    color: "#7dd3fc",
    blurb: "Who I am, in a few lines.",
    body: [
      "Replace this with a short introduction.",
      "Each section of the site is one of the nested spheres. Click a sphere, or a word in the menu, to open it.",
    ],
  },
  {
    name: "projects",
    label: "projects",
    radius: 2.2,
    color: "#a78bfa",
    blurb: "Things I have built.",
    body: ["Describe a project here."],
    links: [{ text: "Example project", href: "#" }],
  },
  {
    name: "writing",
    label: "writing",
    radius: 1.5,
    color: "#f472b6",
    blurb: "Essays and notes.",
    body: ["List your writing here."],
  },
  {
    name: "photos",
    label: "photos",
    radius: 1.0,
    color: "#fbbf24",
    blurb: "Pictures I like.",
    body: ["Add photos here."],
  },
  {
    name: "now",
    label: "now",
    radius: 0.6,
    color: "#34d399",
    blurb: "What I'm doing these days.",
    body: ["A few lines about the present."],
  },
  {
    name: "contact",
    label: "contact",
    radius: 0.3,
    color: "#f87171",
    blurb: "The smallest sphere, at the very center.",
    body: ["How to reach me."],
  },
];
