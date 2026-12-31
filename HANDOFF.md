# Handoff

**Read the newest 3 entries, not more.** Older: `grep -n -i "<topic>" docs/archive/HANDOFF.md | cut -c1-300`. A new entry goes on top, at most 1,500 characters.

## 2026-12-30 (evening) - Claude (Opus 5.6): ChatGPT's 51 fire island pieces checked and saved, nothing in the game changed
- **Where:** branch `originals`, folder fireisland/, untouched. **Read fireisland/JOB.md first:** score of each piece, what to clean, what not to use.
- **Pack: 7.** 16 ready with small fixes (Ship in Glass 9, the town pieces, Flame Bud, props), 25 to clean up (Great Wave 7.5, curls, arches, crowns, trees, plants, steps, shore), 10 not to use (lava, rivers, cliffs, two rocks, vine): Claude makes the lava and the cliffs in the game.
- **Checked:** from all sides beside Nolan, and set up like the boat picture: from the boat it works. No holes, one shared picture. **Not checked:** the game's own light.
- **Missing:** homes and a dock.
- **Decided by him:** Claude cleans up and builds the island when its turn comes. **Next:** nothing now. Then: a plan, his go, the Great Wave group first.

## 2026-12-30 (midday) - Claude (Opus 5.6): the soul board, step 1: the look, on a test page only
- **New:** a page to click through with 1, 3, 12 and 40 souls: flames on black water, the person under it clearer with every memory, threads between partners, a soul joining (a star falls), a memory going in. docs/SOUL_BOARD.md. Folder js/soulBoard/, data js/data/soulBoard.js, pictures from our own models.
- **Nothing in the game leads to it, nothing in the game was changed.**
- **My scores:** Nell alone 9, 3 souls 9, 12 and 40 souls 8.8, joining 9, memory 9.
- **Checked by script:** keyboard and a pretend controller, all moves, prices, no errors. **Not checked:** real FPS, a real controller, the sounds by ear.
- **Examples, not decided:** partners, fused ultimates, the powers of the Tollkeeper, Mistralune and Orren, what the spots do.
- **His yes to the look: Dec 30, 3:45 pm.** **Next:** "Next" in docs/SOUL_BOARD.md, in a new chat: four questions, one at a time, colors with a meaning, then step 2 and 3.

