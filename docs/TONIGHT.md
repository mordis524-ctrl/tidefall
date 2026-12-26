# The big build

**OLD (Dec 25, 11 pm): this list was made for the camera from above. Don't start jobs from it. The newest plan is THE GAME NOW in docs/NEXT_PLAN.md.**

Planned by the owner and Claude, Dec 22 2026 (night). Runs through the night and all of Dec 23. Best on Opus 5.6, high effort.
**If you are a new chat picking this up:** read this page, look at the status table, and carry on with the first job that isn't done.

## How to run it
1. **Read first:** AGENTS.md, START HERE and tonight's two running lists in docs/NEXT_PLAN.md, the top three entries of HANDOFF.md, docs/research/README.md. Load the `tidefall-helper-branches` skill if you have it. For boss jobs also load `tidefall-boss-builder`, for models `tidefall-meshy-import`. Open a research file only when its job starts.
2. **You are the lead.** At most 4 helpers at once, the rest wait in line. Each helper gets one job, its own worktree and its own branch from the newest main. Paste the whole job into its brief: helpers know nothing else.
3. **When a helper is free,** start the next job in the table whose "Waits for" is done and which shares no files with a running job (see "Touches").
4. **Only the lead** merges to main, and edits this page, HANDOFF.md, AGENTS.md, index.html and js/data/newLooks.js. Helpers say what they need there.
5. **Get the newest main before every save.** Other chats are working too: small fixes to the game, the story chat (docs/STORY_BUILD.md) and the research review chat (docs/NEXT_PLAN.md). Never undo their work. Read and answer the message board in docs/ONE_WORLD.md at every save, and compare with `claude/new-land` once an hour. If the plan changed, the newest decision wins.
6. **Save as you go.** Push main after every merge. At least once an hour, push helper branches with unfinished work too. Update the status table at the same time.
7. **Never sit still.** If a job needs the owner, use the default written in the job, note it under "For the owner", ask him in the chat in one short question, and go on with something else.
8. **Wake-up:** after each merge, schedule one message to yourself about an hour ahead saying "Carry on with docs/TONIGHT.md", and cancel the older one. If usage runs out, that message may restart you. The owner can also write "continue".
9. **If this chat gets long,** bring this page up to date, then tell the owner to start a fresh chat with the same prompt.

## Rules for every job
- **Newest word from the owner, Dec 23, 2:08 PM: "not every single thing in the game is going to score 8 and above. There are going to be some minor elements that aren't huge that score a little bit under, so that's okay. But for the majority of the main stuff, all the stuff that is really fun, I would like to score eight and above."** So: bosses, fights, ultimates, zones, the main screens need 8 or more. Small things (a title, an icon, one effect) may go live a little under 8, and go on the polish list.
- **New from the owner, Dec 23, 7:09 AM: "we're shooting for a nine. But as long as it's over an eight, you can keep it in the game."** So: aim for 9, and anything the blind scorer puts over 8 goes live. 8 or under stays on a test link. Everything in the game under 9 goes on `docs/POLISH_LIST.md` for a later pass (also his word).
- **9 out of 10 or better goes live.** (Old line, replaced by the one above; how to score still counts.) Look at real pictures from the game camera and close up before scoring. For anything about looks, a second helper or the lead scores it too, without seeing the first score. The lower number counts. Two tries, then it stays on a test link with a note why.
- **Every new look has an off switch** (`NEW` in js/data/newLooks.js, `?old=name` shows the old one). Old looks stay in the game.
- **No stand-ins live.** Work that waits for a model or for the owner's play test stays behind a link.
- **Co-op must keep working:** the host decides, the friend is told (`coop.tell`, `share`, `mirror`). Run `node tools/coop/rules.mjs` and `node tools/coop/looks.mjs` after any job that touches fights. Raise `COOP.build` when messages change.
- **Speed:** no job may add more than 10% draw calls to a zone. Anything new is drawn once behind the loading screen (`js/game/warmFight.js`).
- **Saves:** old heroes must still load. Any change to saved data gets a version number and is tried on an old save.
- **The look:** docs/LOOK_STANDARD.md. Bright, whimsical, gorgeous, like the pink blossom tree. Frightening bosses are dark shapes with rich, glowing color, never plain gray.
- **Words players read:** plain American English. Never "ferry" or "ferryman". No key names by hand (`keyLabel`).
- **This repo is public.** Story secrets stay in the story document.
- **Models from the owner:** the untouched original goes on the branch `originals` first (its README says how), then a lighter copy is made. Clones for this need `git fetch origin originals`.
- **Money:** only the owner's ElevenLabs plan, only for sounds in job 6 and job 5, and only after checking that the plan is no longer the free one. No other paid service.

## Tonight, Dec 23 to 24 (the newest plan, the owner's go: Dec 23, 8:46 pm)
Goal: all done by the end of Thursday, Dec 24. This list wins over everything older on this page. Up to 4 helpers, never two on the same files. Push at least every 30 minutes. One wake-up note always waiting.

| # | Job | Branch | State |
|---|---|---|---|
| 1 | Screen fixes: smaller UI and a size choice, full screen, a real loading screen | n1-screen | **done, live** (Dec 24, 0:40 am). Blind: loading 8.7, fight 6.7 (old 6.3), pause 7.3 (old 6.7), settings 6.3 before the lead's fixes (old 4.7). The smaller Bag scored worse than the old one, so Medium keeps the Bag whole. Loading is about 2.5 s longer on this machine without a graphics card; to be felt on a real one. Not tried: Firefox, Safari, sound by ear |
| 1b | Boss entrances slower, each at its own speed; the name comes sooner and stays about 3 s | n1-entrances | **done, on main** (test links): Captain 8.2 s, Tollkeeper 7.6, Frost Troll 8.9, Forge Tyrant 8.6, names 3 s. The speed track is `pace` in js/data/bossEntrances.js. Vesperlock unchanged. The Hush, The Unfinished and the Crab get theirs when they are merged |
| 2 | Finding your hero in a big crowd; see-through only for things like trees, never bosses | n2-hero | merged, switch `heroMark` OFF. Two tries, blind 6, then 6.5 (finding 6.9, looks 6.4). Beside the old game it is night and day: before, nobody could see him at all. **Asked the owner, 0:30 am: turn it on?** Weak: gold line on lava and yellow floors, dark heroes, far camera |
| 3 | Redmoon to main | claude/new-land | **done by the other chat**, 9 pm. COOP.build 11 |
| 4 | The Hush: bots, sound check, blind score | job11-hush | **done**, behind her test link, `COOP.build` 18. Blind 6.8, second try 7.2 (body 8, entrance 8, attacks 7, death 7, bar 7, standing out 6). After that the lead made her floor pale frosted ice, which was the judge's first wish: she stands out clearly now. Tries the bots need: Warrior 4, Mage 3.2, Ranger 2, Rogue 2, Summoner 1.2 (goal 3 to 6). Two tries used, the rest is in docs/POLISH_LIST.md |
| 5 | The Unfinished: bots, co-op, pictures, handover, blind score | job12-unfinished | **done**, behind his test link. Blind 7.5, second try 7.1 from another judge (body 7.5, attacks 7.5, entrance 7.5, death 7, stunned 6.5, bar 7, standing out 6.5). After that the lead made his floor darker and calmer, which was the judge's first wish: he stands out clearly now. Two tries used, the rest is in docs/POLISH_LIST.md |
| 6 | The Tollkeeper: bell in phases 2 and 3, Eleven Bells, too easy for the Ranger, Eleven Bells comes up away from the fight (owner) | n6-toll | **done** (side chat A): the bell is a real bell, wide open, 9 (lead). Eleven Bells comes to the hero. Bots of 16: Warrior 8, Ranger 9, Mage 10, so about 2 tries, the goal is 3 to 6: Q.damage and melee.damage up a little if he finds him easy |
| 7 | Lighthouse Crab: bots, co-op, handover, blind score | job19-crab | **done**, behind his test link. Blind 7, second try **7.8** (body 8.5, stands out 8.5, entrance 8, death 7.5, beach 7.5, attacks 7). Weakest: the Barrel Roll. Two tries used, the rest is in docs/POLISH_LIST.md. Bots of 32: Warrior 10, Ranger 11, Mage 15 |
| 8 | Redmoon's short stories, after the other chat's merge | land/play2 | **on hold:** the other chat says the whole script is being rewritten. Asked the owner, 10:06 pm. Don't touch js/data/quests/redmoon until he answers |

