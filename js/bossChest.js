// BOSS CHEST (Dec 20, owner): when a boss dies, a glowing treasure chest appears where it fell (instead of the old
// "Open expedition treasure" button). Click it or walk up to it: the lid swings open and the treasure reveal plays.
// The loot itself was already given at the boss kill (js/treasure.js award), so the chest only opens the reveal.
//   const chest = createBossChest({ scene, groundY, burst, ringFx, sfx, walkable, collide, onOpen });
//   chest.spawn(x, z, avoid)   avoid = [x, z] to keep clear of (the portal home)
//   chest.clickAt(p)           a click at ground point p: returns the chest's spot if the click was on it, else null
//   chest.update(dt, t, heroPos, live)   chest.clear()   chest.waiting (true while it stands unopened)
import * as THREE from 'three';
import { createLootChest } from './fx/lootChest.js';

const OPEN_M = 2.1, CLICK_M = 2, AWAY_M = 2.8;

export function createBossChest({ scene, groundY, burst, ringFx, sfx, walkable, collide, onOpen }) {
  const look = createLootChest({ scene, groundY, burst, ringFx });
  let spot = null, clicked = false, wasAway = false, opened = false, openT = -1;
  const clear = p => { const q = { x: p[0], z: p[1] }; if (!walkable(q.x, q.z)) return false; collide(q, .9); return Math.hypot(q.x - p[0], q.z - p[1]) < .05; };
  function spawn(x, z, avoid = null) {
    const far = p => !avoid || Math.hypot(p[0] - avoid[0], p[1] - avoid[1]) > 3.2;
    const tries = [[x, z], [x + 2.5, z], [x - 2.5, z], [x, z + 2.5], [x, z - 2.5], [x + 2, z + 2], [x - 2, z + 2]];
    const [cx, cz] = tries.find(p => clear(p) && far(p)) || tries.find(clear) || [x, z];
    spot = { x: cx, z: cz }; clicked = false; wasAway = false; opened = false; openT = -1;
    look.make(cx, cz, 0, { size: 1.6, bright: 1.35 });
    ringFx(cx, cz, .3, 3.5, new THREE.Color(2.4, 1.8, .5), .8, groundY(cx, cz) + .1);
    sfx('lootRare');
  }
  return {
    spawn,
    get waiting() { return !!spot && !opened; },
    get spot() { return spot; },   // for automated checks
    clickAt(p) {
      if (!spot || opened || Math.hypot(p.x - spot.x, p.z - spot.z) > CLICK_M) return null;
      clicked = true; return spot;
    },
    // live = the game is running (not paused). The lid's short wait before the reveal counts even while paused
    // (an egg hatch screen can pause the game right then); the reveal itself waits until the game is free.
    update(dt, t, hp, live = true) {
      look.update(live ? dt : 0, t);
      if (!spot) return;
      if (opened) { if (openT >= 0 && (openT -= dt) <= 0) { openT = -1; onOpen(); } return; }
      if (!live) return;
      const d = Math.hypot(hp.x - spot.x, hp.z - spot.z);
      if (d > AWAY_M) wasAway = true;
      // opens when you walk up to it (after being away from it once, so it doesn't pop open under the hero
      // who just killed the boss next to it) or when you clicked it and reached it
      if (d < OPEN_M && (wasAway || clicked)) { opened = true; look.open(); sfx('chestOpen'); openT = .9; }
    },
    clear() { look.remove(); spot = null; opened = false; openT = -1; },
  };
}
