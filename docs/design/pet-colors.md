# Pet colors and shinies — 2026-12-17

Three alternate palettes per family, plus one very rare shiny. The original concept palette remains freely selectable. Colors apply to the same model and to either unlocked form; they do not unlock an evolution. No stats, geometry changes, duplicate model downloads, real money, purchases, premium tiers or pressure timers. The reserved Raven is a proposal only, not a live pool.

## Recolor implementation

Each palette lists target sRGB hex colors for **body / markings / glow / accessory**. Use stage-specific texture-space masks with soft boundaries, preserving luminance and hand-painted shadows/highlights (do not multiply the entire base texture by a flat color). Regions absent from a form are no-ops. Preserve eye whites/pupils, mouths, teeth, metallic highlight values, and unmasked pixels. Glow targets are a color for an optional small masked emissive pass or procedural effect, not proof an emissive material exists. Sparkles are inexpensive optional particles, not part of the mesh.

The plan is permanent account-wide unlocks earned by clearing encounters or sanctuary milestones; standard palettes can be chosen through the wardrobe after earning them. Proposed shiny chance: 0.5% per eligible repeat egg earned through play; roll only once per eligible earned egg, cosmetic and never higher power. Do not apply this to the reserved Raven boss roll until its acquisition is approved. No cost or paid currency, no lockouts or expiry. The rate is a tuning proposal for owner review, not wired game logic.

## Palette table

Order: body · markings · glow · accessory. A dash in a region means the original form has no relevant accessory. The data module is authoritative.