**Side chat D is finished and live (Dec 24, 0:10 am):** 0 programs built in any boss fight or in Bellwake (Vesperlock had 31). Price: loading the Keep takes about a third longer on this machine without a graphics card (17 -> 22 s); to be watched on a real one. Both leftovers are fixed too: the small map no longer asks the page for its size every frame (`sizeOf`, js/map/render.js), and The Hush prepares the fallen Troll.

**Side chats: A, C, E, F and G are finished and merged (C, F, G live; A behind his test link; E off until the owner has tried it: `abilityUnlocks`). B too. All seven are finished.** Job 2 (finding the hero): first blind score 6 (finding 6.6, looks 5.6), second try running, not live. Another chat of his builds a sixth boss, the Winged One (branch test/meshy-boss), leave it alone.

**Side chats (10:25 pm):** the owner may open extra chats, one job each, briefs in docs/side/. Branches: A n6-toll, B job19-crab, C n9-bars, D n10-speed, E n11-unlock, F n12-giants, G n13-viewer. **Lead: before you start one of these jobs, look whether its branch has fresh pushes. If it has, it is taken.** They push only their own branch, the lead reviews and merges.

**Dec 24, 2 am: the list is done** except job 8 (on hold). Everything was tested once at the end (HANDOFF.md, top entry). Left for the lead: review and merge finished parts of `demo`, the 9 AM update.

**The whole demo is on `main`, behind `?demo`** (all eight parts, reviewed by the lead, Dec 24, 4:25 am; looks 6.4 of 10 from a blind and strict scorer, details in docs/handover/side-H.md): the story from Applebell to the Captain, ten finds, Lookout Hill, waterfall and cave, fights that build up, three stories, the closing page, the Keep for two (`COOP.build` 20). Bellwake is for one player. What an early release still needs: the last page of docs/design/first-hour.md, to go through with the owner. The speed work and the horde test room (`claude/demo-speed`, which holds `claude/horde-speed`) are on `main` since Dec 24, 6:30 am, all switched off, by the owner's yes at 6:12 am. He compares them by link, then decides: `lightFoes`, `fewLamps`, `autoSharp`.

**Overnight, a second lead (0:35 am):** the demo of the first land, docs/side/H.md, branch `demo`, switch `demo`. We review and merge its finished parts. It leaves css/, menus, hud and our bosses alone.

**Decided by the owner tonight:**
- "Slower" bosses means the ENTRANCE: he wants the "what the heck is that?" moment. Slow the scenes we have, build no longer ones now. The Captain's was far too quick, The Tollkeeper's is close. Each boss may differ. The name must come sooner and stay long enough to read.
- The fight itself keeps its speed. Each boss's few huge attacks get a big, heavy wind-up and a clear warning. Less standing still and trading hits.
- A document lists every boss entrance with a link. Keep it true whenever one is added: https://claude.ai/artifact/PbK3nC2HCmXenM8sWKo7fV
- New bosses, their entrances and the gray dungeons stay on test links until he says they go live.
- Not now: multiplayer in Redmoon, Glimmergut's cave, pet battles, dungeon art, ideas from research 16 to 18.
- **Done, live (Dec 24, 0:50 am):** the Warrior's body turns while he spins, also next to a target (js/game/heroUpdate.js: the target pulled him back every frame). The look of the spin is untouched.
- **New, 9:06 pm:** music has to start right away on the title and on direct links (it waited for a click and only then loaded the file), and no blue or empty screen at the first load. Both belong to job 1: one beautiful loading screen that covers everything and ends in "Click to begin" when the browser still blocks sound.
- **Done, live (11:15 pm):** health bars of their own for the Captain (ship in a bottle), the Frost Troll (his hammer) and the Forge Tyrant (furnace doors). Side chat C, reviewed by the lead: 9, 8.5, 9.
- **Every boss, mini-bosses too, gets a health bar of his own** (owner, 10:22 pm). Replaces "mini-bosses have the normal bar" further down. He calls Vesperlock one of the coolest bosses in the game (looks, scene, feel): that is the level for the others.
- **Hiccups:** Vesperlock's closing doors built two shader programs anew on every use. Fixed for the whole game (`ShaderMaterial.dispose` in js/graphics/warmUp.js keeps the first of each). The first use of an effect can still cost a moment: job D of the side chats. **F8 or `&fps` shows an FPS meter** with the last hiccups and their likely cause (js/graphics/fpsMeter.js).
- **Done, live on the test links (11:25 pm):** the entrance viewer (side chat G): play, stop, slide, slow motion, save the picture.
- Don't touch the Warrior's new spin. Normal enemies keep the quick poof. Anything he didn't mention stays as it was.

## Start of a new chat (Dec 23, 10:50 am)
**(Old: the pause of Dec 23, 6:14 pm is over, see the plan above.) First go over docs/BUILT_SO_FAR.md with him and collect what he tested. Build nothing until he says go. Then up to four helpers at once: he wants the usage limit used up every 5 hours (Dec 23, 6:35 pm). Commit every 30 minutes and always keep one wake-up note waiting for after the reset. Everything below about restarting jobs 7, 9, 10 and 14 is old: they are done.**


1. Read this page, docs/ONE_WORLD.md (answer the board) and the handover notes on the branches. Run `bash tools/lead/setup.sh` once: it puts the test tools in /home/claude/work. Install Blender's Python module if it is missing: `pip install --break-system-packages bpy`. Boss models for the helpers: `git fetch origin claude/final-bosses`, copy assets/models/incoming/bosses/ to /home/claude/work/raw.
2. No helper is running. All four stopped when usage ran out at about 9 am; everything they had is pushed. **Restart with one helper each,** from the branch and its note:
   - **Job 7** (`job7-second`, docs/handover/job7.md): the new Ice and Ember titles are finished pictures, docs/handover/job7/ice2.jpg and ember2.jpg. Blind score first. Over 8: `link: true` off and merge. The lead's own look: Ice 8.8, Ember 8.7. The co-op check of the titles is still open.
   - **Job 9** (`job9-maps`, docs/handover/job9.md): the gray Keep is finished and passes with two players. Left: rules.mjs, looks.mjs, an old save, WASD. Then merge (it stays on its link), then Ember Depths and Ice Caverns the same way.
   - **Job 10** (`job10-tollkeeper`, docs/handover/job10.md, "Where it stands").
   - **Job 14** (`job14-vesperlock`, docs/handover/job14.md).
