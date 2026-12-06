// The family registry: every site and framework, in the order they appear.
//
// This is the one place to edit when a site or framework is added, renamed or
// retired. Every page that loads family.js — the main site, the companion
// sites and the frameworks' own sites — draws its navigation, its
// "related sites" lists and its cards from this file, so a new entry shows up
// everywhere after the main site is redeployed.
//
// Fields
//   id        stable identifier; a page names itself with <html data-family-site="id">
//   kind      "site" or "framework" (the main site is `home`, below)
//   name      full name, used on cards and in lists
//   nav       label in the navigation bar (defaults to name)
//   navShort  optional shorter label for phones; must be the start of `nav`
//   url       published address, ending in "/"
//   repo      source repository
//   eyebrow   short category label shown above the name
//   summary   one or two sentences on what a visitor can do there
//   tags      a few technologies or methods
//   icon      an emoji, for sites whose cards use one

export const owner = {
  name: "Thiradon Mueangmo",
  github: "https://github.com/tirdon",
  logo: "https://thiradonius.web.app/family/logo.png",
};

export const home = {
  id: "home",
  kind: "home",
  name: "Main Website",
  nav: "Home",
  url: "https://thiradonius.web.app/",
  repo: "https://github.com/tirdon/MainWebsite",
  eyebrow: "CV and research",
  summary: "CV, research, education and projects, with live physics simulations in the background.",
  tags: ["JavaScript", "WebGPU", "Firebase"],
  icon: "🏛️",
};

export const entries = [
  {
    id: "swift-portfolio",
    kind: "site",
    name: "Swift Portfolio",
    nav: "Swift Portfolio",
    navShort: "Swift",
    url: "https://tirdon.github.io/SwiftPortfolio/",
    repo: "https://github.com/tirdon/SwiftPortfolio",
    eyebrow: "Swift across every layer",
    summary: "Embedded firmware, server-side Swift with Hummingbird, and Swift compiled to WebAssembly: the Swift side of my work.",
    tags: ["Swift 6.2", "Hummingbird", "SwiftWasm"],
    icon: "🚀",
  },
  {
    id: "physics-problems",
    kind: "site",
    name: "Physics Problems",
    nav: "Problems",
    url: "https://tirdon.github.io/PhysicsProblems/",
    repo: "https://github.com/tirdon/PhysicsProblems",
    eyebrow: "Worked problems, animated",
    summary: "Textbook problems solved step by step and animated in Swift compiled to WebAssembly, drawn with WebGPU, with a timeline you can scrub.",
    tags: ["Swift•WebAssembly", "WebGPU", "ECS"],
    icon: "📐",
  },
  {
    id: "physics-simulations",
    kind: "site",
    name: "Physics Simulations",
    nav: "Simulations",
    url: "https://tirdon.github.io/PhysicsSimulations/",
    repo: "https://github.com/tirdon/PhysicsSimulations",
    eyebrow: "Interactive physics",
    summary: "Pendulums, orbits, waves, gases, and spins you can adjust while they run, each shown with its equations and the numerical method behind it.",
    tags: ["JavaScript•Canvas", "RK4", "Monte Carlo"],
    icon: "🌀",
  },
  {
    id: "physics-tutorials",
    kind: "site",
    name: "Physics Tutorials",
    nav: "Tutorials",
    url: "https://tirdon.github.io/PhysicsTutorials/",
    repo: "https://github.com/tirdon/PhysicsTutorials",
    eyebrow: "Learn by computing",
    summary: "Short tutorials on the methods behind the simulations, from Euler’s method to the Metropolis algorithm, with live figures beside the derivations.",
    tags: ["Numerical methods", "Interactive figures"],
    icon: "📖",
  },
  {
    id: "physica",
    kind: "framework",
    name: "Physica",
    nav: "Physica",
    url: "https://tirdon.github.io/Physica/",
    repo: "https://github.com/tirdon/Physica",
    eyebrow: "Maths animation framework",
    summary: "A Swift framework for scripted maths animation in the spirit of Manim: an entity–component system, a scrubbable timeline and scroll-driven stories, drawn with WebGPU.",
    tags: ["Swift•WebAssembly", "WebGPU", "ECS"],
    icon: "🎬",
  },
];
