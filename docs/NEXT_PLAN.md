# Next plan

## THE GAME NOW (the owner, Dec 25, evening). This wins over every older line on this page and in the other plans
**The pause is over. The camera goes behind the hero.** He tried it and exploring feels "a million times better".
- **Tidefall is no longer a Diablo-style game.** Closest: Xenoblade Chronicles, with faster fights. Also Kingdoms of Amalur and Wukong. Don't plan from, compare with, or research Diablo-type games for it. Faster than Dark Souls, more RPG than Wukong.
- **First the game has to feel right, then everything else.** Order: hero and fights, the look from the new camera, the dungeons, then story, then new lands.
- **Fights:** a 3-hit attack, no heavy attack, dodge, 4 abilities. PlayStation controller first. Buttons and state: docs/OPEN_CAMERA.md.
- **Falling is real** inside a land. Nobody can fall off the outer edge of the world.
- **Dungeons are fixed.** No shuffled rooms anywhere. Each one is simply what it is, with secrets and hidden places that reward exploring.
- **Every open land needs its own wow moment** and more than one level of height. Some lands get a giant far too strong for you that walks through.
- **Weapons:** high fantasy, never like a Saturday cartoon. Early ones are simpler but never plain, and the really cool ones mostly come from bosses.
- **Black outline (Dec 25, 11 pm):** bright big bosses lose it from the new camera, small enemies keep a thin line. The lands never had one.
- **Classes, the skill screen and souls are being rethought.** Build nothing on the old skill tree. Details are in his private story document.
- **Bellwake and Applebell Green** both get a big rework later. Don't polish them for the old camera.
- **Later, he asked for it himself:** go through all special events in all lands with him, what each is for, how you finish it, and which ones to cut. The crab wedding stays for sure, with a better gift. Money has no use yet.
- docs/TONIGHT.md is the build list of Dec 22 to 24, for the old camera. Take nothing from it without asking.

## TO DO LATER (the owner's list, started Dec 27, 8:14 pm)
He asks for these himself ("my to-do later list", "the demo prompt", "the building kit prompt"). Don't start any of them before that. When he asks, give him the whole prompt, ready to paste. Goal until then: a really good demo out of the first island, Halfstorm.

**The Class Master is out (the owner, Dec 29, 2:04 pm).** He only stands in the old town, Applebell Green, not in the demo. Take him out of the code in the big cleanup pass of old builds, not before: js/looks/classMaster.js, `classMaster` in js/zones/applebellGreen.js, and what hangs on him (class branch at 20, evolution at 40, the first clue of the legendary weapons). Look first who else uses those. He may come back if something new needs him.

**1. The demo as its own separate copy.** When Halfstorm is ready. Order: finish the island, make the demo copy, lock the full game, send out the demo link. Why a copy: the paid GitHub plan hides the files, not the web page, and whoever is in can change the zone in the link.
```
Tidefall, repo mordis524-ctrl/tidefall. I want a demo of Halfstorm as its own separate copy with its own link. Only that island and what it needs should be in it, so changing the link can't open another zone. Put red "Under Construction" barriers with solid walls at every way out, with a short message that this is the end of the demo. Turn off boats, portals and map travel to other places. Also plan how to lock the full game with a real login, because the $4 GitHub plan only hides the code, not the web page. Follow the keys and passwords rules in AGENTS.md. Give me the plan and the best model and effort level, then wait for my go.
```

**2. A building kit for big buildings one walks into,** like town halls. For a later island, not for Halfstorm or the Dandledown (his words). Each important building also gets one or two special pieces nobody else has.
```
Tidefall, repo mordis524-ctrl/tidefall. I want a building kit for big buildings you can walk into, like town halls. Every piece is separate and recolorable, and a builder puts them together from a floor plan. It also needs a camera rule for upstairs and balconies. Look at the loose walls, the village homes kit and the furniture kit first, so nothing gets made twice. Give me the plan, the list of pieces, and the best model and effort level, then wait for my go.
```

**3. Play notes, so he can see how people play.** For the wider release demo (beyond his small Discord group), NOT for the first demo (his words, Dec 28, 8:31 pm: "eventually yes, but for now no"). Until then he can watch friends over Discord screen share. Goes in after item 1, the separate demo copy. Not planned: replays or watching live inside the game.
```
Tidefall, repo mordis524-ctrl/tidefall. I want play notes in the wider release demo, so I can see how people play without being there. Record where players die, where they quit, how long they play, and which quests they start and finish. Save the notes to a small online place, and give me a simple private page where I can read them. Don't record names or personal details. Put one line on the title screen that tells players the demo records how they play. If the notes can't be saved, the game must play on as normal. Follow the keys and passwords rules in AGENTS.md. Give me the plan, any cost, and the best model and effort level, then wait for my go.
```
**4. The Pluckpocket, a new creature (the owner, Jan 1, 2027: "put this on the future list").** A mouse robber in a purple coat on a stag beetle whose pincers are a harp. His own sketch. The picture is final, there is no 3D model yet. Name, place and fight are Claude's plan, shown to him on Jan 1, not confirmed yet. Pictures: branch `originals`, creatures/pluckpocket/ (`picture.png` without antennae is the one for Meshy).
```
Tidefall, repo mordis524-ctrl/tidefall. Put the Pluckpocket in the game: a mouse robber in a purple coat who rides a stag beetle whose pincers are a harp. It's a regular enemy, not a boss. The pictures are on the branch originals, in creatures/pluckpocket/. Use the tidefall-creature-import skill. First give me the plan, the best model and effort level, and how many Meshy credits I have, then wait for my go.

THE MODEL: make it in Meshy from picture.png with my usual settings (smart topology, triangles, 30,000, texture on, 20 credits). About 1.5 meters long. You do the rigging in Blender, with the mouse and the beetle moving separately, so he plucks while the beetle walks. Check that all six legs are there, because one is hidden in the picture. Replace the strings with clean glowing gold ones that shake when plucked. Add two slim curved teal antennae (see picture_with_antenna.png) and swirly wings under the shell that open and close. Shrink it so the game stays fast.

WHO HE IS: a robber. He plays travelers a song nobody asked for, then makes them pay. Suggested place: the Dandledown, about level 12, by the bridges over the brook.

THE FIGHT: each pluck sends out a glowing note that curves toward the player. A big strum sends a wave straight ahead that you jump or sidestep (not a ring, the Blowball already has one). When he is nearly beaten he plays his last song: the wings open and hum, notes fall in a rhythm, and you dodge to the beat. Dodge the whole song and a string snaps. He stops to fix it, and that is your chance to hit him.

Turn him on when he is finished and give me one link that starts right in front of him.
```
- **Danger marks that fit the boss, after the demo (the owner, Dec 29, 4:38 pm).** Instead of a plain red spot, a sign of whoever is attacking: for the Captain a pirate skull on the floor. Claude's advice: the sign goes inside the mark, its true edge and the orange red stay, so that one still sees exactly where it hurts. One picture per boss in his data, drawn by `createMarks` (js/fx/giantFx.js). **Every boss gets one of his own (the owner, 4:41 pm),** the way each has his own title card and health bar.
- **Safe zones that can be turned off (the owner, Dec 29, 4:38 pm).** They stay on for now, because attacks come quickly and are hard to see without them. Later maybe a setting or tied to the mode one plays (off in Hard). Not decided which.

