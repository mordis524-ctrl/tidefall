// WHAT HALFSTORM SHOWS OF THE STORIES THAT BEGIN IN HOIST (switch `hoist`): the roll of cloth at the mill, a mill that stops, three trees the storm threw down, a trap in the grass, and the way into the village.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LOGS, TRAP, lie, logBoxes } from '../../data/quests/hoist/wood.js'; import { CLOTH } from '../../data/quests/hoist/mill.js';
import { count } from '../../fame/rules.js'; import { storyState } from '../../story/facts.js';
const col = (g, c) => { const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
export function createHoistTales({ root, H, toast, sfx }) {
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true }), show = (L, name, x, z, turn = 0, up = 0) => { const o = new THREE.Mesh(mergeGeometries(L), paint); o.position.set(x, H.groundAt(x, z) + up, z); o.rotation.y = turn; o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'nv:' + name; root.add(o); return o; };
  const logs = LOGS.map((l, i) => {
    const L = [col(new THREE.CylinderGeometry(.42, .62, 9, 10).rotateZ(Math.PI / 2), '#7a5a48'), col(new THREE.CylinderGeometry(.4, .4, .05, 12).rotateZ(Math.PI / 2).translate(4.52, 0, 0), '#e0b98a'), col(new THREE.CylinderGeometry(.46, .46, 5.4, 8, 1, true, -.6, 1.2).rotateZ(Math.PI / 2).translate(-.8, .1, 0), '#6f9a5a')];
    for (let k = 0; k < 9; k++) { const a = k * .7; L.push(col(new THREE.ConeGeometry(.12, 1.5 + .5 * Math.sin(k * 3), 5).rotateZ(Math.PI / 2 + .5 * Math.cos(a)).rotateX(a).translate(-5, .5 * Math.sin(a), .5 * Math.cos(a)), '#5f4438')); } for (let k = 0; k < 4; k++) L.push(col(new THREE.CylinderGeometry(.07, .12, 1.1, 6).rotateX(.7 * (k % 2 ? 1 : -1)).translate(-1.5 + k * 1.5, .7, (k % 2 ? .3 : -.3)), '#6e5040'));
    const o = show(L, 'stormlog', l.at[0], l.at[1], l.turn, .42), rope = new THREE.Mesh(new THREE.TorusGeometry(.6, .07, 6, 18).rotateY(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#f0d9a0' })); rope.userData.painted = true; rope.visible = false; o.add(rope); const bow = rope.clone(); bow.position.x = .22; rope.add(bow); return { ...l, o, rope, id: 'hoist.log' + i };
  });
  // nobody walks through them, and when they have been hauled away the ground is free again
  function shut(on) { if (lie.gone !== on && lie.set) return; lie.gone = !on; lie.set = true; H.block('stormlogs', on ? logBoxes(H.groundAt) : null); } shut(true);
  const trap = show([col(new THREE.TorusGeometry(.42, .05, 6, 20).rotateX(Math.PI / 2), '#5a5568'), ...Array.from({ length: 12 }, (_, i) => col(new THREE.ConeGeometry(.05, .2, 4).translate(.42 * Math.cos(i * .524), .1, .42 * Math.sin(i * .524)), '#8a86a0')), ...Array.from({ length: 7 }, (_, i) => col(new THREE.CylinderGeometry(.008, .008, .34, 3).rotateZ(1.1 + .2 * i).translate(.3 + .02 * i, .13, .16 - .05 * i), '#eef2ff'))], 'trap', TRAP[0], TRAP[1], 0, .04);
  const cloth = show([col(new THREE.CylinderGeometry(.34, .34, 2.1, 14).rotateZ(Math.PI / 2).translate(0, .34, 0), '#efe2c4'), col(new THREE.CylinderGeometry(.35, .35, .1, 14).rotateZ(Math.PI / 2).translate(-.5, .34, 0), '#c9654f'), col(new THREE.CylinderGeometry(.35, .35, .1, 14).rotateZ(Math.PI / 2).translate(.5, .34, 0), '#c9654f')], 'sailcloth', CLOTH[0] - .5, CLOTH[1] - .5, Math.PI / 4); let mill = null, speed = 1;
  return {
    exits: [{ at: [-166, 157], far: 5, up: 1.6, text: 'Go into Hoist', zone: 'hoist', spot: 'gate', name: 'Hoist' }],
    get millSpeed() { return speed; },
    *things(town) {
      const h = town.hero, q = h.quests?.['hoist.wood']; if (!q || q.out) return; for (const l of logs) if (!h.story.done[l.id] && q.step === 'logs') yield { x: l.at[0], z: l.at[1], up: 1.4, far: 4.6, text: 'Tie a rope around it', run() { storyState(h).done[l.id] = 1; count(h, 'stormlog'); l.rope.visible = true; sfx?.('lockGroan', { volume: .3 }); const n = logs.filter(x => h.story.done[x.id]).length; toast(n < 3 ? `That’s ${n === 1 ? 'one' : 'two'}. There ${3 - n === 1 ? 'is one' : 'are two'} more in here somewhere.` : 'That’s all three.'); } };
      if (!h.story.done['hoist.trap']) yield { x: TRAP[0], z: TRAP[1], up: .8, far: 2.6, first: true, text: 'Look at this', run() { h.story.done['hoist.trap'] = 1; toast('An iron trap, covered over with leaves. There’s silver hair caught in its teeth.'); } };
    },
    story(hero, e, town) {
      const p = hero.story.picks || {}, w = p['hoist.wood']; for (const l of logs) { l.rope.visible = !!hero.story.done[l.id]; l.o.visible = !w || w === 'cut'; } shut(!w || w === 'cut'); trap.visible = w !== 'gone'; cloth.visible = p['hoist.mill'] !== 'taken' && p['hoist.mill'] !== 'truth'; void town;
      mill ||= root.getObjectByName('nv:sails') || (() => { let m = null; root.traverse(o => { if (/sails$/.test(o.name)) m = o; }); return m; })(); speed = p['hoist.mill'] === 'truth' || p['hoist.mill'] === 'taken' ? 0 : 1; if (mill) mill.userData.speed = speed;
    },
  };
}
