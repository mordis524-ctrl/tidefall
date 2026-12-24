# Side chats: one job each (started by the owner, Dec 23, 10:25 pm)
The owner opened extra chats so the work is split up. You are one of them. Your job is the page he named (docs/side/<letter>.md). **His message is the go: no plan first, no questions, start now.** The build lead (another chat) merges everything; the page "Tonight, Dec 23 to 24" in docs/TONIGHT.md is the big picture.

## Set up (5 minutes, not more)
1. Clone mordis524-ctrl/tidefall to /home/claude/tidefall (with push access). Then `git fetch --unshallow --filter=blob:none origin main`. Your branch is named on your page: from the newest `main`, or the one that exists already (then merge `main` into it first).
2. `bash tools/lead/setup.sh`, then `export THREE_DIR=/home/claude/cdn/node_modules/three BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome`. Blender, if you need it: `pip install --break-system-packages bpy`.
3. Read tools/lead/BRIEF.md (how to test), "Rules for every job" in docs/TONIGHT.md, and the lines of AGENTS.md about your files. Not everything.

## Rules
- Usage can run out in the middle of your work. **Commit and `git push origin <your branch>` every 15 minutes,** from the first working step. Order your work so that every push is useful by itself. Schedule one wake-up message to yourself (90 minutes ahead): "Carry on with docs/side/<letter>.md".
- Push only your own branch, never `main`. Don't edit docs/TONIGHT.md, HANDOFF.md, AGENTS.md, index.html, js/data/newLooks.js or files your page calls someone else's. Lines you need there: write them in your handover note. For your own tests you may add a switch to newLooks.js in a separate commit called "LEAD: switches".
- No helpers of your own (only job H may). No paid services.
- Anything he didn't ask for stays as it was. Never touch the Warrior's spin, Redmoon's quests, dungeon art, pet battles.
- It must run well on a medium gaming laptop: no new shader programs or big downloads in the middle of a fight.
- Look at your own pictures before you score yourself. Two tries per problem.
- No test links and no screenshots to the owner.

## When you are done
Write docs/handover/side-<letter>.md on your branch (what is done, what is weak, how to test, lines the lead must add, honest score), push, and tell the owner in five short lines: done, score, what is weak. Then stop.
