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
| 6 | Out of the white: the broken land, and the sea pours in | First nobody talks, only water. Then: People call that night the Tidefall. | Flow, 1 video with start and end picture, see "The flood" | **next** |
| 7 | Sunrise, islands to the horizon, the music picks up | But that wasn't the end of the world ... a world of its own. | The end picture of shot 6, made alive here | open |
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

## The flood (shot 6): NEW PLAN, Dec 30, 0:28 am. This replaces everything under "older plan"
**He says pictures he puts into Flow don't show up at the moment, so prompts must work without a reference picture, and he wants only ONE picture for this shot,** with a much bigger crater and explosion. He has the prompt below. If the new picture is better than pictures/6_broken_start.png, it takes its place.
Pictures that Flow made itself are still in his Flow project: he can pick them there as the Start picture, without an upload.
Then one video prompt from that picture: the wave comes in, the cracks and the crater fill, the water rises and gets still, only the high pieces are left as islands. No end picture, so write out exactly how it has to look in the last second. If the end isn't clear enough as islands, cut to shot 7 while the water still rises. Shot 7 (sunrise, islands) then needs a picture of its own.

```
A wide 16:9 picture in a soft, hand-painted fantasy style, like a painted background from a beautiful anime adventure movie. Soft painted edges, rich colors, no dark outlines. It is NOT realistic and NOT a photo.

We look down from very high in the sky at a huge fantasy land at night, a few seconds after a gigantic meteor hit it. A long row of snowy mountains stands in the middle of the horizon, far away.

In the middle of the picture is one GIGANTIC round crater. It is enormous: it takes up almost half of the width of the picture. A whole city would look tiny inside it. The crater is very deep, with steep, broken walls of dark brown and pink rock, and its bottom glows bright orange and white-hot like melted rock. A tall column of fire, glowing dust and dark smoke rises out of the crater, high up into the sky. Huge chunks of rock and earth, some with grass and trees still on them, have been thrown up and hang in the air around the crater, with burning orange sparks between them. A wide ring of dust rushes away from the crater across the ground in every direction.

The land around the crater is completely shattered, like broken glass. Very wide, very deep black cracks run from the crater in every direction, all the way to the edges of the picture and back to the mountains. Orange light glows deep down inside the cracks. The cracks cut the whole land into many big, separate pieces with steep, broken cliffs. Some pieces are pushed up high, some have sunk deep, and many are tilted. There are wide gaps between all the pieces, and no two pieces are connected.

On top of the pieces, we still see bright green grass, light tan dirt roads that end at the edge of a cliff, and patches of round, puffy trees in pink, orange, purple and teal. Trees near the crater are knocked over, pointing away from it. A blue river is broken into pieces, and its water falls over the cliffs into the cracks.

In the front on the left and in the front on the right stand two small walled cities with cream stone walls and teal roofs. Both are dark, with no lights in the windows. Their walls are cracked, and some of their towers have fallen. A deep crack splits the city on the right in half.

Far away on the horizon, to the left and to the right of the mountains, a giant, dark blue ocean wave with a white top is coming toward the broken land. It stretches across the whole horizon.

The sky is dark purple and gray with heavy smoke clouds, lit orange from below by the crater. Orange light from the crater shines on the cliffs, the trees and the city walls.

The feeling is enormous, terrifying and beautiful, like the end of the world. No meteor in the sky, no people, no animals, no ships, no lighthouse, no moon, no islands in the sky, no text, no logo, no border.
```

### Older plan (start and end picture)
**Start picture, done:** pictures/6_broken_start.png (Dec 30, 9 as a picture). His worry: "not sure if this is enough". Right: it still looks like one land with a flood, all three cities are whole. So it is only the start. The end picture has to show the islands.

**End picture: he has the prompt below and brings the picture to the new chat.** Save it as pictures/6_islands_end.png. Reference for it: the start picture. If it sits a little differently than the start picture (mountains, camera), shift and scale it here until they match before he uses it, and send him the corrected one.

**Then the video prompt:** Frames, start picture in the Start box, end picture in the End box, 8 seconds, once. Camera locked. 0 to 3: the giant waves on the horizon rush in from the left, the right and behind the mountains, water shoots through the cracks and fills the crater. 3 to 6: the water rises fast, low land, roads, forests and the two near cities go under, the land breaks apart along the cracks. 6 to 8: the water gets still, only the high parts are left as islands, ending exactly on the end picture. In the cut: the first half second comes out of white (shot 5 ends white).

**The end picture is also the still for shot 7 (sunrise):** light grows from the horizon, colors get warm, slow rise, water glitters, all made here, no credits.

End picture prompt:
```
Use the attached picture for the art style and for the place. Show the exact same view from the exact same high camera, with the same snowy mountains in the same spot in the middle of the horizon. Keep the same soft, hand-painted fantasy look with soft painted edges and no dark outlines. This is hours later. The sea has covered almost everything.

Calm, deep blue water now fills the whole picture, from the bottom edge all the way to the horizon. The crater, the river, the roads, the low fields and most of the forests are gone, deep under the water. Only the highest parts of the old land still stick out, and they are now islands.

There are many separate islands with open water between all of them. The snowy mountains are now one big mountain island far away. The green hills with pink cliffs on the left, in the middle and on the right are now steep islands with broken pink and brown cliffs that go straight down into the water. On top of them are green grass and a few round trees in pink, orange, purple and teal. Between them and behind them are many smaller islands and single rocks, getting smaller and smaller all the way to the horizon, so it looks like they go on forever. No island is connected to another one.

The two closest walled cities are under water. In the same spots where they stood, only a few teal rooftops and the tops of three or four stone towers stick out of the water. The far city on the right stands on its own small island, dark, with one broken tower.

A few broken wooden boards and tree branches float on the water. The water is smooth and quiet, with soft reflections of the islands.

The sky is still full of dark gray and purple clouds, but they are starting to break open. There is a thin line of soft, pale gold and pink light along the horizon, right before sunrise. No rain and no embers.

The feeling is silent, sad and huge, but with a tiny bit of hope. No waves, no waterfalls, no fire, no smoke, no people, no animals, no ships, no lighthouse, no sun, no moon, no islands in the sky, no text, no logo, no border.
```
