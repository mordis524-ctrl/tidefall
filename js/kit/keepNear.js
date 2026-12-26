// THE NEW KEEP FROM INSIDE (switch `openKeep`): what nobody ever saw from the high camera. Walls that are as high on every side and end in a crown, arches over
// the doorways, ribs over the chapel, beams over the drying room, a frame the eleven ropes really hang from, a colonnade in the last hall, vaults over the two
// secret rooms, and fire bowls on the lamp posts that shine to every side. Numbers: NEAR in js/data/keepArt.js.
// Cheap on purpose: stone goes into the one wall mesh of js/kit/keepArt.js (`stoneWork`), wood and metal into the shared batches (`keepNear`). One new drawing: the light of all lamps.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glowTex } from '../core.js';
import { NEAR } from '../data/keepArt.js';
import { NEW } from '../data/newLooks.js';
import { part } from './pieces.js';

export const near = !!NEW.openKeep;
// a window of the chapel may not stand in a doorway: from up there nobody saw that two of them did
export const inDoor = (L, id, x, z, wide) => near && doors(L).some(({ r, p, q }) => r.id === id && Math.hypot(q.x - x, q.z - z) < p.w / 2 + wide);
// how high the wall of a room is here. (x, z) = where: a ruin's crown goes up and down, a vaulted room is even
export function wallHigh(id, x, z) { const H = near && NEAR.walls[id]; if (!H) return 0; if (NEAR.vault[id]) return H; const a = Math.sin(x * .83 + z * .61) * .6 + Math.sin(x * 2.1 - z * 1.7) * .4; return H * (1 + NEAR.ragged * a); }
const doors = L => L.paths.flatMap(p => [[p.from, p.sa, 1], [p.to, p.sb, -1]].filter(([i]) => NEAR.walls[L.rooms[i].id] >= NEAR.arch.from).map(([i, s, e]) => ({ r: L.rooms[i], p, q: p.at(s), e })));

