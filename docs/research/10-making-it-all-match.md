# 10. Making the whole game match

Research chat, Dec 22 2026. Advice only. This is the plan for the big graphics overhaul. I ran a throwaway copy of the game outside the repo and looked at every zone and nearly every screen, then read the code behind them. My machine has no graphics card, so I can't judge speed.

![Nine places as they look tonight](10-the-game-today.jpg)

## The short answer
1. **The town is the odd one out (6).** It is the only place still full of old pieces, and it is what everyone sees most.
2. **Three finished replacements are sitting unused**: the grove tree, the lantern post and the flower planter, rated 8.5, 9 and 9 on the look page. Switching them on is the cheapest win in the game (9.5).
3. Bosses, most enemies and weapons already match. The gap is now **the places around them**, the pets, the spell effects and the townspeople.
4. Bellwake, the Keep's floors and the 3D reward cards are the standard (9).
5. Order: town pieces, Ember, ice walls and crystals, spell effects, pets, then the screens.

"Matches" means docs/LOOK_STANDARD.md: big clear shapes, paint with a dark-to-light ramp, rich darks, one glow family, something tying it to the ground. Scores are mine, against the pink blossom tree at 9.5.

## Places
| Place | Score | What still looks old | What to do | Cost |
|---|---|---|---|---|
| **Applebell Green** | **6** | Grey-green trees (js/kit/greenTree.js), boxy lamp posts, green-ball flower beds, plain benches, signs, fences and walls, simple stalls with giant fruit | Pieces table below. It moves to another land, so upgrade the pieces, not the layout | Medium |
| **Ember rooms** | **7** | Flat grey-brown hexes, small round mushrooms, blocky carts and anvils. Lava in the background is brighter than the fight | Paint the floor as the ice floor was: soot, brass inlay, cooling cracks. Darken far lava by a third. Blender cart, anvil, brazier | Medium |
| Ember boss hall | 7.5 | Same floor, dark all over | Comes with the new final boss room | Medium |
| **Ice rooms** | **7.5** | Painted floor is lovely (9). Walls are plain blue boxes (`iceWallRun`), crystals are bare shapes, flowers float | Carved ice walls with a light top and deep blue base. Crystal clusters with inner glow. Snow piled at the feet | Medium |
| Ice boss hall | 7.5 | Same walls, very bright glow at the front lanterns | Same, and tone the lanterns down | Small |
| Drowned Keep rooms | 8.5 | Sea is one flat turquoise with little depth. Loose grey rocks | Darker, deeper water with moving light. Sea rocks with moss and foam | Medium |
| Drowned Keep courtyard | 8.5 | Pink mushrooms belong to another place. Walls less rich than the floor | Paint walls (already on the wish list), take out the mushrooms | Medium |
| Bellwake Vale | 9 | Trees shrink near you (topic 3). Ground between trees is a little plain | Topic 3, more painted ground | Small |
| Larkglass Castle | 8.5 | Front towers hide the lower court | Cut-away for roofs (topic 3, step 5) | Small |
| Twicewelcome village | 8.5 | The plaza is a flat disc | Paint worn stone and petals | Small |
| Whisper cave | Not looked at | | Rebuilt with Glimmergut anyway | |
| Crystal Cavern (test zone) | 5 | Soft blurry model from Meshy, old enemies | Retire it, or repaint for Glimmergut | |
| Title, dusk | 8 | Low-poly grass and cliffs, glass box | Being rebuilt | In the current job |
| Title, `?night` | 8.5 | Same | Same | |

