// THE LIGHTS THAT SHOW THE WAY in the small demo (KEEPDEMO): a few small flames over the floor, always between him and the next room he needs. In a fight they go out.
// They hang on the building's own group at their true height (js/zones/maps/newKeep.js). Built once behind the loading screen. Numbers: LIGHTS in js/data/keepDemo.js.
import * as THREE from 'three';
import { glowTex } from '../core.js';
import { LIGHTS as N } from '../data/keepDemo.js';

const hyp = Math.hypot;
export function createLights({ deep, layout: L, passable }) {
  const root = new THREE.Group(); root.name = 'keepLights'; root.userData.deep = 'all'; root.userData.painted = root.userData.ol = true;
  // a drop of fire that is a real body, or nobody sees it on bright stone, and a soft glow around it
  const drop = new THREE.SphereGeometry(1, 14, 12), q = drop.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y > 0) { const k = 1 - .78 * y * y; q.setXYZ(i, q.getX(i) * k, y * 1.9, q.getZ(i) * k); } }
  const fire = new THREE.MeshBasicMaterial({ color: new THREE.Color(N.color).multiplyScalar(1.5), fog: false }), heart = new THREE.MeshBasicMaterial({ color: new THREE.Color(N.core).multiplyScalar(1.6), fog: false, depthTest: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -60, polygonOffsetUnits: -60 });
  const all = Array.from({ length: N.count }, (_, i) => { const g = new THREE.Group(), a = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: N.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), c = new THREE.Mesh(drop, fire), b = new THREE.Mesh(drop, heart); a.scale.setScalar(N.glow); c.scale.setScalar(N.size); b.scale.setScalar(N.size * .55); b.position.y = -N.size * .2; g.add(a, c, b); for (const o of [g, a, b, c]) { o.userData.painted = o.userData.ol = true; o.castShadow = o.receiveShadow = false; } g.position.y = -60; root.add(g); return { g, a, k: 0, i, at: null }; });
  deep.root.add(root);
  // every room as a knot, every open way between two as a line of points [x, z, height]
  const center = r => [r.c[0], r.c[1], r.y];
  function route(to) {          // from where he stands to room `to`, through ways he may walk
    const here = L.pathAt(...pos) , from = here ? null : L.roomAt(...pos)?.i, seen = new Map(), q = [], ways = L.paths.filter(p => !p.secret && !p.def.side && (passable(p) || p.to === to && (p.def.opens === 'press' || p.def.opens === 'final')));
    const line = (p, back) => back ? [...p.line].reverse() : p.line;
    if (here) { for (const [i, back] of [[here.to, false], [here.from, true]]) { seen.set(i, { prev: -1, pts: cut(line(here, back)) }); q.push(i); } } else if (from === undefined || from === null) return null; else { seen.set(from, { prev: -1, pts: [[pos[0], pos[1], L.me.y]] }); q.push(from); }
    while (q.length) { const i = q.shift(); if (i === to) break; for (const p of ways) for (const [a, b, back] of [[p.from, p.to, false], [p.to, p.from, true]]) if (a === i && !seen.has(b)) { seen.set(b, { prev: i, pts: line(p, back) }); q.push(b); } }
    if (!seen.has(to)) return null; const parts = []; for (let i = to; i !== -1; i = seen.get(i).prev) parts.unshift(seen.get(i).pts); return [...parts.flat(), center(L.rooms[to])];
  }
  const cut = P => { let best = 0, d = 1e9; P.forEach((p, i) => { const q = hyp(p[0] - pos[0], p[1] - pos[1]) + Math.abs(p[2] - L.me.y); if (q < d) { d = q; best = i; } }); return P.slice(best); };          // the rest of the way he is on
  let pos = [0, 0], spots = [], wait = 0, t = 0;
  return {
    root, get spots() { return spots; },
    update(dt, hero, to) {          // to = the number of the room, or -1 = none
      t += dt; pos = [hero.x, hero.z];
      if ((wait -= dt) <= 0) { wait = .4; spots = []; const P = to >= 0 && !L.me.air ? route(to) : null;
        if (P) { let s = 0, next = N.from; for (let i = 1; i < P.length && spots.length < N.count && s < N.to; i++) { const a = P[i - 1], b = P[i], l = hyp(b[0] - a[0], b[1] - a[1]); while (l > 1e-4 && s + l >= next && spots.length < N.count) { const k = (next - s) / l; spots.push(a.map((v, j) => v + (b[j] - v) * k)); next += N.every; } s += l; } } else if (to >= 0 && L.me.air) wait = .1; }
      // a light that burns stays where it is as long as the way still runs there, so they don't jump along with him
      const free = [...spots]; for (const l of all) if (l.at) { const j = free.findIndex(p => hyp(p[0] - l.at[0], p[1] - l.at[1]) < N.every * .6 && Math.abs(p[2] - l.at[2]) < 2); if (j >= 0) { free.splice(j, 1); l.stay = true; } else l.stay = false; } else l.stay = false;
      for (const l of all) { const on = l.stay; l.k = Math.max(0, Math.min(1, l.k + (on ? dt * 2.2 : -dt * 2.6))); if (!on && l.k <= 0) { l.at = free.shift() || null; if (l.at) l.stay = true; }
        l.g.visible = l.k > 0 || !!l.at; if (!l.at) continue; const w = .86 + .14 * Math.sin(t * 7 + l.i * 2.1) * Math.sin(t * 3.1 + l.i); l.g.position.set(l.at[0], l.at[2] + N.up + .09 * Math.sin(t * 1.7 + l.i * 1.3), l.at[1]); l.a.material.opacity = .55 * l.k * w; l.g.scale.set(Math.max(.01, l.k), Math.max(.01, l.k) * (.9 + .2 * w), Math.max(.01, l.k)); }
    },
  };
}