// stone: v(x, y, z, u, row, k, light) makes a corner, quad(a, b, c, d) a face. row 'wall' = its courses, k from the top (0) down (1) over `MAX` meters
export function stoneWork(ctx, L, { v, quad, MAX, METERS }) {
  if (!near) return; const A = NEAR.arch, clampK = k => Math.max(0, Math.min(1, k));
  // ---- an arch of stone over every doorway of a high room, with a pier on both sides ----
  for (const { r, p, q, e } of doors(L)) {
    const H = NEAR.walls[r.id] * (NEAR.vault[r.id] ? 1 : .98), y = r.y, ux = q.ux * e, uz = q.uz * e, nx = -uz, nz = ux, half = p.w / 2 + .1, X = q.x + ux * .32, Z = q.z + uz * .32, apex = Math.min(A.apex, H - .5), spring = Math.min(A.spring, apex - .7), T2 = A.deep / 2;
    const at = (s, h, d, row = 'wall', light = 1, k = clampK((H - h) / MAX)) => v(X + nx * s + ux * d, y + h, Z + nz * s + uz * d, s / METERS, row, k, light), N = 12, low = t => spring + (apex - spring) * (1 - Math.abs(t) ** 2.2);
    for (let i = 0; i < N; i++) { const t0 = i / N * 2 - 1, t1 = (i + 1) / N * 2 - 1, a = t0 * half, b = t1 * half, la = low(t0), lb = low(t1);
      for (const d of [-T2, T2]) quad(at(a, H, d), at(b, H, d), at(a, la, d), at(b, lb, d));
      quad(at(a, la, -T2, 'cap', .8, .3), at(b, lb, -T2, 'cap', .8, .3), at(a, la, T2, 'cap', .62, .9), at(b, lb, T2, 'cap', .62, .9));          // the underside
      for (const d of [-T2, T2]) { const o = d * 1.12; quad(at(a, la + .34, o, 'cap', 1, .1), at(b, lb + .34, o, 'cap', 1, .1), at(a, la - .02, o, 'cap', .9, .9), at(b, lb - .02, o, 'cap', .9, .9)); } }          // a light ring of stones around the opening
    quad(at(-half - A.pier, H, -T2, 'cap', 1, .1), at(half + A.pier, H, -T2, 'cap', 1, .1), at(-half - A.pier, H, T2, 'cap', 1, .9), at(half + A.pier, H, T2, 'cap', 1, .9));
    for (const s of [-1, 1]) { const a = s * half, b = s * (half + A.pier); for (let h1 = H; h1 > .01; h1 -= MAX) { const h0 = Math.max(-.6, h1 - MAX), k1 = (h1 - h0) / MAX; for (const d of [-T2, T2]) quad(at(a, h1, d, 'wall', .97, 0), at(b, h1, d, 'wall', .97, 0), at(a, h0, d, 'wall', .97, k1), at(b, h0, d, 'wall', .97, k1)); if (h1 === H) h1 = H; for (const c of [a, b]) quad(at(c, h1, -T2, 'wall', .85, 0), at(c, h1, T2, 'wall', .85, 0), at(c, h0, -T2, 'wall', .85, k1), at(c, h0, T2, 'wall', .85, k1)); } }
  }
  // ---- ribs over the chapel, and what is left of its roof ----
  for (const R of NEAR.ribs) { const r = L.by[R.room], N = 16, half = r.rx + .15, curve = t => R.spring + (R.apex - R.spring) * (1 - Math.abs(t) ** 1.75);
    const at = (t, up, z, light, k) => v(r.c[0] + t * half, r.y + curve(t) + up, r.c[1] + z, t * half / METERS, 'cap', k, light);
    for (const z of R.at) for (let i = 0; i < N; i++) { const a = i / N * 2 - 1, b = (i + 1) / N * 2 - 1, w = R.wide / 2; quad(at(a, 0, z - w, .62, .2), at(b, 0, z - w, .62, .2), at(a, 0, z + w, .62, .8), at(b, 0, z + w, .62, .8)); for (const s of [-1, 1]) quad(at(a, R.deep, z + s * w, .95, .1), at(b, R.deep, z + s * w, .95, .1), at(a, 0, z + s * w, .8, .9), at(b, 0, z + s * w, .8, .9)); quad(at(a, R.deep, z - w, 1, .2), at(b, R.deep, z - w, 1, .2), at(a, R.deep, z + w, 1, .8), at(b, R.deep, z + w, 1, .8)); }
    for (const [z0, z1, t0, t1] of R.roof) for (let i = 0; i < N; i++) { const a = i / N * 2 - 1, b = (i + 1) / N * 2 - 1; if (a < t0 - .01 || b > t1 + .01) continue; const c = (t, z, k) => v(r.c[0] + t * half, r.y + curve(t) + R.deep * .8, r.c[1] + z, z / METERS, 'under', k, .7), k0 = (a + 1) % .5 / .5, k1 = k0 + 2 / N / .5; quad(c(a, z0, k0), c(a, z1, k0), c(b, z0, Math.min(1, k1)), c(b, z1, Math.min(1, k1))); }
  }
  // ---- a low vault over the two secret rooms ----
  for (const [id, up] of Object.entries(NEAR.vault)) { const r = L.by[id], H = NEAR.walls[id], P = r.poly, ring = [1.06, .7, .35, 0]; for (let j = 0; j < 3; j++) for (let i = 0; i < P.length; i++) { const c = (q, f) => { const x = r.c[0] + (q[0] - r.c[0]) * f, z = r.c[1] + (q[1] - r.c[1]) * f; return v(x, r.y + H + up * (1 - f * f) - .05, z, x / METERS, 'under', Math.abs(z / 4 % 1) * .3, .5 + .1 * j); }, a = P[i], b = P[(i + 1) % P.length]; quad(c(a, ring[j]), c(b, ring[j]), c(a, ring[j + 1]), c(b, ring[j + 1])); } }
}

