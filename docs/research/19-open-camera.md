# An open camera behind the hero, and hack and slash (deep dive, Dec 25, 2026)

The owner, Dec 25: the game may feel better like Xenoblade Chronicles or Fable, with a camera you turn yourself. The controls from above don't feel right to him, and from up there nobody sees how big and beautiful the lands are. Click to fight may go away, "it could be a hack and slash type deal instead", with combos, and it should be good with a controller. The old camera stays as it is until he has played the test and said yes.

**Scores:** the idea 9, our chance to make it feel good 8 (both my guess before anything is built).

## His answers (Dec 25)
- **Fighting:** hack and slash. Every press is a swing, light and heavy make combos, the four skills on top.
- **Hero of the test:** the Warrior.
- **Camera in a fight, for the test:** free, one button locks on. **Later, if we go this way:** settings that make life easier, first of all auto lock on, with buttons to change the target, the way other games do it.
- **Jump:** yes, if it can't break the game (people jumping off a mountain and dying). He likes jump attacks, later against flying enemies.
- He would even change engines, and doesn't know Unreal well.
- The other chats go on with the old camera, in case this doesn't feel good.

## What to take from which game
| Game | For us | What to take | What to leave |
|---|---|---|---|
| Xenoblade 1, 2, 3, X | World 10, fighting 5 | Landmarks seen from far off that you can walk to; something to find at the farthest edge; a guide to the next goal that can be switched off (added because people got lost) | The hero swings by himself and you wait for skills. That is close to what we have now |
| Granblue Fantasy: Relink | Fighting 9 | Combos by button, skills with a cooldown on top, block and dodge, up to 4 players | Missions from a counter instead of one world |
| Ys VIII, Ys X | 9 | **The same jump we want to make:** overhead for years, then a camera behind the hero, and the fast fighting stayed. Few buttons | Ys X was criticized for too few kinds of enemies |
| Tales of Arise | 8 | Running freely in a fight, a dodge at the last moment opens a counter hit, lock on that changes target | Separate battle scenes |
| Kingdoms of Amalur | Fighting 8 | Fast, readable weapons | **The warning:** its camera sat too close and players couldn't move it back. One tester felt sick from the narrow view. The remaster added settings for distance and field of view |
| Fable (out Feb 23, 2027) | 8 | Sword, bow and magic flow into each other | Previews mention awkward close camera angles, and a giant who hardly reacts to hits |

Sources: iwataasks.nintendo.com/interviews/wii/xenoblade/1/3 · nintendo.com, Ask the Developer vol. 6 part 3 · nintendolife.com, Xenoblade X combat guide · digitaltrends.com, destructoid.com and rpgsite.net on Relink · pcinvasion.com/?p=183697 and playstationlifestyle.net/?p=599283 on Ys VIII · gamingtrend.com on Ys X and on Re-Reckoning · gamebanshee.com/xh99 · game8.co on Arise · cgmagonline.com and purexbox.com on Fable. Read as search results and short summaries, not played.

## The camera: rules
From John Nesky's list of 50 camera mistakes (GDC; matellion.blogspot.com/2016/08) and the complaints above.
1. **The player always wins.** If the camera wants to avoid something and the player turns it, the player's hand counts.
2. **Hills are not walls.** Over a hill the camera rises, beside a wall it comes closer. See obstacles early with a few feeler rays to the sides.
3. **Coming closer is quick, going back is slow.** Never pump in and out behind a row of thin trunks: ignore thin things.
4. **Distance, height and field of view change together** with how far up or down you look. Looking down = a bit farther away. Looking up from low = closer, with a wider view.
5. **Never cut into the hero.** Too close = he fades.
6. **Farther back than feels cinematic.** Too close is the most common complaint.
7. No bumping, no zoom at every hit.

Numbers to start from (mine, to be tuned by feel): 6.5 m behind the hero, wheel 3.5 to 12 m, looks at 1.5 m above his feet, 55 degrees field of view, up 25 and down 65 degrees, about 15% farther back while fighting, changed slowly and once.

