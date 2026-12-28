# JOB: the Drowned Captain's crew and the attack on Halfstorm's village

Written with the owner, Dec 27. Put the crew into Halfstorm and build the first playable version of the village beach attack. Repo mordis524-ctrl/tidefall, branch main. The game's public name will be Evershore.

**FIRST:** read what you need (list below), then give the owner a short bullet list of what you will do, plus the best Claude model and effort level. Then stop and wait until he says go.

## The files (branch `originals`, the owner attaches nothing)
`git fetch --depth 1 origin originals && git checkout FETCH_HEAD -- raiders beach`, and never commit these big files on main.
- raiders/Hauler.glb, Cook.glb, Harpooner.glb, TableBoy.glb: sculpted by ChatGPT, rigged, with their own animations
- raiders/picture.png: the picture they were made from
- beach/BeachShop.glb, Nets.glb, Rocks.glb, Barricade.glb, Wreck.glb

## Who they are
Every night the Drowned Captain sets a table for thirty, and nobody eats. So his crew walks out of the sea and steals food and people to fill the chairs. They dress up for that dinner, soaking wet, with napkins around their necks. They are victims too, so they are threatening, never funny and never pure evil.

## Read only what you need
- docs/NEWBELLWAKE.md ("Step 3" and "How it hangs together") and docs/VILLAGE.md
- js/data/land/newvale/foes.js, js/land/foes/valeBodies.js and valeBrains.js, js/data/blows.js, tools/land/foePack.mjs. The six Halfstorm monsters went in this way, so do the raiders the same way.
- js/places/calm.js (storyFight)
- docs/ONE_WORLD.md: the rules and the message board. Check the board before you touch shared files, other chats are working too.
- In the story document (https://claude.ai/artifact/8x7gjs8bn9aREVpqRVaepU) only the part "The Bellwake village" and the line about the Captain's crew.

## Part 1: the four raiders
1. Shrink the game versions like the six monsters.
2. Repaint them so they clearly belong to the Drowned Captain (assets/models/blender/bosses/drowned_captain.glb): his sea-green skin, a brighter navy coat, gold trim, a little of his red. Keep the cream napkins and the brown wood.
3. Fix what is already known to be wrong:
   - Cook: spiky pieces stick out by his left elbow.
   - Harpooner: she is a woman, but looks like a man. A softer, longer face, and her long gray hair easy to see from the front.
   - Harpooner: when she runs, the harpoon crosses her body. She should carry it cleanly at her side.
4. Each one fights in his own way:
   - Hauler: slow, tough and big. Slams both fists on the ground. He is the one who grabs and drags people away (clips `grab` and `drag`).
   - Cook: blocks the way and swings his cleaver in one wide chop.
   - Harpooner: stays back and throws her harpoon (clip `throw`). It is an object of its own, so it really flies. She has to pull it back by its rope, and that is the moment to rush her.
   - Table Boy: fast and low. Circles around the hero, darts in with the fork and jumps back.
5. Every attack is easy to read before it lands. Hits feel heavy.
6. Build them so the Drowned Keep can use them later. Don't put them in the Keep yet.

## Part 2: the beach
1. BeachShop: the merchant's stall. She combs the beach every morning and sells what the sea brings in. Only the stall, no buying or selling yet.
2. Wreck: Wendell's little fishing boat, in the free spot by the pier that was kept for it.
3. Barricade: the villagers' defense on the sand in front of the raised street. Whole and broken.
4. Nets and rocks: hanging and piled where the villagers stand above, ready for the fight.
5. Everything is solid. Nobody can get stuck on or behind a piece.

## Part 3: the attack, first playable version
- It is evening. The crew slowly walks up out of the water toward the village. That moment has to be creepy.
- The hero fights on the beach below the raised street. The drowned can't climb, so the villagers are safe up there and help from above: they throw rocks, and they drop nets that hold a raider in place for a few seconds.
- Start small and build up: Table Boys first, then Cooks and a Harpooner, then the Hauler, who smashes through the barricade.
- Near the end a Hauler grabs the blacksmith's daughter, Tess, and drags her toward the sea. The hero has to get there in time. If he doesn't, start again from that moment, not from the beginning.
- When it is won, the raiders who are left drop what they stole and walk back into the sea. Then the street comes down. What is behind it stays shut for now.
- Tess and the villagers are stand-ins from the free people pack. No voices and no written lines yet, the owner writes those together with Claude.
- For a player around level 4 or 5, about 3 to 5 minutes, about 400 XP.

## Don't change
- The hero's sword swings and dodge, the camera, the six Halfstorm monsters, Brasscap, Mistralune, Orren.
- No souls, rings or soul buttons here. That is another chat's job.
- Nothing ever comes out of the castle.
- Everything stays behind a switch of its own that also needs `newBellwake`, off for everybody else.

## Speed
Smooth on a medium gaming PC. Tell him the drawing cost of the fight at its fullest compared with the beach today. Nothing gets built during the fight.

## Quality
The raiders and the moment they come out of the water: at least 9 out of 10. Be honest about anything below that and say what would fix it. Don't settle for AI average.

## When you're done
- Merge into main with the switch off, once your checks pass.
- Update docs/NEWBELLWAKE.md, docs/VILLAGE.md, docs/PIECES.md (through its tool), docs/TEST_LINKS.md and HANDOFF.md, and post a short note on the message board.
- No screenshots. Give full clickable links: one that starts right at the attack, one to walk around the beach. At most three things to look at for each.
- Tell him plainly what you couldn't check.
