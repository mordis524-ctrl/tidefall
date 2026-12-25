// A TRIP TOGETHER (coopTown): two friends go from one place to the next. Every place is a page of its own, so both browsers write down who they are,
// load the next page, and find each other again under the same code. A refresh works the same way.
import { COOP } from '../data/coop.js';
import { coop } from './state.js';
import { loadHero } from '../save.js';
import { NEW } from '../data/newLooks.js';

const KEY = 'tf_coop_trip', BACK = 'tf_coop_demo';
const mine = host => KEY + (host ? '_host' : '_guest');
const get = host => { try { return JSON.parse(sessionStorage.getItem(mine(host))); } catch (e) { return null; } };
// Who we are and where, for the page that comes next (also after a refresh)
export function note(zone, seed) {
  try { sessionStorage.setItem(mine(coop.host), JSON.stringify({ zone, seed, code: coop.code, host: coop.host, token: coop.token, hero: coop.heroId, friend: coop.friend?.name || coop.friendName, build: COOP.build })); return true; } catch (e) { return false; }
}
// The next page's address. What a test link asked for stays on.
export function startTrip(zone, seed) {
  const was = new URLSearchParams(location.search), p = new URLSearchParams({ demo: '', coop: coop.host ? '' : coop.code, trip: '', zone, seed });
  for (const k of ['town', 'new', 'old', 'coopLocal', 'lag', 'jitter', 'peer', 'wasd', 'fps', 'name', 'captain']) if (was.has(k)) p.set(k, was.get(k));
  if (NEW.demoKeep && !/\bdemoKeep\b/.test(p.get('new') || '')) p.set('new', [p.get('new'), 'demoKeep'].filter(Boolean).join(','));   // THE NEW KEEP goes along, also from a link with map=new
  return note(zone, seed) ? location.pathname + '?' + p : null;
}
export const endTrip = () => { try { sessionStorage.removeItem(mine(coop.host)); sessionStorage.removeItem(BACK); } catch (e) { /* storage blocked */ } };
// The new page: true = this is such a trip, the connection is on its way, and the world can be built right now
export function takeTrip(steadyLink) {
  const p = new URLSearchParams(location.search), T = p.has('trip') && get(!p.get('coop')), h = T && loadHero(T.hero);
  if (!T || !h || T.zone !== p.get('zone') || String(T.seed) !== p.get('seed') || T.build !== COOP.build) return false;
  Object.assign(coop, { on: true, demo: true, host: T.host, guest: !T.host, code: T.code, token: T.token, heroId: T.hero, name: h.name, friendName: T.friend, seed: +T.seed, early: [] });
  const link = coop.link = steadyLink(T.code, T.host, T.token);
  const hello = () => link.send({ k: 'hello', build: COOP.build, name: coop.name, seed: coop.seed, demo: true, id: coop.heroId });
  // somebody who typed the code while this page was still loading gets his answer; everything else waits for the game (js/game/coopGame.js)
  link.onMessage = m => { if (m.k !== 'hello') coop.early.push(m); else if (coop.host) hello(); };
  if (coop.guest) try { sessionStorage.setItem(BACK, JSON.stringify({ code: coop.code, hero: coop.heroId })); } catch (e) { /* storage blocked */ }
  document.body.classList.add('coop'); return true;
}
