// THE FORGE TYRANT'S FLOOR: a hex grid over the walkable floor of Ember Depths. Tiles warn (pulse amber-yellow with a
// dark outline, so they stand out from the red lava), then turn to lava. Cataclysm safe tiles glow cool cyan-white. Rules (which tiles, when, damage) live in js/boss/forgeTyrant.js; this file only keeps tile state and draws it.
import * as THREE from 'three';
import { FORGE_TILES } from '../data/animations.js';   // GRAPHICS
import { graphics } from '../graphics/preferences.js';

// GRAPHICS: tileAt accepts the nearest centre within .9 radii. Clip the
// circle against the bisectors of existing neighbours, including at banks.
// The six instance attributes are static. No extra draws or per-frame CPU work.
function tileGeometry(tiles,r,inner,outer) {
  const geo=new THREE.RingGeometry(inner,outer,60).rotateX(-Math.PI/2);
  const present=new Set(tiles.map(k=>k.q+','+k.s));
  const mask=[];
  for(const t of tiles) for(const [q,s] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]])
    mask.push(present.has((t.q+q)+','+(t.s+s))?1:0);
  const sides=new THREE.InstancedInterleavedBuffer(new Float32Array(mask),6);
  geo.setAttribute('nearA',new THREE.InterleavedBufferAttribute(sides,3,0));
  geo.setAttribute('nearB',new THREE.InterleavedBufferAttribute(sides,3,3));
  geo.scale(r,r,r);
  return geo;
}

function contour(sh) {
  sh.vertexShader='attribute vec3 nearA,nearB;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    if(length(position.xz)>0.){
      vec2 d=normalize(position.xz);
      vec3 cosines=vec3(dot(d,vec2(.8660254,.5)),d.y,dot(d,vec2(-.8660254,.5)));
      vec3 sides=max(cosines*nearA,-cosines*nearB);
      transformed.xz*=min(.9,.8660254/max(.001,max(sides.x,max(sides.y,sides.z))));
    }`);
}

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
  const fillGeo=tileGeometry(tiles,r,0,1);
  const rimGeo=tileGeometry(tiles,r,.88,.965);
  const inkGeo=tileGeometry(tiles,r,.83,1);
  const mk = geo => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), n);
    m.material.onBeforeCompile=contour;
    m.frustumCulled = false; m.renderOrder = 1; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const fill = mk(fillGeo), ink = mk(inkGeo), rim = mk(rimGeo);
  ink.material.opacity = .8; ink.renderOrder = 1; rim.renderOrder = 2;
  const pose = new THREE.Object3D(), col = new THREE.Color();
  // Bloom starts near 0.88: warn fill stays under it (reads amber, not white); rims go a little over to glow.
  // Lava stays deep red-orange (under the bloom too, or it washes to pale yellow and looks like a warning).
  const colors = p => [new THREE.Color(...p.main),new THREE.Color(...p.accent),new THREE.Color(...p.glow).multiplyScalar(p.intensity)];
  const [WARN,WARN2,RIM_WARN]=colors(FORGE_TILES.warning);
  const [LAVA,LAVA2,RIM_LAVA]=colors(FORGE_TILES.lava);
  const [SAFE,SAFE2,RIM_SAFE]=colors(FORGE_TILES.safe);
  const INK=new THREE.Color(...FORGE_TILES.ink), RIM_IDLE=new THREE.Color(...FORGE_TILES.idle);
  let shown = 0, t = 0;

  // schedule tile i: warn from `start` for `warn` seconds, then lava for `lava` seconds (times are fight seconds)
  function schedule(i, start, warn, lava) { const k = tiles[i]; k.warnAt = start; k.lavaAt = start + warn; k.until = start + warn + lava; }
  // mark tile i safe (cyan) from `start` for `time` seconds (Cataclysm)
  function markSafe(i, start, time) { const k = tiles[i]; k.safeAt = start; k.safeUntil = start + time; }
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
    const pulse=graphics.reduceFlash?0:Math.sin(t*14);
    for (let i = 0; i < n; i++) {
      const k = tiles[i], y = groundY(k.x, k.z) + .16;
      let state = 'idle';
      if (k.until > t && k.warnAt <= t) state = t >= k.lavaAt ? 'lava' : 'warn';
      else if (k.safeUntil > t && k.safeAt <= t) state = 'safe';
      if (k.until > t || k.safeUntil > t) any++;
      pose.position.set(k.x, y, k.z); pose.rotation.set(0, 0, 0);
      const flick = .5 + .5 * Math.sin(t * 9 + i * 1.7);
      if (state === 'idle') { pose.scale.setScalar(.0001); pose.updateMatrix(); fill.setMatrixAt(i, pose.matrix); }
      else {
        const grow = state === 'warn' ? .35 + .65 * Math.min(1, (t - k.warnAt) / Math.max(.01, k.lavaAt - k.warnAt)) : 1;
        pose.scale.set(grow, 1, grow); pose.updateMatrix(); fill.setMatrixAt(i, pose.matrix);
        if (state === 'warn') col.copy(WARN).lerp(WARN2, .5 + .5 * pulse);
        else if (state === 'safe') col.copy(SAFE).lerp(SAFE2, .5 + .5 * Math.sin(t * 3));   // gentle pulse
        else col.copy(LAVA).lerp(LAVA2, flick * .6);
        fill.setColorAt(i, col);
      }
      pose.scale.setScalar(state !== 'idle' ? 1 : .0001); pose.position.y = y + .005; pose.updateMatrix(); ink.setMatrixAt(i, pose.matrix);
      ink.setColorAt(i, INK);
      // rims: shown on every tile while the floor is active, so you can see the safe ones
      pose.scale.setScalar(state !== 'idle' ? 1 : .0001); pose.position.y = y + .01; pose.updateMatrix(); rim.setMatrixAt(i, pose.matrix);
      rim.setColorAt(i, state === 'warn' ? col.copy(RIM_WARN).multiplyScalar(.75 + .25 * pulse) : state === 'lava' ? RIM_LAVA
        : state === 'safe' ? col.copy(RIM_SAFE).multiplyScalar(.85 + .15 * Math.sin(t * 3)) : RIM_IDLE);
    }
    shown += ((any ? 1 : 0) - shown) * Math.min(1, dt * 4);
    rim.material.opacity = .9;
    fill.instanceMatrix.needsUpdate = rim.instanceMatrix.needsUpdate = ink.instanceMatrix.needsUpdate = true;
    if (fill.instanceColor) fill.instanceColor.needsUpdate = true;
    if (ink.instanceColor) ink.instanceColor.needsUpdate = true;
    if (rim.instanceColor) rim.instanceColor.needsUpdate = true;
  }
  function clear() { for (const k of tiles) k.until = k.safeUntil = 0; }
  function dispose() { scene.remove(fill, ink, rim); fill.dispose(); ink.dispose(); rim.dispose(); }
  return { tiles, schedule, markSafe, tileAt, isLava, update, clear, dispose, now, radius: r };
}
