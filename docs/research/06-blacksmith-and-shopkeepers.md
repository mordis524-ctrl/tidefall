# 6. The blacksmith and the other shopkeepers

Research chat, Dec 22 2026. Advice only. What we have was read from js/data/town.js, js/stones/, js/souls/, js/data/gambler.js, js/data/farm.js and docs/design/town.md.

## The short answer
1. **One person, one question.** Blacksmith: "Is my weapon good enough?" Stonecutter: "Which stones?" Class Master: "Who am I becoming?" Gambler: "Feeling lucky?" Medium: "Whose soul?" Gardener: "Who comes home with me?"
2. **We have nine kinds of money already.** Cut to four before building more shops (9.5).
3. People come back when a visit is short, something changed while they were gone, and they leave stronger every time.
4. The blacksmith's star moment is waking an orange's true power. Make it a small trial, not a payment.
5. Stock changes after each boss you beat, never by the clock.

## What players tell other games
- **Walking between shops is the top complaint.** Diablo 4 players grumbled when one season's hub spread its vendors across a city ([Icy Veins](https://www.icy-veins.com/d4/news/diablo-4-season-12-vendors-too-far-apart/)). Others said a town squeezed into one clump feels lifeless ([forum](https://us.forums.blizzard.com/en/d4/t/town-object-proximity/266131)). So: close together, but each with their own corner.
- **Extra steps feel like chores.** A Path of Exile 2 player asked why there is a separate salvage bench and a well to fill flasks ([Steam](https://steamcommunity.com/app/2694490/discussions/0/598514132636940017)).
- **Shops that sell plain gear die early.** Diablo 3 players called its gear sellers useless after about two hours, while the gambler stayed useful ([forum](https://us.forums.blizzard.com/en/d3/t/di-removed-the-least-useful-feature-from-diablo-3/53422)).
- **New words each time you return.** Hades fills its home base with lines about what just happened to you ([GameSpot](https://gamespot.com/articles/hades-changes-what-it-means-to-be-a-roguelike/1100-6483420/)). One analysis also praises that you can talk to each person only once per return ([video essay text](https://amara.org/subtitles/8d0Rd4ibbKQz/en/1/download/How%20Hadess%20Genius%20Design%20Keeps%20You%20Engaged.en.txt)).
- **Moving powers.** In Diablo 4, breaking down a legendary now stores its power for good and improves it ([Maxroll](https://maxroll.gg/d4/resources/season-guide)). Players like not having to hoard.

## Each person's one job
| Person | The one thing | What you do there | What they never do |
|---|---|---|---|
| **Blacksmith** | Your weapon | Break down spares. Raise a favorite to your level. Wake an orange. Move a power | Stones, buying gear, looks |
| **Stonecutter** | Tidestones | Join three into one better (built). Take a stone out safely. Later: turn one into another of the same rank | Weapons |
| **Class Master** | You | Branch at 20, evolve at 40, take skill points back | Sell anything |
| **Gambler** | Surprise | Spend Boss Sigils on a spin for a weapon or a stone (rules built, no screen) | Upgrades, anything sure |
| **Spirit medium** | Souls | Fill the altar, rank souls up, trade | Pets, weapons |
| **Gardener** (Applebell) | Living things and color | Teaches plants, then pets. Dyes come from her flowers, treats from her fruit | Fighting power |

Why the gardener takes both pets and plants: treats and dyes both grow in the garden, so one person means one trip. Eggs still come from their own places.

## The money problem
Today the code knows gold, starseeds, petals, timber, prisms, boss sigils, boss tokens and essence, and farm crops come on top. Sigils and tokens are both "one per boss".

| Keep | Comes from | Used for |
|---|---|---|
| Gold | Everything | Small prices everywhere |
| **Scrap** (new) | Breaking down weapons | Blacksmith only |
| Essence | Releasing souls | Medium only |
| **Boss Sigils** | Bosses | Gambler, and the medium's trades (replaces boss tokens) |

Starseeds stay inside the Wish Tree. Timber, prisms and petals: leave them out until town building is really built. If the island grows through story quests, it may never need timber.

## The blacksmith in detail
**1. Break down.** White 1 scrap, blue 3, yellow 8, orange 25. One button for "all white and blue". Never touches the weapon you hold, marked ones, or purples. Holding the button for one second replaces the "are you sure?" box for oranges.

**2. Raise to your level.** Keeps a weapon you love. Price per level: 2 scrap for blue, 4 for yellow, 8 for orange, plus some gold. A normal run should pay for 2 or 3 levels of a yellow. The number goes up with three hammer blows, each louder.

**3. Wake an orange.** Every orange has a sleeping line of text. He tells you what it wants, one small deed that fits it: "beat the Ice Giant without a potion", "win a fight in the rain". Do it, come back, and the weapon wakes in front of you. Its look changes a little.

**4. Move a power.** Takes the woken power out, **destroys that orange**, and puts it on another weapon you own, which then shows the power's color on its blade. One power per weapon. Never on or off a purple. (Same as the suggestion in NEXT_PLAN.)

## Making every visit feel good
| Idea | Score | Cost |
|---|---|---|
| A small light over anyone who can do something **new** for you | 9.5 | Small |
| One new line each time you come home, about what you just did | 9 | Medium, topic 7 has the system |
| Nobody more than 12 m from the boat, each in their own corner | 9 | Small |
| The first use of every service is free | 9 | Small |
| Gambler shows three face-down items after each boss, and you may take one spin on any | 8.5 | Medium |
| The shop itself changes as you use it: more tools, a trophy, a cat | 8.5 | Medium |
| Each person has one favor to ask, and a lasting thank-you | 8.5 | Medium, already in rpg-world-design.md |
| Works from the Bag too, once you know them | 7 | Kills the island's life. Only "break down" |

## What will NOT work for us
- **Daily stock, daily quests, timers.** We don't sell anything, so there is no reason to pressure people.
- **Upgrades that can fail or break your weapon.** Hated everywhere, and there is only one weapon slot.
- **A shop that sells normal weapons.** It makes bosses pointless.
- **Rerolling affixes over and over.** It turns one lucky evening into a slot machine. If needed later: one reroll per weapon, ever.
- **Any upgrade you can miss.** Already your rule.
- **Casino looks for the Gambler.** docs/design/treasure-gambler.md already says so, and age ratings are stricter about it.

## Build this first
1. **Merge the money.** js/souls/ reads boss tokens: turn saved tokens into sigils in js/save.js, once. Check prices in js/data/souls.js and js/data/gambler.js against each other: a boss pays 2 or 3 sigils but only 1 token today, so soul prices need to go up by about 2.5 times.
2. **Weapons remember their parts.** In js/stones/weaponDrops.js also store `base` ("Cutlass") beside the name. Without it, damage can't be worked out again when the level goes up.
3. **Rules first, no screen:** new `js/smith/smithRules.js` with `breakDown`, `raise`, `wake`, `movePower`. Pure functions like js/stones/gambler.js. Prices in a new `js/data/smith.js`.
4. **The Gambler's screen** (his rules are done): fastest win of all.
5. **The blacksmith's screen** in the Tide Glass look, opened by clicking him, with the same talk system as the Class Master (js/looks/classMaster.js).
6. **The light over heads:** one function per shop, `hasNews(hero)`, checked when you arrive.
7. Waking and moving powers come last, after the orange powers from topic 5 exist.

Suggested arrival, only if it helps the story chat: Stonecutter, blacksmith, medium, Gambler, Class Master before level 20.

## Questions for the owner
1. Merge boss tokens into Boss Sigils?
2. Should waking an orange be a deed (my pick, 9) or a price?
3. Does the gardener look after both pets and plants, or are they two people?
4. May "break down" also work from the Bag, away from the island?
