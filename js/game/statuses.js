// BUFFS AND STATUS EFFECTS, the game's side: tells the list (js/status/store.js) about everything that keeps its own timer, shares the
// statuses with a friend in co-op, and runs the test link. The words, colors and looks: js/data/statuses.js.
// A new source says it in one line where it starts (see js/status/store.js). Only timers that were here before the list are read here.
import { status, HERO, FRIEND } from '../status/store.js';
import { AILMENTS, STATUSES, TEST_NAMES, TEST_NUMBERS } from '../data/statuses.js';
import { NEW } from '../data/newLooks.js';
import { comboFor } from '../comboRules.js';
import { formOf } from '../data/classLines.js';
import { soulPower } from '../souls/soulState.js';
import { TIDEMARKS } from '../data/tidemarks.js';
import { PETS } from '../data/pets.js';
import { coop } from '../coop/state.js';   // CO-OP
import { G, IS_TOWN, PARAMS, companion, elites, enemies, foeOf, marks, num, player, souls, st, stones, treeCombat } from './index.js';

// ---------- sources that keep their own timers ----------
const WARDS = { markWater: () => TIDEMARKS.stillWater.name, markIdea: () => TIDEMARKS.badIdea.name };
const tell = (id, from, o) => { if (!status.has(HERO, id, from)) status.set(HERO, id, { ...o, from }); };
function readHero() {
  for (const k in G.wards) {
    const w = G.wards[k]; if (!(w.shield > 0)) continue; const from = WARDS[k]?.() || G.kit[k]?.name || 'Shield', long = w.time > 60;
    const o = { on: () => G.wards[k]?.shield > 0, amount: () => G.wards[k]?.shield || 0 };
    if (!long) o.left = () => G.wards[k]?.shield > 0 ? G.wards[k].time : 0;
    tell(NEW.skillEffects && NEW.statusLooks && G.kit[k]?.effect === 'boneArmor' ? 'boneArmor' : 'shield', from, o);   // SKILLS
  }
  if (companion.shield > 0) tell('shield', PETS[G.hero?.pets?.active]?.name || 'Your pet', { on: () => companion.shield > 0, amount: () => companion.shield || 0 });
  if (st.invuln > 0 && st.safeShown > performance.now() /* a talk, a scene or a door keeps him safe without a bubble (the owner, Jan 1, 2027). Only who is brought back to life shows it: `st.safeShown` = until when, set where he gets up */) tell('safe', '', { left: () => st.invuln });
  // the Captain's flood and whatever else slows the hero through st.slowMul; a Frostbound elite tells it by itself (js/elites.js)
  if ((st.slowMul ?? 1) < .999 && !elites.slowed()) status.set(HERO, 'chill', { hold: true, slow: () => 1 - (st.slowMul ?? 1), from: 'Deep water' });
  const S = stones.now, N = S.N;
  if (stones.shieldUp) tell('undertow', 'Undertow', { on: () => stones.shieldUp, big: () => stones.now.big || 1 });
  if (S.storm > 0 && N) tell('stormCrown', N.name, { left: () => stones.now.storm, damage: N.damage, every: N.every });
  if (S.thunder > 0 && N) tell('thunderspin', N.name, { left: () => stones.now.thunder, damage: N.damage, every: N.every });
  if (S.rest > 0) tell('restUndertow', 'Undertow', { left: () => stones.now.rest });
  if (souls.powers.rest > 0) tell('restTide', 'Heart of the Tide', { left: () => souls.powers.rest });
  const heat = souls.powers.heat, F = heat > 0 && soulPower('forgeHeat'); if (F) tell('forgeHeat', 'Your boss soul', { on: () => souls.powers.heat > 0, stacks: () => souls.powers.heat, of: F.heat, need: F.heat, damage: F.damage * F.mul });
  const c = st.streak.hits > 0 && comboFor(formOf(G.hero).id); if (c) tell('combo', formOf(G.hero).name, { on: () => st.streak.hits > 0, stacks: () => st.streak.hits, of: c.everyHits, left: () => c.pauseSeconds - st.streak.idle, mul: c.damageMultiplier, more: () => c.everyHits - st.streak.hits });
  const fast = () => treeCombat.moveMul() * marks.moveMul() - 1;
  if (st.momentumT > 0 && treeCombat.moveMul() > 1) tell('swift', 'Momentum', { left: () => st.momentumT, speed: fast });
  if (marks.fast > 0) tell('swift', TIDEMARKS.secondWind.name, { left: () => marks.fast, speed: fast });
  const now = marks.now;
  for (const id in now) { const { seconds, stacks, of, ...n } = now[id]; status.set(HERO, id, { hold: !seconds, seconds, stacks, of, ...n, from: 'Your weapon' }); }
}
// Stunned = whatever set e.stun, from any source: abilities, a flipped crab, a boss who fell. A short flinch is not a stun.
function readFoe(e) {
  if (e.stun > 0 && !(e.flinch > 0) && !status.has(e, 'freeze')) { if (status.has(e, 'stun')) { if (status.left(e, 'stun') < e.stun - .1) stun(e); } else if (e.stun > .4) stun(e); }
}
const stun = e => status.set(e, 'stun', { left: () => status.has(e, 'freeze') ? 0 : e.stun });

