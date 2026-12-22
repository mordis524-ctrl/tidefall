Headless speed checks (not part of the game). Setup in an empty folder: `npm i three@0.170.0`, then `export THREE_DIR=<that folder>/node_modules/three`. Needs Playwright and Chrome.
- `node calls.mjs <repo> '?play&zone=applebellGreen' [x z]`: triangles and draw calls in one frame, biggest first.
- `node late.mjs <repo> '?play&zone=drownedKeep&seed=123'`: effects (shaders) built in the middle of a scripted fight.
- `node cmp.mjs <old repo> <new repo> '?play&zone=...' '0,12;0,-8'`: old and new picture at the same spots, with the difference.