| Family | Variant | Body | Markings | Glow | Accessory | Sparkle (shiny only) |
|---|---|---|---|---|---|---|
| Pip / Bonfire Fox | Cinder Night | #362d4e | #f6b981 | #ff7944 | #a65d72 | — |
| Pip / Bonfire Fox | Frostfire | #7699bc | #e9fcff | #76dbff | #b3cddc | — |
| Pip / Bonfire Fox | Peach Blossom | #df8c99 | #fff0ca | #ffc76a | #e589ab | — |
| Pip / Bonfire Fox | Sunfire ★ | #fff0b3 | #fffff4 | #ffd943 | #eeb853 | tiny gold embers drift from tail |
| Bud / Oak Knight | Autumn Oak | #a66c43 | #eac986 | #ffad48 | #8e4234 | — |
| Bud / Oak Knight | Rain Moss | #315f67 | #a3e6a4 | #83fff1 | #4d6660 | — |
| Bud / Oak Knight | Cherry Grove | #a6638a | #fad9b5 | #ffd4a1 | #864759 | — |
| Bud / Oak Knight | Golden Sprout ★ | #f2c758 | #fff8cf | #a9ff7a | #c18c49 | little golden leaf sparks at the shield |
| Tuft / Cloud Ram | Lavender Mist | #bca5e6 | #665c92 | #ebb9ff | #d7bb77 | — |
| Tuft / Cloud Ram | Storm Cloud | #566983 | #cad6eb | #83d7ff | #7896c7 | — |
| Tuft / Cloud Ram | Rose Dawn | #f3bbbe | #ffe6d7 | #ff8fb4 | #b67752 | — |
| Tuft / Cloud Ram | Pearl Halo ★ | #fff9ed | #f8d7b0 | #ffe9b1 | #ffd765 | floating pearl starlets around wool |
| Folio / Atlas Owl | Midnight Atlas | #26344f | #98c5e7 | #7bf7fd | #bfa8db | — |
| Folio / Atlas Owl | Copper Folio | #874e5a | #f6ce91 | #ffe9a4 | #d28a53 | — |
| Folio / Atlas Owl | Moss Manuscript | #42776b | #d9e2b4 | #beff96 | #9a8255 | — |
| Folio / Atlas Owl | Star Chart ★ | #f5edd4 | #b7b3eb | #feed91 | #ffd061 | gold constellation dots around wingtips |
| Zip / Orchard Queen | Bluebell | #b7bbff | #4862b4 | #9cf5ff | #765dc4 | — |
| Zip / Orchard Queen | Clover | #d0dd75 | #527c5a | #bfffb8 | #6dad79 | — |
| Zip / Orchard Queen | Poppy | #ffaa64 | #b34c61 | #ffd173 | #9f596d | — |
| Zip / Orchard Queen | Royal Honey ★ | #fde5a1 | #9a6837 | #fffff0 | #f2c66e | small hexagonal gold glints |
| Kip / Reef Prince | Lagoon | #3b9a9e | #b4f6dc | #f5ffbb | #76c5cc | — |
| Kip / Reef Prince | Sunset Reef | #dc6f64 | #ffc58d | #ffdc99 | #bd79b5 | — |
| Kip / Reef Prince | Deep Orchid | #765b9f | #e2a7cc | #b8f6ff | #9472d1 | — |
| Kip / Reef Prince | Opal Reef ★ | #f7dce6 | #c5edf7 | #fffbdd | #d8ba88 | opal bubble-like sparkles around tail |
| Bell / Belfry Crab | Verdigris | #6e8e88 | #c4d8a5 | #8df9df | #458f86 | — |
| Bell / Belfry Crab | Iron Chime | #5c6383 | #a2b5d5 | #90cfff | #767b94 | — |
| Bell / Belfry Crab | Crimson Brass | #aa4e5d | #fad1a5 | #ffe17a | #a46d36 | — |
| Bell / Belfry Crab | Sunken Crown ★ | #f7deb4 | #fafae9 | #ffe570 | #d9a945 | gold flecks ring outward on steps |
| Wisp / Watchwing | Night Watch | #424b74 | #9fbbe5 | #a8faff | #9fbae0 | — |
| Wisp / Watchwing | Copper Coast | #dca57f | #845c73 | #ffcb73 | #bf8251 | — |
| Wisp / Watchwing | Sea Glass | #c5fcef | #449fb2 | #8ffff5 | #9cccdc | — |
| Wisp / Watchwing | Beacon Pearl ★ | #fff7d4 | #e1caf7 | #fffeb0 | #d5ad62 | one soft star glint near crest |
| Sprat / Galleon Drake | Crimson Sail | #8f394f | #f2baa9 | #fff091 | #b47c51 | — |
| Sprat / Galleon Drake | Night Frigate | #3c3d73 | #aab7e5 | #99d9ff | #8e83c0 | — |
| Sprat / Galleon Drake | Emerald Clipper | #4d896a | #dcf2a1 | #c9ff9d | #a7a657 | — |
| Sprat / Galleon Drake | Royal Galleon ★ | #f2ce83 | #fffcda | #ffffa0 | #d4a557 | gold star sparks trail from rudder |
| Nib / Aurora Jack | Dusk Hare | #8b84b5 | #e0d8ed | #ff9ced | #afa4df | — |
| Nib / Aurora Jack | Forest Frost | #b6d4b8 | #4c9280 | #a7ffe1 | #6cb6a9 | — |
| Nib / Aurora Jack | Glacier Rose | #f7d8e0 | #c776a2 | #ffbded | #b57a9c | — |
| Nib / Aurora Jack | Aurora Pearl ★ | #fffbeb | #e7e6ff | #9dfdeb | #c7eeff | aurora starlets blink at ear tips |
| Puff / Glacier Ox | Polar Night | #6b759c | #a6b9de | #9af6ff | #415b8d | — |
| Puff / Glacier Ox | Copper Yak | #c59e76 | #e8cba2 | #ffd49a | #855a56 | — |
| Puff / Glacier Ox | Mint Drift | #c2e8d8 | #869fbc | #8effd8 | #447f8d | — |
| Puff / Glacier Ox | Ivory Glacier ★ | #fff5dc | #e2e8f8 | #fff2ae | #f7c166 | snow-gold flecks fall from horns |
| Scoop / Diamond Digger | Ruby Miner | #613c65 | #dca2ad | #ff7489 | #96505c | — |
| Scoop / Diamond Digger | Jade Delver | #356b60 | #94c79f | #a4ffcc | #568e78 | — |
| Scoop / Diamond Digger | Amethyst Pick | #564b82 | #a9a4d6 | #d7a2ff | #7462a2 | — |
| Scoop / Diamond Digger | Prism Digger ★ | #f0dfea | #d9f8ff | #fff1a7 | #e0c98a | facet glints on claw swings |
| Plum / Velvet Echo | Blue Orchid | #3c567d | #8cc3e1 | #b7ffff | #677ebd | — |
| Plum / Velvet Echo | Ember Bloom | #8a4b63 | #e38d73 | #ffd297 | #b65a68 | — |
| Plum / Velvet Echo | Moon Petal | #bca5cf | #f6d7e9 | #e4f4ff | #917cbd | — |
| Plum / Velvet Echo | Starlit Blossom ★ | #f5e0c9 | #e4a6c8 | #fff2ab | #d9a769 | petal-shaped star flashes at wingtips |
| Lux / Moon Parasol | Sun Parasol | #c99655 | #f7d79d | #ffe99f | #c46668 | — |
| Lux / Moon Parasol | Night Fern | #37516e | #93c6b4 | #a9fff0 | #575b94 | — |
| Lux / Moon Parasol | Rose Spore | #b879a7 | #f2b9c8 | #ffccf4 | #8f5688 | — |
| Lux / Moon Parasol | Moon Opal ★ | #f3e4ff | #b9dff6 | #fff6c4 | #e0c0d8 | little motes shimmer from cap |
| Onyx / Eclipse Lynx | Solar Ash | #4b4247 | #e5a95f | #ffce78 | #b6764c | — |
| Onyx / Eclipse Lynx | Moonlit Ink | #283e58 | #a9daed | #97f7ff | #728fb8 | — |
| Onyx / Eclipse Lynx | Rose Quartz | #784e79 | #eab6cb | #ffc4d9 | #a5659c | — |
| Onyx / Eclipse Lynx | Eclipse Pearl ★ | #f1e9d8 | #b5a4dd | #fff9ba | #d8b06e | tiny crescent-shaped glints above ruff |
| Amethystbound Raven / Astral Ascendant | Opal Night | #37364f | #b7cbd7 | #aaf7ff | #9b9ecc | — |
| Amethystbound Raven / Astral Ascendant | Ruby Comet | #41303f | #d48892 | #ffa6a0 | #b34e68 | — |
| Amethystbound Raven / Astral Ascendant | Golden Dusk | #50404d | #e2b56e | #ffe39b | #c08c54 | — |
| Amethystbound Raven / Astral Ascendant | Astral Prism ★ | #efdfee | #b7b8e6 | #fff3a6 | #d8b1f1 | rare constellation twinkle over crown |

