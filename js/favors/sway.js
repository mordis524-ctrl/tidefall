// FAVORS, what they do to enemies. Rules only: no pictures. Works in every place, because it only uses what an enemy already has:
//   e.calm = { step }   somebody else walks this enemy for a while (js/bellwake/calm.js, first used by js/strange/everyoneStops.js)
//   e.stun, e.lift, e.exposed + e.exposedMul (extra damage), e.def (every enemy has its own copy), e.slowT + e.spd
// CO-OP: only the host moves and stuns; both browsers count the extra damage of their own hits.
import { RULES } from '../data/favors.js';

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function createSway(env) {
  const { enemies, st, damageEnemy, clearAim = () => {} } = env, host = () => !env.guest?.();
  const list = [];                // running effects: { e, kind, t, end, ... }
  const more = [];                // extra damage: { on: e | null (all), mul, hits, t, who: 'me' }
  const alive = e => e && !e.dead && enemies.includes(e), big = e => !!(e.def?.boss || e.valeThink)/* nobody else walks it */, firm = e => big(e) && !e.def.light/* and it shakes everything off */, at = e => e.g.position;
  function lead(e, step) { if (!host() || big(e)) return null; if (e.calm && !e.calm.favor) e.calm = null; e.aim = 0; clearAim(e); e.engaged = true; e.hold = 0; e.swing = 0; const mine = { favor: true, step, camp: {}, group: [] }; e.calm = mine; return mine; }
  function let_(x) { if (x.led && x.e.calm === x.led) { x.e.calm = null; x.e.atk = Math.max(x.e.atk || 0, .7); } }
  const face = (e, a, dt) => { const g = e.g, d = a - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 12); e.face = g.rotation.y; };
  function end(x) { let_(x); x.off?.(); const i = list.indexOf(x); if (i >= 0) list.splice(i, 1); }
  function add(x) { for (const o of [...list]) if (o.e === x.e && o.kind === x.kind) end(o); x.t = 0; list.push(x); return x; }
  const tilt = (e, x = 0, z = 0) => { const r = e.g.rotation; if (r.order !== 'YXZ') r.order = 'YXZ'; r.x = x; r.z = z; };

  const api = {
    list, alive, big,
    // enemies a favor can find: awake or asleep, not dead, not still growing in, nearest first
    near(x, z, r, n = 99) { return enemies.filter(e => !e.dead && e.spawn >= 1 && Math.hypot(at(e).x - x, at(e).z - z) <= r).sort((a, b) => Math.hypot(at(a).x - x, at(a).z - z) - Math.hypot(at(b).x - x, at(b).z - z)).slice(0, n); },
    strongest(l) { const w = e => (big(e) ? 1e7 : 0) + (e.rare ? 2e6 : 0) + (e.elite ? 1e6 : 0) + e.max; return [...l].sort((a, b) => w(b) - w(a))[0] || null; },
    hurt(e, amount, from, push = 0, stun = 0, weight = 'medium', style = null) { if (!alive(e) || !host() || amount <= 0 && !stun && !push) return; if (e.elite?.shield > 0) e.elite.shield = 0; damageEnemy(e, Math.max(1, amount / (st.petMul || 1)), from, push, firm(e) ? stun * RULES.boss : stun, true, style, weight); },
    stun(e, s) { if (!alive(e) || !host()) return; e.stun = Math.max(e.stun, firm(e) ? Math.min(.35, s * RULES.boss) : s); e.aim = 0; clearAim(e); },
    // takes extra damage. hits = how many hits use it up (0 = as long as it lasts)
    mark(e, mul, seconds, hits = 0, key = 'mark') { const o = more.find(m => m.on === e && m.key === key); if (o) Object.assign(o, { mul, t: seconds, hits }); else more.push({ on: e, key, mul, t: seconds, hits, hp: e?.hp }); },
    boost(mul, seconds, hits = 0, key = 'boost') { api.mark(null, mul, seconds, hits, key); }, unmark(key) { for (let i = more.length - 1; i >= 0; i--) if (more[i].key === key) more.splice(i, 1); }, marked: key => more.find(m => m.key === key),
    // runs away from a point, looking back once
    scare(e, from, seconds) {
      if (!alive(e)) return; if (big(e)) { api.stun(e, firm(e) ? .7 : seconds * .5); return; } const x = add({ e, kind: 'run', end: seconds, jump: .22 }), sp = Math.max(3.4, (e.baseSpd ?? e.spd) * 1.5); let way = Math.atan2(at(e).x - from.x, at(e).z - from.z) + (Math.random() - .5) * .7, was = { x: 0, z: 0 }, stuck = 0;
      x.led = lead(e, (e2, p, dt) => { if (x.t < x.jump) { return false; } const a = way + Math.sin(x.t * 5 + e.ph) * .28; p.x += Math.sin(a) * sp * dt; p.z += Math.cos(a) * sp * dt; if (Math.hypot(at(e).x - was.x, at(e).z - was.z) < sp * dt * .3) { stuck += dt; if (stuck > .08) { way += 1.1 + Math.random(); stuck = 0; } } else stuck = 0; was = { x: at(e).x, z: at(e).z }; face(e, a, dt); return true; });
      x.each = () => { e.lift = x.t < x.jump ? Math.sin(x.t / x.jump * Math.PI) * .7 : 0; }; x.off = () => { e.lift = 0; e.face = null; };
    },
    // falls flat on its back and stays there
    fall(e, seconds, slide = 0) {
      if (!alive(e)) return; if (big(e)) { api.stun(e, seconds); return; } const x = add({ e, kind: 'fall', end: seconds + .3 }), dir = e.g.rotation.y;
      x.led = lead(e, (e2, p, dt) => { const v = slide * Math.exp(-x.t * 4); p.x += Math.sin(dir) * v * dt; p.z += Math.cos(dir) * v * dt; return false; }); if (host()) e.stun = Math.max(e.stun, seconds);
      x.each = () => { const k = x.t < .2 ? (x.t / .2) ** 2 : x.t > seconds ? 1 - (x.t - seconds) / .3 : 1 + .06 * Math.sin((x.t - .2) * 30) * Math.exp(-(x.t - .2) * 8); tilt(e, -1.42 * k, 0); e.lift = .28 * k + Math.sin(Math.min(1, x.t / .24) * Math.PI) * .45; e.g.rotation.y = dir; };
      x.off = () => { tilt(e); e.lift = 0; };
    },
    get fallen() { return list.filter(x => x.kind === 'fall').map(x => x.e); },
    // up in the air, over, and down somewhere else
    toss(e, to, high, seconds, landed) {
      if (!alive(e)) return; if (big(e)) { api.stun(e, 1); landed?.(e); return; } const x = add({ e, kind: 'toss', end: seconds }), a = { x: at(e).x, z: at(e).z }, side = Math.random() < .5 ? -1 : 1;
      x.led = lead(e, (e2, p, dt) => { const k = Math.min(1, (x.t + dt) / seconds), j = Math.min(1, x.t / seconds), s = k - j; p.x += (to.x - a.x) * s; p.z += (to.z - a.z) * s; return false; }); if (host()) e.stun = Math.max(e.stun, seconds + .1);
      x.each = () => { const k = Math.min(1, x.t / seconds); e.lift = 4 * high * k * (1 - k); tilt(e, side * Math.PI * 2 * (k * k * (3 - 2 * k))); }; x.off = () => { tilt(e); e.lift = 0; if (alive(e)) landed?.(e); };
    },
    // dragged to a spot, feet first, whether it wants to or not
    drag(e, to, seconds, arrived) {
      if (!alive(e)) return; if (big(e)) { api.stun(e, 1); arrived?.(e); return; } const x = add({ e, kind: 'drag', end: seconds }), a = { x: at(e).x, z: at(e).z }, pull = Math.atan2(to.x - a.x, to.z - a.z), ez = k => k < 1 ? k * k * (3 - 2 * k) : 1;
      x.led = lead(e, (e2, p, dt) => { const s = ez(Math.min(1, (x.t + dt) / seconds)) - ez(Math.min(1, x.t / seconds)); p.x += (to.x - a.x) * s; p.z += (to.z - a.z) * s; return false; }); if (host()) e.stun = Math.max(e.stun, seconds + .1);
      x.each = () => { const k = Math.min(1, x.t / seconds); e.g.rotation.y = pull + Math.PI + Math.sin(x.t * 22 + (e.ph || 0)) * .25 * (1 - k); tilt(e, -.5 * Math.sin(Math.PI * Math.min(1, k * 1.05)), .18 * Math.sin(x.t * 17 + (e.ph || 0)) * (1 - k)); }; x.off = () => { tilt(e); arrived?.(e); };
    },
    // it has lost something. Returns what: 'trait' | 'armor' | 'weapon' | 'nerve'
    rob(e, seconds, weak, extra) {
      if (!alive(e)) return null; const D = e.def, x = add({ e, kind: 'robbed', end: seconds }); if (big(e)) { x.what = 'nerve'; api.mark(e, extra, seconds, 0, 'robbed'); return x.what; }
      if (e.elite?.traits.length) { x.what = 'trait'; const T = e.elite.traits, was = [...T], sh = e.elite.shield; T.length = 0; e.elite.shield = 0; x.off = () => { T.push(...was); if (sh) e.elite.shield = sh; }; }
      else if (D.frontArmor) { x.what = 'armor'; const was = D.frontArmor; D.frontArmor = 0; x.off = () => { D.frontArmor = was; }; }
      else { x.what = 'weapon'; const was = D.dmg; D.dmg = Math.max(1, Math.round(was * weak)); x.off = () => { D.dmg = was; }; }
      const mine = D.dmg; if (x.what !== 'weapon') { D.dmg = Math.round(D.dmg * .75); const o = x.off; x.off = () => { o(); if (x.what !== 'weapon') D.dmg = mine; }; } api.mark(e, extra, seconds, 0, 'robbed'); return x.what;
    },
    // can't hide or block while it stands in the light (called every frame it does)
    bare(e) { const D = e.def; let x = list.find(o => o.e === e && o.kind === 'bare'); if (!x) { x = add({ e, kind: 'bare', end: .3 }); const f = D.frontArmor, s = e.elite?.shield; if (f) D.frontArmor = 0; if (s) e.elite.shield = 0; x.off = () => { if (f) D.frontArmor = f; }; } x.t = 0; },
    // slowed, and it may only hit when `beat` says so. beat = { t, every, window }
    lull(e, slow, beat) { let x = list.find(o => o.e === e && o.kind === 'lull'); if (!x) { x = add({ e, kind: 'lull', end: .3, was: e.baseSpd ?? e.spd }); e.baseSpd ??= e.spd; x.off = () => { e.spd = e.baseSpd; }; } x.t = 0; if (!host()) return; if (!big(e)) e.spd = e.baseSpd * (1 - slow);
      const next = beat.every - beat.t % beat.every; if (!big(e) && !e.def.ranged && (e.atk || 0) < next && next > beat.window) e.atk = next + .001; },
    update(dt) {
      for (const x of [...list]) { x.t += dt; if (!alive(x.e)) { end(x); continue; } if (x.led && x.e.calm !== x.led) { end(x); continue; } if (x.t >= x.end) { end(x); continue; } x.each?.(dt); }
      // extra damage: the biggest one on each enemy counts. A hit of ours (its health went down) uses one up.
      const all = more.filter(m => !m.on); for (let i = more.length - 1; i >= 0; i--) { const m = more[i]; m.t -= dt; if (m.t <= 0 || m.on && !alive(m.on)) { more.splice(i, 1); continue; } if (m.hits && m.on) { if (m.on.hp < m.hp - .5 && --m.hits <= 0) { m.used?.(); more.splice(i, 1); } m.hp = m.on.hp; } }
      for (const e of enemies) {
        let mul = 1; for (const m of all) if (more.includes(m)) mul = Math.max(mul, m.mul); for (const m of more) if (m.on === e) mul = Math.max(mul, m.mul);
        if (mul > 1) { // its own weak moment (a boss out of breath, an armor on its back) may begin while a favor runs: the bigger number counts, never the smaller one
          if (!e.favorOn || e.exposedMul !== e.favorSet) e.favorMul = e.exposedMul ?? 0; const own = e.exposed > .1 ? e.favorMul || 1.5 : 1; e.favorOn = true; e.exposed = Math.max(e.exposed || 0, .1); e.exposedMul = e.favorSet = Math.max(mul, own); }
        else if (e.favorMul !== undefined) { if (e.favorMul) e.exposedMul = e.favorMul; else delete e.exposedMul; if (!big(e) && e.exposed <= .1) e.exposed = 0; delete e.favorMul; delete e.favorOn; delete e.favorSet; }
        for (const m of all) if (m.hits) { m.seen ??= new Map(); const was = m.seen.get(e); if (was !== undefined && e.hp < was - .5 && (m.stamp ?? -9) !== api.time) { m.stamp = api.time; if (--m.hits <= 0) { m.used?.(); const i = more.indexOf(m); if (i >= 0) more.splice(i, 1); } else m.used?.(); } m.seen.set(e, e.hp); }
      }
      api.time = (api.time || 0) + dt;
    },
    clear() { for (const x of [...list]) end(x); more.length = 0; for (const e of enemies) if (e.favorMul !== undefined) { if (e.favorMul) e.exposedMul = e.favorMul; else delete e.exposedMul; delete e.favorMul; delete e.favorOn; } },
  };
  return api;
}
export { flat };
