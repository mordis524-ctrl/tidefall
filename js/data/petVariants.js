// Cosmetic palettes only. Original appearance remains unchanged unless a variant is selected.
// Semantic slots need per-stage UV masks; no material tint is applied by this module.
// Unlocks earned only by play; shiny rarity is cosmetic, not a stat modifier.
export const PET_VARIANTS = {
  pip: {
    name: "Pip / Bonfire Fox",
    reserved: false,
    parts: {"body": "apricot coat → adult rust coat", "markings": "cream paws, muzzle and tail plume", "glow": "candlewick → flame tail tip", "accessory": "shoulder mane (adult; no separate hatchling accessory)"},
    variants: [
      {"id": "cinder-night", "name": "Cinder Night", "tier": "standard", "colors": {"body": "#362d4e", "markings": "#f6b981", "glow": "#ff7944", "accessory": "#a65d72"}},
      {"id": "frostfire", "name": "Frostfire", "tier": "standard", "colors": {"body": "#7699bc", "markings": "#e9fcff", "glow": "#76dbff", "accessory": "#b3cddc"}},
      {"id": "peach-blossom", "name": "Peach Blossom", "tier": "standard", "colors": {"body": "#df8c99", "markings": "#fff0ca", "glow": "#ffc76a", "accessory": "#e589ab"}},
      {"id": "sunfire", "name": "Sunfire", "tier": "shiny", "colors": {"body": "#fff0b3", "markings": "#fffff4", "glow": "#ffd943", "accessory": "#eeb853"}, "sparkle": "tiny gold embers drift from tail"},
    ],
  },
  bud: {
    name: "Bud / Oak Knight",
    reserved: false,
    parts: {"body": "green skin", "markings": "belly and leaf accents", "glow": "seed gem", "accessory": "acorn cap → oak shell and shield"},
    variants: [
      {"id": "autumn-oak", "name": "Autumn Oak", "tier": "standard", "colors": {"body": "#a66c43", "markings": "#eac986", "glow": "#ffad48", "accessory": "#8e4234"}},
      {"id": "rain-moss", "name": "Rain Moss", "tier": "standard", "colors": {"body": "#315f67", "markings": "#a3e6a4", "glow": "#83fff1", "accessory": "#4d6660"}},
      {"id": "cherry-grove", "name": "Cherry Grove", "tier": "standard", "colors": {"body": "#a6638a", "markings": "#fad9b5", "glow": "#ffd4a1", "accessory": "#864759"}},
      {"id": "golden-sprout", "name": "Golden Sprout", "tier": "shiny", "colors": {"body": "#f2c758", "markings": "#fff8cf", "glow": "#a9ff7a", "accessory": "#c18c49"}, "sparkle": "little golden leaf sparks at the shield"},
    ],
  },
  tuft: {
    name: "Tuft / Cloud Ram",
    reserved: false,
    parts: {"body": "wool", "markings": "face, feet and curls", "glow": "heart gem", "accessory": "dandelion puff → horns"},
    variants: [
      {"id": "lavender-mist", "name": "Lavender Mist", "tier": "standard", "colors": {"body": "#bca5e6", "markings": "#665c92", "glow": "#ebb9ff", "accessory": "#d7bb77"}},
      {"id": "storm-cloud", "name": "Storm Cloud", "tier": "standard", "colors": {"body": "#566983", "markings": "#cad6eb", "glow": "#83d7ff", "accessory": "#7896c7"}},
      {"id": "rose-dawn", "name": "Rose Dawn", "tier": "standard", "colors": {"body": "#f3bbbe", "markings": "#ffe6d7", "glow": "#ff8fb4", "accessory": "#b67752"}},
      {"id": "pearl-halo", "name": "Pearl Halo", "tier": "shiny", "colors": {"body": "#fff9ed", "markings": "#f8d7b0", "glow": "#ffe9b1", "accessory": "#ffd765"}, "sparkle": "floating pearl starlets around wool"},
    ],
  },
  folio: {
    name: "Folio / Atlas Owl",
    reserved: false,
    parts: {"body": "violet body feathers", "markings": "parchment page feathers", "glow": "map sigils", "accessory": "book breast → page-feather crown"},
    variants: [
      {"id": "midnight-atlas", "name": "Midnight Atlas", "tier": "standard", "colors": {"body": "#26344f", "markings": "#98c5e7", "glow": "#7bf7fd", "accessory": "#bfa8db"}},
      {"id": "copper-folio", "name": "Copper Folio", "tier": "standard", "colors": {"body": "#874e5a", "markings": "#f6ce91", "glow": "#ffe9a4", "accessory": "#d28a53"}},
      {"id": "moss-manuscript", "name": "Moss Manuscript", "tier": "standard", "colors": {"body": "#42776b", "markings": "#d9e2b4", "glow": "#beff96", "accessory": "#9a8255"}},
      {"id": "star-chart", "name": "Star Chart", "tier": "shiny", "colors": {"body": "#f5edd4", "markings": "#b7b3eb", "glow": "#feed91", "accessory": "#ffd061"}, "sparkle": "gold constellation dots around wingtips"},
    ],
  },
  zip: {
    name: "Zip / Orchard Queen",
    reserved: false,
    parts: {"body": "fuzzy golden body", "markings": "violet stripes and wing membranes", "glow": "honey wing sheen", "accessory": "satchel and blossom crown"},
    variants: [
      {"id": "bluebell", "name": "Bluebell", "tier": "standard", "colors": {"body": "#b7bbff", "markings": "#4862b4", "glow": "#9cf5ff", "accessory": "#765dc4"}},
      {"id": "clover", "name": "Clover", "tier": "standard", "colors": {"body": "#d0dd75", "markings": "#527c5a", "glow": "#bfffb8", "accessory": "#6dad79"}},
      {"id": "poppy", "name": "Poppy", "tier": "standard", "colors": {"body": "#ffaa64", "markings": "#b34c61", "glow": "#ffd173", "accessory": "#9f596d"}},
      {"id": "royal-honey", "name": "Royal Honey", "tier": "shiny", "colors": {"body": "#fde5a1", "markings": "#9a6837", "glow": "#fffff0", "accessory": "#f2c66e"}, "sparkle": "small hexagonal gold glints"},
    ],
  },
  kip: {
    name: "Kip / Reef Prince",
    reserved: false,
    parts: {"body": "coral pink skin", "markings": "gills and scalloped tail frill", "glow": "teal luminous trim on gills/tail and pearl", "accessory": "pearl circlet (adult; hatchling has none)"},
    variants: [
      {"id": "lagoon", "name": "Lagoon", "tier": "standard", "colors": {"body": "#3b9a9e", "markings": "#b4f6dc", "glow": "#f5ffbb", "accessory": "#76c5cc"}},
      {"id": "sunset-reef", "name": "Sunset Reef", "tier": "standard", "colors": {"body": "#dc6f64", "markings": "#ffc58d", "glow": "#ffdc99", "accessory": "#bd79b5"}},
      {"id": "deep-orchid", "name": "Deep Orchid", "tier": "standard", "colors": {"body": "#765b9f", "markings": "#e2a7cc", "glow": "#b8f6ff", "accessory": "#9472d1"}},
      {"id": "opal-reef", "name": "Opal Reef", "tier": "shiny", "colors": {"body": "#f7dce6", "markings": "#c5edf7", "glow": "#fffbdd", "accessory": "#d8ba88"}, "sparkle": "opal bubble-like sparkles around tail"},
    ],
  },
  bell: {
    name: "Bell / Belfry Crab",
    reserved: false,
    parts: {"body": "crab shell and claws", "markings": "claw tips and shell accents", "glow": "bell glow", "accessory": "brass bell → ornate belfry"},
    variants: [
      {"id": "verdigris", "name": "Verdigris", "tier": "standard", "colors": {"body": "#6e8e88", "markings": "#c4d8a5", "glow": "#8df9df", "accessory": "#458f86"}},
      {"id": "iron-chime", "name": "Iron Chime", "tier": "standard", "colors": {"body": "#5c6383", "markings": "#a2b5d5", "glow": "#90cfff", "accessory": "#767b94"}},
      {"id": "crimson-brass", "name": "Crimson Brass", "tier": "standard", "colors": {"body": "#aa4e5d", "markings": "#fad1a5", "glow": "#ffe17a", "accessory": "#a46d36"}},
      {"id": "sunken-crown", "name": "Sunken Crown", "tier": "shiny", "colors": {"body": "#f7deb4", "markings": "#fafae9", "glow": "#ffe570", "accessory": "#d9a945"}, "sparkle": "gold flecks ring outward on steps"},
    ],
  },
  wisp: {
    name: "Wisp / Watchwing",
    reserved: false,
    parts: {"body": "white body feathers", "markings": "wings and wingtips", "glow": "lantern light", "accessory": "crown lantern → chest lantern crest"},
    variants: [
      {"id": "night-watch", "name": "Night Watch", "tier": "standard", "colors": {"body": "#424b74", "markings": "#9fbbe5", "glow": "#a8faff", "accessory": "#9fbae0"}},
      {"id": "copper-coast", "name": "Copper Coast", "tier": "standard", "colors": {"body": "#dca57f", "markings": "#845c73", "glow": "#ffcb73", "accessory": "#bf8251"}},
      {"id": "sea-glass", "name": "Sea Glass", "tier": "standard", "colors": {"body": "#c5fcef", "markings": "#449fb2", "glow": "#8ffff5", "accessory": "#9cccdc"}},
      {"id": "beacon-pearl", "name": "Beacon Pearl", "tier": "shiny", "colors": {"body": "#fff7d4", "markings": "#e1caf7", "glow": "#fffeb0", "accessory": "#d5ad62"}, "sparkle": "one soft star glint near crest"},
    ],
  },
  sprat: {
    name: "Sprat / Galleon Drake",
    reserved: false,
    parts: {"body": "teal scales", "markings": "cream sails and fin membranes", "glow": "prismatic gold accent", "accessory": "gold prow horns and crest"},
    variants: [
      {"id": "crimson-sail", "name": "Crimson Sail", "tier": "standard", "colors": {"body": "#8f394f", "markings": "#f2baa9", "glow": "#fff091", "accessory": "#b47c51"}},
      {"id": "night-frigate", "name": "Night Frigate", "tier": "standard", "colors": {"body": "#3c3d73", "markings": "#aab7e5", "glow": "#99d9ff", "accessory": "#8e83c0"}},
      {"id": "emerald-clipper", "name": "Emerald Clipper", "tier": "standard", "colors": {"body": "#4d896a", "markings": "#dcf2a1", "glow": "#c9ff9d", "accessory": "#a7a657"}},
      {"id": "royal-galleon", "name": "Royal Galleon", "tier": "shiny", "colors": {"body": "#f2ce83", "markings": "#fffcda", "glow": "#ffffa0", "accessory": "#d4a557"}, "sparkle": "gold star sparks trail from rudder"},
    ],
  },
  nib: {
    name: "Nib / Aurora Jack",
    reserved: false,
    parts: {"body": "white fur", "markings": "back stripe and paw accents", "glow": "crystal ears", "accessory": "crystal ear base (no detached accessory)"},
    variants: [
      {"id": "dusk-hare", "name": "Dusk Hare", "tier": "standard", "colors": {"body": "#8b84b5", "markings": "#e0d8ed", "glow": "#ff9ced", "accessory": "#afa4df"}},
      {"id": "forest-frost", "name": "Forest Frost", "tier": "standard", "colors": {"body": "#b6d4b8", "markings": "#4c9280", "glow": "#a7ffe1", "accessory": "#6cb6a9"}},
      {"id": "glacier-rose", "name": "Glacier Rose", "tier": "standard", "colors": {"body": "#f7d8e0", "markings": "#c776a2", "glow": "#ffbded", "accessory": "#b57a9c"}},
      {"id": "aurora-pearl", "name": "Aurora Pearl", "tier": "shiny", "colors": {"body": "#fffbeb", "markings": "#e7e6ff", "glow": "#9dfdeb", "accessory": "#c7eeff"}, "sparkle": "aurora starlets blink at ear tips"},
    ],
  },
  puff: {
    name: "Puff / Glacier Ox",
    reserved: false,
    parts: {"body": "wool mantle", "markings": "undercoat and face", "glow": "ice horns", "accessory": "knitted hoof wraps"},
    variants: [
      {"id": "polar-night", "name": "Polar Night", "tier": "standard", "colors": {"body": "#6b759c", "markings": "#a6b9de", "glow": "#9af6ff", "accessory": "#415b8d"}},
      {"id": "copper-yak", "name": "Copper Yak", "tier": "standard", "colors": {"body": "#c59e76", "markings": "#e8cba2", "glow": "#ffd49a", "accessory": "#855a56"}},
      {"id": "mint-drift", "name": "Mint Drift", "tier": "standard", "colors": {"body": "#c2e8d8", "markings": "#869fbc", "glow": "#8effd8", "accessory": "#447f8d"}},
      {"id": "ivory-glacier", "name": "Ivory Glacier", "tier": "shiny", "colors": {"body": "#fff5dc", "markings": "#e2e8f8", "glow": "#fff2ae", "accessory": "#f7c166"}, "sparkle": "snow-gold flecks fall from horns"},
    ],
  },
  scoop: {
    name: "Scoop / Diamond Digger",
    reserved: false,
    parts: {"body": "blue fur", "markings": "light-blue belly and muzzle", "glow": "crystal claws and brow", "accessory": "none (keep any brow setting as marking)"},
    variants: [
      {"id": "ruby-miner", "name": "Ruby Miner", "tier": "standard", "colors": {"body": "#613c65", "markings": "#dca2ad", "glow": "#ff7489", "accessory": "#96505c"}},
      {"id": "jade-delver", "name": "Jade Delver", "tier": "standard", "colors": {"body": "#356b60", "markings": "#94c79f", "glow": "#a4ffcc", "accessory": "#568e78"}},
      {"id": "amethyst-pick", "name": "Amethyst Pick", "tier": "standard", "colors": {"body": "#564b82", "markings": "#a9a4d6", "glow": "#d7a2ff", "accessory": "#7462a2"}},
      {"id": "prism-digger", "name": "Prism Digger", "tier": "shiny", "colors": {"body": "#f0dfea", "markings": "#d9f8ff", "glow": "#fff1a7", "accessory": "#e0c98a"}, "sparkle": "facet glints on claw swings"},
    ],
  },
  plum: {
    name: "Plum / Velvet Echo",
    reserved: false,
    parts: {"body": "violet fur", "markings": "wing membranes and petal frills", "glow": "rose chest motif", "accessory": "blossom ear crown/frills"},
    variants: [
      {"id": "blue-orchid", "name": "Blue Orchid", "tier": "standard", "colors": {"body": "#3c567d", "markings": "#8cc3e1", "glow": "#b7ffff", "accessory": "#677ebd"}},
      {"id": "ember-bloom", "name": "Ember Bloom", "tier": "standard", "colors": {"body": "#8a4b63", "markings": "#e38d73", "glow": "#ffd297", "accessory": "#b65a68"}},
      {"id": "moon-petal", "name": "Moon Petal", "tier": "standard", "colors": {"body": "#bca5cf", "markings": "#f6d7e9", "glow": "#e4f4ff", "accessory": "#917cbd"}},
      {"id": "starlit-blossom", "name": "Starlit Blossom", "tier": "shiny", "colors": {"body": "#f5e0c9", "markings": "#e4a6c8", "glow": "#fff2ab", "accessory": "#d9a769"}, "sparkle": "petal-shaped star flashes at wingtips"},
    ],
  },
  lux: {
    name: "Lux / Moon Parasol",
    reserved: false,
    parts: {"body": "lavender fuzz", "markings": "wing patterns", "glow": "mint spores and glowing cap underside", "accessory": "mushroom cap"},
    variants: [
      {"id": "sun-parasol", "name": "Sun Parasol", "tier": "standard", "colors": {"body": "#c99655", "markings": "#f7d79d", "glow": "#ffe99f", "accessory": "#c46668"}},
      {"id": "night-fern", "name": "Night Fern", "tier": "standard", "colors": {"body": "#37516e", "markings": "#93c6b4", "glow": "#a9fff0", "accessory": "#575b94"}},
      {"id": "rose-spore", "name": "Rose Spore", "tier": "standard", "colors": {"body": "#b879a7", "markings": "#f2b9c8", "glow": "#ffccf4", "accessory": "#8f5688"}},
      {"id": "moon-opal", "name": "Moon Opal", "tier": "shiny", "colors": {"body": "#f3e4ff", "markings": "#b9dff6", "glow": "#fff6c4", "accessory": "#e0c0d8"}, "sparkle": "little motes shimmer from cap"},
    ],
  },
  onyx: {
    name: "Onyx / Eclipse Lynx",
    reserved: false,
    parts: {"body": "violet-black fur", "markings": "gold crescent and coat marks", "glow": "amethyst shoulder facets", "accessory": "collar → crescent ruff"},
    variants: [
      {"id": "solar-ash", "name": "Solar Ash", "tier": "standard", "colors": {"body": "#4b4247", "markings": "#e5a95f", "glow": "#ffce78", "accessory": "#b6764c"}},
      {"id": "moonlit-ink", "name": "Moonlit Ink", "tier": "standard", "colors": {"body": "#283e58", "markings": "#a9daed", "glow": "#97f7ff", "accessory": "#728fb8"}},
      {"id": "rose-quartz", "name": "Rose Quartz", "tier": "standard", "colors": {"body": "#784e79", "markings": "#eab6cb", "glow": "#ffc4d9", "accessory": "#a5659c"}},
      {"id": "eclipse-pearl", "name": "Eclipse Pearl", "tier": "shiny", "colors": {"body": "#f1e9d8", "markings": "#b5a4dd", "glow": "#fff9ba", "accessory": "#d8b06e"}, "sparkle": "tiny crescent-shaped glints above ruff"},
    ],
  },
  amethystboundRaven: {
    name: "Amethystbound Raven / Astral Ascendant",
    reserved: true,
    parts: {"body": "obsidian feathers", "markings": "crystal-edged pinions", "glow": "violet chest gem and eyes", "accessory": "crystal crown"},
    variants: [
      {"id": "opal-night", "name": "Opal Night", "tier": "standard", "colors": {"body": "#37364f", "markings": "#b7cbd7", "glow": "#aaf7ff", "accessory": "#9b9ecc"}},
      {"id": "ruby-comet", "name": "Ruby Comet", "tier": "standard", "colors": {"body": "#41303f", "markings": "#d48892", "glow": "#ffa6a0", "accessory": "#b34e68"}},
      {"id": "golden-dusk", "name": "Golden Dusk", "tier": "standard", "colors": {"body": "#50404d", "markings": "#e2b56e", "glow": "#ffe39b", "accessory": "#c08c54"}},
      {"id": "astral-prism", "name": "Astral Prism", "tier": "shiny", "colors": {"body": "#efdfee", "markings": "#b7b8e6", "glow": "#fff3a6", "accessory": "#d8b1f1"}, "sparkle": "rare constellation twinkle over crown"},
    ],
  },
};

export const PET_VARIANT_RULES = {
  originalAlwaysAvailable: true,
  standard: { source: "gameplay", count: 3 },
  shiny: { source: "gameplay", rarity: "veryRare", proposedChancePercent: 0.5, cosmeticOnly: true },
  appliesToUnlockedStages: true,
  statChanges: false,
  realMoney: false,
};
