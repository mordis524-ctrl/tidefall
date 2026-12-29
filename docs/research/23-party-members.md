# 23. Party members: who fights, who decides, who does the big move (Dec 29, 2026)

Asked by the owner on Dec 29. Research only, no game file changed. I read, I played nothing: other games come from search results and short summaries, a * marks what I only know in general. Our own numbers are measured in the real game with the pretend player.

**His newest idea counts (Dec 29, 1:36 pm, not final):** spirits don't fight beside him any more, they come out when he calls them. This page checks that idea and says yes to it.

## The short answer
1. **Nell comes when you call, does one big thing, and is gone. 9.** Better than fighting beside you as today (4), and better than a repaired partner (7.5).
2. **You start her ultimate, she does it, and it stays on your sword. 9.5.** You keep the jump in front of him.
3. **`clearBlows` is not the reason.** The small enemies of the soul fight already lean, flash and give way. Only the ogre doesn't.
4. **The likely reasons:** enemies take three times as many hits, there is twice as much to manage, and a third of all blows go at somebody else.

## Why the solo fight feels better (question 9)
Pretend player, same skill. Soul arena: 9 fights with souls, 9 without (level 10). Demo: 7 camps of Halfstorm (levels 1 to 7), 28 enemies.

| | Demo, alone | Soul fight, with Nell and Wick | Same arena, no souls |
|---|---|---|---|
| Hits a small enemy takes | 2.8 to 5.9, dogs by the castle 8.9 | 13 | 13 |
| First hit until he is down | 2.2 s | 5.1 s | 6.2 s |
| One fight | 7 s a camp | 96 s | 146 s |
| Enemy blows aimed at the hero | all | 66% | all |
| Small enemies finished off by a soul | none | about 1 in 4 | none |
| Things to press besides sword, dodge, jump | 5 | 10 | 10 |

(5.1 and 6.2 s come from 4 more fights, 14 crabs each. Souls finishing one off: 19 of 77. A person plays differently, so trust the big gaps, not the decimals.)

**The causes, most likely first.** The numbers are facts. That they make the feeling is my reading.
1. **Too tough.** One whole combo is worth 3.1 hits, so one or two combos finish most demo enemies. A crab (`CRAB.health` 13) needs four. The arena without souls is slow too, so the souls are not the main problem.
2. **Too much to manage.** His own words. Three abilities, two ultimates, the combo, three orders and the potion, against five things in the demo.
3. **They look away from him.** 91 of 267 blows went at a soul (`GOALS`). Then he hits somebody's back, and nobody makes him dodge.
4. **The ogre doesn't answer.** 330 hits, three quarters of the whole fight. With `valeThink` and `giant` he doesn't lean (`reactTo`), doesn't fly (`struck`), isn't interrupted, flashes at half strength, and while his shield is up only 35% gets through from the front.
5. **Nell shoves his target away.** 56 of 69 Wave Pushes caught the enemy he was fighting, or could reach him.
6. **The place.** One flat arena, two kinds of enemy, no level, no loot. The demo has all of that.
7. **`clearBlows`: only the ogre.** js/soulDemo/foes.js calls `createTells` itself, with or without the switch. Measured on the crab: 13 degrees back before a blow, 8.8 when hit. On the ogre: nothing but a flash on his brow.

The same swings, stops, sparks and `packHits` run in both. The demo also has the new lock-on corners and level numbers.

