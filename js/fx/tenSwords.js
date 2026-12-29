// WHAT MOVES ON CHATGPT'S TEN SWORDS (Dec 29). Numbers: TEN in js/data/aliveArms.js. Started by js/fx/aliveArms.js for each copy in a hand.
// start(root, everyFrame, swing): swing(part, seconds) = { on, struck, speed }
import * as T from 'three';
import { TEN } from '../data/aliveArms.js';

const toward = (now, goal, dt, up, down) => now + (goal - now) * (1 - Math.exp(-dt / (goal > now ? up : down)));
const own = part => (part.material = part.material.clone());   // every copy its own paint
function breathe(name, B) {
  return (root, every) => { const part = root.getObjectByName(name); if (!part) return; const m = own(part); let t = 0;
    part.onBeforeRender = every(dt => { t += dt; const k = .5 + .5 * Math.sin(t / B.beat * Math.PI * 2); m.emissiveIntensity = B.glow[0] + (B.glow[1] - B.glow[0]) * k; }); };
}
function bolt(root, every, swing) {
  const part = root.getObjectByName('Lightning'), B = TEN.bolt; if (!part) return; const m = own(part); let t = 0, hot = 0;
  part.onBeforeRender = every(dt => { t += dt; if (swing(part, dt).struck) hot = 1; hot *= Math.exp(-dt / B.fade);
    const dip = Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 17.9) * Math.sin(t * 31.7)); m.emissiveIntensity = B.glow * (1 - B.dips * Math.min(1, dip * 2.2)) + B.struck * hot; });
}
function honey(root, every, swing) {
  const part = root.getObjectByName('Honey'), B = TEN.honey; if (!part?.morphTargetInfluences) return; let t = 0, wild = 0;
  part.onBeforeRender = every(dt => { t += dt; wild = toward(wild, Math.min(1, swing(part, dt).speed * B.slosh), dt, .08, B.loose);
    part.morphTargetInfluences[0] = .5 + .5 * (B.rest * Math.sin(t / B.slow * Math.PI * 2) + (1 - B.rest) * wild * Math.sin(t * 9)); });
}
function drill(root, every, swing) {
  const part = root.getObjectByName('Drill'), B = TEN.drill; if (!part) return; let speed = B.idle;
  part.onBeforeRender = every(dt => { speed = toward(speed, swing(root, dt).on ? B.swing : B.idle, dt, B.up, B.down); part.rotation.y = (part.rotation.y + speed * dt) % (Math.PI * 2); });
}
function petal(root, every, swing) {
  const list = [1, 2, 3, 4, 5].map(i => root.getObjectByName('Petal_0' + i)).filter(Boolean), B = TEN.petal; if (!list.length) return; let open = 0;
  // each petal leans out over its own foot: around the line that lies across its way out
  const axes = list.map(p => new T.Vector3(p.position.x, 0, p.position.z).normalize()).map(o => new T.Vector3(o.z, 0, -o.x));
  list[0].onBeforeRender = every(dt => { open = toward(open, swing(root, dt).on ? 1 : 0, dt, B.up, B.down); list.forEach((p, i) => p.quaternion.setFromAxisAngle(axes[i], open * B.open * Math.PI / 180)); });
}
export const TEN_LIFE = { moon: breathe('Moon', TEN.moon), dawn: breathe('Sunrise', TEN.dawn), bolt, honey, drill, petal };
