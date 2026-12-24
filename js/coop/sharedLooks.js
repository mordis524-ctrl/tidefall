// CO-OP LOOKS OF UPGRADES: what a hero's Awakenings, Apexes, Tidestones and stonewords look like, on the friend's screen.
// The browser that plays the hero runs the rules and draws as always, and also tells the friend what it drew. The friend's
// browser only draws it: nothing here can hit, slow or heal, so no enemy is ever hit twice.
//
//   sender    share.look / share.end / share.play / share.burst / share.sound / share.stone   (js/game/systems.js calls them)
//   receiver  createFriendLooks({...}): hear(what, ...args), wear(gear), update(dt, spinning), clear()   (js/game/coopGame.js)
//
// No game imports: everything it draws with is handed in.
import { coop } from './state.js';
import { FRIEND_ULT, ULTIMATES } from '../data/ultimates.js';

const r2 = v => Math.round(v * 100) / 100;
const tell = (...a) => { if (coop.on && coop.friend) coop.tell('fx', ...a); };
const flying = [];   // our projectiles still in the air: { n, p }
let next = 1, beat = 0;
const ULT_PARTS = new Set(Object.values(ULTIMATES).flatMap(U => [U.look.strike, U.look.tick, U.look.last]));

export const share = {
  // an ability engine look; o.follow = the projectile it rides on (it flies in a straight line, so the friend can fly it too)
  look(id, o) {
    if (!coop.on || !coop.friend || !id) return;
    const p = o.follow; let fly = 0;
    if (p) { fly = [next, r2(p.ux * p.speed), r2(p.uz * p.speed)];   /* MAGE SPLITS: p.rides = it sits on somebody, see update */ flying.push({ n: next++, p }); }
    tell('look', id, r2(o.x), r2(o.z), o.level || 1, o.overrides || 0, fly);
  },
  play(id, at, overrides) { tell('look', id, r2(at.x), r2(at.z), 1, overrides || 0, 0); },
  burst(x, y, z, c, n) { tell('burst', r2(x), r2(y), r2(z), [r2(c.r), r2(c.g), r2(c.b)], n); },
  sound(name) { tell('sound', name); },
  // wraps the looks of js/fx/stoneFx.js: draws here and tells the friend. Points are { x, z } (enemies carry more, which stays home).
  stones(looks) {
    if (!coop.on) return looks;
    const lean = v => v && typeof v === 'object' ? { x: r2(v.x), z: r2(v.z) } : typeof v === 'number' ? r2(v) : v;
    return Object.fromEntries(Object.entries(looks).map(([k, f]) => [k, (...a) => { f(...a); tell('stone', k, a.map(lean)); }]));
  },
  // a Tidemark or an orange weapon's power (js/items/markLooks.js draws it on both screens)
  mark(kind, p, o = {}) { tell('mark', kind, r2(p.x), r2(p.z), { radius: o.radius, seconds: o.seconds, yaw: o.yaw && r2(o.yaw), length: o.length, count: o.count, to: o.to && { x: r2(o.to.x), z: r2(o.to.z) } }); },
  // every frame: a projectile that hit something stops on the friend's screen as well
  update() {
    if (++beat % 6 === 0) for (const f of flying) if (f.p.rides && !f.p.done) tell('move', f.n, r2(f.p.x), r2(f.p.z));   // MAGE SPLITS: an ember on an enemy, the ring around the hero
    for (let i = flying.length - 1; i >= 0; i--) if (flying[i].p.done) tell('end', flying.splice(i, 1)[0].n); },
  clear() { flying.length = 0; },
};
// What the friend needs to show our weapon: its name and the stones in it (a stoneword makes it glow).
export const gearOf = w => w ? { name: w.name, shape: w.shape, rar: w.rar, stones: w.stones || [], sockets: w.sockets || 0 } : null;

export function createFriendLooks({ play, burst, sfx, color, stoneFx, markFx, weaponLooks, power = () => null, soundOf = () => undefined }) {
  const shots = new Map(); let weapon = null;
  const STONES = ['chain', 'burn', 'poison', 'freeze', 'wildfire', 'storm', 'shield', 'shieldPop', 'cannon', 'healWave', 'pull'];
  const HEAR = {
    look(id, x, z, level, overrides, fly) {
      let actor = null;
      if (fly) { actor = { x, z, vx: fly[1], vz: fly[2], done: false, left: (overrides?.duration || 2) + .1 }; shots.set(fly[0], actor); }
      play(id, { x, z, actor, level, overrides: { ...overrides, ...(id.startsWith('ult') || ULT_PARTS.has(id) ? { strength: FRIEND_ULT.strength } : {}) } });
    },
    move(n, x, z) { const s = shots.get(n); if (s) { s.tx = x; s.tz = z; } },   // MAGE SPLITS
    end(n) { const s = shots.get(n); if (s) { s.done = true; shots.delete(n); } },
    burst(x, y, z, c, n) { burst(x, y, z, color(...c), Math.min(40, n)); },
    sound(name) { sfx(name, soundOf(name)); },
    stone(k, a) { if (STONES.includes(k)) stoneFx[k](...a); },
    mark(kind, x, z, o) { if (kind !== 'marked') markFx?.show(kind, { x, z }, { ...o, find: () => null }); },
  };
  return {
    hear(what, ...a) { HEAR[what]?.(...a); },
    wear(gear) { weapon = gear; },
    update(dt, spinning) {
      for (const [n, s] of shots) { s.x += s.vx * dt; s.z += s.vz * dt; if (s.tx !== undefined) { const k = Math.min(1, dt * 12); s.x += (s.tx - s.x) * k; s.z += (s.tz - s.z) * k; } if ((s.left -= dt) <= 0) { s.done = true; shots.delete(n); } }
      weaponLooks.update(dt, { weapon, boost: spinning, power: power() });
    },
    clear() { for (const s of shots.values()) s.done = true; shots.clear(); stoneFx.shield(false); weapon = null; weaponLooks.dispose(); },
  };
}
