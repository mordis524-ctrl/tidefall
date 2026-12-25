// WASD: pure rule for holding left click. Of the enemies the basic attack can reach, the one nearest the cursor; an enemy
// behind the hero (away from the cursor) only counts when the cursor is close to it.
export function pickInReach(enemies, hero, cursor, reach, cursorReach) {
  let best = null, near = Infinity;
  for (const e of enemies) {
    if (e.peace) continue;   // PEACE: nobody hits those by accident
    if (e.dead || e.spawn < 1) continue;
    const p = e.g.position, dx = p.x - hero.x, dz = p.z - hero.z;
    if (Math.hypot(dx, dz) > reach) continue;
    const c = Math.hypot(p.x - cursor.x, p.z - cursor.z);
    if (c > cursorReach && dx * (cursor.x - hero.x) + dz * (cursor.z - hero.z) <= 0) continue;
    if (c < near) { near = c; best = e; }
  }
  return best;
}
