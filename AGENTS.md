# Tidefall: rules for AI agents

Tidefall is a browser game (plain HTML and JavaScript, Three.js, no build step). Unreal is retired, don't suggest going back. The owner decides what gets built. Work on one task at a time.

## Save usage (the owner, Dec 26, 2026): these rules come first
Reading everything used to cost more than the work itself.
- **Read only the parts your job needs.** Never open a long file from top to bottom. Search it (`grep -n`), then read those lines.
- **Max 2 attempts per problem.** Still not right after 2 tries: stop, write it in HANDOFF.md under "Needs owner review", go on.
- **Test only what you changed,** plus a quick check that the game loads with no console errors. The owner does the real playtesting.
- **Few pictures.** Look at one or two that answer your question. No videos unless he asks.
- **Leave the folder `keep/` out of every search** (`--exclude-dir=keep`): a finished copy of the small demo, docs/KEEPDEMO.md.
- **Short output.** Cut long command output (`| head`, `| cut -c1-300`).
- **One job per chat.** When it is done, tell him to start a new chat for the next one.

## Before you start
1. Read the newest 3 entries of `HANDOFF.md` (`head -c 6000 HANDOFF.md`), not more.
2. Read the rules at the top of `docs/ONE_WORLD.md` if your job shows anything to players. Of its message board, read the newest messages and search for your topic. Look at the board again before you merge.
   Before you make any building piece or prop: "Build it once, use it everywhere" on that page, and search `docs/PIECES.md`.
3. Find your files: `grep -n -i "<topic>" docs/CODE_MAP.md | cut -c1-900`.
4. Only if your job needs it: `docs/GAME_PLAN.md` (design), START HERE in `docs/NEXT_PLAN.md` (planning, or when he says "pull up all our planning"), `docs/LOOK_STANDARD.md` (looks).
5. Older notes are in `docs/archive/`. Search them, never read them whole. "See HANDOFF.md" in an old comment may mean the archive.

## Who does what
- **Claude** builds, fits, tests, reviews and merges.
- **ChatGPT only sculpts** (the owner, Dec 26): one piece per chat, from the sheet the owner pastes (weapons `docs/SCULPT_SHEET.md`, one special house `docs/SCULPT_HOUSE.md`, homes and other building pieces `docs/SCULPT_KIT.md`), without this repo. **No prompt for ChatGPT may name a file, a branch or a link of this project:** searching it eats its usage. Put everything it needs into the prompt itself. If you are ChatGPT and landed here for a sculpting job: stop reading, the sheet is all you need. The owner hands the files to Claude.

## Keys, passwords and accounts (the owner, Dec 25, 2026): a stop sign for every chat
This repo is public, and strangers' bots search public GitHub projects for keys and passwords. So **before the first real key, password, token or account secret comes anywhere near this project** (first case: Cloudflare for the two-player relay), stop, tell the owner in chat **"We are at that point"**, and do this in order:
1. **Search everything** for keys and passwords: all files, all branches, the whole history. Never write a found one in a file or in full in chat. A key that was ever public gets replaced, deleting it is not enough.
2. **He moves his GitHub account to Pro, and only then makes this repo private.** The other way around takes the game's link down, because the free plan shows no website from a private repo. He does both himself.
3. **Check that the game's link still opens**, and that every chat can still push.
4. **Wait for his go.** Only then set up the key.

Always, also when the repo is private: no key ever goes into the repo, the game's files or a chat. Whatever the game loads can be read by every visitor. Secrets live only at the service itself, and he types them in there.

## Architecture rules (owner requirements)
- **PC first.** The owner plays on PC with mouse and keyboard. Phone support is not required; don't spend effort on touch controls or phone performance.
- **Data-driven: one definition, used everywhere.** Every ability, enemy, item, class and companion is defined once in a data file (planned: js/data/abilities.js, enemies.js, items.js, classes.js). Every instance reads from that definition. Changing Firebolt's size or an enemy's model in one place must change it everywhere in the game.
- **Built for future co-op multiplayer (2 to 4 players).** Keep game rules (damage, health, cooldowns, loot rolls, enemy AI) separate from rendering and input, so a server can run them later. Don't let rendering code own game state.
- **Zone-agnostic.** Systems and UI must work for any zone, not just Drowned Keep.
- **Everything recolorable (owner, Dec 20).** No baked-in colors on assets, effects, enemies, bosses or attacks. Colors come from data (a palette or a `colors`/tint setting), so one asset can be reused with a new look: black icicles with a purple tint for a dark cave, a fire attack turned frost blue, a boss in a new zone's colors. Keep enemy danger telegraphs in their own color range that player dyes can't use.

