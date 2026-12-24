# 19. Story cutscenes: the best-looking and fastest way

Research chat, Dec 23 2026. Advice only, no game code was changed. No story secrets in here. Builds on topic 9 (the opening movie) and topics 16 to 18 (branch `claude/research-speed`).

**How to read this**
- **Confirmed** = I read it in our code or on the linked page this week.
- **Guess** = my own estimate. All looks scores and all working times are guesses.
- I watched none of the linked videos, and I did not see our scenes in motion. I read our code and looked at still pictures.
- Prices are US dollars, read Dec 23 2026.

## The short answer
1. **Play the story live in the game, with our own people.** It is the fastest, it costs almost nothing, and it is the only way that shows each player's own hero.
2. **We already have most of it, in separate pieces.** The missing piece is one scene player that joins them.
3. **Our weak spot is faces.** Not one of our 77 models with bones has mouth shapes. Fix that before any big close-up.
4. For the two or three biggest moments, **film the same live scene picture by picture** at top quality. Blender is only for shots the game can't draw.
5. AI video is for planning. It drifts, it can't show your hero, and Steam players have already punished a game for it.

## What we already have (confirmed in our code)
| Piece | Where | What it can't do yet |
|---|---|---|
| A short film with smooth camera, title, sound and skip (one exists, 23 seconds) | `js/land/film.js` | Only the camera moves. No people, no voices |
| Boss entrances: camera cuts, light changes, body poses, name | `js/boss/entrance.js`, `js/boss/acts/` | Only for bosses |
| Talks: camera comes low, people walk up, 321 recorded lines (29 minutes) | `js/quests/`, `js/land/people.js` | One kind of shot. No close-ups made for a moment |
| A viewer with play, stop and a slider | branch `n13-viewer`, `js/boss/viewer.js` | Bosses only |
| Your hero with class, hair and colors | `js/heroModel.js` | |

**Three gaps**
- **Faces:** 77 rigged models, 0 with mouth shapes, 16 with a jaw bone (bosses, creatures and pets). In the textures I opened, a hero's face is a small patch of a 1024-pixel picture. A face that fills the screen will look soft and frozen.
- **Acting:** heroes have running, idle and fighting moves. Townspeople can walk, sit and kneel. Nobody can nod, reach out, turn away or hug.
- **Joining:** camera, people, voices and light are run by three different systems.

## All the ways, compared
One 30-second scene. "Claude" and "You" are working time, all guesses.

| Way | Looks | Claude | You | Cost per scene | Your own hero? | Same people every time? | Easy to change? |
|---|---|---|---|---|---|---|---|
| **1. Live in the game** | 8.5 now, 9 with faces | 30 to 60 min. The first one 2 to 3 hours, because of the scene player | 10 min: watch, give notes | About 500 voice credits, a few cents | **Yes** | **Yes, always** | **Very.** One line |
| **2. Our own game, filmed picture by picture** | 9 to 9.5 | Way 1 plus 1 to 2 hours, mostly waiting | 10 min | $0 | No, a movie is fixed | Yes | Easy, film it again |
| **3. Blender, on your PC** | 9.5 possible, 8 at first | 4 to 8 hours | 30 to 60 min, and your PC is busy | $0 plus power | No | Yes | Hard, render again |
| 4. Blender, in the cloud | Same | Same, plus **1 to 6 days** of rendering | 10 min | $0 | No | Yes | Very hard |
| 5. AI video | 7 to 8, but drifts | 30 min of prompts | 1 to 3 hours of trying and picking | About $1 to $5 per try, so $5 to $25 | No | **No, not reliably** | Hard, every try is different |
| 6. Painted pictures that move | 7.5 to 8 | 1 to 2 hours | 30 to 60 min making pictures | $0 on plans you have | Only as a shape | Mostly | Medium |
| **7. The mix:** live for the story, way 2 for the biggest moments | **9** | As above | As above | Almost $0 | Yes, in nearly all of it | Yes | Easy |

