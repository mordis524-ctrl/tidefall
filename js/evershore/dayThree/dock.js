// THE FAR PIER OF HALFSTORM after day three (switch `dayThree`): Minnow stands beside Nolan, and her head follows him. Wendell isn't there: he only dropped them off. Nobody says anything until scene 8 is built: it starts here,
// before the first look over the land (js/land/newvale/arrival.js), and Wendell's boat for it is ready (rowboat.js, actors.js `createWendell`). Place: PIER in js/data/dayThree/story.js.
// Only for a hero who has day three behind him. She is there from the first picture on, so nothing is built later.
import * as THREE from 'three';
import { PIER } from '../../data/dayThree/story.js'; import { gaze } from './actors.js'; import { createMinnowBody } from '../../looks/minnowBody.js';
export function createDock({ env, arrival }) {
  const { scene, player } = env, her = createMinnowBody({ scene, bracelet: false }), M = PIER.minnow, bump = { x: M.at[0], z: M.at[1], r: .34 }, at = new THREE.Vector3(); let look = null, on = null; her.root.position.set(M.at[0], 0, M.at[1]); her.root.rotation.y = M.face;
  const bone = n => { let f = null; her.body.traverse(o => { if (!f && o.isBone && o.name.replace(/^mixamorig:?/, '') === n) f = o; }); return f; };
  return globalThis.tfDock = {
    her, ready: () => her.ready(), waiting: () => !her.ready(),
    update(dt) {
      const P = player.position, want = !!env.hero()?.story?.done?.['dayThree.over']; if (want !== on) { on = want; her.root.visible = on; const i = env.circles.indexOf(bump); if (on && i < 0) env.circles.push(bump); if (!on && i >= 0) env.circles.splice(i, 1); }
      const far = Math.hypot(P.x - M.at[0], P.z - M.at[1]); if (!on || far > 70 && !arrival?.() || !her.ready()) return; const sees = far < 7 && !arrival?.(); at.set(P.x, 1.7, P.z);
      look ??= gaze(bone('Neck'), bone('Head')); look.before(); her.update(dt); her.root.updateMatrixWorld(true); look.after(dt, M.face, sees ? at : null); if (her.face) { her.face.look = sees ? at : null; her.face.mood = 'calm'; }
    },
  };
}
