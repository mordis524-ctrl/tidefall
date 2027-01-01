// THE CHESTS OF HALFSTORM and the tombstones one touches (js/data/land/newvale/chests.js). A part of the land like the others: update, things (what one can use), warm, reset.
import * as THREE from 'three';
import { waiting } from '../../tessSword/rules.js'; import { WORDS } from '../../data/tessSword.js';   // TESSSWORD
import { createLootChest } from '../../fx/lootChest.js';
import { CHESTS, CHEST_WORDS as W } from '../../data/land/newvale/chests.js';
export function createTreasures({ env, H, lift, giants, chests = CHESTS /* another land's own: js/data/land/hoist/chests.js */ }) {
  const root = new THREE.Group(); root.name = 'nv:chests'; lift.addLand(root); const P = env.player.position, book = () => { const h = env.hero(); return h ? ((h.halfstorm ??= {}).chests ??= {}) : {}; };
  const all = chests.map(c => {
    const y = (c.under ? H.tunnels.at(...c.at)?.floor ?? H.groundAt(...c.at) : H.groundAt(...c.at)) + (c.up || 0), box = createLootChest({ scene: root, groundY: () => y, burst() {}, ringFx() {} }), m = box.make(c.at[0], c.at[1], c.face, { kind: c.kind || 'traveler' /* NEWCHESTS */, size: 1.35, bright: .34 });
    m.shaft.visible = false; m.ring.visible = false; return { ...c, y, box, m, open: false };          // no pillar of light: these are meant to be found, not seen from the road
  });
  let clock = 0, hero = null;
  const level = c => Math.abs((lift.heroY ?? 0) - c.y) < 2.5;
  function take(c) {
    if (c.open) return; if (waiting(env.hero())) { env.sfx('lockGroan', { volume: .4 }); env.toast(WORDS.chest); return; } c.open = true; c.box.open(clock); env.sfx('reveal3'); const [x, z] = c.at, dx = P.x - x, dz = P.z - z, l = Math.hypot(dx, dz) || 1, a = x + dx / l * 1.5, b = z + dz / l * 1.5;
    env.paid({ level: c.weapon[1], tier: 'normal' }); env.reward(c.loot, a, b); env.weapon(c.weapon[0], c.weapon[1], a, b, 'chest:' + c.id /* FIRST SWORDS */); book()[c.id] = 1; env.save();
  }
  return {
    all,
    update(dt) { clock += dt; if (env.hero() !== hero) { hero = env.hero(); for (const c of all) if (book()[c.id] && !c.open) { c.open = true; c.box.open(clock); } } for (const c of all) { c.near = Math.hypot(P.x - c.at[0], P.z - c.at[1]); const on = c.near < 70; c.m.root.visible = on; c.m.glow.visible = on && !c.open; if (on) c.box.update(dt, clock); c.m.shaft.visible = c.m.ring.visible = false; } },
    *things() { for (const c of all) if (!c.open && c.near < 3 && level(c)) yield { x: c.at[0], z: c.at[1], up: 1.5, far: 2.6, first: true, text: W.open, run: () => take(c) }; const s = giants?.open; if (s) yield { x: s.at[0], z: s.at[1] + 9, up: 2.2, far: 3.2, text: W.tomb, run: () => giants.call() }; },
    warm() { for (const c of all) c.m.root.visible = true; return []; },
  };
}
