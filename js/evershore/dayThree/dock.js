// THE PIER OF HALFSTORM after day three (switch `dayThree`): Wendell's little boat lies beside it, he and Minnow stand there. Nobody says anything until the story of the village is written. Places: PIER in js/data/dayThree/story.js.
// Only for a hero who has day three behind him. They are there from the first picture on, so nothing is built later.
import * as THREE from 'three';
import { PIER } from '../../data/dayThree/story.js'; import { createWendell, gaze } from './actors.js'; import { createMinnowBody } from '../../looks/minnowBody.js'; import { createRowboat, islandPaint } from './rowboat.js';
export function createDock({ env, root, lift, arrival }) {
  const { scene, player } = env, old = createWendell({ scene }), her = createMinnowBody({ scene, bracelet: false }), W = PIER.wendell, M = PIER.minnow, B = PIER.boat, bumps = [W, M].map(q => ({ x: q.at[0], z: q.at[1], r: .34 })); let row = null, left = 1, t = 0, look = null;
  islandPaint().then(p => { row = createRowboat({ paint: p, lamp: false }); row.root.position.set(B.at[0], .10, B.at[1]); row.root.rotation.y = B.yaw; row.light = .15; root.add(row.root); }).catch(e => console.warn('dock:', e.message)).finally(() => { left = 0; });
  old.stand(...W.at, W.face); her.root.position.set(M.at[0], 0, M.at[1]); her.root.rotation.y = M.face; let on = true, in_ = false;
  return globalThis.tfDock = {
    ready: () => !left && old.ready() && her.ready(), waiting: () => left > 0 || !old.ready() || !her.ready(), old, her,
    update(dt) {
      t += dt; const h = env.hero(), want = !!h?.story?.done?.['dayThree.over'], P = player.position; if (want !== on || !in_) { on = want; old.show(on); her.root.visible = on; if (row) row.root.visible = on; if (on && !in_) { env.circles.push(...bumps); in_ = true; } else if (!on) { for (const b of bumps) if (env.circles.includes(b)) env.circles.splice(env.circles.indexOf(b), 1); in_ = false; } }
      if (!on || Math.hypot(P.x - W.at[0], P.z - W.at[1]) > 70 && !arrival?.()) return; const near = q => Math.hypot(P.x - q.at[0], P.z - q.at[1]) < 7 && !arrival?.();
      if (row) { row.root.position.y = .10 + row.rock(t); } old.look = near(W) ? player.userData.eyes ??= { isVector3: true, x: 0, y: 1.65, z: 0 } : null; if (old.look) { old.look.x = P.x; old.look.z = P.z; } old.update(dt);
      if (!look && her.body) { const b = n => { let f = null; her.body.traverse(o => { if (!f && o.isBone && o.name.replace(/^mixamorig:?/, '') === n) f = o; }); return f; }; look = gaze(b('Neck'), b('Head')); } look?.before(); her.update(dt); her.root.updateMatrixWorld(true); const at = near(M) ? new THREE.Vector3(P.x, 1.7, P.z) : null; look?.after(dt, M.face, at); if (her.face) { her.face.look = at; her.face.mood = 'calm'; } void lift;
    },
  };
}
