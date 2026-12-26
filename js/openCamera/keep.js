// OPEN CAMERA IN A DUNGEON (switch `openKeep`, off): what the camera behind the hero has to know about the new Drowned Keep. js/openCamera/index.js asks
// here for heights, walls and solid things when there is no open land. Nothing in the Dandledown runs through this file. Numbers: KEEP in js/data/openCamera.js.
//   place.lift, H, land     the same questions a land answers (js/land/lift.js, heights.js), for floors that are already drawn at their true height
//   place.solid(x, z, _, y) how high the floor, a kerb or a wall is there. A wall of a room has no top for the camera: it never looks over it
//   place.ceiling(x, z)     the underside of a vault
//   place.vale              what the parts of the open camera hang themselves onto: { parts, pace, ... }
import * as THREE from 'three';
import { KEEP } from '../data/openCamera.js';
import { bankPieces } from '../kit/runKit.js';

const WALL = 90;
// SPEED: small things far away are not drawn. Who is small is measured once; only what this file has hidden is shown again by it, so nobody's own rules get in the way
function createFar(scene, player, enemies) {
  const known = new Map(), box = new THREE.Box3(), one = new THREE.Box3(), size = new THREE.Vector3(), mid = new THREE.Vector3(); let again = 0, turn = 0;
  const measure = r => { let lit = false; r.traverse(o => { if (o.isLight) lit = true; }); const parts = lit ? [] : [r]; if (lit) r.traverse(o => { if ((o.isMesh || o.isSprite) && !o.children.some(c => c.isLight)) parts.push(o); });          // a light that goes changes the number of lights, and every material would be built anew: there only the shapes go
    box.makeEmpty(); r.updateWorldMatrix(true, true); r.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position?.count) return; if (o.isInstancedMesh) { o.computeBoundingBox(); one.copy(o.boundingBox); } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); one.copy(o.geometry.boundingBox); } box.union(one.applyMatrix4(o.matrixWorld)); }); return box.isEmpty() ? null : { x: box.getCenter(mid).x, z: mid.z, r: box.getSize(size).length() / 2, off: false, parts, gone: [] }; };
  return cam => {
    if (again-- <= 0) { again = 240; for (const r of scene.children) if (!known.has(r) && r !== player && r.visible && !r.isLight && r.frustumCulled && !r.isPoints && !r.isSprite && !r.userData.company && !r.userData.keep && !enemies.some(e => e.g === r)) known.set(r, measure(r)); for (const r of known.keys()) if (r.parent !== scene) known.delete(r); }
    turn = (turn + 1) % 5; let i = 0; for (const [r, q] of known) { if (!q || i++ % 5 !== turn) continue; const far = Math.hypot(q.x - cam.x, q.z - cam.z), off = far > (q.off ? KEEP.far - 2 : KEEP.far) + q.r * KEEP.farMore; if (off && !q.off) { q.gone = q.parts.filter(o => o.visible); for (const o of q.gone) o.visible = false; q.off = q.gone.length > 0; } else if (!off && q.off) { q.off = false; for (const o of q.gone) o.visible = true; } }
    for (const e of enemies) { if (e.dead) continue; const off = Math.hypot(e.g.position.x - cam.x, e.g.position.z - cam.z) > KEEP.foes; if (off && e.g.visible) { e.g.visible = false; e.farOff = true; } else if (!off && e.farOff) { e.farOff = false; e.g.visible = true; } }
  };
}
export function keepPlace(game) {
  const { ZONE, collide, scene, enemies, player, dungeon, circles, groundY, walkable } = game, L = ZONE.layout, P = player.position, K = KEEP;

  // ---------- a map of the whole dungeon from above, one number every quarter meter: how high something solid stands there ----------
  const S = K.cell, all = [...L.rooms.map(r => r.poly), ...L.paths.flatMap(p => p.polys)], xs = all.flat().map(p => p[0]), zs = all.flat().map(p => p[1]);
  const x0 = Math.min(...xs) - 8, z0 = Math.min(...zs) - 8, nx = Math.ceil((Math.max(...xs) + 8 - x0) / S), nz = Math.ceil((Math.max(...zs) + 8 - z0) / S), top = new Float32Array(nx * nz).fill(-99);
  const cell = (x, z) => { const i = Math.floor((x - x0) / S), j = Math.floor((z - z0) / S); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  // a strip along an edge, from `a` to `b` meters outside of it
  function strip(e, a, b, high) { const l = Math.hypot(e.x1 - e.x0, e.z1 - e.z0) || 1, tx = (e.x1 - e.x0) / l, tz = (e.z1 - e.z0) / l; for (let s = -.3; s <= l + .3; s += S * .7) for (let d = a; d <= b; d += S * .7) { const X = e.x0 + tx * s + e.nx * d, Z = e.z0 + tz * s + e.nz * d, k = cell(X, Z); if (k < 0) continue; if (high > 2 && (L.pathAt(X, Z) || L.roomAt(X, Z)) && d > .3) continue; top[k] = Math.max(top[k], high); } }
  const bank = bankPieces(all); for (const e of bank) { const r = L.rooms[e.poly], y = L.floorAt(e.mx - e.nx * .4, e.mz - e.nz * .4); if (r?.id === 'table') strip(e, .05, K.yardThick, e.mz < 0 && Math.hypot(Math.abs(e.mx) - 18, e.mz + 18) < 5 ? WALL : y + K.yard); else if (r && tall(r)) strip(e, .05, K.thick, WALL); else strip(e, 0, .6, y + .3); }
  // the yard's walls are low: over them the camera may rise. Its two towers in the north are not
  function tall(r) { return r.id === 'table' || !!r.def.walls; }
  // the pillars of the last hall are thick enough to fill the picture
  for (const c of circles) if (Math.abs(c.r - .85) < .01 && L.inPoly(c.x, c.z, L.by.end.poly)) for (let x = c.x - 1; x <= c.x + 1; x += S * .7) for (let z = c.z - 1; z <= c.z + 1; z += S * .7) if (Math.hypot(x - c.x, z - c.z) < 1) { const k = cell(x, z); if (k >= 0) top[k] = Math.max(top[k], L.by.end.y + 4); }

  const low = new Float32Array(nx * nz).fill(NaN);
  // the floor, asked once for every quarter meter and remembered: the camera asks hundreds of times in every picture
  const floorAt = (x, z) => L.floorAt(x, z), rough = (x, z, k) => k < 0 ? -2.6 : low[k] === low[k] ? low[k] : (low[k] = L.floorAt(x0 + (k % nx + .5) * S, z0 + (Math.floor(k / nx) + .5) * S));
  const solid = (x, z, under, y) => { const k = cell(x, z), t = k < 0 ? -99 : top[k]; if (t > 50) return t; const g = rough(x, z, k); return Math.max(t, g < -2 ? Math.max(K.sea, g) : g); };
  // which room or way he is in: under a roof the camera stays below the vault
  const roofs = L.rooms.filter(r => K.roof[r.id]); 
  const ceiling = (x, z) => { for (const r of roofs) if (x > r.box[0] - 1 && x < r.box[2] + 1 && z > r.box[1] - 1 && z < r.box[3] + 1 && L.inPoly(x, z, r.poly)) return r.y + K.roof[r.id] - .5; return 1e9; };

  // ---------- heights. He is drawn at `air` while he jumps: the game itself puts him back on the floor every frame ----------
  const hero = { under: false, bridge: null };
  const lift = { hero, air: null, get heroY() { return lift.air ?? floorAt(P.x, P.z); }, get base() { return groundY(P.x, P.z); } };
  const H = {
    heightAt: floorAt, groundAt: floorAt, deckAt: () => null, bridges: [], land: { water: K.sea - 1 },
    clearAt(x, z) { if (!walkable(x, z)) return -1; const p = { x, z }; collide(p, .4); return Math.hypot(p.x - x, p.z - z) > .02 ? 0 : 1; },
  };
  const land = { solids: [], plants: [], start: ZONE.playerStart, farFog: null, dungeon: true };
  const vale = { lift, land, parts: [], foes: null, root: null, lookFar: false, pace: () => 1, clearSeat() {}, clickAt: () => false, views: null };

  // ---------- joining the game: before the hero moves, and his speed ----------
  const looks = dungeon.looks, step = looks.update; looks.update = function (dt, t) { for (const p of vale.parts) p.update?.(dt); return step.call(this, dt, t); };
  const scale = dungeon.moveScale; dungeon.moveScale = () => (scale?.() ?? 1) * vale.pace();
  const again = dungeon.start; dungeon.start = (...a) => { for (const p of vale.parts) p.reset?.(); return again(...a); };

  // posts, pillars and the tree of the Captain's yard: too thin to be a wall for the camera, but it may not stand in one of them
  const inside = (x, y, z) => { if (Math.abs(x) > 19 || Math.abs(z) > 19) return false; if (Math.hypot(x - K.tree[0], y - K.tree[1], z - K.tree[2]) < K.tree[3]) return true; if (y > K.post) return false; for (const c of circles) if (c.r < 1.6 && Math.abs(c.x - x) < 2.2 && Math.hypot(c.x - x, c.z - z) < c.r + .5) return true; return false; };
  const far = createFar(scene, player, enemies);
  return { vale, lift, frame: cam => far(cam.position), H, land, solid, ceiling, dungeon: true, rig: { ...K.rig, inside }, look: () => Math.atan2(Math.sin(player.rotation.y), -Math.cos(player.rotation.y)) * 180 / Math.PI, tall, L, sea: K.sea,
    // does a wall stand between the camera and this spot? js/marks/ asks, so no name shows through stone (G.open.hidden)
    hidden(eye, x, y, z) { const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, l = Math.hypot(dx, dz), n = Math.ceil(l / .4); for (let i = 1; i < n; i++) { const k = i / n, c = cell(eye.x + dx * k, eye.z + dz * k); if (c >= 0 && top[c] > eye.y + dy * k) return true; } return false; },
    // the sea around the floors: whoever jumps over a kerb falls in and climbs out where he last stood
    wet: (x, z) => !walkable(x, z) && solid(x, z) < 2 };
}
