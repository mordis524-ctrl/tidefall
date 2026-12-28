// THE SOUL FIGHT, the sign that the combo is ready: lightning of water and of light that jumps between Nell and Wick, again and again, and the same on the screen
// between their two rings (hud.js draws that one with `beat`). It jumps for a moment and rests for a moment, so it never hangs in front of the fight.
import * as THREE from 'three';
import { SPARK } from '../data/soulDemo.js';
import { still } from '../hud/glassTide.js';

export function createSign(D) {
  const water = [D.looks.bolt('#4fdcff'), D.looks.bolt('#ffc64a')], ends = [D.looks.sprite('glow', '#8df0ff'), D.looks.sprite('glow', '#ffd873')], A = new THREE.Vector3(), B = new THREE.Vector3(), all = [...water, ...ends.map(m => ({ off() { m.visible = false; m.position.y = -60; } }))];
  let t = 0, on = false; const rest = () => { for (const q of all) q.off(); };
  return {
    get beat() { return on ? t : -1; },          // seconds since the last jump, or -1 while the combo isn't ready
    step(dt) {
      const [a, b] = D.souls.list, ready = D.rings.both && !D.over && !D.powers.giant; if (!ready) { if (on) { on = false; rest(); } return; } if (!on) { on = true; t = 0; D.game.sfx('stormBolt', { volume: .3 }); } t += dt; if (t > SPARK.every) { t = 0; D.game.sfx('lampFlick', { volume: .22, pitch: 1.5 }); }
      const calm = still(), k = calm ? .5 : t < SPARK.seconds ? 1 - (t / SPARK.seconds) ** 2 * .6 : SPARK.thin, seed = calm ? 0 : Math.floor(D.clock * SPARK.jumps) * 3.7; D.souls.at(a.id, A); D.souls.at(b.id, B); const near = a.a * b.a, down = a.down > 0 || b.down > 0;
      water.forEach((w, i) => { w.m.visible = !down; w.u.A.value.copy(A); w.u.B.value.copy(B); w.u.seed.value = seed + i * 31; w.u.amp.value = .42 + .12 * i; w.u.w.value = t < SPARK.seconds && !calm ? .19 : .05; w.u.a.value = k * near; });
      ends.forEach((m, i) => { m.visible = true; m.position.copy(i ? B : A); m.scale.setScalar((calm ? 1 : .8 + .5 * k + .1 * Math.sin(seed)) * 1.1); m.material.opacity = .8 * near; });
    },
    clear() { on = false; rest(); },
  };
}
