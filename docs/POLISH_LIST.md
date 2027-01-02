# Polish list: what falls short of a 9

The owner, Dec 23, 2:08 pm: small things may be a little under 8; the main, really fun stuff should be 8 and above. The owner, earlier: "we're shooting for a nine. But as long as it's over an eight, you can keep it in the game... keep a list of anything that does fall short of the nine that does go in the game. So maybe we can make another pass later on."

Scores are from a scorer who had not seen the builder's score, from still pictures. When a piece reaches 9, take it off this list. Anyone who puts something under 9 in the game adds a line here.

## MUST BE FIXED BEFORE LAUNCH (the owner's word)

- [ ] **Halfstorm, castle road, cliff at [76 to 90, -103 to -118]** (Dec 30): flat green sheets and black shards stick out beside the road (not the shelf road, that one is done). They are the backs of pieces 384 to 389 in `CLIFFS`: the hill behind them is too thin to hide them. Half a repair, off, on the branch `cliff-thin-hills` (`thinHills`): most of it is gone, but a few green flaps are left and a gray-green strip appears on the tall wall. Next idea: end these pieces at the height of the hill's own crest.
- [ ] **An option to turn the attack dash off** (the owner, Dec 29, 4:15 pm: for people who don't like it; not needed right now). In the settings, next to the camera's. Today only the switch `dashHit` does it (js/openCamera/fight.js, numbers `DASHHIT` in js/data/openCombat.js); off = the normal step up to an enemy.
- [ ] **The Warrior's hand in his third hit** (Dec 26, 5:49 pm, switch `packHits`). His words: "His hand like turns a weird way still when he's doing it, instead of like the way a normal hand would come down. And it's very noticeable if you're looking at him from the front", so other players will see it in multiplayer.
  - **Not today, by his word.** The rest is "good enough for now".
  - **Look from the FRONT.** Up to now it was mostly judged from behind. He didn't say which hand. First suspect, measured: the SWORD hand. All through the hit it sits at the limit of what a wrist may do (sideways 25 to 26 of 28 degrees, bent up to 40, forearm rolled 77 to 90). The free hand was fixed the same afternoon (`LEFT`, `ROLL`).
  - **Where:** `SLASH` in tools/blender-heroes/rig/solar_pack.py. A pose that lets the forearm roll less fixes it, a softer limit only hides it. Keep the slash he likes: laid back over the shoulder, high right to low left, no spin of the sword in his fist.
  - **Then for everybody:** run it again for each hero who got these moves, so the fix reaches them all.

- [ ] **The lettering of the whole game** (the owner, Dec 30, 10:33 pm): "really big and kind of blocky, and it's not the easiest to read", maybe everywhere, the story text too. **Not yet, by his word:** first he plays the demo from start to end and says how it feels. The soul board's skill page is already calmer (css/soulBoard.css): a possible example.
- [ ] **Nell's nine symbols on the soul board** are drawn stand-ins (7.5). ChatGPT's marbles replace them: "The symbols" in docs/SOUL_BOARD.md.

## Motions of the townspeople (`townMotions`, Jan 1, 8.7)
- [ ] Skirts swing out wide when she bends down. Who mends a net has no net in the hands. Patty's hands are empty while she tends the bar. In Nora's dance one knee comes through the side of her skirt for a moment. Cheer: the vest shows its edge at the shoulder. Somebody on the way through the tavern can brush through a dancer.

## FUN EXTRAS FOR BEFORE LAUNCH (the owner's word, not in the demo)

- [ ] **The fist rumor** (the owner, Dec 30, 9:46 pm: "a fun little thing before we launch game"). Whoever beats Brasscap with only his fists, before he has Tess's new sword, starts a rumor. Only a few lines on each island, and the story gets bigger every time. The people telling it don't realize they are talking to him. It fits a deed in js/data/fame.js. Lines go to the owner first (docs/WRITING.md).

## In the game, under 9

| What | Score | What holds it back | First fix | Switch |
|---|---|---|---|---|
| Day one on Nolan's island (Jan 1, after his playtest; the look of the talks waits for his pick, docs/NORTHLAND.md) | 8.8 | Minnow sits by the fire with her hands in her lap, arms around the knees has no good motion; the recorded motions are short, with still moments between them | A sitting motion for her with the knees up; then his playtest | threeDays |
| The Warrior's own attacks in the demo (Jan 1, from still pictures, Claude alone) | Q (the slash) 6, his plain hits 7, the spin 7.5, E (the leap) not seen landing, R (the banner) 9 | Q is one small pale sickle, hard to see on bright grass; the plain hits leave almost no trail; next to the new boss warnings they look thin | Q first: a wide, solid arc with a mark in the ground. Wait for the owner's go | - |
| Warnings of the bosses, creatures without red, blue sparkles (Jan 1) | Mistralune and Captain 9, Orren and Tollkeeper 8.5, sparkles 8.5, creatures 8 | From still pictures; whether one reads a creature's blow without the red shape only he can say | His playtest | bossSigns, quietFoes, blueSpark |
| The soul fight demo, step 1 (Dec 27) | 8 (Claude alone, from still pictures and a pretend player) | Nell and Wick are stand-ins, small and a little stiff; his three abilities use moves he already has; one ogre with four blows; the Bag opened in the middle of a fight builds 5 shadow paints | Bodies of their own for the two, own moves for Breaker and Late Cut, after the owner's word | soulDemo |
| The new fight screen (Dec 27) | 8.5 (Claude alone, from still pictures) | The potion has no marble; attack and jump are plain bubbles; Settings is a long list | A potion marble by tools/marble-buttons | newScreens |
| The full-screen Bag (Dec 27) | 8.7 (Claude alone, from still pictures) | With words at 200% the card of the weapon he looks at covers part of the one in his hand; very wide heads (Bellringer) still touch the edge; Skills, Souls, Pets and Looks are the old pages | After classes are settled: those pages | newScreens |
| Small enemies of the Dandledown up close (Dec 26, second pass) | Blowball 8.5, Two-Lips 8.2, Loose Kite 8.6, Haymaker 8.6 (about 7.2 before) | The Two-Lips' stem has corners up close; shadows of loose hay have no gaps | A rounder stem | nearFoes |
| Clockmane from behind the hero (Dec 26, second pass) | awake 8.8, asleep 8.7, white mane and seeds 8.1, still copy 8.0 | The still copy's face is rough (seen from 60 m) | - | nearFoes |
| The Dandledown up close (Dec 26, second pass) | flowers 8.7, grass 8.0, cliffs 8.2 (all 5.5 before) | True corners in the cliffs still show as an edge | - | nearBloom |
| Clear blows: leaning back, flash, walls around red shapes (Dec 26) | 8 | The Pick-Me-Not has walls, but no flash (it has no head bone) | A flash in its heart | clearBlows |
| The Captain from behind the hero (Dec 26) | 8 | With his back to a wall the camera comes close; up to 501 drawings at once in the second half (379 before, the average is lower); one shadow program may still be built during the fight | Fewer pieces for his rings and water | captainNear |
| The Drowned Keep from behind the hero (Dec 26) | camera 8.5, looks 8.5 | Every class but the Warrior falls back to the high camera, where the new high walls may hide rooms; the Tollkeeper's fight is not made for this camera yet | The Tollkeeper next | openKeep |
| Strength symbols from behind the hero (Dec 26) | 8 | The orange one is hard to see in front of orange rock | A dark plate behind it | dangerMarks |
| The Warrior's hits one and two from the pack, his free arm (Dec 26) | 8.5 (Claude alone, from still pictures) | On swords sharp on one side only (Hook, Cutlass, Sabre) the back leads in hit three, by his choice, no turning; air hit and Q still use the free arm of the old recordings; out of a run he dips a little with each hit | A free arm for the air hit and Q in the same style | packHits |
| **New Warrior for the camera behind the hero** (Dec 25, night, three rounds) | 7.5 (the old one 5.5): from behind 8, movement 7.5, fits the world 8, face 7 | (Skirt redone at 9 pm; hold, grip, run, spin, slash and the three hits at 10:30 pm, both hands on every weapon at 11:50 pm, not scored again. In high flowers the slash's wave is half hidden.) Shin plates stand off the boots and the shoulder plates look boxy from the side; hair is one pale shape from far away and the blue streak looks stuck on | Plates closer to the leg, darker strands painted into the hair | nearWarrior |
| ChatGPT's weapons in the game (Dec 26) | Levy 8 as a starter, Hook 7.5, Court 7, Second Pulse 8.5, Carrion's Debt 8 (Claude alone) | From 8 m Court looks almost like Levy, its blue and gold don't show. Hook's cutting edge is on the inside of the curve. The scythe is carried low, on the Necromancer's old body | A wider, brighter Court; ask the owner about Hook | test items, `&gear=all` |
| Pack Signal, Piercing Shot, Venom Cloud, Bone Armor, Bone Rush, Briar Lash (Dec 24) | 8.5 each, the wolf 8 in the Ice Caverns; the builder's own score, from still pictures | The glow of the Ice Caverns washes the wolf out; motion and sounds judged by nobody but the owner | Go over them with the owner when we do the abilities | skillEffects |
| The Dandledown, its look (Dec 25, about twenty passes) | 6.8 to 7.2 depending on the judge (5.4 before that night). In a blind test, side by side, the 6 am version beat the 4 am one in 19 of 20 pictures (7.2 to 6.8). Forest edge 8.0, lake 7.8, first view 7.7, end of the world 7.6 | Rock right beside you (Shelves 6.6) looks a little like leather; the thin edge of land right after the pass; wide lawns in play; the foot of the waterfall | One continuous wall with level layers beside the Shelves path; a rounded bank with stones on the balcony that does not hide the path | bloomland |
| The Bare Hill of the black flower | 7.0 (4.0 before) | The dark floor ends like a cut-out against the orange rock | Veins and stains that run down its wall | bloomland |
| The pass from Bellwake, second version (Dec 25, midday, three passes, switch `squeeze`) | 7.4 (7.1 and 7.2 in the passes before): the ledge from the side 8.2, the gate from close by 7.9, plants 7.6, coming out 7.5, run 7.3, rock 7.2, game camera in the pass 7.0 | Too many stones of the same middle size, so the walls look piled up and not like one cliff; grass and sand beside the sharp rock are blurry; from behind and from above the ledge still doesn't look high; the light at the end of the first half is nearly empty; moss has hard borders in places | Two or three huge faces on each side and rubble only at the foot (`throw` in crag.py); sharper sand and real grass at the path (`floor` in js/bellwake/pass.js); the film starts beside the ledge and not behind him; the outline of the next land in the light | bloomland + squeeze |
| The windmill on Millstone Hill, second version (Dec 25, midday, three passes, switch `windmill`) | 7.9 (7.7 and 7.8 in the passes before): from far away 8.6, the room 8.1, asleep 8.0, awake 8.0, its waking 7.9, game camera 7.4, vines 7.1 | The thick vine looks a little like a leek when it is pulled tight; near the mill the upper sails are outside the picture and the hero is small; a sail often covers one eye while it turns; leaves are plain from very close; the room's walls are only knee-high | A painted bark picture for the stems and a leaf picture with veins; more bare spar; a far wall that stands higher with a window in it | bloomland + windmill |
| The Tiptoes (Bellwake's birds) | 8.5, own score, not blind | Their line bunches up side by side at turns | More room between them in js/bellwake/herds.js | wanderers |
| The Meadowback's fight | 8, own score, not blind | Slow and simple: five moves you learn quickly | One more trick with the garden on his back | wanderers |
| Boss stories | 8, own score | Words only, nobody speaks | The voices, when the owner has picked them | bossStories |
| The butterfly's warning | 8.5, own score | Words only; hard to see on blue and purple ground | Its voice; a brighter rim there | butterflyFriend |
| Clockmane's fight | 8.5 | A little pale on the grass, a little hard for his level | Lower `share` of swipe and pounce in js/data/land/bloomGiants.js | bloomland |
| The Pick-Me-Not's fight | 8.5 | Its way home looks rough; the hill is empty after a win | A sprout that grows back over the day | bloomland |
| Nightfall (Rogue ultimate) | 8.9 | Slashes pile up until hero and enemies are lost; ragged slash tips; the pool is cut flat at the island's edge | A third fewer center slashes on red, smooth the tips, fade the pool | bigUltimates |
| War Cry (Warrior ultimate) | 8.8 | The banner hides the enemy behind it; the ring is cut flat at the edge | Fade the lower third of the banner once it lands | bigUltimates |
| Stormfall (Mage ultimate) | 8.8 | Side bolts are flat zigzags starting in mid-air; clouds look like plastic balls | Taper the bolts up to the clouds, darker cloud undersides | bigUltimates |
| Army of the Dead (Necromancer ultimate) | 8.7 | Ghosts are identical flat cutouts; the real skeletons are the faintest thing on screen | Rim light on the skeletons, vary the ghosts | bigUltimates |
| Hit reaction | 8.6 | Same yellow star for light and heavy; bodies barely recoil | Lean back 10 to 15 degrees, a second shape for heavy hits | hitFeel |
| Glass Tide bars and Bag | 8.5 | See job 2 in HANDOFF.md | | glassTide |
| Next! (Tidemark) | 8.5 | The "+16" sits on the hero | Move it aside | OVER8 in js/items/markLooks.js |
| Left Behind (Tidemark) | 8.5 | The copy is pale, face and limbs blur | Darker blue outline | OVER8 in js/items/markLooks.js |
| Off-screen edge mark | 8.5 | Can sit low, near the health bar | Keep it clear of the bottom bar, thin dark rim | fairFights |
| Start island (by link until the story opens it): hill and dock 8.8, whole 8.5, green with buildings 8.4, green empty 8.2, beach 8.3, water 8.3 | 8.2 to 8.8 | Muddy brown tree shadows; forge shadow is a hard box; steps from high above (new whole slabs, Dec 25, not scored); lower lawns with single tufts; a broken pit stays under the finished gem shop; loose lantern parts on the wreck; beige shallows | Shadow colors, stone steps with sides, fill the pit, join or remove the lantern rig, aqua shallows with a second foam line and foam at the rocks | zone=startIsland |
| Bellwake Vale title | 8.7 | A stray red spike behind the B; trees touch the B and the last e | Remove the spike, pull both trees outward | zoneTitles |
| Applebell Green title | 8.6 | The last l is buried in leaves, so it can read "Applebel" | Clear the right tree off it | zoneTitles |
| Drowned Keep title | 8.3 | Hard white strips where the letters meet the water; the crab is cropped | Soft broken foam, crab moved in | zoneTitles |
| Ice Caverns title | 8.2 | Stray cyan slivers and a dark wedge between the c and e of "Ice"; both creatures small and stuck in the corners | Remove the slivers, bring the creatures inward, bigger, with shadows at their feet | zoneTitles |
| Row of buffs and status effects | 8.6 | Icons touch, the time rings are thin, the megaphone doesn't say "hit harder" | A little air between them, thicker rings, a sword for War Cry | statusRow |
| Status looks on the body (two tries, two scorers) | poison 8.1, burning 8, cold 7.8 to 8.3, stunned 7.6 to 8.4, stronger 7.8, frozen 7.2 to 8.4, shield 7.6 to 8.6 | Solid painted ice with an edge (the first version scored better), fire without a flat base, stars that never cross the face, frost flower less like paper | statusLooks |
| Ember Depths title (second try) | 7.8 | Golem fully in the picture, feet on the ground, light on his edge; lavafalls need a source and a rougher shape; no dark chips in "Depths", drips of different sizes | zoneTitles |
| Brasscap and Mistralune's blows (lead's look at the pictures): Groundbreak, Burrow, Starfall 9, Aftershock 8.5, Falling stars 8.3, Moon halo 8.2 | 8.2 to 9 | The halo lands softly; at its highest the plates of Aftershock hide the ring; the next star's warning lies under the last crater | A harder landing for the halo | giantBlows |
| Tidemark effects at 8: Bright Spoils, Not Yet, Bad Idea, Cometwick, Bellringer, Pocket Parade | 8 | small flaws each | See the scorer's notes: smaller star and bell, rounder glow, bigger lanterns | OVER8 in js/items/markLooks.js |
| Weapon glow by rarity | 8.4 | A line 1 or 2 pixels wide from the game camera; common and uncommon look alike | Halo 1.5 times wider from rare up, a little ground light on orange and purple | weaponGlow |
| New Rogue and Ranger bodies | 8.3 | See job 4 in HANDOFF.md. The Ranger's hands have been fixed since | | heroRogue, heroRanger |
| New Mage body | 8.2 | See job 4 in HANDOFF.md | | heroMage |

## In the game, 8 or under, because the rules need them

| What | Score | What holds it back | First fix |
|---|---|---|---|
| Plain hit warning on the ground | 8 | Faint at first over the busy arena compass; orange on orange in Ember Depths; starts lilac against the Troll | The same hot rim color from the first frame everywhere, darker outline |
| Stonecutter window | 7.5 | Crowded; tiny Cut and Blend buttons; the next stoneword and last pouch row are cut off | Bigger buttons, fewer stones per row, a clear sign that it scrolls |
| Second verses: Frostbite Edge 8, Stormcaller's Crown 7.5, Thunderspin 7, Wildfire 6.5 (Undertow 8.5) | 6.5 to 8.5 | Wildfire buries every enemy in the same flame; numbers pile up; the crown is small | Half the flames in mixed sizes, one number per enemy, bigger crown |

## Not in the game yet (test links), closest first

- **The fire island (builder's own score, Jan 1: shape 9, look 8.5; switch `fireIsland`, off):** the great wave shows its facets from close by; the walls of the volcano are long and alike; the hike up the pillar needs more to look at; the towns are the village kit with shut doors; no sounds of its own.

| What | Score | First fix | Link |
|---|---|---|---|
| Finding your hero in a big crowd (new=heroMark) | 6.5 (two tries) | Another line color on lava and yellow floors, more light on dark heroes, bigger from far away, numbers and bars calmer at head height | any big fight with new=heroMark |
| **The Tollkeeper** (side chat A's pass is in) | bell 9, Eleven Bells 8.3, slam 8.5 (lead, not blind) | Water foam less pure white, smeared shoulder and hands; the bell is dark inside in his death scene | bossTest=tollkeeper |
| Vesperlock | 8.2 | The player's trick (7.5): one clear wall into the small door, one bright door out behind him. Bar the Way (7.6): two solid doors meet before they shatter. Death (7.8): head always in sight, the eye sits in the keyhole | bossTest=vesperlock |
| **The new runs of the Rogue and the Warrior** | 6.5 to 7.5 (three rounds) | Very big sword: more lean and a dropped right shoulder, so it looks heavy. One sword: the chest leans further forward. Two weapons: elbows a little closer, they look like small wings when both arms pass the body; the right dagger hangs over the leg when she runs toward the camera. Numbers: tools/blender-heroes/rig/runs.py | new=heroRuns |
| Two-handed weapons | 7 to 8 | Running: lower the weapon, let the arms sway | new=twoHands |
| Blacksmith and Gambler | 7 to 8 | Repaint the card backs, line up the buttons, move the Gambler away from the Class Master | new=shops |
| Boss door, entrances, deaths | 6 to 8.5 | The Frost Troll breaking out of the ice; real pieces of the boss in the death scenes | new=bossDoor |
| Other Tidemark effects | 7 to 7.5 | Opening Move, Marked, Third Wave, Ripple Step and Echoing Q first | new=markLooks |
| Gems on weapons | 7 | Size them to each weapon, sink them into metal rims, a hollow empty socket | new=weaponGems |
| Rare events in Bellwake | 6.5 to 8 | See job 8 in HANDOFF.md | new=strangeThings |
- **Bellwake's new ground** (live, about 8.5 from the lead, no blind score): a landmark in each area, the round road squares are plain, Starcap Woods is very blue.

## Screens (blind judge, Dec 24)
- The hover card in the Bag and the skill tree covers the hero or cuts off the names of the skills beside it. "Lv" labels in the skill tree have the trunk line running through them; the key badges are small.
- The map: the side panel is mostly empty, the land is a blocky shape.
- The potion shows "2" twice (its key and how many are left). The "I" next to the Bag button reads as a stray mark.
- The loading screen shows the castle for every place. A picture per place would be nicer.

## The Unfinished (blind judge, second try, Dec 24: 7.1)
- Many thin orange edges turn to noise from above: a few broad, bright furnace areas (chest, visor, sword) would read better.
- The third blow (u05): a yellow scribble, the cape stands straight up. The thrown plate looks like a bowl of fire. In The Last Blow the fire washes over the blue safe places.
- Entrance: the half-forged name is excellent (u25), but at first it is gray and see-through over the flames (u24). Death: flames swallow the head, the last pose is a dark tangle. Stars on the stunned boss look like a cartoon.

## The Lighthouse Crab (blind judge, second try, Dec 24: 7.8)
- The Barrel Roll is the weakest: a jumble of parts, the tower sticks out of its lane. Wish: one tight ball with the tower inside the lane, a heavy wave of sand in front, a deep furrow behind.
- The shell that glows gold doesn't say whether it is danger, cover or a reward. Phase 2 and 3 look nearly the same. The mound at the start is a smooth lump, the falling rocks are gray blobs.

## The Hush (blind judge, second try, Dec 24: 7.2)
- Falling Feathers: about seven circles overlap, no clear safe gap. Silence: old cracks, new lanes and frost pile up. The frozen hero gets lost in white. Footsteps: the prints are small, the ring has a hard straight seam.
- On her dashes she ends at the bottom edge of the picture, partly cut off. Her body can cover the hero in the big blows.
- Death: the mask halves look like gray paper, her face turns into a flat black oval for a moment.
- Too easy for the Summoner (1.2 tries); the Rogue wins in 105 s, 2 to 3 minutes is the goal.
- **Start island, batch 1 (Dec 24, behind its link, whole 8 in the second blind round, small changes after it not scored):** stone steps 6.5, look a little flat from high up; water 7 and tree shade 7, both changed again since; empty plots 7.5, look bare (idea: half-built frames); flowers spread too evenly; Wendell's boat does nothing yet with two players. Notes: docs/handover/island.md

## The second looks pass (one blind judge, Dec 24, 7.1 on average; docs/handover/looks-2.md)
- **Road and open meadow, 6.5:** nothing to look at, the hero is small in all the green. Needs a focal point, not more flowers.
- **The Bosun's yard, 7:** a big empty floor.
- **How swords are held in talks:** the sword sticks out sideways and seems to float beside the hero, it can point into the other person.
- **The old tree on Lookout Hill:** its flowers are stretched and jagged at the edge of the picture.
- **The portal at the landing:** a faint straight seam across the swirl.
- The signpost at the first camp can hide an enemy.

## The looks pass (two blind judges, Dec 24, branch looks-pass: 7.0 and 6.6)
- **Fights:** the hero is small, enemies pile up on one spot, hit effects are weak in a still.

- **Ground up close:** live (`closeGround`), by the owner's word, blind 7.4 against 4.5 for the old one. What is left: docs/handover/ground.md.
## The opening on the beach (blind, Dec 25: 8, was 5.5; switch `opening`)
Under 9: waking up 7.5 and the fire 7.5 (Minnow's still face and hands, flames a little like cut paper), dark water, reflection, crab, fight and goodbye 8, weapons 8.5. First fixes in docs/handover/opening.md.

## The quick dodge (blind, Dec 25: 8, the old one 4; switch `quickDodge`)
Warrior, Ranger, Rogue 8, Mage and Summoner 7.5. First fix: a deeper crouch when he lands. A friend in co-op still sees the old lean (js/coop/ was off limits that night).

## The new Drowned Keep (builder's own score, Dec 26: 8.5; switch `newKeep`)
Drying Room and Lookout 8, stone right beside the camera is smooth, no sounds of water and fire. More: docs/NEWKEEP.md, "Step 2, as it is built".

## Hoist (switch `hoist`, Dec 27)
- [ ] The people are bodies from the free pack: 7. Patty, Trudy, Tess, Hank and Joan need their own.
- [ ] Flower boxes on Patty's and Marge's: plain cubes: 7.
- [ ] Gus cuts the ring of trees and it still stands there: 6.
- [ ] Walking people slide a little on the stairs: 8.

## The attack on Halfstorm's village (switch `villageRaid`, Dec 28)
- [ ] The villagers and Tess are bodies from the free pack: 7.5. Tess needs her own, she is carried through the most important moment.
- [ ] From far off the crew is dark against the evening sea: 8.5. More light on their edges, if he says he can't tell them apart.
- [ ] The Hauler drags Tess by both her hands, she slides rather than stumbles: 8.5. Gone with `haulerCarry`, if the owner says yes.
- [ ] The Hauler roars with his mouth shut: his sculpt has no jaw. 8.
- [ ] In the dry halls of the Keep the Table Boys, Cook and Harpooner still wade as if in water (the halls lie below the sea's height). The Hauler walks there since `haulerBack`, one line in `pace`, js/land/foes/foes.js.
- [ ] The Table Boys' feet still slip a little when they turn quickly around him: 8.5.
- [ ] No sounds of their own yet: water running off them, wet steps, the harpoon's rope: 7.

- [ ] **ChatGPT's ten swords** (Dec 29, test items, Claude's scores from pictures): Unpaid Toll 7.5 (coins read as mosaic, flat slab), Drillhead 8.3 (very wide), The Carving Knife 8.5, Tess's First 8.5, Stolen Morning 8.6, Honey Stinger 8.7, Lion's Tooth 8.8, Moon Antler 8.9 (moss reads as loose dots). Wait for his picks first.
- [ ] The new Table Boy (`newCrew`): his face is still a bit handsome for somebody who starved, his trousers get dark at dusk: 8.3.
- [ ] The new Cook and Harpooner (`newCrew`): his hair and hers are chunky from close up: 8.6.
