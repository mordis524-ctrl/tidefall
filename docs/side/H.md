# H. The demo: a first hour people want to finish, and tell a friend about
Started by the owner, Dec 24, about 0:30 am, to run through the night. **His message is the go. No plan first, no questions: he is asleep.** If something needs him, take the safest choice, write it under "For the owner" in docs/handover/side-H.md, and go on. Best on Opus 5.6, high effort.

## What he asked for
"Things to make the game awesome and better, especially the first land, seeing as that's the spot we need to release first. Anything to make it feel better and get a good enough amount of gameplay... or even getting a demo ready for some people to play. That can be co-op as well."
A new player opens one link, makes a hero, and has about an hour that is fun from the first minute, alone or with one friend. It ends on a high note and leaves them wanting more.

## How to run it
- You are the lead of this job. Up to 3 helpers at once, each with its own worktree, branch and files. Read docs/side/README.md (set up, rules; here helpers ARE allowed), then docs/TONIGHT.md ("Tonight" and "Rules for every job"), docs/ONE_WORLD.md, docs/LOOK_STANDARD.md, docs/design/bellwake-exploration.md, docs/design/bellwake-story.md, docs/research/11-stories-and-surprises.md and 15-quests-and-guilds.md. Open others only when you need them.
- Everything goes on the branch `demo`, behind one switch `demo` in js/data/newLooks.js (off), opened by `?demo`. Without it the game stays exactly as it is. Commit and push at least every 30 minutes, helper branches too. Never push `main`: when a part is finished and checked, merge main into `demo` and write one line on the board in docs/ONE_WORLD.md on YOUR branch. The build chat reads it, reviews and merges.
- Keep a wake-up message to yourself waiting at all times. **Usage will run out in the night and refreshes shortly after 4:10 am Central (his word).** So set two now: 4:20 am and 4:50 am Central, "Carry on with docs/side/H.md", besides your hourly one. The weekly limit resets at 9 am. He looks in around 5:30. Keep docs/handover/side-H.md true, so a fresh chat could carry on.
- Work in the order below. Each part has to be good by itself. Better four great parts than eight half ones.

## The parts, in this order
**1. Play the first hour as a stranger (one hour of work, before building).** New hero, every class once, with the bots and by stepping through it. Write down in docs/design/first-hour.md, minute by minute: what do I do, do I know where to go, what do I get, where is it dull, where am I lost, where do I die unfairly. This list decides the details of everything after it.

**2. Always a clear next step.** One golden thread from the first step to the end of the demo: Applebell Green, out into Bellwake Vale, the Drowned Keep, the Drowned Captain. A star on the person or place to go to, one plain line in the journal, a mark on the map. Somebody in the world explains each system when it is first needed (the owner hates lines that pop up and vanish too fast). Use the quest engine and the one talk window (js/quests/, js/quests/talk.js); Bellwake's small talk box at the bottom left is replaced by it. Explorers may ignore the thread.

**3. Bellwake Vale: things to FIND.** The owner: "I don't want beautiful open lands with nothing to do in them." He feels Bellwake is small and its many little events mean nothing. So:
- Ten to twelve discoveries that are each a small moment of their own, no two alike, none marked on the map until found: something hidden behind the waterfall, a door in a tree, a sunken bell you can ring, a view with a reward at the top, a thing that only happens if you wait, a trail that leads somewhere. Each gives something real (a Tidestone, a look, a pet egg, a story), none needs "stand in the circle" or "kill ten".
- One short cave of its own, about five minutes, that starts narrow and opens up into something that makes you stop. NOT Glimmergut's cave (js branch job13-cave): that one is being planned much bigger. Don't use him or his crystals.
- Height. The wow he is after is Xenoblade's: lots of up and down. Redmoon has real heights (docs/NEWLAND.md, "How real heights work", js/land/). Find out whether one new high place at the edge of the Vale can use it, with the whole Vale below you. Two hours at most to find out. If it doesn't fit, build the view with what Bellwake can do.
- You should see Brasscap or Mistralune from far away and wonder whether you dare (their new blows are live).
- Remove or merge the small events that mean nothing, only in the demo.

