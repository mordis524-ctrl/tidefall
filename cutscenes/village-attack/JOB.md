# The attack on Halfstorm's village: the cutscene and a list of fixes (Dec 28, 2026, evening)
**State: the owner likes the cutscene and said yes to saving all of this. The list under "Proposed fixes" is NOT approved yet: it waits for his go.** Show him the list with the best model and effort, and start only when he says go.

Switch `villageRaid`. Code: js/land/newvale/raid/ (index.js = who does what when), js/data/land/newvale/raid.js (all numbers), js/data/raiders.js, js/land/foes/raiderBrains.js, valeBodies.js. Notes: docs/RAIDERS.md, docs/NEWBELLWAKE.md "The attack on the village".

## What he said
- The old film: "I'm embarrassed to put that in the game right now."
- This cut: "That feels pretty good to me ... I think this might be the way to make little things like this feel good ... we don't need a ton of them."
- The fight: they must walk instead of slide; nobody hanging out in the water where he can't hit them, he would rather have them come as you go; the big guy "should almost be like you can't even damage him, so he gets to the wall"; the glow on the eyes and the water on them make no sense; at a low level one of them keeps killing him (Claude's guess: the Cook). The four look rough to him.

## Proposed fixes (waiting for his go)
1. **The old film comes out** (`FILM`, the phase film), **`attack-cutscene.mp4` goes in** (11.5 s, 720p, its own sound). It plays the first time the attack starts, over the whole picture. Hold Space, or X on the controller, to skip; it can be paused; its loudness follows the game's sound setting. Load it before it is needed. If it can't play, the fight simply starts. It ends in black: after it the hero stands on the beach and the first group is already wading ashore. Not again after losing.
2. **Feet that don't slide.** Cause: `wade` plays at a fixed speed (RAIDER_BODIES) while `walkTo` and the orders move them at other speeds, on dry sand too. Tie the clip's speed to the meters walked, for all four; on sand their own `walking` clip.
3. **Nobody stands around in the sea.** Those with `waits: true` and the two of wave 0 stand where one can't hit them. Each group comes up close to the shore when it is its turn and walks at the hero. The two watchers only come at the end, for the farewell.
4. **One big Hauler, not two** (wave 4 `smash`, wave 5 `takes`). He can't be hurt (blows bounce off, one sees and hears it), goes through the barricade, reaches the wall, pulls Tess down. From then on he can be hurt, and that is how one saves her. A little faster with her than today (`TAKE.speed` .98).
5. **The Cook** hits softer and takes more from the front (`frontArmor` .55).
6. **More time between the groups at a low level:** `WAVES.most` 22 s sends the next group even if the last one still stands.
7. **Away with** the glow in front of their eyes (`eyes` in tide.js), the foam rings, the dark footprints and the bits of water that drop off them (`drip`). Simple soft ripples in the sea are fine.

**Not in it:** the zombie walk (moves/LIST.md on this branch) and new looks. Idea: the Hauler gets a new Meshy model first; Claude rigs it, never the owner on the Meshy site.
**Testing:** one whole fight by script, then he plays it himself.

## The files
- `attack-cutscene.mp4` the finished cut. `flow-gate.mp4`, `flow-sea.mp4` his two clips as they came out of Flow. `gate-start.png`, `sea-start.png`, `sea-end.png` the pictures from the game they were made from.
- `cut.py`, `snd.py` how it was cut (the paths are from that chat).

## How to make the next one
1. A clean picture out of the game without buttons is the start picture. For a character also an end picture: our own model as a dark shape, the camera closer than in the start picture.
2. Prompt second by second. Every object: what it looks like exactly and what it is fixed to. "Three lanterns" was not enough, Flow made up lanterns of its own that burst into flames.
3. Don't ask Flow for small changes (a light goes out, fog, darker): do them in the cut. Mute Flow's sound and make our own.
4. Give him the start picture, the end picture and the prompt, nothing else.
