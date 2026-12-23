// ROOMS: puts one round floor of the Tower Nobody Finished together from the pieces of tools/atelier/redmoon/tower_floor.py.
//   const f = await towerFloor({ look:'a', level:3, windows:[0,-1], up:true, down:true });  scene.add(f.group);  f.mixers.forEach(m => m.update(dt));
// look: 'a' honest stone, 'b' timber and patches, 'c' night blue and brass.  level 1..12: your island in the windows gets smaller.
// Places run clockwise from the north, 30 degrees each: -2..2 are tall walls (or windows), -3 and 3 step down, 4..8 are low so the camera can see in.
// The stair up stands in front of places 1 to 3, the stair down goes through the floor in the west (up:false / down:false leave them out).
// Returns { group, mixers, lights:[[x,y,z,color,radius]], radius (walk circle), blocks:[[x,z,r]] (round ones), spots:{ up, down, middle, window0.. as [x,z,face] } }
import * as T from 'three';
import { loadPiece } from './stairwater.js';

const STEP = Math.PI / 6, at = (t, r) => [+(Math.sin(t) * r).toFixed(2), +(-Math.cos(t) * r).toFixed(2)];
export async function towerFloor({ look = 'a', level = 1, windows = [0, -1], up = true, down = true, clouds = level > 2, colors = {}, skip = [] } = {}) {
  const group = new T.Group(), mixers = [], lights = [], open = new Set(windows), blocks = [], spots = { middle: [0, 0, 0] };
  const put = async (id, k = 0) => {
    const p = await loadPiece(id, colors), g = p.make(); g.rotation.y = -k * STEP; group.add(g);
    for (const [x, y, z, c, r] of p.info.lights) { const v = new T.Vector3(x, y, z).applyAxisAngle(T.Object3D.DEFAULT_UP, -k * STEP); lights.push([v.x, v.y, v.z, c, r]); }
    if (p.clips.length) { const m = new T.AnimationMixer(g); m.clipAction(p.clips[0]).play(); mixers.push(m); }
    return g;
  };
  const out = new Set(skip), jobs = [put('tower_floor_' + look)]; if (!out.has(3)) jobs.push(put(`tower_step_r_${look}`, 3)); if (!out.has(-3)) jobs.push(put(`tower_step_l_${look}`, -3));      // skip: places where a wall is missing
  for (let k = -2; k <= 2; k++) if (!out.has(k)) jobs.push(open.has(k)
    ? put('tower_window_' + look, k).then(g => { const i = g.getObjectByName('island'), s = Math.pow(.86, level - 1); if (i) { i.scale.setScalar(s); i.position.y += .5 * (1 - s); } })
    : put('tower_wall_' + look, k));
  for (let k = 4; k <= 8; k++) if (!out.has(k)) jobs.push(put('tower_low_' + look, k));
  if (up) {
    jobs.push(put('tower_up_' + look)); spots.up = [...at(1.62, 7.5), 1.62]; spots.top = [...at(.5, 7.5), .5];
    for (let t = .55; t < 1.5; t += .17) blocks.push([...at(t, 7.6), .95]);
  }
  jobs.push(put((down ? 'tower_down_' : 'tower_plug_') + look));
  if (down) { spots.down = [...at(-.93, 6.7), -.93]; for (let t = -1.66; t < -1.05; t += .16) blocks.push([...at(t, 6.75), .85]); }
  if (clouds) jobs.push(put('tower_clouds'));
  windows.forEach((k, i) => { spots['window' + i] = [...at(k * STEP, 7.2), Math.PI - k * STEP]; });
  await Promise.all(jobs); group.name = 'towerFloor_' + look;
  return { group, mixers, lights, blocks, spots, radius: 8.1 };
}