## START HERE (updated 2026-12-24, evening; read THE GAME NOW above first)
**Decided by the owner, Dec 24 (evening), newest first. These win over anything older below.**
- **Later, one talk (his wish, Dec 31, 7:14 pm): go through every fight and every secret on the islands with him, one after the other, and ask whether he likes each.** Not started.
- **Goal: Chapter 1 ready for testers.** Mechanics first. Story and cutscenes come last.
- **Players should not reach level 20 in Chapter 1.** The level 20 classes get a deep dive of their own later.
- **Bellwake grows by attaching new lands,** one at a time, each about the size of the Redmoon Coast.
- **Special bosses get symbols** that tell players when to come back.
- **The castle gets only its gate and its guardian for now.** The inside comes later. The guardian is beatable but brutal.
- **The first new land** (being built, branch `tonight/new-land`, notes in docs/BLOOMLAND.md): one narrow pass from Bellwake is the only way in. Real hills, bright and whimsical, enemies about level 10 to 18, creatures of its own, two bosses you see from far away (about 17, and about 34: far too strong). Only the entrance of a huge crystal cavern. One high hill stays clear for a giant windmill, which comes in a few days. No story yet, and all names are working names.
- **Cutscenes (Dec 24, 6:30 pm; plan only, nothing to build yet, it comes after the demo):**
  - **Story scenes play live in the game,** the same way the boss entrances do. He is very happy with that quality.
  - **Scenes are seen through the hero's eyes, and the hero is not shown.** This is the default for everything.
  - **Never show the hero in a movie** (anything filmed or rendered ahead of time). This one is firm.
  - **Not decided: whether a live scene may ever show the hero.** Maybe never, because later hero looks get wilder and may not fit the scene. If one scene really needs it, try a stand-in that the game swaps for the player's own hero (class, hair, colors), and check it with all five classes. Ask him first.
  - **No Blender cutscenes for now** (Dec 24, 6:35 pm). They take too much time and usage, and polishing the game comes first. Maybe later, only if it is really needed: one at the end of each big story, no more. This replaces the earlier "2 or 3 big movies". A team fight may never happen.
  - **A trailer is separate.** If one gets posted online someday, he is willing to spend a full day of rendering to make it perfect. Not now.
  - Research, times and costs: docs/research/19-story-cutscenes.md on branch `claude/research-cutscenes`. Its suggestion to show the hero in live scenes is not approved.
- Three chats build tonight: the jobs are on the message board in docs/ONE_WORLD.md.
- **How long Chapter 1 is (Dec 24, 10 pm):** about 20 hours with the side quests. The biggest gap is levels 6 to 20: that is where new things to do are needed first.
- **Later, giant creatures:** so big and strange that they scare you at first (nothing you would dare to touch), and that you come back to much stronger, to farm them for special drops. Plan only, nothing to build yet.
- **Later, a mark for endgame bosses:** a glitching black skull and "Lv ??" instead of a number. Only for bosses the owner picks by hand, never worked out by the game. Plan only, nothing to build yet.
- **Built, on main, all switched off until he has played them** (notes in docs/handover/companion.md): the blue butterfly travels with the hero and warns once about a boss who is far too strong (`butterflyFriend`), the last stretch of road to Orren (part of `duskGuardian`), the stories of the big bosses after the first win (`bossStories`), and creatures who never attack first (`wanderers`).
- **Ideas he wants kept (Dec 24, 11 pm; not now):**
  - **A buff that makes the hero grow huge,** like Avatar in World of Warcraft: for a little while he is giant and amazing. Claude's suggestion: a Gladiator ultimate that hits harder and shakes the ground. The drawing is there already (`b.scale` in js/fx/heroMark.js).
  - **Mistralune's laser:** a beam out of the moon in her antlers hits the ground and sweeps slowly in a half moon in front of her, so there is no red outline to learn by heart. Claude's suggestion: the moon glows first, as a fair warning.
  - **The blue butterfly as the guide:** a button (his idea: 3) and it shows the way to the next step. In the story you get it when you first meet it; everywhere else you already have it. The yellow trail is gone for good.
  - Cursors to unlock: left out for now (a controller has none).

## START HERE, older (2026-12-22, night)
**The big build is planned: docs/TONIGHT.md.** 23 jobs in three waves, with what "done" means, the files each one touches and the questions still open. Anyone building works from that page. This page keeps the decisions.

**Next step: one planning chat.** The owner is closing his other chats. In the new one he talks everything through with Claude, then the two of them decide what can really be built and in what order. No building in that chat until he says go.
Read first: this section, the top three entries of HANDOFF.md, and the owner's story document: (private, he gives you the link; it never stands in this public repo)

**Decided Dec 22 (night): the island and the boat**
- An island is the main hub of the whole game. You wash up there. It starts almost empty, and story quests every player finishes add its people and places. No upgrade can be missed.
- There is ONE boat, with one boatman, Old Wendell. It replaces the town teleporter and is the only way off the island.
- **Never say "ferry" or "ferryman" to players.** Say "boat", "Wendell's boat" or "boatman". File names like `wendell_ferry.glb` can stay: players don't see them.
  - Two places in the game say it today: the place name Petal Ferry (js/zones/bellwake.js) and the find "The ferryman's back pay" (js/data/valeFinds.js). New names are picked: Petal Landing and "The toll keeper's back pay".
- Applebell Green, the town built now, moves into one of the open lands and becomes a town you discover. Which land is not decided.
- The boat, dock, beach props and sea creatures are made and reviewed (scores and fixes: "shore kit" entry in HANDOFF.md). Nothing is placed yet.