3. **Next free helper: job 25** (buffs and status effects, new from the owner), then 11, 12, 19, 13 (after 9), 23. Briefs for 11, 12, 13 and 19 are in tools/lead/. Job 18 waits for the owner's play test of the gray Keep.
4. Helpers run heavy things through tools/lead/heavy.sh (two slots for all). The lead's own short tests may run beside it.
5. Blind scoring: a helper that has not seen any score looks at the pictures only. Two tries per look, then docs/POLISH_LIST.md.
6. At the very end: the test list, one HANDOFF.md entry, a short report, the open questions below one at a time.
7. Known limit: usage runs out about every five hours when four helpers work. Helpers commit after every step and keep their handover note true.

## Status
Lead: keep this up to date. States: waiting, building, test link, live, stuck.

| # | Job | Wave | Waits for | State | Score | Notes |
|---|---|---|---|---|---|---|
| 1 | Quick fixes | 1 | – | live | 9, 9, 8.7 | lanterns, planters and trees live. The tree scored 8.7, the owner looked at it and said yes |
| 2 | Health bar and Bag | 1 | 1 | live | 8.5 | on by the owner's "over an 8" rule. Old look: ?old=glassTide |
| 3 | Night title screen | 1 | 1 | live | 8.8, then the new sky | on by the owner's word (Dec 23, 12:52 am). The sky was painted again from his photos in two passes; helper says 9.5, no blind score, waiting for his eyes |
| 4 | Mage, Rogue and Ranger | 1 | 1 | live | 8.2 to 8.3 | on by the owner's "over an 8" rule. Old bodies: ?old=heroMage,heroRogue,heroRanger |
| 5 | Hits, ultimates and the sound player | 1 | 1 | live | 8.4 to 9.1 | on by the owner's "over an 8" rule: all six ultimates, hit feel, weapon glow, sounds. ?old=hitFeel,bigUltimates,weaponGlow,bloomAndStars |
| 6 | Boss rules, the door, entrances | 1 | 5 | live in part | door 7.5, names 8 to 8.5, scenes 6 to 8 | two tries used. Live: every hit has a warning, strings of attacks, nothing starts off screen (`fairFights`), 20 recorded sounds. The door, names, entrances and deaths stay on the test link: ?new=bossDoor. Weakest: the Frost Troll breaking out of the ice |
| 7 | Zone titles | 1 | 3 | live, all five | Vale 8.7, Green 8.6, Keep 8.3, Ice 8.2, Ember 7.8 | two tries used. Ember on by the owner's word about small things. Co-op checked |
| 8 | Bellwake: trees, living camps, rare events | 2 | 1 | live in part | camps: no new looks | Living camps are live, with rare quarrels and trapped travelers (?camp=quarrel, ?camp=traveler). The petal window (7) is on by the owner's word; bare branches in the gap get polished later. The shout is words only, high on the screen, no slowdown (owner, Dec 23). On test links after two tries: Everyone Stops 8, Lantern Walk 7.5, Honest Thief 7, Rain Going Up 6.5. ?play&zone=bellwake&new=strangeThings&strange=lanternWalk (or rainUp, honestThief, everyoneStops) |
| 9 | Dungeons as real maps | 2 | 6 | done in gray, test links | helper: Keep 8.5, Ice 8.3, Ember 8 | ?play&zone=drownedKeep&map=new (with The Tollkeeper behind the great door, &room=11), emberDepths, iceCaverns: alone and with two players, old runs unchanged, COOP.build 10. Ember and Ice are short: 10 to 15 minutes the first time (guess), the plan wants 25 to 30. Waits for the owner's play test, then job 18 |
| 10 | The Tollkeeper | 2 | 6, 2 | test link | 8.2, then 8.0 | Tide 8.6, name 8.6, entrance 8.3, body 8.2; phase 3 7.2, phase 2 7.4, Eleven Bells 7.7. Two tries used. He is a main thing: one more pass on his bell in phases 2 and 3 and on Eleven Bells before he goes live with the new Keep. Ranger finds him too easy. COOP.build 9 |
| 11 | The Hush | 2 | 10 | stopped, nearly done | not scored | branch job11-hush, unreviewed. Missing: last bot run, sound check, blind score |
| 12 | The Unfinished | 2 | 10 | stopped, runs | not scored | branch job12-unfinished, unreviewed. Missing: bots, co-op, handover, pictures |
| 13 | Glimmergut and his cave | 2 | 9 (map code) | stopped, just begun | | branch job13-cave, unreviewed: painted ground and room list only |
| 14 | Vesperlock | 2 | 6 | test link, ready | 8.2 twice (name 9, bar 8.8, entrance 8.7; trick 7.5, slam 7.6, death 7.8) | two tries used, the hero is never hidden. Goes live together with the boss doors (`bossDoor`): today his would be the only boss door in the game and give him away. Then `vesperlock: true` |
| 15 | Tidemarks, oranges, loot tables | 2 | 2, 5 | live in part | marks 7 to 8.5 | two tries used. Live: 24 Tidemarks, 5 oranges, loot tables, the save change. What the marks draw stays on the test link: ?play&zone=drownedKeep&lvl=20&stones&new=markLooks&marks=thirdWave,notYet and ?gear=Bellringer |
| 16 | Tidestones, stonewords, gems you can see | 2 | 15 | live in part | gems 7, verses 6.5 to 8.5 | two tries used. Live: word levels, spare socket, second verses, song and blend, the new Stonecutter window (7.5). Gems on the weapon stay on the link: ?new=weaponGems |
| 17 | Mumble voices and boss clips | 2 | 5 | live | not heard yet | voices for everyone who talks, slider in Settings, click skips. A small lantern marks choices that count. Boss video parked (`bossClips` off) |
| 24 | Two-handed weapons, held in both hands | 2 | 4, 5 | test link | 7 to 8 | two tries used. ?play&zone=drownedKeep&cls=warrior&gear=Greatsword&new=twoHands. Running 7, swings 7.5 to 8, slash 7.5, Bag 8 |
| 18 | Dungeon art | 3 | 9 and the owner's yes | waiting | | |
| 19 | Lighthouse Crab moves | 3 | 6 | stopped, runs | not scored | branch job19-crab, unreviewed. Missing: bots, co-op, handover |
| 20 | Shops | 3 | 15, 2 | test link | windows 7.5 to 8, town 7 to 8 | two tries used. The blacksmith and the Gambler: ?play&zone=applebellGreen&new=shops,weaponGems |
| 21 | The game remembers what you did | 3 | 8 | live | no looks | Else first: 19 lines that check what you did, tools/check-lines.mjs, ?story=. Co-op scenes wait for a land with co-op and choices |
| 22 | The start island | 3 | 3 | done | 8.2 to 8.8 | two tries used, every part over 8. By link until the story opens it: ?play&zone=startIsland, and &island=all for the buildings |
| 23 | Everything matches | 3 | the rest | live in part | Bellwake about 8.5 (lead), owner: "looks amazing" | Bellwake's ground, light, groves and river are live (`valeGround`). Left there: a landmark in each area. Then zone by zone |
| 25 | Buffs and status effects you can see | 2 | 2, 5 | live | row 8.6, bodies 7.2 to 8.6 | on by the owner's word (Dec 23, 2:08 pm). ?old=statusRow,statusLooks |