## Fighting: rules
1. A press answers in the same picture. A press that comes up to 0.2 s early is remembered and played.
2. **Light, light, light, big finish.** Heavy after one, two or three lights gives a different ending each time.
3. Dodge breaks off any swing after its hit. Nobody is stuck in a long animation.
4. **Soft aim:** the swing turns to the enemy in front of the hero (about 60 degrees to each side, 4 m) and steps up to him, so nobody hits air because of the camera.
5. Every hit answers: a tiny stop, a flinch, sound, sparks (js/game/hitReact.js and `feelHit` are there).
6. **Lock on:** the camera keeps hero and target in the picture. Flick = next target. Dead or too far = lets go gently.
7. Being swarmed from all sides stays (his decision of Dec 22: no taking turns). Because you can't see behind you, a small mark at the edge of the screen shows where a blow comes from. From behind the hero, circles on the ground read much worse than from above: the wind-up of the body has to tell it too.
8. Damage per second stays what the automatic swing did, so the enemies stay fair.

## Jump: easier than it sounds, 9 for a small one
- **Our game thinks flat.** Every hero, enemy and hit lives at y = 0; heights are added while drawing (js/land/lift.js). A jump is one more number on top, `air`. Who may stand where stays exactly the same rule (`walkable`), and `heroFence` (js/game/heroMoves.js) already remembers the last safe spot.
- **No death by falling.** Xenoblade 1 to 3 have it: over the edge = back at the last landmark, and people wrote about losing ten minutes that way. Xenoblade X has no fall damage at all, to make people explore. Several writers want it gone from games in general.
- **So:** walking, you stop at a deadly edge, as today. Jump over it and you fall, the picture goes dark for half a second, and you stand at the last safe spot. No damage, nothing lost. In a fight the same.
- **Never an invisible wall in the air.** Players remember those.
- **Small helpers all good jumps have:** a jump still counts 0.12 s after the edge, and one pressed 0.12 s before landing is remembered. A short press = a small jump.
- **What it really costs:** people get on top of things. Every roof and rock needs an answer: you can stand on it, or you slide off. For the test: nothing new to stand on, you slide off. Climbing and gliding would be a much bigger job (every cliff becomes a road). Later.
- **What it gives:** a jump attack, and flying enemies that make sense.
- CrossCode chose automatic jumps instead of a button. Good for a view from above, too little for this one.

## Browser, Godot or Unreal
- **Browser (what we have): 9 for the test.** Every land, hero, skill, boss, the controller and two players are here. Newer drawing (WebGPU) exists in three.js if we need more speed: on one Mac, three of ten browser games had more than twice the headroom with it, the others about the same (browsergaming.com). It can be put into a desktop app for Steam.
- **Godot: 6, maybe later.** Its scenes and code are plain text, so Claude can read, write and check them alone. Models move over, about 1,000 code files don't: they would be written again.
- **Unreal: 4 for us.** The most beautiful, and strong at huge worlds. But most of its files are binary, Claude can't read them directly; tools for that exist and are still called experimental. Much would land on the owner. The game was in Unreal once and moved here.
- **A new engine doesn't fix the feel.** The camera and the fighting do. Decide after the test, by one question: does it feel right but run too slowly?

## What is built for the high camera (from the code)
- `updateCamera` in js/game/view.js never turns; `camOff` is used by js/island/lookout.js too. Lands move it with `G.vale.sway`, `frameScale`, `views.frame`; bosses, talks and films have their own.
- WASD says "up the screen is -z" (js/data/controls.js), and so does the controller's stick. No pointer lock anywhere yet.
- Made to be seen from the south: grass whose flat side turns to the south (js/bellwake/closeGround.js), Redmoon's light, the backs of many props, "is he in the picture" rules.
- Trees and walls that open in front of the hero, the cut-open mill room and caves: not needed down here, in the way even.
- Dungeons have low walls and no ceilings, and big bosses are framed from above.
- The Warrior (hero_dawnguard.glb) has: Running, Spin, Idle, Slash, Cleave, Jump, Cry, IdleBig, RunOwn, RunBig. Missing: a second and third light swing, two heavy ones, one in the air, landing, a side step, a flinch. All can be made in Blender, without credits.
- Clicks: enemies, chests and people are chosen with the mouse on the ground. In the new way: whoever stands in front of you, with one button.

## What a yes would mean later (rough, before the test)
Bellwake and Applebell: backs, near ground, far view. Every hero: combos and clips. Every boss: how you read his blows from behind the hero. Every dungeon: ceilings, higher walls, more room. Redmoon last. The story, items, skills, sounds, quests and saves stay.

## Second round (Dec 25, 1 pm): his wishes for the fighting, and speed
**Said by him:** Xenoblade is fun because the hero just keeps attacking and you only manage your skills, maybe with dodging. **No parry-heavy game.** Dodging is fine. Hack and slash is still being talked over, so the style is **not decided yet**.

