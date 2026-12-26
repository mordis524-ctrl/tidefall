// WHICH DUNGEONS OPEN AS REAL MAPS (js/zones/maps/). `&map=new` on a link opens any of them; in the demo the switch `demoKeep` opens the new
// Drowned Keep by itself. Everybody who wants to know asks here: js/world.js, js/travel.js, the co-op lobby. Pure, imports only the switches.
import { NEW } from './newLooks.js';
const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const mapFor = zone => NEW.newKeep && zone === 'drownedKeep' && !P.has('horde') ? 'deep' /* NEWKEEP */ : P.get('map') || ((NEW.demo && NEW.demoKeep || NEW.openKeep/* OPENCAM */) && zone === 'drownedKeep' && !P.has('horde') ? 'new' : null);