**More from the same night (owner and Claude, a second chat)**
- **Decided:** the order people arrive on the island is left open on purpose. It gets settled in the story and progression deep dive, with leveling speed and timing. Possible arrivals he named: a blacksmith, the Stonecutter, the Class Master.
- **His ideas for Applebell Green** (scores are Claude's):
  - You find it out in the world and walk in, like a town in Final Fantasy, and it is one of the first towns players explore (9.5).
  - A quest there teaches you to grow plants, and after it you can take plants back and grow your own (9). A garden design already exists: docs/design/farm.md.
  - A quest there teaches you to raise pets and gives you your first pet, instead of a boss dropping it (9.5). Today eggs drop from bosses: js/data/eggDrops.js.
- **Claude's suggestions, not decided:**
  - Put Applebell in Bellwake Vale, the boat's first stop.
  - Keep everything players use all the time on the island, and make Applebell about learning and quests.
  - Arrival order: Stonecutter after the first Bellwake quest, blacksmith after the Drowned Keep (freed when the Captain falls). **The Class Master is out of the game (the owner, Dec 29), don't plan with him any more.** Each one must arrive before players need them.
  - Side quests can add looks to the island (flowers, lanterns, a statue, animals), never power.
  - Super rare pets like the Raven still come from hard bosses.
  - Co-op: visitors see the host's island, and their own stays as it was.
  - Build order: island, dock and boat, then the pet quest, then growing plants.
- **Next job for ChatGPT, if the owner wants one** (new branch from main, new files only): fix the four shore pieces under 9 (net rack 8.8, driftwood arch 8.8, garden turtle's blossom tree 8.8, lantern jelly 8.6) and make a straight dock piece with one open side for boarding.

**Items and looks (Dec 22, late night, owner and Claude, the building chat)**
- **Decided:**
  - Color order: white, blue, yellow, orange, then purple (epic) on top. In code: common, magic, rare/epic, legendary, named.
  - Our own affixes, by color: white 0, blue 1, yellow 2, orange 3. The items get reworked, after a deep dive on items.
  - White, blue and yellow may share looks. Orange and purple never share a look with anything.
  - Purple is one epic weapon per class, for that class only. It should be among the best looking and strongest things in the game, and it grows over the game (2.0, 3.0 and so on).
  - The five purples made so far (Bellringer, Cometwick, The Wink Between, Pocket Parade, Last Watch) become the first oranges. New epics get built from scratch.
- **His ideas, not decided:**
  - The epic is a living weapon with a soul: it talks, you take care of it, and it takes the shape that suits your class, so everyone can do the same quest. This would replace "each class has its own secret quest" (story document and docs/EPIC_ITEMS.md).
  - A blacksmith who unlocks an orange's true power, a strong and unique ability. Maybe later you can pull that ability off and put it on a skill or another weapon.
  - Menu looks players unlock and choose, maybe one per level. For the full release, not now. The first look is picked: Look 1, Floating Glass Tide.
- **Claude's suggestions, not decided:**
  - Name for our affixes: Tidemarks. They change how you fight ("every third hit sends out a wave"), because Tidestones already give stats.
  - The living weapon was your own plain weapon. It drowned with you and woke when you did. Five steps, 1.0 to 5.0, one per chapter; a hard trial could give 1.5. Reward care, never punish time away. It needs its own personality, nothing like One Piece's.
  - Each chapter's oranges beat the epic until it grows again, so oranges stay worth finding. Only five epic models for Chapter 1.
  - Pulling a power off an orange destroys the orange. Powers go on weapons, not skills, because the story rings already change skills. Never on an epic.
- **To fix with the item rework:** every dungeon boss drops Last Watch every time, for every class (`bossLoot`, js/stones/weaponDrops.js). Ask him how rare it should be.

**Planning tonight's big job (Dec 22, from 8:15 pm, running list)**
- **Decided:** Look 1, Floating Glass Tide, for the health bar and the Bag. The big curve goes, on the hero's health bar and on the boss's. Claude's plan for that: nearly straight bars that keep the living water.
- **Must be true of the build:** the samples show 9 weapons and the real Bag holds 20, so all 20 have to fit without crowding.
- **Decided:** each major boss gets his own health bar look, tonight, right after the main health bar and Bag. Ice Caverns: a slab of ice that cracks, with chunks breaking off. Ember Depths: glowing hot metal that cools to black iron. Drowned Keep: sea water in a brass ship's tube that drains out. (These now go to the new final bosses, see below.) Same size, place and phase marks for all of them. World bosses and the rest share the normal Look 1 bar. Later bosses get theirs with their fights.
- **Decided:** the title screen is a full rebuild at the game's new look, not a touch-up. Night sky, the castle, lighthouse and cliffs remade in Blender, everything matching the pink blossom tree, no box around the menu, the logo big in the sky.
- **Decided:** Old Wendell is on the title screen: a tiny boat far out on the water, one warm lantern, his back to us, fishing and never catching anything. The blue butterfly stays on the far side of the screen from him. Never put a name or label on him.
- **Decided:** the story and progression deep dive happens in its own chat, before the big build starts. That chat writes in the story document and in its own file, docs/STORY_BUILD.md, never in this file.
- **Decided:** every starting hero gets into the game before the later class forms. All five now have a body. The Warrior and Summoner are in the game. The Mage, Rogue and Ranger arrived Dec 22 on the branch `claude/new-heroes` (assets/models/incoming/heroes/, not rigged, read the README there). They go on the heroes' shared skeleton so they get every move the others have. Rigging them is a wave 1 job. The Blender Comet Mage is retired once the new Mage is in.
- **Decided:** towns share four or five townspeople, mixed with new colors and small extras. People with a job (blacksmith, Stonecutter, Class Master) have one model each and look the same in every town, like Diablo. Prompts for all of them were written Dec 22.
- **ChatGPT's job, written, waiting for the owner to start it:** docs/CHATGPT_JOB.md (the island kit in Blender, new files only). **Out of date since Dec 26:** ChatGPT gets sheets without this repo now (docs/SCULPT_HOUSE.md).
- **Decided:** Petal Ferry becomes **Petal Landing**, and "The ferryman's back pay" becomes **"The toll keeper's back pay"**. Both go in with the big build (js/zones/bellwake.js, js/data/valeFinds.js, plus a search for any other "ferry" a player can read).
- **Decided:** every land has at least one cave. A very big land can have several. Caves and dungeons must feel different from each other: test players kept asking if they were all the same.
- **Glimmergut's home:** the main cave of Bellwake Vale, a short crystal cave ending in his room (Claude's pick, 9.5; waiting for a clear yes). If the cave is under 9, he stays on a test link.
- **Wanted, from the owner's list (Dec 22, 8:49 pm):** boss entrances with a signature move or scream and his name in his own style; boss attacks that look and sound more devastating, and bosses that are really hard; ultimates that look amazing; open-world enemies already standing there, built behind the zone title; something better than trees shrinking near the hero; a graphics overhaul so everything matches the new look; an opening video; a pick-a-character screen; character voices last.
- **Research chat:** docs/DEEP_DIVE.md (ten topics, writes only in docs/research/). Topics 1 to 4 help tonight's build.
- **Decided: one boss door for the whole game, and one of them is alive.** Every major boss room has the same door, and its look is Vesperlock when he is shut. Small touches from the zone (frost, soot, seaweed) are fine, the shape never changes.
  - The door opening and the boss's entrance are ONE connected scene: hands on the door, it swings open, straight into the boss doing his one act, then his name. The boss room loads behind the door.
  - Claude's timing: about 2 s of door plus 4.5 s of boss the first time. After that about 1 s plus 1.5 s. Any key skips. Entrances for the three dungeon bosses: docs/research/02-bosses.md.
  - The door scene always starts the same way, so players stop thinking about it. At Vesperlock's door it starts the same, then the keyhole opens like an eye.
  - Vesperlock is met much later, when players are strong. After he is beaten his door still stands, and something worse is behind it: he wasn't locked out, he was holding it in. Who that is gets decided with the story.
  - Claude's suggestion: the three pairs of small brass footprints in docs/ideas/hidden-boss.md stay as the only clue that his door is different.
- **Decided:** the dungeons get built right, not cheap. Rebuilding them from the ground up is fine. One big rule each (docs/research/04-dungeons-and-lands.md: the tide, the hunt, the rising lava, the dark), plus the full dungeon plans from research topic 13. Keep the lava slow, so nobody feels rushed.
- **Decided:** the Drowned Captain, Ice Giant and Forge Tyrant become halfway mini-bosses, and each dungeon gets a new, frightening final boss. The owner loves all three below. He makes the bodies and weapons with Meshy's AI agent as very high quality models (no rig, no fire, no cape, weapon separate). Claude shrinks and repaints them, rigs them, and adds the moves, the capes in Blender and the live fire. The special look must fit the world: dark shapes with bright, saturated glow.
  - Drowned Keep: a giant drowned knight with a cracked ship's bell for a head. His weapon is the bell's own clapper. When he hits his bell with it, the tide rises. Players hear that bell all through the dungeon.
  - Ice Caverns: a tall, silent huntress of black ice. The Ice Giant who hunted you bursts in behind you, and she cuts him down with one swing.
  - Ember Depths: the thing the Forge Tyrant was forging. Empty black armor with a burning greatsword and a burning cape.
  - The three special health bars (sea water, ice, hot metal) go to the final bosses. Mini-bosses use the normal bar and a short entrance. The full door scene is for final bosses.
  - **Names, decided:** The Tollkeeper (Drowned Keep), The Hush (Ice Caverns), The Unfinished (Ember Depths).
  - Until a model arrives, build his moves, room and door scene with a plain stand-in on a test link. Nothing goes live with a stand-in.
- **Decided: three difficulties.** Scores are for a good player at the right level, first time.
  - **Story** (never called easy): for people who are here for the story. Final bosses usually fall on the first try. Same story, same places.
  - **Normal:** Souls-style. 3 to 6 tries, a fight of 2 to 3 minutes, two or three big mistakes and you're dead.
  - **Hard:** brutal, 10 tries or more.
  - Dying restarts you right at the boss door, quickly.
  - After about 50 hours, great gear and a smart build may crush even Hard. That is a goal, not a bug.
  - Claude's suggestions, not decided: change difficulty any time in town, keep the best cosmetics for Hard, and never lock story behind Hard.
  - Today the game has Normal and Hard per zone (js/data/scaling.js). Story is new.
- **The Tollkeeper's 3D model is here** (Dec 22, Claude 9.7): branch `claude/final-bosses`, assets/models/incoming/bosses/, read the README there. The Hush's body is here too (Claude 9.6), same branch. Her glaive is here (9.5). **The Unfinished's body arrived Dec 22, 10:47 pm** (Claude 9.5): His greatsword arrived at 11:03 pm. Lighter copies are on `claude/final-bosses` with the others, so all three final bosses and their weapons are here. His legs and waist are slim, so bulk him up.
- **Decided: sound.** The owner is upgrading ElevenLabs for sure.
  - In the big build: the game learns to play recorded sound files, and bosses and ultimates get real sound effects, made together with the moves so the timing fits. Every sound keeps its code version as a backup, so nothing waits on this.
  - Later, in its own build: character voices, story lines and cutscene sound, once the story is written.
- **Decided: items** (numbers and code steps: docs/research/05-items-and-affixes.md).
  - Our affixes are called **Tidemarks**. Only ones you can see or hear in a fight, never small stat bumps.
  - An orange has one special power that never changes, plus two random Tidemarks.
  - Last Watch keeps its quality but becomes a rare drop: 4% per boss that can drop it, certain by the 25th. It must stop dropping from every boss.
  - **Every boss has its own loot table**, Diablo style, so players can farm the boss who has what they want.
  - Tidemarks must feel awesome without making the game too easy. Each one is worth about 8% power, and the flat damage gap between colors shrinks.
  - Claude's suggestions, not decided: the boss door shows what he can drop. Last Watch and Bellringer belong to The Tollkeeper (Last Watch is the Drowned Keep's own guard sword).
