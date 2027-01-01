# Towns that live (js/town/, switch `hoist` for now)

People with a day of their own who react to you, for any land with real heights. **A town is only data.** Examples: js/data/town/hoist.js (24 people, a clock) and js/data/town/halfstorm.js (three people, no clock).

## Give your land people
1. Write js/data/town/<land>.js: `PLACES` (where somebody can stand, sit, work), `PEOPLE` (body, manner, voice, their day), `TOWN`. The two examples have everything there is.
2. Write the stories in js/data/quests/<land>/index.js. Shapes: top of js/quests/rules.js. New there: a step may have `zone`, a step or an ending may have `fact`.
3. In your land: `const town = createTown({ env, land, H, lift, clock, data, quests, rooms, tools })`, then `parts.push(town.part)`, `story: town.story`, `town.lens(cam)` right after the camera has its place, `town.frame(cam, dt)` last. js/land/hoist/index.js shows it.
4. `node tools/check-town.mjs` (add your town to its list).

## What comes by itself
- **Their day:** they walk around walls and up stairs, sit, hammer, mend, sweep, eat, play, dance (js/town/poses.js), go home through their own door and come out of it again.
- **They look at you** when you come near, from farther away the better they know you.
- **They say something when you** are hurt, wet, run past, bump into them, jump around, climb on things, stare, are out late, have a new weapon, have grown, were dead, were gone for more than a day. Words: js/data/town/reactions.js, the same for every town. Six manners: warm, sour, shy, loud, old, kid.
- **`motions: true` in the town's data** = they sit down, get up, talk and pick things up with the Mixamo motions (docs/MOTIONS.md "In a town"). Places: `swing` for stools at a table. Who gets up now and then and who keeps a box beside the stall: js/data/townMotions.js.
- **Nobody turns because you walk by** (the owner, Dec 30). In a talk, whoever sits or works only turns his head and stays seated, whoever stands turns as far as his head needs, and the camera comes around to the face. Only who says something to you in passing looks at you. Test: tools/open/villagersTalk.mjs. A town that stares on purpose is an idea for later: docs/ideas/future-places.md.
- **Two who stand together gossip,** half of the time about you. Come close and they stop.
- **Children** play tag, and once you are known they run after you and act out your fights.
- **What they have heard about you:** docs/FAME.md.
- `mute: ['captain']` on a person = a deed they never bring up. Nobody says their own name.

## The clock (js/town/clock.js)
A day is 18 minutes. `clock.hold(19.3, 20.3)` for a party, `clock.skip(20)` when he sits on a bench. In conditions: `hour: [22, 5]`. `hero.mornings` counts the mornings, `mornings: ['hoist.joan', 1]` = one morning after that choice.

## A store that buys and sells
`opens: 'trade'` in js/data/stalls.js, rules js/smith/tradeRules.js: potions, two weapons a day, a Tidestone every other day, sells what you don't want, buy back until tomorrow. Nothing better than what drops, buying and selling again always loses money.
