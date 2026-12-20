// RETIRED: the old class paths (number boosts picked at 20 and 40) were replaced by the class lines
// (js/data/classLines.js: pick a branch at 20, it evolves at 40, every form is its own model).
// This file only keeps the shape js/equip.js reads: CLASS_PATHS[cls][branch].powers, where the branch is
// hero.classProgress.primary (js/skills.js mirrors hero.line.branch into it). Edit powers in classLines.js.
import { CLASS_LINES, LINE_RULES } from './classLines.js';

export const CLASS_PATHS = Object.fromEntries(Object.entries(CLASS_LINES).map(([cls, line]) =>
  [cls, Object.fromEntries(Object.entries(line.branches).map(([id, b]) => [id, { name: b.name, powers: b.advanced.powers }]))]));

export const CLASS_PATH_RULES = { unlockLevels: { advance: LINE_RULES.advanceLevel, evolve: LINE_RULES.evolveLevel }, shieldCap: LINE_RULES.shieldCap };
