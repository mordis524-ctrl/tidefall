# 18. Attack effects, buttons and boss fights: the next step up

Research chat, Dec 23 2026. Advice only. Builds on topics 1 and 2 and leaves out what is already live. **You like the new spin, so nothing here replaces it.** These are for later.

**How far to trust this:** checked against our code. Scores are my opinion. "Own idea" means no source. Nothing was judged in motion.

## What we already have
Hit freeze, shake, lean and flash by weight. Ultimates with a dark moment and their own shapes. Cracks and scorch marks that stop at the edge of the ground. Glowing blade trails. Boss warnings on every hit, strings of two or three moves, a real opening of 1.3 to 1.5 seconds after, three phases, entrances.

So the next step is not "more particles". It is **the world reacting**.

## Effects
| # | Idea | Do we have it? | Score | Work | Could go wrong |
|---|---|---|---|---|---|
| 1 | **The air bends.** A ring of wavy air rolls out from an ultimate or boss slam | No | 9 | Medium | It must not bend warning marks. Off with "reduced flashes" |
| 2 | **Spells that grow along the ground.** Small near you, huge at the far end | Partly, Spike Trail | 9 | Small to medium | Big ends can hide enemies |
| 3 | **Cracks that glow, then cool to dark stone** over 3 seconds | Partly, ultimates | 8.5 | Small | At most 6 at a time |
| 4 | **Leap: a hang in the air, then the slam.** A shadow shrinks under you, 0.1 s stop at the top, loose stones hop at the landing (own idea) | Landing burst only | 8.5 | Small | A real pause feels slow. Only the body holds, never the controls |
| 5 | **Elites and bosses burn away** from the edges in glowing flakes | Bosses have scenes, elites no | 8.5 | Medium | Normal enemies keep the quick poof, as you decided |
| 6 | **A beam in three layers:** white core, color, soft halo, with light pulled in first | No beam yet | 8.5 | Medium | A boss beam needs a long warning |
| 7 | **Ground lit by painting, not by lamps** | One shared lamp | 8.5 | Small | Goes with the lamp job in topic 16 |
| 8 | **Spin: the last turn is the big one.** Leaves and dust pulled in, then thrown out (own idea) | No | 8 | Small | Only if you want more, you like it now |
| 9 | **Rain, petals or sparks stop in the air** for half a second in an ultimate, then rush out | No | 8.5 | Small to medium | Only the weather stops, not the fight |

**Sources**
- 2, 3 and 6: [Elemental Sandbox](https://gitee.com/llsm_admin/LinearAbiltyCastingThreeJS) (listed as MIT, Three.js). Its Frost Lance, Cinder Fall and Nova Beam do these. It also makes six lamps at the start and never adds one. The page is a copy without the author's name, so find the original before using any code.
- 5: [Codrops, dissolve effect](https://tympanus.net/codrops/?p=86603), step by step.
- 7: The Lost Storm, `src/render/ground-light.ts` ([MIT](https://github.com/marginsystems/the-lost-storm)).
- 9: the frozen rain in [Standing Rain](https://rezait00.github.io/agent-demos/prompts/standing-rain/generations/opus-5.6-claude-code-team/standing-rain.html).

**How to do number 1 cheaply:** no extra picture pass. js/graphics/post.js already ends with a painted step for most lands. Let it take up to three waves (place, size, strength) and shift the picture a little there. Lands without that step (Ice and Ember today) need one more line of work.

**Best match per hero:** Warrior 1 and 4. Mage 2 and 6. Rogue 9 (everything stops but him). Ranger 3 where the last star lands. Summoner 9 with petals.

## Buttons
| # | Idea | Do we have it? | Score | Work | Could go wrong |
|---|---|---|---|---|---|
| 1 | **Down fast, up slow.** A press should land in about 2 frames ([34 ms in this well-known example](https://www.joshwcomeau.com/animation/3d-button/)), then spring back softly | No: 150 ms both ways, moves 1 pixel | 9 | Small, one place (css/tideglass.css) | |
| 2 | **An ability that is ready again rings:** a drop of light runs round the bubble, the R a bit bigger | Only a small bump | 9 | Small | R only gets a sound, or it gets annoying |
| 3 | **A soft sound when you point at a button,** a wet glass tap when you press | Press yes, one sound for all. Pointing only in pet battles | 8.5 | Small | Very quiet, and never twice in a row |
| 4 | **Not enough or not ready: the button shakes its head** | No | 8 | Small | |
| 5 | Shine that sweeps over once | Yes | done | | |
| 6 | Moving liquid inside every button | No | 5 | Medium | Costs speed for something you look at for a second |

Keep Glass Tide as it is. These change how it **moves**, not how it looks. Don't lay blending layers over the running game: one developer measured [30 to 45 ms lost per picture](https://tympanus.net/codrops/2026/08/22/sixty-frames-for-the-record-a-three-js-game-seven-fly-throughs-and-a-wall-of-crts/).

## Boss fights
| # | Idea | Do we have it? | Score | Work | Could go wrong |
|---|---|---|---|---|---|
| 1 | **Every move has its own pose and its own sound,** so you know it with your eyes closed. A designer's crab boss got confusing because [two attacks looked and sounded alike](https://gamedeveloper.com/design/opinion-boss-design---tips-from-a-combat-designer) | Partly, sounds are new and unheard | 9.5 | Small to check | |
| 2 | **The opening fits one full combo plus the walk to him** (same article) | 1.3 to 1.5 s. Tight for a Warrior who had to roll away | 9 | Tiny, numbers | Too long makes him easy. Try 1.8 in phase 1 only |
| 3 | **The weak spot shows only when it counts** (same article, a frog's tongue) | Stuns do this, the body doesn't show it | 9 | Small | Gold always means "hit me now" |
| 4 | **The room changes with each phase,** [not just his numbers](https://www.wayline.io/blog/crafting-legendary-boss-battles) | Partly: flood, lava floor | 9 | Medium | The co-op friend must see the same room |
| 5 | **Warnings of 1 to 1.5 s for big moves.** Past 2 s, players count instead of react (same article) | Yes: 1.05 to 1.2 s. Avalanche is 2.8, but there you must run | done | | |
| 6 | **The last hit counts:** half a second of silence, the air bends, then he falls | Deaths exist, 6 to 8.5 in docs/BUILT_SO_FAR.md | 9 | Small | Never slow down the friend's game |
| 7 | **Something behind him that is bigger than him** (a ship, a worm, an eye) and joins once | The Captain's ship | 8.5 | Medium | |

More on fair fights: [Readability in action RPGs](https://www.gamedeveloper.com/game-platforms/designing-for-difficulty-readability-in-arpgs).

## Build this first
1. Buttons 1, 2 and 4: small, and you feel them all day.
2. Boss 2 and 3 on the Drowned Captain only. You play it before the others follow.
3. The bending air, on one ultimate and one boss slam, behind a switch.

## Questions for the owner
1. Which attack should get the bending air first? (My pick: War Cry.)
2. Should pointing at buttons make a sound, or only pressing?
