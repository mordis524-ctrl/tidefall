// THE SMALL MOVING THINGS IN THE CHECKROOM: chests and their lids, words on the signs, a drawer that sticks, a drawer with your name on it, the chest under the bathtub,
// and the third secret: a very small box, which nobody may put down, and a tortoise who hasn't gotten up in a long while.
// The models bring the parts (names and how far they move: `moves` in assets/models/blender/redmoon/checkroom_*.json). js/dungeons/checkroom.js asks here:
//   const nodes = createNodes({...})   nodes.arrive()  nodes.leave()  nodes.update(dt)  nodes.offers(see)  nodes.held() = what the button says while he carries the box
import * as THREE from 'three';
import { crate } from './checkBodies.js';
import { made, card, wash, write } from '../tower/props.js';
import { petState, owns } from '../pets/eggs.js';
import { PET_ORDER, PET_RARITY } from '../data/eggDrops.js';

const soft = k => k * k * (3 - 2 * k), X = new THREE.Vector3(), LID = -1.75;
export function createNodes({ env, rooms, hands, mine, keep, at, get }) {
  const { sfx, st, player } = env, P = player.position, extra = []; let k = {}, box = null, meal = null, trunk = null;
  const cur = () => get.cur, node = n => rooms.node('check.' + cur(), n), info = () => rooms.room('check.' + cur()).info, add = o => { o.traverse(m => { m.userData.painted = true; }); rooms.room('check.' + cur()).root.add(o); extra.push(o); return o; };
  const slide = (id, on, dt, long = .8) => k[id] = Math.max(0, Math.min(1, (k[id] ?? (on ? 1 : 0)) + (on ? dt : -dt) / long)), scene = () => env.game.G.vale?.story?.quests?.talk?.state?.scene || '';

  // ---- the chest under the bathtub: the tub stands on it until somebody pulls it up ----
  function smallTrunk() {
    const root = new THREE.Group(), lid = new THREE.Group(), C = '#4f7a4a', D = '#3c6040', B = '#e0a530'; root.add(made((put, line) => { put('box', D, [0, .25, 0], [1.2, .5, .7]); for (const x of [-.42, 0, .42]) put('box', B, [x, .25, 0], [.09, .52, .73]); put('box', '+#ffd070', [0, .505, 0], [1.08, .02, .58]); put('box', C, [0, .1, 0], [1.24, .08, .74]); line(B, [[-.62, .3, .12], [-.72, .24, .12], [-.72, .24, -.12], [-.62, .3, -.12]], .022); line(B, [[.62, .3, .12], [.72, .24, .12], [.72, .24, -.12], [.62, .3, -.12]], .022); }));
    lid.position.set(0, .5, -.35); lid.add(made(put => { for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 1.9; put('box', i % 2 ? C : D, [0, .05 + Math.cos(a) * .19, .35 + Math.sin(a) * .33], [1.2, .09, .22], [a, 0, 0]); } for (const x of [-.42, 0, .42]) for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 1.9; put('box', B, [x, .065 + Math.cos(a) * .2, .35 + Math.sin(a) * .345], [.09, .09, .2], [a, 0, 0]); } put('box', B, [0, .04, .72], [.18, .2, .05]); put('ball', '#5a3a1c', [0, .02, .75], [.03, .045, .02]); })); root.add(lid);
    const tag = card(.34, .2, (g, w, h) => { wash(g, w, h, '#f7ecd2', 3); write(g, 'KEEP DRY', w / 2, h / 2 + 1, w * .86, 8, '#8a2a3a', 'Nunito, sans-serif', 900); }); tag.position.set(.33, .16, .385); tag.rotation.z = -.14; root.add(tag); root.userData.lid = lid; return root;
  }

  // ---- the very small box ----
  const home = () => mine().box;
  function setBox(spot) { box?.o.removeFromParent(); const o = crate('lettuce'); o.position.set(spot[0], 0, spot[1]); add(o); box = { o, at: spot }; }
  function back(x, z) { env.puff(x, z); sfx('poof'); env.toast('It’s gone back to where it was. It does say PLEASE'); if (cur() === 'heavy') setBox(home()); }
  function takeBox() { box.o.removeFromParent(); box = null; hands.take({ name: 'lettuce', mesh: crate('lettuce'), slow: .7, lettuce: true, onDown: back, onThrow: back }); env.toast('FRAGILE. PLEASE DON’T PUT DOWN. It’s for Express'); }
  function feed() {
    const m = mine(), [x, z] = info().spots.tortoise; m.done.lettuce = 1; hands.drop(true); const o = crate('lettuce'); o.position.set(x + .1, 0, z - .35); add(o); meal = { o, t: 0 }; sfx('soulChime'); keep(); k.tortoise = 0;
    env.toast('Express looks at the lettuce. He looks at you. Then he gets up');
  }
  function takeEgg() { const h = env.hero(), id = PET_ORDER.find(p => PET_RARITY[p] === 'Common' && !owns(h, p)); mine().done.egg = 1; sfx('victory'); if (id) { petState(h).eggs.push(id); env.toast('An egg, still warm! Open Pets in the pause menu to hatch it'); } else { env.gold(150); env.toast('It’s a very round stone. Somebody left 150 gold under it'); } keep(); }

  return {
    // a Porter has gone home, and somebody has to hold this one now
    porterLeft(x, z) { const r = rooms.room('check.heavy'), m = mine(); if (m.done.lettuce) return; m.box = [+Math.max(-9.6, Math.min(9.6, x - r.x)).toFixed(2), +Math.max(-6, Math.min(6.4, z - r.z)).toFixed(2)]; if (!env.canStand(r.x + m.box[0], r.z + m.box[1])) m.box = [-7.4, 1.6]; if (cur() === 'heavy') setBox(m.box); env.toast('“Oh! And this one’s for Express. It’s lettuce. PLEASE don’t put it down.”'); keep(); },
    get chest() { return trunk; },
    arrive() {
      k = {}; const m = mine(), I = info(); if (!I) return; k.tortoise = m.done.lettuce ? 1 : 0;
      for (const s of I.signs || []) { const c = card(s.w, s.h, (g, w, h) => { wash(g, w, h, '#f5e6c4', 6); g.strokeStyle = '#8a4a34'; g.lineWidth = 2.5; g.strokeRect(4, 4, w - 8, h - 8); const W = s.text.split(' '), n = Math.ceil(W.length / 2), L = W.length > 2 ? [W.slice(0, n).join(' '), W.slice(n).join(' ')] : [s.text]; L.forEach((l, i) => write(g, l, w / 2, h * (L.length > 1 ? .3 + .42 * i : .52), w * .84, 24, '#a82a3a', 'Nunito, system-ui, sans-serif', 900)); }, { px: 160 }); c.children[0].position.y = 0; const b = made(put => put('box', '#7a4a34', [0, 0, -.035], [s.w + .1, s.h + .1, .05])); c.add(b); c.position.set(...s.at); c.rotation.set(s.tilt || 0, s.turn || 0, 0, 'YXZ'); add(c); }
      const tub = get.loads?.find(l => l.over); trunk = tub ? add(smallTrunk()) : null; if (trunk) { trunk.position.set(tub.at[0], 0, tub.at[1]); trunk.rotation.y = .35; }
      if (cur() === 'heavy' && m.box && !m.done.lettuce && !hands.held?.lettuce) setBox(m.box); const egg = node('egg'); if (egg) egg.visible = false;
    },
    leave() { for (const o of extra.splice(0)) o.removeFromParent(); box = meal = trunk = null; },
    update(dt) {
      const m = mine(), lid = node('chest_lid'), M = info()?.moves || {}, open = !!m.done['chest ' + cur()];
      if (lid) { const a = M.chest_lid.about || 0, e = soft(slide('lid', open, dt, .6)); lid.quaternion.setFromAxisAngle(X.set(Math.cos(a), 0, -Math.sin(a)), (M.chest_lid.turnX || LID) * e); } if (trunk) trunk.userData.lid.rotation.x = LID * soft(slide('lid', open, dt, .6));
      const move = (name, on, long) => { const o = node(name), v = M[name]; if (!o || !v) return 0; const u = o.userData; u.at0 ||= o.position.clone(); const e = soft(slide(name, on, dt, long)); o.position.set(u.at0.x + (v.x || 0) * e, u.at0.y + (v.y || 0) * e, u.at0.z + (v.z || 0) * e); return k[name]; };
      if (cur() === 'underT') { const on = /^check\.drawer\.(open|pocket)/.test(scene()); if (on !== !!k.was) { k.was = on; sfx(on ? 'door_open' : 'block'); } const e = move('drawerT', on, .9), o = node('drawerT'); if (o && e > 0 && e < 1 && on) o.position.z += Math.sin(e * 40) * .008 * (1 - e); }      // it sticks a little
      if (cur() === 'hoist') { const on = !!get.boss?.tug; if (on !== !!k.was) { k.was = on; sfx(on ? 'turn' : 'slam'); } move('drawer', on, on ? 1.4 : .3); }
      if (cur() === 'animals') {
        const o = node('tortoise'), egg = node('egg'); if (o) { const e = move('tortoise', !!m.done.lettuce, 2.8), w = e > 0 && e < 1; o.rotation.z = w ? Math.sin(e * 13) * .07 * (1 - e) : 0; o.rotation.x = w ? -Math.sin(e * Math.PI) * .10 : 0; if (egg) egg.visible = e > .35 && !m.done.egg; if (w && !k.dust) { k.dust = true; o.getWorldPosition(X); env.puff(X.x + .5, X.z + .6); } }
        if (meal) { meal.t += dt; const bite = Math.min(5, Math.floor(meal.t / 1.1)); meal.o.scale.setScalar(Math.max(.01, 1 - bite * .2) * (1 + .05 * Math.max(0, .2 - meal.t % 1.1))); if (bite >= 5) { meal.o.removeFromParent(); meal = null; } }
      }
    },
    offers(see) { if (box) see(box.at, 'Take the small box', takeBox); const m = mine(); if (cur() === 'animals' && m.done.lettuce && !m.done.egg && k.tortoise >= 1) see(info().spots.tortoise, 'Take the egg', takeEgg); },
    held(x, z) { if (cur() !== 'animals' || !hands.held?.lettuce) return null; const r = rooms.room('check.animals'), [a, b] = info().spots.tortoise, d = Math.hypot(x - r.x - a, z - r.z - b); return d < 2.6 ? { d, offer: { name: 'Give Express his lettuce', run: feed } } : null; },
  };
}
