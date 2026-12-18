// The small bonus each pet gives its owner while it is the active pet (a fraction: 0.03 = +3%).
// Taken from the pet notes (data/pets.js; the Raven's from the hunt proposal). Attacks and heals come later with the balance pass.
import { PETS } from '../data/pets.js';
import { RAVEN_HUNT_PROPOSAL } from '../data/hardPets.js';

const PASSIVES = {
  pip: PETS.pip.passive, kip: PETS.kip.passive, scoop: PETS.scoop.passive, folio: PETS.folio.passive,
  raven: RAVEN_HUNT_PROPOSAL.proposedStats.passive,
};
const LABELS = { moveSpeed: 'move speed', healingReceived: 'healing received', goldGain: 'gold', critChance: 'crit chance', maxHp: 'health' };
export const passiveOf = id => PASSIVES[id] || null;
export const passiveText = id => { const p = PASSIVES[id]; return p ? `${p.name}: +${p.percent}% ${LABELS[p.stat] || p.stat}` : ''; };
// bonus('moveSpeed') for the pet that is out now.
let active = null;
export const setBonusPet = id => { active = id; };
export const bonus = stat => (active && PASSIVES[active] && PASSIVES[active].stat === stat) ? PASSIVES[active].percent / 100 : 0;