## Per-part region mapping

The hatchling and final-form versions need separate masks because their UVs and silhouettes differ. The map below is descriptive guidance for matching the existing concepts, not a claim that materials are already split.

| Pet | Body | Markings | Glow | Accessory |
|---|---|---|---|---|
| Pip / Bonfire Fox | apricot coat → adult rust coat | cream paws, muzzle and tail plume | candlewick → flame tail tip | shoulder mane (adult; no separate hatchling accessory) |
| Bud / Oak Knight | green skin | belly and leaf accents | seed gem | acorn cap → oak shell and shield |
| Tuft / Cloud Ram | wool | face, feet and curls | heart gem | dandelion puff → horns |
| Folio / Atlas Owl | violet body feathers | parchment page feathers | map sigils | book breast → page-feather crown |
| Zip / Orchard Queen | fuzzy golden body | violet stripes and wing membranes | honey wing sheen | satchel and blossom crown |
| Kip / Reef Prince | coral pink skin | gills and scalloped tail frill | teal luminous trim on gills/tail and pearl | pearl circlet (adult; hatchling has none) |
| Bell / Belfry Crab | crab shell and claws | claw tips and shell accents | bell glow | brass bell → ornate belfry |
| Wisp / Watchwing | white body feathers | wings and wingtips | lantern light | crown lantern → chest lantern crest |
| Sprat / Galleon Drake | teal scales | cream sails and fin membranes | prismatic gold accent | gold prow horns and crest |
| Nib / Aurora Jack | white fur | back stripe and paw accents | crystal ears | crystal ear base (no detached accessory) |
| Puff / Glacier Ox | wool mantle | undercoat and face | ice horns | knitted hoof wraps |
| Scoop / Diamond Digger | blue fur | light-blue belly and muzzle | crystal claws and brow | none (keep any brow setting as marking) |
| Plum / Velvet Echo | violet fur | wing membranes and petal frills | rose chest motif | blossom ear crown/frills |
| Lux / Moon Parasol | lavender fuzz | wing patterns | mint spores and glowing cap underside | mushroom cap |
| Onyx / Eclipse Lynx | violet-black fur | gold crescent and coat marks | amethyst shoulder facets | collar → crescent ruff |
| Amethystbound Raven / Astral Ascendant | obsidian feathers | crystal-edged pinions | violet chest gem and eyes | crystal crown |

## Test-model recolor feasibility

All three final GLBs contain one skinned mesh/material and one JPEG base-color atlas; there are no independent body/marking/accessory materials or emissive textures. As a result **none** of the per-part colors can be applied independently with a simple `material.color` assignment. Clean regions below mean visually distinct regions suitable for a painted or generated UV mask; no masks, emissive meshes or shader code are included in this pass.

| Final model | Clean candidate masks | Tricky / not independent |
|---|---|---|
| Bonfire Fox (`pip`) | Broad orange coat, cream paws/chest, cream tail plume; orange tail tip is a good separate glow mask. | Amber shoulder mane and orange coat overlap in hue, so use location-aware hand masks, not global hue replacement. Eyes and dark eyelids must be excluded. Mane is integrated fur, not a detachable accessory. |
| Reef Prince (`kip`) | Pink skin, light dorsal spots and belly; turquoise interior of tail frill and teal pearl are strongly separated visually. | Gills and skin share coral/pink hues; region masks needed to change gills apart from body. Pearl circlet gold is a very small baked region, no detachable accessory/actual emission. Avoid recoloring eyes. |
| Diamond Digger (`scoop`) | Blue outer fur, pale-blue belly/muzzle, comparatively distinct cyan crystal claws and brow facets. | Preserve facet contrast and whites; cyan-to-pale-blue boundaries need mask cleanup. No accessory mesh or independent glow: accessory color is a no-op on the delivered model. Whiskers, nose and tiny claws are protected details. |

For integration, preview a test palette at native 720p and at close-up; if masks bleed or eyes change, disable that slot rather than recolor indiscriminately.
