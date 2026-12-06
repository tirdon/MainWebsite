// Family kit: draws the shared navigation, related-site lists and cards from
// registry.js into any page that loads this module.
//
//   <script type="module" src="https://thiradonius.web.app/family/family.js"></script>
//
// A page marks a container with data-family-render and puts a <template> in it.
// The kit clones the template once per registry entry and fills the elements
// that carry data-family-* attributes. Anything else in the container is a
// fallback: it shows until the kit runs and is then replaced, so a page still
// has working links if this file cannot be reached. A child marked
// data-family-keep is not a fallback: it stays, and the entries follow it.
//
// Container attributes
//   data-family-render                 render this container
//   data-family-kinds="site framework" which kinds to list (default: both)
//   data-family-exclude="current …"    ids to leave out; "current" is this page's site
//   data-family-home                   also list the main site, first
//   data-family-current-href="./"      link to use for this page's own site
//
// Template attributes (on any element inside the <template>)
//   data-family-text="field"   set the text; "nav" adds a short label for phones
//   data-family-href="field"   set href; the current site's link gets aria-current="page"
//   data-family-attr="name:field; name:field"   set attributes
//   data-family-tags           clone the first child once per tag
//   data-family-if="field"     keep the element only when the field has a value
//
// Fields are the registry's (id, name, nav, url, repo, eyebrow, summary, icon …)
// plus `anchor` (an id-safe "family-<id>") and `numeral` (I, II, III … in list order).
//
// After filling a container the kit dispatches a bubbling "familyrender" event
// on it, so a page script can hook up the new elements (scroll reveals and so on).
//
// Optional: buttons with data-family-theme-toggle switch light/dark the same
// way as the other sites (html[data-theme], localStorage "theme").
import { owner, home, entries } from "./registry.js";

export { owner, home, entries };

const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n) => ROMAN.reduce((out, [value, glyph]) => {
  while (n >= value) { out += glyph; n -= value; }
  return out;
}, "");

/** The id of the site this page belongs to: <html data-family-site>, else the URL. */
export function currentSite() {
  const declared = document.documentElement.dataset.familySite;
  if (declared) return declared;
  return [home, ...entries].find((entry) => location.href.startsWith(entry.url))?.id ?? null;
}

/** Registry entries filtered by kind, with optional exclusions and the main site. */
export function select({ kinds = ["site", "framework"], exclude = [], includeHome = false } = {}) {
  const chosen = entries.filter((entry) => kinds.includes(entry.kind) && !exclude.includes(entry.id));
  return includeHome && !exclude.includes(home.id) ? [home, ...chosen] : chosen;
}

function field(entry, name, index) {
  if (name === "anchor") return `family-${entry.id}`;
  if (name === "numeral") return roman(index + 1);
  if (name === "nav") return entry.nav ?? entry.name;
  const value = entry[name];
  return Array.isArray(value) ? value.join(", ") : value ?? "";
}

function setNavLabel(element, entry) {
  const label = entry.nav ?? entry.name;
  const short = entry.navShort;
  if (!short || !label.startsWith(short) || label.length === short.length) {
    element.textContent = label;
    return;
  }
  const rest = document.createElement("span");
  rest.className = "nav-long";
  rest.textContent = label.slice(short.length);
  element.replaceChildren(short, rest);
}

function fill(fragment, entry, index, context) {
  const all = (attribute) => fragment.querySelectorAll(`[${attribute}]`);
  for (const element of all("data-family-if")) {
    if (!field(entry, element.dataset.familyIf, index)) element.remove();
  }
  for (const element of all("data-family-text")) {
    const name = element.dataset.familyText;
    if (name === "nav") setNavLabel(element, entry);
    else element.textContent = field(entry, name, index);
  }
  for (const element of all("data-family-href")) {
    const name = element.dataset.familyHref;
    const isCurrent = name === "url" && entry.id === context.current;
    element.setAttribute("href", isCurrent && context.currentHref ? context.currentHref : field(entry, name, index));
    if (isCurrent) element.setAttribute("aria-current", "page");
  }
  for (const element of all("data-family-attr")) {
    for (const pair of element.dataset.familyAttr.split(";")) {
      const [attribute, name] = pair.split(":").map((part) => part.trim());
      if (attribute && name) element.setAttribute(attribute, field(entry, name, index));
    }
  }
  for (const element of all("data-family-tags")) {
    const prototype = element.firstElementChild;
    if (!prototype) continue;
    element.replaceChildren(...(entry.tags ?? []).map((tag) => {
      const copy = prototype.cloneNode(true);
      copy.textContent = tag;
      return copy;
    }));
  }
}