## What could go wrong
| Way | Risk | What we do about it |
|---|---|---|
| Live | Stiff bodies and dead faces | A few acting moves, mouths and blinks for people who speak |
| Live | Long hair, big weapons or tall classes break a shot | Check every scene with all 5 classes, weapon put away |
| Live | It stutters on a laptop | Same rules as a boss entrance: load first, one place, few lamps |
| Filmed game | A big download. A 30-second movie is about 20 to 40 MB (guess), and one of our lands loads 14 to 19 MB (topic 16) | Two or three movies at most |
| Blender | Our paint look and dark outlines have to be built again, so it can look like another game | Only for shots without our people, like sky, sea or huge things |
| AI video | Faces, clothes and weapons change between shots | Planning only |
| Painted | Feels cheap next to our 3D world. The opening movie is already decided as "not just pictures" | Only for legends and old tales |

## The details

### 1. Live in the game
- Loads almost nothing new: our recorded voices take about 0.6 MB a minute (confirmed), and the people and the place are already there.
- Fits a decision you already made: in co-op, each player can see the scene for their own answer. With movies, every answer would need its own movie.
- **One rule to look at again.** Today it says story cutscenes never show the hero, because every class looks different. That is right for movies. For live scenes it isn't needed, because the game knows your class, hair and colors. My suggestion: keep the rule for movies, drop it for live scenes. **Your call.**