## Who does what (question 1)
| Game | By themselves | The player |
|---|---|---|
| Xenoblade 1* | hit, use skills, heal | one hero; picks everybody's moves in the chain attack |
| Xenoblade 2* | hit, build combos | one hero; sets off their specials |
| Xenoblade 3 | up to six others fight | changes hero any time, fuses pairs, starts the chain attack |
| Tales of Arise | hit, cast, heal, use items | one hero, can change; a plan before the fight; calls each friend's Boost Attack |
| FF7 Remake, Rebirth | block, small hits | changes hero, orders almost every bigger move |
| FF16 | everything, and can't be hurt | only Clive, plus three orders for the dog (or a ring does it) |
| Scarlet Nexus | fight along* | one hero; borrows their powers |
| Granblue: Relink | everything: skills, heal, revive, chains | one hero |
| Kingdom Hearts | hit, heal, Donald badly | Sora; habits in the menu; team moves by button* |
| Ni no Kuni | hit, cast until empty | can change; a plan; "all attack" and "all defend" |
| Dragon's Dogma 2 | everything | four calls: go, help, to me, wait |
| Dragon Age: Inquisition | hit, use skills | can change; habits; can stop time |
| Mass Effect | shoot, use some powers* | Shepard; sends them somewhere; one power each by button |
| *Extra:* God of War | distracts, guards your back, can't die | one button: shoot |
| *Extra:* Dragon Age: Veilguard | everything small | only the hero; picks their skills |

**The pattern, as I read it:** the faster the hero plays, the less the player runs the party. The makers of FF16 and of Veilguard gave exactly that reason.

## What makes them feel smart, or dumb (question 2)
**Smart:** they answer what you just did. Atreus keeps shooting somebody you threw into the air. They stay out of the line between you and your target. They cheer when you fail (Xenoblade). They save big defenses for big blows (Relink).
**Dumb:** standing in a red circle everybody can see (Arise, the complaint I met most). Emptying their magic on small fry (Ni no Kuni). Healing late or never (Donald). Talking too much: Xenoblade turned it down shortly before release, and Dragon's Dogma 2 got more lines so they repeat themselves less.
**The best lesson:** Relink's makers said their partners were first so eager that enemies were dead before the player could act. They slowed them down on purpose.

## How much damage (question 3)
No game I found gives a number. Today ours do 29% and the fight is 34% shorter. **My pick: nothing by herself.** Whatever she does, you pressed for, so it is your damage and nobody takes a kill from you. If a partner ever fights beside him: 10 to 15%.

## Camera and mess (question 4)
Relink gives each partner a place of his own and lets everybody walk through each other. Atreus leaves the line to the target free. **Ours:** she comes out a little to her side, 2 to 3 seconds, then she is gone. One spirit on the screen at a time. Enemy warnings stay on top of our effects, as today.

## Dodging, falling, getting up (question 5)
FF16 and God of War: they can't be hurt at all. Arise: they can't be hurt during a called move, which is why players call them to save them. Relink cheats: when a partner is hit, it counts as a miss and he plays a dodge. **Ours:** nothing hits her while she is out. No life bar, no kneeling, nobody to look after. (Replaces "only big attacks hurt spirits", which was for spirits who stay.)

## Orders (question 6)
No maker published how often players give them. In one thread about Mass Effect some use the friends' powers all the time, and several hardly ever send them anywhere. Arise and Ni no Kuni show that long lists of habits don't save weak partners. **Ours:** two buttons for each spirit, no orders. Before the fight there is one choice: which spirit comes along.

## Whom enemies go for (question 7)
FF7: mostly whoever you play, and there people complain about being piled on. Elden Ring: a summoned helper pulls the boss away, and several players say that changes the fight or makes it a joke. **Ours:** always the hero. It keeps the dodge alive, and that is half of the fun. Never more than two at once, as today.

## Who does the ultimates (question 8)
| | Games | How players took it | For us |
|---|---|---|---|
| The spirit does it | Relink, FF7 limit breaks, Arise | Big show. In Arise a friend's scene can cut off your combo and move the enemy | 8 |
| The hero does it with her power | Scarlet Nexus, FF16* | Scarlet Nexus was praised for exactly this. For FF16 I looked up no opinions | 7, Nell's jump would be gone |
| **Both** | Xenoblade 3 (two become one), Arise Boost Strikes, FF7 Rebirth team moves | I found no clear verdict | **9.5** |

## The plan
**One sentence no other game has:** you hold up your sword, a drowned rower jumps in front of you and throws the sea, and what is left of it stays on your blade.

