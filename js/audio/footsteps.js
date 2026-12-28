// FREESOUNDS: the hero's footsteps. Nobody counts time here: his real feet are watched after his body has been posed, whatever moves him (run, walk, one weapon
// or two), and a step is heard in the frame a foot has come down. In the air, in a dodge, in a leap or standing still there is none.
//   const steps = createFootsteps({ G, st, player, heroModel, sfx, floor });   steps.update(dt)   once a frame, after heroModel.update
// Numbers: STEPS in js/data/freeSounds.js. The floor: js/audio/floor.js.
import * as THREE from 'three';
import { STEPS as S } from '../data/freeSounds.js';

const V = new THREE.Vector3(), O = new THREE.Vector3();
// One foot, pure: y = how high it is. Tells once when it touches the ground: it comes down fast and is suddenly stopped (the heel), long before it lies flat.
// low, high and the fastest fall follow the last strides, so every gait finds its own measure
export function createFoot() {
  let low = null, high = 0, up = false, last = 0, fast = 0;
  return {
    step(y, dt) {
      if (low === null) { low = high = last = y; fast = 0; return false; }
      const k = Math.min(1, dt * .9); low = y < low ? y : low + (high - low) * k * .25; high = y > high ? y : high - (high - low) * k;
      const range = high - low, share = range > 1e-4 ? (y - low) / range : 0, fall = (last - y) / dt; last = y;
      if (share > S.lift && range > S.least) { if (!up) fast = 0; up = true; } fast = Math.max(fast, fall);
      if (up && fast > 0 && share < S.lift && (fall < fast * S.stop || share < S.touch)) { up = false; return true; } return false;
    },
    rest() { low = null; up = false; },
  };
}
export function createFootsteps({ G, st, player, heroModel, sfx, floor }) {
  let body = null, feet = [], since = 9, was = false; const heard = [];
  function wear(b) { body = b; feet = []; const all = []; b.traverse(o => { if (o.isBone) all.push(o); }); for (const side of ['Left', 'Right']) { const foot = all.find(o => new RegExp(side + 'Foot$', 'i').test(o.name)), toe = all.find(o => new RegExp(side + 'ToeBase$', 'i').test(o.name)); if (foot) feet.push({ bones: toe ? [foot, toe] : [foot], ...createFoot() }); } }
  const air = () => !!(st.jump || st.dodge || G.open?.flying || G.vale?.lift?.air != null || st.dead);
  return {
    heard,          // for checks: the last steps, [seconds, floor, loudness]
    update(dt) {
      const b = heroModel.body; if (!b || !(dt > 0)) return; if (b !== body) wear(b); since += dt;
      const walks = G.heroWalk && G.running && !G.paused && !air() && !(st.spin > 0) && !(st.frozen > 0); if (!walks) { if (was) for (const f of feet) f.rest(); was = false; return; } was = true;
      player.getWorldPosition(O);
      for (const f of feet) {
        let y = 1e9; f.bones.forEach((o, i) => { o.updateWorldMatrix(true, false); y = Math.min(y, V.setFromMatrixPosition(o.matrixWorld).y - O.y - (i ? 0 : f.ankle ?? 0)); });
        if (f.bones.length > 1) { const a = V.setFromMatrixPosition(f.bones[0].matrixWorld).y - V.setFromMatrixPosition(f.bones[1].matrixWorld).y; f.ankle = Math.min(f.ankle ?? 9, Math.max(.02, a)); if (f.ankle > 1) f.ankle = 0; }
        if (!f.step(y, dt) || since < S.apart) continue;
        const pace = G.open?.run?.dir ? Math.min(1, G.open.run.pace) : 1, on = floor(player.position.x, player.position.z), volume = S.slow + (S.fast - S.slow) * pace; since = 0;
        sfx('step' + on + '|', { volume }); heard.push([G.t, on, volume]); if (heard.length > 60) heard.shift();
      }
    },
  };
}
