# Ice Caverns enemies

Design notes only. Wave appearances below are suggested first appearances and repeat intervals. Regular enemies join existing packs, while The Frost Troll remains the zone boss. Stats follow the `ENEMIES` data row shape. Numbers are starting balance suggestions.

## Regular enemies

### Snowcap Skipper

**Role:** Swarm. A quick, low-health nuisance that darts around the edge of a pack.

**Wave appearances:** 1–2 per wave, from wave 1 onward. Add one more on waves 4, 7, 10, and so on.

**Readable move:** **Snowball Hop.** A bright snowball icon appears overhead and the Skipper crouches for a beat. It hops toward the player after a pale-blue ground circle marks the landing spot.

**Stats row:**

```js
snowcapSkipper:{name:'Snowcap Skipper',hp:34,hpW:7,spd:[3.2,4.1],dmg:5,dmgW:1.2,reach:1.15,atkCd:1.35,xp:13,size:.72}
```

**Meshy look:** A round, knee-high arctic hare with a soft snow-white body, sky-blue ear tips, peach cheeks and a tiny crystal tuft. It is about one third of the Frost Troll’s height, with stout hind legs, small forepaws and a big readable face.

**Meshy text-to-3D prompt:**  
*Single friendly fantasy snow hare creature, full body, centered, clear T-pose with short arms held out and feet apart. Round white body, sky-blue ear tips, peach cheeks, tiny faceted turquoise ice tuft, large bright eyes, stout hind legs and little forepaws. Bright whimsical cel-shaded game creature, clean dark outlines, smooth simple shapes, colorful painted finish, front view, isolated plain background, no props, no text.*

### Glaze Guard

**Role:** Tank. A sturdy front-liner that gives nearby creatures time to approach.

**Wave appearances:** 1 on waves 2, 5, 8, 11, and every third wave after that.

**Readable move:** **Crystal Brace.** It plants its feet and raises its forearms as a turquoise shield outline appears. After a short pause it shoves in a straight line, marked by a long icy lane on the ground.

**Stats row:**

```js
glazeGuard:{name:'Glaze Guard',hp:185,hpW:34,spd:[1.55,2.05],dmg:12,dmgW:2,reach:1.8,atkCd:2,xp:31,size:1.25}
```

**Meshy look:** A broad, friendly snow-lizard with a pale mint belly and layered cobalt-blue ice plates. It stands about half the Frost Troll’s height, with thick short legs, wide arms and rounded crystal shoulder plates. Its face looks determined and kind.

**Meshy text-to-3D prompt:**  
*Single sturdy friendly fantasy ice lizard guardian, full body, centered in a clear T-pose, arms extended sideways and legs apart. Broad rounded body, pale mint belly, cobalt-blue layered crystal armor, smooth blunt snout, cheerful determined eyes, thick short legs, wide arms. About half the height of a large troll. Bright whimsical cel-shaded game creature, clean dark outlines, polished colorful shapes, front view, isolated plain background, no weapons, no text.*

### Skittle Slinger

**Role:** Ranged. It lobs bright ice marbles from behind the pack.

**Wave appearances:** 1 on waves 3, 6, 9, 12, and every third wave after that.

**Readable move:** **Marble Toss.** It lifts a glowing marble overhead. A dotted line previews its path and a pink-blue target circle appears before the marble bounces once at the landing spot.

**Stats row:**

```js
skittleSlinger:{name:'Skittle Slinger',hp:62,hpW:11,spd:[2.1,2.8],dmg:9,dmgW:1.8,reach:7,atkCd:2.6,xp:22,size:.95}
```

**Meshy look:** A small upright puffin-like cave bird, roughly two fifths the Frost Troll’s height. Its midnight-blue feathers contrast with a cream face and belly, bright coral beak and turquoise snow goggles. Short wings read clearly as arms.

**Meshy text-to-3D prompt:**  
*Single cheerful upright fantasy cave puffin creature, full body, centered in a clear T-pose with short wings extended like arms and feet apart. Midnight-blue feathers, cream face and belly, bright coral beak, large turquoise snow goggles, small rounded body and orange webbed feet. About two fifths the height of a large troll. Bright whimsical cel-shaded fantasy game style, clean dark outlines, clear colorful silhouette, front view, isolated plain background, no props, no text.*

## Mini-boss

### The Tinselback

**Role:** Mini-boss. A big, plodding crystal tortoise that controls a small patch of arena and invites players to dodge its clearly marked attacks.

**Wave appearances:** One appears on waves 5, 10, 15, and every fifth wave after that. It is a bonus encounter and does not replace the Frost Troll.

**Readable attacks:**

- **Jingle Stomp.** It lifts one foot as a gold warning ring grows around it, then sends out a short circular shockwave.
- **Prism Pop.** It tucks its head and glows. Three colored ground marks show where its slow crystal bursts will land.
- **Shell Slide.** It lowers its shell and a broad blue lane points in its travel direction before it slides straight across the arena.

**Stats row:**

```js
tinselback:{name:'The Tinselback',hp:920,hpW:0,spd:[1.25,1.25],dmg:15,dmgW:0,reach:2.2,atkCd:2.3,xp:210,size:1.8}
```

**Meshy look:** A cheerful, very sturdy crystal tortoise about three quarters of the Frost Troll’s height. Its rounded shell has layered teal, violet and ice-blue facets with a few warm gold bands. Mint-green skin, sturdy short legs and a friendly lantern-like face keep its silhouette playful.

**Meshy text-to-3D prompt:**  
*Single friendly fantasy crystal tortoise mini-boss, full body, centered in a clear T-pose with all four legs apart and front legs held slightly outward. Sturdy rounded shell of layered teal, violet and ice-blue crystal facets, small warm gold bands, mint-green skin, broad feet, bright lantern-like eyes and a confident smile. About three quarters the height of a large troll. Bright whimsical cel-shaded fantasy game creature, clean dark outlines, polished colorful shapes, front view, isolated plain background, no props, no text.*

## Notes

- The wave schedule introduces one new role at a time, then repeats it at a steady interval for readable escalation.
- Telegraphs use large shape and color cues on the ground before damage. Keep the warning colors distinct from the snowy floor.
- Meshy scale comparisons are visual targets. The Frost Troll is size 2.4 in `js/data/enemies.js`.
- All rewards and progression should be earned through play.
