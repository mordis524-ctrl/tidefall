# How to work on Tidefall as a helper (read all of this first)
Tidefall is a browser action RPG: Three.js 0.170, plain ES modules, no build step. Bright, whimsical, painted; the pink blossom tree is the look reference. The owner is away and the lead speaks for him: decide, and finish.
- Work ONLY in your own worktree and branch. Commit there often, with clear messages. Do NOT push, do NOT touch main, other worktrees or /home/claude/tidefall. The lead merges.
- Read AGENTS.md first and follow it. Then in docs/TONIGHT.md read "Rules for every job" and your own job. Those rules are hard rules.
- Do not edit docs/TONIGHT.md, HANDOFF.md, AGENTS.md, index.html or js/data/newLooks.js: say in your report the exact lines you need there. While you test you may add your switch to NEW in your own copy of newLooks.js; keep that in a separate commit called "LEAD: switches", and name it in the report. The same goes for index.html.
- Data in js/data/, small files (split at about 1,000 lines), no emoji, no "·" in new player text, plain American English, never "ferry" or "ferryman", ability keys through keyLabel(slot). Nothing in player text or comments may explain why Old Wendell or the blue butterfly are where they are (the repo is public).
- No paid services, no ElevenLabs, no Meshy.
- docs/ONE_WORLD.md says what must look and work the same in every land (windows, shops, talking, signs, bars, doors). Never make a second version of any of those.
## Testing
- `export THREE_DIR=/home/claude/cdn/node_modules/three` then
  `node /home/claude/work/shot.mjs <worktree> '?play&zone=drownedKeep' /home/claude/work/<you>/name --at 'x,z;x,z' --w 1600 --h 900 --steps 30 --eval 'js expression run in the page'` . It steps the game clock by hand (30 frames before each picture), prints draw calls/triangles and page errors, saves JPGs. `--page look-test.html` shoots another page. Harness functions: /home/claude/work/harness.mjs (open, load, step, close): write your own scripts on top of it, in /home/claude/work/<you>/.
- "warning THREE.Material: parameter 'color' has value of undefined" is old noise. Everything else is yours to fix.
- Blender is the Python module: `python3 script.py` with `import bpy` (5.3). No graphics card, 2 slow cores shared by five workers: use Cycles CPU at low samples for previews (or just export and look in the game), and never start more than one heavy process at a time. Long loops over pixels go in C or numpy/OpenCV, not Python.
- Playwright: /opt/node22/lib/node_modules/playwright, Chrome /usr/bin/google-chrome. For the bots and co-op checks set BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome.
- Stop only processes you started, by their id.
- LOOK at your pictures with the Read tool, at the game camera and close up, before you score. aim for 9; over 8 from a blind second scorer may go live and then gets a line in docs/POLISH_LIST.md (tell the lead); max two tries per problem, then leave it behind a test link and say why.
- Draw calls in a zone: at most 10% more than main. New effects get drawn once behind the loading screen (js/game/warmFight.js).
- **Everything heavy goes through the gate:** `bash /home/claude/work/heavy.sh node /home/claude/work/shot.mjs ...`, same for Blender, bots and co-op. Two slots for all workers on 2 cores. One picture script that takes ten pictures in one page load beats ten loads (a load costs 1 to 3 minutes). Kill nothing that isn't yours. Foreground commands may take up to 10 minutes: pass a long timeout.
- Commit at least every 45 minutes, also unfinished work, so the lead can save it to GitHub. If you must stop early, write docs/handover/<job>.md on your branch.
## Report (your final message, under 400 words)
What changed per item, files touched, what you tested and what you could not, exact lines the lead must add (newLooks, index.html, AGENTS.md note of 2 to 4 lines), test links, honest score per item, paths of your best pictures.
