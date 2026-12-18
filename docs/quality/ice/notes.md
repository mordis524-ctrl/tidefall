# Ice Caverns art pass (Claude, 2026-12-18, branch claude-ice-caverns)

What changed (only js/kit/iceKit.js, js/zones/iceCaverns.js, js/kitInfo.js):
- **Cold cavern light** (`coldAtmosphere`, run by `iceTerrain`): moonlit blue sun and sky, deep blue fog, sky colors and a fresh environment map. The old pale pink snow lit by the warm dusk sun went over the bloom threshold, so the whole floor glowed into a haze. Now the snow sits below it and only crystals, cracks, runes and lanterns glow. Any zone with Ice ground gets this light (also "Empty ice field").
- **Snow floor:** deeper periwinkle snow with soft wind bands; `frostPatches` adds thin glossy ice patches and low ridges.
- **Boss ring** (`iceArena`) at the boss spawn: a flush rune dais, six frozen pylons with floating, bobbing crystals, one cold light. The old sigil lake in the middle is now a plain lake.
- **Glacier walls:** `iceWallRun` is now a dark plinth, one leaning ice slab per segment, glossy veins, a mint seam and a pillowy snow cap (same colliders as before).
- **Warm accents:** two `iceLantern`s flank the way into the boss ring.
- Calmer glow: smaller halos on crystals and frost flowers, dimmer crystal tips and lights, smaller snowflakes.
- Builder: "Ice boss ring", "Ice lantern" (Nature) and "Frost patches" (Whole zone).

Checks: lint clean, no console errors in the game or the builder, frame rate no worse than the Drowned Keep in the software renderer. Before/after: before-after.jpg.
