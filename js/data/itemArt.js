import { ARMS } from './newLooks.js';
// Match the base name after the generated prefix. Artwork never determines rarity.
export const ITEM_ART = {
  'Cutlass': 'cutlass.png',
  'Broadsword': 'broadsword.png',
  'Sabre': 'sabre.png',
  'Helm': 'helm.png',
  'Sallet': 'sallet.png',
  'Barbute': 'barbute.png',
  'Breastplate': 'breastplate.png',
  'Hauberk': 'hauberk.png',
  'Cuirass': 'cuirass.png',
  'Pauldrons': 'pauldrons.png',
  'Spaulders': 'spaulders.png',
  'Gauntlets': 'gauntlets.png',
  'Grips': 'grips.png',
  'Greaves': 'greaves.png',
  'Legplates': 'legplates.png',
  'Sabatons': 'sabatons.png',
  'Treads': 'treads.png',
  'Last Watch': 'last-watch.png',
  // Placeholder pictures (simple drawings) until real art is made.
  'Greatsword': 'greatsword.png',
  'Warhammer': 'warhammer.png',
  'Band': 'ring.png', 'Signet': 'ring.png', 'Loop': 'ring.png',
  'Stud': 'earring.png', 'Pearl Drop': 'earring.png', 'Hoop': 'earring.png',
  'Buckler': 'buckler.png', 'Kite Shield': 'kiteshield.png', 'Tower Shield': 'towershield.png',
  'Orb': 'orb.png', 'Scrying Orb': 'scryingorb.png',
  'Skull': 'skull.png', 'Grinning Skull': 'grinningskull.png',
  'Tome': 'tome.png', 'Codex': 'tome.png', 'Grimoire': 'grimoire.png',
  // Meshy gear (models in assets/models/gear/, pictures rendered from the models).
  'Staff': 'staff.png', 'Wand': 'wand.png', 'Longbow': 'longbow.png', 'Dagger': 'dagger.png', 'Battle Axe': 'battleaxe.png',
  'Runeblade': 'runeblade.png', 'Claymore': 'claymore.png', 'Morningstar': 'morningstar.png', 'Hand Axe': 'cleaver.png',
  'Crystal Staff': 'crystalstaff.png', 'Moon Staff': 'moonstaff.png', 'Ember Wand': 'emberwand.png', 'Shortbow': 'shortbow.png',
  'Recurve Bow': 'recurvebow.png', 'Kris': 'kris.png', 'Stiletto': 'stiletto.png', 'Owl Totem': 'owltotem.png', 'Seed Totem': 'seedtotem.png',
  'Circlet': 'circlet.png', 'Crown': 'crown.png', 'Robe': 'robe.png', 'Mantle': 'mantle.png', 'Wraps': 'wraps.png', 'Slippers': 'slippers.png',
  // Outfit armor (worn on the hero, js/data/gear.js armorFor); pictures rendered from the models.
  'Knight Plate': 'knightplate.png', 'Gilded Plate': 'gildedplate.png', 'Shadow Plate': 'shadowplate.png', 'Knight Helm': 'knighthelm.png',
};

// NEW LOOKS: the Blender weapons' cards are drawn from their own models (tools/item-pictures.mjs)
for (const [id, a] of Object.entries(ARMS)) ITEM_ART[a.item] = 'blender/' + (a.art || id) + '.png';

// Highlight, shell, shadow, markings, jewel. Add a row for each new pet.
export const EGG_PALETTES = {
  pip:   ['#fff8c9','#ffbc4a','#bc432c','#9d2739','#ffec78'],
  kip:   ['#d7ffec','#50e3cc','#235398','#dc517b','#ffb5a2'],
  scoop: ['#e5fcff','#65baff','#443591','#21396b','#6fffff'],
  folio: ['#fff2d7','#cca1ff','#513879','#6a3d81','#ffe57a'],
  raven: ['#dda7ff','#764ab3','#241834','#241336','#ff84ff'],
};
