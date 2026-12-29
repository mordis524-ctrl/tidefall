// WARDROBE SCREEN (Pause -> Wardrobe, any zone): dye per zone (main, trim, metal) and one aura. The hero stands
// beside the panel on the hero stage and changes live. UI only: renderWardrobe draws into the panel and reports
// picks through act(kind, ...); the game applies them with js/looks/heroLooks.js setDye / setAura.
//   renderWardrobe(box, hero, act)   act('dye', zone, dyeId | null) · act('aura', auraId | null)
// The Back button is in index.html (#wrBack, handled by js/menus.js).
import { DYES, DYE_ZONES } from '../data/dyes.js';
import { MODELS } from '../models.js';
import { AURAS } from '../data/auras.js';
import { formOf } from '../data/classLines.js';
import { ownedDyes, ownedAuras } from './heroLooks.js';
import { icon } from '../ui/icons.js';   // ICONS: the 'model colors' swatch glyph

const swatch = (cls, title) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.title = title; b.setAttribute('aria-label', title); return b; };

export function renderWardrobe(box, h, act) {
  const w = h.cosmetics.wardrobe;
  box.innerHTML = `<h2>Wardrobe</h2><p class="wrHint"></p><h3>Dye</h3><div class="zones"></div><h3>Aura</h3><div class="auras"></div>`;
  box.querySelector('.wrHint').textContent = `${formOf(h).title}: dye recolors your outfit and keeps its light and shade. Skin, face and hair never change.`;
  const zones = box.querySelector('.zones'), dyes = ownedDyes(h);
  for (const z of DYE_ZONES) {
    if (z.only && !MODELS[formOf(h).model]?.[z.only]) continue;
    const row = document.createElement('div'); row.className = 'wrZone';
    row.innerHTML = `<div><b>${z.name}</b><small>${z.hint}</small></div><div class="sw"></div>`;
    const sw = row.querySelector('.sw');
    const pick = (b, id) => { b.classList.toggle('on', (w.dye[z.id] || null) === id); b.onclick = () => act('dye', z.id, id); sw.append(b); };
    const nat = swatch('natural', 'Model colors'); nat.innerHTML = icon('none'); pick(nat, null);
    for (const id of dyes) {
      const d = DYES[id], b = swatch(d.tier === 'rare' ? 'rare' : '', d.name + (d.finish ? ' (' + d.finish + ')' : ''));
      b.style.background = d.hex2 ? `linear-gradient(135deg,${d.hex},${d.hex2})` : d.hex; pick(b, id);
    }
    zones.append(row);
  }
  const auras = box.querySelector('.auras');
  const tile = (id, name, blurb, color) => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'aura' + (id ? '' : ' none') + ((w.aura || null) === id ? ' on' : '');
    b.innerHTML = '<i></i><span></span><small></small>';
    if (color) b.style.setProperty('--c', color);
    b.querySelector('span').textContent = name; b.querySelector('small').textContent = blurb;
    b.onclick = () => act('aura', id); auras.append(b);
  };
  tile(null, 'None', 'No aura.', null);
  for (const id of ownedAuras(h)) tile(id, AURAS[id].name, AURAS[id].blurb, AURAS[id].color);
}
