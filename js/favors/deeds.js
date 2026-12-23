// FAVORS, what each one does and when: a short list of moments ([seconds, what]) and what goes on in between.
// No pictures here. Numbers: js/data/favors.js. Enemy effects: js/favors/sway.js.
//   c = one call: { f (the favor with its answer), P (its numbers), B (its moments), x, z, a, dmg, t, foes, mine, sway, env, blow(e, share) ... }
// c.mine = called by this browser's own hero: only then are the hero's own numbers touched.
import { BEATS } from '../data/favors.js';

const far = (e, x, z) => Math.hypot(e.g.position.x - x, e.g.position.z - z);
const self = c => c.env.player.position;
export const DEEDS = {
  goodEvening: { pick: (c, s) => s.near(c.x, c.z, 11, c.P.targets), at: (c, s) => [[c.B.blow, () => {
    c.foes.forEach((e, i) => { if (!s.alive(e)) return; if (c.P.faint && i === 0 && !s.big(e)) s.fall(e, c.P.run); else s.scare(e, c.from?.[i] || { x: c.x, z: c.z }, c.P.run); s.mark(e, c.P.mark, c.P.markFor, 1, 'evening'); }); }]] },

  lightsOn: { at: () => [], during(c, s, t) {
    if (t < c.B.blow || t > c.B.blow + c.P.last) return; for (const e of s.near(c.x, c.z, c.P.radius)) { s.bare(e); s.mark(e, c.P.more, .25, 0, 'light'); }
    const { st } = c.env, p = self(c); if (!st.dead && Math.hypot(p.x - c.x, p.z - c.z) < c.P.radius) st.hp = Math.min(st.maxHp, st.hp + st.maxHp * c.P.heal * c.dt); } },

  ninthPrompt: { pick: (c, s) => s.near(c.x, c.z, c.P.radius), at: (c, s) => { const n = Math.round(c.P.burn / .6), dead = e => c.f.undead.includes(e.type), list = [];
    // morning reaches them one after the other, the way light would
    list.push([c.B.blow, () => { c.foes = s.near(c.x, c.z, c.P.radius); for (const e of c.foes) c.later(far(e, c.x, c.z) / c.P.radius * .4, () => { s.hurt(e, c.dmg * c.P.dmg, c, 1.5, c.P.stun, 'heavy'); c.lit?.(e, dead(e)); }); }]);
    for (let i = 1; i <= n; i++) list.push([c.B.blow + .4 + i * .6, () => { for (const e of c.foes) if (dead(e)) s.hurt(e, c.dmg * c.P.undead / n, c, 0, 0, 'none', { color: '#ffd08a', outline: '#5a1c10', size: 22 }); }]); return list; } },

  nobodyMissesIt: { pick: (c, s) => { const e = s.strongest(s.near(c.x, c.z, 13)); return e ? [e] : []; }, at: (c, s) => [[c.B.blow, () => { const e = c.foes[0]; if (!s.alive(e)) return; c.took = s.rob(e, c.P.gone, c.P.weak, c.P.more); s.stun(e, .8); c.robbed?.(e, c.took); }]] },

  mindTheStep: { pick: (c, s) => s.near(c.x, c.z, c.P.radius), at: (c, s) => [[c.B.blow, () => { c.foes = s.near(c.x, c.z, c.P.radius); c.foes.forEach((e, i) => { const n = c.foes.length, a = i / n * 6.283 + c.seed, r = c.P.radius + 1.4 + (i % 2) * .8, to = c.env.floor(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, c.x, c.z);
      c.later(i * .07, () => s.toss(e, to, 2.7 - (i % 3) * .3, c.B.down - c.B.blow, e2 => { s.hurt(e2, c.dmg * c.P.dmg, c, 0, c.P.stun, 'heavy'); c.landed?.(e2, i); })); }); }]],
    during(c, s, t) { const on = t > c.B.blow + .5 && t < c.B.down + c.P.last, p = self(c), { st } = c.env, up = c.height?.() || 0;
      if (on && !st.dead && !st.jump && Math.max(Math.abs(p.x - c.x), Math.abs(p.z - c.z)) < c.P.stand) { s.boost(c.P.more, .15, 0, 'step'); c.on = true; } else c.on = false;
      const edge = q => Math.max(0, Math.min(1, (c.P.stand + .3 - Math.max(Math.abs(q.x - c.x), Math.abs(q.z - c.z))) / .35)); if (!st.jump) { const k = edge(p); if (k > 0) p.y = c.env.groundY(p.x, p.z) + up * k; else if (c.was) p.y = c.env.groundY(p.x, p.z); c.was = k > 0; }
      if (t > c.B.down) for (const e of s.near(c.x, c.z, 4)) if (!s.big(e) && !s.list.some(o => o.e === e && o.kind === 'toss')) e.lift = up * edge(e.g.position); },
    end(c, s) { const p = self(c); if (c.was && !c.env.st.jump) p.y = c.env.groundY(p.x, p.z); for (const e of s.near(c.x, c.z, 4)) if (!s.big(e)) e.lift = 0; } },

  asFresh: { pick: (c, s) => s.near(c.x, c.z, c.P.radius), at: (c, s) => c.B.hits.slice(0, c.P.hits).map((at, i) => [at, () => { const spot = c.spots[i], big = i === 0, r = big ? c.P.radius * .62 : 2.1, one = c.dmg * c.P.dmg / (c.P.hits * .72); for (const e of s.near(spot.x, spot.z, r)) { s.hurt(e, one * (big ? 1.5 : 1), spot, big ? 6 : 3, big ? .5 : .2, big ? 'heavy' : 'medium'); if (big) c.later(.05, () => s.fall(e, c.P.slip, 3)); } }]),
    during(c, s, t) { if (t < c.B.blow + .2 || t > c.B.blow + c.P.last || c.env.guest?.()) return; c.slipped ??= new Map(); for (const e of s.near(c.x, c.z, c.P.radius)) { const was = c.slipped.get(e) ?? -9; if (e.mv && !e.calm && !s.big(e) && t - was > c.P.slip + 1.3) { c.slipped.set(e, t); c.later((e.ph || 0) % .35, () => { s.fall(e, c.P.slip, 4.2); c.slip?.(e); }); } } } },

  nine: { at: (c, s) => [[c.B.blow, () => { if (c.mine) c.env.endure(c, c.P.last + c.B.first - c.B.blow); }], [c.B.nine, () => { const { st } = c.env; if (c.mine && c.P.heal && !st.dead) { st.hp = Math.min(st.maxHp, st.hp + st.maxHp * c.P.heal); } for (const e of s.near(c.x, c.z, 5)) s.hurt(e, c.dmg * c.P.blow, c, 5, .5, 'heavy'); }]],
    wound(c, s) { c.wounds = (c.wounds || 0) + 1; c.woundAt = c.t; const mul = Math.min(c.P.most, 1 + c.P.perWound * c.wounds); s.boost(mul, 6, 1, 'nine'); s.marked('nine').used = () => { c.wounds = 0; c.spent = c.t; }; } },

  handleHead: { at: (c, s) => c.f.look === 'tune' ? [] : [[c.B.blow, () => { if (!c.mine) return; const { st } = c.env; for (const k of ['Q', 'W', 'E', 'S']) st.cd[k] = 0; st.cd.R *= c.P.ult; c.left = c.P.hits; s.boost(c.P.more, 14, c.P.hits, 'mended'); s.marked('mended').used = () => { c.left--; }; }]],
    during(c, s, t) { if (c.f.look !== 'tune' || t < c.B.start || t > c.B.start + c.P.tune) return; const beat = { t: t - c.B.start, every: c.B.note, window: .1 }; for (const e of s.near(c.x, c.z, c.P.radius)) s.lull(e, c.P.slow, beat); } },

  notTonight: { at: (c, s) => [[c.B.blow, () => { if (c.mine) c.env.standUp(c.P.health, c.P.safe); for (const e of s.near(c.x, c.z, 5.5)) { s.hurt(e, 0, c, c.P.push * 1.6, .8, 'heavy'); } }]] },

  theHaul: { pick: (c, s) => s.near(c.x, c.z, c.P.radius, 14), at: (c, s) => [[c.B.blow, () => { c.foes = s.near(c.x, c.z, c.P.radius, 14); const f = [Math.sin(c.a), Math.cos(c.a)], n = c.foes.length, side = e => (e.g.position.x - c.x) * f[1] - (e.g.position.z - c.z) * f[0]; c.foes.sort((a, b) => side(a) - side(b));
      c.foes.forEach((e, i) => { const k = (i - (n - 1) / 2) * Math.min(1.35, 8 / Math.max(1, n)), to = c.env.floor(c.x + f[0] * c.P.line + f[1] * k, c.z + f[1] * c.P.line - f[0] * k, c.x, c.z); s.drag(e, to, c.B.taut - c.B.blow); }); }],
    [c.B.taut, () => { for (const e of c.foes) s.hurt(e, c.dmg * c.P.dmg, c, 0, c.P.stun, 'heavy'); }]] },
};
export const beatsOf = id => BEATS[id];
