# The Count's Big Ring: how it is built

Below the Count House in Stairwater, open after "Stay Down", through the hatch in the west of the hall. The idea: `docs/ideas/next-lands.md`.
Test link: `?play&zone=redmoon&lvl=24&room=ring`. `&all` = every opponent can be picked at once, `&friends` = everybody has been helped, so the benches are full of them.
Looks without the land: `big-ring-test.html` (what it takes is written at its top).

| What | Where |
|---|---|
| The room, the seven bodies (loose parts, no bones) | `tools/atelier/redmoon/big_ring.py`, `ring_fighters.py`, then `node tools/land/rooms.mjs` |
| The hub: a duel from gong to prize, the rules at work, light, crowd, saving | `js/ring/ring.js` |
| How the seven think (no page, no 3D) and move | `js/ring/brains.js`, `js/ring/bodies.js` |
| The crowd: one painted picture, one draw call | `js/ring/crowd.js`, who and what they shout: `js/data/ring/crowd.js` |
| Names, board, cards, the count | `js/ring/show.js`, `css/ring.css` |
| Cast, rules, prizes, words, camera | `js/data/ring/` |
| Sounds and the four songs | `js/audio/ringSounds.js`, `js/data/ring/prizes.js` |

**Another opponent:** a line in `fighters.js` with warning times in `WIND`, a body in `ring_fighters.py` and `bodies.js`, his moves in `MOVES` and his mind in `IDEAS` of `brains.js`, a portrait `assets/art/ring/<id>.webp`.
**Another rule:** a line in `rules.js`. New `mod` words are read in `rules()` of `ring.js` and in `tools/ring/check.mjs`; a picture goes into `ART` of `show.js`.
**Another guest:** a line in `GUESTS`, then paint the crowd again: `node tools/ring/crowd-bake.mjs 8787 part.webp part=0-36` (and the rest), then `python3 tools/ring/crowd-dress.py part1.webp part2.webp`.
**Is it still fair?** `node tools/ring/check.mjs` plays an average player 60 times against each of the seven, and 98 times under each rule.

Saved in `hero.ring`: `beat {id: {n, best}}`, `fair {id: {won, lost}}`, `losers`, `best` (the evening on the chalk board), `title`, `song`, `got`.
Losing costs nothing: health, potions and cooldowns are put back as they were before the gong. Gold: 25, once per opponent.

**Two Against the House** isn't built. What is ready for it: opponents are made by `foes.make`, every blow goes through `hurt`, a brain only knows what the ring tells it (`ctx`). What it needs: `F.f` as a list, the second player in `ctx.P`, and the friend's screen (`js/coop/`).
