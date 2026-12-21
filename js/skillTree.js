// SKILL TREE rules (no drawing; the screen is js/skillTreeUi.js, the numbers js/data/skillTree.js).
// State on the hero: classProgress.ranks { abilityId: 0..3 } (as before) and classProgress.tree:
//   aw    { abilityId: 0 | 1 }      which Awakening each ability took
//   apex  { abilityId: true }       Apex reached (it follows the picked Awakening)
//   pass  { passiveId: 1..3 }       passive ranks
// A "node" passed in by the screen: { kind: 'rank' | 'awaken' | 'apex' | 'passive', id, j? }.
//
//   treePoints(hero)            points earned (level + first boss kills)
//   treeSpent(hero)             points in awakenings, apexes and passives (ranks are counted in skills.js)
//   clampTree(hero, slots)      drops anything the hero can no longer hold (level, rank, class change)
//   nodeState(hero, slots, n)   { own, canBuy, canTakeBack, why }   for the screen
//   learn(hero, slots, n) / takeBack(hero, slots, n, town)   -> true when something changed
//   abilityMods(hero, id)       Awakening + Apex fields for one ability (merged, apex last)
//   treeBonus(hero, stat)       summed passive value for a stat (hpPct, dmgPct, cdr, ...)
import { TREE_RULES as T, AWAKENINGS, PASSIVES } from './data/skillTree.js';
import { ABILITY_RANK_RULES as R } from './data/abilityUpgrades.js';

export const tree = h => { const p = h.classProgress ??= {}; const t = p.tree ??= {}; t.aw ??= {}; t.apex ??= {}; t.pass ??= {}; return t; };
export const passivesFor = h => PASSIVES[h?.cls] || [];
const keyOf = (slots, id) => Object.keys(slots).find(k => slots[k] === id);

export function treePoints(h) {
  const lvl = Math.min(h.lvl || 1, T.lastPointLevel);
  const fromLevels = Math.max(0, lvl - T.firstPointLevel + 1);
  const zones = Object.values(h.scaling?.beaten || {}).filter(v => v?.length).length;
  return fromLevels + zones * T.pointPerBossZone;
}
export function treeSpent(h) {
  const t = tree(h);
  return Object.keys(t.aw).length + Object.values(t.apex).filter(Boolean).length + Object.values(t.pass).reduce((s, n) => s + n, 0);
}

export function clampTree(h, slots) {
  const t = tree(h), ranks = h.classProgress.ranks || {}, lvl = h.lvl || 1;
  for (const id of Object.keys(t.aw)) {
    const k = keyOf(slots, id), opts = AWAKENINGS[id];
    if (!k || !opts?.[t.aw[id]] || lvl < (T.awakenLevel[k] ?? 99) || (ranks[id] || 0) < 1) { delete t.aw[id]; delete t.apex[id]; }
  }
  for (const id of Object.keys(t.apex)) {
    const k = keyOf(slots, id);
    if (!t.apex[id] || t.aw[id] == null || !AWAKENINGS[id]?.[t.aw[id]]?.apex || lvl < (T.apexLevel[k] ?? 99) || (ranks[id] || 0) < R.maxRank) delete t.apex[id];
  }
  const own = new Map(passivesFor(h).map(p => [p.id, p]));
  for (const id of Object.keys(t.pass)) {
    const p = own.get(id);
    const n = Math.min(T.passiveRanks, t.pass[id] | 0);
    if (!p || lvl < p.level || n <= 0) delete t.pass[id]; else t.pass[id] = n;
  }
}
// When an old save holds more than it has points for, give back passives, then apexes, then awakenings.
export function trimTree(h, over) {
  const t = tree(h);
  for (const p of [...passivesFor(h)].reverse()) while (over > 0 && t.pass[p.id] > 0) { if (--t.pass[p.id] === 0) delete t.pass[p.id]; over--; }
  for (const id of Object.keys(t.apex)) if (over > 0) { delete t.apex[id]; over--; }
  for (const id of Object.keys(t.aw)) if (over > 0) { delete t.aw[id]; delete t.apex[id]; over--; }
  return over;
}

