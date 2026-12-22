# Tidefall graphics review

Branch `chat/graphics-look` starts at `f1bf36a`. Claude reviews and merges it.

## Shared look — 8/10

The Drowned Keep uses cool stone, turquoise water, flowering banks and a compass inlay. Shore foam follows exposed edges. Applebell Green uses warmer paving, grass verges and leaf movement. Both share the same material and lighting code. The new artwork uses the existing floor polygons and path edges.

- `js/data/zoneLooks.js` holds the two presets and reusable paints. `js/kit.js` and `js/kit/` apply them to kit builds.
- `js/graphics/brush.js` and `materials.js` generate colourless texture detail and handle surfaces, wind, water and ice. `actors.js`, `js/models.js` and `js/heroModel.js` add a rim over the existing character materials.
- `js/graphics/post.js` handles contact shading, shafts, bloom and grading. Painted zones use screen-colour buffers and a final grading pass without a second output transform. The title retains its own composer.
- `js/main.js` wires in gameplay controls from `js/graphics/preferences.js`. Quality (High / Low) is a row in Settings, **J** reduces shake and punch, **H** reduces flashes. The preferences use `tf_graphics` in local storage. Low skips bloom, ambient occlusion and shafts, hides the ambient motes and reduces effect particles.

### Give another zone a look

1. For an existing style, add `look: 'drownedKeep'` or `look: 'applebellGreen'` to its exported zone object. Creator copies also inherit their base preset.
2. For a distinct style, copy a preset in `ZONE_LOOKS`, key it by the new zone ID, and omit the explicit `look` key. Edit the sky, fog, lighting, grade, wind and surface paints there.
3. Use `pieces` for type-wide overrides. For example, `pieces: { icicles: { all: PAINTS.obsidian } }` paints every icicle placement in that zone. Room sizes and coordinates stay in the layout files.
4. Serve the repo and inspect `?play&zone=<id>` at both quality levels. Check a doorway, the busiest floor area and the character silhouette.

### Recolour one piece or effect

Define a paint once in `PAINTS` with sRGB `main`, `accent`, `glow` and numeric `intensity`. Use the paint name or an object. The supplied obsidian paint has a near-black body and violet edges.

```js
// Zone piece
{ type: 'icicles', x: 4, z: 3, paint: 'obsidian' }

// Existing Animation Library player, with origin supplied by the caller
visuals.play('seaRupture', { origin, overrides: { paint: 'obsidian', radius: 3 } });
```

## Boss ultimates — 8/10

`js/data/animations.js` holds the surge and rupture presets, `FINISH_PAINTS` and the tile colours. `js/combatFx.js` dispatches to `js/fx/impact.js` and the shared helpers in `js/fx/bossFx.js`. `js/graphics/impactCamera.js` provides a pooled point light, colour flash, camera punch and a short hold on the rendered image. The simulation continues during that hold.

`js/data/bossKits.js` and `js/boss/` select the layers. Avalanche cuts actual shelter holes in the arena warning. Broadside uses each cannonball target and shares one camera response per salvo. Cataclysm uses the real tile schedule and erupts on the last ignition. The overlay follows the nearest-tile rule and distance cutoff.

For a future ultimate, reuse a surge entry at cast time with its actual duration and a rupture entry at impact. Supply the origin and radius from the ability. Only the combat rules decide who gets hit.

## Verification and remaining work

Chromium with software WebGL loaded the title, `?play`, `?play&zone=applebellGreen`, and `?bossTest=` with `iceTroll`, `captain` and `emberTyrant`. The boss panel fired R with god mode enabled. Captures used a fixed simulation step and hid the test panel. Live checks covered resize, the three shortcuts and persistence after reload. The boss data matches the starting commit after excluding visual mappings.

The 60 fps target needs a hardware test. The ice burst can still soften the hero at peak brightness. Older kit builders retain some source colours under the shared repaint layer. Only the two requested zones have full presets. Ice Caverns and Ember Depths retain their existing environments.