## Town and shared pieces, best order
| # | Piece | Now | Fix | Cost |
|---|---|---|---|---|
| 1 | Green tree, about 70 | 5.5 | **Already made:** `groveTree`. One line in `tree()` in js/kit/townKit.js. 1.4 times wider, so check paths | Small |
| 2 | Lamp post, 20 or more | 6 | **Already made:** `lanternPost` (js/kit/townLook.js) | Small |
| 3 | Flower bed, about 30 | 4.5 | **Already made:** `flowerPlanter` | Small |
| 4 | Stalls and buildings (9 kinds) | 6 | Blender, one per trade. The new island needs these too, so make each once and use it everywhere | Big |
| 5 | Portal | 6.5 | Wendell's boat replaces it on the island | None |
| 6 | Orchard wall, fence, bench, sign, well | 5 | Blender, one set, with grain and moss | Medium |
| 7 | Bell turret, barrels, crates, banners, torch | 5.5 | Shore kit already has a tide crate. Match the rest to it | Medium |
| 8 | Hay, straw targets, lily pools, rabbits | 5.5 | Last | Small |
| 9 | Low bushes and pebbles along paths | 5 | Same leaf cards as the grove tree | Small |

## Heroes and townspeople
| Who | Score | Note |
|---|---|---|
| Warrior | 8.5 | Good up close. His evolved forms use the same body, so the Class Master shows three identical men |
| Summoner | 8 | Fine for now |
| Mage, Rogue, Ranger | 5 to 6 in the game | Rogue and Ranger **share one old body** (`heroF`). New bodies for all three arrived on `claude/new-heroes` tonight |
| Class Master | 5.5 | An old robe hero, dyed violet (`heroMRobe`, js/looks/classMaster.js). Needs his own model |
| Bellwake villagers | 7.5 | Puppets with code-made hats. Nice from above |
| Other town jobs | None yet | Pictures were planned Dec 22 |

## Enemies, bosses, companions
| Who | Score | Fix |
|---|---|---|
| Captain, Frost Troll, Forge Tyrant, Brasscap, Mistralune, Orren (Blender) | 9 | Nothing |
| Sailor, Gunner, Plunder Crab, Skeleton, Titan, Brute, Imp, Lobber, castle guards, Cinder Snail (Blender) | 9 | Nothing |
| **Lava Beetle, Flame Skull, Salamander** (Meshy) | 6.5 | Ember is the only zone with three old enemies. Remake in Blender. **Best enemy job** |
| Frostshard Colossus (Meshy) | 6.5 | Remake |
| Necromancer's skeletons | 6 in the old body, 9 if the new skeleton is on | Give friendly ones their own glow, so nobody mixes them up |
| Orison, the sky whale | 8 | Built in code. Later in Blender |
| **Pets: fox, Reef Prince, Digger, Owl, Raven** (Meshy) | 6.5 | Fur and paint are much finer than the world, so they look pasted in. Same repaint pass as the new enemies |
| The other 10 pets (code shapes, pets-gallery.html) | 5 | Cute, but toy-like. Remake as they join the game |
| Lighthouse Crab, Vesperlock, Glimmergut | 9 | Models ready, fights not |

## Spell effects and loot
| Thing | Score | Fix |
|---|---|---|
| Boss effects | 8.5 | Good |
| Hero abilities | 4.5 to 8 | Topic 1 |
| Damage numbers | 6 | Plain Inter font (css/game.css `.num`). Same letters as the menus, with an outline |
| Enemy health bars | 5 | Thin pink lines, unreadable in a crowd. Hide until hurt, add a dark edge |
| Coins, potions, gear on the ground | 6 | The CC0 loot props are waiting, repaint them |
| Death puff | 6.5 | Color it per land: water, snow, ash |
| Weapons | 9 | Done |
| Tidestones, reward cards | 9 | Done |
| Boss chest | 8 | Fine |