**Decided (Dec 25, 1:22 pm):** hold the button to keep swinging, manage your skills, dodge, no parry. "Very Fable-ish style, Kingdom of Amalur style, but with potential multiplayer eventually. And a really good story."
**Both ways must work (1:25 pm):** pressing by hand, one press = one swing, three in a row = a real 3-hit attack with a strong third hit; and holding the button, which plays the same 3 hits over and over. Holding is only an option. Both do about the same damage.
How: one system. Hold the button and the hero runs through his light combo by himself. Skills on top. A heavy hit is optional and gives a different ending. No parry button at all; a dodge at the last moment gives a small bonus and is never needed. "Swings fully by himself near an enemy" is one more setting later, not a rebuild.
**Controls:** he will play this with a **controller**, so that one comes first. WASD is fine in this kind of game; he only dislikes it in a Diablo style one. T is the ping in co-op and B the butterfly's view, so talking and picking up is X on the keyboard.

**Players, from the web:** no real poll found. Xenoblade's automatic swing divides people: some like the freedom to think, others get bored in long games. Final Fantasy XVI is hack and slash and gives easy rings for one-button combos and automatic dodging. Many complaints about too much parrying in 2025 and 2026, and others who love it.

**Measured, high camera against a camera 2.4 m high and 6.2 m behind the hero, today's code, nothing changed (1280 x 720, High; triangles / drawings):**
| Place | From above | Low, looking north | Low, looking south |
|---|---|---|---|
| Dandledown, balcony (-8, 100) | 894k / 306 | 1,008k / 351 (the land's own overlook camera takes over) | the same |
| Dandledown, The Ribbons (0, 40) | 554k / 127 | 861k / 284 | 474k / 245 |
| Bellwake, Rosewater (0, 62) | 245k / 125 | 332k / 148 | 454k / 269 |
| Bellwake (0, 0) | 178k / 81 | 316k / 125 | 328k / 201 |

So up to twice as much as before, still not a lot for a graphics card. No real FPS measured. The number of drawings is what to watch in a browser. In Bellwake the low picture already looks good as it is: trees, trunks, lanterns and enemies hold up.

**The 24 FPS of Dec 24 was a mistake of ours, not too much beauty:** one buffer was copied through the processor. Fixed, he measured 120.

**What big games do, and we don't yet:** far trees as flat pictures (none here), pictures kept compressed on the graphics card (KTX2, none here), not drawing what stands behind a hill or a house (hardly). What we already do: many copies of one thing in one drawing, simple far ground, lighter enemies.
**Memory:** all model pictures of all lands together would be 1.24 GB on the card. The new windmill alone is 123 MB, a boss 22. Shrink the mill first.

**His idea, build less because you only see one side:** good for everything nobody can walk behind (far mountains, the rim of a land, the backs of houses against a cliff) and for the tops of trees right above you. Not for things you can walk around, and not for tree tops you can look down on from a hill.

## Things that sink into the ground and rise when you come near (his idea, Dec 25, 1:22 pm)
- Under the ground alone saves little: the card still works on what it can't show. It has to be **switched off** once it is down. Then it saves everything it cost.
- **Grass, flowers, bushes, small stones: 8.** They may rise softly at the edge of sight.
- **Trees, houses, camps: 4.** From behind the hero you would watch trees grow in the distance, and the big view he wants would be empty. Better: three versions (whole, simple, flat picture), changed softly, with a little mist far out.
- **Mountains and the rim: 9.** Always there, a hollow shell without what nobody can see.
- **Building the land for it: 10.** Hills, bends, gates and passes so that you never see everything at once, and what stands behind them is switched off.
- Enemies far off: whoever is too small to matter moves less often or not at all.

## Added to the test (owner, Dec 25, 1:43 pm and 1:53 pm)
He said yes to two more things in the test. He doesn't need zones as big as Xenoblade's, he wants the feel, and loading between lands is fine for him.
1. **A bridge you cross over and under.** No need to build one: The Eyebrow in the Dandledown has 8 m of room below and both ways work (js/land/heights.js). Look at what the camera does underneath.
2. **A land about 1 km wide,** plain ground and many trees, only to measure speed. Real lands stay smaller, about 400 to 600 m.

Why, and everything about far views, loading and flat trees: [topic 20](20-big-world-feel.md). Consoles are not a goal, so the browser stays.
