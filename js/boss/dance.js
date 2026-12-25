// MOVES THAT MAKE YOU MOVE: shapes on the floor that hit one after another (numbers: js/data/bossMoves.js). Used by the Captain and the Tollkeeper.
// Rules only; looks go through `looks` (js/boss/bossStandIns.js).
// CO-OP: `show` runs in both browsers with the same few numbers (move, place, aim, phase), and each one checks only its own hero.
//   const D = createDance({ id, looks, sfx, shake, hurt, knock, pull, me, jumping, groundY })
//   the brain:   D.pick(e, d) -> the move he wants now, or null      D.tick(dt, d)   how long somebody has stood beside him, and the cooldowns
//                D.begin(e, move, ang) -> his `act`                   D.run(e, dt, share) -> true when the move is over
//   both sides:  D.show(move, x, z, ang, phase, scale)               D.update(dt)
import { BOSS_MOVES } from '../data/bossMoves.js';
import { cue } from './sculptMotion.js';
const TAU = Math.PI * 2, RAD = Math.PI / 180, hyp = Math.hypot;

export function createDance({ id, looks, sfx, shake, hurt, knock, pull, me, jumping, toast }) {
  const M = BOSS_MOVES[id], live = [], cds = {}, told = new Set(); let hug = 0;
  const moves = Object.keys(M).filter(k => M[k].beats);
  const inside = (b, x, z, more = 0) => {
    const dx = x - b.x, dz = z - b.z, d = hyp(dx, dz); if (b.disc) return d < b.disc + more; if (b.ring) return d > b.ring[0] - more && d < b.ring[1] + more;
    return b.lanes.some(a => { const s = dx * Math.sin(b.ang + a * RAD) + dz * Math.cos(b.ang + a * RAD), o = Math.abs(dx * Math.cos(b.ang + a * RAD) - dz * Math.sin(b.ang + a * RAD)); return s > .2 && s < b.length + more && o < b.width / 2 + more; });
  };
  function warn(b) {
    const ask = (x, z, r, a = 0, mid = 0) => { const on = looks.draped?.(x, z, r, a, mid) || {}; return on; };
    if (b.lanes) { for (const a of b.lanes) looks.warnLine(M.warn, b.x, b.z, b.ang + a * RAD, b.length, b.width, b.warn, b.level); return; }
    const r = b.disc || b.ring[1], on = ask(b.x, b.z, r + .5);
    looks.play(M.warn, b.x, b.z, { level: b.level, ground: on.ground, overrides: { shape: b.disc ? 'circle' : 'ring', radius: r, innerRadius: b.disc ? 0 : b.ring[0], duration: b.warn, ...(on.drape && { drape: on.drape }) } });
  }
  function land(b) {   // the water where it hit
    const at = []; if (b.lanes) for (const a of b.lanes) for (let s = 1.6; s < b.length; s += 1.35) at.push([Math.sin(b.ang + a * RAD) * s, Math.cos(b.ang + a * RAD) * s, s / b.length]);
    else { const [r0, r1] = b.disc ? [1.2, b.disc] : b.ring, n = Math.round(r1 * 3.4); for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * ((i + .5) / n)); at.push([Math.sin(a) * r, Math.cos(a) * r, (r - r0) / (r1 - r0)]); } }
    looks.play(M.surf, b.x, b.z, { level: b.level, overrides: { points: at } }); sfx('slam'); sfx('wave', { volume: .5 }); shake(b.disc ? .34 : .24);
  }
  return {
    live, get moves() { return moves; },
    reset() { for (const k of moves) cds[k] = M[k].first; hug = 0; told.clear(); live.length = 0; },
    tick(dt, d) { for (const k in cds) cds[k] -= dt; if (M.hug) hug = d < M.hug.near ? hug + dt : Math.max(0, hug - dt * M.hug.fade); },
    // hugging comes first, then whatever is ready. ph = 0, 1, 2
    pick(ph) {
      if (M.hug && hug > M.hug.limit[ph] && M[M.hug.move].beats[ph]) return M.hug.move;
      return moves.filter(k => k !== M.hug?.move && M[k].beats[ph] && cds[k] <= 0).sort((a, b) => cds[a] - cds[b])[0] || null;
    },
    has: k => !!M[k]?.beats,
    begin(e, k, ang) { const m = M[k], ph = e.phase - 1, beats = m.beats[ph] || m.beats.findLast(Boolean); cds[k] = m.cooldown[ph] || 10; if (k === M.hug?.move) hug = 0; e.face = ang; return { kind: k, dance: true, t: 0, i: 0, ang, m, beats, end: beats.at(-1).at + .3 }; },
    run(e, dt, share) {
      const a = e.act; a.t += dt; const b = a.beats[a.i];
      if (b && a.i && !a.cued && a.t > b.at - Math.min(b.warn, .8)) { a.cued = true; share('cue', a.i % 2 && a.m.clip2 || a.m.clip, b.at - a.t); }
      if (b && a.t >= b.at) { a.i++; a.cued = false; }
      if (a.m.turns) { const n = a.beats[Math.min(a.i, a.beats.length - 1)], k = Math.max(0, Math.min(1, 1 - (n.at - a.t) / .42)); e.face = a.ang + k * TAU * a.m.turns * (a.i % 2 ? -1 : 1); }   // his whole body goes around with the blow
      return a.t >= a.end;
    },
    // both browsers
    show(e, k, x, z, ang, phase, scale) {
      const m = M[k], beats = m.beats[phase - 1] || m.beats.findLast(Boolean); cue(e, m.clip, beats[0].at); if (!told.has(k)) { told.add(k); toast?.(m.say); }
      for (const b of beats) live.push({ ...b, x, z, ang, level: phase, length: m.length, width: m.width, damage: Math.round(m.damage * scale), knock: m.knock, pull: m.pull, reach: m.reach, t: b.at, warned: false });
    },
    update(dt) {
      for (let i = live.length - 1; i >= 0; i--) {
        const b = live[i]; b.t -= dt; if (!b.warned && b.t <= b.warn) { b.warned = true; warn(b); if (b.pull) sfx('seaPull'); }
        const p = me();
        if (b.pull && b.t > .12 && !jumping()) { const dx = b.x - p.x, dz = b.z - p.z, d = hyp(dx, dz); if (d < b.reach && d > 1.6) pull(dx / d * b.pull * dt, dz / d * b.pull * dt); }
        if (b.t > 0) continue; live.splice(i, 1); land(b); if (!jumping() && inside(b, p.x, p.z)) { hurt(b.damage); knock(b.x, b.z, b.knock); }
      }
    },
    clear() { live.length = 0; hug = 0; },
    // for the bots: what a player sees on the floor
    hazards: () => live.filter(b => b.warned).map(b => ({ key: b, t: Math.max(0, b.t), in: (x, z) => inside(b, x, z, .35) })),
  };
}