## For the owner
**He asks for the links himself (Dec 23, 12:47 pm): send none in the chat, keep docs/TEST_LINKS.md true.**
Lead: add questions here with the default you used. He can change any of them.

| Question | Default until he answers | Job |
|---|---|---|
| Is the new Keep more fun than the old one, even in plain gray? | It stays on its link, no art yet | 9, 18 |
| May the Ice Giant sink under the ice at 30% health instead of dying, so The Hush can finish him later? | Yes | 9, 11 |
| Leave one coin for The Tollkeeper and he bows before the fight. Nothing else changes. Keep it? | Yes | 9, 10 |
| Which boss drops which orange? | The table in job 15 | 15 |
| Merge the nine kinds of money down to four? | No, leave it alone and write a plan | 20 |
| When does each shopkeeper arrive, and where? | Shops open from a test link only | 20, 22 |
| What lights the Lighthouse Crab's lamp? | Only the test link wakes him | 19 |
| The rare events scored 6.5 to 8. Turn them on anyway, or a third try? | No, test link only | 8 |
| The Lantern Walk hands out rare dyes (Ember Glow, Moonsilver). Good places to find them? | Yes | 8 |
| No orange weapon fits the Ranger yet. Which boss should drop hers, once it is made? | Rangers get a fine plain orange with two Tidemarks from the Gambler only | 15 |
| The new Mage is ready to be seen, but the class is still marked planned, so hero creation hides him. Show him? | No, still hidden | 4 |
| The boss door, entrances and deaths scored 6 to 8.5 after two tries. Turn them on anyway? | No, test link only | 6 |
| Greatswords and warhammers held in both hands scored 7 to 8 after two tries. Turn it on anyway? (Today they are held in one hand.) | No, test link only | 24 |
| The blacksmith and the Gambler work but scored 7 to 8 after two tries. Open the shops anyway? | No, test link only | 20 |
| What the Tidemarks draw (7 to 8.5) and gems on weapons (7): turn on anyway? Without it the marks work but only show their numbers and sounds. | No, test link only | 15, 16 |
| How high a level is Vesperlock? | 35, met in Bellwake, one number in data | 14 |

| Should enemies be able to poison the hero, and set him on fire so it keeps burning after he leaves the flames? Today only standing in fire hurts, and only cold slows him. | The looks and icons get built for all of them. New burning and poison on the hero stay on a test link | 25 |

---

# Wave 1

## 1. Quick fixes (the lead, before any helper starts)
**Do:**
- "Petal Ferry" becomes **Petal Landing** (js/zones/bellwake.js). "The ferryman's back pay" becomes **The toll keeper's back pay** (js/data/valeFinds.js). Then search everything a player can read for "ferry" and "ferryman", quests and map included.
- Turn on the finished town pieces: grove tree, lantern post, flower planter. Steps: docs/research/10-making-it-all-match.md, "Build this first". One polish pass on the tree first (it is 8.5). Check tree crowns over paths, the two arrival trees and the view of the Class Master.
- What the player chose for Else in Bellwake is forgotten on leaving (js/bellwake/story.js). Save it on the hero.
- Look for the black Ember world seen once in eight loads (research 10, last lines). One hour at most. If you can't make it happen, write down what you tried.

**Done means:** no "ferry" anywhere a player can read, all three town pieces 9 or better with a switch each, Else remembered after a reload, an old save still loads.
**Touches:** js/zones/bellwake.js, js/data/valeFinds.js, js/bellwake/story.js, js/kit/townKit.js, js/kit/townLook.js, js/kit/groveTree.js, js/save.js

## 2. Health bar and Bag, Look 1 (Floating Glass Tide)
**Look at first:** https://mordis524-ctrl.github.io/tidefall/hud-bag-samples.html, files js/samples/look1.js, css/samples/look1.css, assets/art/samples.
**Do:**
- Build Look 1 for real: hero health with living water inside, level pearl, abilities and cooldowns, potions, gold, experience, boss bar, and the Bag with all its tabs (Bag, Skills, Souls, Pets, Minions, Looks).
- **No big curve.** Both health bars are nearly straight, so you can tell at a glance how much is left.
- The real Bag holds 20 weapons, the sample shows 9. All 20, the pouch and the sockets must fit with room to breathe.
- Keep everything that works today: drag and drop, hover cards with the 3D weapon, keys, WASD labels, potion count, co-op name and health of the friend, low health warning, screen sizes from 1280 x 720 up.
- Make the boss bar take a **skin** from data (`js/data/bossBars.js`: id, colors, draw function). Same size, place and phase marks for all. The normal skin is Look 1. Jobs 10 to 12 add theirs.
- When it is live, clean up as HANDOFF.md says (samples files), but keep the sample page until the owner has seen the real thing.

**Done means:** 9 or better in a fight and in the Bag, 20 items look good, numbers readable at 1280 x 720, old look back with `?old=glassTide`.
**Touches:** js/game/hud.js, js/game/bagScreen.js, js/game/hubScreens.js, js/hub.js, js/stones/bagUi.js, css/game.css, css/hub.css, css/stones.css, new js/data/bossBars.js

## 3. Night title screen
**Do:**
- A full rebuild at the new look. Night sky full of stars, big moon, sea with a moon path. **Castle, lighthouse and cliffs remade in Blender** (scripts in tools/atelier/title/). The pink blossom trees stay: they are the standard everything else must match.
- The lighthouse gets the most care. Its beam sweeps and glints on the water.
- No box around the menu, just the buttons, easy to read. The logo keeps its design, bigger, up in the sky.
- Old Wendell: `wendell_ferry.glb`, tiny and far out on the water, one warm lantern, his back to us, fishing, never catching anything. No name, no label. The blue butterfly stays on the other side of the screen from him.
- The camera may drift slowly by itself. It never follows the mouse (the owner found that disorienting).
- Leave a clean camera spot and one function that hands over to the live title: the opening movie will end here later (docs/research/09-opening-video.md).

