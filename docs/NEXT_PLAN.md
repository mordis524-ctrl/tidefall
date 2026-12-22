# Next plan

## START HERE (updated 2026-12-22, after the questions)
The eight questions are answered and the small approved changes are live (top entry of HANDOFF.md).

**Decided by the owner, Dec 22:**
1. The geode boss is **Glimmergut, the Hollow Jewel**. His fight is approved: docs/design/BOSSES.md.
2. The **Lighthouse Crab is a secret boss in plain sight**: an old broken lighthouse with its lamp out. The right item lights the lamp and he stands up. The item is not chosen yet, and he needs more moves (he has idle, walk and slam).
3. Trim list: yes to the 27 rated 7 or higher. DONE.
4. Only bosses get tougher against an over-leveled hero. DONE.
5. All bosses get a "hard and fun" pass later, after the owner has played them.
6. Keep stones slate and gulls painted. DONE.
7. **Zone titles:** big on the first visit, a small quick version after. Letters made in Blender, movement in code. **Claude makes them now** (owner, Dec 22), not ChatGPT: Applebell Green, Bellwake Vale, Drowned Keep, Ice Caverns, Ember Depths.
8. New names Puffer Gunner and Plunder Crab. DONE.
9. **Bellringer, Cometwick, The Wink Between, Pocket Parade** come from a secret quest per class: docs/EPIC_ITEMS.md. Needs a quest system, so after co-op, with the story work.
10. Thinner, even outline. DONE.
11. **Basic classes first, evolved forms later.** ChatGPT is making a Blender Mage from the owner's picture on `chat/blender-mage` as a test. If it's good, Rogue and Ranger are next (Warrior and Summoner have their own bodies).

**Waiting until the owner is at his PC:** is Mistralune the right size at 7.4 m? Does a busy Keep fight feel smoother, and does loading feel longer?

**Two-player co-op test: BUILT Dec 22 (first try), see the top of HANDOFF.md.** Waiting for the owner and a friend to play it from two homes: https://mordis524-ctrl.github.io/tidefall/?coop . If it works: the Ice Giant and Forge Tyrant for two, saved heroes, other classes, then 3 to 4 players.

**Then, in this order:** the owner's co-op playtest, ring research, the rest of the story document's "Still to decide" list.
**Bigger builds after co-op:** Glimmergut's fight, the secret crab boss, connecting the zone titles, the legendary quests, the boss pass.
**Later:** real sound effects, painted wall and floor textures, stronger sun and shadows, Ice Caverns floor paint, dungeon gate post tops, Halloween ideas for Chapter 3.
**How he likes it:** one short question at a time, ideas rated out of 10, full clickable links, no screenshots. Before a work job, list what will be done and the best model and effort, then wait for his go.

Written 2026-12-21 (late night) by Claude (Opus 5.6) in the planning chat. No game code was changed.
This is its own file so it doesn't clash with other chats adding to the top of HANDOFF.md. For what has already been built, read the top entries of HANDOFF.md.

## Before starting
- Two other Claude chats were still working when this was written, and main was at a994089. Fetch main and read any HANDOFF.md entries newer than that first. If one of them already did a job below, skip it.
- After those chats finish, the owner wants one big chat instead of several.

## Decided tonight
- **The new showcase room is skipped for now.** The idea grew into a Halloween area, and Halloween Town is planned as Chapter 3. The owner wants to keep working on what is being built now, not jump ahead.
- **More props is not better.** The owner feels some zones had props added that weren't needed. Aim for one showpiece, a few supporting pieces, and paint the rest. If a piece can come out and the place looks just as good, leave it out.
- **The town should get lighter to draw.** First try simpler far-away trees and grass, and skip what the camera can't see. Remove things only if that isn't enough.

## Order of work
1. **Speed fixes. DONE Dec 22, see HANDOFF.md.** Build enemies during the loading screen and reuse them. Warm up effects before fights. Slim down skeleton.glb. Make the town lighter to draw. Numbers are in the HANDOFF.md entry "Drowned Keep look pass reviewed and merged".
2. **Trim list. DONE Dec 22: docs/TRIM_LIST.md.** For each zone, list props that could be removed or painted instead, with a reason for each. List only: the owner approves before anything is removed.
3. **Balance. DONE Dec 22, see HANDOFF.md** (the owner's go came in another chat). It was: Elite rooms are much harder than the bosses after them. Suggestion: tougher bosses, elite rooms 10 to 15% softer. Ask the owner before changing it.
4. **Co-op, the two-player test.** The rules are in the owner's story document. Write the build prompt when he asks for it. No other game code changes while co-op is being built.
5. **Five rings.** Research how other games handle something like it, then design our own system with the owner.
6. **The rest of "Still to decide"** in the story document, with the owner.

## Look upgrades still wanted (no date yet)
- Paint the Ice Caverns floor (cracks, frost swirls, snow at the edges, same blue and purple colors, no new props)
- Gate posts in all three dungeons have big blank flat tops at the front of the screen: carve them, or make the posts shorter.
- Real sound effects. Compare Mirelo's free plan with the owner's ElevenLabs account before anything is paid for.
- Painted textures on walls and floors.
- Stronger sun and shadows. Keep the bright, whimsical style.

## Parked for Chapter 3: Halloween ideas
Mood: purple night, warm orange glow, green light, crooked shapes, brighter than a normal spooky zone. Use our own shapes, nothing taken from a known movie. The camera looks down, so the mood has to come from the painted floor, long moonlight shadows and glowing light, not the sky.
- **The Lantern Tree (Claude's pick, 9.5):** a huge twisted tree with orange and plum leaves, hung with carved pumpkins, over a harvest feast set for guests who never came. The pumpkins light up and turn to watch you.
- **The Ghost Waltz (8.5):** friendly ghosts dance around a glowing fountain and freeze when you get close.
- **Candle Lane (7.5):** a short crooked street of little shops with candles in the windows.
The owner has not picked one.
