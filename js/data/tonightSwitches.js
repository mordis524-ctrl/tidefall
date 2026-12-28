// SWITCHES of the branch tonight/boss-marks, both OFF until the owner says yes. Read them from here (import { NEW } from this file) or, in
// files that load after this one, from js/data/newLooks.js: it is the same object. When the lead moves the two lines into newLooks.js,
// nothing here has to change (??= keeps what is already set). Try one: &new=dangerMarks,duskGuardian on a game link.
import { NEW } from './newLooks.js';
NEW.dangerMarks ??= false;    // the marks by the names of elites, rares and bosses: how dangerous he is for YOU (js/data/bossMarks.js, js/marks/)
NEW.duskGuardian ??= false;   // Orren, Keeper of Dusk, as the brutal guardian of Larkglass Castle (js/data/duskGuardian.js, js/boss/orren.js)
{
  const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), old = (P.get('old') || '').split(','), on = (P.get('new') || '').split(',');
  if (NEW.valeLife) NEW.duskGuardian = NEW.glassTide = true;   // VALELIFE: he guards Halfstorm's castle as well
  if (P.get('bossTest') === 'orren') NEW.duskGuardian = NEW.glassTide = true;
  for (const k of ['dangerMarks', 'duskGuardian']) { if (on.includes(k)) NEW[k] = true; if (old.includes(k) || old.includes('all')) NEW[k] = false; }
}
export { NEW };
