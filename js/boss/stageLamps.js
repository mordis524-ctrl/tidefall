// STAGE LAMPS (looks only): some arenas have a lamp hanging right where the boss stands, about chest high on the new, taller
// bosses. Inside it a pale boss burns out to white, so a lamp dims while a boss stands in it and comes back when he leaves.
import * as THREE from 'three';

const KEEP = .03, NEAR = 3, FAR = 8, at = new THREE.Vector3();
export function stageLamps(scene) {
  let lamps = null;
  return {
    update(boss) {
      const on = boss?.def.sculpt && boss.g.parent && !boss.dead;
      if (!on) { if (lamps) { for (const l of lamps) l.light.intensity = l.full; lamps = null; } return; }
      if (!lamps) { lamps = []; scene.traverse(o => { if (o.isPointLight && o.intensity >= 30 && o.distance >= 10) { o.getWorldPosition(at); if (at.y > 2.5) lamps.push({ light: o, full: o.intensity, x: at.x, z: at.z }); } }); }
      for (const l of lamps) l.light.intensity = l.full * (KEEP + (1 - KEEP) * THREE.MathUtils.smoothstep(Math.hypot(boss.g.position.x - l.x, boss.g.position.z - l.z), NEAR, FAR));
    },
  };
}
