// FLOOR 10, NO: a black door that says one word. Six ways through: break it, pick it, push it, ask it the right question, stay with it, or wait.
import { NO } from '../data/tower/play.js';
import { PROPS } from './props.js';

const DOOR = [0, -5.6];
export default async T => {
  const { P, st } = T, gate = T.add(PROPS.gateOfNo(), ...DOOR), { hinge, leaf, plate, crack } = gate.userData; T.put('grayWall', -7.15, DOOR[1], { w: 8.0, block: [8, .5] }); T.put('grayWall', 7.15, DOOR[1], { w: 8.0, block: [8, .5] }); T.block(-2.75, DOOR[1], .9, 1); T.block(2.75, DOOR[1], .9, 1);
  let shut = T.block(...DOOR, 5, .6), open = 0, want = 0, how = null, still = 0, px = P.x, pz = P.z, jolt = 0, shiver = 0, blows = 0, foe = null, hot = 0, creak = 24, tilt = 0, fall = -1;
  T.put('oldChair', -2.6, -8.6, { yaw: .5, block: [.7, .7] }); let board = null; const chalk = mine => { board?.removeFromParent(); board = T.put('chalkboard', 3.7, -8.7, { rows: NO.board, mine, yaw: -.35 }); }; chalk(T.mine.no); T.block(3.7, -8.8, 2.4, .5);
  T.person('no', DOOR[0], DOOR[1] + .1, 0); T.story.quests.book.people.get('no').head = 2.9;
  const soft = n => Math.max(.22, 1 - n / (NO.hp * .9));
  function no(text = 'No.', o = {}) { jolt = 1; T.tower('noKnock'); T.words(text, [0, 3.7, DOOR[1] + .4], { key: 'no', big: true, back: '#2a2636', ink: '#ffd46a', ...o }); }
  function through(way) { if (how) return; how = way; T.mine.no = way; foe && T.foes.drop(foe); foe = null; T.env.bar(null); }
  function opened() { T.unblock(shut); T.tower(how === 'broke' ? 'noFalls' : 'noOpen'); if (how === 'broke') { fall = 0; T.later(.85, () => { T.env.shake(.8); for (let i = 0; i < 14; i++) T.bits.spray('dust', ...T.w(-2 + i * .3, 0).slice(0, 1), .2, T.w(0, DOOR[1] - 2)[1], 3, ['#c8cad4', '#9a9db0'], { speed: 2.4, up: 1, size: .8, life: 1.2, pull: .5 }); }); } else want = 1; T.give('no'); T.done(); T.later(1.2, () => { T.tower('chalk'); chalk(how); T.open(); }); }
  for (const s of ['pushed', 'minded', 'stayed', 'picked']) T.on(s, () => { through(s); if (s === 'minded') shiver = 1.6; T.then(opened); });

  // hitting it: it has a great deal of patience
  function stand() { foe = T.foe({ name: 'No', hp: NO.hp, body: null, x: DOOR[0], z: DOOR[1] + .25, size: 2.6, firm: 0, bar: false, always: true, gone() { through('broke'); T.say('tower.no.broke', opened); }, think(f, p) { p.x = T.w(...DOOR)[0]; p.z = T.w(0, DOOR[1] + .25)[1]; f.e.stun = 0; f.e.kb.set(0, 0, 0); f.face = 0; return false; } }); foe.last = foe.e.hp; foe.e.calm = true; }
  if (T.again) { how = T.mine.no || 'pushed'; T.unblock(shut); if (how === 'broke') fall = 1; else open = want = .85; T.open(true); if (how === 'broke') plate.rotation.z = -.16; } else stand();
  return {
    greet: (p, asking) => how || asking ? null : T.mine.was.no ? 'tower.no.ask' : (T.mine.was.no = 1, 'tower.no'),
    update(dt) {
      const moved = Math.hypot(P.x - px, P.z - pz) > .01; px = P.x; pz = P.z; jolt = Math.max(0, jolt - dt * 3); shiver = Math.max(0, shiver - dt); hot -= dt;
      if (foe && !how) {
        if (foe.e.hp < foe.last - .5) { blows++; hot = 4; still = 0; jolt = Math.max(jolt, .5); T.hide('no'); const s = soft(blows); if (blows % NO.every === 0) no(blows > 90 ? 'no' : blows > 40 ? 'No…' : blows > 20 ? 'No.' : 'NO.', { big: blows < 50, small: blows > 90 }); else T.bits.spray('chip', P.x * .3 + T.w(0, 0)[0] * .7, 1.2 + Math.random(), T.w(0, DOOR[1] + .4)[1], 3, ['#3a3448', '#e0a530'], { speed: 2, up: 2, size: .09, life: .5 }); T.tower('noKnock'); tilt = (1 - foe.e.hp / foe.e.max) * .16; void s; }
        foe.last = foe.e.hp; if (hot < 0) T.hide('no', false); T.env.bar(hot > 0 ? foe.e : null, 'No');
        // nobody says or does anything
        const [, z] = T.l(); if (moved || T.talking || st.jump || st.dodge || st.swing > 0 || st.spin > 0) still = 0; else if (z < 8) { still += dt; if ((creak -= dt) < 0) { creak = 17 + Math.random() * 9; if (still > 15) { T.tower('noCreak'); jolt = .25; } } if (still > NO.wait * .8 && !gate.said) { gate.said = true; T.words('…', [0, 3.7, DOOR[1] + .4], { key: 'no', back: '#2a2636', ink: '#ffd46a', life: 3 }); } if (still > NO.wait) { through('waited'); T.say('tower.no.waited', opened); } }
      }
      open += Math.max(-dt, Math.min(dt * .8, want - open)); const e = open * open * (3 - 2 * open), t = T.clock, listen = !how && T.talking ? Math.sin(t * 1.4) * .012 : 0;
      hinge.rotation.y = e * 1.75 + listen; leaf.position.z = jolt * .1 * Math.sin(t * 60); leaf.rotation.z = tilt * .25 + (shiver > 0 ? Math.sin(t * 46) * .012 * Math.min(1, shiver) : 0); plate.rotation.z = -tilt + Math.sin(t * 30) * jolt * .05 + (how === 'broke' ? -.16 : 0);
      crack.material.opacity = (.75 + .2 * Math.sin(t * 1.3)) * (1 - e); if (fall >= 0) { fall = Math.min(1, fall + dt / .85); gate.children[0].rotation.x = -fall * fall * 1.5; crack.visible = false; if (fall >= 1) leaf.position.set(2.3, 0, 0); }
    },
    leave() { T.env.bar(null); },
  };
};