| Idea | Score |
|---|---|
| **Call her:** out, one big thing, gone | 9 |
| **Ultimate, L1:** Nolan lifts his sword, she jumps in front, the sea runs. Then his sword is wet for 6 s and every third hit throws a small wave | 9.5 |
| **Ability, Healing Wave:** 15%, every 20 s, as he decided | 9 |
| **Once in a fight she comes without being called,** when he is about to fall (under 30%), if the heal is ready. That keeps her alive as a person | 9 |
| **Passive:** the third hit of a combo splashes. The other chat's pick pushes enemies away: 6, that is cause 5 again. **It should lift them where they stand:** | 9 |
| Her ultimate fills 2.5 times as fast. Today 52 s of fighting = 7 demo camps, then about 3 | 8 |
| **Big enemies answer the third hit** (ogre, Mistralune): a small lean, a full flash | 9 |
| She talks in fights: two lines at most, then quiet | 8 |
| She waits in towns where he can talk to her (his rule) | 9 |
| Later, as a new ability: you throw them up, she bats them with her oar | 9.5 |
| Later: the second spirit, and both ultimates as one | 8.5 |

**What won't work for us**
| Idea | Score | Why |
|---|---|---|
| Partners as they are today | 4 | the six reasons above |
| Partners repaired: 10 to 15%, never his target | 7.5 | good in long boss fights, but a camp lasts 7 s, and every spirit needs a brain of its own |
| Playing as the spirit | 3 | he wants one hero |
| Personalities and three rules (the old step 2) | 4 | a menu to repair a problem we wouldn't have |
| Enemies go for spirits | 3 | the fight turns its back on you |
| Films in the middle of a normal fight | 3 | Arise shows how it breaks the flow |

**Keep:** her body, cape, oar and sounds. Tidal Surge as it looks. The Healing Wave and its 20 s. The flame that shows an ultimate is ready. Lessons that pause. Nolan's Breaker and Late Cut.
**Change:** how fast her ultimate fills. Wave Push becomes the splash of his third hit. The ogre: about 150 hits instead of 330, crabs about 5 instead of 13.
**Cut:** following and fighting alone, water balls every 2 s, the orders, life bars, kneeling, taking blows for him, the rule that levels their damage, personalities. Wick rests until he has a body.

## Nell in the demo, on and off
- **Switch `nellCall`, off.** `?evershore&new=nellCall`. Without it nothing loads, so the demo stays as it is.
- **In the pause menu two lines, only with the switch:** "Nell: on / off" and "This fight again" (the camp comes back, he stands where he stood). So he plays the same camp with her and without her, one after the other.
- **For this test no old button moves.** L1 = her ultimate, left on the cross = Healing Wave. If the buttons changed too, he couldn't tell what made the difference. His layout (bumpers and triggers) comes after his yes.
- **L1 was kept for the blue butterfly.** In a fight it is Nell, outside a fight the butterfly. 9.
- **Don't test it together with `dashHit`.** One new thing at a time.

**For the builder**
- The hook is there: `O.souls.press(what)` in js/openCamera/hands.js. Buttons in `PAD`, js/data/openCamera.js.
- js/soulDemo/ knows only the arena: `D.edge` (round, from the middle) in `stand`, `one` and `rush`, `D.foes` (`marks`, `heavy`, `winds`, `armored`, `toss`), and always two souls (sign.js stops without the second). Take soulBody, nellWave, the looks and the sounds, not souls.js.
- **Hills:** js/land/lift.js raises every object at the top of the scene by the ground under itself. Her body, her oar and her cape are three such objects, so on a slope the oar would leave her hand, and the cape (see-through, no bones) would bend with the ground. They need one common height, the way `weaponLook` goes with the hero.
- Enemies need nothing: whoever isn't named to them isn't a target.

## Build order
1. **The smallest thing to play:** one camp on the meadow, the switch, the two lines in the pause menu, and only L1 with her ultimate. **His question:** does it still feel like the demo when she is on?
2. Healing Wave, and the one time she comes by herself.
3. The wet sword.
4. The splash on the third hit.
5. Big enemies answer the third hit. Good without Nell too, so it can come earlier.
6. His buttons: bumpers and triggers, Breaker and Late Cut.
7. The Keep, then the bosses.
8. The second spirit, and both ultimates as one.

