Headless speed checks (not part of the game). Setup in an empty folder: `npm i three@0.170.0`, then `export THREE_DIR=<that folder>/node_modules/three`. Needs Playwright and Chrome.
- `node calls.mjs <repo> '?play&zone=applebellGreen' [x z]`: triangles and draw calls in one frame, biggest first.
- `node late.mjs <repo> '?play&zone=drownedKeep&seed=123'`: effects (shaders) built in the middle of a scripted fight.
- `node cmp.mjs <old repo> <new repo> '?play&zone=...' '0,12;0,-8'`: old and new picture at the same spots, with the difference.

- `node hitches.mjs <repo> boss:captain hero:mage foes:iceCaverns bellwake [--reps 3] [--profile 30]`: the hiccup finder. Plays every move, ability, enemy kind or a walk, and lists per action the new programs, pictures, shapes, MB sent and the game code's slowest frame. All scenes are listed at its top. **Run it on every new boss and effect: "programs" must be 0.** Nothing is really painted, so a whole boss takes 15 seconds.
- One single frame of 450 to 700 ms in the `foes` and `things` scenes is the finder itself (the browser empties its minimap queue because the page never rests). It is not in the game.

- `node built.mjs '?play&zone=applebellGreen' ['...']`: walks through a land, opens every window, fights, uses every key, and names every effect that was not ready after the loading screen. **Must say 0.**
- `node leaks.mjs '?play&zone=bloomland&lvl=14&new=nearAll&noarrival' 200 6`: 20 minutes of fighting on a fast clock (about 5 real minutes). The numbers must stay flat; what is left behind is named with the line of code that made it. Bone pictures of the last 20 seconds are normal.
- `node loadcost.mjs <repo> '<link>' [--mbps 50]`: what the loading screen is made of: files, own code by function, effects, pictures. Over HTTP/2 like the real site.
- `node soft.mjs [repo] ['<link>']`: `softBuild` with a stand-in for the graphics driver.
- `node page.mjs ['<link>']`: does the page over the game (bars, labels) make the browser work out its style in every picture, and what does a number, a bar, a hidden thing cost?
- `[LATE=3] node jerk.mjs '<link>' 'x,z,yaw;...'`: he runs, bends, turns and stops while the pictures come unevenly. How much do he, his height, the camera and the view jump from one picture to the next?
- `node trips.mjs [trips]`: a saved hero goes from island to island with Chrome's back/forward cache ON (Playwright turns it off). Memory, history, gold, arrival, Back button. **Must say all good.** Needs about 5 GB free.
