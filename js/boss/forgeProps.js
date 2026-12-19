// THE FORGE TYRANT'S FLOOR: a hex grid over the walkable floor of Ember Depths. Tiles warn (glow dark red), then turn
// to lava. Rules (which tiles, when, damage) live in js/boss/forgeTyrant.js; this file only keeps tile state and draws it.
import * as THREE from 'three';

export function forgeFloor({ scene, groundY, walkable, edgeDist, floor }) {
  const r = floor.tile, tiles = [];
  // flat-top hex grid (a corner points along +x), centred on the floor centre
  for (let q = -12; q <= 12; q++) for (let s = -12; s <= 12; s++) {
    const x = floor.x + r * 1.5 * q, z = floor.z + r * Math.sqrt(3) * (s + q / 2);
    if (Math.abs(x - floor.x) > floor.half || Math.abs(z - floor.z) > floor.half) continue;
    if (!walkable(x, z) || edgeDist(x, z) < r * .6) continue;
    tiles.push({ x, z, q, s, state: 'idle', at: 0, until: 0 });
  }
  const n = tiles.length;
  const fillGeo = new THREE.CircleGeometry(r * .93, 6).rotateX(-Math.PI / 2);
  const rimGeo = new THREE.RingGeometry(r * .86, r * .95, 6, 1).rotateX(-Math.PI / 2);
  const mk = geo => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), n);
    m.frustumCulled = false; m.renderOrder = 1; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const fill = mk(fillGeo), rim = mk(rimGeo);
  const pose = new THREE.Object3D(), col = new THREE.Color();
  const WARN = new THREE.Color(.22, .03, .03), WARN2 = new THREE.Color(.5, .08, .03), LAVA = new THREE.Color(1, .28, .03), LAVA2 = new THREE.Color(1.45, .6, .1);
  const RIM_IDLE = new THREE.Color(.5, .3, .12), RIM_WARN = new THREE.Color(1.4, .55, .12), RIM_LAVA = new THREE.Color(1.6, .9, .25);
  let shown = 0, t = 0;

  // schedule tile i: warn from `start` for `warn` seconds, then lava for `lava` seconds (times are fight seconds)
  function schedule(i, start, warn, lava) { const k = tiles[i]; k.warnAt = start; k.lavaAt = start + warn; k.until = start + warn + lava; }
  const now = () => t;
  function tileAt(x, z) {
    let best = -1, bd = r * .9;
    for (let i = 0; i < n; i++) { const d = Math.hypot(tiles[i].x - x, tiles[i].z - z); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  const isLava = i => i >= 0 && tiles[i].lavaAt <= t && t < tiles[i].until;

  function update(dt) {
    t += dt;
    let any = 0;
    for (let i = 0; i < n; i++) {
      const k = tiles[i], y = groundY(k.x, k.z) + .16;
      let state = 'idle';
      if (k.until > t && k.warnAt <= t) state = t >= k.lavaAt ? 'lava' : 'warn';
      if (k.until > t) any++;
      pose.position.set(k.x, y, k.z); pose.rotation.set(0, 0, 0);
      const flick = .5 + .5 * Math.sin(t * 9 + i * 1.7);
      if (state === 'idle') { pose.scale.setScalar(.0001); pose.updateMatrix(); fill.setMatrixAt(i, pose.matrix); }
      else {
        const grow = state === 'warn' ? .35 + .65 * Math.min(1, (t - k.warnAt) / Math.max(.01, k.lavaAt - k.warnAt)) : 1;
        pose.scale.set(grow, 1, grow); pose.updateMatrix(); fill.setMatrixAt(i, pose.matrix);
        if (state === 'warn') col.copy(WARN).lerp(WARN2, .5 + .5 * Math.sin(t * 14)); else col.copy(LAVA).lerp(LAVA2, flick * .6);
        fill.setColorAt(i, col);
      }
      // rims: shown on every tile while the floor is active, so you can see the safe ones
      pose.scale.setScalar(state !== 'idle' ? 1 : .0001); pose.position.y = y + .01; pose.updateMatrix(); rim.setMatrixAt(i, pose.matrix);
      rim.setColorAt(i, state === 'warn' ? col.copy(RIM_WARN).multiplyScalar(.7 + .3 * Math.sin(t * 14)) : state === 'lava' ? RIM_LAVA : RIM_IDLE);
    }
    shown += ((any ? 1 : 0) - shown) * Math.min(1, dt * 4);
    rim.material.opacity = .9;
    fill.instanceMatrix.needsUpdate = rim.instanceMatrix.needsUpdate = true;
    if (fill.instanceColor) fill.instanceColor.needsUpdate = true;
    if (rim.instanceColor) rim.instanceColor.needsUpdate = true;
  }
  function clear() { for (const k of tiles) k.until = 0; }
  function dispose() { scene.remove(fill, rim); fill.dispose(); rim.dispose(); }
  return { tiles, schedule, tileAt, isLava, update, clear, dispose, now, radius: r };
}
