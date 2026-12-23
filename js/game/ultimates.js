// ULTIMATES: the wind-up, the dark moment and the blow (js/data/ultimates.js), and War Cry's gold glow while it lasts.
// cast() in js/game/heroMoves.js hands an R over to beginUltimate; `gather` seconds later tickUltimate lets it land.
import { NEW } from '../data/newLooks.js';
import { FRIEND_ULT, ULTIMATES, WAR_GLOW } from '../data/ultimates.js';
import { createWarGlow } from '../fx/warGlow.js';
import { ghostsOf, groundTest } from '../fx/ultimates.js';
import { walkable } from '../world.js';
import { share } from '../coop/sharedLooks.js';   // CO-OP
import { coop } from '../coop/state.js';   // CO-OP
import { sfx } from '../audio.js';
import { IS_TOWN, landAbility, heroModel, minions, player, st, visuals } from './index.js';

export const ultimateOf = a => NEW.bigUltimates && a?.weight === 'ultimate' ? ULTIMATES[a.id] || null : null;
// The ability with its ultimate's timing and looks written over it.
function dressed(a, U) {
  const o = { ...a, look: { ...a.look, ...U.look }, quiet: true };
  if (U.stretch) { o.durationSeconds *= U.stretch; o.tickSeconds *= U.stretch; }
  if (U.lead) o.leadSeconds = U.lead;
  if (U.delay) o.delaySeconds = U.delay;
  return o;
}
// The light pulled into the hero, and the world going dark around them. friend = the friend's hero, as seen here (no dark moment).
function windUp(U, body, level, friend, again = 0) {
  const o = { duration: U.gather + .12, gather: U.gather, color: U.color, ...(friend ? { strength: FRIEND_ULT.strength } : {}) };
  visuals.play('ultGather', { origin: body.position, actor: body, level, overrides: o });
  if (!friend) visuals.play('ultDusk', { origin: body.position, overrides: { color: U.dusk, dim: U.dim, again, gather: U.gather, duration: U.gather + U.seconds } });
  sfx('ultGather', friend ? quieter : undefined);
}
const quieter = { volume: FRIEND_ULT.sound, duck: 0 };

export function beginUltimate(k, a, U, fp, ang) {
  if (IS_TOWN && minions.handles(a.effect)) return false;   // no raising the dead in town: let the normal cast say so
  const aa = dressed(a, U);
  st.gather = U.gather; st.ult = { k, a: aa, U, fp: fp.clone(), ang };
  st.cd[k] = a.cooldownSeconds; st.jump = null; player.rotation.y = ang;
  heroModel.ability(a.id, a.durationSeconds); 
  windUp(U, player, (a.rank || 0) + 1, false, aa.tickSeconds ? (Math.ceil(aa.durationSeconds / aa.tickSeconds - 1e-6) - 1) * aa.tickSeconds + (U.lead || 0) : 0);
  if (coop.on) coop.tell('gather', a.id, a.rank || 0);
  return true;
}
export function tickUltimate(dt) {
  if (later.length) for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
  if (!(st.gather > 0) || (st.gather -= dt) > 0) return;
  const c = st.ult; st.gather = 0; st.ult = null; if (!c) return;
  player.rotation.y = c.ang;
  if (c.U.look.blow) {   // the ones the engine doesn't run draw their own picture here
    const p = player.position, o = { x: p.x, z: p.z, level: (c.a.rank || 0) + 1, overrides: { radius: c.a.radiusM ?? 6 } };
    visuals.play(c.U.look.blow, { origin: p, level: o.level, overrides: o.overrides });
    share.look(c.U.look.blow, o); sfx(c.U.sound); share.sound(c.U.sound);
  }
  landAbility(c.k, c.a, c.fp, c.ang);
}
// Something that should happen a little after the blow (the heal of a bloom).
const later = [];
export const afterBlow = (seconds, f) => seconds > 0 ? later.push({ t: seconds, f }) : f();
export function clearUltimate() { st.gather = 0; st.ult = null; later.length = 0; warGlow.show(false); friendGlow?.show(false); friendBuff = 0; }

// ---------- War Cry while it lasts ----------
const warGlow = createWarGlow(WAR_GLOW); let friendGlow = null, friendBuff = 0;
export const warWeapon = () => NEW.bigUltimates && st.buff > 0 && glowing(st.buff) ? WAR_GLOW.weapon : null;
export const friendWarWeapon = () => friendBuff > 0 && glowing(friendBuff) ? WAR_GLOW.weapon : null;
export const warSwing = () => NEW.bigUltimates && st.buff > 0 ? WAR_GLOW.swing : undefined;
// steady, then blinks before it ends
const glowing = left => left >= WAR_GLOW.blinkFrom || Math.floor(left / WAR_GLOW.blinkFrom * WAR_GLOW.blinks * 2) % 2 === 1;
export function updateWarGlow(dt, friendBody) {
  warGlow.update(heroModel.body, NEW.bigUltimates && !st.dead && st.buff > 0 && glowing(st.buff));
  if (friendBuff > 0 || friendGlow?.on) { friendGlow ??= createWarGlow(WAR_GLOW); friendBuff = Math.max(0, friendBuff - dt); friendGlow.update(friendBody, friendBuff > 0 && glowing(friendBuff)); }
}

// ---------- CO-OP: the friend's ultimate ----------
export function friendGathers(id, rank, body) { const U = NEW.bigUltimates && ULTIMATES[id]; if (U) windUp(U, body, rank + 1, true); }
export function friendRallies(seconds) { if (NEW.bigUltimates) friendBuff = seconds || 0; }
export const friendSound = name => (Object.values(ULTIMATES).some(U => U.sound === name || Object.values(U.look).includes(name)) ? quieter : undefined);
groundTest((x, z) => walkable(x, z));
ghostsOf({ me: () => heroModel.body, friend: () => coop.friendBody?.() });   // Nightfall's silver ghosts are the hero's own body
