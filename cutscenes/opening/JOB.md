# The opening movie of Evershore (Google Flow, started Dec 29, 2026)
**There is a newer version, told on a painted wall: ../opening-painted/JOB.md (Dec 31, 9 pm, his idea). It still needs the voice, shot 7 and shots 8 to 11 from this folder, so delete nothing here.**
**State: shots 1 to 11 are done and the voice is approved (Dec 31, 2026, 5:48 pm). About shot 11 he only said that apart from two voice lines (changed since) "it feels alright". 77.3 s together, with the voice: evershore-opening-with-voice.mp4, made by build.sh. Shots 1 to 4 have only the voice so far. Next: sound for shots 1 to 4, then soft music under everything (see "The music"), then shot 12 in the game, then into the game behind a switch.** He makes pictures and clips in Flow on his phone, Claude writes the prompts, cuts, repairs and adds the effects. Nothing is in the game yet.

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
| 7 | Sunrise, islands to the horizon | But that wasn't the end of the world ... a world of its own. | No credits, one painting: sunrise.py, sunrise_sound.py | done, 9.5, he said yes |
| 8 | An unknown island: three peaks over the mist, a heavy step, the mist tears open, the mountain is a walking giant | Some of them have never even been on a map (peaks only) ... There are creatures out there as big as mountains, (from the first step on, 49.65 s) | Flow, one picture as Start, one video: giant.py, giant_sound.py | done, 9.5, he said yes |
| 9 | A dark ruin, one beam of light on a treasure | and treasures people have died trying to find. | No video credits, one picture: ruin.py, ruin_sound.py | done, 9.5, he said yes |
| 10 | A ship with full sails heads for an island one can't make out yet | You never know ... something new. | Flow, one picture as Start, one video: ship.py, ship_sound.py | done, 9.5, he said yes |
| 11 | Low over the sea to the home island with the broken lighthouse | And it's out there right now ... see it all. | Filmed in the real game: island_film.mjs (uses `tools/speed/harness.mjs`, zone `homeIsland`), island.py, island_sound.py | done, 9.3 |
| 12 | Cut: Nolan opens his eyes, the game starts | | In the game | open |