## Quality (owner requirements)
- **Quality bar: aim for 9 out of 10; over 8 from a blind second scorer may go live (the owner, Dec 23).** Whatever goes live under 9 gets a line in `docs/POLISH_LIST.md`. Every task needs a clear finish line (what "done" looks like). Aim for 9/10 against that finish line, not endless polish.
- **Characters (owner, Dec 25 2026):** make them in Meshy if needed. Rig and animate in Blender first (`pip install bpy`, examples in `tools/blender-heroes/rig/`): it costs no credits, and special parts can move on their own (a drill that spins, a jaw, a tail). Use Meshy's rig only when it honestly comes out better, and note the credits you spent.

## Always true
- **Everything is made for the camera behind the hero and its way of playing** (the owner, Dec 26): "The game is played from behind the hero" in docs/ONE_WORLD.md.
- **No real money inside the game, ever.** Selling the game itself once is fine.
- **Look:** magical dusk, bright and whimsical. Don't change the art direction, controls or ability list without the owner asking.
- **Finished things go ON right away, he checks them afterwards** (the owner, Jan 1, 2027: "let's just turn them on", because he forgets what still waits for his yes). This beats every older note, skill or page that says "off until his yes". When a new look or feature is done, tested and scored 8 or more: switch on, in the game and in the demo (`ASKED` in js/data/evershore.js), the old one stays behind `&old=<switch>`, and it gets a line in **docs/TO_CHECK.md**, part 1. Tell him in chat that it is on.
  **Stays off, with a line and the reason in part 2 of that page:** what scored under 8, what isn't finished, test pieces, what he said no to. **Story, quests and lines are not part of this:** they still need his yes in chat first. He asks "what's waiting for approval?" or anything like it: read him docs/TO_CHECK.md, short, with full links. If a change makes something look worse, tell him, and ask before you put the old one back.
- **Files in `js/game/` import each other only through `./index.js`.** Shared values belong to the module that exports them, never reassign an imported one.
- **Speed:** every effect is built behind the loading screen, never in play (`node tools/speed/built.mjs '<link>'` must say 0). Never write a changing number into shader code, use a uniform. Test new looks together with everything else that is on. No chat can measure real FPS: say so in docs/TO_CHECK.md when a new look could cost FPS, and ask for his number. More: search "Speed" and "Hiccups" in docs/CODE_MAP.md.
- **Never name a file** `fullscreen.js`, `esc.js`, `flscn.js` or `beep.mp3` (ad blockers stop the game). After adding or renaming files run `tools/speed/adblock.mjs`.
- **Bosses are never see-through.** No emoji in player-facing screens, use `js/ui/icons.js`.
- **Strict syntax check:** `node --input-type=module --check < file.js`.

## While you work
- Keep changes small and focused. Don't rewrite systems you weren't asked to touch.
- **File size rule (owner):** when a code file passes about 1,000 lines or mixes different systems, split it into smaller files with clear names. New systems get their own folder or file; `js/game/` only wires them together.

## When you finish
1. Add one entry at the top of `HANDOFF.md`, **at most 1,500 characters**: date, who you are, what changed, what is broken, next step. Details go into docs/handover/.
2. Keep the notes small: **HANDOFF.md under 40 KB, the message board under 30 KB, this file under 16 KB.** Over that, move the oldest entries, word for word, to the top of `docs/archive/HANDOFF.md` or `docs/archive/BOARD.md`.
3. **Finished a world, dungeon or town? Put it in photo mode** (the owner, Dec 31): the steps are at the end of `docs/PHOTO.md`. It isn't finished before that.
4. Commit with a clear message like "Add health potions and potion button".
