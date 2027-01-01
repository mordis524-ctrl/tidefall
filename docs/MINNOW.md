# The new Minnow (switch `newMinnow`, ON since Jan 1, 2027, 3:20 pm, the owner: "100% a yes")
Out of his Meshy model (branch `originals`, people/minnow/, JOB.md there). The old Minnow (`assets/models/minnow.glb`): `&old=newMinnow`. In the demo she shows up with the three days. No story on this page, the repo is public.

**Look at her:** https://mordis524-ctrl.github.io/tidefall/?play&zone=hoist&lvl=6&new=nearAll,packHits,lowBlade,hoist,hoistPieces,nolan,castLook&minnowShow&noarrival&hour=10&fps
Between the new Nolan and Nell. Key 9 = next motion (stand, walk, run, talk, wave, sit, sleep), 8 = other colors, 7 = bracelet on and off.

| What | Where |
|---|---|
| Game files | assets/models/minnow2.glb (2.4 MB, 32,700 triangles, 1.70 m, 124 bones, 10 clips), .dye and .hair maps |
| Body, colors, bracelet, list of moves | js/data/minnowLook.js. Code: js/looks/minnowBody.js (`createMinnowBody`): whoever puts her in a scene uses this |
| Skirt, hair, ends of the bow | js/looks/longCloth.js, numbers js/data/longCloth.js. Any body with such bones can ask for it: `longCloth: '<name>'` in js/models.js |
| Eyes, lids, brows, mouth | js/looks/face.js, numbers and moods (calm, happy, sad, surprised) js/data/faces.js: `face: '<name>'` |
| Test row | js/looks/minnowShow.js. By script: `node tools/open/minnow.mjs <folder>` |

## Put her into a scene
`const her = createMinnowBody({ scene }); her.root.position.set(...); her.play('walk', { speed: 1.1 }); her.update(dt)`. `her.face.look = player`, `her.face.talk = true` (talk does it by itself), `her.bracelet(false)` when she has given it away, `her.colors({ hair: '#6b3f22' })`. The seat she sits on is .37 m high (`MINNOW_SEAT`).
Day one on Nolan's island uses her (js/evershore/dayOne/minnow.js): lying, sitting up, standing, by the fire, her mouth follows the recordings. More motions for her: `her.learn(clips, moves)` with a file out of tools/films/motions.py (assets/films/motions/minnow.glb: Sleep, GetUp; example: js/evershore/dayOne/minnow.js), then `her.play('<move>', { from, to, pace })`.

## Done
- **Bones:** the heroes' 52 with fingers, eyeballs, lids, brows, jaw, corners of the mouth, 10 x 3 for the skirt, 7 x 4 for the hair, 2 x 2 for the bow, 1 for the bracelet.
- **Made new:** eyeballs (hers were painted half on the lids), lids with lashes that close all the way, an opening mouth with teeth, brows as pieces of their own.
- **Mended:** hair painted on cheeks, sleeves and back, skin colored specks at the collar, circles on her back, dark lines on hands. Thin loose strands are gone. Legs under the skirt are short and slim.
- **Colors:** hair (with brows), eyes, dress, ribbon and the rims at neck and hem, each by itself. Skin, hair and dress are painted a little warmer and richer than Meshy's picture, because our evening light pales them.
- **Bracelet:** twisted cord, seven shells, left wrist, a mesh of its own (`bracelet`).
- **Moves:** sit, sleep, talk from docs/MOTIONS.md, walk and run from the free pack (CC0), made lighter; stand and wave are our own. Her fingers are never the recorded ones.

## Score (Claude, in Hoist beside Nell and the new Nolan)
**Playing camera 9, face to face 8.5.** No blind second scorer.
Measured on her drawn skin in 88 pictures: leg through the skirt 0 in walking, turning, sitting and sleeping, .8 cm at most in running. Hair in her back .9 cm walking, up to 5 cm for a moment in hard running, 7 cm while she bends far over to stand up; not seen in the pictures.
- **Weak:** from 8 m the bracelet is a light band, one can't tell that it is shells. Asleep her hem lies just below the knees. The run is still a bit sporty for her. Her palms are plain up close. Looking far to the side her eyes get very white.
- **Not checked:** a person, a controller, real FPS, two players.
- With the test row three paints are built late, in the Bag (a second Nolan stands there). Without it 0.

## Made again
1. `git show origin/originals:people/minnow/minnow_meshy.glb > /tmp/minnow.glb`, then `python3 tools/blender-heroes/minnow/build.py /tmp/minnow.glb /tmp/minnow` (1 minute: mesh, paint, maps; needs in its head).
2. The free pack as tools/blender-heroes/rig/minnow_moves.py says, then `PACK=<pack.json> python3 tools/blender-heroes/rig/minnow.py /tmp/minnow`.
Another person with long hair or a long skirt: these two are the example.
