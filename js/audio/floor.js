// FREESOUNDS: what is under the hero's feet: 'Grass', 'Wood', 'Stone', 'Sand' or 'Path'. Asked once for every step, never per frame.
// A land says it by itself with what it is painted from: caves, bridges, stairs, terraces, roads, sand. Other places: FLOORS in js/data/freeSounds.js.
// A house may say `floor: 'Stone'` (land.houses), else it is wood.
import { FLOORS as F } from '../data/freeSounds.js';
import { inPoly, onWay } from '../land/heights.js';

export async function createFloor({ G, ZONE }) {
  const land = ZONE.land?.land, H = ZONE.land?.H, island = ZONE.id === 'startIsland' ? await import('../island/shape.js') : null;
  const paved = (ZONE.pieces || []).filter(p => /Cobblestone|Paving|Plaza/i.test(p.type || ''));          // Applebell's streets
  const skin = (s, none) => { const style = land.skins?.[s]?.style; return style ? F.styles[style] || (/grass|vines|farm|heath/.test(style) ? 'Grass' : 'Stone') : none; };
  function onLand(x, z) {
    const me = G.vale?.lift?.hero, b = H?.bridgeAt?.(x, z);
    if (b && !me?.under && b.strip(x, z)) return F.bridges[b.id] || 'Wood';
    if (me?.under && !b) return 'Stone';          // the inside of a hill
    const [x0, z0, x1, z1] = land.bounds; if (x < x0 - 20 || z < z0 - 20 || x > x1 + 20 || z > z1 + 20) return 'Wood';          // the rooms of a land stand far away from it (js/land/spaces.js)
    for (const s of land.stairs || []) if (onWay(s, x, z)) return skin(s.skin, 'Stone');
    for (const r of land.roads || []) if (r.over && onWay(r, x, z)) return skin(r.skin, 'Path');
    let top = null; for (const t of land.terraces || []) if ((!top || t.h >= top.h) && inPoly(x, z, t.poly)) top = t; if (top) return skin(top.skin, 'Stone');
    for (const r of land.roads || []) if (onWay(r, x, z)) return skin(r.skin, 'Path');
    if (land.shore && land.shore(x, z) < .8) return 'Sand';
    return F.paints[land.paintAt?.(x, z)] || 'Grass';
  }
  return (x, z) => {
    const house = G.open?.indoors?.here; if (house) return house.floor || 'Wood';
    if (F.zones[ZONE.id]) return F.zones[ZONE.id];
    if (land) return onLand(x, z);
    if (island) return island.onDock(x, z) ? 'Wood' : island.look('path', x, z) > .5 ? 'Path' : island.look('lawn', x, z) > 0 || island.sandy(x, z) < .3 ? 'Grass' : 'Sand';
    if (paved.length) return paved.some(p => Math.abs(p.x - x) < 1.5 && Math.abs(p.z - z) < 1.5) ? 'Stone' : 'Grass';
    return 'Grass';
  };
}
