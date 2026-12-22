// GRAPHICS: the High / Low choice in Settings. The value itself is js/graphics/preferences.js (saved per machine; the game reads it live).
import { graphics, toggleGraphics } from './preferences.js';

export function initGraphicsRow() {
  const row = document.getElementById('gfxMode');
  const mark = () => { for (const b of row.children) b.setAttribute('aria-pressed', (b.dataset.high === '1') === graphics.high); };
  row.replaceChildren(...[['1', 'High'], ['0', 'Low']].map(([high, text]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.high = high; b.textContent = text;
    b.addEventListener('click', () => { if ((high === '1') !== graphics.high) toggleGraphics('high'); mark(); });
    return b;
  }));
  mark();
}