### 2. Our own game, filmed picture by picture
- The clock moves one step, the game draws one perfect picture, and so on. It never stutters, however slow the computer is. Free Claude skills already work this way ([example, MIT](https://github.com/cumalibilgic/cinematic-3d-video)), and our scene viewer already steps the clock.
- It looks exactly like the game, only cleaner: more shadows, smooth edges, blur behind people.
- Topic 16 measured about a quarter to half a second for each picture without a graphics card. So 900 pictures are minutes to a couple of hours in the cloud, not days (guess, bigger pictures take longer).
- The same files work for TikTok, YouTube and a store page.

### 3. Blender
A 30-second scene is 900 pictures.

| Where | Per picture | 30 seconds |
|---|---|---|
| Fast mode (EEVEE), good card | [0.76 s](https://geturna.com/en/guides/eevee-vs-cycles), middle value of one service | About 11 minutes |
| Best mode (Cycles), good card | [5.5 s](https://geturna.com/en/guides/eevee-vs-cycles), same service | About 1.4 hours |
| A real Opus 5.6 film, on an NVIDIA L4 | [about 18 s](https://github.com/awesomeguy2323/magepunk-city-walk) | About 4.6 hours |
| Cloud, no graphics card | 2 to 10 minutes (guess) | 30 to 150 hours |

- [The fast mode needs a graphics card](https://geturna.com/en/guides/eevee-vs-cycles), so in the cloud only the slow one is left. **Claude can build the scene and test single pictures in the cloud. Your PC has to do the final render.** Your 3080 should land near the first three rows (guess).
- There is an [official Blender connector for Claude](https://www.xda-developers.com/connected-claude-to-blender-with-free-add-on-and-it-builds-3d-scene-from-one-sentence/), made by Blender's own team. It is free and works in the Claude desktop app. It would let Claude work in Blender on your PC, with your 3080. Not installed, not tested.

### 4. AI video
| Tool | Price | One 30-second try | Notes |
|---|---|---|---|
| Google Flow, Omni Flash 1.2 | [3 credits a second at 720p](https://support.google.com/flow/answer/16526234). Pro is [$19.99 for 1,000 credits](https://magichour.ai/blog/google-flow) | 90 credits, about $1.80, as three 10-second clips | Clips up to 15 s on paid plans, but [the last 5 seconds cost double](https://magichour.ai/blog/google-flow). 1080p is made bigger afterward, not drawn that way |
| Google Flow, Veo 3.1 Lite | [10 credits a clip](https://support.google.com/flow/answer/16526234), up to 8 s, 720p | About $0.80 for 4 clips | The better Veo versions left Flow on Dec 5 |
| Kling 4.0 | [15 credits a second at 1080p](https://www.solidlabs.com/blog/kling-ai-pricing) (reported, Kling only shows it on its button). Pro is $32.56 for 3,000 | 450 credits, about $4.90 | [30 seconds in one go](https://aliakbarfakhri.com/kling-ai-video-generator/). Best fit of the AI tools on paper |
| Runway Gen-4.5 | [$0.12 a second](https://dev.runwayml.com/pricing), plans from [$15](https://runwayml.com/pricing?amp=&amp=) | $3.60, from three clips | Its Act-Two copies your acting onto a picture for [5 credits a second](https://help.runwayml.com/hc/en-us/articles/42311337895827-Performance-Capture-with-Act-Two) |

- **This updates topic 9:** Flow now has Omni Flash 1.2 beside Veo 3.1 Lite.
- **The warning:** a studio had cutscenes made in its own engine, then replaced them with AI versions. [Players noticed at once](https://indieforgames.com/steam-ai-art-backlash/), because the character changed from shot to shot. That is one site's account.
- Steam wants AI-made things that players see or hear [to be named on the store form](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/). Our recorded voices most likely count too (my reading), so that form is coming either way.

### 5. Painted pictures that move
- ChatGPT paints, Claude cuts the picture into layers, and the game moves them. No extra app needed. The common app for this, Spine, is [listed at $379](https://digiclawstudio.com/blog/spine-essential-vs-pro/), and its cheap version seems to be gone since this month.
- **The best use is smaller: painted portraits with moods.** Four to six faces for each important person (calm, angry, sad, laughing) beside the talk window. It gives us feelings without 3D faces. **8.5**, about 20 minutes of Claude's time per person (guess).

## Helpers worth knowing
| Tool | What for | Price | Score for us |
|---|---|---|---|
| **Meshy text to motion** | "She slowly reaches out her hand." 2 to 10 seconds, two-legged bodies only. Already connected. The move may need fitting to our bodies | 3 or 10 credits, plus 3 to put it on a body (confirmed) | **9** |
| **[Rhubarb](https://www.abratabia.com/ai-talking-characters/best-lip-sync-tools.php)** | Listens to a voice file and writes down which mouth shape comes when. Done once, before the game | Free, [MIT](https://talking-avatar.dev/alternatives/10-best-open-source-lip-sync-alternatives-2026) | **9** |
| [ElevenLabs letter timing](https://www.runtheworld.ai/guides/lip-sync-from-text-to-speech-timings) | Says when each letter is spoken. Works for simple mouths | Part of their voice service. Not checked if our connection gives it | 8.5 |
| [wawa-lipsync](https://talking-avatar.dev/alternatives/10-best-open-source-lip-sync-alternatives-2026) | Moves the mouth live from the sound. Tiny (2.6 KB) | Free, MIT | 8 |
| [Rokoko Vision](https://uthana.com/resources/best-ai-motion-capture-tools) | You act it out in front of a phone or webcam, it becomes a 3D move | Free for 30 s a month, $12 a month for 600 s | 7.5, for a few special moments |
| [PoseCap](https://corridortech.github.io/PoseCap/) | The same, live inside Blender | Free, open source | 7, not tested |
| [DeepMotion](https://corridortech.github.io/PoseCap/) | The same, online | Free 60 s a month, **not for selling** | 5 |
| [ElevenLabs](https://elevenlabs.io/pricing) | Voices | $6 for 30,000 credits a month, $22 for 121,000. [10,000 credits are about 10 minutes](https://elevenlabs.io/text-to-speech) | Already in use |

- Acting it out yourself is good for hugs, falls and shaking hands. It costs your time, and the result still needs cleaning.
- **I would skip:** Theatre.js (topic 14 already said why) and moving to another engine only for cutscenes.

## What people really make with Opus 5.6
Makers' own words, from posts and lists. Likes don't mean it is good.

| What | How | Time |
|---|---|---|
| [Girl against a chained robot, 18 s](https://claude-motion.com/opus-5-6-videos) | Three.js | Not said |
| [Capybara against a warlord, 78 s anime fight](https://claude-motion.com/opus-5-6-videos) | Three.js | Not said, six teams of helpers |
| [Watchmaker's town, 20 s](https://claude-motion.com/opus-5-6-videos) | Not said | 50 minutes |
| [Flight between worlds, 90 s](https://claude-motion.com/opus-5-6-videos) | Not said | 30 minutes |
| [Steampunk city walk, 13 s](https://github.com/awesomeguy2323/magepunk-city-walk) | Blender by script, no bought models | About 2 hours for rendering alone |

**Tricks that show up again and again**
1. **Build it as a real scene, then step the clock and save every picture** ([1](https://github.com/cumalibilgic/cinematic-3d-video), [2](https://www.revid.ai/claude-3d-animation)).
2. **Check one still against a reference picture first,** fix the differences, then animate ([source](https://www.revid.ai/claude-3d-animation)).
3. **Pick the tool per shot,** not per film ([source](https://x.com/m4lkxx/article/2135324556688511312)).
4. **Short.** Most are 15 to 90 seconds, with their own small cast.

I found nobody showing a long, talking, emotional scene with fine faces made only by Opus 5.6. That doesn't prove there is none, but don't count on it.

## How small teams make people cry
**Looked up**
- **Expedition 33:** about 30 people made [more than four and a half hours of scenes](https://www.xsens.com/resources/best-motion-capture-solutions-for-indie-game-developers-in-2026), wearing a motion suit in the office and at home (the suit maker says so).
- A veteran developer described its trick: nearly all its scenes [work like theater](https://www.gamesradar.com/games/rpg/34-year-game-dev-veteran-says-clair-obscur-expedition-33-ruined-his-worldview-because-sandfall-had-a-bunch-of-junior-devs-finding-shortcuts-to-make-an-rpg-that-looks-aaa/). People talk to each other and hardly touch anything. Its enemies have no faces, so nobody had to animate them.
- It even builds its fight moves as [small movies inside the engine](https://www.unrealengine.com/developer-interviews/inside-the-development-journey-of-clair-obscur-expedition-33).
- **Hades:** [narration instead of long cutscenes](https://www.screenhub.com.au/news-article/features/digital/jini-maxwell/hades-greg-kasavin-breaks-down-supergiants-unique-approach-to-narrative-262459), full voices, and [59 painted portraits](https://mcvuk.com/?p=216051), from a studio of [fewer than 20 people](https://gamedeveloper.com/design/supergiant-s-fourth-outing-i-hades-i-introduces-a-more-mature-organized-dev-process).

**General knowledge, not looked up:** Undertale, To the Moon and Final Fantasy VI do it with tiny figures, music and silence.

**What we take from it**
1. **Two people, one place, one feeling.** No crowds, no stunts.
2. **Hide what we can't do.** Over the shoulder, from behind, a hood, a hand, a shape against the light.
3. **Silence before the important line.** One second is long.
4. **One small move at the right moment** beats ten: a hand that lets go, a head that turns away.
5. **One tune per person,** and it comes back when it hurts.
6. **30 to 60 seconds,** always skippable.

## Build this first
1. **One scene player.** A scene is one data file: camera shots, who stands where, moves, voice lines, light, sound. It joins `film.js`, the talk people and the boss scenes' camera. Medium, 2 to 3 hours (guess).
2. **Faces for people who speak:** five mouth shapes, a blink, and brows, made in Blender. Two people first, medium.
3. **Ten acting moves:** nod, shake head, look away, reach out, hand over, sit down, stand up, laugh, slump, turn back. Up to 130 Meshy credits, or free by hand in Blender.
4. **The viewer for all scenes,** not only bosses.
5. **An automatic check:** is the face in the picture, is something in front, does the camera go through a wall (the idea from topic 14).

## My top 3
1. **Live scenes in the game. This is the pick.** 9
2. **The same scenes filmed picture by picture,** for the two or three biggest moments and for trailers. 9
3. **Blender on your PC,** for one or two shots the game can't draw. 8

## The test: "The Lantern", 18 seconds
In town at dusk, behind a test link, not part of the story. The line is only a test line.

| Time | Picture | Sound |
|---|---|---|
| 0 to 4 | The camera glides down past the pink blossom tree and the lanterns | Wind, soft strings |
| 4 to 9 | An old townsperson walks in, stops, and lifts a lantern | Steps, a creak |
| 9 to 14 | Close, over your hero's shoulder. The mouth moves, a blink | "You're up late. Good. So is the moon." |
| 14 to 18 | **Your** hero, your class and hair, looks up. The camera rises and the game goes on without a cut | The music lets go |

- **Proves:** your own hero in a scene, a face close up, an acting move, a voice with a mouth, and the way back into the game.
- **Cost (guess):** 2 to 3 hours of Claude's time, 5 to 10 minutes of yours, about 50 voice credits, up to 26 Meshy credits.
- **It passes if:** you give it 8.5 or more, it looks right with all 5 classes, and it stays smooth.
- **If the face fails:** we keep live scenes, stay off close-ups, and use painted portraits for the feelings.

## Questions for the owner
1. May live scenes show the player's own hero? (My pick: yes. Movies still don't.)
2. Go for the test scene?