**Done means:** 9.5 or better, because it is the first thing anyone sees. Not slower than today's title. Old one with `?old=nightTitle`.
**Touches:** js/title/*, js/menus.js (title part only), css/titleScene.css, new assets/models/blender/title/

## 4. Mage, Rogue and Ranger
**Files:** branch `claude/new-heroes`, assets/models/incoming/heroes/, read its README. Full quality originals: branch `originals`.
**Do:**
- Put all three on the skeleton of hero_summoner.glb / hero_warrior.glb, so every move works on them. tools/blender-heroes/ shows how it was done once.
- Watch the Mage's robe and the Ranger's skirt over running legs, the Ranger's hair on her back, the Rogue's belt pouch. Fix in Blender with extra bones or better weights.
- One idle that fits each: the Rogue light and alert, the Ranger steady, the Mage relaxed. No body twist and no face warping when they turn.
- Weapons sit in the hand by the grip rule: wands and staffs, daggers in both hands, bows.
- Dye map, hair color map (the Mage has two hair colors that dye separately, the Rogue's teal streak too), 1024 WebP pictures.
- Use them everywhere: hero creation, hero list, Bag, Class Master, co-op friend.
- Retire the Blender Comet Mage once the new Mage is live.

**Done means:** each hero 9 or better standing, running, attacking and casting, checked at 8 steps of the run. No cloth through legs from the game camera. All five classes look like one family.
**Touches:** js/models.js, js/data/classLines.js, js/heroModel.js, js/data/grips.js, js/data/poses.js, assets/models/

## 5. Hits, ultimates and the sound player
**Read:** docs/research/01-attacks-and-ultimates.md, all of it.
**Do, in this order:**
1. **Hits that land** (Job A there): enemies flash and lean, one table decides how heavy each hit feels. Basic attacks included. **Heavy hits and ultimates interrupt a normal enemy's attack** (a very short stun, then about 2 s where the same enemy can't be interrupted again). Elites, rares, mini-bosses and bosses keep swinging. Light and medium hits only flash and lean. Decided: heavy hits and ultimates interrupt normal enemies only, never elites, rares, mini-bosses or bosses (docs/NEXT_PLAN.md, research list).
2. **The game can play recorded sounds:** js/audio.js plays files listed in new js/data/sounds.js, with the code sound as the backup when a file is missing. Add the echo, the boss path past the compressor, and music that dips for a big moment (docs/research/02-bosses.md, "Build this first", step 4).
3. **Ultimates** (Job B): wind-up, a dark moment, the blow, the echo, the mark it leaves. Order: War Cry, Stormfall, Nightfall (second press ends behind the last enemy, docs/NEXT_PLAN.md), Wildheart Bloom, Star Volley, then the Necromancer's. Each has its own sound. The hero can't be hurt during the 0.35 s wind-up.
4. Weapons whose power you can see: the glow or trail grows with the weapon's color, only on the blade or head.
5. Recorded sounds for ultimates, only if the ElevenLabs plan is paid. Otherwise list the sounds wanted in js/data/sounds.js and go on.

**Done means:** every ultimate 9 or better and clearly bigger than anything else on screen, no ultimate slower than 16 ms extra on the test machine, Reduced shake and Reduced flashes still work, both players see it.
**Touches:** js/game/combat.js, js/game/effects.js, js/game/heroMoves.js, js/abilityEngine.js, js/audio.js, js/music.js, js/combatFx.js, js/fx/, js/data/abilityUpgrades.js, js/data/animations.js

## 6. Boss rules, the door, entrances
**Read:** docs/research/02-bosses.md, all of it. Load `tidefall-boss-builder`.
**Do:**
1. **Fair and dangerous.** Every hit has a warning, the first plain hit too. Big moves hurt (numbers in the research). Chains of two or three hits with a real opening after. Rolling no longer goes through the Captain's wave for free.
2. **Normal only** (owner, Dec 22, 11:19 pm; replaces the three difficulties here). For a good player at the right level, first time: 3 to 6 tries for a final boss, 2 to 3 minutes. Leave today's simple Hard switch exactly as it is. Hard with its extra boss moves, and Story, come later (docs/NEXT_PLAN.md).
3. **Boss resistance and scaling:** elites and rares none, mini-bosses about 15%, final bosses about 30%, each resists one kind of damage more and is weak to another, never immune. Bosses scale to the hero's level in their own way, apart from the zone, never to gear. A great build may still crush them. All in one data file.
4. **The Drowned Captain, Ice Giant and Forge Tyrant become mini-bosses:** 60 to 90 seconds on Normal (from heavier attacks and strings, not from health alone), normal bar, short entrance. Until a dungeon has its final boss they stay where they are and keep the full entrance.
5. **One boss door for the whole game,** made in Blender. Its look is Vesperlock when he is shut (vesperlock.glb, clip `asleep`). Small touches from the zone are fine, the shape never changes.
6. **One connected scene** (new js/boss/entrance.js, js/data/bossEntrances.js): hands on the door, it swings open, straight into the boss doing one thing only he does, then his name in his own lettering. About 2 s plus 4.5 s the first time, about 1 s plus 1.5 s after that, any key skips. The room loads behind the door. It always starts the same way.
7. **Entrances** for the Captain (the sea pulls back, a hand on the wall, he climbs out and salutes), the Ice Giant (three thuds, he breaks out of the ice) and the Forge Tyrant (hammering with his back to you, then he turns and every tile lights).
8. **Dying puts you right back at the boss door,** in a few seconds.
9. **Off-screen attacks:** no enemy starts an attack while it is off the screen of the hero it aims at. Anything dangerous from off screen shows a mark on that edge and a sound from that side.
10. The Ice Giant and Forge Tyrant get `share()` and `mirror()` for co-op, like the Captain. Do this before their entrances.

**Done means:** bots show the new fight lengths, no hit without a warning, all three entrances 9 or better, both players see the same thing, `?bossTest=` works for all three.
**Touches:** js/boss/*, js/data/bossKits.js, js/game/bossFight.js, js/game/bossBrains.js, js/game/view.js, js/game/enemyUpdate.js, js/data/scaling.js, js/scaling.js, js/travel.js, js/stones/stoneCombat.js

## 7. Zone titles
**Read:** docs/ideas/zone-title-screens.md.
**Do:** the zone's name fills the screen the first time a hero enters, in lettering made in Blender for that place, with light moving over it in code. Later visits get a small, quick version. The zone's enemies are built behind it. Drowned Keep, Ice Caverns, Ember Depths, Bellwake Vale, Applebell Green. "First time" is saved per hero.
**Done means:** each 9 or better and clearly from its own place, no hitch when the first fight starts, both players see it.
**Touches:** new js/zoneTitle/, js/game/session.js, js/preloadFoes.js, js/save.js, new assets/art/titles/

---

# Wave 2

## 8. Bellwake: trees, living camps, rare events
**Read:** docs/research/03-trees-that-hide-the-hero.md, 04 (Job B, living camps), 11 ("Build this first").
**Do:**
1. **Trees never shrink again.** The petal window: petals around a covered hero fade softly, the rest of the tree stays. Windows open for the hero, the friend, and enemies already fighting. The tested code is in the file.
2. **No boss or world boss in a tree area, ever.** Clear 18 m around each giant's home and patrol (js/bellwake/vale.js, js/data/valeGiants.js). Put the removed trees somewhere else, so the forest looks as full.
3. **Enemies are already standing there,** placed at 28 m, doing something: resting, guarding, walking. They notice you at 10 m. Travel, doors and bells must ignore calm enemies. Decided: rarely, two enemy groups are already fighting each other, or villagers are under attack. Nobody wins until a hero steps in. Pick-a-side stories come later, with job 21.
4. **Rare events** (js/data/strangeThings.js, js/strange/): first Rain Going Up, The Lantern Walk, The Honest Thief, then Everyone Stops.
5. **The callout:** a huge on-screen shout with the punch of a fighting game's finishing call, in our own letters and sound: Rare Event, Ultra Rare Event, Legendary Rare Event. Each level bigger and louder. Common events stay quiet, and so does the blue butterfly.

**Done means:** running and fighting through a forest never hides the hero, no enemy pops into view, each event 9 or better, a script shows the odds are right, test links `?strange=<id>`.
**Touches:** js/bellwake/*, js/zones/bellwake.js, js/data/valeGiants.js, js/game/enemyUpdate.js (after job 6), js/kit/groveTree.js (after job 1)

## 9. Dungeons as real maps
**Read:** docs/research/13-great-dungeons.md, all of it, and 04 for the rules.
**Decided:** every dungeon is one fixed map with changing contents. Map, landmark, shortcuts, secrets and boss places never change. Enemies, elites, chests and rare events do. The changes must be easy to notice.
**Do:**
1. **The map code** (Job A there): places and paths instead of a line of rooms. Test it alone first. It is the riskiest step tonight. The old runs keep working until each new dungeon is live.
2. **The Drowned Keep in plain gray, all 11 rooms:** the tide, shortcuts back to The Cross, the three secrets, the Captain as mini-boss at the table, The Tollkeeper's door at the end. Test link `?play&zone=drownedKeep&map=new`.
3. **Stop there with art.** Add the link to "For the owner": is it more fun than today's Keep, even in gray?
4. While he hasn't played it, build **the Ember Depths** in gray, then **the Ice Caverns**, same way. Lava never faster than half walking speed, and it waits in the rest rooms. The Ice Giant's chase never kills.

**Done means:** each gray dungeon can be finished alone and with two players, no way to get stuck (a bot walks every path), first visit about 25 to 30 minutes, later ones 10 to 12, dying at the end restarts at the final door.
**Touches:** js/runs/*, new js/data/dungeons/, js/data/runs.js, js/game/dungeon.js, js/world.js, js/zones/drownedKeep.js, js/zones/emberDepths.js, js/zones/iceCaverns.js

## 10. The Tollkeeper, final boss of the Drowned Keep
**Files:** branch `claude/final-bosses`, assets/models/incoming/bosses/, read its README. Load `tidefall-boss-builder`.
**Who he is:** a giant drowned knight with a cracked ship's bell for a head. His weapon is the bell's own clapper. When he hits his bell with it, the tide rises. Players have heard that bell all through the dungeon.
**Do:**
- Body about 30,000 triangles, club about 6,000. Bake the detail from the 100k copy. Rig him: the bell, chains and coral are stiff, the long cloth has its own bones.
- Moves: idle, walk, plain hits in chains of three, roar (he tolls), stunned, and four abilities:
  - **Q, Clapper Slam:** the club comes down, a ring of water runs out from it.
  - **W, Toll:** he strikes his own bell. The water rises in 3 s. Get to high ground. The crack in his bell goes from dim to blazing first, every time.
  - **E, Chain Drag:** he throws a loop of anchor chain and pulls you in, unless a column is between you.
  - **R, Eleven Bells:** the whole room rings. Eleven circles light up in order and burst in the same order. Learn the rhythm.
- **Phases** at 66% and 33%. In phase 3 the water never fully drains.
- **Signature trick:** if his club hits a stone column while the water is high, the bell keeps ringing and stuns him.
- **Bar skin:** sea water in a brass ship's tube that drains out as he loses health.
- If the player left a coin in the stone hand (job 9), he bows before the first swing. Nothing else changes.
- Own sounds: a huge cracked bell, water, chains.

**Done means:** 9.5 or better in looks, the numbers from job 6 for a final boss, a test link `?bossTest=tollkeeper`, both players see everything. He goes live only together with the new Keep.
**Touches:** new js/boss/tollkeeper.js, new js/fx/tollFx.js, js/data/bossKits.js, js/data/bossBars.js, js/data/newLooks.js (through the lead), js/data/enemies.js

## 11. The Hush, final boss of the Ice Caverns
**Files:** as job 10. Her body and her glaive are both there.
**Who she is:** a tall, silent huntress of black ice with a blank mask. **Sound is her warning.**
**Do:**
- Entrance: the door scene. She stands with her back to you. The Ice Giant bursts in behind you, and she cuts him down with one swing. Everything goes quiet. She turns around.
- The crack in her mask is dark while she is silent and lights up just before she strikes. Every strike also has a small crack of ice as a sound **and** a mark on the floor, for anyone who can't hear it.
- **Q, Clean Cut:** one long, straight slash across the room. **W, Footsteps:** she vanishes, and only fresh frost prints show where she walks. **E, Falling Feathers:** ice feathers hang in the air, then drop in a pattern. **R, Silence:** all sound stops, the edge of the screen frosts over, three great cuts follow. Phases at 66% and 33%.
- Signature trick: a feather that lands near her can be kicked back with a dodge through it, and it cracks her mask. Free hits.
- Ice feathers at her hips have their own bones. Antlers and collar are stiff.
- Bar skin: a slab of ice that cracks, with chunks breaking off. No music in her fight until phase 3.

**Done means:** as job 10. Test link `?bossTest=hush`.
**Touches:** new js/boss/hush.js, new js/fx/hushFx.js, and the shared files of job 10 (one boss at a time)

## 12. The Unfinished, final boss of the Ember Depths
**Files:** branch `claude/final-bosses`, assets/models/incoming/bosses/, read the README there (body and greatsword, lighter copies). Full quality originals: branch `originals`. He always swings the sword with both hands. Widen the blade about 20%.
**Who he is:** what the Forge Tyrant was making. Empty black armor with a burning greatsword and a burning cape. Wide and heavy, like a fortress that walks. If the model is slim, widen the shoulders, chest and arms and thicken the legs in Blender.
**Do:**
- The cape is made in Blender with its own bones and burns in code. The sword's fire is live: it runs along the blade, lights the floor and leaves a trail.
- Entrance: he stands on his stand, complete, with nobody inside. He takes the sword off the wall, and the cape catches fire.
- **He is learning.** His attacks start slow and rough in phase 1 and get cleaner with each phase.
- **Q, Rough Cut:** wide, clumsy swings that leave fire on the floor. **W, Quench:** he drives the sword down and lines of fire run out between the tiles. **E, Missing Piece:** he throws his unfinished shoulder plate, and it comes back. **R, The Last Blow:** the furnace in his chest opens and fills the room with heat, except behind the anvils.
- Signature trick: hit the open furnace while it roars and it chokes. He falls to one knee.
- Bar skin: glowing hot metal that cools to black iron.

**Done means:** as job 10. Test link `?bossTest=unfinished`.
**Touches:** new js/boss/unfinished.js, new js/fx/unfinishedFx.js, and the shared files of job 10 (one boss at a time)

## 13. Glimmergut and Bellwake's first cave
**Read:** research 13 ("Bellwake's first cave"), docs/design/BOSSES.md (his fight is approved).
**Do:** the cave entrance out in Bellwake, five short rooms, one rule: the dark. Never blacker than 15% on the floor. Crystals light when hit and stay lit, beams bounce. The Lantern Crab as mini-boss. Then Glimmergut, the Hollow Jewel (geode.glb): shards that bounce, the beam, the mirror copies, the storm, and the shell that rolls around the room like a pinball until three crystals are smashed. When his beam hits the pillar you hide behind, it bounces back and stuns him.
**This may have its art right away:** it is short and a good test of the map code.
**Done means:** 9 or better for the cave and the fight, about 8 minutes, playable with two. If the cave stays under 9, all of it stays on a link.
**Touches:** new js/data/dungeons/hollow.js, new js/zones/, new js/boss/glimmergut.js, js/data/worldMap.js, js/data/bellwakeDoors.js

## 14. Vesperlock, the door that is a boss
**Read:** docs/ideas/hidden-boss.md. Model and clips are ready (vesperlock.glb).
**Do:** his door stands in Bellwake and looks exactly like every other boss door. The only clue is three pairs of small brass footprints. The door scene starts the same as always, then the keyhole opens like an eye. Build his fight as written there. He is met late, when players are strong. After he is beaten his door still stands, shut. **Don't build or hint at what is behind it.** No map mark, no quest, no loading text gives him away.
**Done means:** 9 or better, test link `?bossTest=vesperlock`, nobody could tell his door from a normal one except by the footprints.
**Touches:** new js/boss/vesperlock.js, js/bellwake/landmarks.js, js/data/bossKits.js

## 15. Tidemarks, oranges, loot tables
**Read:** docs/research/05-items-and-affixes.md, "Items and looks" in docs/NEXT_PLAN.md.
**Decided:** white 0, blue 1, yellow 2 random Tidemarks. An orange has one special power that never changes plus two random Tidemarks. Only marks you can see or hear in a fight. Each is worth about 8% power. No mark may set off another.
**Do:**
1. The six first marks (Third Wave, Echoing Q, Close Call, Not Yet, Marked, Next!), then the other 18.
2. Flatten the plain damage gap between colors, and change weapons in old saves once, with a version number.
3. Bellringer, Cometwick, The Wink Between and Pocket Parade become droppable oranges with the power described in docs/EPIC_ITEMS.md. Last Watch too.
4. **Every boss has his own loot table.** A normal pool plus his own oranges. The Bag and the boss door show what he can drop.
5. Last Watch: 4% per kill of a boss who can drop it, certain by the 25th. Same rule for the other oranges.
6. **Bosses never drop white weapons** (owner, Dec 22, 11:32 pm).
7. **Far fewer cards after a boss** (`TREASURE`, js/data/treasure.js; `bossLoot`, js/stones/weaponDrops.js). Default: three, and one more only for something really rare. Gold is not a card. Kills and no-death runs raise quality, not the count.
8. The table shows real percentages. Leave room in it for the boss's soul, his own weapon and one very rare thing per boss. His own weapon is certain by the 100th win. The very rare thing is pure luck and never guaranteed.

| Boss | His oranges (default, the owner can change it) |
|---|---|
| Drowned Captain, later The Tollkeeper | Last Watch, Bellringer |
| Ice Giant, later The Hush | The Wink Between |
| Forge Tyrant, later The Unfinished | Cometwick |
| Glimmergut | Pocket Parade |

**Done means:** a level 20 fight with an orange is 35 to 45% shorter than with a white, not more (tools/bots/run.mjs). Every mark is seen or heard. Old saves load. Test link `?marks=`.
**Touches:** js/data/items.js, js/stones/weaponDrops.js, js/stones/migrate.js, js/stones/bagUi.js (after job 2), js/items3d/, new js/data/tidemarks.js, new js/items/

## 16. Tidestones, stonewords, gems you can see
**Read:** docs/research/12-builds-and-merging.md.
**Decided:** balance the stones, no gift. Venom and Ember down, Fury up, extra copies of the same stone count for less. Second verses stay secret until the player triggers one, then the book shows it for good. Before that, only an empty line under each stoneword.
**Do:** the balance, then gems showing on the weapon, stonewords anywhere in the row, two words at once, combining with a chance for something special, second verses from boss souls. Souls, stones and words are a very big thing to the owner: this should feel exciting, not like bookkeeping.
**Done means:** a clever mix beats four of the same by 15 to 30%. You can see which stones a hero wears from the game camera. Both players see it.
**Touches:** js/data/tidestones.js, js/data/stonewords.js, js/stones/*, js/souls/*, new js/fx/weaponGems.js

## 17. Mumble voices and boss clips
**Changed by the owner, Dec 22, 11:56 pm:** the boss video is parked until Steam. Leave `bossClips` off and don't work on it. The voices stay in.
**Read:** docs/research/08-things-nobody-thought-of.md, points 1 and 2 of "Build this first".
**Do:** everyone who talks gets little voice sounds made in code, a different voice per person, with its own slider and a click to skip. After a boss kill, a button saves the last 20 seconds as a video. Off on Low graphics.
**Done means:** the voices are cute and never annoying after ten lines, fights stay smooth while recording, the saved video plays on a phone.
**Touches:** js/audio.js (after job 5), new js/data/voices.js, js/bellwake/dialogue.js, js/looks/classMaster.js, new js/share/, js/game/bossFight.js (after job 6), js/menus.js (Settings, after job 3)

## 24. Two-handed weapons, held in both hands
**Why:** greatswords and warhammers hit 60% harder (`TWO_HANDED`, js/data/items.js), but the hero swings them with one hand, like any sword. A huge weapon in one hand looks weightless.
**Do:**
- In Blender, on the heroes' shared skeleton: a two-handed ready stance, a run with the weapon held in both hands, and three heavy swings (left, right, overhead) played in turn.
- In code, keep the left hand on the handle while the weapon is held in two hands, whatever its length. Where the left hand goes is one number per weapon, beside the grip.
- Pick the moves by weapon, not by class, with `twoHanded()` in js/equip.js. Bows are on that list too: leave them alone.
- Let go with the left hand smoothly for abilities that need it, then take hold again.
- The hit lands when the blade does. Damage and attack speed stay as they are.
- The friend's hero in co-op, the Bag's hero view and hero creation show the same hold.
- Dual wielding is NOT part of this job. It comes later, with the Gladiator's own swings. Keep the code open for it.

**Done means:** 9 or better standing, running and swinging, for a male and a female hero, with the Greatsword and the Warhammer. The left hand never floats off the handle, and no arm bends the wrong way. One switch in js/data/newLooks.js.
**Touches:** js/heroModel.js, js/weapons.js, js/data/grips.js, js/models.js, js/data/newLooks.js (lead), assets/models/

---

# Wave 3

## 18. Dungeon art
**Only after the owner has played the gray Keep and said yes.** Then the Keep's art room by room, all Blender, with painted walls and floors, as research 13 describes each room. One showpiece per room, a few supporting pieces, paint for the rest: more props is not better. Then Ember, then Ice. Each dungeon goes live together with its final boss.
**Done means:** every room 9 or better from the game camera, and a friend could describe each room without saying what color it is.
**Touches:** js/kit/, js/zones/, assets/models/blender/, js/data/dungeons/

## 19. Lighthouse Crab moves
A secret boss in plain sight: an old broken lighthouse with its lamp out. He has idle, walk and slam. Add a beam that sweeps the ground, a claw grab, a roll into his shell, an ultimate where he plunges the beach into darkness and only his lamp shows, a stun and a proper wake-up. Test link only until the owner picks what lights his lamp.
**Done means:** fight 9 or better, `?bossTest=lighthouseCrab`.
**Touches:** new js/boss/lighthouseCrab.js, tools/blender-kit/, js/data/bossKits.js

## 20. Shops
**Read:** docs/research/06-blacksmith-and-shopkeepers.md. Build in this order: the Gambler's screen, the blacksmith (break down, raise, wake an orange through a small trial), a light over anyone who has something new for you. Everything in the Look 1 style, opened by clicking the person.
**Done means:** a visit takes under 30 seconds and you leave stronger. On a test link until the story says when each one arrives.
**Touches:** new js/smith/, js/stones/gambler.js, js/looks/classMaster.js, js/kit/townKit.js

## 21. The game remembers what you did
**Read:** docs/research/07-choices-in-code.md. Build the memory and the way lines of dialogue check it. No points, no meter, and choices never change how strong you are. In co-op each player sees the scene for their own answer, even at the same time. Whoever finishes first waits, nobody can be hurt meanwhile, and both come back together. After it the world on screen is the host's, and each hero keeps their own answer. If that doesn't work well, show the host's scene to everyone. Use Else as the first one.
**Done means:** choose something, reload, come back later, and someone mentions it.
**Touches:** js/save.js, new js/story/, js/bellwake/dialogue.js, js/bellwake/story.js

## 22. The start island
**Only the place, not the story,** until docs/STORY_BUILD.md is finished. A new zone on a test link: the beach where you wake up, the dock with Wendell's boat, empty spots where the forge, the hut and the pavilion will stand (pieces in assets/models/blender/island/ and shore/, notes in HANDOFF.md). The boat rides the waves and stays dry. A lighthouse belongs on it. `wreck_bow` must be redone first: twice as big, taller, tilted and sunk (branch `claude/wreck-bow`).
If the story chat has finished by then, read docs/STORY_BUILD.md and build what it asks for.
**Done means:** 9.5 or better as the first place a player ever sees, walkable, nobody can fall off or get stuck.
**Touches:** new js/zones/startIsland.js, js/zoneStore.js, js/data/worldMap.js, new js/kit/shoreKit.js

## 25. Buffs and status effects you can see
**The owner, Dec 23, 10:47 am:** when you have buffs on, show what you have and what it does, at the bottom or by the name, like Diablo. And the character's look should tell it too: little flames when burning, a certain color for the moment you are poisoned, blue or a blue outline when slowed or cold.
**In the game today (checked in the code):**
- Good for the hero: War Cry, soul powers, the shield and other effects from stones and stonewords, Tidemarks that count up or wait, minion shields.
- Bad for the hero: the slow of a Frostbound elite, the slow in the Captain's flood, burning ground of a Molten elite (hurts only while you stand in it), being frozen or knocked down in some boss fights. No poison and no lasting burn on the hero yet.
- On enemies: burning and poison (Ember and Venom stones), slow, stun, freeze. Bosses shrug part of it off (js/data/bossRules.js).
**Do:**
1. **One list for everything** in new `js/data/statuses.js`: id, name, good or bad, color, icon, one plain sentence with real numbers ("You hit 30% harder"), look on the body. One small module (`js/game/statuses.js`) that every source reports to: `status.set(who, id, {seconds, stacks, from})`. Nobody draws his own icon or tint after that.
2. **The row on the screen:** small round sea glass pearls right above the hero's health bar, never over the abilities, readable at 1280 x 720. Good ones on the left with a sea green or gold rim, bad ones on the right with a red rim and a different shape, so color is not the only sign. The rim empties as time runs out, stacks as a number. Point at one: name, what it does, where it comes from, time left. It pops in with a tiny bounce and blinks softly in the last 2 seconds. More than 8: the least important ones fold into "+3".
3. **The same row, smaller,** under the boss bar and for the co-op friend.
4. **On the body,** the same for the hero, friends, enemies and bosses, bright and clear from the game camera, and gone the moment it ends:
   - **Burning:** little flames from shoulders and feet, warm rim light, a few sparks.
   - **Poisoned:** green tint that pulses softly, small bubbles rising.
   - **Slowed or cold:** blue outline and tint, frost at the feet, a little breath of cold.
   - **Frozen:** inside clear ice that breaks. **Stunned:** small stars circling the head.
   - **Shielded:** a thin glass shell. **Stronger:** a warm glow on weapon and arms. Never a full color wash that hides the hero's own colors.
   - Two at once: the rim takes the strongest one, small effects may mix. Elites and rares keep their own glow and outline, a status must look different from both.
5. **Performance:** flames, bubbles, stars and frost are drawn as one shared batch for everybody, warmed up behind the loading screen. Enemies far away get the tint only. Reduced flashes turns pulsing off.
6. **Co-op:** both players see each other's and the enemies' statuses. Tell the lead if a message changes.
7. A lasting burn and poison on the hero (`?status=burn,poison,chill,stun,shield,cry` shows any of them for testing): built, fair numbers, on a test link until the owner says yes.
**Done means:** a blind scorer names each status from a picture without help, 8 or better each, no more than 6 extra draw calls in the biggest fight. Off switch `statusLooks`.
**Touches:** js/game/hud.js, js/game/effects.js, js/elites.js, js/fx/stoneFx.js, js/stones/stoneCombat.js, js/souls/soulPowers.js, js/data/bossBars.js, css/game.css. The Redmoon Coast uses the same row (docs/ONE_WORLD.md).

## 23. Everything matches
**Read:** docs/research/10-making-it-all-match.md. Work down its list in order. One zone or screen at a time, before and after pictures side by side. If the new one isn't clearly better, keep the old one and say so.
**First: Bellwake Vale up to the level of the Redmoon Coast** (the owner asked, Dec 23, 7:58 am). Pictures side by side: docs/quality/lands/. The build lead's scores from the game camera: Redmoon city 8.7, Redmoon countryside 7.8, Applebell Green 8.5, Bellwake 7. Not a rebuild: the map, the trees, the bosses and the secrets stay. In this order, each with a switch:
1. **The ground.** Today one flat, washed-out green. Painted grass with light and dark, worn paths with edges, stones, moss, petals that lie where trees stand. Look at how `claude/new-land` paints its ground (js/land/paint.js, paving.js) and use that code instead of writing a second one, once it is on main.
2. **Light and color.** Deeper shadows, warm pools of light, so the hero and the trees stand out. Today everything is equally pale.
3. **Fewer trees in the way.** Groups with clearings between them instead of an even forest. The petal window stays.
4. **Places you remember.** One small painted square or landmark per area, like the fountain in Awning Market.
5. **The river and its banks,** bridges and road edges: no straight, hard lines.
Redmoon's weak spots, for the new land chat: the moor repeats one purple flower, the aqueduct path is plain, and it draws about three times as many triangles as Bellwake (up to 1.05 million).
**Done means:** nothing on the list under 8.5, and the town and Bellwake at 9 or better.
**Touches:** one zone at a time, never a zone another helper is in

---

## Not in this build
Character voices and the opening movie (after the story), farming, house building, the tower and the prison (the story chat writes them first), the giant behind the last door, the five rings, the living epic weapon, the advanced class forms, 3 to 4 players, controller support.

## When everything that can be done is done
1. Add one section per live job to the owner's test list, with a full clickable link for each thing: https://claude.ai/artifact/VFbaqwNcaGiVW6QMurDDJb
2. One HANDOFF.md entry: what went live, what waits on a link, scores, what was never checked (real frame rate, sounds by ear, two homes).
3. Tell the owner in a few lines: what to play first, the scores, and his open questions, one at a time.
