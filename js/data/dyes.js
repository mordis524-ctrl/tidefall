// DYES for class models (docs/design/REDESIGN.md, Looks). A hero's dye is { main, trim, metal }: one dye id per zone,
// or null for the model's own colors. Zones come from each model's dye map (tools/dyemap.py); skin, face, hair and
// eyes never take dye. The shader (js/looks/dye.js) keeps the model's own light and shade.
//
//   hex     the color a zone shows at its average brightness
//   tier    'basic' = always in the Wardrobe (later: bought in town shops); 'rare' = only once owned
//           (hero.cosmetics.dyes, see unlockDye in js/looks/heroLooks.js). The owner judges rarity after testing.
//   finish  rare dye effects: 'metallic' (bright shine that follows the light), 'shift' (slow color shift toward
//           hex2), 'glow' (faint self-light). Basic dyes have none.

export const DYES = {
  // ---- basic ----
  crimson:  { name: 'Crimson',     hex: '#a3202c', tier: 'basic' },
  ember:    { name: 'Ember',       hex: '#d2601e', tier: 'basic' },
  sunflower:{ name: 'Sunflower',   hex: '#d9a827', tier: 'basic' },
  moss:     { name: 'Moss',        hex: '#4f7a2c', tier: 'basic' },
  teal:     { name: 'Tide Teal',   hex: '#1f8a8a', tier: 'basic' },
  royal:    { name: 'Royal Blue',  hex: '#2a4fb8', tier: 'basic' },
  violet:   { name: 'Dusk Violet', hex: '#6a34a8', tier: 'basic' },
  rose:     { name: 'Rose',        hex: '#c75a8c', tier: 'basic' },
  snow:     { name: 'Snow',        hex: '#e6e4dc', tier: 'basic' },
  slate:    { name: 'Slate',       hex: '#55606e', tier: 'basic' },
  ink:      { name: 'Ink',         hex: '#22202a', tier: 'basic' },
  bark:     { name: 'Bark',        hex: '#5e3b22', tier: 'basic' },
  // ---- rare (not in the Wardrobe until owned; sources and odds are the owner's call) ----
  moonsilver: { name: 'Moonsilver', hex: '#c8d6ec', tier: 'rare', finish: 'metallic' },
  sunGold:    { name: 'Sun Gold',   hex: '#e0a530', tier: 'rare', finish: 'metallic' },
  auroraTide: { name: 'Aurora Tide', hex: '#2fb6a0', hex2: '#7a4fe0', tier: 'rare', finish: 'shift' },
  tollTeal:   { name: 'Toll Teal',  hex: '#18a79c', hex2: '#e0b45a', tier: 'rare', finish: 'shift' },   // only in the Drowned Keep's Drying Room (DUNGEON MAPS)
  quenchBlue: { name: 'Quench Blue', hex: '#2f5fb4', hex2: '#ff8f42', tier: 'rare', finish: 'shift' },   // only in the Ember Depths, in the water of the Quench (DUNGEON MAPS)
  cornerRed:  { name: 'Corner Red', hex: '#b8242c', hex2: '#ffb04a', tier: 'rare', finish: 'shift' },    // LAND: the Big Ring under the Count House
  ringChalk:  { name: 'Ring Chalk', hex: '#efe6d2', hex2: '#b8a8d8', tier: 'rare', finish: 'shift' },    // LAND: the Big Ring
  lowTide:    { name: 'Low Tide',   hex: '#1f4a55', hex2: '#6ff0d8', tier: 'rare', finish: 'shift' },    // LAND: the Big Ring
  emberGlow:  { name: 'Emberglow',  hex: '#e0561e', tier: 'rare', finish: 'glow' },
};

export const DYE_ZONES = [
  { id: 'main', name: 'Main', hint: 'cloth or plate' },
  { id: 'trim', name: 'Trim', hint: 'edges, straps, belts' },
  { id: 'metal', name: 'Metal', hint: 'buckles, studs, crowns' },
  { id: 'lining', name: 'Lining', hint: 'inside of the collar, rolled cuff', only: 'lining' },          // only for a model with a lining (`lining` in js/models.js): Nolan
];

// Starting dyes offered at hero creation (main zone; trim and metal keep the model's colors).
export const STARTING_DYES = [null, 'crimson', 'royal', 'moss', 'violet', 'teal', 'slate', 'ink'];
