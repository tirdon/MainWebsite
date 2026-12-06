// Site entry point: shared services are initialized once through ES imports.
// The family kit runs first: it builds the Sites cards from family/registry.js
// before site.js attaches reveals and gestures to every card.
import "../../family/family.js";
import "./ui/theme.js";
import "./ui/site.js";
import "./ui/cv.js";
import "./backgrounds/mountain/renderer.js";
import "./backgrounds/game-of-life.js";
import "./simulations/physics/index.js";
import "./simulations/complex-systems.js";