// Keep the current site's link visible in a navigation row that scrolls sideways.
function revealCurrent(container) {
  const link = container.querySelector('[aria-current="page"]');
  if (!link || container.scrollWidth <= container.clientWidth) return;
  const box = container.getBoundingClientRect();
  const target = link.getBoundingClientRect();
  container.scrollLeft += target.left - box.left - (box.width - target.width) / 2;
}

// Mark the ends of a sideways-scrolling navigation row that have more links past
// them (data-family-fade="start end"), so the stylesheet can fade just those ends.
function watchOverflow(container) {
  const update = () => {
    const max = container.scrollWidth - container.clientWidth;
    const ends = [];
    if (container.scrollLeft > 1) ends.push("start");
    if (container.scrollLeft < max - 1) ends.push("end");
    if (ends.length) container.dataset.familyFade = ends.join(" ");
    else delete container.dataset.familyFade;
  };
  let observer = observers.get(container);
  if (!observers.has(container)) {
    container.addEventListener("scroll", update, { passive: true });
    observer = "ResizeObserver" in window ? new ResizeObserver(update) : null;
    observers.set(container, observer);
  }
  // The links as well as the row: a web font that arrives late changes their
  // widths, and so whether the row overflows, without resizing the row itself.
  if (observer) {
    observer.disconnect();
    for (const element of [container, ...container.children]) observer.observe(element);
  }
  update();
}
const observers = new WeakMap();

/** Fill one container from the registry. */
export function render(container, current = currentSite()) {
  const template = container.querySelector(":scope > template");
  if (!template) return;
  const words = (value) => (value || "").split(/\s+/).filter(Boolean);
  const kinds = words(container.dataset.familyKinds || "site framework");
  const exclude = words(container.dataset.familyExclude).map((id) => (id === "current" ? current : id));
  const chosen = select({ kinds, exclude, includeHome: "familyHome" in container.dataset });
  const context = { current, currentHref: container.dataset.familyCurrentHref };

  const items = chosen.map((entry, index) => {
    const fragment = template.content.cloneNode(true);
    fill(fragment, entry, index, context);
    return fragment;
  });
  for (const node of [...container.childNodes]) {
    if (node !== template && !node.hasAttribute?.("data-family-keep")) node.remove();
  }
  container.append(...items);
  container.toggleAttribute("data-family-empty", chosen.length === 0);
  container.setAttribute("data-family-rendered", "");
  revealCurrent(container);
  if (container.closest("nav")) watchOverflow(container);
  container.dispatchEvent(new CustomEvent("familyrender", { bubbles: true, detail: { entries: chosen } }));
}

/** Fill every container on the page. Runs once when this module loads. */
export function renderAll(root = document) {
  const current = currentSite();
  root.querySelectorAll("[data-family-render]").forEach((container) => render(container, current));
}

function wireThemeToggles() {
  const root = document.documentElement;
  const toggles = document.querySelectorAll("[data-family-theme-toggle]");
  const sync = () => toggles.forEach((toggle) =>
    toggle.setAttribute("aria-pressed", String(root.dataset.theme === "dark")));
  toggles.forEach((toggle) => toggle.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    sync();
    document.dispatchEvent(new CustomEvent("familythemechange", { detail: root.dataset.theme }));
  }));
  sync();
}

renderAll();
wireThemeToggles();
document.documentElement.classList.add("family-ready");
