# The painted opening of Evershore (the owner's idea, Dec 31, 2026)
**State: sixth version, 75.5 s, Dec 31, about 11:15 pm: the fifth version with music, `evershore-painted-opening-music.mp4`. Sent to him, his verdict is still open. Not in the game.** (`evershore-painted-opening.mp4` = the fifth, without music.) What he said:
- First version (60 s): "absolutely amazing and beautiful", but "she kind of rushes through her speech", 70 seconds are fine.
- Second version (71 s, her lines 6% slower, longer breaths inside them): worse, "she has like a weird echo about it". **Never stretch her voice.** His way: the lines stay as recorded, more room between them, let the scenes breathe.
- Third version: the recordings untouched, 1.3 to 1.7 s between the lines, 2.5 s when the meteor hits. To change the pace, only move SPEAK and the picture's times in times.py.
  His verdict on it: "That feels very good", "way better". **Her pace is settled.** Missing was only a title card, "Evershore, Isles of Discovery", at the lighthouse.
- Fourth version: title.py. After her last word the camera tilts up into the sky (made there, the game's picture ends at the top edge), the game's own gold logo lights up, the line under it in Fraunces, a blue butterfly lands on the last e. Then it fades to black, ready for Nolan opening his eyes. The islands-as-letters card of the branch evershore-title-card is not used here.
  His verdict: "pretty good, and I think it's almost perfect". Only the giant's eye warped.
- Fifth version: giant_clean.py. In Flow's video birds flew over the giant's face and melted into his eye, nostril and mouth. Now one clean picture of his head stays on him and follows his movement, the birds come out from behind him. Everything else and the sound are the same.

**The idea:** the Seer tells something that happened over a hundred years ago, so we see it as old paintings on one long wall. A torch walks along it. On "But that wasn't the end of the world" the painted islands turn into the real ones. His reason: the old one had silent spots that felt dead. Here her voice sets the pace.

Seconds of the first version, the wall's own clock. times.py (`warp`) turns them into the film's time.

| Seconds | What | How |
|---|---|---|
| 0 to 7 | The old world, ten gold circles light up on "watched over by the gods" | painting 1 |
| 7 to 10.5 | The wagon and the three kids | painting 2 |
| 10.5 to 13.5 | The girl and her father, the star | painting 3, star turned around: it falls to the right, like the meteor |
| 13.5 to 17.5 | The Demon King and the gods | painting 4, from ../opening |
| 17.5 to 23.4 | The meteor | painting 5 |
| 23.4 to 25.7 | It hits, the wall cracks, the torch goes out. **The only long silence, on purpose** | painting 6 |
| 25.2 to 28.5 | The wave, the windows go dark on "Tidefall" | painting 7 |
| 28.5 to 37 | The islands, then they turn real | painting 8 with 63 more islands, then ../opening/parts/7_sunrise.mp4 |
| 36.5 to 60 | Giant, treasure, ship, home island | the old shots, cut and sped up (end.py) |
| the end | The title over the lighthouse | title.py, title/ has the logo and the letters' font |

**Files:** times.py = every time in one place, prep.py = cleans the paintings, wall.py = wall, torch, all movement (`python3 wall.py look 5.9 23.8` writes single pictures to /tmp/w/L), end.py, sound.py, build.sh = everything (about 10 minutes, `bash build.sh join` only joins and mixes again). pictures/ = his paintings as they came out of Flow.

- **Checked:** every half second by eye, no sudden jumps, her voice in the film is the recording at its own speed (compared, first and last words). The giant's foot lands right before "creatures", the light on the gold with "treasures". **Claude can't hear:** the sounds are only measured. The loudest spot beside her voice is the giant's step at 46.3 s.
- **What did not work:** moving the meteor by bending the picture on the screen (the mountains bent too); the weight of the bend belongs to the painting, see p4. Cracks with soft curves looked like twigs.
- **The music** is in: music.py, music/the-legend-of-the-sailing-sun.mp3 (his, from Suno; he chose it himself, there is no second song to compare). `mkdir -p /tmp/w && python3 music.py` mixes it and lays it on the untouched picture, about a minute. All cuts lie on the first beat of a bar:

  | Film | Song | |
  |---|---|---|
  | 0 to 27.66 | 0 to 27.66 | as it is, dark by itself at 17.4. Off at the hit, silent until 30 |
  | 30 to 46.21 | 35.07 to 51.28 | dull under the wave, opens at 36.1 (song 41.17, the change to D major) |
  | 46.21 to 66.36 | 52.97 to 73.12 | one bar left out; more low end at 46.2 for the giant; sea at 52.9, the soft part at 61.3 |
  | 66.36 to 73.1 | 39.48 to 46.2 | the lead-up and the big change once more, on the title |
  | 73.1 to 75.5 | 84.04 on | the last chord, out from 74.3 |

  14 to 21 dB under her voice, a bit up between her phrases, full only on the title. **To change the loudness:** DUCK (how far down while she talks) and LEVEL (each part) in music.py. Claude can't hear it, all of it is measured.
- **After that:** the cut to the game, then into the game behind a switch, can be skipped.
- Don't explain details of the pictures here, this project is public. What they mean is in the private story pages.