// The lamp posts of the Keep stand where they always stood. Their heads were plain bright cubes, made to be seen from high above. Up close each is an open
// fire bowl like the torches in the Captain's yard. (No lanterns: the owner wants to be asked before new ones, docs/ONE_WORLD.md.) Their light: `keepNear`
export function nearLamp(ctx, x, z, y, tall, C) {
  const b = (n, c, h, w, t, d, k = 'block', f = 'stone', yaw = 0) => part(ctx, n, k, c, x, y + h, z, w, t, d, f, yaw), top = y + tall;
  b('post', C.kerb, .12, .52, .24, .52, 'block', 'stone', .4); b('post', C.wallTop, .28, .36, .1, .36, 'block', 'stone', .4); b('post', C.dark, tall / 2, .12, tall, .12);
  b('post', C.dark, tall + .02, .17, .16, .17, 'pillar'); b('post', C.dark, tall + .16, .3, .13, .3, 'pillar', 'edged'); b('lamp', '#ff9a3c', tall + .24, .23, .05, .23, 'disc', 'light');
  b('lamp', '#ffb040', tall + .46, .17, .46, .17, 'cone', 'light', .3); b('lamp', '#fff0b0', tall + .38, .09, .28, .09, 'cone', 'light', .3);
  part(ctx, 'glow', 'halo', '#7a4c1a', x, y + .06, z, 4.6, 4.6, 1, 'halo', 0, 0, -Math.PI / 2); (ctx.nearLights ??= []).push([x, top + .42, z]);
}

// The Captain's yard is made of hundreds of loose pieces that never move. From behind the hero it is seen from half the map, so they become a few big ones:
// everything with the same paint in one quarter of the yard. What moves, shines through or belongs to a body stays as it is. Done while the zone is built.
function bakeYard(scene) {
  const bins = new Map(), M = new T.Matrix4(); scene.updateMatrixWorld(true);
  for (const r of [...scene.children]) { if (!r.isGroup || Math.max(Math.abs(r.position.x), Math.abs(r.position.z)) > 21) continue; const list = []; let body = false;
    r.traverse(o => { if (o.isSkinnedMesh) body = true; if (o.isMesh && !o.isInstancedMesh && o.visible && !Array.isArray(o.material) && !o.material.transparent && !Object.keys(o.geometry.morphAttributes).length) list.push(o); }); if (body) continue;
    for (const o of list) { const g = o.geometry, A = g.attributes; if (Object.values(A).some(a => a.isInterleavedBufferAttribute)) continue; M.copy(o.matrixWorld); if (M.determinant() <= 0) continue; const e = M.elements;
      const key = [o.material.uuid, Object.keys(A).map(k => k + A[k].itemSize + A[k].array.constructor.name + A[k].normalized).join(), !!g.index, o.castShadow, o.receiveShadow, !!o.userData.ol, !!o.userData.painted, o.userData.part, o.renderOrder, e[12] < 0, e[14] < 0].join('|'); (bins.get(key) || bins.set(key, []).get(key)).push(o); } }
  let from = 0, to = 0; for (const L of bins.values()) { if (L.length < 2) continue; const g = mergeGeometries(L.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld))); if (!g) continue; const a = L[0], m = new T.Mesh(g, a.material); g.computeBoundingSphere(); Object.assign(m, { castShadow: a.castShadow, receiveShadow: a.receiveShadow, renderOrder: a.renderOrder }); Object.assign(m.userData, a.userData); if (a.userData.ol) m.raycast = () => {}; from += L.length; to++;
    for (const o of L) { for (const c of [...o.children]) if (!L.includes(c)) { c.updateMatrixWorld(); } if (!o.children.length) o.removeFromParent(); else { o.geometry = EMPTY; o.castShadow = false; o.layers.mask = 0; } } m.parent = scene; scene.children.push(m); }          // not scene.add: js/kit.js paints whatever a piece adds, and these are painted already
  return [from, to];
}
const EMPTY = new T.BufferGeometry(); EMPTY.setAttribute('position', new T.Float32BufferAttribute([], 3));

