// DANGER FROM OUTSIDE THE PICTURE: collects it every frame and hands it to the marks on the edge (js/hud/edgeMarks.js).
// Each player sees their own, so co-op needs no messages. Switch: `fairFights`.
import { camera } from '../core.js';
import { sfx } from '../audio.js';
import { EDGE_MARKS } from '../data/edgeMarks.js';
import { createEdgeMarks } from '../hud/edgeMarks.js';
import * as THREE from 'three';
import { BRAINS, FAIR_FIGHTS, G, IS_TOWN, arrows, bossScene, enemies, onScreen, player, st } from './index.js';

const S = EDGE_MARKS.sound, p = new THREE.Vector3(), list = [];
const marks = FAIR_FIGHTS && !IS_TOWN ? createEdgeMarks({ sound: pan => sfx(S.name, { pan, volume: S.volume }) }) : null;
function add(key, x, z, sign) {
  if (onScreen(x, z, 1)) return;
  p.set(x, 1, z).applyMatrix4(camera.matrixWorldInverse); const behind = p.z > -.5; if (behind) p.z = -.5;
  p.applyMatrix4(camera.projectionMatrix); if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1) return;
  list.push({ key, x: p.x, y: p.y, sign });
}
// Does something flying from (x, z) along (ux, uz) pass close to the hero?
function comesAt(x, z, ux, uz) { const dx = player.position.x - x, dz = player.position.z - z; return dx * ux + dz * uz > 0 && Math.abs(dx * uz - dz * ux) < EDGE_MARKS.lane; }
export function updateOffScreen(dt) {
  if (!marks) return; list.length = 0;
  if (G.running && !st.dead && !bossScene.active) {
    camera.updateMatrixWorld();
    for (const e of enemies) if (!e.dead && e.aim > 0 && comesAt(e.g.position.x, e.g.position.z, e.ux, e.uz)) add(e, e.g.position.x, e.g.position.z);
    for (const a of arrows) if (comesAt(a.m.position.x, a.m.position.z, a.ux, a.uz)) add(a, a.m.position.x, a.m.position.z);
    G.open?.threat(add);   // OPENCAM: blows from behind
    const b = G.boss; if (b && !b.dead) { if (b.act && b.act.kind !== 'busy' && !(b.exposed > 0)) add(b, b.g.position.x, b.g.position.z); for (const d of BRAINS[b.type]?.dangers?.() || []) add(d.key, d.x, d.z, d.sign); }
  }
  marks.update(list, dt);
}
export const edgeMarks = marks;   // for automated checks
