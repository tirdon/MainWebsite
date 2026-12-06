# Family kit

One registry of every site and framework, and a small module that draws it into any page. The main site, the companion sites and each framework's site all load it, so their navigation bars, "related sites" lists and cards stay in step.

Served from the main site at `https://thiradonius.web.app/family/`:

| File | What it is |
| --- | --- |
| `registry.js` | The list of sites and frameworks. **The only file to edit when one is added.** |
| `family.js` | Fills marked-up containers on a page from the registry. |
| `family.css` | The house style: palette, type, navigation bar, cards, footer. For new sites. |
| `template.html` | A starter page for a new site, already wired to the kit. |
| `logo.png` | The avatar used in every navigation bar. |

`firebase.json` serves this folder with `Access-Control-Allow-Origin: *` and `Cross-Origin-Resource-Policy: cross-origin`, so the GitHub Pages sites can load it, including the cross-origin isolated ones (Physics Problems and Physica need isolation for threaded WebAssembly). The kit is cached for five minutes.

## Add a site or a framework

1. Add an entry to `registry.js` (fields are described at the top of the file). Use `kind: "site"` for a companion site and `kind: "framework"` for a library with its own site. Order in the file is the order on every page.
2. Merge to `main` in this repository. The Firebase workflow deploys the main site, and within a few minutes the new entry appears in every site's navigation and footer and on the main site's **Sites** section (sites and frameworks are listed separately there).
3. For the new site itself, copy `template.html` into its repository as `index.html`, set `data-family-site` to the new id and fill in the placeholders. Add a GitHub Pages workflow (copy `.github/workflows/pages.yml` from PhysicsTutorials) and turn Pages on under **Settings → Pages → Source: GitHub Actions**.

Nothing else needs editing: the other sites read the registry when they load.

## How a page calls the kit

Load the module (and, for a new site, the stylesheet):

```html
<link rel="stylesheet" href="https://thiradonius.web.app/family/family.css" crossorigin="anonymous">
<script type="module" src="https://thiradonius.web.app/family/family.js"></script>
```

Mark a container with `data-family-render` and give it a `<template>`. The kit clones the template for each registry entry and fills the elements that carry `data-family-*` attributes. Anything else inside the container is a fallback that shows until the kit runs, so links still work if the kit cannot be reached.

```html
<ul class="family-links" data-family-render data-family-current-href="./">
  <template><li><a data-family-href="url" data-family-text="nav"></a></li></template>
  <li><a href="https://thiradonius.web.app/#sites">All sites</a></li>   <!-- fallback -->
</ul>
```

| Attribute | On | Effect |
| --- | --- | --- |
| `data-family-render` | container | Render this container. |
| `data-family-kinds="site framework"` | container | Which kinds to list (default both). |
| `data-family-exclude="current …"` | container | Ids to leave out; `current` is the page's own site. |
| `data-family-home` | container | Also list the main site, first. |
| `data-family-current-href="./"` | container | Link to use for the page's own site (the default is its published URL). |
| `data-family-keep` | child of a container | Not a fallback: stays when the list renders, ahead of the entries (a footer's source link). |
| `data-family-text="field"` | template element | Set the text. `nav` adds a short label for phones (`<span class="nav-long">`). |
| `data-family-href="field"` | template element | Set `href`. The current site's link also gets `aria-current="page"`. |
| `data-family-attr="id:anchor; aria-labelledby:anchor"` | template element | Set attributes from fields. |
| `data-family-tags` | template element | Clone its first child once per tag. |
| `data-family-if="field"` | template element | Keep the element only if the field has a value. |

Fields are the registry's, plus `anchor` (`family-<id>`, for ids) and `numeral` (I, II, III … in list order). A page names its own site with `<html data-family-site="id">`; without it the kit matches the page's URL against the registry.

After filling a container the kit dispatches a bubbling `familyrender` event on it, so a page script can set up the new elements, for example a scroll-reveal observer:

```js
document.addEventListener("familyrender", (event) =>
  event.target.querySelectorAll(".reveal").forEach((card) => observer.observe(card)));
```

Buttons with `data-family-theme-toggle` switch between light and dark the way every site does (`html[data-theme]`, stored in `localStorage` under `theme`). The kit also exports `entries`, `home`, `select()`, `render()` and `renderAll()` for pages that build something custom.

## House style

**Look.** Paper background (`#f1ede4`) with terracotta (`#b85a3e`), sage (`#2c5f4b`) and ochre (`#b5862a`) accents; the dark theme swaps in near-black (`#0d0d10`) with lighter versions of the same accents. Headings are Computer Modern Serif, body text is Inter or the system sans-serif, code is a monospace. Corners are generous (16–20 px on cards), shadows are soft, and every page has a light and a dark theme.

**Layout.** Each page has the same frame, top to bottom:

1. the sticky family bar: avatar and name on the left (links to the main site), the sites in the middle, the theme toggle on the right;
2. an uppercase **eyebrow** naming the category;
3. the **title** with a Latin name in italics after it, in brackets: *Physics Simulations (Simulationes Physicae)*;
4. a **lede** of one or two sentences;
5. **actions**: one filled button for the main thing to do, then text links, with ↗ on links that leave the site;
6. the content, usually a gallery of cards: art, eyebrow, title, one-sentence description, tags;
7. the footer: "*Site* by Thiradon Mueangmo · released into the public domain", then links to the other sites.

**Tone.** Plain and specific. Say what the reader can do ("Drag the bob to set the angle"), not how good something is. Second person, present tense, sentence-case headings, short paragraphs. Name the method behind each result (RK4, velocity Verlet, Metropolis) and show the equation where there is one. Use proper typography: curly quotes and apostrophes, en dashes for ranges and pairs, × for multiplication, real minus signs in maths.
