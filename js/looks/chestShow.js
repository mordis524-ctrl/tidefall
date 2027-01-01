// NEWCHESTS, the test (?chestShow): the three sculpted chests side by side on Halfstorm's landing (CHEST_ROW in js/data/land/newvale/chests.js). Open and shut as often as one likes: no loot, nothing is saved.
// Only fetched when the link asks for it, nothing of the game.
import { createLootChest } from '../fx/lootChest.js';
import { CHEST_ROW } from '../data/land/newvale/chests.js';
export function createChestShow({ root, H, player, sfx }) {
  let clock = 0; const put = c => { const m = c.box.make(c.at[0], c.at[1], c.face, { kind: c.kind, size: 1.35, bright: .34 }); m.shaft.visible = m.ring.visible = false; c.open = false; };
  const row = CHEST_ROW.map(c => ({ ...c, box: createLootChest({ scene: root, groundY: H.groundAt, burst() {}, ringFx() {} }) })); row.forEach(put);
  return {
    row, update(dt) { clock += dt; for (const c of row) { c.box.update(dt, clock); } },
    *things() { const P = player.position, near = row.map(c => [Math.hypot(P.x - c.at[0], P.z - c.at[1]), c]).sort((a, b) => a[0] - b[0])[0]; if (near[0] < 2.6) { const c = near[1]; yield { x: c.at[0], z: c.at[1], up: 1.5, far: 2.6, first: true, text: `${c.open ? 'Shut' : 'Open'} ${c.name}`, run() { if (c.open) put(c); else { c.open = true; c.box.open(clock); sfx('reveal3'); } } }; } },
  };
}
