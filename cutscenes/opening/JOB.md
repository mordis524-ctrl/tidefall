# The opening movie of Evershore (Google Flow, started Dec 29, 2026)
**State: shots 1 to 5 are done and he likes them. Shot 6, the flood, too: he said yes on Dec 30, 9:36 pm. 37.1 s together. Shots 5 and 6 have sound (flood_sound.py makes both in one piece), 1 to 4 are silent so far. Next: shot 7, the sunrise.** He makes pictures and clips in Flow on his phone, Claude writes the prompts, cuts, repairs and adds the effects. Nothing is in the game yet.

`evershore-opening-so-far.mp4` is the cut. `bash build.sh` puts it together again, `bash build.sh fx` also makes the parts with effects again. Tested. New shots go in at the end of build.sh.

## The words (locked by him, Dec 29, 10:43 pm: "Perfect")
> A long time ago, the world was one land, watched over by the gods. It was peaceful, and people were happy. Until the night everything changed.
> The Demon King waged war on the gods. And during his attack, he called down a meteor and shattered the land into a million islands. People call that night the Tidefall.
> But that wasn't the end of the world. The sea came in, and every one of those islands turned into a world of its own. Some of them have never even been on a map. There are creatures out there as big as mountains, and treasures people have died trying to find.
> You never know what you'll see on the next island. You could sail your whole life and still find something new.
> And it's out there right now, waiting for someone brave enough to see it all.

Never mention or show islands in the sky: the first one is a surprise.

## The shots
| # | What | Over these words | Made how | State |
|---|---|---|---|---|
| 1 | The one big land, through the clouds | A long time ago ... by the gods. | Flow | done, 9.5 |
| 2 | Wagon, bridge, three kids | It was peaceful, and people were happy. | Flow, only its first 4.6 s (later the wagon treads on the spot), colors a little richer | done, 9 |
| 3 | The girl and her father, the star | Until the night everything changed. | Flow, 1.22 times as fast, star's glow and white light: star.py | done, 9.5 |
| 4 | The old painting comes alive | The Demon King waged war on the gods. | One still picture, all movement in paint.py | done, 10 |
| 5 | The meteor falls and hits | And during his attack ... a million islands. | Flow, gets faster, sparks, shake, flash, ends white: meteor.py | done, 10 |
| 6 | Out of the white: the broken land, the sea pours in, mist, then calm islands | First nobody talks, only water. Then, over the many islands (from 32.8 s): People call that night the Tidefall. | Flow, one picture as Start, one video: flood.py, flood_sound.py | done, 9.5, he said yes |
| 7 | Sunrise, islands to the horizon, the music picks up | But that wasn't the end of the world ... a world of its own. | pictures/6_many_islands_end.png is the very last picture of shot 6: go on from exactly there, made alive here (calm() in flood.py moves the water and the clouds), no credits | open |
| 8 | An unknown island, something as big as a mountain walks in the mist | Some of them have never even been on a map ... as big as mountains, | Flow, 1 video | open |
| 9 | A dark ruin, one beam of light on a treasure | and treasures people have died trying to find. | Try it from one still picture here | open |
| 10 | A ship with full sails heads for an island one can't make out yet | You never know ... something new. | Flow, 1 video | open |
| 11 | Low over the sea to the home island with the broken lighthouse | And it's out there right now ... see it all. | Out of the real game: `tools/speed/harness.mjs`, zone `homeIsland` | open |
| 12 | Cut: Nolan opens his eyes, the game starts | | In the game | open |

After that: the voice, sound (water, wind, the roar and the boom, Flow's own sound is still in clips/), music, then into the game behind a switch, can be skipped.

**The voice:** Imogen on ElevenLabs, the British one, picked by him (Dec 29, 11:42 pm). Record sentence by sentence, never the whole text in one go. Another chat was on it: look there first, don't pay twice.

## How he works
- Flow credits are short: **pictures twice are fine, every video once.** Only again if a hand, a face or a shape is wrong. Too slow is no reason, we speed it up here.
- He gets one thing at a time: first the picture prompt, then the video prompt, each whole and ready to paste in a code block. Short replies with a rating out of 10.
- Picture: choose image, 16:9, reference picture. **Video: choose Frames, our picture in the Start box.** As a reference only, Flow made up a realistic world of its own.
- Every picture prompt: "the same soft, hand-painted fantasy look with soft painted edges and no dark outlines", reference = an earlier picture of ours. Every video prompt: "NOT realistic, NOT live action and NOT a photo", every two seconds written out, what must not change, what must not appear.
- **The whole opening keeps the look of shot 1.** Nothing fancier.
- Leave small details in the pictures as they are, they are there on purpose.

## The flood (shot 6), how it was made
- Start picture: pictures/6_crater_start.png (he made two, this is the better one).
- **The end was changed, 9:20 pm.** He said the end of Flow's video didn't feel like a million islands (about 20 pieces of one cracked plate). The words stay. The mist now opens on a new picture of his, pictures/6_islands_flow.png. isles.py puts 150 more islands into the distance, cut out of the same picture (pictures/6_islands_many.png). wat.py finds the water. flood.py starts close on the ring where the meteor hit and pulls back, so more and more islands show up.
- clips/6_flood.mp4, made once, as it came from Flow a 7. Wrong in it: flat white cartoon steam (2 to 4 s), the water runs backward and towers grow out of nowhere (4 to 6 s), the cities melt into trees (6 to 7 s).
- flood.py uses only 0.2 to about 4.4 s (1.2 to 1.4 times as fast) of it. The flat steam gets soft edges and painted light, it grows into a wall of mist, the mist covers the jump and opens on the islands.
- What did not work: filling in behind the steam with inpaint (gray smears), puffs with hard folds (looked like crumpled rock).
- Islands put in from one picture: big ones look for their place first, in groups, hazier with distance. Many tiny ones of one size look like specks.
- His note, Dec 30, 9:05 pm: "not bad", but the boom came after the hit. It sat at the start of shot 6. Now it is on the flash of the hit in shot 5 (25.63 s). A hit always needs middle tones too: he listens on his phone, which can't play the deep ones.

## The sunrise (shot 7): PLAN, not started, he has not seen it yet
Show him this as a short list with the best model and effort, then wait for his go.
- Words over it: "But that wasn't the end of the world. The sea came in, and every one of those islands turned into a world of its own." About 8 seconds.
- No Flow credits: made here from pictures/6_islands_many.png. It has to go on without a cut from pictures/6_many_islands_end.png, the last picture of shot 6. flood.py ends with calm(t) at zoom 1, t = (N - CLEAR) / 24: keep counting t from there, or the water and the clouds jump.
- The sun comes up behind the snowy mountains. Warm light runs over the water toward us and over the islands one after another, far ones first. Grass and trees get their full colors, the clouds turn gold and pink, the low mist glows and thins out.
- The camera stays or moves very slowly. The end must be bright and hopeful, the look stays that of shot 1.
- Sound: calm water goes on. The music picks up here later. After shot 7: the sound for shots 1 to 4 is still missing.
