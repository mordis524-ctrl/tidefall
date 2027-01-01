# Pet battles and the Paper Crown

**CUT FROM THE GAME, Jan 1 2027 (the owner).** "It was a cool concept, but it was honestly trying to do too much too fast." He wants to think about bringing it back later, **in a better system**. Nobody builds on this page before he says so.
- **What he said was wrong** (Dec 23): too complicated, and three on three too slow.
- **What he asked for then:** one on one, plain words, numbers and percentages on the buttons for what each attack does.
- **What he liked as an idea:** collecting pets and battling them around the world, a tournament at the end, turn-based, beautiful to look at, never a copy of Pokemon.
- **Everything that was built** (code, screen, sounds, Bud and Zip, Winnie, the checker) is on the branch `saved-redmoon-and-pet-battles`. The files named below are only there.

Status (Dec 23): **steps 1 and 2 are built. The owner plays now, nothing beyond them is started.** See "What is built" right below; the rest of this page is the plan.
**The owner decided (Dec 23, 7:26 and 7:43 am):** collect pets, battle them all over the world, and in the end join a big tournament. The battles are **turn-based**, slow and fun, with **no dodging and no quick reactions**, and they should look beautiful in our game. He named Pokemon as the kind of battle and Rogue Galaxy's beetles as the feeling. His main rule holds: inspiration, never a copy.
Everything marked (?) is Claude's suggestion and waits for his yes.

## What is built (steps 1 and 2)
**Play it:** `?play&zone=redmoon&battle=winnie` starts a battle right away (`&mypets=pip,bud,zip` = with your own pets instead of the lent ones). Without `battle`: Winnie Hollis stands on Harbor Row, left of the Lantern Steps, by a round mat with a frog asleep on it. Test page without the land: `pet-battle-test.html` (`?none`, `?mine=pip,bud,kip`, `?theirs=`, `?seed=5`, `?quick`).
**The handler** is the woman who has lost for eleven years. She lends three pets to whoever has none. She explains nothing; what she mutters while it happens says it all (`first` in `js/data/petHandlers.js`). She never says that this is the first battle anywhere.
| What | Where |
|---|---|
| Personalities, moves, numbers, places | `js/data/petBattles.js` (four pets have full moves, all sixteen have a personality) |
| Rules, thinking | `js/battles/rules.js`, `js/battles/mind.js` (pure: choices in, events out, same seed = same battle) |
| Proof | `node tools/pets/check-battles.mjs 8000`, places as second word (harbor, square, coliseum, sky, meadow) |
| The evening | `js/battles/battle.js`, the field `stage.js` + `places/harbor.js`, the mat `mat.js`, words and buttons `screen.js` + `css/petBattle.css` |
| Acting | `actor.js` (a few words like `lid`, `jaw`, `curl` for every body), `scenes.js` (sixteen moves), `grands.js` (four grand moves), `bits.js` (everything small that flies) |
| Sounds and the little waltz | `js/audio/petSounds.js` (made in code, the band gets fuller with the lanterns) |
| In the land | `js/battles/corner.js`, `people.js`, one line in `js/game/start.js`, a few in `js/land/story.js` and `land.js` |
| Bodies | Bud and Zip sculpted in code (`tools/atelier/pets/bud.py`, `zip.py`, `clay.py`), closed eyes for Pip and Kip (`eyelids.py`), all in `assets/models/pets/battle/` |

**Small rules that came out of the balancing:** the same move twice in a row does less ("they just saw that"). From the sixth round on it gets late and everybody tires faster. The applause belongs to both sides until ten lanterns are lit; whoever lights the last one gets the grand move, and after that the lanterns wait for the other side. A battle has about 14 rounds between two good players and 11 against somebody who only hits.
**Measured, 200,000 battles, both sides thinking two rounds ahead:** wins against a team without that pet: Pip 49.5, Bud 52.5, Kip 48.3, Zip 49.8. Thinking and swapping beats "always the biggest hit" 81 times out of 100. Every move is the best choice in at least 5 of 100 rounds.
**Not built, on purpose:** levels, ribbons and prizes, other handlers, moves for the other twelve pets, wild pets, two players (the rules are ready for it).

## What makes it ours: personality instead of elements (the owner said yes, 7:56 am)
**Decided by the owner (Dec 23, 7:50 am): no tide in the battles.** They have to work everywhere: in a town, in a coliseum, on another continent, up in the sky. The sea is where the game begins, not what everything is about.

