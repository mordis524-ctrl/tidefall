# The demo: Evershore: Isles of Discovery (switch `evershore`, off for everybody)
Halfstorm in one piece, with a real saved hero: pier and opening, the island, the attack on the village, Hoist, the new Drowned Keep, home to Hank, a thank-you. Alone, only the Warrior. The owner's plan of Dec 28; the old `?demo` is not part of it.

**To play:** `?evershore` (title, New Hero). Its heroes have a drawer of their own (`tf_evershore_v1`), the full game's heroes are never touched. A switch more or less: `&new=` and `&old=` as always, they stay in the address on every road.

| What | Where |
|---|---|
| Every word and number, which switches it turns on (`IN`), the three the owner still decides on (`ASKED`) | js/data/evershore.js |
| The title stands in front of an empty shore, so it opens in seconds | js/evershore/titleZone.js, js/world.js |
| **Roads between the places:** `travel.road(zone, spot)` saves and leaves, `hero.arrive` = the spot he comes out at. Portals, boats and map travel are off (`isUnlocked`) | js/travel.js, js/evershore/stand.js |
| Closing the browser, or falling: back at the last calm place he stood (`hero.stand`) | js/evershore/stand.js |
| The Keep's door on the cliff: shut until Tess has told where Hank is | js/evershore/keepDoor.js |
| The Keep remembers rooms, doors and chests (`hero.dungeonMaps.newKeep.run`) until he has walked out of the big gate, then everybody is back | js/runs/mapGame.js `keepRun`, `lastRun`; js/runs/mapDirector.js `fresh` |
| The line in the corner from the pier to the village, the star on the map, where "The Night After" leads out on Halfstorm | js/evershore/quests.js |
| Levels: 4 after four or five fights, 5 after the village, 8 at the end of the Keep (`XP_CURVE.demo`) | js/data/scaling.js |
| The thank-you, once for every hero, 6.5 seconds after Hank's last words | js/evershore/ending.js |
| Name and logo: a script in index.html puts the class `evershore` on the page. The logo is the old one's own letters: `python3 tools/atelier/title/logo.py Evershore logo-evershore.webp` | index.html, css/titleScene.css |

**Changed for everybody who has the switches of Halfstorm, Hoist or the new Keep:**
- Hoist: jumping no longer stops the game. Whoever lands in the harbor goes under and climbs out (`H.bay`, js/openCamera/jump.js). The forge's roof goes away while he stands under it.
- The new Keep: both boss doors and the three secrets' chests open only with the button (`press`, `chestPress` in js/data/dungeons/newKeep.js).
- Halfstorm: a sandbar under water (`SANDBAR`, shape.js) from the Keep's shore to the western strand. From the big gate to the village it is 390 m now, not 1,200.
- Townspeople no longer stand in the Bag.

**The whole thing played by a script,** new hero, a new browser at every stop: `node tools/evershore/path.mjs <folder>`, with a make-believe controller `PAD=1`.

**On purpose:** Trudy says "the night of the Tidefall" (the owner's words, the name of what happened, not of the game). The title card of the branch evershore-title-card is not in: ask him first. Hank being taken isn't seen in the attack, Patty and Tess tell it.
**Open:** his answers on newScreens, lowBlade, freeSounds. The separate copy with its own link.
