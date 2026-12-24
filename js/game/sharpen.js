// SHARPNESS THAT ADJUSTS ITSELF (switch `autoSharp`): measures the pictures and tells the drawing how many dots to work out.
// Rules js/graphics/autoSharp.js, numbers js/data/sharpness.js. A boss's entrance, a menu or a hidden tab never changes it.
import { NEW } from '../data/newLooks.js';
import { menuOpen } from '../menus.js';
import { createAutoSharp } from '../graphics/autoSharp.js';
import { G, bossScene, composer } from './index.js';

const auto = createAutoSharp(); let last = 0;
export function updateSharpness() {
  if (!NEW.autoSharp) return;
  const now = performance.now(), ms = now - last; last = now;
  if (!G.warm || document.hidden) return;
  if (auto.frame(ms, now / 1000, G.running && !G.film && !bossScene.active && !menuOpen())) composer.share(auto.share);
}
globalThis.tfSharp = { get share() { return auto.share; }, get dots() { return composer.dots; }, set: k => composer.share(k) };   // for automated checks and the FPS meter
