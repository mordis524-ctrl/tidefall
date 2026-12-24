# Story scenes: people act it out in the game

Built Dec 24, not live, on the branch `claude/scene-player`. Nothing in the normal game starts a scene yet.

- **See it:** `?play&zone=redmoon&scene=lamp` (a test, no part of the story) · every small move: `&scene=moves` · a talk in the middle of a boss fight: `test.fight` (how to start it is in `js/data/scenes/test.js`)
- **A scene is one data file** in `js/data/scenes/`: who walks where, where the camera is, who says what, when it is quiet. Every beat is explained at the top of `js/scenes/run.js`, every shot at the top of `js/scenes/camera.js`.
- **The words have no box.** The conversation window only comes when he has to answer.
- One press = next line. Esc = straight to the next answer, or to the end.
- Recorded lines play by themselves once they are in `assets/audio/voices/<land>/lines.json` as `<scene id>.<beat number>`.
- From code: `tfLand.story.playScene(scene, then)`.
- **Check:** `node tools/scenes/check.mjs`. It also refuses four lines in a row with nothing happening.

| File | What it does |
|---|---|
| `js/scenes/run.js` | the rules: beat by beat, answers, skipping. Works without a browser |
| `js/scenes/camera.js` | shots by name: close, mid, wide, over the shoulder, two people |
| `js/scenes/scenePlayer.js` | bodies, camera, voices and words together |
| `js/scenes/gestures.js` | small moves: nod, shake, down, up, away, flinch, reach, point, offer, shrug, wave, tired; heads that look at somebody; the body of somebody who is talking. A hand that holds something stays still, the other one moves |
| `css/scenes.css` | how the words look |

**Changed for it:** `js/land/story.js`, one word in `js/land/land.js` (walls stay whole in a scene), `js/game/statuses.js` (no glass bubble around the hero while people talk; ordinary talks had it too).

**In a fight:** the fight behind a scene stands still, or goes on slower with `fight: .2` on the scene. `shot: {on: 'boss'}` looks at whoever he is fighting. It works through `st.pace` (`js/land/story.js`, `js/game/enemyUpdate.js`).

**Missing:** mouths that move (the models have no jaw and no face shapes, so that would take new models). Two people touching: a hand on a shoulder, a hug. Co-op.

**Look at every shot once.** The camera knows houses, but not towers, stairs or trees.

**This repo is public:** no story text that gives something away goes in here before the owner says so.
