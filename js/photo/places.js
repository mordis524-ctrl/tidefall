// WHERE THE JUMP LIST GOES: the written places of js/data/photo.js, and every camp and boss this land has, found in the land's own data. New camps and bosses show up by themselves.
//   findPlaces({ zone, land, O, enemies, rooms, region })   -> [{ kind: 'sights' | 'bosses' | 'camps', name, go() -> { from: [x, y, z], to: [x, y, z], under } }]      true heights
import { PLACES, ROOM_BOSSES } from '../data/photo.js';
import { ENEMIES } from '../data/enemies.js';

const many = (n, name) => n === 1 ? name : n + ' ' + (/s$/.test(name) ? name : /(ch|sh|x)$/.test(name) ? name + 'es' : /[^aeiou]y$/.test(name) ? name.slice(0, -1) + 'ies' : name + 's');
export const campName = foes => { const c = new Map(); for (const f of foes) c.set(f, (c.get(f) || 0) + 1); return [...c].map(([f, n]) => many(n, ENEMIES[f]?.name || f)).join(', '); };

export function findPlaces({ zone, land, O, enemies, giants, orren, rooms, region, kinds, view }) {
  const H = O.H, out = [], ground = (x, z, under) => H.heightAt(x, z, !!under);
  // the best spot to look at something from: as far as asked, where nothing stands in between
  function facing(x, z, far, high, aim) {
    const y = ground(x, z) + aim; let best = null, most = -1;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + .4, X = x + Math.sin(a) * far, Z = z + Math.cos(a) * far, Y = Math.max(ground(X, Z) + 1.5, y - aim + high); let free = 0;
      for (let k = 1; k <= 20; k++) { const q = k / 20, h = O.height(x + (X - x) * q, z + (Z - z) * q, y + (Y - y) * q); if (h + .5 > y + (Y - y) * q) break; free = k; }
      const trees = (land.plants || []).filter(p => Math.hypot(p.x - (x + X) / 2, p.z - (z + Z) / 2) < far * .6).length, score = free - Math.min(8, trees) * .7 - Math.abs(Y - (y - aim + high)) * .3; if (score > most) { most = score; best = [X, Y, Z]; }
    }
    return { from: best, to: [x, y, z] };
  }
  const P = PLACES[zone];
  for (const s of P?.sights || []) out.push({ kind: 'sights', name: s.name, go: () => ({ from: [s.at[0], s.true ? s.at[1] : ground(s.at[0], s.at[2], s.under) + s.at[1], s.at[2]], to: [s.to[0], s.true ? s.to[1] : ground(s.to[0], s.to[2], s.under) + s.to[1], s.to[2]], under: s.under }) });
  // `spots`: the land's own places too, from a few steps back, as far as nothing is in the way
  if (P?.spots && land.spots) for (const s of land.spots) if (s.name && !s.under) { const a = (s.look ?? 0) * Math.PI / 180, [x, z] = s.at; out.push({ kind: 'sights', name: s.name, go: () => { const y = ground(x, z) + 1.8; let d = 0; while (d < 11 && O.height(x - Math.sin(a) * (d + 1), z + Math.cos(a) * (d + 1), y + d * .28) < y + d * .28 - .4) d += .5; return { from: [x - Math.sin(a) * d, y + d * .25, z + Math.cos(a) * d], to: [x + Math.sin(a) * 6, y + .8, z - Math.cos(a) * 6] }; } }); }
  for (const r of rooms || []) { const [x, z] = r.def.at, go = () => { const deep = Math.min(r.def.r[1] * .7, 15), y = r.y + Math.min(7, (r.def.roof || 9) * .5); return view?.(r) || { from: [x, y, z + deep], to: [x, r.y + 2, z - 8] }; }; const foes = !ROOM_BOSSES[r.def.id] && kinds?.(r); out.push({ kind: ROOM_BOSSES[r.def.id] ? 'bosses' : foes ? 'camps' : 'sights', name: ROOM_BOSSES[r.def.id] || r.def.name + (foes ? ': ' + foes : ''), go }); }
  // bosses: where he is right now, if he walks around
  const boss = (name, at, tall = 5) => out.push({ kind: 'bosses', name, go: () => { const e = enemies.find(e => !e.dead && e.def?.name === name), [x, z] = e ? [e.g.position.x, e.g.position.z] : typeof at === 'function' ? at() : at; return facing(x, z, tall * 2.1 + 5, tall * .7 + 1, tall * .5); } });
  for (const b of land.bosses || []) boss(b.name, b.at, b.r ? b.r * .36 : 6);
  for (const g of giants || []) boss(g.name, g.at, g.grow ? 15 : 7);
  if (orren) boss(orren.name, orren.at, 7);
  for (const c of land.camps || []) if (c.foes.every(f => ENEMIES[f])) out.push({ kind: 'camps', name: (c.name || region?.(...c.at)?.name || 'Camp') + ': ' + campName(c.foes), go: () => facing(c.at[0], c.at[1], 9.5, 3.4, .9) });
  return out;
}