// ---------- a lasting burn and poison on the hero (only with ?new=heroAilments; numbers: AILMENTS in js/data/statuses.js) ----------
const sick = {};   // id -> { left, tick }
export function ailment(e) {   // an enemy's blow landed on the hero (js/game/combat.js)
  if (!NEW.heroAilments || !e?.def || e.def.boss || IS_TOWN) return;
  for (const [id, A] of Object.entries(AILMENTS)) {
    if (!A.from.includes(e.type) && !e.elite?.traits.some(t => A.traits.includes(t))) continue;
    if (Math.random() >= A.chance) continue;
    makeSick(id, e.def.name);
  }
}
function makeSick(id, from) {
  const A = AILMENTS[id]; sick[id] = { left: A.seconds, tick: sick[id]?.tick ?? A.every };
  status.set(HERO, id, { left: () => sick[id]?.left || 0, hurt: () => ailHurt(A), every: A.every, from });
}
const ailHurt = A => Math.max(1, Math.round(st.maxHp * A.share * A.every / A.seconds));
function tickSick(dt) {
  for (const id in sick) {
    const s = sick[id], A = AILMENTS[id]; s.left -= dt; s.tick -= dt;
    if (s.tick <= 0) { s.tick += A.every; if (!(st.invuln > 0) && !st.dead) { const d = Math.min(ailHurt(A), Math.floor(st.hp - 1)); if (d > 0) { st.hp -= d; num('-' + d, player.position, 'hurt'); } } }
    if (s.left <= 1e-3) delete sick[id];
  }
}

// ---------- CO-OP: each browser tells the other what its own hero has, and what it did to an enemy ----------
// statuses(list)            everything on my hero, again whenever it changes and once a second: [[id, left, stacks, numbers]...]
// foeStatus(n, id, left)    I burned, poisoned, slowed or froze enemy n (its health and its stun travel by themselves, js/game/coopFoes.js)
const r1 = v => Math.round(v * 10) / 10, plain = n => Object.fromEntries(Object.entries(n).filter(([, v]) => Number.isFinite(v)).map(([k, v]) => [k, Math.round(v * 100) / 100]));
let saidKey = '', sayT = 0; const saidFoe = new WeakMap();
function shareMine(dt) {
  if (!coop.friend) { saidKey = ''; return; }
  const list = status.list(HERO).filter(s => !s.def.quiet), key = list.map(s => s.id + (s.stacks || '')).join(); sayT -= dt;
  if (key === saidKey && (sayT > 0 || !key)) return; saidKey = key; sayT = 1;
  coop.tell('statuses', list.map(s => [s.id, Number.isFinite(s.left) ? r1(s.left) : 0, Number.isFinite(s.total) ? r1(s.total) : 0, plain(s.n)]));
}
export const STATUS_HEARS = {
  statuses(list) {
    if (!coop.friend) return; const now = new Set(list.map(r => r[0]));
    for (const s of status.list(FRIEND)) if (!now.has(s.id)) status.clear(FRIEND, s.id);
    for (const [id, left, , n] of list) { const old = status.left(FRIEND, id); if (left && Math.abs(old - left) < .35) continue; status.clear(FRIEND, id, ''); status.set(FRIEND, id, { ...n, ...(left ? { seconds: left } : {}) }); }
  },
  foeStatus(n, id, left, more) { const e = foeOf(n); if (e && !e.dead) status.set(e, id, { ...more, seconds: left, told: true, from: coop.friend?.name || '' }); },
};
status.onSet((who, id, p, from) => {
  if (!coop.on || !coop.friend || p.told || who === HERO || who === FRIEND || id === 'stun') return;
  let said = saidFoe.get(who); if (!said) saidFoe.set(who, said = {}); const left = p.read ? p.read() : p.time; if (left > 60 || (said[id] || 0) > G.t + left - .4) return;
  said[id] = G.t + left; coop.tellFoe('foeStatus', who, id, r1(left), plain(Object.fromEntries(Object.entries(p.n).map(([k, v]) => [k, typeof v === 'function' ? v() : v]))));
});

// ---------- the test link: ?status=burn,poison,chill&statusOn=foes ----------
const TEST = (PARAMS.get('status') || '').split(',').map(s => TEST_NAMES[s] || s).filter(s => STATUSES[s]), ON = PARAMS.get('statusOn') || 'hero';
function test() {
  const who = ON === 'foes' ? enemies.filter(e => !e.dead && e.spawn >= 1 && !e.def?.boss) : ON === 'boss' ? [G.boss || G.barFoe].filter(Boolean) : ON === 'friend' ? [FRIEND] : [HERO];
  for (const w of who) for (const id of TEST) if (!(status.left(w, id) > 1.5)) status.set(w, id, { ...TEST_NUMBERS, seconds: 8, from: 'Test link', ...(STATUSES[id].quiet ? { stacks: 2, of: 3 } : {}) });
}
globalThis.tfStatus.sick = makeSick;

// One frame while the fight runs. Called after the hero and the enemies have moved (js/game/start.js).
export function tickStatuses(dt) {
  if (!IS_TOWN) { tickSick(dt); for (const e of enemies) if (!e.dead) readFoe(e); }
  if (st.dead) status.forget(HERO); else if (G.hero) readHero();
  if (coop.on) { if (!coop.friend || coop.friend.dead) status.forget(FRIEND); shareMine(dt); }
  if (TEST.length && !st.dead) test();
  status.tick(dt);
}
export function clearStatuses() { status.reset(); for (const id in sick) delete sick[id]; }