- **Balance goal, in his words:** people like winning, but they also want to feel they earned it.
- **Idea, later:** a boss far bigger than you expect to fight, so big you only see parts of him at once (Claude 9.5). Claude's suggestion: he is what Vesperlock was holding in. The door opens, and one giant eye fills it (10).
- **Decided: add little mumble voices for people who talk** (docs/research/08-things-nobody-thought-of.md), unless he says no. The boss video button that was here is parked, see the research review list below.
- **Decided: the owner never has to keep model files himself.** Every model he sends goes, untouched, on the GitHub branch `originals` first (read its README: never merge it, never load it in the game). Then a lighter copy is made for the game. GitHub takes files up to 100 MB. If one is bigger, make a slightly lighter copy, save that, and tell him.
- **Idea, not decided:** the Class Master shows the next forms as dark silhouettes until the player reaches that level (Claude: 8.5).
- **Voices:** the owner asked if most of the game could be voiced. It can. Nothing is decided, and final recording still comes near the end. NPCs can't say the hero's name out loud, because players make up their own.
- **Decided:** the job is massive on purpose and everything on the list goes in. It can run through the night and all of Dec 23. The owner has plenty of usage (jobs ran for hours on Opus 5.6 high without getting close to the limit), so don't cut or shrink jobs to save it. He checks his phone often and can answer questions or approve things: ask in the chat, keep building something else while waiting.
- **Order:** only by what needs what, and so that no two helpers edit the same files. Three waves, 4 helpers at once:
  1. Health bar and Bag (Look 1), the night title screen, zone titles, boss entrances and heavier boss attacks. The two renames go in here.
  2. Boss health bars, Glimmergut's cave and fight, Vesperlock's fight, ultimates, trees that fade around the hero, open-world enemies already standing there, the new heroes as their models arrive.
  3. As the research and story chats finish: Lighthouse Crab moves, painted Keep walls and floors, items and affixes, shopkeepers, choices, the start island, then the graphics overhaul zone by zone.

