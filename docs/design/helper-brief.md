# Read first (every helper)
Game: **Tidefall**, a browser action RPG seen from above (Three.js 0.170, plain ES modules, no build step). The owner sleeps for 12+ hours: work alone, decide, finish. He wants amazing, original, whimsical, bright, painted-looking work, and real research, not amateur stuff.
1. Read `docs/NEWLAND.md` (the plan, the map, the lift, shared shapes) and `AGENTS.md` (rules; skim the file map, search it when you need a system) in YOUR worktree.
2. Work only in your own worktree and branch. Commit often (small commits). Do NOT push, do not touch main, other worktrees, HANDOFF.md, AGENTS.md, index.html, docs/TONIGHT.md, docs/NEXT_PLAN.md or js/data/newLooks.js. Don't edit docs/NEWLAND.md; report to the lead instead.
3. Tests: `(nohup python3 -m http.server <your port> >/tmp/<x>.log 2>&1 &)` from your worktree, then `node /home/claude/work/shot.mjs <port> "?play&zone=applebellGreen" out.png 20000 1280 720 "<js to run in the page>"`. It uses real Chrome with software drawing, serves three.js from disk and prints page errors. One browser at a time. Put pictures in /home/claude/work/<your name>/, not in the repo, and LOOK at them with Read before scoring. Kill only your own server at the end.
00. The owner's main rule: never copy anything from another game (names, characters, shapes, plots, icons, layouts). Inspiration only, everything is our own.
0. (New from the owner, 12:40 am) Up to FOUR tries per piece instead of two, to reach 9 or better. Absolutely beautiful is the goal.
4. The machine has 2 cores, 7 GB and no graphics card, shared by five helpers. Keep jobs small, never run two heavy things at once, no Cycles renders over 512 px / 32 samples.
5. No internet from the shell except pip, npm and GitHub. WebSearch / WebFetch work as tools.
6. Public repo: no story secrets (see NEWLAND.md, Rules). Words players read: plain, warm, funny American English, no emoji, never "ferry".
7. Never start other agents. No paid tools (Meshy, ElevenLabs): the lead does those.
8. Finish with a short report: what you built, files, what you tested, honest 1-10 score per part, what is weak, what the next person must know. No long recap.
