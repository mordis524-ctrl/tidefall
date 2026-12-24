// HELPING EACH OTHER: what one hero's ability does for the friend (switch `coopTeam`; numbers: COOP.help in js/data/coop.js).
// The hero who casts says it, the friend's own browser decides whether they stand near enough and does it to its own hero. So a slow
// connection never heals or strengthens anybody twice.
//   War Cry          the friend hits harder too, by half as much, for as long as it lasts. Never on top of a War Cry of their own: the stronger counts
//   Wildheart Bloom  the friend gets the same healing
import { COOP } from '../data/coop.js';
const H = COOP.help;

export function createTeamHelp({ tell, me, friendAt, dead, heal, say, tellStatus }) {
  let cheer = null;
  const near = (p, m) => Math.hypot(p.x - me().x, p.z - me().z) <= m;
  return {
    get mul() { return cheer ? cheer.mul : 1; },
    // our own cast. a = the ability as it is right now, dmg = our damage
    cast(what, a, dmg) {
      if (what === 'cry') tell('aid', 'cry', a.selfBuffSeconds, 1 + ((a.selfDamageMultiplier ?? 1) - 1) * H.cry, a.radiusM);
      else if (what === 'bloom') tell('aid', 'bloom', 0, Math.round((a.selfHealDamageMultiplier || 0) * dmg * H.bloom), a.radiusM);
    },
    // the friend's cast
    hear(what, seconds, much, radius, name) {
      if (dead() || !(much > 0) || !near(friendAt(), Math.max(H.near, (radius || 0) + 1))) return;
      if (what === 'cry' && seconds > 0) { const c = cheer = { left: seconds, mul: much }; tellStatus({ left: () => cheer === c ? c.left : 0, mul: much, from: `${name}’s War Cry` }); }
      if (what === 'bloom') { const got = heal(much); if (got) say(`${name} healed you.`); }
    },
    update(dt) { if (cheer && (cheer.left -= dt) <= 0) cheer = null; },
    clear() { cheer = null; },
  };
}