So a pet isn't "fire" or "water". It has a **personality**, and personalities get on each other's nerves. Six of them, in a ring:
| Personality | Color | Shape | Is strong against | Because |
|---|---|---|---|---|
| **Show-off** | red | star | Sleepy (blue) | nobody can sleep through that |
| **Sleepy** | blue | moon | Nosy (yellow) | there's nothing to find out |
| **Nosy** | yellow | eye | Sly (purple) | finds the trick every time |
| **Sly** | purple | mask | Cuddly (pink) | who believes everything |
| **Cuddly** | pink | heart | Grumpy (gray) | who melts, and hates it |
| **Grumpy** | gray | cloud | Show-off (red) | won't clap |

**Decided by the owner (Dec 23, 7:56 am): every personality has its own color, so you can play by color alone.** Red beats blue, blue beats yellow, yellow beats purple, purple beats pink, pink beats gray, gray beats red. The color is everywhere the same: the badge by the pet's name, the edge of its move buttons, the ring under its feet. Every color also has its own shape, for people who can't tell colors apart. The button says "Strong!" when it is. The pet itself keeps its own coat: Pip stays orange, his badge is a red star.

Strong means half again as much, the other way around a third less, everything else is even. You remember it after one battle, because each pair is a little joke you see happen on the field.
First guess for our pets: **Show-off** Pip, Sprat, Wisp. **Sleepy** Bud, Puff, Lux. **Nosy** Folio, Scoop, Zip. **Sly** Nib, Onyx. **Cuddly** Tuft, Kip, Plum. **Grumpy** Bell (more grumpy pets are needed, which is good news).

**Applause.** Good choices fill a bar both sides share: using a personality well, saving a tired friend, a clever swap. Who fills it up gets their pet's **grand move**, once per battle: the most beautiful ten seconds of the mini game, with its own camera.

**Every place adds one small thing of its own, or nothing.** A town square: people stop and watch, so applause comes faster. A coliseum: the crowd has a favorite, and it's shown. High in the sky: the wind turns every third round and helps whoever is behind. A harbor: a wave comes in now and then. It's one line of text at the start, never something to learn by heart.

## A battle, step by step
- **Three pets on each side**, one in front, two waiting behind and cheering. A battle takes two to four minutes.
- Each round both sides pick one thing, with all the time in the world:
  1. **A move.** Every pet has four: one strong, one that helps, one that gets under the other's skin, one of its very own. Each button says in plain words what it does and whether it's strong right now.
  2. **Swap** the pet in front.
  3. **Snack**: one berry from the bag, two per battle.
- The quicker pet goes first. If they're even, the one who's behind goes first.
- **You see what the other pet is in the mood for**: a small thought bubble with a picture (a big hit, a shield, a nap). It's true nine times out of ten, and handlers with a trick are the tenth. That way you make a plan, and don't just guess.
- **Nobody gets hurt.** Pets don't bleed or faint. They get **tired**, yawn, curl up behind you and nap. Three naps and the battle is over. The winner's pet usually goes over and lies down next to them.
- No misses by bad luck, and no lucky double hits. The only surprise is the other handler.

**The four jobs pets have today become their style of battle**, so nothing gets thrown away: attackers hit, tanks take the hit for the next pet in line, healers wake up a little of the tiredness, supporters shield, gatherers steal the other side's snack.

**Friendship counts** (hearts, as today). A best friend shakes off its first nap and stands up again with a little strength left, once per battle. It isn't for sale and can't be hurried.

## How it should look
- The camera goes down low behind your pet, a painting of the place behind the other one: the red moon over the harbor, the moor, the orchard. Every place where you can stand can be a battlefield: a market, a rooftop, a coliseum, a cloud.
- Big pets, close up, with the grown-up form as the reward everybody wants to see. Each move is one short, painted scene (two to four seconds), never the same swirl in another color. A tap skips it the second time.
- Clean, big buttons that work on a phone with one thumb. The words of docs/research on bossy menus hold: nothing blinks, nothing hurries.
- Music: slow and playful, and it gets fuller as the applause grows.

## Getting pets
As decided on Dec 22, 11:53 pm (docs/NEXT_PLAN.md): the first one from the Applebell quest, common ones in the world and from the Wish Tree, rare ones from bosses and the Wish Tree, the Raven from one boss only.
**New (?): wild pets can't be caught, they decide.** You see them living in the world. Win their battle and they're tired. Now you can walk away, or sit down and wait. If you sit, you share a snack, and it comes or it doesn't, and it says why: the hare only comes if you look away, the moth only if a light is on, the drake wants to see that you have a friend already. Once you know why, it always works. No throwing, no chance, no money.

