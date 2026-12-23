# Job 25, buffs and status effects: where it stands
Branch `job25-status`. Order: docs/TONIGHT.md, job 25. All three steps are built and on main. The second try (burning, poisoned, stronger, big fights, the row) is on this branch; open: its blind score, then `statusLooks: true`, and the owner's yes for the lasting burn and poison.

1. **The list and the module.** `js/data/statuses.js` (names, colors, icons, sentences, looks, test names, the numbers of the lasting burn and poison), `js/status/store.js` (the pure store: `status.set / clear / list / tick`), `js/game/statuses.js` (reads timers that were there before, co-op, test link). No fight number changed.
2. **The row.** `js/hud/statusRow.js`, `js/data/statusRow.js`, `css/statusRow.css`; put on the page by `js/game/hud.js`: over the hero's bar, under the boss bar (left end, so it never covers his face), under the friend's bar.
3. **The body.** `js/status/bodies.js` (tint, edge light and colored ink line on the meshes that are there anyway), `js/status/pieces.js` (flames, bubbles, frost, stars, drops, arrow heads in one draw; ice blocks in one; glass shells in one), `js/game/statusLooks.js` (who gets what each frame). Five new painted shapes at the end of `js/fx/paintAtlas.js`.

4. **Crowds** (second try): from 4 bodies with a status on, enemies' pieces shrink and thin out (`CROWD` in js/game/statusLooks.js); the hero's and a boss's never do. What others wear fades where it would cover the hero (`keepClear`), and he shines through whoever stands in front of him (`js/status/shineThrough.js`, one more draw, only then).

Switches: `statusLooks` (row and bodies), `heroAilments` (enemies can set the hero on fire or poison him; off).

## One line for a source, in any land
`import { status, HERO } from '../status/store.js';` then `status.set(HERO, 'chill', { seconds: 2.2, slow: .45, from: 'Frostbound Bosun' });` The options stand at the top of js/status/store.js.

## Test links
`?play&zone=drownedKeep&status=burn,poison,chill,freeze,stun,shield,cry`, with `&statusOn=foes`, `&statusOn=boss` (`?bossTest=captain&status=burn&statusOn=boss`) or `&statusOn=friend`. The lasting ones: `?play&zone=emberDepths&new=heroAilments`.
The test link shows them only: `freeze` and `stun` from the link don't stop the hero.

## Bosses that freeze, stun or drag the hero
- Ice Giant, Avalanche: reported (`freeze` in js/game/bossBrains.js), tried in the real fight.
- Captain, flood: reported (everything that lowers `st.slowMul` is).
- A boss who is dizzy or stunned himself: shown by itself, from `e.stun`. `looks.dizzy` and `looks.frozen` (js/boss/bossStandIns.js) draw nothing while `statusLooks` is on.
- The Tollkeeper and Vesperlock (jobs 10 and 14): a freeze goes through `env.freeze` or needs the one line above with `{ left: () => st.frozen }`; a slow through `st.slowMul` shows up by itself; dragging or knocking the hero over needs `status.set(HERO, 'stun', { seconds, from: e.def.name })` if he cannot act meanwhile.

## Co-op
Two new messages: `statuses` (what my hero has) and `foeStatus` (what I did to an enemy). `COOP.build` must go up once (the lead's).

## Found on the way
js/abilityEngine.js `burn()` used a name it never got (`a`), so the first ability with `burnSeconds` over 0 would have stopped the game. Fixed. No ability uses it today.

## Left as it is
- A Warded elite keeps his gold bubble and the Necromancer his bone shards: they are their own signs, not a second status look.
- Minions and pets show no statuses.
- War Cry has no gold edge around the body anymore (the scorer: a wash that hides the hero): light in arms and weapon, a gold sword and arrow heads over the head.
