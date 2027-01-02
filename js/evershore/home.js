// NOLAN'S ISLAND AS THE BEGINNING OF THE DEMO (switch `homeStart`): one line in the corner, and a stand-in boat on the big beach that takes him to Halfstorm's pier. Words, places: HOME in js/data/evershore.js.
// The corner, the journal and the roads are the towns' own (js/town/town.js), only with nobody in it. The three days bring the real story: then the boat and the line go.
import * as THREE from 'three';
import { HOME } from '../data/evershore.js';
import { gltfLoader } from '../models.js'; import { toonOf } from '../core.js';
import { createTown } from '../town/town.js'; import { questState } from '../quests/rules.js';
import { createStand } from './stand.js';

const D = Math.PI / 180, B = HOME.boat, U = HOME.use, ID = HOME.quest;
const quest = { id: ID, name: HOME.place.name, giver: null, land: HOME.id, kind: 'main', level: 1, needs: {}, tale: HOME.note, steps: { boat: { note: HOME.note, lead: U.at } }, end: {} };
export function createHome({ env, land, H, lift, root, day = null, day2 = null, day3 = null }) {          // day = day one of the three (js/evershore/dayOne/, switch threeDays). day2, day3 = the days after it (js/evershore/dayTwo/, switch dayTwo), or null
  let left = 1; const boat = new THREE.Group(); boat.name = 'nl:boat'; boat.rotation.order = 'YXZ'; boat.position.set(B.at[0], B.y, B.at[1]); boat.rotation.set(B.lean * D, B.deg * D, 0); root.add(boat);
  gltfLoader.loadAsync(B.file).then(g => { const m = g.scene; m.rotation.y = -Math.PI / 2;          // the file's bow looks along +x, here 0 = out to sea
    m.traverse(o => { if (o.isMesh) { o.material = toonOf(o.material); o.castShadow = o.receiveShadow = true; } }); boat.userData.painted = true; boat.add(m); }).catch(e => console.warn('home, boat:', e.message)).finally(() => { left = 0; });
  const clock = { hour: 11, day: 1, held: true, night: () => false, hold() {}, skip() {} }, town = createTown({ env, land, H, lift, clock, data: { id: HOME.id, places: {}, people: [], guests: day ? [day.who] : [], hour: 11, quiet: true }, guests: day?.guests, quests: { QUESTS: day ? [day.quest, ...(day2 ? [day2.quest] : []), quest] : [quest], SCENES: day?.scenes || [] }, tools: { meet: begin, still: () => !!day?.still() || !!day2?.still() || !!day3?.still() } });
  if (day) { day.town(town); day.over = () => begin(env.hero()); } if (day2) { day2.town(town); day2.over = () => { if (day3) day3.begin(); else { begin(env.hero()); day2.morning(); } }; }          // DAYTWO
  const mine = () => { const h = env.hero(); return h && !env.game.G.quickHero ? h : null; }, stand = createStand({ env, land, H, lift });
  // THREEDAYS: who has a boat on his beach needs no raft. While the first day is not over there is none, and its place is free
  const bumps = day ? [0, 1, 2].map(i => { const c = { x: 0, z: 9999, r: 1.3 }; env.circles.push(c); return [c, B.at[0], B.at[1] - 2 + i * 2]; }) : [], there = () => !day || day.finished && (!day2 || day2.finished && !day3), moor = () => { if (!day) return; const on = there(); boat.visible = on; for (const [c, x, z] of bumps) { c.x = on ? x : 0; c.z = on ? z : 9999; } };
  // the line belongs to the island only: it is begun by hand, and gone from his journal as soon as he sails
  function begin(h) { if (!h || day?.begin(h) || day2?.begin(h) || day3?.on(h)) return; questState(h); h.quests[ID] = { step: 'boat', out: null, t: 0, was: ['boat'] }; h.questsTracked = ID; }
  function sail() { const h = env.hero(); day?.leave(); day2?.leave(); if (h) { delete h.quests?.[ID]; if (h.questsTracked === ID) h.questsTracked = null; } town.leave(U); }
  return { town, parts: [town.part, { ready: () => !left, update(dt) { moor(); stand.update(dt); }, *things() { if (there()) yield { x: U.at[0], z: U.at[1], up: U.up, far: U.far, text: U.text, run: sail }; } }], put: () => !!day?.put() || !!day2?.put() || !!mine() && stand.put() };
}
