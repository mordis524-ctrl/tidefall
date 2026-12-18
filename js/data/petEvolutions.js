// Cosmetic-only concept data for Claude; no model spawning or stat changes.
import { PETS, PET_RULES } from './pets.js';
const art = id => 'assets/art/pets/pet_' + id + '_final.png';
const notes = {
  pip: { hatchling:'Apricot kit with oversized ears, cream paws and a candlewick tail.', final:'Graceful adult fire fox; sweeping flame-shaped cream tail, amber shoulder mane, strong triangular ears.', glow:'#ffb43b', height:1.12 },
  bud: { hatchling:'Mint bullfrog with a small acorn cap and corky chest.', final:'Broad moss-green bullfrog knight beneath a massive split acorn shell, leaf shield fused to one forearm, amber seed gem.', glow:'#ffc249', height:1.02 },
  tuft: { hatchling:'Round cream lamb with a dandelion puff of wool.', final:'Majestic cloud-wool ram with large curling golden horns, white cloud tufts and a softly luminous rose heart in the chest.', glow:'#ffaabb', height:1.12 },
  folio: { hatchling:'Lavender owlet with folded-paper wings and book-shaped breast.', final:'Regal violet owl with folded parchment atlas wings and page-feather crown; softly shining gold map symbols on broad wings.', glow:'#fff7ba', height:1.05 },
  zip: { hatchling:'Tiny fuzzy striped gold-and-violet bee carrying little saddlebags.', final:'Plump orchard queen bee with four broad petal-shaped translucent wings and a tiny blossom crown, violet honey satchel.', glow:'#ffcf42', height:0.82 },
  kip: { hatchling:'Pink coral axolotl with aqua external gills and wide smile.', final:'Regal coral reef axolotl; branching coral gill frills, thick scalloped swimming tail and teal pearl circlet.', glow:'#68ffed', height:0.90 },
  bell: { hatchling:'Rust-red hermit crab with a little brass handbell shell.', final:'Sturdy red hermit crab sporting a monumental belfry-shaped brass shell with rivets and golden bell mouth, massive claws.', glow:'#ffd751', height:1.10 },
  wisp: { hatchling:'White gull carrying a tiny blue lantern balanced on its crown.', final:'Elegant silver-white watch gull with swept seafoam wings, solid lantern-shaped chest crest and navy wingtips.', glow:'#16ddfb', height:1.05 },
  sprat: { hatchling:'Teal pocket drake with folded sailcloth wing fins and tiny gilded crest.', final:'Majestic sea-green quadruped drake, billowing cream sail-like wings, gold prow horns and a broad rudder-like tail.', glow:'#ffda65', height:1.35 },
  nib: { hatchling:'Snow hare with sapphire icicle ears and a round white tail.', final:'Athletic moon-white hare whose tall crystal ears arc like ice antlers, sapphire back stripe, snowshoe paws.', glow:'#77cdff', height:1.10 },
  puff: { hatchling:'Round fluffy white yak with knitted sapphire hoof cuffs.', final:'Broad glacier yak with a thick white wool mantle, large blue ice horns and knitted royal-blue wraps on hefty hooves.', glow:'#4985fe', height:1.30 },
  scoop: { hatchling:'Blue mole with little luminous crystal spoon claws.', final:'Stout diamond miner mole with wide shovel-shaped aqua crystal claws, faceted crystal brow and deep blue fur.', glow:'#86faff', height:0.95 },
  plum: { hatchling:'Violet bat with oversized plum blossom ears.', final:'Velvet-purple bat with wide petal-shaped wings, luxurious pink plum-blossom ear frills and softly glowing rose chest mark.', glow:'#ff87cf', height:0.88 },
  lux: { hatchling:'Lavender moth with a small glowing mushroom cap on its head.', final:'Grand moth with a pale mushroom parasol crest, huge patterned lilac wings and a luminous mint spore motif.', glow:'#94ffea', height:0.95 },
  onyx: { hatchling:'Near-black violet kitten with tiny amethyst collar stones.', final:'Sleek shadow lynx with pointed ear tufts, violet coat, golden crescent ruff and bold amethyst facets embedded in shoulder fur.', glow:'#ffbb58', height:1.22 }
};
export const PET_EVOLUTIONS = Object.fromEntries(Object.entries(PETS).map(([id,pet]) => {
  const n = notes[id];
  return [id, { id, hatchling: { name:pet.stages[0], description:n.hatchling }, final: {
    name:pet.stages[1], description:n.final, glow:n.glow, targetHeight:n.height, concept:art(id)
  }}];
}));
export const PET_EVOLUTION_UNLOCK = { level:PET_RULES.evolveLevel, hearts:PET_RULES.hearts, cosmeticOnly:true, reversible:true };
// Reserved proposal: NOT in PETS, Wish Tree banners, ordinary nest choices, or any live roll pool.
export const AMETHYSTBOUND_RAVEN = {
  id:'amethystboundRaven', collectionTier:'superRare', role:'support', rarityDisplayOnly:true,
  hatchling:{name:'Amethystbound Raven',description:'Small midnight raven chick with violet eyes, crystal shoulder bud and short broad wings.'},
  final:{name:'Amethystbound Raven — Astral Ascendant',description:'Regal obsidian raven with a sculptural amethyst crown, broad swept pinions edged in purple crystal and a single brilliant violet chest gem.',glow:'#b36bff',targetHeight:1.20},
  acquisition:{ source:'gloamBossClear', chancePercent:0.1, rollOncePer:'eligibleClearId', guaranteedAfterMisses:999, scope:'account', stopsAfterOwned:true },
  concept:null, model:null
};