## 2026-12-30 (midday) - Claude (Opus 5.6): the demo begins on Nolan's island, on main, ON in the demo since 4 pm (`homeStart`)
- **New:** New Hero starts at the lighthouse door. One line in the corner ("There's a boat down on the big beach."), a stand-in boat on that beach (Redmoon's little fishing boat), button "Take the boat", the screen goes dark, Halfstorm's pier with its opening. One way only. Heroes saved before stay where they are.
- **Where:** words and places `HOME` in js/data/evershore.js, code js/evershore/home.js. The island has the towns' corner line and journal now, with nobody in it (only with the switch).
- **Checked by script:** `node tools/evershore/home.mjs <folder>`: the whole way on foot (14 seconds from door to boat), pushing and jumping at the boat, the browser closed on the island and on the pier, no errors. Built too late: 0. Without the switch: New Hero on Halfstorm as before.
- **Not checked:** a person, a controller, real FPS.
- **On since his word, 3:37 pm:** he hasn't walked it yet, he looks at it when he plays the whole demo and says then what to fix. Back: `&old=homeStart`. tools/evershore/path.mjs goes through the island now (stages new and raid checked).
- **Next:** the three days. The plan has his yes (Dec 30, 6:03 pm): docs/NORTHLAND.md, "Step 3". One day at a time, day one first, in a new chat. Souls after that, in a chat of their own.

## 2026-12-30 (noon) - Claude (Opus 5.6): the new crew is on everywhere (`newCrew`)
- **His word:** "The new crew is a yes." The new Table Boy, Cook and Harpooner are in the village attack and the new Keep, in the game and the demo. Back: `&old=newCrew`.
- **Checked by script:** the demo's village attack and the new Keep load with all four new bodies, `&old=newCrew` brings the first ones back, no errors.
- **Not checked:** real FPS, a person playing a whole fight in the Keep.

## 2026-12-30 (night) - Claude (Opus 5.6): second bodies for the Table Boy, Cook and Harpooner, on main, OFF (`newCrew`)
- **New:** ChatGPT's three sculpts of Dec 30, made to match the new Hauler. Doll wrists closed, Harpooner's waist and Cook's shoulders smoothed, Table Boy thinner and hunched, folds and shade painted into the color sheet, new skeletons (fingers, hair, coat, cape, apron, sack), all moves of the first bodies carried over. 8,500 to 12,300 triangles, 640 to 780 KB. `tools/atelier/raiders/crew2.py`, docs/RAIDERS.md. Originals: branch `originals`, raiders/*_v2.*.
- **Scores:** Harpooner 8.6, Cook 8.6, Table Boy 8.3.
- **Checked:** the whole village attack played by script with them, no errors, nothing built too late; the Cook still drops his sack; the new Keep loads with them (room 3).
- **Not checked:** real FPS, a whole fight in the Keep, a person playing. They have more triangles than the first bodies (Table Boy 42 %, Cook 74 %, Harpooner 29 %).
- **Keep the first files** (crew/tableboy.glb, cook.glb, harpooner.glb): the moves come from there.
- **Next:** his yes. Then `newCrew: true` in js/data/newLooks.js, that is all (the demo follows). Links: top of docs/TEST_LINKS.md.

## 2026-12-30 (night) - Claude (Opus 5.6): Nolan's island blooms, on by the owner's word (`islandBeauty`)
- **New:** grass, a river of white flowers along the old stones out to sea, blossoms on the cliffs, his whole camp (kitchen, fish rack, food store, washing, spinners), shells, driftwood, crab traps, gulls. docs/NORTHLAND.md, "Step 2".
- **Live:** the far rocks' feet no longer show through the shallow water of that island.
- **Shared files touched:** cover.js, critters.js, dress.js, beauty.js in js/land/newvale/ take another land's rules. Halfstorm checked: same number of plants, no errors.
- **Checked by script:** walking test, nobody stuck, nothing new built late. **Not checked:** a person, a controller, real FPS (a third more triangles than before, fewer than Hoist).
- **On since 0:47 am, his yes** ("Yes, turn it on"), in the demo too as soon as the demo leads to the island. Back: `&old=islandBeauty`. **Next:** the way in and out, in the chat he has already opened.

## 2026-12-30 (after midnight) - Claude (Opus 5.6): no more effects built in the middle of the demo, live (no switch, nothing looks different)
- **Ready behind the loading screen now:** the Bag's four effects (they were built again at EVERY opening: its stage is kept, `rest` and `prepare` in js/items3d/bagStage.js), glow and drag dust of a found weapon, pets out of an egg, Nolan in his spin, a rare that burns, the lawn, the glow when Low is switched to High, Orren's entrance, the mark "Left Behind".
- **"Loading a picture":** ground squares and weapon pictures go to the graphics card in strips, one a frame (js/graphics/sendSoon.js). Dot for dot the same: `node tools/speed/strips.mjs`.
- **Checked by script on High and Low, with the second batch on:** the whole demo, walks, fights, giants, Orren, loot, twelve weapons, pets, Bag, menus: built too late 0 (was up to 13 in one run). Loading: about the same (30 small effects more).
- **Not checked:** real hiccups on a real computer. Two players.
- **For the next check:** a hand-written paint keeps its first program. For the light of the Bag's stage it needs `needsUpdate` (`blade.anew`, js/game/warmFight.js).
- **Next:** his meter and the laptop's (top of docs/TEST_LINKS.md). The big speed pass waits until the game is done.

## 2026-12-30 (just after midnight) - Claude (Opus 5.6): the new dash is on everywhere (`dashFeel`)
- **His word:** "All of it feels good. Please let it go live." On in the demo (`ASKED`) and wherever the camera is behind the hero, like `dashHit`. Back: `&old=dashFeel`.
- **Checked by script:** dashHit.mjs all ok, the demo loads with it on, no new errors. **Not checked:** a controller.
- **Next:** job 2, Nolan's island: the beauty outside, the way in and out, then a plan for the three days. Waits for his go. Souls after that, in a chat of their own.

## 2026-12-30 (1 am) - Claude (Opus 5.6): nobody turns because you walk by, live for every land
- **His words:** people on benches turned their whole body and clipped through things; and why would everybody look at him only because he walks past.
- **Now:** walking by does nothing. Whoever sits or works only turns his head in a talk (up to 66 degrees, with a little shoulder) and stays seated. Whoever stands turns his body only as far as his head needs. Two who gossip still go quiet and look, and somebody who says something to you in passing looks at you while he says it.
- **Where:** `people` and `frame` in js/quests/world.js (`faces`, `lean`, `gaze`, `seen` from js/town/town.js), js/town/bodies.js, js/town/react.js. The talk camera comes around to the face when it would see the back of a head, and house walls follow that camera (`talkEye`, js/house/indoors.js).
- **Rosa's skirt:** the boot no longer pokes through (`SWING.wide`, js/packs/people.js).
- **Checked by script:** tools/open/villagersTalk.mjs, new: 17 people in Hoist at 10:00 and 20:00, hero in front, beside, behind, walking by and talking. Also Halfstorm, Hoist in the demo, the attack (0 built late), Redmoon opens. No errors.
- **Not checked:** a person, a controller, real FPS. From more than 15 m an apron on a lap looks torn (the light version of the body). A passer-by can stand in front of the talk camera.
- **Next:** his test (top of docs/TEST_LINKS.md).

## 2026-12-29 (late night) - Claude (Opus 5.6): the new townspeople are on for everybody (`newFolk`), skirts work sitting down
- **His word:** "we want them both switched on", and "if I say they're finished, we want them switched on" (now a rule in AGENTS.md). Two chats did this job at once. Kept: `FOLK` and the sitting height of the demo chat. Added here: the rest.
- **Skirts:** eight bones instead of four, so the cloth lies on her lap and falls from the knees. Trudy, Rosa and Doreen have skirts again. Hands rest on the lap (js/town/poses.js, for everybody who sits).
- **Bar stools** are .8 m high in the data now. Curt has his own look (`OWN`, js/data/packPeople.js).
- **Checked by script:** all 24 standing and sitting, four of them at their real places in Hoist, Halfstorm, the attack (0 built late), no errors. Hoist: 4 built late, the same with the old bodies.
- **Not checked:** a person, real FPS. Close up, Rosa's skirt shows a small dark spot at the calf on the bench.
- **Next:** his test (top of docs/TEST_LINKS.md). Children still have the old bodies.

## 2026-12-29 (late night) - Claude (Opus 5.6): his playtest fixes on Halfstorm: fireball and cliff live, a dash one can feel, off (`dashFeel`)
- **Fireball, live for every land:** it was the glow behind an elite (orange = Molten). It stands a step behind him, and beside a cliff the ground there is the top of the wall: it hung meters over him. Now it takes HIS height (js/elites.js, `heightOn`). Not the stonewords. Also: a campfire's flames no longer show without their logs from 120 to 140 m.
- **Cliff on the shelf road, live:** what he saw was the old cliffs, `softCliffs` came on 20 minutes later. Still wrong were flat green tufts on every wall (out, tools/atelier/softcliffs.py), a huge rock over the road and three green steps at the wall's end (by hand, also in tools/land/bakeVale.mjs).
- **Dash, why nobody felt it:** the camera was nailed to him, so he stayed on the same spot of the picture, and it was over in .1 to .2 s. `dashFeel`: the camera hangs back and catches up, the view opens a bit, 17 m/s instead of 24, longer trail, the first blow lands like a heavy one. Same distance and damage. Numbers `DASHFEEL`, js/data/openCombat.js.
- **Checked by script:** dashHit.mjs 23 of 23 with and without, the ram beside the cliff before and after, pictures, no errors.
- **Not checked:** a person, a controller, real FPS, Hoist's cliffs (same pieces). The Dandledown still has such tufts.
- **Next:** his test (top of docs/TEST_LINKS.md). Then job 2, Nolan's island, in a new chat.

## 2026-12-29 (midnight) - Claude (Opus 5.6): the owner's second batch is on in the demo
- **His go, 11:07 pm:** new townspeople (`newFolk`, new), basic attacks of Brasscap and Mistralune (`giantSwings`), new look of Nolan and Minnow (`castLook`), the new Orren. All in `ASKED`, js/data/evershore.js.
- **`newFolk`:** every grown-up of Hoist, Halfstorm and the village attack wears one of 25 looks out of the two new bodies (`FOLK`, js/data/packPeople.js; swapped in js/town/bodies.js). The three children keep the old bodies.
- **Nell has no green edge any more, anywhere** (`calmEdge` on). Back: `&old=calmEdge`.
- **Sitting mended:** everybody sat about 35 cm too high, for every body in the game. A skirt opens in front when she sits, so the three women who sit wear pants.
- **Checked by script:** the whole demo from title to thank-you before merging with Orren's chat, no errors. After it: both giants' swings, and the castle and the arena load in the demo. Hoist draws 1.32 million triangles instead of 1.50.
- **Not checked:** a person, real FPS, Orren's whole fight in the demo again, faces of people inside houses.
- **Next:** docs/EVERSHORE.md, "Left before the demo".

## 2026-12-29 (11:30 pm) - Claude (Opus 5.6): the new Orren is in the demo, by the owner's word
- **Changed:** `newOrren` in `ASKED`, js/data/evershore.js. Off outside the demo. The old one: `&old=newOrren`.
- **Checked by script in the demo (?evershore), level 30:** asleep, waking, two of his moves, his end, no errors. One effect is built late, during his fight or end.
- **Not checked:** a person, real FPS in the demo, a new hero walking there from the pier.

## 2026-12-29 (11 pm) - Claude (Opus 5.6): Orren's five new lines are on (`newOrren` itself stays off)
- **His test:** "absolutely crazy and amazing", the five lines approved. `SAID` in js/data/orrenNew.js is true.
- **Fixed:** three of the five never showed on Halfstorm (only the old Bellwake had a box for them). Now they do, only with `newOrren`. The lines stay up 4 to 5 seconds instead of 1.6.
- **Checked by script:** all five on Halfstorm, the old Orren unchanged without the switch. **Not checked:** a person, a controller.
- **Waits for his yes:** potions during hard fights (docs/NEWORREN.md).

## 2026-12-29 (late night) - Claude (Opus 5.6): the townswoman and four women out of her, on main, off (`newTownswomen`)
- **New:** the owner's Meshy townswoman, 1.68 m, rigged with the pack people's bones, in Nell's paint, every part another color. Four kinds of hair, vest, skirt, apron, bib and shawl as pieces of their own. docs/PACKS.md, "The townswoman". No Meshy credits spent. Original on `originals`, people/townswoman/.
- **Skirts:** four bones of their own, turned in js/packs/people.js `skirt`.
- **Test:** top of docs/TEST_LINKS.md: ten in a row in Hoist, key 9 = talk, wave, walk. Nobody of the village has changed.
- **Score:** 8.6 beside the townsmen, Nolan and Nell in Hoist (9 from the game's distance, 8.3 face to face). No blind second scorer yet.
- **Shared files touched:** js/packs/people.js, js/data/packPeople.js, js/data/newLooks.js, js/looks/townShow.js, tools/atelier/packs/townsman2.mjs (packs both bodies).
- **Checked by script:** moves, no errors, the townsmen's row alone still works, with the switch off nothing of her is fetched. Built too late: 7 in the Bag, the same 7 without her.
- **Not checked:** a person, real FPS, sitting in a skirt.
- **Weak:** one young face, stiff loose hair.
- **Next:** his answer. Then men and women can take the places in Hoist.

## 2026-12-29 (late night) - Claude (Opus 5.6): the new Orren, on main, off (`newOrren`)
- **New:** the owner's Meshy body at the castle gate, rigged here: a real cage in his chest with sky, sun and moving birds, two swords, no legs, living robes. His own fight without a clock, entrance, death, 22 sounds in code, his name and health bar. Place, level 30, health, damage, story as before. The old Orren stays without the switch. No Meshy or ElevenLabs credits.
- **Where:** docs/NEWORREN.md. Untouched model: branch `originals`, bosses/orren/.
- **Found:** js/openCamera takes the camera back in every boss scene on Halfstorm. js/game/start.js repairs it for `newOrren` only; js/openCamera and js/land were not touched.
- **Checked by script:** on Halfstorm asleep, entrance, all moves in three phases, death, losing and fighting again, 1,500 steps with his AI, no errors. Switch off: the old Orren as before. ?bossTest=orren opens and fights.
- **Not checked:** a person, a controller, two players, real FPS; nobody has heard the sounds. tools/bots/bot.js knows only the old fight.
- **Needs owner review:** five new lines wait for his yes (`ORREN_NEW_WORDS`, `SAID` in js/data/orrenNew.js), until then they are not shown.
- **Next:** his test (top of docs/TEST_LINKS.md).

## 2026-12-29 (night) - Claude (Opus 5.6): a basic attack for Brasscap and Mistralune, on main, off (`giantSwings`)
- **New:** Brasscap swipes with his claws, Mistralune bows and sweeps his antlers over the grass. One or two between big moves, up to three in the second half, half the damage of a big move, a painted warning, then a pause to hit back. Big moves, health and looks are untouched. No Meshy.
- **Where:** docs/NEWBELLWAKE.md, "Swings". Any other boss of js/boss/valeGiants.js gets one with a `basic` in its data.
- **Hiccup gone, for everybody:** none of these two bosses' effects was built behind the loading screen (8 came in the first fight). A land hands over what its bosses bring up as `looks` (js/boss/halfstormGiants.js, js/game/warmFight.js). Now 0.
- **Checked by script:** both fights, both halves: every swing lands where it is painted, walking out works, nobody swings at someone 12 m away, both test links, no errors. With the switch off the blows are the same as before.
- **Not checked:** a person, a controller, real FPS.
- **Next:** his test (top of docs/TEST_LINKS.md). On his yes: into `ASKED` in js/data/evershore.js, and line 2 out of "Left before the demo".

## 2026-12-29 (10 pm) - Claude (Opus 5.6): Halfstorm's new name, live (`halfstormCard`, on by the owner's word)
- **New:** ChatGPT's letters (storm stone above, flowers below) alone over the real land in Halfstorm's opening: assets/art/titles/halfstorm-small.webp, 205 KB. js/data/zoneTitles.js `art` and `skip`. No big painted picture for Halfstorm any more. The one before: `&old=halfstormCard`, its files stay.
- **Originals:** branch `originals`, ui/halfstorm-title/ (Blender file, letters, two full pictures that aren't used).
- **Checked:** the opening at 12, 14 and 16 seconds, no errors, tools/check-titles.mjs. **Not checked:** the whole demo by hand.
- **Next:** his look. Link on top of docs/TEST_LINKS.md.

## 2026-12-29 (late night) - Claude (Opus 5.6): a natural wave for everybody (live), Nell's green edge only in fights (`calmEdge`, off)
- **The wave, live:** elbow bent beside him, palm ahead, only forearm and hand rock. js/town/poses.js `wave`. Every villager waves like that now.
- **For any pose:** `b.aim(bone, child, x, y, z, k)` points a bone somewhere whatever the clip does, `b.palm(bone, hand, k)` turns the palm ahead (js/packs/people.js). `B.arms[6]`, `[7]` = the hands.
- **Nell:** docs/CAST_LOOK.md. On in the townsmen's test link, top of docs/TEST_LINKS.md.
- **Checked:** the four townsmen and Ike waving, Nell calm and fighting, pictures in Hoist, no errors. **Not checked:** a person.

## 2026-12-29 (night) - Claude (Opus 5.6): the new townsman and four townspeople out of him, on main, off (`newTownsmen`)
- **New:** the owner's Meshy townsman, 1.78 m, rigged with the pack people's bones, in Nell's paint, every part another color. He blinks and his mouth opens. Hair and beards are made out of his own, hats, scarf and apron come from ChatGPT's townsman. docs/PACKS.md, "The new townsman". No Meshy credits spent.
- **Test:** top of docs/TEST_LINKS.md: dockhand, farmer, Nolan, Nell, baker, shopkeeper in a row in Hoist, key 9 = talk, wave, walk. Nobody of the village has changed.
- **Score:** 8.7 beside Nolan and Nell in Hoist (9 from the game's distance, 8.3 face to face). No blind second scorer yet.
- **Shared files touched:** js/packs/people.js (lids, `cast`), js/data/packPeople.js, js/data/newLooks.js, js/land/hoist/index.js.
- **Checked by script:** moves, blinking, talking, no errors, the first townsman still works. Built too late: 4 in the Bag as before, with the row 3 more there (the second Nolan's, only in this test).
- **Not checked:** a person, real FPS, sitting and working poses up close.
- **Weak:** the vest can't come off, one face shape, a lifted arm pinches at the shoulder.
- **Next:** his answer. Then he can take the places of the men in Hoist, and women need a body of their own.

## 2026-12-29 (9:30 pm) - Claude (Opus 5.6): future places, ideas only, no code
- **New:** docs/ideas/future-places.md: his cloud canyon and giant bridge (with pictures), the tower, a casino island, an island that is a tree, and seven ideas from Claude. Nothing to build yet.
- **Decided (9:29 pm):** the tower and The Tower Nobody Finished become one tournament island with rankings. Take the Big Ring (js/ring/) out of Redmoon before it is rebuilt, don't delete it.

## 2026-12-29 (6:50 pm) - Claude (Opus 5.6): Nolan and Minnow in Nell's paint, on main, off (`castLook`)
- **New:** her paint for anybody, one row in js/data/castLook.js. No ink line, a warm edge of light (sea green stays for souls). Dyes and hair colors go on working.
- **Nolan:** 1.83 m (was 1.75), head 7% bigger, bigger eyes, bolder and darker brows, all on the model he has. **Minnow:** her skin is no longer white outside her own scene (a light for enemies was on her).
- **Test:** `?castShow` in Hoist: the three in a row, key 9 = before and after. Top of docs/TEST_LINKS.md. Notes: docs/CAST_LOOK.md.
- **Shared files touched:** js/models.js, js/looks/dye.js, js/graphics/actors.js (`calm`), js/opening/minnow.js, js/land/hoist/index.js. Nothing changes with the switch off.
- **Checked by script:** running, jumping, dodging, hitting (hair in the collar 4.2 cm at worst, was 3.8), the grip of two weapons, dyes, Minnow at her fire, built too late 4 as before, no errors.
- **Not checked:** a person, real FPS, cutscenes.
- **Also:** a Google Flow prompt for one plain townsman is with the owner, Nell's picture as the style photo. Next: his picture, then the body.

## 2026-12-29 (night) - Claude (Opus 5.6): everything that waited for his yes is on in the demo, and seven of ChatGPT's swords can be found
- **His word, 5:41 pm:** "turn everything on that we have waiting for approval". On in the demo (`ASKED` in js/data/evershore.js): `newCaptain`, `nolan`, `swordHold`, `softCliffs`. `cleanFalls` is on wherever the camera is behind the hero.
- **Swords:** js/data/firstSwords.js, rule `firstSword` in js/stones/weaponDrops.js. Once per hero, certain: Tess's First (village safe), Drillhead (Brasscap), Moon Antler (Mistralune), The Carving Knife (Captain), Unpaid Toll (Tollkeeper), Struck Twice (chest behind the waterfall), Stolen Morning (north chest). `hero.swords` remembers. In the lands they go right into the Bag, so none gets lost. Three wait for the Dandledown.
- **Left off on purpose:** `soulDemo` (his new soul plan replaces it), the townsman (doesn't match Nolan), Nolan's island (no way there from the demo yet).
- **Checked by script:** the demo from title to thank-you with all of it on, no errors. The Keep's two swords, the one at the village and the north chest's were really handed out; Brasscap's, Mistralune's and the waterfall chest's go the same way, not played.
- **Not checked:** a person, a controller, real FPS. `softCliffs` went on without his number: if it runs badly, set it to false in `ASKED`.
- **Next:** docs/EVERSHORE.md, "Left before the demo".

## 2026-12-29 (7 pm) - Claude (Opus 5.6): steep banks can be walked, and the clean landings are on in the demo
- **His playtest:** he stood in front of a slant one couldn't get up (Halfstorm, the bank between the castle road and the boar camp [84, -16]). His yes, 5:58 pm, to both.
- **Banks (`banks`, on):** any rise over 42 degrees was a wall. Now a short, steep bank (up to 64 degrees, ground around it differs by at most 3.8 m) is walked up, a little slower. Real cliffs and drawn rock stay shut. js/land/heights.js `BANK`, js/openCamera/index.js `uphill`. Halfstorm, the home island, the Dandledown. Not Hoist, not Redmoon. Off: `&old=banks`.
- **`cleanFalls` is on in the demo** (`ASKED` in js/data/evershore.js). Elsewhere still off.
- **Checked by script:** that bank up, down and across, also with the demo's switches; 150 newly opened banks, 0 stuck; 260 jumps, 0 stuck, 0 old pulls; checks of all three lands good; demo, Keep and Dandledown load.
- **Known:** the WALK test of tools/open/homeIsland.mjs breaks off since `lightRoom` is live there (H.walk without a walker in js/land/tunnels.js). With `MORE='&old=lightRoom'` it runs, all good.
- **Next:** his walk (top of docs/TEST_LINKS.md).

## 2026-12-29 (evening) - Claude (Opus 5.6): Glassmaw, the volcanic crocodile, model and moves done, NOT in the game (test page only)
- **New:** assets/models/blender/bosses/glassmaw.glb (39,756 triangles, 2.8 MB, 40 bones), page glassmaw-test.html, code js/boss/glassmaw/testPage.js. ChatGPT's second sculpt, then on the owner's go: thicker legs and chest, higher off the ground, bigger spikes, purple back, softer glow, new bite and new death. How: tools/atelier/glassmaw/README.md.
- **Moves:** Idle, Walk (0.86 m a second at his own size), Attack1 bite (2 s, the jaws shut at 0.9 s, he lunges 0.7 m), Attack2 tail swipe (hits at about 1.1 s, splinters fly), Attack3 crystal slam (lands at 1.05 s, ten crystals come out of the ground), Hit, Hidden, Entrance (roar at about 2.3 s), Death (5 s, his fire goes out from 2.7 s: the page does that, not the file).
- **Size:** 7 m long, 2.9 m high at his own size.
- **Checked by script:** all buttons, three places, no errors, nothing sinks into the ground by more than 0.11 m. **Not checked:** real FPS, the game's toon light, a fight.
- **Weak:** seen from above the back is plain between the spikes.
- **Next:** the owner's answers. Then where he lives and his fight plan, neither exists yet.

## 2026-12-29 (6 pm) - Claude (Opus 5.6): Nolan's room is live on the home island
- **His walk:** "it all looks great", 120 FPS inside and outside. His go to put it live.
- **How:** `?play&zone=homeIsland&lvl=1` turns on what he walked with by itself (one line in js/data/newLooks.js): nearAll, packHits, lowBlade, lightRoom. `&old=lightRoom` = without the room.
- **Checked by script:** the switches of seven other addresses are the same as before (demo, evershore, Halfstorm, Hoist, co-op); tools/open/lightRoom.mjs on the plain address, all good; the demo's title and Halfstorm load.
- **Open:** nothing in the game leads to the island yet, the demo begins on Halfstorm. docs/NORTHLAND.md says how to hook it up.

## 2026-12-29 (evening) - Claude (Opus 5.6): Nolan's room in the broken lighthouse, on main, live since 6 pm (`lightRoom`)
- **New:** ChatGPT's room (9 of 10) behind the real door, one walks in. The door stands open while he is outside and shuts behind him. The room lies under the platform with the lamp, the stair above works as before. docs/NORTHLAND.md, "The room".
- **Changed on his file:** 11.6 MB to 2.2 MB, 114 pieces drawn as 2, walls a little narrower at the top so they stay in the tower, 12 scratched days became 62. Original on `originals`, startisland/room/.
- **Shared files touched:** js/land/tunnels.js (`more`), js/data/houses.js (`round`, `here`), js/house/indoors.js (`around`). Nothing changes where a land doesn't use them.
- **Checked by script:** in and out, 160 runs and jumps, camera all the way around, stair and lamp, also with `cleanFalls` and `nolan`; the island's own walking test without the switch; built too late 4, the Bag's, as before; no errors.
- **Not checked:** a person, a controller, real FPS.
- **Next:** his walk (top of docs/TEST_LINKS.md). Then the rest of step 2, the beauty outside.

## 2026-12-29 (night) - Claude (Opus 5.6): the demo runs smoother, on main, live for everybody
- **The uneven running had a cause:** every step was as long as the browser had been busy just then. Now all goes by the picture's own time (js/graphics/frameTime.js). With 3 ms of delay his speed jumped by 3.4 m/s between two pictures, now by .04.
- **The page over the game** was styled anew in 293 of 300 pictures, 3.6 ms each time. Now 1 of 300 (js/ui/say.js, two rules in css/).
- **Also:** the ground is painted last, the glow is folded into the color pass, no second smoothing of the canvas in the demo, ready shadow paints, hidden land waits.
- **Pictures over 25 ms in my walks, before and after:** Halfstorm 173 -> 35, Hoist 26 -> 13, Keep 8 -> 3. Painting about 5% less.
- **Checked by script:** the demo from title to thank-you, no errors; the picture before and after the new order dot by dot; Bag and title; running, bends, stops; built too late 4, the Bag's, as before.
- **Not checked:** a person, a controller, real FPS, a laptop.
- **Weak:** once or twice in a walk the browser clears its memory (about 55 ms here).
- **Next:** his three numbers (top of docs/TEST_LINKS.md), then `softCliffs` in the demo or not. New finders: tools/speed/page.mjs, jerk.mjs. docs/CODE_MAP.md, "Smooth demo".

## 2026-12-29 (evening) - Claude (Opus 5.6): the townsman, one body for many townspeople, on main, not in the game yet
- **New:** ChatGPT's townsman mended, rigged with the pack people's bones (fingers, blinking, a moving mouth) and taken apart into pieces to wear. Eight men from him, a ninth is one line of data. Lighter from 15 m on. docs/PACKS.md, "The townsman". Test page: https://mordis524-ctrl.github.io/tidefall/townsmen-test.html
- **Shared file:** js/packs/people.js (the old six look and move as before), four new paint names in js/data/packPeople.js.
- **Checked:** pictures of standing, arms crossed, walking, talking, waving, hammering, sweeping, sitting, the far version enlarged, 16 random mixes; the village loads without errors and builds as much too late as before (4).
- **Not checked:** real FPS, a person's eyes, him inside the village.
- **Found:** townspeople sit about 35 cm too high (js/town/bodies.js), the old ones too. Not touched, waits for the owner.
- **Corrected the same evening:** beside Nolan in the real village he doesn't match (7 from far, 5.5 close up). Don't swap the village's men. Next: a new body from a picture in Nolan's style, docs/PACKS.md.

## 2026-12-29 (evening, 2) - Claude (Opus 5.6): the dust of a dragged sword hid the hero, live
- **What he saw:** he nearly vanishes while he drags a two-handed sword. The dust he leaves behind drifts past the camera, and a puff right beside the camera was drawn as wide as the whole picture, pale and shining by itself.
- **Fixed** (js/looks/drag.js, js/data/drag.js): a puff has a largest size, is darker and shorter, and fades away once it is well in front of him. Smaller sparks. Check: `node tools/heroes/drag-check.mjs`, close behind him: 41 before, 0 now. The dust is faint, `DRAG.dust.opacity` makes it stronger.
- **Not checked:** a person, real FPS.

## 2026-12-29 (evening) - Claude (Opus 5.6): the skull over a boss's health bar, on main, live for everybody
- **His go.** The skull stands beside the name with his whole jaw above the bar; the bar covered it before. A little smaller (1.4 instead of 1.6 letters high), and he grows less in the "no longer too strong" moment, so he stays on the screen. Name and bar did not move. js/marks/marks.js, `CSS`.
- **Checked:** pictures of all 16 bar skins in the running game at 1920 x 1080, all three colors. The skulls that float by the heads (55 m) were not touched.
- **Not checked:** a real fight, other window sizes (everything scales with the bar).
- **Next:** nothing open here.

## 2026-12-29 (evening) - Claude (Opus 5.6): the Hauler's new body, on main, ON (`newHauler`, his go)
- **New:** ChatGPT's second Hauler in place of the first, in the village attack and the new Keep. Own skeleton with fingers, coat tails and shoulders, all twelve moves carried over, the slam now reaches the ground. 51 MB to 0.9 MB, about 15,000 triangles (the first had 9,800). docs/RAIDERS.md. Back: `&old=newHauler`. Original on `originals`, raiders/Hauler_v2.glb.
- **Checked:** pictures of his moves, both places load him without errors, the rope scene up to Tess on the wall.
- **Not checked:** real FPS, a whole fight against him in the Keep, the dragging after the rope scene.
- **Weak:** Cook, Harpooner and Table Boy look plainer beside him now.
- **Next:** his answers (top of docs/TEST_LINKS.md).

## 2026-12-29 (late afternoon) - Claude (Opus 5.6): the new Captain's own fight, on main, still off (`newCaptain`)
- **New attacks** (js/boss/captainOwn.js, numbers js/data/captainOwn.js): Tablecloth Pull, Chain Swing, Silverware, Lights Out (second half), The Thirty (at half health). Gone: spin, leap, crew, ghost ship. Swing, smash and throw kept, with new motion.
- **Giant half-melted candles** instead of the pillars: you hide behind them, his chain snags on them, his own swing cuts them down.
- **New end:** he kneels, his thirty guests come at last and drink to him. His free hand can't bend more than 48 degrees any more, in no clip. His entrance is untouched (poses compared by script).
- **As hard as before:** pretend player, old attacks 87 to 98 s, new ones 86 to 103 s, all won. Nothing is built in the fight.
- **Not checked:** a person, a controller, real FPS. Two players and the high camera keep the old attacks.
- **Next:** his test, one link for each attack (docs/TEST_LINKS.md).

## 2026-12-29 (late afternoon) - Claude (Opus 5.6): the attack dash with a hidden lock, ON (`dashHit`)
- **His test:** he hardly noticed the dash, also against real creatures. Measured: only 11% of blows began with one.
- **New:** he always has somebody in mind, unseen: whoever the stick points at, else the one he is hitting, else the nearest, also behind him. His own lock on wins. The dash begins from a shorter way, glides into the swing without a halt, its golden shadows stay longer.
- **Measured with a make-believe player at five camps:** 22% of blows begin with a dash, blows that land 76% -> 91%. `node tools/open/dashFight.mjs`. Rules: `node tools/open/dashHit.mjs`, all right.
- **Where:** `nextOne`, `rushOn` in js/openCamera/fight.js, numbers `DASHHIT`, look `hitGhost`, `hitWide` in js/data/quickDodge.js.
- **Not checked:** a person, a controller, real FPS, the Tollkeeper and other bosses.
- **His pick, 4:43 pm: the stick decides, on for everybody** (every place with the camera behind the hero, the demo too; off with `&old=dashHit`). The first version, `dashAim` and the ring of straw figures are out again. The Captain, old and new, fought by script: fine.
- **Next:** the option to turn it off (docs/POLISH_LIST.md). Enemies may need a little more health, since more blows land.

## 2026-12-29 (evening) - Claude (Opus 5.6): Nolan holds his sword, no more echo, Mistralune's belly
- **His go.** The sword hold on main, off (`swordHold`): his hand closes around every handle, a fighting stance while enemies are near, a calm one without. docs/NOLAN.md, "How he holds a sword".
- **Live for everybody:** the echo around whoever stands close to the camera is gone (`noEcho`, js/graphics/post.js: the contact shade was measured for the old high camera; before: `&old=noEcho`). The lumps under Mistralune's belly are gone, in both bodies (source/mistralune_belly.py).
- **Hiccups of new swords:** already fixed by the sword test chat. Checked with Nolan and the new hold: 14 weapons in a row, 1 built late, in the Bag, none in play.
- **Checked by script:** 21 weapons, every finger touches the handle; stances, hits, run, dodge, jump, abilities no more jerky than before; hair and collar as before; echo compared on the beach before and after; built too late 4, the Bag's, as before; no errors.
- **Not checked:** a person, a controller, real FPS, two players, two weapons at once.
- **Next:** his test (top of docs/TEST_LINKS.md). Later: dyes for pants and boots, his idea of calling Mistralune "Mr. Lou", the sword on his back while exploring (Claude's idea).

## 2026-12-29 (afternoon) - Claude (Opus 5.6): Hoist after the owner's second walk, on main, live in the demo
- **His list, all in:** baskets end at open windows, the hillside in the west is solid with a hidden hollow and a chest behind it, docks one can walk on, the water just stops him, no launch at the red rope, doors open outside and shut once he is in. docs/HOIST.md, "After his second walk".
- **Shared files changed:** js/openCamera/jump.js (`LIFT` for every land; `brink`, `bar` only where a land has them), js/land/heights.js (`dock`), js/game/heroMoves.js (`onDock`), js/house/doors.js, js/land/newvale/treasures.js (own list of chests).
- **Checked by script:** hoistWalls by day and night (about 1,300 runs and jumps), hoistDoors, hoistBaskets, built too late 4, all from the Bag, as before.
- **Not checked:** a person, a controller, real FPS.
- **Next:** his walk (docs/TEST_LINKS.md). Later: tunnels under the village.

## 2026-12-29 (evening) - Claude (Opus 5.6): both forms of the rainbow portal boss, models only, on main
- **His go:** Job 1 of bosses/rainbow-unicorn/JOB.md (branch `originals`): light copies, bones, moves, test page. No fight, nothing in the game uses them yet.
- **In:** assets/models/blender/bosses/razzmatazz.glb (30,455 triangles and a gum bubble of its own, 2.9 MB) and unwrapped.glb (31,760, 3.6 MB). 70 bones, the same names in both, 16 loose wheels each, 11 moves each, the demon's jaw opens. Made in Blender, no Meshy credits.
- **Repaired:** pink specks gone, clean golden eyes, all rainbow on the demon burnt to ember, glow map, smoother gum and drips.
- **Page:** rainbow-boss-test.html, code js/boss/rainbow/testPage.js. How they were made: tools/atelier/rainbow/README.md.
- **Checked by script:** every move in pictures, every button, no errors, loops close, no skate under the floor.
- **Not checked:** a person, real FPS, the game's own light.
- **Weak:** the demon's left feeler is grown into his mane and moves less than the right one; his neck creases when the head tips over 70 degrees.
- **Next:** his look at the page, then Job 2 (fight, arena change) in a new chat. The prompt is at the end of JOB.md.

## 2026-12-29 (evening) - Claude (Opus 5.6): no more glitches after a jump (`cleanFalls`, off)
- **The landing at the lamp** was mended by the home island chat meanwhile, theirs is in. New: the island's walking test looks for a drawn floor under every spot of the lighthouse and jumps at its rails.
- **Jumps, in every land:** he no longer gets pulled to the next free spot. He steps aside, climbs up to .8 m, stands on rocks and walls, slides down steep ones, or falls clean. docs/OPEN_CAMERA.md, "Clean landings".
- **Checked by script:** 260 jumps at edges each on the home island, Halfstorm and the village: pulled 0 (before 170, 125, 166), forced 0. The new Keep: 200 jumps, 0, its falls test passes. Every way on the island on foot.
- **Not checked:** a person, a controller, real FPS, Redmoon. In the Dandledown only about 85 jumps, a title stopped the script.
- **Weak:** no dodge or abilities while standing on a rock; from a rock one may reach a ledge one couldn't before.
- **Next:** his test (top of docs/TEST_LINKS.md). Yes = `cleanFalls` into `nearAll` and `ASKED`. The island's beauty (step 2) is another chat's job.

## 2026-12-29 (late afternoon) - Claude (Opus 5.6): the demo after his playtest, six fixes, on main, live
- **His go: everything but combat.** The way into the village after the beach fight (line, star in the gate, also for a stuck save), the open ends of all three bridges, a lighter Bag, boss names from 55 m with skulls that stay by the head, no victory tune over a stoneword's own sound. docs/EVERSHORE.md, "After his playtest (Dec 29, midday)".
- **On since 3:33 pm, his yes:** Tess by the drawbridge (`tessAtGate`). A real demo is now meant for next week.
- **Checked by script:** the demo from the beach fight to Tess at the forge, no errors; a stuck save; all three bridges in pictures; Bag cards with four long texts at three word sizes; all five stonewords.
- **Not checked:** a person, a controller, real FPS.
- **Found, not fixed:** tools/screens/still.mjs says dragging the weapon in his hand into a full list doesn't take it off, also without this work. `hw.tess` contradicts the attack (coal bin).
- **Next:** his playtest. When combat is settled: a plain blow for Mistralune, Brasscap and every other boss without one.