## The people
About four handlers in every land, standing where they would stand. Each one is a small story. First ideas (?):
- A woman who has lost every battle for eleven years and has never been happier. She just likes to see other people's pets.
- Two brothers with one team. They argue during the battle, and you can hear it: that's how you find out their plan.
- A very serious boy with a rock as a pet. It's the sleepiest pet in the world. (Bring a show-off.)
- A guard who isn't allowed to have a pet on duty and battles with his glove.
- The retired racing snail from the Fair Chance, against its old rival. Longest battle in the game.

## The road to the crown
1. **A ribbon** from each handler. Four ribbons open that land's **Little Cup**: three battles in one evening, with a crowd, lanterns and the town's own music.
2. Three Little Cups bring the invitation, folded out of paper like a hat.
3. **The Paper Crown**: eight handlers, three rounds, one night, in a coliseum of its own (?). You know most of them from the road, and they've been practicing against *you*: each one has changed one pet.
4. The champion is somebody nobody has ever seen lose (?), and she'd like to lose very much. Nobody dares to win.
5. You win **a crown made of paper**. Your hero can wear it, and every handler in the world takes their hat off when you walk by. The tournament can be played again whenever you like, with new pairings. It never closes and never goes away.
Prizes are looks, hats for you and your pets, island pieces, titles and eggs. Never hero power, so nobody who dislikes the mini game misses anything.

## What the research says
- Ask three things: is it optional, is it different from the main game, what does it give? ([5 Takeaways from the Perfect Minigame](https://gamedevsjourney.substack.com/p/what-we-can-learn-from-the-perfect)). Our main game is fast. So slow and turn-based is the right answer.
- Prizes should matter outside the mini game ([Kotaku on JRPG mini-games](https://kotaku.com/ode-to-the-jrpg-mini-game-476486950)).
- One that keeps turning up gets tiresome; one tied to a place means more ([a designer's notes](https://itch.io/devlog/266717/minigames.amp)). So battles only start when you ask for them. Nothing jumps out of the grass.
- Players of a big online game's pet battles loved the tournament and got bored with trainers they beat by always taking the obvious move ([players on pet tamers](https://us.forums.blizzard.com/en/wow/t/what-do-you-guys-think-of-tww-pet-tamers/1940196)). So handlers swap, bluff and plan, and always hitting must not be the best way.
- In Rogue Galaxy, low-level bugs missed so often that one player had to stop and feed them for a while ([player notes](https://retroachievements.org/game/2671)). So: no missing, and in cups all pets count as the same level. Out in the world levels count, and pets level by adventuring with you, as today.

**Too close to Pokemon, so we don't do it:** balls or cages, badges and gyms, a chart of elements (fire, water, grass), pets that say their own name, battles that start by walking through grass, a team of six, "fainting", a numbered pet list, a rival with a starter pet.

## Fair for every pet
Rarity gives a rarer look, never a better chance. A Bud that somebody loves can win the crown. `tools/pets/check-battles.mjs` plays 200,000 battles, both sides thinking two rounds ahead. Every pet has to win between 45 and 55 percent, every move has to be the best choice sometimes, and "always hit" has to lose to "think and swap" at least two times out of three.

## With friends
Two players put a mat down on their island and battle. Both pick, nobody waits for a clock. The rules run on the host, the guest sends only its choice. Turn-based makes this the easiest co-op part of the whole game.

## How to build it
1. **`js/data/petBattles.js`** (moves, personalities, places) and **`js/battles/rules.js`** (pure, no drawing), with the checker. Balance it here, before anything is drawn.
2. **One field, four pets, one handler**, in Redmoon by the harbor. Camera, menu, moves for Pip, Bud, Kip and Zip. **Stop and let the owner play it.**
3. Moves, faces and grand moves for all pets. The pet models have few movements of their own today (js/pets/petModels.js), so this is where the real work is.
4. Wild pets that decide. Handlers and ribbons, one land at a time. The Little Cups. The Paper Crown.
Reuse: js/games/house.js (sitting down to a game, prizes), js/pets/petProgress.js (hearts, levels), js/land/rooms.js (the coliseum as a room), the talk camera, css/games.css.

## Honest scores
| Part | Score as a plan | What could go wrong |
|---|---|---|
| Turn-based | 9.5 | none seen, it's the right contrast to the main game |
| Personality instead of elements | 9.5 | the little scenes between two personalities have to be funny, or it's just a chart again |
| Pets that decide | 9 | every pet needs a good reason |
| The Paper Crown | 9 | needs at least 12 good handlers first |

## Questions for the owner
1. Three pets on a team: right, or more?
2. Where should the Paper Crown be held?