If he says no after step 1, one step is lost and the demo was never touched.

## How far to trust this
- The pretend player isn't a person, and the two fights differ in level and abilities. In the demo it had the four class abilities.
- Blows and hits are counted, feelings aren't. Only he can say whether 1, 2 or 3 is the real reason.
- Player opinions are loud voices in forums, not polls. The Atreus rules come from a listener's notes on the talk.
- The new times and shares are my own guesses to start from.
- **To repeat it:** 23-party-members-tests/, `node soul-fight.mjs 3 .6 single souls 7` (or `none solo`) and `node demo-camps.mjs eastMeadow 2`. They read the game in /home/claude/tidefall and change nothing.

## Sources
- **What makers said:** [Relink's partners, talk at CEDEC 2026](https://www.invenglobal.com/articles/24043/endless-ragnarok-battle-and-game-design-philosophy-for-character-driven-games) · [Atreus, notes on the GDC talk](https://csardasxy.wixsite.com/home/post/design-of-combat-companion) · [the talk itself](https://gdcvault.com/play/1025768/Raising-Atreus-for-Battle-in) · [Xenoblade, Iwata Asks](https://iwataasks.nintendo.com/interviews/wii/xenoblade/1/3/) · [FF16, why only Clive](https://www.resetera.com/threads/final-fantasy-xvi-will-have-fully-ai-driven-party-members-that-come-and-go-depending-on-where-you-are-in-the-story.598923/) · [Veilguard, why no control](https://www.yahoo.com/tech/why-dragon-age-veilguard-companions-205004357.html) · [Dragon's Dogma 2, talkative pawns](https://gamingbolt.com/dragons-dogma-2s-pawns-explained-in-new-developer-interview) · [Kingdom Hearts 3, Nomura](https://www.kh13.com/news/43696-nomura-discusses-kingdom-hearts-iii-in-conversations-with-creators-video-interview-now-completely-translated/)
- **What players said:** [Arise 1](https://www.resetera.com/threads/i-really-loved-tales-of-arise-but-the-ai-teammates-were-so-horrendously-stupid.517716/), [2, the cut-off combos](https://backloggd.com/u/Jashugan/review/1442919/) · [Relink](https://steamcommunity.com/app/881020/discussions/0/4208119923881132207/?l=dutch) · [FF7 Rebirth](https://steamcommunity.com/app/2909400/discussions/0/798965575663499852/) · [FF16](https://steamcommunity.com/app/2515020/discussions/0/4843148592915692600) · [Ni no Kuni](https://gameranx.com/features/id/12236/article/review-ni-no-kuni-wrath-of-the-white-witch/2/) · [Donald](https://store.epicgames.com/en-US/news/is-donald-good-at-healing-in-kingdom-hearts-an-investigation) · [Mass Effect](https://gamefaqs.gamespot.com/boards/305500-mass-effect-legendary-edition/79517467) · [Inquisition](https://fextralife.com/forums/t161775/tactical-cam-tutorials) · [Xenoblade 2](https://gamefaqs.gamespot.com/boards/204208-xenoblade-chronicles-2/76206239) · [Elden Ring](https://www.resetera.com/threads/what-are-your-thoughts-on-spirit-ashes-in-elden-ring.569143/page-14) · [Scarlet Nexus](https://gamingtrend.com/reviews/brain-buster-scarlet-nexus-review/)
- **How it works:** [FF16 hands-on](https://www.rpgfan.com/feature/final-fantasy-xvi-media-tour-hands-on-impressions/) · [Dragon's Dogma 2 manual](https://game.capcom.com/manual/dd2/en/ps5/page/4/7) · [Mass Effect squad](https://masseffect.fandom.com/wiki/Squad) · [Xenoblade 3](https://en.wikipedia.org/wiki/Xenoblade_Chronicles_3) · [FF7 Remake](https://finalfantasy.fandom.com/wiki/Final_Fantasy_VII_Remake_battle_system) · [Rebirth team moves](https://finalfantasy.fandom.com/wiki/Final_Fantasy_VII_Rebirth_abilities)
