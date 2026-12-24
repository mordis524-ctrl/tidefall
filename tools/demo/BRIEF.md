# Brief for helpers of the demo job (branch `demo`)
Read this, then docs/side/H.md, docs/design/first-hour.md, tools/lead/BRIEF.md (how to test), docs/LOOK_STANDARD.md, and the lines of AGENTS.md about files you touch. The lead of the demo speaks for the owner, who is asleep: decide, and finish.

**Your worktree and branch are named in your message.** Work only there. Commit AND `git push origin <your branch>` at least every 20 minutes (usage can run out at any moment: every push must be useful by itself). Never push `demo` or `main`. The demo lead merges.

## The demo in five lines
Somebody carried off Applebell Green's long supper table, with the supper on it. The trail goes to the Drowned Keep. Its door has a talking brass knocker, who only lets in guests with a place card. Three guests of the Captain's supper are out in the Vale and don't want to go: the **Bosun** (a fight that builds up, at Saffron Mill), the **Cook** (hides in the cave behind the waterfall, because he can't cook), the **Lookout** (sits on the high place at the south edge, because somebody must keep watch for whoever is late). One card opens the door; each card brings one real help in the Keep. Then the Keep, the Captain, his treasure, the closing page, and supper in Applebell with everybody at the table.
Nobody ever explains why the Captain sets a table. People may only guess, and guess wrong.

## Rules on top of the others
- Everything is off without `?demo` (`NEW.demo`). Without it the game must stay exactly as it is. Lines in shared files are tagged `DEMO:` and few.
- Your own files only (they are named in your message). If you need a line elsewhere, do it if it is one line, tag it, and say so.
- The ground of the Vale is flat (y = 0) and streamed in tiles. The painter of the ground runs in a worker that doesn't know about the demo: new ground outside the round Vale needs a floor of your own. New places say so in js/data/demo/ (js/data/demo/places.js explains it).
- Saved on the hero: `hero.demo` (js/demo/book.js), never anything else of your own.
- Everything drawn once behind the loading screen: no new shader programs when somebody walks up. Use the materials the Vale already uses (js/bellwake/carve.js `carve`, `finish`, `paintFor`; the petals and trees of js/bellwake/bloom.js; js/kit). No new light sources (a PointLight that appears rebuilds every program): glow = unlit color above 1 with `toneMapped:false`, and halo sprites.
- At most 10% more draw calls on screen. Merge static parts into one mesh.
- Sounds: js/audio.js `sfx('name')` (list in SOUNDS); add your own in code there or in js/audio/<yours>.js.
- No "ferry", no emoji, no "·" in new player text, plain warm American English, short sentences, a little funny. No key names by hand (`keyLabel`). Never a hint at Vesperlock, nothing about gods, nothing that explains Old Wendell or the blue butterfly, nothing from Redmoon, no Glimmergut.
- All ideas, names and shapes are our own.
- LOOK at your pictures (Read tool) from the game camera and close up before you score. Aim for 9.

## Testing (fast on this machine: about 30 s)
`export THREE_DIR=/home/claude/cdn/node_modules/three`
`bash /home/claude/work/heavy.sh node tools/demo/page.mjs bellwake /home/claude/work/<you>/name_ '[["at",0,90],["go",60],["shot","a"],["walk",10,80,20],["run","JSON.stringify(I.G.hero.demo)"]]' --w 1280 --h 720` run from YOUR worktree (it serves its own folder). Steps are explained at the top of the file. Zones: bellwake, applebellGreen, drownedKeep. `--hero '{"cls":"mage","lvl":3}'`. In the page: `I` = the game (js/game/index.js), `I.G.vale.demo`, `tfVale`.
"warning THREE.Material: parameter 'color' has value of undefined" is old noise. Everything else is yours to fix.

## Report (your last message, under 300 words)
What is done, files, what you tested and could not test, honest score per piece, what is weak, paths of your 3 to 6 best pictures (1280 x 720, game camera).
