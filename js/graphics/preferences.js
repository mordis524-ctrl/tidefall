// GRAPHICS: machine preferences stay outside hero saves.
const key = 'tf_graphics';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const graphics = { high:true, reduceShake:reduced, reduceFlash:reduced };
try {
  const saved = JSON.parse(localStorage.getItem(key));
  for (const k of Object.keys(graphics)) if (typeof saved?.[k] === 'boolean') graphics[k] = saved[k];
} catch { /* storage may be disabled */ }
export function toggleGraphics(k) {
  graphics[k] = !graphics[k];
  try { localStorage.setItem(key, JSON.stringify(graphics)); } catch { /* session only */ }
}

// High / Low is a row in Settings (js/graphics/settingsRow.js), not a key.
const keys = { j:'reduceShake', h:'reduceFlash' };
export function graphicsKey(event, toast) {
  const k = keys[event.key.toLowerCase()];
  if (!k || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  toggleGraphics(k);
  toast((k === 'reduceShake' ? 'Reduced shake' : 'Reduced flashes') + (graphics[k] ? ' on' : ' off'));
}