**4. Fights that build up.** He likes about 40 enemies at once if it runs smoothly and has a mix of near, far and hard-to-kill ones, "like Diablo but more Path of Exile". But the first rooms stay small and it grows with the player; no horde room in every dungeon (boring, expected), a surprise one now and then; hordes must not level players faster. No system that lets only a few enemies attack at a time. Normal enemies keep the quick poof. Measure speed with tools/speed/hitches.mjs and F8: programs 0, and a medium gaming laptop must hold it.

**5. Three short stories with a choice that comes back.** In Applebell and the Vale, 5 to 10 minutes each, warm, a little funny, one of them sad. People who want something human, a decision without a right answer, and someone who mentions it later (js/story/facts.js). Two of them bring people to town who open a system: the Stonecutter, and Merry Copperluck with her weapon spin (their windows are finished: `new=shops`). Never fetch or kill quests. **No main-story secrets, nothing about why Old Wendell or the blue butterfly are where they are, no "ferry", no gods explained, nothing from Redmoon.** Run tools/check-lines.mjs. Voices: the mumble voices, no recordings.

**6. The end of the demo.** After the Captain: his treasure, then a beautiful closing page in the look of the game (Glass Tide): your hero, the time you took, your hardest hit, what you found and how much is still hidden, "To be continued", and a button to keep exploring. Doors and boats that lead out of the demo say so in one friendly line.

**7. With a friend.** Two players, any of the five classes, from the town or straight from a code: the Vale's fights and discoveries, the Drowned Keep to the Captain and the closing page. Each gets their own loot. If the Vale is too much for one night, make the Keep perfect for two and leave the Vale for one player, and say so. `COOP.build` 20 or higher. Checks: tools/coop/rules.mjs, looks.mjs, run.mjs with lag and jitter, somebody leaving and coming back.

**8. Little things that make it feel better,** whatever is left of the night, from your own list in part 1: sounds that are missing, a pause that is too long, a reward that feels small, a class that is no fun at level 2.

## In the demo these are on
`abilityUnlocks` (one ability at the start, the ultimate at level 4, before the Captain) and `heroMark`. He hasn't tried either yet, so only in the demo.

## Not yours
- The build chat works tonight on: css/, index.html, js/menus.js, js/game/hud.js, loading screen and full screen (branch n1-screen), The Hush, The Unfinished, the Lighthouse Crab, the hero mark. Small tagged lines there only if you must (`DEMO:`).
- Another chat works on test/meshy-boss, another on Redmoon's script. Leave js/data/quests/redmoon, js/data/land and the Redmoon story alone. No multiplayer in Redmoon.
- No art for the gray dungeon maps (`&map=new`): the demo uses today's Drowned Keep. The Tollkeeper, Vesperlock and the new bosses stay out of it. **Nothing may hint at Vesperlock.**
- Pet battles are paused. Nothing from research documents 16 to 18.
- Never remove a look or a feature from the normal game. Don't touch the Warrior's spin.
- No paid services. No passwords or keys in the repo. The game's password stays on.
- Nothing copied from another game: names, people, plots, shapes, layouts are our own.

## Quality
Main things 8 or more from a blind scorer (a helper who hasn't seen the work, pictures only), aim for 9. Two tries, then write down what is weak. Bots and pictures show whether it works, not whether it is fun: say so honestly.

## In the morning
1. docs/handover/side-H.md: what is done, scores, what is weak, how to start the demo.
2. docs/design/first-hour.md gets a last page, "What an early release still needs": honest, short, in order of importance: hours of play today, measured, and what would make it worth about ten dollars. No promises. He wants to go through it together.
3. A short message to him: what he can play, how long it lasts, the scores, the one or two questions that matter. No screenshots. One link to the demo is fine: he asked for it.