After that: the voice, sound (water, wind, the roar and the boom, Flow's own sound is still in clips/), music, then into the game behind a switch, can be skipped.

**The music** (his wish, Dec 30, 11:17 pm): soft music over the whole opening, like the opening cinematic of a video game, quiet enough that one hears her talking. Not super loud. It goes under the voice and the sounds of the shots, so mix them together at the end.

**The voice:** Imogen on ElevenLabs, the British one, picked by him (Dec 29, 11:42 pm). Record sentence by sentence, never the whole text in one go. **All ten lines are recorded and paid for** (Dec 29, he likes all but "People call that night the Tidefall", she gets too quiet there; he wants to hear it with the film first). They are in his ElevenLabs flow `bWjSCvaOTiknrKzl1mQa`, one box per line.
- **They are saved now** (Dec 31, 2026): voice/1.mp3 to 10.mp3, in the order of the words. The list of all lines is voice/LINES.md.
- **Rule for every new line, any character:** save it here once he has heard it, in the same chat that recorded it. "Yes", "save" or anything other than "redo it" means save. "Redo it" means don't save that take. If he moves on or the chat wraps up without a word about a line, save it anyway and mark it "no verdict yet". One file per line, and add it to LINES.md. Later chats can't get a link to old recordings.
- **On the film since Dec 31, 5:30 pm, approved.** build.sh makes evershore-opening-with-voice.mp4 at the end (not kept on GitHub, it takes seconds: `python3 voice.py evershore-opening-so-far.mp4 evershore-opening-with-voice.mp4`). The times of all lines are in AT in voice.py.
- She finishes "shattered the land", then the meteor hits (25.63), "into a million islands" comes over the last of the boom. Line 8 is cut in two of her pauses for map, creatures and treasures. Line 10 is cut in one: "waiting for someone..." takes us through the ring to the lighthouse.
- His notes, Dec 31, 5:26 pm: "Until the night everything changed" has to sound like the first two lines, and the Tidefall line like all the others; "besides that, it feels alright". Both recorded again, warm (voice/LINES.md). `[quietly]` and `[softly]` make her breathy, she falls out of the story: stay with one tone for a narrator. Louder does not help there, a new take does. He took the picks (3b, 6a): "Your pick is perfect".
- Checked by measuring only (word times, loudness against the sea and the boom), Claude can't hear. Shots 1 to 4 still have no sound under her voice: make that next, then the music.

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

## The sunrise (shot 7), how it was made
- 10 s, no Flow credits, from pictures/6_islands_many.png. `python3 sunrise.py still` or `look 0 100 239` writes test pictures to /tmp/w (make that folder first).
- day() paints the same picture again in full morning light (sky, sea, land, mountains each on their own, colors of shot 1). The light then goes over from the old picture to the new one: sky from the sun outward, sea and islands from far to near, every island a little as a whole.
- It uses flood.py's own water, clouds and glints and keeps counting its time, so nothing jumps. What the compression of parts/6_flood.mp4 left over fades away in the first half second. Checked: no jump at 37.08 s.
- At the left edge the drifting clouds showed a mirror image. pad() puts a piece of sky there instead.
- The light on the water: noise in perspective, short and flat. With tall ripples it looked like white blobs.
- The last picture is pictures/7_sunrise_end.png. The water sound fades out in the last half second of shot 7. If water goes on in shot 8, start it under that fade, as sunrise_sound.py does.
- Still open: the voice, the music (it picks up in shot 7), the sound for shots 1 to 4.

## The giant (shot 8), how it was made
- 8.5 s. pictures/8_giant_flow.png is his picture from Flow (he made two, this is the better one). The giant looked too close and too sharp, so giant_picture.py pushed him far away with haze and mist: pictures/8_giant_start.png. That was the Start picture for the video.
- clips/8_giant.mp4, made once, as it came from Flow an 8.5. Shape, legs and walk are right, the camera never moves. Wrong in it: curly cartoon puffs after the steps, birds that cross his face or melt on his body.
- giant.py: slow until the first foot lands (picture 57), then as it came. `python3 giant.py look 0 90 100 204` writes test pictures to /tmp/w. The full render takes about 3 minutes.
- The mist is a layer of its own: behind the cliffs, the forest and the birds (mask from the clip itself), in front of him. Its color comes from the sky of the picture with the giant filled out. Its shapes are round heaps with soft creases, lit from the upper right. Plain noise looked flat and empty.
- First only the peaks look out. After the step the mist opens in this order: front leg, neck, head last. Just fading the head in looked like a ghost.
- Steps at 3.17, 6.96 and 7.5 s of the shot: a small bump of the camera, mist pushed outward, leaves shake, sound. The steps also have middle tones, for the phone.
- It blends over the last 0.6 s of shot 7. The sound fades out in the last half second, so shot 9 can start in silence or under that fade.
- The giant is calm, not evil. Three peaks, two branch horns, golden eye, long tail. If he ever comes into the game, this is his look.

## The ruin (shot 9), how it was made
- 6.5 s, from pictures/9_ruin_flow.png (Flow, first try, painted on purpose WITHOUT a light beam, evenly lit). Everything that is light is made in ruin.py. `python3 ruin.py look 30 66 104 150` writes test pictures to /tmp/w. The full render takes about 3 minutes.
- Order follows the words: "treasures" = the beam opens on the chest. "people have died trying to find" = the camera pulls back, the light of the gold reaches the swords, helmets, shield and red cape. First idea was a beam that wanders over the helmets to the gold: wrong order for the words.
- Every picture point has a rough place in the room (floor, pillars, steps, chest traced by hand). So beam, shadows, gold light and dust fall right. Trace the outlines exactly: a rough outline shows up as a bright edge next to the steps.
- It blends over the last 0.6 s of shot 8. Last picture: pictures/9_ruin_end.png. The sound fades out in the last half second, so shot 10 can start with water under that fade.

## The ship (shot 10), how it was made
- 8.5 s. pictures/10_ship_flow.png is his picture from Flow (he made two, this is the better one). The island was too clear, so ship_picture.py put it into the mist: pictures/10_ship_start.png. Too much mist made it look like a cloud in the sky, its foot has to stand in the sea.
- clips/10_ship.mp4, made once, as it came from Flow an 8.5. Ship, masts, sails and island hold still and stay right. Wrong in it: at 5.4 s the foam at the bow suddenly disappears, and the water is slow.
- ship.py stitches three clean pieces: pictures 4 to 95, 148 to 183, 46 to 130. The joins are where the foam at the bow is low. A join in the middle of a splash shows. In a join the two ships are bent into each other (optical flow), a plain fade gave double masts and a double flag.
- The water runs about 1.75 times as fast as Flow made it, the ship rocks at its own speed. Every patch of water is pushed along the way it already flows and starts over at its own time.
- New in it: mist drifting in front of the island, the light behind it and on the water grows, the camera follows a little closer.
- `python3 ship.py look 0 60 112 203` writes test pictures to /tmp/w. The full render takes about a minute.
- It blends over the last 0.6 s of shot 9. Last picture: pictures/10_ship_end.png. The sound fades out in the last half second, so shot 11 can start with water under that fade.

## The home island (shot 11), how it was made
- 9.25 s, no credits. Low over the sea, through the broken ring of the old tower on the long sand, up to the lighthouse, where the camera comes to rest. Shot 12 (Nolan opens his eyes) can cut in right there.
- `GAME=<the game, branch main> THREE_DIR=<node_modules/three 0.170> W=1920 node island_film.mjs /tmp/w/raw` films it, about 15 minutes. With seconds behind it (`... /tmp/w/f 0 2.5 5.4`) it only takes those pictures. The flight is island_keys.json: seconds, meters out along the long sand, meters aside, height, turn away from the lighthouse, up and down, lens. `air` = seconds, thickness of the mist, how much of the morning light.
- **Nothing in the game was changed.** Finer waves, strokes of foam, the warm sky and the sun behind the island are only put on in the page that is filmed. The hero, the menus and the petals are hidden. No islands in the sky.
- **The handover from the ship:** the horizon, the sun's path on the water and the island lie on the same spot as in pictures/10_ship_end.png, so in the 0.8 s fade the ship melts away and the misty island turns out to be the real one. If the start of the flight is changed, line these three up again.
- island.py: a fine brush over the picture (strong at first, light at the lighthouse), greener sea and the mist of shot 10 for the first seconds. `python3 island.py look 0 30 60` writes test pictures to /tmp/w. A big brush turned the island into blocks: keep it small.
- What did not work: foam that is long in the direction of the flight looks like worms, it has to lie across.
- Checked: no jump between any two pictures, shots 1 to 10 the same as before (51 dB or better). **Weak:** the pink patches of light on the water are a little flat between 1 and 3 s.
