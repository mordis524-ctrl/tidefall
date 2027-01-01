# The painted opening of Evershore (the owner's idea, Dec 31, 2026)
**State: second version, slower, 70.9 s, sent to him Dec 31, about 9:25 pm, not judged yet. With her voice and sounds, no music yet. Not in the game.** His words about the first one (60 s): "absolutely amazing and beautiful", but "she kind of rushes through her speech", 70 seconds are fine. So: every line 6% slower without getting deeper, her own pauses inside the lines longer, 0.75 to 1.05 s between the lines (was 0.3 to 0.65). Nothing recorded again. The first opening (77 s) stays untouched in ../opening: this one uses its voice, its sunrise and its shots 8 to 11.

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

**Files:** times.py = every time in one place, prep.py = cleans the paintings, wall.py = wall, torch, all movement (`python3 wall.py look 5.9 23.8` writes single pictures to /tmp/w/L), end.py, sound.py, build.sh = everything (about 10 minutes, `bash build.sh join` only joins and mixes again). pictures/ = his paintings as they came out of Flow.

- **Checked:** every half second by eye, no sudden jumps, her longer breaths are cut where she is silent. The giant's foot lands right before "creatures", the light on the gold with "treasures". **Claude can't hear:** the sounds are only measured. The loudest spot beside her voice is the giant's step at 47 s.
- **What did not work:** moving the meteor by bending the picture on the screen (the mountains bent too); the weight of the bend belongs to the painting, see p4. Cracks with soft curves looked like twigs.
- **Next:** his notes, then soft music under everything (his wish, quiet enough to hear her), then the cut to the game, then into the game behind a switch, can be skipped.
- Don't explain details of the pictures here, this project is public. What they mean is in the private story pages.
