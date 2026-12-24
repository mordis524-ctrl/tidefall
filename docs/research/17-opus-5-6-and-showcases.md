# 17. Using Opus 5.6 well, and the wildest browser work made with it

Research chat, Dec 23 2026. Advice only.

**How far to trust this**
- This was written by Opus 5.6, about Opus 5.6. Read it with that in mind.
- The model is very new. The best tips come from Anthropic, the company that makes it, tested by themselves. Most other guides repeat that one.
- **I did not play any of these games.** Likes, build times and "one prompt" are what the makers or list sites say. A viral clip says nothing about how it runs on a laptop.

## Tips, rated for Tidefall
Main source: [Getting the most out of Opus 5.6](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/) (Anthropic). Also the [official prompting page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6).

| # | Tip | Do we do it? | Score | Work | Could go wrong |
|---|---|---|---|---|---|
| 1 | **Speed jobs: measure first, fix the biggest cause, keep it only if it is clearly faster.** In their test it found the real cause 5 times out of 5 | Partly: tools/speed counts, nothing times | 9.5 | None, it's wording | Needs the speed meter (topic 16) |
| 2 | **Say what good looks like and how it will be judged, not the steps** | Partly: the 9 out of 10 bar | 9 | None | Too loose, and it changes things you like. Add "whatever I didn't mention stays as it was" |
| 3 | **Say where it has to run.** "60 frames a second on a laptop" gives very different work from "take as long as you need" | No, not in job texts | 9 | One line | None |
| 4 | **Show a picture instead of describing** | Yes, often | 9 | None | It copies the picture too closely |
| 5 | **Plan a second message with exact points,** not "make it better" | Yes | 9 | Your time | |
| 6 | **A fresh judge who hasn't seen the work,** two rounds at most | Yes, the blind scorer | 9 | Usage | More rounds cost a lot and gain little |
| 7 | **Say how much testing you want.** It tests more than older versions by itself | Partly | 8.5 | 4 lines in AGENTS.md | Too little testing on saves and co-op |
| 8 | **Start at medium effort, go higher only when medium was too shallow** | No fixed rule | 8.5 | None | |
| 9 | **Give long jobs a clock** ("aim for about 60 minutes") | No | 8 | One line | A few of their runs stopped before they were done |
| 10 | **For big Blender models: a list of parts with sizes first,** checked for overlaps, then build | Partly, tools/atelier scripts | 8.5 | Small | |
| 11 | Many helpers at once | Yes | 6 | High usage | One maker's Blender scene used [about 20% of a week on a Max plan](https://chaseai.io/blog/claude-3d-blender-threejs-workflow), with older models |

**What it means for your usage:** medium for normal building and fixes. High for speed work, bosses and anything where a mistake costs a day. Anthropic still suggests Fable for leading many helpers or days of work alone.

## The wild ones
You described something made with only code, Blender and sound. **Blackout District** fits that best: Blender run by script, and even the sound is made in code.

| Project | What it is | How they say it was made | For us |
|---|---|---|---|
| [Ashes of the Bells](https://claude.ai/artifact/Ac6BH9gFmiosVPYZGj2BZy) | Souls-like: parry, dodge, green fire, finishing moves, a boss with two phases | About 2 hours | **Play this first (9).** Closest to our boss fights |
| Dark Fantasy Boss Fight (Leo, video only) | Boss fight | 3 hours, Three.js, own shaders, models made by code | 8.5, watch the boss's light and size |
| [Blackout District](https://claude.ai/artifact/BTZFEzbxvXG497n3DkDDu2) | Rainy neon street shooter, breaking glass | 44 minutes, 20 helpers, **Blender by script, sound made in code** | 8 for wet floors and sound |
| [HARROW](https://opengame.io/g/z7fcke5zr5) | Horror, 8 chapters | 5.5 hours, 9 helpers, 173 models, one file of 119 MB | 6. A warning too: about 7 times our download |
| [Afterlight](https://vibegamer.io/game/afterlight-fps) | Golden sun temple, 10 waves, 2 bosses, a blessing between waves | Three.js, about 79 MB to load | 8 for warm light |
| [Standing Rain](https://rezait00.github.io/agent-demos/prompts/standing-rain/generations/opus-5.6-claude-code-team/standing-rain.html) | Storm on an oil rig. Hold a key and the rain stops in the air | 48 minutes, 3 helpers | **8.5.** A frozen moment would suit an ultimate |
| [Vivarium 12](https://vivarium-12.vercel.app) | 54-second scene, Blender and Three.js | One prompt, about 8 hours. I couldn't confirm which model | 7, for looking |
| [Spider Simulator](https://github.com/marginsystems/spider-simulator) | Tiny spider, big room. **Code is open** | Bounced light worked out in Blender, only the sun is live | **8.5.** Same idea as our title screen, for whole lands |
| [SUNEATER](https://suneater.egoist.dev) | Hoverbike chased by a giant sandworm | 50 minutes | 8 for how huge the worm feels |
| [Bike Around NYC](https://bikearoundnyc.com) | All of Manhattan | Over 100 helpers. Loading went from 48 to under 20 seconds | 6 |

Lists: [VibeGamer](https://vibegamer.io/model/claude-opus-5-6-games), [Three.js AI](https://threejsai.com/), [Flisk](https://websites.flisk.si/?kind=games&made=claude-opus-5-6).

## What they share
1. **Light first.** One strong light, dark around it, one glow color. (My reading of the descriptions and pictures, not a measured fact.)
2. **Blender for shapes, code for everything that moves.** That's already our way.
3. **Light baked in Blender** is why small scenes look rich. We do this on the title. For a boss room it would be 8.5: medium work, looks better and could need fewer live lamps. It can't change while you play, so the hero, the enemies and the tide still need live light.
4. **They are short.** Most show one place for a few minutes. We have many lands, saves and co-op, so our bar for loading and memory is harder.

## Lines to paste into jobs
- "This has to run at 60 frames a second on a normal laptop."
- "Measure first. Fix the biggest cause. Keep a change only if it is clearly faster, and show me before and after."
- "Whatever I didn't mention stays exactly as it was."
- "Test what you changed once. Test everything once at the end."
