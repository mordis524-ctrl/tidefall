// LEFT IN PEACE (`peaceful: true` on a creature, js/data/wanderers.js): it never attacks first, nobody's helpers touch it, and no hero hits it by accident.
// Pure rules, no page and no game imports, so every part of the game may ask:
//   e.peace = { herd, home, r }  while it leaves everybody alone. e.calm is set as well: everything that asks "is there a fight?" already tests that.
//   settle(e, herd, step)   makes it peaceful, step(e, p, dt) = what it does all day (js/bellwake/herds.js)
//   struck(e, byHelper)     damageEnemy asks before a hit counts. False = the hit doesn't count (a minion, a pet, a spark that jumps by itself)
//   rouse(e)                a hero hit it: it and its herd fight back · onRouse(f) = co-op tells the friend
//   shy(e, target)          true = whoever picks targets leaves it out, unless the hero has picked it himself
export const peaceful = e => !!e?.peace;
const bars = (e, on) => { for (const c of e.g.children) if (c.isSprite) c.visible = on; };
export function settle(e, herd, step) {
  e.peace = { herd, since: 0 }; e.calm = { step, herd }; e.engaged = false; e.hold = 0; e.stun = 0; e.baseSpd ??= e.spd; e.spd = e.baseSpd; e.seenHp = e.hp; bars(e, false);
}
const listeners = []; export const onRouse = f => listeners.push(f);
export function rouse(e, told = false) {
  if (!e.peace) return false; const all = (e.peace.herd?.foes || [e]).filter(o => !o.dead && o.peace); if (!all.includes(e)) all.push(e);
  all.forEach((o, i) => { o.peace = null; o.calm = null; o.engaged = true; o.face = null; o.spd = o.baseSpd ?? o.spd; o.hold = .15 + .22 * i; bars(o, true); });
  if (e.def.peaceful) e.herd = e.herd || { foes: all }; if (!told) for (const f of listeners) f(e); return true;
}
export function struck(e, byHelper) { if (!e.peace) return true; if (byHelper) return false; rouse(e); return true; }
export const shy = (e, target = null) => !!e.peace && e !== target;