**Going over the research together (Dec 22, from 9:56 pm, running list; owner and Claude, the research review chat)**
- **Decided: every dungeon is one fixed map with changing contents** (research topic 13). The map, landmark, shortcuts, secrets and boss places never change. Enemies, elites, chests and rare events do. His reason: you know where you're going, but not what will be there.
  - Claude's suggestions, not decided: Drowned Keep first, in plain grey, and the owner plays it before any art. Keep the shuffled-room system for the tower.
  - Checked online: the Diablo 4 beta kept the same layouts on repeat runs, and players still found its dungeons samey. So a fixed map is not enough by itself. Rooms must be really different, and the changes easy to notice.
- **Decided: rare events get a huge on-screen callout**, with the punch of a fighting game's finishing call, in our own letters and sound: Rare Event, Ultra Rare Event, Legendary Rare Event. This replaces "never announce it" in research topic 11.
  - Claude's suggestions, not decided: each level is bigger and louder, common events stay quiet, and a few secrets (like the blue butterfly) stay silent.
  - **Decided (Dec 23, 12:26 am), after he saw it in the game: the words only, and no slowdown at all.** Same big, bright letters, in the upper part of the screen, away from the hero. No dark screen, no light rays, nothing covering the fight. This replaces the slow motion decided at 11:52 pm: players took it for lag. For job 8: js/strange/callout.js (`dim`, `rays`, `band`, `slowMotion`), css/callout.css.
- **Decided: the new tree, lantern and planter go live** (research topic 10).
  - Claude's suggestions, not decided: one polish pass on the tree (8.5 now), old ones kept behind a switch. Check the wider crowns at paths and the Class Master, and the speed on the owner's PC.
- **Decided: try the petal window** (research topic 3). Trees never shrink again. The petals around a covered hero disappear softly and the rest of the tree stays. He judges the size and the feel in the game, running and fighting in a forest.
  - **Decided (Dec 23, 12:26 am): turn it on** (`petalWindow`). He tried it and it feels good. Bare branches still show in the gap: polish that later.
- **Decided, hard rule: no boss or world boss is ever placed in a tree area.** If a player drags one into the trees, that's on the player.
  - Found in the code: trees keep 10 m from each Bellwake giant's home (js/bellwake/vale.js), but the giants patrol up to 7 m from home and their biggest ring reaches 10 m. Claude's suggestion: 18 m clear.
- **His concern: enemies attacking from off screen, when you can't tell where it comes from.** Claude's suggestion, not decided: no enemy may start an attack while it is off the screen of the hero it is aiming at, and anything dangerous coming from off screen shows a mark on that edge of the screen with a sound from that side.
- **Decided: balance the Tidestones, no gift** (research topic 12). Nobody has these builds yet, so just set the numbers right: Venom and Ember down, Fury up, and extra copies of the same stone count for less.
- **Decided: bosses get resistance.** They must not get shredded the way elites and rares do, and a build that shreds a mini-boss shouldn't automatically shred the final boss. Never so much that they can't be killed.
- **Decided: bosses scale to the player's level in their own way, apart from the zone.** The zone scales slightly, so you can still crush it if you want.
- **Goal, in his words:** with a good build, good research and good gear you can "curb stomp the whole entire game", and that's what people love about these games.
  - Today (js/data/scaling.js, BOSS_OVER): dungeon bosses get +6% health and +2% damage per level the hero is over them, and it stops at 10 levels. Burn and poison hit bosses at full strength (js/stones/stoneCombat.js).
  - Claude's suggestions, not decided: elites and rares no resistance, mini-bosses a little (about 15%), final bosses more (about 30%). Each boss also resists one kind of damage more and is weak to another, so learning him pays off. Never immune. Scale to level only, never to gear. Count resistance and extra health together, so bosses don't turn into sponges.
- **Decided: a mini-boss fight lasts 60 to 90 seconds on Normal** for a good player at the right level (final bosses stay at 2 to 3 minutes). Not by adding health alone: it comes with his heavier attacks and attack strings.
- **Decided, his idea: in co-op, each player sees the scene for their own answer.** Two friends can watch two different cutscenes at the same time. After it, the world on screen is the host's, and each hero keeps their own answer for their own world. This replaces "the host's answer happens on screen" in research topic 7.
  - If it turns out not to work well, the fallback is the host's scene for everyone, with each hero still keeping their own answer.
  - Claude's suggestions, not decided: whoever finishes first waits for the other, then both come back together. Nobody can be hurt during the scenes. A short line on the way back says what the host's world looks like. If a choice leads to a fight or to a different place, the host's answer decides that part.
- **Decided: heavy hits and ultimates interrupt normal enemies** (research topic 1, "every hit answers back"). A well-timed heavy hit stops a normal enemy's attack. Elites, rares, mini-bosses and bosses keep swinging. Light and medium hits only flash and lean, they never interrupt.
  - Found in the code: a stun already stops an enemy's attack and cancels an archer's aim (js/game/enemyUpdate.js), so this can be a very short stun on heavy hits.
  - Claude's suggestion, not decided: one enemy can't be interrupted again for about 2 seconds, so nobody gets locked down forever.
- **Decided, to try: the Rogue's Nightfall ends where the player chooses.** She stays put, unless the player presses the ultimate again during the last flash: then she appears behind the last enemy she cut. Never into lava or off the floor. He judges the feel in the game.
- **Decided: The Unfinished's sword is the Meshy design** (long blade, half polished black and half raw gray iron, straight glowing crack, horned guard; Claude 9.3). Flow's version was too cartoonish. The model is here. Widen the blade about 20% in Blender.
- **His ideas, not decided** (Dec 22, 10:56 pm):
  - **Decided:** heroes hold and swing two-handed weapons with both hands. It is job 24 in docs/TONIGHT.md. Dual wielding comes later.
  - A perk system like Fallout's. Claude's suggestion: perks change the world, talking and exploring, not damage (9; as one more damage system 6).
  - "Soul words": certain souls worn together make something new, their own way, not like stonewords. Claude's suggestion (9): the five small souls on the altar form a "chorus". The boss soul keeps its "second verse" (research topic 12).
