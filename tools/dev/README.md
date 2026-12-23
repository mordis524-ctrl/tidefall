# Test tools for a machine without a graphics card
Set up once per machine (a new chat gets a new machine):
```
mkdir -p /home/claude/cdn && cd /home/claude/cdn && npm init -y && npm i playwright-core three@0.170.0
pip install --break-system-packages bpy pillow numpy pocketsphinx     # only for Blender and voice work
mkdir -p /home/claude/work && cp -r <repo>/tools/dev/* /home/claude/work/
cd <repo> && (nohup python3 -m http.server 8765 >/tmp/8765.log 2>&1 &)
```
They use /usr/bin/google-chrome with software drawing and serve three.js from disk.
| Tool | What it does |
|---|---|
| `turn.sh <command>` | one browser at a time for everybody on the machine. Always start browsers through it |
| `play.mjs 8765 "?play&zone=redmoon" list.js out_` | the REAL game, drawing only for the pictures. The list is `[[name, js, wait ms, picture?]]`, see lists/ |
| `shots.mjs` | the same for test pages, drawing all the time |
| `shot.mjs 8765 "?..." out.png 20000 1280 720 "<js>"` | one picture |
| `loadtime.mjs` | how long the land takes to load |
| `quests/go.sh '<json>'` | plays whole quests with the real mouse, also inside the dungeon, takes pictures and writes down every step and answer. What the json may hold: top of `quests/page.mjs`. Your server must run on 8791 (or PORT=...), pictures go to OUT=... Example: `quests/go.sh '{"keep":"me","play":[{"quest":"steps","giver":"wendell"}]}'` |
| `node tools/land/shots.mjs` | is a tree or a house in front of the camera when a story looks at something? Run it after planting |
| `node tools/quests/places.mjs -v` | the same without a page, for all quests in seconds: does somebody stand there, can he walk there, who comes in for a talk |
| `sheet.py` | puts many pictures on one sheet |
| `tower/tower.mjs`, `tower/live.mjs` + `tower/do.sh` | the real game with a clock stepped by hand (a minute of play in seconds). `live.mjs "?play&zone=redmoon&room=tower&floor=6"` keeps the page open for its turn: `do.sh 01 < file.js` runs js in it, a line `//shot name` takes a picture after the lines below it. `PORT=8795` = your server |
Inside a list: `T(seconds)` waits, `go(x,z)` moves the hero, `tfLand`, `tfMarks` and `import('/js/game/index.js')` reach the game.
Checks to run after every merge: `for t in quests/check land/check dungeons/check games/check favors/check check-loot check-stones check-shops; do node tools/$t.mjs | tail -1; done`