## Screens
| Screen | Score | What is off | Fix |
|---|---|---|---|
| Health and ability bar | 5.5 | Flat pink bar with a number | Look 1 is decided |
| Boss bar | 5.5 | **On a small window it sits on the boss's face** | New bars. Also lower the boss a little: pull the camera back while he is up |
| Top row of buttons | 6 | Seven chips across the sky, one runs under the map on a small window | Name, gold and level go into the new bar. The rest behind one button |
| Bag | 7.5 | Fine at full size. **On a small window the hero's head is cut off** | Look 1, test at 1366 by 768 |
| Skills | 7 | Small dim text, a lot of empty space, a warm brown look beside blue screens | Bigger crystals, brighter names |
| Souls, Pets | 7.5 | Same cut-off on small windows | With the Bag |
| Minions | 5 | One sentence on an empty page for most classes | Hide the tab until you have minions |
| Looks (dye) | 7.5 | Clear. Last dye drops to a line alone | Small fix |
| Pause | 7 | Ten equal buttons, half of them town shops | Shops move to their people |
| Settings | 7 | The Back button covers the controls list | Small fix |
| Stonecutter | 7.5 | Back button covers the last row | Small fix |
| Class Master | 6.5 | Same man three times, a lamp cut by the camera | New bodies |
| Pick a class | 5.5 | Icons and paragraphs. No heroes to look at | Already planned: a pick-a-character screen |
| Create your hero | 8 | Good. Uses the Keep as backdrop | Keep |
| Map | 9 | Beautiful | Keep |
| Reward cards | 9 | | Keep |
| Hero list, travel, evolution, hatch, "You fell" | 7 to 8, partly from code only | Same glass look | Check after Look 1 |
| Boss test panel, editors | 4 | Only you see them | Leave |

## The order
| Wave | What | Why here | Size |
|---|---|---|---|
| **1. Switch on** | Grove tree, lantern post, planter | Ready today | Half a day |
| **2. The bars** | Health, boss bars, top row, numbers, enemy bars | On screen every second | Medium |
| **3. Heroes** | Mage, Rogue, Ranger, Class Master | You look at them the whole game | Medium |
| **4. Spell effects** | Topic 1, jobs A and B | Biggest change in feel | Medium |
| **5. Island and town set** | Stalls, walls, benches, signs in Blender | Needed for the island anyway | Big |
| **6. Dungeon rebuilds** | Keep, Ice, Ember, each with its new walls, props and final boss | Don't polish rooms that are about to be replaced | Big |
| **7. Ember enemies** | Beetle, skull, salamander, then the Colossus | With the Ember rebuild | Medium |
| **8. Pets** | Repaint five, then the rest | They follow you everywhere | Medium |
| **9. Screens** | Skills, pause, class pick, small-window fixes | After Look 1 is proven | Medium |
| **10. One last walk** | Every zone side by side with the blossom tree | Catch what is left | Small |

Dungeon rebuilds are decided, so **spend nothing on today's Ember and Ice room props**. Walls, floors and enemies made now should be made for the new rooms.

## Rules so it stays matched
1. Every new piece is judged next to the blossom tree and the Warrior, in the game's camera, under that zone's light. 9 or it waits.
2. One owner per kit: Claude does characters, ChatGPT does objects.
3. One paint recipe: tools/atelier/paint.py for everything.
4. Take one old piece out for each new one that goes in.
5. After every wave, the same nine pictures as above are taken again.

## What will NOT work for us
- **A filter over the whole screen** to make old things look new. It dulls the good parts.
- **Doing every zone at half quality.** One finished place beats four halfway ones.
- **Realistic textures.** Pets show what happens: finer detail than the world looks wrong.
- **Rebuilding Applebell's layout now.** It is moving.

## Build this first
1. js/kit/townKit.js: in `tree()` call `addGroveTree` with `density: .6` outside the wall. Point `townLampPost` to `lanternPost` and `townFlowerBed` to `flowerPlanter` (both in js/kit/townLook.js). Stalls and cottages call their own `flowers()`, change that too.
2. Put all three behind switches in js/data/newLooks.js, like `iceFloor`, so `?old=` compares.
3. Check the two trees by the arrival path, the camera at the Class Master, and the frame rate on the owner's PC.
4. Then wave 2.

**Seen once, please check:** in one of about eight Ember loads the world stayed black while the bars and numbers worked (level 40, random rooms, The Cinder Gate). It may be my test machine. AGENTS.md mentions that one bad pixel can spread black blocks through the glow effect, so that is where I would look first.

## Questions for the owner
1. Do the unused tree, lantern and planter go live now? Look: https://mordis524-ctrl.github.io/tidefall/look-test.html and https://mordis524-ctrl.github.io/tidefall/look-test.html?row=3
2. Should pets be repainted to match, or do you like them finer than the world?
3. Which window size do you play in? The Bag and boss bar have trouble in small ones.
