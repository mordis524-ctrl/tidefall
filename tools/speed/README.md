Headless speed checks (not part of the game). Setup in an empty folder: `npm i three@0.170.0`, then `export THREE_DIR=<that folder>/node_modules/three`. Needs Playwright and Chrome.
- `node calls.mjs <repo> '?play&zone=applebellGreen' [x z]`: triangles and draw calls in one frame, biggest first.
- `node late.mjs <repo> '?play&zone=drownedKeep&seed=123'`: effects (shaders) built in the middle of a scripted fight.
- `node cmp.mjs <old repo> <new repo> '?play&zone=...' '0,12;0,-8'`: old and new picture at the same spots, with the difference.

- `node hitches.mjs <repo> boss:captain hero:mage foes:iceCaverns bellwake [--reps 3] [--profile 30]`: the hiccup finder. Plays every move, ability, enemy kind or a walk, and lists per action the new programs, pictures, shapes, MB sent and the game code's slowest frame. All scenes are listed at its top. **Run it on every new boss and effect: "programs" must be 0.** Nothing is really painted, so a whole boss takes 15 seconds.
- One single frame of 450 to 700 ms in the `foes` and `things` scenes is the finder itself (the browser empties its minimap queue because the page never rests). It is not in the game.
