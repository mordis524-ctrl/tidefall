// OPEN CAMERA, the practice yard near the start: four straw figures that never fall and never hit back. One stands alone, three stand together.
// To the game they are enemies (damage, lock on, skills, everything works on them); only their looks and their patience are different.
import * as THREE from 'three';
import { sculpt } from '../land/bloom/kit.js';
import { NEW } from '../data/newLooks.js';

const RING = [-8, 88, 4.6];          // middle x, z, and how wide

export const YARD = [[-12.4, 101.6, .9], [-2.6, 102.6, -.9], [-1.4, 100.9, -1.0], [-2.9, 104.6, -.8]];
// DASHHIT: six in a wide ring to dash from one to the next, on the open meadow a little farther on
if (NEW.dashHit) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; YARD.push([RING[0] + Math.sin(a) * RING[2], RING[1] + Math.cos(a) * RING[2], a + Math.PI]); }
const STRAW = ['#a8742c', '#d8a03c', '#f4cc64', '#fce89c'], SACK = ['#b08a5c', '#dcb888', '#f6dfb4'], WOOD = ['#5c3824', '#84543a', '#a87450'], ROPE = ['#7c4c2c', '#a87040'], RED = ['#a82c30', '#d84840'], INK = ['#2c1c28', '#3c2834'];
const look = () => sculpt(o => {
  o.rod(WOOD, .09, .075, 1.0, 0, .45, 0); o.rod(WOOD, .30, .24, .12, 0, .05, 0, { n: 8 });                              // the post and its foot
  o.ball(SACK, .40, 0, 1.10, 0, { size: [1, 1.12, .82] }); o.ring(ROPE, .385, .035, 0, .93, 0, { turn: [Math.PI / 2, 0, 0], size: [1, .84, 1] });      // a full sack, tied round the middle
  o.rod(WOOD, .055, .055, 1.62, 0, 1.38, 0, { turn: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) { o.ball(STRAW, .15, s * .80, 1.38, 0, { size: [1.25, 1, 1] }); o.ring(ROPE, .10, .03, s * .64, 1.38, 0, { turn: [0, Math.PI / 2, 0] }); for (let i = 0; i < 6; i++) { const a = i * 1.05; o.rod(STRAW, .03, .008, .26, s * .98, 1.38 + .09 * Math.sin(a), .09 * Math.cos(a), { n: 5, turn: [.5 * Math.cos(a), 0, -s * Math.PI / 2 + .5 * Math.sin(a) * s] }); } }
  o.ball(SACK, .27, 0, 1.80, 0, { size: [1, 1.05, .95] }); o.ring(ROPE, .17, .035, 0, 1.56, 0, { turn: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 11; i++) { const a = i * .571; o.rod(STRAW, .035, .008, .32, .15 * Math.sin(a), 2.06, .15 * Math.cos(a), { n: 5, turn: [.75 * Math.cos(a), 0, -.75 * Math.sin(a)] }); }            // a straw mop on his head
  for (const s of [-1, 1]) for (const t of [-1, 1]) o.box(INK, .13, .032, .03, s * .10, 1.83, .245, { r: .01, turn: [-.05, 0, t * .75] });                         // crossed eyes, a patient mouth
  o.box(INK, .15, .03, .03, 0, 1.70, .25, { r: .01 }); o.ring(RED, .19, .035, 0, 1.12, .315, { turn: [-.05, 0, 0] }); o.ball(RED, .065, 0, 1.12, .325, { size: [1, 1, .5] });
}, { ink: .028, shadow: true });

export function createDummies(O) {
  const { game, enemies } = O, all = []; let wait = 0;
  function put(k) {
    const [x, z, turn] = YARD[k]; game.makeEnemy('sailor', x, z); const e = enemies[enemies.length - 1]; if (e.mdl?.body) e.mdl.body.visible = false;
    for (const c of e.g.children) if (c.isSprite) c.visible = false; const body = all[k]?.body || look() /* SPEED: he keeps his straw when he is put up again */, hang = new THREE.Group(); hang.add(body); e.g.add(hang); Object.assign(e, { lab: true, hp: 99999, max: 99999, spd: 0, baseSpd: 0, elite: null });
    all[k] = { e, x, z, turn, body, hang, a: 0, b: 0, va: 0, vb: 0 };
  }
  return {
    step(dt) {
      if ((wait -= dt) < 0) { wait = .6; const near = Math.hypot(O.P.x - YARD[0][0], O.P.z - YARD[0][1]) < 55; if (near) YARD.forEach((_, k) => { const d = all[k]; if (!d || d.e.dead || !enemies.includes(d.e)) put(k); }); }
      for (const d of all) { if (!d) continue; const { e } = d; if (e.dead) continue;
        // a blow bends him away from it, and he swings back
        const c = Math.cos(e.g.rotation.y), s = Math.sin(e.g.rotation.y), kx = e.kb.x, kz = e.kb.z; if (Math.hypot(kx, kz) > .05) { d.vb += (kx * c - kz * s) * 1.1; d.va += (kx * s + kz * c) * 1.1; } e.kb.set(0, 0, 0);
        d.va += (-d.a * 150 - d.va * 7) * dt; d.vb += (-d.b * 150 - d.vb * 7) * dt; d.a += d.va * dt; d.b += d.vb * dt; const m = .6; d.a = Math.max(-m, Math.min(m, d.a)); d.b = Math.max(-m, Math.min(m, d.b));
        e.hp = e.max; e.atk = 99; e.stun = Math.max(e.stun || 0, .2); e.spd = 0; e.g.position.x = d.x; e.g.position.z = d.z; d.hang.rotation.set(d.a, 0, -d.b); d.body.rotation.y = d.turn - e.g.rotation.y; }
    },
  };
}
