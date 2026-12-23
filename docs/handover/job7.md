# Job 7, second try: where it stands (Dec 23, branch `job7-second`)
**Done**
- `place_ice.py` and `place_ember.py` are rewritten: calm dark cave of big ice splinters with pale carved letters and a white rim; dark basalt cliffs with round lavafalls, whole E and D, few thick drips. New shared helpers in `stage.py`: `shard`, and `patch` / `foot` in `words`.
- Finals of Ember are in `assets/art/titles/` (first set; one more render removes the dark plates from E and D). Ice final is rendering. Both still have `link: true`.
- Vale, Green, Keep: scene fixes are in the place files, but NOT rendered; the old pictures stay until a new one is clearly as good.
- Tests: t1, t2 (now with a brand-new hero: `node t2.mjs menu`) and `t3.mjs look|sizes|calm|die <zone>` in docs/handover/job7/, run from any folder.

**Next, in this order**
1. Judge the drafts, last touches, then the finals: `bash /home/claude/work/heavy.sh python3 tools/atelier/zone_titles/make.py <ice|ember> /home/claude/work/job7/raw --w 1920 --samples 24`, then `node tools/check-titles.mjs`.
2. The "NOT tested yet" list below.
3. Small flaws of Vale, Green and Keep (docs/POLISH_LIST.md). Never make a live title worse.
4. `link: true` off for both, in its own commit "LEAD: ice and ember live".
5. Pictures for the blind scorer in `/home/claude/work/judge7`.

**Commands**: draft `bash tools/atelier/zone_titles/draft.sh <place> [samples] [full,depth]` (960 wide, about 40 seconds; `W=1920` takes 2 to 5 minutes). Everything heavy through `/home/claude/work/heavy.sh`.

---
# Job 7, zone titles: handover (Dec 23)
Branch `job7-zonetitles`, not pushed by the helper. The pictures and the code are done. What is left is outside scoring, a co-op check and a few small tests.

## Done
- All five places have their final pictures at 1920x1080 in `assets/art/titles/`: `<id>.webp`, `<id>-light.webp` (second light) and `<id>-small.webp` (letters alone). Together about 0.6 to 0.7 MB per place.
- Game side: `js/zoneTitle/zoneTitle.js` (showing, skipping, holding the fight), `seen.js` (first visits, `hero.titles = {v, seen}`), `js/data/zoneTitles.js` (colors, times, what drifts), `css/zoneTitle.css` (loaded by the code, no index.html line needed).
- Small hooks in main.js, save.js, preloadFoes.js, runs/runDirector.js, bellwake/vale.js and js/game: start, session, boot, dungeon, effects, coopGame.
- Blender sources: `tools/atelier/zone_titles/` (fonts with their licenses).

## Tested
- `node tools/check-titles.mjs`: passes (new heroes, old saves, picture sizes under 420 KB).
- Keep, big title: the fight waits behind it. After it leaves, 150 frames with the slowest at 21 ms and no new shader programs. Ice, small title: slowest 30 ms.
- Saved heroes through a portal link: an old save without the new field gets the small title in town; Bellwake first visit is big, a key skips it, and it is saved; later visits to Keep and Bellwake are small. The room banner waits for the lettering.
- `?play` without `title=` shows no title.
- Fixed at the end: Bellwake's ground did not load behind the title, so the title stayed 45 seconds. Retested, fine.

## NOT tested yet, in this order
1. Co-op: `node tools/coop/rules.mjs`, `node tools/coop/looks.mjs`, `node tools/coop/run.mjs --seed 123 --lag 60 --jitter 30`, then a co-op game with `&title=1` in both windows. Both players should see the title, and the fight should start only after both are gone. `COOP.build` was not raised: no message changed.
2. A brand-new hero made on the title screen (menu, then town).
3. Ember Depths and Applebell Green inside the game (only their pictures were looked at).
4. "Reduced flashes", very wide and 4:3 windows, dying and restarting (small lettering should replace the plain name).
5. The moving light after its hard edge was softened (last css change): look at a still from the middle of the sweep.
6. Draw calls: the title is plain page elements, so none were added, but it was not measured against main.

## Commands
- `cd docs/handover/job7 && THREE_DIR=<three 0.170 folder> node t1.mjs '?play&zone=emberDepths&title=1' /tmp/ember 1280 720` (pictures, wait, frame times). `node t2.mjs old|first|again|keep|none|menu` (saved heroes). They hold the old path /home/claude/tf-job7-zonetitles: change it, and the picture folder in t2.
- Render again: `python3 tools/atelier/zone_titles/make.py <keep|ice|ember|vale|green> <raw folder> --w 1920 --samples 16`. Needs bpy 5.x, numpy, scipy, opencv, contourpy, fonttools. It stops itself above 1.5 GB (`--mem`); vale needs one pass per run (`--only depth`, then `full`, `small`, `light`, the last with `--mem 1.6`). The raw renders were not kept, so `--grade` alone needs a new render first.

## Lines for the lead
- js/data/newLooks.js, under `// screens` (already on the branch in the commit "LEAD: switches"):
  `zoneTitles: true,     // the name of a place in its own lettering when you arrive (js/zoneTitle/, pictures and colors in js/data/zoneTitles.js)`
- index.html: nothing.
- AGENTS.md:
  "**Zone titles** (switch `zoneTitles`): `js/zoneTitle/`, data `js/data/zoneTitles.js`, pictures `assets/art/titles/` made by `tools/atelier/zone_titles/make.py`. It loads before the world, so it must never import js/world.js or js/game/*. While `holds()` is true the solo fight waits; anything that must load meanwhile has to run outside that check (see `G.vale.stream`). Test: `?play&zone=<id>&title=1` (big) or `&title=2` (small); plain `?play` shows none. Check: `node tools/check-titles.mjs`."

## My own scores (nobody else has scored them)
Applebell Green 9.2, Bellwake Vale 9.1, Drowned Keep 9, Ember Depths 8.8, Ice Caverns 8.7. Small versions 8.5.
Under 9, for a later pass: Ember (far rocks are plain, the drips look a bit pink), Ice (letters and cave are both blue), small version (a plain color behind it while loading).

Pictures: `docs/handover/job7/` (keep, ice, ember, vale, green; two taken in the game).
The start island has no title yet, so it keeps the plain banner.
