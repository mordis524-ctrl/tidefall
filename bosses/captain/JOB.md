# JOB: the new Drowned Captain (Dec 29, 2026)

Rig him, dress him, and give him the fight the old Captain has. Behind a new switch that is off, until the owner says yes.

**FIRST:** give the owner a short bullet list of what you will do, plus the best Claude model and effort level. Then stop and wait until he says go.

## Files here (`git fetch --depth 1 origin originals && git checkout FETCH_HEAD -- bosses/captain`, never commit the big ones on main)
- `captain_body.glb`: his body, made by the owner in Meshy (20 credits, Dec 29). 29,906 triangles, 57 loose parts, one material with color, roughness/metal and normal pictures. Not rigged. 1 unit tall, arms out and down, fingers curled with a gap for the shaft.
- `picture.png`: **the finished look to match**: tablecloth cape, anchor, chain, candles lit. Reference only.
- `clean_picture.png`: what Meshy got.

## Who he is
He sets the table for thirty every night and nobody eats. A gentleman who has run out of patience: proud, sad, dangerous. The old one is "too happy-go-lucky" for the dressed-up Keep (the owner, Dec 28).

## What Claude makes
1. **Rig** in Blender, fingers too. The coat's tails and the long hair get joints of their own. Never the Meshy rig.
2. **Tablecloth cape** as in picture.png: cream, lace edge, faded gold pattern, wine stains, held by two silver napkin rings and a chain across the chest. It moves. It hangs behind the arms. It hides the back of the coat, which is plain on purpose. In his entrance he sits with his back to the hero, so the cape and the crown are the first things one sees: make both look great from behind.
3. **New anchor** as in picture.png, about as tall as he is, slimmer than the old one, with barbed points and a big ring, plus the chain. He throws it.
4. **Seven flames** on the candles, alive but cheap. Idea, not decided: they go out one by one as he loses health.
5. **All his old blows** keep working: js/boss/drownedCaptain.js, js/boss/captainNear.js, js/data/captainNear.js, his seat js/boss/captainSeat.js and the entrance js/boss/acts/captainTable.js. Numbers of the fight stay.

## Small faults of the body (seen Dec 29, score 9 for the body)
- Black holes around the barnacles on his left shoulder: close them, or lay seaweed and coral over them.
- The two medals nearest the buttons (fork, knife) are tangled with the gold trim: replace all five with clean silverware.
- The tallest candle should stand at the front center. It sits a little to his left.
- The silver of the crown and the gray hair on top run into each other in color: darker, tarnished silver.
- The coat's metal/roughness was not checked in the game's light.

## Before you touch anything
The Keep and speed chat works on the Keep's files (message board in docs/ONE_WORLD.md, Dec 28, 11:55 pm). Check whether it is done, or write there first.
