// WHO FIGHTS IN THE TOWER: ordinary enemies of the game (health bar, hits, abilities, pets) with their own body and brain. They pay nothing: up here
// one wins looks, never power. When their health is gone nobody dies: `gone(f)` decides what happens, and until then he stays with one point left.
//   const f = foes.make({ name, hits: how many plain blows of this hero he takes (or hp: times a sailor's), body, think(f, p, dt) -> walking?, size, firm, gone })   f.set(state) · foes.drop(f, puff)
import { ENEMIES } from '../data/enemies.js';
import { enemyStats } from '../scaling.js';
const BASE = 'sailor';
export const turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(Math.sin(b - a), Math.cos(b - a))));
export function createTowerFoes({ env, talking }) {
  const { player, st, enemies } = env, P = player.position, live = []; let clock = 0;
  function make({ name, hp = 1, hits = 0, body: B, think, size = 1, firm = 1, gone, x, z, face = 0, state = 'idle', bar = true, height, ...more }) {
    const b = ENEMIES[BASE], level = Math.max(1, st.lvl), stats = enemyStats(b, level), def = { ...b, ...stats, name, hp: Math.max(4, Math.round(hits ? hits * (st.dmg || 10) : stats.hp * hp)), boss: false, ranged: false, ownMoves: true, steady: true, kbMul: firm, spd: [0, 0], xp: 0, size, level };
    const e = env.local(BASE, x, z, def); e.story = true; e.spawn = 1; e.g.scale.setScalar(1); e.g.traverse(o => { if (o.isMesh && !o.isSprite) o.visible = false; }); if (e.mdl) e.mdl.body.visible = false; if (B) e.g.add(B.root); if (!bar) e.g.traverse(o => { if (o.isSprite) o.visible = false; });
    if (height) for (const o of e.g.children) if (o.isSprite) o.position.y = height;
    const f = { e, B, name, state, t: 0, k: 0, v: 0, face, cd: 1, size, ...more, get x() { return e.g.position.x; }, get z() { return e.g.position.z; }, set(s) { f.state = s; f.t = 0; f.k = 0; }, over: false };
    def.yields = () => { if (!f.over) { f.over = true; e.hp = 1; e.stun = 0; if (st.target === e) st.target = null; gone?.(f); } else e.hp = 1; return true; };
    e.valeThink = (p, dt) => { if (f.over || talking()) { e.stun = 0; } const w = talking() && !f.always ? false : think(f, p, dt); f.t += dt; f.v += ((w ? 1 : 0) - f.v) * Math.min(1, dt * 10); B?.pose(f.state, Math.min(1, f.k), f.v, clock, f); e.g.rotation.y = e.face = f.face; return false; };
    live.push(f); return f;
  }
  function drop(f, puff = false) { const i = enemies.indexOf(f.e); if (i >= 0) enemies.splice(i, 1); f.e.dead = 1; f.e.g.removeFromParent(); const j = live.indexOf(f); if (j >= 0) live.splice(j, 1); if (st.target === f.e) st.target = null; if (puff) env.puff(f.x, f.z); }
  return { make, drop, live,
    to(f, p, x, z, s, dt, near = .12) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; f.face = turn(f.face, Math.atan2(dx, dz), dt * 9); if (d < near) return false; const m = Math.min(d, s * dt); p.x += dx / d * m; p.z += dz / d * m; return true; },
    far: f => Math.hypot(P.x - f.x, P.z - f.z), aim: f => Math.atan2(P.x - f.x, P.z - f.z), look(f, a, dt, r = 9) { f.face = turn(f.face, a, dt * r); },
    update(dt) { clock += dt; }, clear() { while (live.length) drop(live.at(-1)); } };
}