export function nodeState(h, slots, n) {
  const t = tree(h), p = h.classProgress, ranks = p.ranks || {}, lvl = h.lvl || 1, pts = p.points > 0;
  const k = n.id && keyOf(slots, n.id);
  if (n.kind === 'rank') {
    const r = ranks[n.id] || 0, need = R.rankLevels[n.r - 1];
    const own = r >= n.r;
    return { own, canBuy: !own && r === n.r - 1 && lvl >= need && pts, canTakeBack: own && r === n.r,
      why: own ? 'Learned' : lvl < need ? `Opens at level ${need}` : r < n.r - 1 ? `Needs rank ${n.r - 1} first` : pts ? '1 point' : 'No points left' };
  }
  if (n.kind === 'awaken') {
    const at = T.awakenLevel[k], picked = t.aw[n.id], own = picked === n.j;
    const swap = picked != null && !own;
    return { own, swap, canBuy: !own && (swap || (lvl >= at && (ranks[n.id] || 0) >= 1 && pts)), canTakeBack: own,
      why: own ? 'Awakened' : swap ? 'Swap to this (free in town)' : lvl < at ? `Opens at level ${at}` : (ranks[n.id] || 0) < 1 ? 'Needs rank 1' : pts ? '1 point' : 'No points left' };
  }
  if (n.kind === 'apex') {
    const at = T.apexLevel[k], picked = t.aw[n.id], own = picked === n.j && !!t.apex[n.id];
    const other = picked != null && picked !== n.j;
    return { own, other, canBuy: !own && picked === n.j && lvl >= at && (ranks[n.id] || 0) >= R.maxRank && pts, canTakeBack: own,
      why: own ? 'Reached' : other ? `Awaken ${AWAKENINGS[n.id][n.j].name} to reach this` : picked == null ? 'Awaken first' : lvl < at ? `Opens at level ${at}` : (ranks[n.id] || 0) < R.maxRank ? 'Needs rank 3' : pts ? '1 point' : 'No points left' };
  }
  if (n.kind === 'passive') {
    const def = passivesFor(h).find(x => x.id === n.id), r = t.pass[n.id] || 0;
    return { own: r > 0, rank: r, canBuy: lvl >= def.level && r < T.passiveRanks && pts, canTakeBack: r > 0,
      why: lvl < def.level ? `Opens at level ${def.level}` : r >= T.passiveRanks ? 'Full' : pts ? '1 point' : 'No points left' };
  }
  return { own: true };
}

// Learning works anywhere; swapping an Awakening and taking points back are town-only (free).
export function learn(h, slots, n, town) {
  const s = nodeState(h, slots, n), t = tree(h), p = h.classProgress;
  if (!s.canBuy) return false;
  if (n.kind === 'rank') p.ranks[n.id] = (p.ranks[n.id] || 0) + 1;
  else if (n.kind === 'awaken') { if (s.swap && !town) return false; t.aw[n.id] = n.j; }
  else if (n.kind === 'apex') t.apex[n.id] = true;
  else if (n.kind === 'passive') t.pass[n.id] = (t.pass[n.id] || 0) + 1;
  return true;
}
export function takeBack(h, slots, n, town) {
  if (T.takeBackInTown && !town) return false;
  const s = nodeState(h, slots, n), t = tree(h), p = h.classProgress;
  if (!s.canTakeBack) return false;
  if (n.kind === 'rank') {
    p.ranks[n.id]--;
    if (p.ranks[n.id] < R.maxRank) delete t.apex[n.id];                // the Apex needs rank 3
    if (p.ranks[n.id] < 1) { delete t.aw[n.id]; delete t.apex[n.id]; } // the Awakening needs rank 1
  } else if (n.kind === 'awaken') { delete t.aw[n.id]; delete t.apex[n.id]; }
  else if (n.kind === 'apex') delete t.apex[n.id];
  else if (n.kind === 'passive') { if (--t.pass[n.id] <= 0) delete t.pass[n.id]; }
  return true;
}
export function takeBackAll(h, town) {
  if (T.takeBackInTown && !town) return false;
  h.classProgress.ranks = {}; h.classProgress.tree = { aw: {}, apex: {}, pass: {} };
  return true;
}

export function abilityMods(h, id) {
  const t = tree(h), j = t.aw[id], aw = j != null && AWAKENINGS[id]?.[j];
  if (!aw) return null;
  const { apex, ...a } = aw;
  const out = { ...a, awakening: aw.id, awakeningName: aw.name, set: { ...(a.set || {}) }, add: { ...(a.add || {}) } };
  if (t.apex[id] && apex) {
    const { set, add, ...rest } = apex;
    Object.assign(out, rest, { apexId: apex.id, apexName: apex.name, apexIcon: apex.icon, icon: aw.icon });
    Object.assign(out.set, set || {}); for (const [k, v] of Object.entries(add || {})) out.add[k] = (out.add[k] || 0) + v;
  }
  return out;
}

export function treeBonus(h, stat) {
  if (!h) return 0;
  const t = tree(h); let sum = 0;
  for (const p of passivesFor(h)) if (p.stat === stat && t.pass[p.id] > 0) sum += p.per[t.pass[p.id] - 1];
  return sum;
}
export const passiveDef = (h, stat) => passivesFor(h).find(p => p.stat === stat);
