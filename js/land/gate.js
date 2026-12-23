// THE GATE: the Redmoon Coast is not open yet. Only a test link with the right word in it (&key=...) gets in; everybody else who types
// ?zone=redmoon lands where they always did. The word itself is not in this repo, only its fingerprint. That keeps guests out, not
// somebody who reads this file: for a real lock the whole game would have to sit behind a sign-in.
// The lock on the whole game is another one: js/lock.js.
// A browser that came in once with the word is remembered. On your own machine (localhost) it is always open.
// To open the land for everybody: `open = asked`.
import { home, knows } from '../lock.js';
const MARK = 'wh6yafl7o', KEEP = 'tf_redmoon_word', params = new URLSearchParams(globalThis.location?.search || '');
export const knowsKey = () => knows(params.get('key'), MARK, KEEP);
const asked = params.get('zone') === 'redmoon';
export const open = asked && (home || knowsKey());

// &tester : a level 20 hero of its own, saved like any other, so a long story can be played over several evenings (js/game/boot.js)
export const wantsTester = open && params.has('tester');
export function tester({ listHeroes, newHero, saveHero }) {
  const cls = params.get('cls') || 'warrior', name = 'Moon ' + cls[0].toUpperCase() + cls.slice(1), old = listHeroes().find(h => h.redmoonTester === cls);
  if (old) return old;
  const h = Object.assign(newHero({ name, cls }), { lvl: 20, gold: 500, pots: 5, redmoonTester: cls }); saveHero(h); return listHeroes().find(x => x.id === h.id) || h;
}
