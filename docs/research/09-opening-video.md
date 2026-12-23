# 9. The opening video

Research chat, Dec 22 2026. Advice only. Story secrets stay in the owner's story document, so the shot list below shows moods and places only and explains nothing.

## The short answer
1. **Make it inside the game's own engine, with models and camera moves from Blender** (9.5). It matches the game exactly and costs only time.
2. The best trick this gives us: **the movie ends on the title screen without a cut.** The camera just stops there.
3. About 60 seconds, no hero, almost no words, skip with any key.
4. Google Flow is good for planning and TikTok, not for the final movie. Since December it only makes 720p clips.
5. Finish first: the night title screen, the island, the boss looks and real sounds. A rough version can start now.

## The ways, compared
| Way | Looks | Cost | Good | Bad | Score |
|---|---|---|---|---|---|
| **In our engine, Blender motion** | Same as the game | $0, about 3 to 5 work batches | Small download, runs at any size, flows into the title, fix one thing without redoing the rest | Limited by what the browser can draw live | **9.5** |
| Blender film | Best possible | $0, plus nights of rendering on your PC | Film light, soft smoke, slow close-ups | The paint and outlines must be rebuilt in Blender. 60 s is a 40 to 80 MB file (my estimate). Any change means rendering again | 8 |
| Google Flow | Pretty but drifts | About $0.20 per 8-second clip on the $19.99 plan | Fast. Great for trying shots | Only Veo 3.1 Lite at 720p has been left in Flow since December 5 ([1](https://endless.app/blog/veo-pricing), [2](https://aliteq.com/veo-3-1)). The Captain would look a little different in every clip | 5 as the final, 8.5 for planning |
| Veo 3.1 through Google Cloud | Better, 1080p | $0.40 a second ([source](https://www.solidlabs.com/blog/veo-3-pricing)). 60 s is $24 per try, so about $120 for five tries of everything | Sharper | Same drifting problem, and it is a developer tool | 5.5 |
| Hire a studio | Best, with people | From roughly $4,000 to $6,000 a minute at the low end ([1](https://dev.to/genra_ai/ai-video-for-gaming-creators-make-cinematic-trailers-without-a-aaa-budget-13po)) to $20,000 and up for 3D ([2](https://pixune.com/blog/how-much-does-a-video-game-trailer-cost/)) | Real animators | Money, and it stops being ours | 4 |

These prices come from blogs and sellers. Check the real page before paying.

Even a big studio works this way: Creative Assembly makes most of its movies with the game engine and only about one pre-rendered one a year ([Creative Bloq](https://www.creativebloq.com/advice/how-to-design-video-games-cinematics-you-wont-want-to-skip)).

## The movie: 62 seconds
Never the hero, not even hands, because every class has different ones. When it is "you", the camera is your eyes.

| Time | Shot | Sound |
|---|---|---|
| 0 to 6 | Black. One bell, far under water. Slowly, bubbles rise past us | The bell, then nothing |
| 6 to 14 | We drift over a sunken town. One by one, lanterns light under the sea, as if someone walked past them | Low strings, a hum |
| 14 to 22 | Up through the water into night. The lighthouse beam sweeps over us | The wave breaks, music opens |
| 22 to 30 | The Drowned Keep. A huge figure lifts a lantern, seen only as a shape | A chain dragging |
| 30 to 36 | Ice. Something moves inside the wall. One crack | Three knocks |
| 36 to 42 | Fire. A hammer comes down. Sparks fill the picture | The blow, silence |
| 42 to 50 | The sparks become stars, then pink petals over Bellwake Vale. A sky whale passes over the moon | Music at its biggest |
| 50 to 57 | Dark. Water sounds. Eyes open: a beach at night. A small crab looks at us and runs. A blue butterfly crosses | Heartbeat, gulls |
| 57 to 62 | We look up. The castle, the lighthouse, and far out one tiny boat with a warm lantern. The logo lights up in the sky. **This is the title screen.** The menu fades in | One last bell |

Five things that already exist and can star in it: the Blender bosses, the whale, the butterfly (js/fx/butterflyLook.js), the lighthouse beam (js/title/lighthouse.js) and the boat. The boat's idle clip is called `idle_bob`.

## Ideas
| Idea | Score | Cost |
|---|---|---|
| Ends on the live title screen | 9.5 | Medium |
| The same shots play as a silent loop when the title is left alone for a minute | 9 | Small |
| Only the first time. Later it is under "Extras" | 9 | Small |
| Black bars that slide away when the menu comes | 8.5 | Small |
| One spoken line in the dark, "Wake up" or nothing at all | 8 | Small, voices come last |
| Saved as a file too, for YouTube, TikTok and a store page | 9.5 | Small once it exists |

## What will NOT work for us
- **Showing the hero from behind.** The player has not made one yet.
- **Telling the backstory with text.** Nobody reads it, and it gives things away. Mystery is stronger.
- **Loading the whole game before the movie.** It needs its own small set. Aim for under 12 MB.
- **Mixing AI clips with our models.** People see the change at once, and "AI slop" is the first thing they would say.
- **Starting the final version now.** Every look change in topic 10 would break it.
- **Sound that starts by itself.** Browsers block sound before the first click. So: a quiet "press any key" first, then the movie.

## Build this first
1. **A moving sketch (small, can start any time).** Nine still pictures or grey boxes with the right timing and a rough Suno track, 62 seconds. Google Flow is perfect here. The owner watches it and we fix the story of it while changes are free.
2. **The player:** new `js/movie/player.js` (a list of shots: seconds, camera path, what plays, sounds, fade) and `js/data/movies/opening.js`. It draws through the title's own renderer, the way `titleFrame` does (js/title/titleScene.js), so the hand-over is invisible. The same player can run later story scenes.
3. **Camera paths from Blender:** animate one camera there, export it as GLB, and the player reads the clip. Handmade code cameras always feel stiff.
4. **Build the shots back to front.** The last shot is the title screen, so that one is nearly free. Then the three bosses (their roar clips exist), then the sea.
5. **Skip:** any key after 1 second jumps to the title. Save `seenOpening` beside the settings, not in a hero.
6. **Make the video file:** step the clock 1/60 s at a time, save each picture, and join them with ffmpeg. It will be perfectly smooth, even on a slow computer.

**Must be finished before the final version:** the night title screen (in the current big build), the Captain, Ice Giant and Tyrant entrances (topic 2), the look pass on the Keep (topic 10), real sounds, and a music track made for it.

## Questions for the owner
1. Is "no explanation, only mood" right for you?
2. One spoken line, or no voice at all?
3. Should the three bosses be shown, or stay a surprise? (My pick: only their shapes, 9.)
4. Will you make the 62-second track in Suno, with a big rise at second 42?
