# Job 25, buffs and status effects: where it stands
Branch `job25-status`. Order: docs/TONIGHT.md, job 25.

## Done
1. **The list and the module (step 1).** `js/data/statuses.js` (names, colors, icons, sentences, looks), `js/status/store.js` (the pure store: `status.set / clear / list / tick`), `js/game/statuses.js` (reads timers that were there before, co-op, test link, the lasting burn and poison behind `?new=heroAilments`). No fight number changed.

## One line for a source, in any land
`import { status, HERO } from '../status/store.js';` then `status.set(HERO, 'chill', { seconds: 2.2, slow: .45, from: 'Frostbound Bosun' });` The options stand at the top of js/status/store.js.

## Bosses that freeze, stun or drag the hero
- Ice Giant, Avalanche: reported (`freeze` in js/game/bossBrains.js).
- Captain, flood: reported (everything that lowers `st.slowMul` is).
- A boss who is dizzy or stunned himself: reported by itself, from `e.stun`.
- The Tollkeeper and Vesperlock (jobs 10 and 14): freezing goes through `env.freeze` or needs the one line above with `{ left: () => st.frozen }`; a slow through `st.slowMul` shows up by itself; dragging or knocking the hero over needs `status.set(HERO, 'stun', { seconds, from: e.def.name })` if he cannot act meanwhile.

## Co-op
Two new messages: `statuses` (what my hero has) and `foeStatus` (what I did to an enemy). An older build ignores them, but both players must match anyway: `COOP.build` must go up once (the lead's).

## Found on the way
js/abilityEngine.js `burn()` used a name it never got (`a`), so the first ability with `burnSeconds` over 0 would have stopped the game. Fixed. No ability uses it today.
