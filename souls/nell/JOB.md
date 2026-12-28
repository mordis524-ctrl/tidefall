# JOB: Nell's real body in the soul fight demo

Written with the owner, Dec 27. Repo mordis524-ctrl/tidefall, branch main. The game's public name will be Evershore.

**FIRST:** read what you need (list below), then give the owner a short bullet list of what you will do, plus the best Claude model and effort level. Then stop and wait until he says go.

## The files (branch `originals`, the owner attaches nothing)
`git fetch --depth 1 origin originals && git checkout FETCH_HEAD -- souls/nell`, and never commit these big files on main.
- souls/nell/nell_body.glb: her model from Meshy (29,725 triangles, 22 MB, 4K textures, no skeleton, arms held out and down)
- souls/nell/look_with_wave.png: her finished look, with the wave cape and the oar. **This is the goal.**
- souls/nell/clean_picture.png: the picture Meshy got

## Who she is
Nell is the first soul players ever get, so she has to look amazing and make people want to find the next one. She was a strong young boat rower who drowned in the flood a hundred years ago. She wears the wave that drowned her as a cape. She is brave, stubborn and warm.

## Read only what you need
- docs/SOUL_DEMO.md, js/data/soulDemo.js, js/soulDemo/souls.js, js/soulDemo/looks.js
- docs/SHARED_MOVES.md (the shared 52-bone hero skeleton and how the Warrior's moves are fitted to others)
- docs/ONE_WORLD.md: the rules and the message board. Check the board before you touch shared files. **The soul fight chat works in the same files:** its plan in docs/SOUL_DEMO.md ("His first playtest") may be decided or half built by now. Go by the newest state, and if it is being built right now, tell the owner before you start.

## What to build
1. Shrink her: 2.5 MB or less in all. Face, hands and jacket stay clean, she stands close to the camera.
2. Paint: remove the small dark smudges by her ear, on her jaw and on her collar. Make the red jacket and blue trousers a little richer, so she fits next to Mistralune and Clockmane. Soften the drawn dark lines if they look dirty in the game. Keep her freckles, green eyes and small smile.
3. Skeleton: rig her in Blender on the heroes' shared skeleton with finger bones, so she can use the Warrior's two-handed moves. No Meshy rig, no credits. Check shoulders, elbows, wrists, fingers, hips and knees in the middle of moves. No broken wrists, and the rope belt must not cut through her.
4. Oar: a big, heavy wooden oar like in the picture, a little taller than she is, its cracked blade repaired with iron bands. Both hands really hold it when she swings.
5. The wave cape, the most important part: one huge wave hangs from her left shoulder, sweeps down behind her and curls up on the other side, higher than her head, with a thick white foam edge. Deep blue at the bottom, clear turquoise near the top. It always moves like real, heavy water: it rolls, the foam runs along the edge, it swings after her when she turns or runs. It never touches the ground. One big simple shape, not lots of small splashes. It must look great from behind, that is how players see her most.
6. The wave is part of her powers. Normal hits swing the oar with a bit of the wave behind it. Wave Push throws the wave off her shoulder at the enemies, and it grows back right after. Tidal Surge makes the whole wave rise up huge first. Safe Harbor starts from her wave too. Damage, timing, buttons and rings stay as you find them.
7. Her hair floats slowly, as if she were still underwater.
8. She is NOT a see-through blue ghost anymore. Her real colors, solid and bright. A soft edge of light and the wave are enough to show she's a soul. She still fades when she gets too close to the camera, so she never blocks the view.
9. Give her life: a relaxed stand with the oar on her shoulder, a look toward the hero now and then, a short happy moment after a win.

## Don't change
- Wick stays a stand-in. Leave room so his real body can go in the same way later.
- The hero's sword swings and dodge, the camera, the enemies, the fight numbers.
- Enemy attack warnings always stay easy to see. The wave never covers them.
- Everything stays behind the switch `soulDemo`, off for everybody else.

## Speed
Smooth on a medium gaming PC. Compare the drawing cost of the fight before and after and tell him both numbers. Nothing gets built during a fight. A simpler wave for Low graphics.

## Quality
Nell and her wave: at least 9 out of 10. Compare her with the picture from the front and from behind. Be honest about anything below 9 and say what would fix it. Don't settle for AI average.

## When you're done
- Merge into main with the switch off, once your checks pass.
- Update docs/SOUL_DEMO.md, docs/TEST_LINKS.md and HANDOFF.md, and post a short note on the message board.
- In the story document (https://claude.ai/artifact/8x7gjs8bn9aREVpqRVaepU) add: Nell is the first soul players get, who she is, and that she wears the wave that drowned her. Hidden morality: no change.
- No screenshots. One full clickable link to play the fight, and at most three things to look at.
- Tell him plainly what you couldn't check.