export const KEEP_NEAR = {
  keepNear(ctx, { layout: L }) {
    const W = NEAR.wood, box = (c, x, h, z, a, b, d, yaw = 0, lean = 0) => part(ctx, 'wood', 'block', c, x, h, z, a, b, d, 'edged', yaw, lean);
    // the drying room: beams from wall to wall, and what is left of the sail that kept the sun off
    { const r = L.by.drying, [x, z] = r.c, h = r.y + NEAR.beams; for (let i = 0; i < 6; i++) { const X = x - 11.5 + i * 4.6; box(W.beam, X, h, z, .34, .4, r.rz * 2 + .5); for (const s of [-1, 1]) box(W.dark, X, h - .62, z + s * (r.rz - .5), .22, 1.25, .22, 0, 0); } for (const s of [-1, 1]) box(W.dark, x, h + .3, z + s * 3.6, r.rx * 2 - 1.6, .22, .24); }
    // Eleven Ropes: the wheel under the roof they all come down from
    { const r = L.by.ropes, [x, z] = r.c, h = r.y + NEAR.ropes, R = L.map.ropes.ring, n = L.map.ropes.count, l = 2 * R * Math.tan(Math.PI / n); for (let k = 0; k < n; k++) { const a = (k + .5) / n * 6.2832; box(W.beam, x + Math.sin(a) * R, h, z + Math.cos(a) * R, l + .12, .36, .4, a); part(ctx, 'wood', 'ball', W.gold, x + Math.sin(a) * R, h - .3, z + Math.cos(a) * R, .2, .2, .2, 'stone'); }
      for (let k = 0; k < 3; k++) box(W.dark, x, h + .34, z, .34, .34, r.rx * 2 + .6, k * Math.PI / 3 + .28); part(ctx, 'wood', 'disc', W.beam, x, h + .1, z, 1.1, .5, 1.1, 'edged'); part(ctx, 'wood', 'ring', W.gold, x, h - .14, z, .95, .95, 1, 'stone', 0, 0, -Math.PI / 2); }
    // the last hall: the pillars carry something
    { const r = L.by.end, [x, z] = r.c, a = r.rx - .9, E = NEAR.end, S = NEAR.stone; for (const [dx, dz] of [[-a, -a], [-a / 3, -a], [a / 3, -a], [a, -a], [-a, -a / 3], [a, -a / 3], [-a, a / 3], [a, a / 3]]) { part(ctx, 'stone', 'pillar', S.side, x + dx, r.y + 4 + (E - 4) / 2, z + dz, .72, E - 4, .72, 'edged'); for (const [h, w] of [[4, 2], [E, 2]]) part(ctx, 'stone', 'block', S.cap, x + dx, r.y + h, z + dz, w, .3, w, 'edged'); }
      part(ctx, 'stone', 'block', S.side, x, r.y + E + .42, z - a, a * 2 + 1.6, .6, 1.3, 'edged'); for (const s of [-1, 1]) part(ctx, 'stone', 'block', S.side, x + s * a, r.y + E + .42, z - a / 3, 1.3, .6, a * 4 / 3 + 1.4, 'edged'); }
    // slim columns under the ribs of the chapel
    for (const R of NEAR.ribs) { const r = L.by[R.room], S = NEAR.stone; for (const q of R.at) for (const s of [-1, 1]) { const x = r.c[0] + s * (r.rx - .12), Z = r.c[1] + q; part(ctx, 'stone', 'pillar', S.side, x, r.y + R.spring / 2, Z, .3, R.spring, .3, 'edged'); part(ctx, 'stone', 'block', S.cap, x, r.y + R.spring, Z, .85, .24, .85, 'edged'); part(ctx, 'stone', 'block', S.cap, x, r.y + .14, Z, .8, .28, .8, 'stone'); } }
    // all the lamps shine with one drawing, toward whoever looks
    const P = (ctx.nearLights || []).flat(); if (P.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: glowTex, color: NEAR.light, size: NEAR.glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.userData.painted = true; m.userData.part = 'glow'; ctx.scene.add(m); }
    if (ctx.scene.isScene) KEEP_NEAR.baked = bakeYard(ctx.scene);
  },
};
