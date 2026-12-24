# Side chat F: Brasscap and Mistralune, something really comes out of the ground and the sky
Branch `n12-giants` (newest `main` merged in on Dec 23, late). Switch: `giantBlows` in js/data/newLooks.js, **off** until the blind score is in.

## Done
| Move | What you see now | My score |
|---|---|---|
| Groundbreak | Cracks with molten light run out from his claws, tips poke out, then about 80 basalt spikes with brass tips burst up in a wave, stand 0.85 s, crumble into dust | 8.8 |
| Burrow | He digs himself in (hole with a torn rim), a cracked hump of earth races to you and leaves a furrow, the floor swells under you, he bursts out between flying slabs | 8.7 |
| Aftershock | The seams between the plates light up, then the floor heaves in a ripple from the inside out, slams down and lies broken for a moment | 8.3 |
| Starfall | A star lights up in the sky, falls with a tail, its star-shaped shadow grows, it sticks in a crater and cools down | 8.9 |
| Falling stars | The same, smaller, four times, each from another spot | 8.4 |
| Moon halo | A ring of moonlight sinks down and closes; behind it a night sky on the floor and blades of moon glass | 8.3 |

- The warning on the ground is the shared boss warning (`bossTelegraph`) in two new colors. Radius, wind-up and damage are the same numbers as before.
- Heavy blows shake through `env.shake`, so Reduced shake counts. Six new sounds made in code (js/audio.js, `GIANTS`), the stars and the halo use recordings we already had.
- The hero stays visible: rock in front of him breaks up into dots, dust thins out.
- A blow that has not landed vanishes when the giant dies or gives up. One that landed plays out.

## Files
js/fx/valeGiantFx.js (new, all drawing), js/boss/valeGiants.js, js/data/valeGiants.js (`look`, `size`, `shake`, `sound` per move), js/data/animations.js (ids `brass...`, `moon...`), js/combatFx.js (2 lines), js/game/start.js (1 line, `look`), js/audio.js.
**The brief asked for js/fx/giantFx.js. That name was already taken** by the Redmoon giants and the tower, so mine is called valeGiantFx.js. giantFx.js is untouched.

## Tested
- Half a minute of each fight, both phases, drawn frame by frame: no page errors, no shader program is built for these looks during the fight (2 to 5 of the land's own appear in the first seconds, before the first blow or with it, also with the switch off).
- Draw calls in the fight, new against old (middle / busiest frame): Brasscap 107 / 131 against 98 / 111, Mistralune 112 / 156 against 104 / 124. So 8 to 9% more on average, but **18 to 26% more in the busiest frames** (four stars at once). Outside these two fights nothing is drawn.
- Game code per frame: about 1 to 2 ms, under 3 ms in the frame a blow starts.
- Leaving in the middle of a blow, killing the giant in the middle of a blow, memorial, rematch: fine for both.
- tools/coop/rules.mjs and looks.mjs: all good. Sounds: none clip.
- **Not tested:** a real graphics card (this machine has none) and how the sounds feel. Nobody but me has scored it.

## Weak
- Aftershock: at its highest the plates hide much of the ring for about a quarter of a second.
- Moon halo is the calmest of the six; the landing could hit harder.
- Falling stars: if you stand still, broken rock of the last crater lies on the next warning. The warning itself is always drawn on top of old marks.
- The busiest frames are over the 10% rule for draw calls (see above).
- The new looks are also warmed up in zones without these giants, like all looks in the library (a few small programs behind the loading screen).

## How to test
`?play&zone=bellwake&valeSpot=brass&new=giantBlows` and `valeSpot=mist&new=giantBlows`. Second phase: below half health. Old look: without `new=`.
Pictures for the blind scorer (warning, impact, after): docs/handover/side-F/*.jpg.

## For the lead
1. The commit "LEAD: switches" adds the line `giantBlows: false` to js/data/newLooks.js. Set it to `true` if the blind score is over 8.
2. AGENTS.md, behind the Bellwake doors note:
   `- **World boss blows (Bellwake):** what comes out of the ground or the sky is js/fx/valeGiantFx.js (not giantFx.js, that is Redmoon's), its colors in js/data/animations.js (brass..., moon...), which move plays what in js/data/valeGiants.js (look, size, shake, sound). s.hit = seconds until the blow. Switch giantBlows.`
3. docs/POLISH_LIST.md: Aftershock and Moon halo (8.3 each, my own score).
