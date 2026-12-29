// HERO LOOKS STATE: class line branch, dye and aura on the saved hero. Pure rules on hero data (no rendering), so a
// server can run them later. Used by js/save.js (migrateLooks), js/skills.js (branch pick), js/menus.js and
// js/looks/wardrobe.js, and by the souls system (unlockAura).
//
// Hero data:
//   hero.line = { branch: null | branch id, stage: 0 start | 1 advanced | 2 evolved, picks: branch picks so far }
//   hero.cosmetics.wardrobe = { dye: { main, trim, metal }, aura: null | AURAS id }
//   hero.cosmetics.auras = [AURAS ids owned]   hero.cosmetics.dyes = [rare DYES ids owned]
import { CLASS_LINES, LINE_RULES, RENAMED_CLASSES, lineOf, formOf, formAt } from '../data/classLines.js';
import { CLASSES } from '../data/classes.js';
import { DYES } from '../data/dyes.js';
import { AURAS } from '../data/auras.js';

const LOOKS_VERSION = 1;

// One-time conversion for old saves + empty slots for new heroes. Called from fillDefaults in js/save.js.
export function migrateLooks(h) {
  if (RENAMED_CLASSES[h.cls]) h.cls = RENAMED_CLASSES[h.cls];          // Keeper -> Summoner
  if (!CLASS_LINES[h.cls]) h.cls = 'warrior';
  h.line ??= { branch: null, stage: 0, picks: 0 };
  h.line.stage ??= 0; h.line.picks ??= 0;
  if (!lineOf(h.cls).branches[h.line.branch]) { h.line.branch = null; h.line.stage = 0; }
  h.body = lineOf(h.cls).gender;                                       // gender comes from the class line (alpha)
  h.cosmetics ??= { owned: [], wardrobe: {} };
  const c = h.cosmetics;
  c.wardrobe ??= {};
  c.wardrobe.dye ??= { main: null, trim: null, metal: null };
  if (c.wardrobe.aura === undefined) c.wardrobe.aura = null;
  c.auras ??= [];
  for (const [id, a] of Object.entries(AURAS)) if (a.starter && !c.auras.includes(id)) c.auras.push(id);
  c.dyes ??= [];
  if ((h.looksVersion || 0) < LOOKS_VERSION) {
    // Old class paths (number boosts) are gone: heroes past level 20 pick a branch for free on their next town visit.
    if (h.classProgress) { h.classProgress.primary = null; h.classProgress.secondary = null; }
    h.looksVersion = LOOKS_VERSION;
  }
  return h;
}

// What js/heroModel.js shows for a hero (or a creation draft { cls, hair, hair2, dye }).
export function lookOf(h) {
  const form = formOf(h), cls = CLASSES[h?.cls] || CLASSES.warrior;
  return { model: form.model, hair: h?.hair || null, hair2: h?.hair2 || null, dye: h?.cosmetics?.wardrobe?.dye || h?.dye || null,
    weapon: cls.heldWeapon, caster: !!cls.castPose };
}

// ---------- class line steps (all at the Class Master in town) ----------
// What the Class Master offers now: 'locked' (below 20), 'advance' (pick a branch), 'wait' (advanced, below 40),
// 'evolve' (advanced, 40+), 'final' (evolved).
export function nextStep(h) {
  const lvl = h.lvl || 1, st = h.line?.stage || 0;
  if (st === 0) return lvl >= LINE_RULES.advanceLevel ? 'advance' : 'locked';
  if (st === 1) return lvl >= LINE_RULES.evolveLevel ? 'evolve' : 'wait';
  return 'final';
}
export const stepReady = h => ['advance', 'evolve'].includes(nextStep(h));
// The form a choice leads to: pick or switch `branch` (keeps the stage, at least advanced), or evolve (branch null).
export function formAfter(h, branch = null) {
  if (!branch) return formAt(h.cls, h.line.branch, 2);
  return formAt(h.cls, branch, Math.max(1, h.line.stage || 0));
}
// Price of picking or switching to `branch`: null = not allowed; { cost, free }. First pick free, then gold.
export function branchQuote(h, branch, town) {
  if (!town || (h.lvl || 1) < LINE_RULES.advanceLevel || !lineOf(h.cls).branches[branch] || h.line.branch === branch) return null;
  const free = (!h.line.branch && !(h.line.picks > 0)) || !(LINE_RULES.repickGold > 0);
  return { cost: free ? 0 : LINE_RULES.repickGold, free };
}
// Commit a branch pick or switch (call when the evolution screen finishes). Keeps level, weapons, pets, souls.
export function chooseBranch(h, branch, town) {
  const q = branchQuote(h, branch, town);
  if (!q || (h.gold || 0) < q.cost) return false;
  h.gold -= q.cost; h.line.branch = branch; h.line.picks++;
  h.line.stage = Math.max(1, h.line.stage || 0);
  return true;
}
// Commit an evolution (advanced -> evolved).
export function evolve(h, town) {
  if (!town || nextStep(h) !== 'evolve') return false;
  h.line.stage = 2; return true;
}

// ---------- dye ----------
export const dyeOwned = (h, id) => !!DYES[id] && (DYES[id].tier === 'basic' || !!h?.cosmetics?.dyes?.includes(id));
export const ownedDyes = h => Object.keys(DYES).filter(id => dyeOwned(h, id));
export function setDye(h, zone, id) {
  if (!['main', 'trim', 'metal', 'lining'].includes(zone) || (id !== null && !dyeOwned(h, id))) return false;
  h.cosmetics.wardrobe.dye[zone] = id; return true;
}
export function unlockDye(h, id) {
  if (!DYES[id] || dyeOwned(h, id)) return false;
  h.cosmetics.dyes.push(id); return true;
}

// ---------- auras ----------
export const ownedAuras = h => (h?.cosmetics?.auras || []).filter(id => AURAS[id]);
// Give a hero an aura (souls, quests...). Returns true if it is new.
export function unlockAura(h, id) {
  if (!AURAS[id]) return false;
  migrateLooks(h);
  if (h.cosmetics.auras.includes(id)) return false;
  h.cosmetics.auras.push(id); return true;
}
export function setAura(h, id) {
  if (id !== null && !ownedAuras(h).includes(id)) return false;
  h.cosmetics.wardrobe.aura = id; return true;
}
