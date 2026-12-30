# The opening movie of Evershore (Google Flow, started Dec 29, 2026)
**State: shots 1 to 5 are done and he likes them (27.7 s, no sound yet). Next: the flood.** He makes pictures and clips in Flow on his phone, Claude writes the prompts, cuts, repairs and adds the effects. Nothing is in the game yet.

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
| 6 | Out of the white: the broken land, and the sea pours in | First nobody talks, only water. Then: People call that night the Tidefall. | Flow, 1 video. Picture prompt below | **next** |
| 7 | Sunrise, islands to the horizon, the music picks up | But that wasn't the end of the world ... a world of its own. | Try it from one still picture here | open |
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

## The next picture (he has this prompt already)
Reference: pictures/5_meteor.png
```
Use the attached picture for the art style and for the place. Show the same land from the same high view, with the same snowy mountains in the middle of the horizon, but the meteor is gone. This is a few moments after it hit. Keep the same soft, hand-painted fantasy look with soft painted edges and no dark outlines.

The land has been shattered into many huge pieces. In the middle of the picture, where the forest and the bend of the river were, there is one giant, round, deep crater with a dull orange glow at the bottom. From the crater, long, wide, deep black cracks spread out in every direction like broken glass, all the way to the edges of the picture and back to the mountains. The cracks split the ground into about ten big, separate chunks of land with steep, broken brown and pink rock sides. Some chunks have sunk lower, some are pushed up higher, and some are tilted a little.

On top of the chunks, we still see green grass, pieces of dirt road that stop at the edge of a crack, and patches of round trees in dark pink, purple, orange and teal. The winding river is broken into pieces, and its water falls over the edges into the cracks like thin waterfalls.

The three walled cities are still there, but they are dark. No windows are lit. Some of the towers and walls have broken and fallen down, and the closest city is split in two by one of the cracks. There are no people.

Far away, along the whole horizon on the left and right side of the mountains, a long white line of sea foam is coming toward the land. It is one gigantic wave, still far away, stretching across the whole horizon.

The sky is dark purple and gray, with heavy smoke and dust clouds and a faint red glow behind them. Small glowing orange embers and pale ash float in the air. No stars.

The feeling is silent, sad and enormous. No meteor, no explosion, no big fires, no people, no animals, no ships, no lighthouse, no moon, no text, no logo, no border.
```
Then the video: the giant wave comes in and the water fills the cracks until the pieces are islands; it gets still at the end, a few rooftops and towers stick out. First 0.5 s fade out of white (shot 5 ends white).