- **Decided: on Hard, every boss gets one extra move that Normal never shows,** on top of bigger numbers.
  - Claude's suggestions, not decided: build it last, after the boss is fun on Normal, and make it from moves he already has (two joined together, or one with a new twist). More damage before more health. Smarter choices on Hard: fewer repeats, and picking the move that fits where you stand.
  - **His ideas, not decided:** on Hard, enemies drink potions and dodge. Claude: not for everyone (5), because healing undoes your work and dodging wastes your ultimate. As one boss's own trick it is great: the Drowned Captain stops to drink from a bottle, and enough damage in time breaks it (9.5). The Hush sidesteps now and then, and is open right after (9).
- **Decided: Normal first. Hard waits** until the regular game is done and friends have tried it. Nobody is getting a release yet, people just try it. This moves the Hard and extra-move work out of the big build. Story difficulty waits with it (Claude's reading, unless he says otherwise). Today's simple Hard switch stays in the game as it is.
- **Decided, for when Hard gets built:** the Drowned Captain's Hard move is the bottle (he drinks and heals, enough damage in time shatters it), and The Hush's is the sidestep (now and then, wide open right after).
- **Decided: second verses are a secret until you trigger one.** Then it is written in your book for good. Before that, an empty line under each stoneword is the only hint (research topic 12).
- **Decided: now and then, enemy groups in the open world fight each other.** Rare, so it stays a surprise. He likes the Xenoblade Chronicles feel of it.
  - **His ideas:** villagers and other people get attacked too, and helping them can start a quest or a storyline (Claude 9.5). Nobody wins until you step in (9.5). Some fights become a small story: a short scene where you hear both sides, then you pick who to help (10).
  - Claude's suggestions, not decided: they only pretend to hurt each other until a hero joins, so no healing is needed. XP and loot only for enemies the hero helped fight. The scene is short, with the camera easing down and a few lines, not a movie. Sides that are both a little right. The world remembers who you helped (research topic 7, job 21). Build the plain fights and the rescues first, the pick-a-side stories after job 21 and the story chat.
- **Decided: bosses never drop white weapons.** Blue or better, always.
- **Decided: far fewer cards after a boss.** He has seen 8 or more flip over, and that is too much loot.
  - Claude's suggestion, not decided: three cards (one weapon, one Tidestone, one surprise), gold goes straight to the purse, and an extra card only when something really rare drops. Kills and no-death runs make the cards better, not more.
- **Decided: every boss gets a real loot table with percentages,** the way EverQuest and World of Warcraft do it, so people farm one boss for one thing. It holds his soul, his oranges, and in time a small chance at his own weapon.
  - Claude's suggestions, not decided: his soul about 1 in 15, an orange 4% (certain by the 25th), his own weapon about 1%, sized for a hero. One wow item per boss, like a rare pet, later maybe a mount.
- **Decided: spare loot needs a use.** Sell it or break it down for materials that build something. The blacksmith plan already has it (research topic 6: scrap raises a favorite weapon and wakes oranges, job 20).
- **Decided: a boss's own weapon is certain by the 100th win. The one brag item per boss is pure luck, forever,** never guaranteed.
- **Decided (Dec 22, 11:54 pm): a small lantern glows beside a choice the game will remember** (research idea 11, topic 7). It only says "this one counts", never what will happen. No "they will remember that" messages. He picked this over keeping it a secret, and over a mix where small things are remembered without a lantern.
- **Decided (Dec 22, 11:56 pm): the boss video button is parked until the game goes on Steam, if it does** (research idea 12). He doesn't care about it and doesn't think people will play to record. The code is already written on `job17-voices` (js/share/clip.js, switch `bossClips`): keep it, but leave the switch off and spend no more time on it.
- **Decided (Dec 22, 11:59 pm): the opening movie is mood plus one spoken line** (research idea 13, topic 9). No narrator, no backstory. Near the end it goes dark and a voice says one short line. The exact words are not picked ("Wake up" is only Claude's example).
  - **Must be true of it, his words:** "not just pictures". It has to be a real moving cutscene that looks like a video: moving camera, moving characters, water and light. Still pictures are only allowed as a rough plan while making it, never in the finished movie.
  - **Decided (Dec 23, 12:04 am): it ends in the dark.** The voice says its line, then the camera rises out of the water into the night and stops on the title screen, with no cut. The player presses play, makes the hero in the dark water, and only then wakes on the beach. The beach is never in the movie. This replaces the 50 to 57 second beach shot in research topic 9.
- **Wording, to avoid mix-ups:** the parked "boss video button" is only for players recording their own fight. Boss entrances, death scenes, boss talks and story cutscenes all stay in.
- **Decided (Dec 23, 12:03 am): two kinds of light float over people in town who have something new for you** (research idea 14, topic 6). Gold means story or a quest, sea blue means something new at their shop. Each has its own small shape too, so color-blind players can tell them apart. The light goes away once you talk to them. Never a lantern: a lantern marks a choice that counts.
  - Not decided: what shows when one person has both. Claude's suggestion: gold first, then blue.
- **The 15 best ideas (docs/research/README.md) are all gone over.** Number 15, the petal window, was decided earlier the same night. What is left are the smaller questions at the end of each research file.
- **Tone, in his words:** the game is meant to be "pretty great", and the story should hit hard, a bit like Expedition 33. Trees must be gorgeous, never a worry in a fight and never comical.

**Fights, shadows and cloth (Dec 22, 11 pm, owner and Claude, the GitHub research chat)**
Background: docs/research/14-github-finds.md. Not in docs/TONIGHT.md yet: the owner says when it becomes a build prompt.
- **Decided: every enemy may attack at once.** No taking turns, no attack tokens, no fake-out attacks. In a game like this players run in circles, and enemies standing around watching look silly. "If you get trapped in a bad position and die, that's on you."
- **Decided: enemies come from all sides and cut you off,** instead of bunching up in one clump behind you. Escape moves (the Warrior's jump, for example) should be how a good player gets out.
- **Decided: shadows.** Low graphics: soft dark circles, no real shadows (today Low doesn't change shadows at all). High: real shadows for heroes, bosses and buildings, circles under normal enemies. A test link first, so the owner can compare.
- **Decided: normal enemies keep the quick poof** when they die. It clears the screen, helps speed and needs no extra animation. No falling bodies.
- **Decided: every major boss gets his own death scene,** about 4 to 6 seconds, any key skips. He does one last thing only he would do, then the chest appears. This goes with his entrance and his story talk. Idea for The Tollkeeper: his bell rings one last time and cracks.
- **Decided: real cloth that swings** (Open Cloth Sim, Apache license, keep its license file): a boss first, then the hero if it runs well. Off on Low, never on normal enemies.
- **Later:** music in layers that follows the fight.
- **Performance is key** (owner). Claude's suggestions, not decided: enemies find their way around walls (needed for the new dungeon maps), pack the model files smaller (faster loading only), and stop blurring the live game behind the top bar and minimap. The new health bar should paint its glass instead of using live blur.
- **ElevenLabs:** he upgraded to a paid plan (Dec 22, 11:36 pm). Sounds made earlier on the free plan must be made again before the game is sold.

**The island, Applebell and pets (Dec 22, 11:53 pm, owner and Claude, the planning chat)**
- **Decided:** Applebell Green goes in Bellwake Vale, the boat's first stop.
- **Decided: each main boss you beat raises more of the drowned land out of the sea around the island.** Only main bosses raise land, so nobody can miss a piece. Side quests add people and decorations.
  - **For job 22 (the start island):** leave room in the water around the island for the land to rise in a few big steps. Only the room is needed now, not the new land.
  - Claude's suggestion, not decided: what rises is old streets, stairs and houses from before the flood, so new people have somewhere to live.
- **Decided: pets.** The first one comes from the Applebell quest. Common pets: out in the world and the Wish Tree. Rare pets: bosses and the Wish Tree. The Raven: one boss only, never the Wish Tree (which boss is not decided). Today's eggs: js/data/eggDrops.js.
- **The Wish Tree is still wanted and belongs on the island.** Design: docs/design/summons.md. The wishing part is not built and is not in docs/TONIGHT.md. His idea: a rare seed from the storyline, planted on the island, grows into it.

**Stonewords (Dec 23, 12:26 am, owner and Claude)**
For job 16 in docs/TONIGHT.md. This beats "two words at once" there and in docs/research/12-builds-and-merging.md.
- **Decided: a word is as strong as its weakest stone.** Levels can be mixed. One level 1 stone makes it a level 1 word, all top level stones make the strongest one. Today every word has the same strength at any level (js/data/stonewords.js), so each word needs numbers for levels 1 to 5.
  - Claude's suggestion, not decided: show the word's level on the weapon ("Wildfire, level 2").
- **Decided: one word per weapon, never two,** no matter how many sockets it has or gains later. Two words would be far too strong.
- **Decided: a 3-stone word works in a 4-socket weapon.** Today it doesn't: `activeStoneword` in js/stones/stoneRules.js wants the exact number of sockets. He tried it in the game and nothing happened.
- **Decided (Dec 23, 12:32 am): a spare socket is never blocked.** It holds one plain stone for its normal bonus, but that stone is never part of the word. This replaces his red X idea: one word per weapon already stops the broken builds, and a better weapon should never feel worse.
  - Claude's suggestion, not decided: the word's stones light up and link together, and the spare one sits apart and stays dim.
  - For the balance: count the spare stone's bonus too, damage stones most of all.

**People, towns and big lands (Dec 23, 12:11 am, owner and Claude, the planning chat)**
- **His direction:** the people who help you are met through quests out in the lands, without having to finish a land first. Once they join you, they set up in the main town of every land.
- **His direction:** every land has a main town, some of them gorgeous, like a castle city. He has a reference picture (not sent yet).
- **Order:** the Stonecutter early, the Gambler and other shopkeepers early through one of the first quests, the blacksmith at the end of the first stretch, the Class Master later.
- **Quests** feel like the ones in Japanese RPGs, never "fetch this" or "kill ten of those".
- **His direction:** large lands with high and low places, a lot to find, and world bosses of many strengths, some far too strong to go near at first. More weapons, Tidestones and stonewords, and room to keep them.
- Not in docs/TONIGHT.md. The planning chat has offered to build the new land on its own branch, new files only, and waits for his go.

**Quests, guilds and factions (Dec 23, 12:31 am, owner and Claude, the planning chat)**
- **His direction:** quests and stories follow Kingdoms of Amalur, Baldur's Gate, Skyrim and The Elder Scrolls Online, more than Diablo. No quest repeats the same dungeon over and over. Events like "run around the circle" or "stand here" may be taken out.
- **Decided:** guilds with their own stories, factions that feud, and a bar for each faction.
- **Decided:** a Tidestone bag that opens on a click, with the weapon still in view to put stones in.
- Test voices, sounds and a short test movie are fine now. Final voices still come last.
- The planning chat plans to build this on its own branch and waits for his go. It touches nothing in docs/TONIGHT.md.

**What the owner wants Tidefall to be (Dec 22, 9:04 pm)**
A place people come to with friends to explore, build strong characters, fight wild bosses, raise animals and hang out. A little of what makes many games good, not a copy of any one. Not everything at launch.
- Claude's three tests for a new idea (not decided): the world remembers what you did, curiosity pays off, or your hero and home become more yours. An idea that does none of them waits.

| His idea | Claude's score | When |
|---|---|---|
| Good short storylines all through the world, like Elder Scrolls side quests | 9.5 | Story chat writes them, then wave 3 |
| A prison that ends with a shackled creature and a choice (free it or not) instead of a boss, paid off much later | 10 | Story chat, then wave 3 |
| Choices for a town that come back later, some big enough to change the main story | 9 | One big one per land. Later scenes change, the road stays the same |
| Super rare random events | 9.5 | Wave 2, open world |
| A tower to climb, every floor a different test (our own floors and story) | 9.5 | After the story chat |
| Bosses in random places that not everybody finds | 9.5 | Wave 2 and on |
| All boss doors look the same, and one of them is a boss. Beat him and the door is still there, with something worse behind it | 10 | Decided: it is Vesperlock, wave 2 |
| Merging, souls and stonewords as a very big thing | 9.5 | After research topic 5 |
| Weapons whose effects you can really see | 9.5 | Wave 2, with the ultimates |
| Builds that can get overpowered, earned slowly | 9 | With the item rework |
| Opening cutscene and boss cutscenes that look like Blender movies | 9 | After the heroes and the story |
| Voice acting | 9.5 | Last, after the writing |
| Planting, seeds, crops and animals | 8.5 | Later, starts at Applebell Green |
| House building | 8 | Later |

**What is left, for the planning chat to put in order**

| Job | Size | Waiting for |
|---|---|---|
| Play co-op from two homes: https://mordis524-ctrl.github.io/tidefall/?coop (every upgrade: https://mordis524-ctrl.github.io/tidefall/?coop&strong) | Small | The owner and a friend |
| Deep dive on items: colors, affixes, oranges, the blacksmith, the living epic (notes above) | Planning, then big | The owner |
| Build the health bar and Bag in Look 1, with nearly straight bars: https://mordis524-ctrl.github.io/tidefall/hud-bag-samples.html | Medium | His go |
| Zone titles, Drowned Keep first, then stop for his look. The new island needs a name and a title too | Medium | His go |
| Rename Petal Ferry to Petal Landing, and the ferryman's find to "The toll keeper's back pay" | Small | Ready, goes in the big build |
| Story and progression deep dive: who joins the island and when, leveling speed, when systems open | Planning | The owner |
| Deep dive on lands, dungeon styles and features | Planning | The owner |
| Build the start island with the dock and Wendell's boat to Bellwake Vale | Big | Both deep dives |
| Move Applebell Green into an open land | Big | The island |
| Quest system (the island's arrivals and the class legendary quests both need it) | Big | The story deep dive |
| Night title screen in Blender, no box, big logo in the sky | Medium | His go |
| Glimmergut's fight, Vesperlock's fight (hidden secret boss), more moves for the Lighthouse Crab | Big, one at a time | His go |
| Painted Keep walls and floors | Medium | His go |
| Co-op for the Ice Giant and Forge Tyrant, saved heroes, other classes, 3 to 4 players | Big | A good two-home test |
| Five rings: research, then our own system | Planning, then big | After co-op |

**Open questions:** the island's name; which boss drops the Raven; what lights the Lighthouse Crab's lamp.

**All the planning documents.** When the owner says "pull up all our planning", read START HERE and the story document, give him a short summary, then ask one question. Open the others only when the subject comes up.

| Subject | Where |
|---|---|
| Story, characters, chapters, island, co-op rules, open questions | (private, he gives you the link; it never stands in this public repo) |
| Game direction: dungeon runs, horde mode, endgame, Steam | https://claude.ai/artifact/AV4EkKCkwtKkkr3XbxHUFF |
| World, choices and replay research | https://claude.ai/artifact/TDC4iw8WTw8YrESDfd2Mih (copy: docs/design/rpg-world-design.md) |
| Leveling and scaling | https://claude.ai/artifact/B3uKLbDtJNsv8Ah6iRmKsR (live numbers: js/data/scaling.js) |
| Co-op scaling and pet raising research | https://claude.ai/artifact/YCEnMQKaoap1U5tTRpuNxN |
| Skill tree | https://claude.ai/artifact/RW7GnMSgXAJEPnQ9D5vbKR |
| Class lines, Tidestones, souls, elites | docs/design/REDESIGN.md |
| Bosses | docs/design/BOSSES.md, docs/ideas/hidden-boss.md (Vesperlock) |
| Class legendary quests | docs/EPIC_ITEMS.md |
| Zone titles | docs/ideas/zone-title-screens.md |
| Bellwake Vale | docs/design/bellwake-exploration.md, docs/design/bellwake-story.md |
| Growing plants, pets | docs/design/farm.md, docs/design/pets.md, docs/design/hard-pets.md, docs/design/pet-evolutions.md |
| Look standard | https://claude.ai/artifact/Bg7ZQAJFQzd1xrddqDvfkh (copy: docs/LOOK_STANDARD.md) |
| The owner's playtest list | https://claude.ai/artifact/VFbaqwNcaGiVW6QMurDDJb |

The newest decision wins: this section and the story document beat anything older, including parts of docs/GAME_PLAN.md and the Dec 17 design files.
Keep the story's big secrets in the story document, not here. This repo is public.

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

**Later:** real sound effects, painted wall and floor textures, stronger sun and shadows, the boss pass, Halloween ideas for Chapter 3.
**How he likes it:** one short question at a time, ideas rated out of 10, full clickable links, no screenshots. Before a work job, list what will be done and the best model and effort, then wait for his go.

Written 2026-12-21 (late night) by Claude (Opus 5.6) in the planning chat. No game code was changed.
This is its own file so it doesn't clash with other chats adding to the top of HANDOFF.md. For what has already been built, read the top entries of HANDOFF.md.

## Before starting (Dec 21 notes, kept for history)
- Two other Claude chats were still working when this was written, and main was at a994089. Fetch main and read any HANDOFF.md entries newer than that first. If one of them already did a job below, skip it.
- After those chats finish, the owner wants one big chat instead of several.

## Decided tonight
- **The new showcase room is skipped for now.** The idea grew into a Halloween area, and Halloween Town is planned as Chapter 3. The owner wants to keep working on what is being built now, not jump ahead.
- **More props is not better.** The owner feels some zones had props added that weren't needed. Aim for one showpiece, a few supporting pieces, and paint the rest. If a piece can come out and the place looks just as good, leave it out.
- **The town should get lighter to draw.** First try simpler far-away trees and grass, and skip what the camera can't see. Remove things only if that isn't enough.

## Order of work (Dec 21; the START HERE table replaces it)
1. **Speed fixes. DONE Dec 22, see HANDOFF.md.** Build enemies during the loading screen and reuse them. Warm up effects before fights. Slim down skeleton.glb. Make the town lighter to draw. Numbers are in the HANDOFF.md entry "Drowned Keep look pass reviewed and merged".
2. **Trim list. DONE Dec 22: docs/TRIM_LIST.md.** For each zone, list props that could be removed or painted instead, with a reason for each. List only: the owner approves before anything is removed.
3. **Balance. DONE Dec 22, see HANDOFF.md** (the owner's go came in another chat). It was: Elite rooms are much harder than the bosses after them. Suggestion: tougher bosses, elite rooms 10 to 15% softer. Ask the owner before changing it.
4. **Co-op, the two-player test.** The rules are in the owner's story document. Write the build prompt when he asks for it. No other game code changes while co-op is being built.
5. **Five rings.** Research how other games handle something like it, then design our own system with the owner.
6. **The rest of "Still to decide"** in the story document, with the owner.

## Look upgrades still wanted (no date yet)
- DONE Dec 22: the painted Ice Caverns floor and the carved gate post tops.
- Real sound effects. Compare Mirelo's free plan with the owner's ElevenLabs account before anything is paid for.
- Painted textures on walls and floors.
- Stronger sun and shadows. Keep the bright, whimsical style.

## Parked for Chapter 3: Halloween ideas
Mood: purple night, warm orange glow, green light, crooked shapes, brighter than a normal spooky zone. Use our own shapes, nothing taken from a known movie. The camera looks down, so the mood has to come from the painted floor, long moonlight shadows and glowing light, not the sky.
- **The Lantern Tree (Claude's pick, 9.5):** a huge twisted tree with orange and plum leaves, hung with carved pumpkins, over a harvest feast set for guests who never came. The pumpkins light up and turn to watch you.
- **The Ghost Waltz (8.5):** friendly ghosts dance around a glowing fountain and freeze when you get close.
- **Candle Lane (7.5):** a short crooked street of little shops with candles in the windows.
The owner has not picked one.

- **Item compendium** (the owner, Dec 24, 9:55 pm, idea for later): a page where you look at items like in Meshy: turn them, move them, zoom in. At least for the super rare ones.
