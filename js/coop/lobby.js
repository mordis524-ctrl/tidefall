// CO-OP LOBBY (?coop): Host gives you a code, Join takes one. It runs before the world is built, because both players
// need the same rooms: the host's seed goes to the friend, and then both browsers build the same Keep.
// A link with the code in it (?coop=ABCDE) opens straight on Join.
import { COOP } from '../data/coop.js';
import { mapFor } from '../data/mapWish.js';   // DUNGEON MAPS
import { coop } from './state.js';
import { openLink, steadyLink, newCode, cleanCode, LOCAL } from './net.js';
import { note, takeTrip } from './trip.js';
import { NEW } from '../data/tonight.js';
import { drawTiers } from '../ui/difficulty.js';   // STORY
import { TIERS } from '../data/scaling.js';
import { scalingState, tierFor } from '../scaling.js';
import { saveHero } from '../save.js';

const DEMO = NEW.demo;   // DEMO (?demo&coop): real heroes of any class (js/coop/heroPick.js) instead of two test Warriors

const SAY = {
  nobody: 'Nobody is hosting with that code. Check the letters, or ask your friend for a new code.',
  offline: 'Could not reach the matchmaking service. Check your internet and try again.',
  browser: 'This browser can’t connect to other players. Chrome, Edge and Firefox work.',
  taken: 'That code is in use. Trying another one…',
  full: 'That game already has two players.',
  build: 'You two have different versions of the game. Both of you: refresh this page, then try again.',
  slow: 'Found your friend, but the two networks won’t connect. Try again, or have one of you use a phone hotspot.',
  left: 'Your friend left.',
  same: 'That hero is already in there. Pick another one.',
};
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };

export async function openLobby() {
  if (takeTrip(steadyLink)) return;   // TOGETHER IN TOWN: they come from the last place, side by side. No lobby
  const params = new URLSearchParams(location.search), given = cleanCode(params.get('coop')), auto = params.get('auto');
  const box = document.createElement('div'); box.id = 'coopLobby'; box.className = 'screen on';
  box.innerHTML = `<div class="panel">
    <h2>Play together</h2>
    <p class="coSub">Two Warriors, one Drowned Keep. This is a test: these heroes are not saved.</p>
    <label class="lbl" for="coName">Your name</label>
    <input id="coName" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Name your Warrior">
    <div class="coStart">
      <button id="coHost" type="button">Host a game</button>
      <div id="coTier" hidden></div>
      <div class="coOr">or join a friend</div>
      <div class="coJoin"><input id="coCode" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code" aria-label="Your friend’s code"><button id="coGo" type="button">Join</button></div>
    </div>
    <div class="coWait" hidden>
      <div class="lbl">Your code</div><div class="coCode" id="coMine"></div>
      <button id="coCopy" type="button" class="alt">Copy a link for your friend</button>
    </div>
    <p class="coSay" role="status"></p>
    <button id="coBack" type="button" class="alt">Back to the game</button>
  </div>`;
  document.body.append(box); coop.demo = DEMO;
  const pick = DEMO ? (await import('./heroPick.js')).heroPick(box, params, given) : null;
  // STORY: whoever hosts picks the difficulty for both, right under the Host button. A demo hero keeps the choice, a test Warrior has it in the link
  let tier = params.get('tier'), tierHero = null;
  const tierRow = () => { if (!NEW.storyMode || given) return; const h = pick?.hero() || {}; if (pick && h !== tierHero) { tierHero = h; tier = tierFor(h, COOP.zone); } if (!TIERS[tier]) tier = 'normal';
    const row = box.querySelector('#coTier'); row.hidden = false; drawTiers(row, { hero: h, now: tier, only: COOP.zone, pick(id) { tier = id; tierRow(); }, locked: 'The host picks for both of you.' }); };
  const $ = s => box.querySelector(s), say = (t, bad) => { $('.coSay').textContent = t || ''; $('.coSay').classList.toggle('bad', !!bad); };
  if (!pick) $('#coName').value = params.get('name') || store.get('tf_coop_name') || '';
  if (given) { $('#coCode').value = given; box.classList.add('invited'); $('.coOr').textContent = 'or'; say(DEMO ? 'Your friend is waiting. Pick your hero and press Join.' : 'Your friend is waiting. Type your name and press Join.'); }
  tierRow(); if (pick) box.addEventListener('click', () => setTimeout(tierRow));   // another hero, another choice
  $('#coBack').onclick = () => { coop.link?.close(); location.replace(pick ? pick.back() : location.pathname); };

  return new Promise(done => {
    let busy = false, tries = 0;
    const name = () => pick ? pick.hero().name : ($('#coName').value.trim() || (coop.host ? 'Host' : 'Friend')).slice(0, 14);
    const lock = on => { busy = on; for (const id of ['#coHost', '#coGo', '#coName', '#coCode']) $(id).disabled = on; pick?.lock(on); };
    const fail = why => { coop.link?.close(); coop.link = null; lock(false); $('.coWait').hidden = true; $('.coStart').hidden = false; box.classList.remove('waiting'); say(SAY[why] || SAY.offline, true); };

    // Both sides greet each other; the host's greeting carries the seed.
    function shake(link) {
      let said = false;
      const hello = () => { if (said) return; said = true; link.send({ k: 'hello', build: COOP.build, name: coop.name, seed: coop.seed, strong: coop.strong, map: mapFor(COOP.zone) || undefined, demo: DEMO, id: coop.heroId || undefined }); };
      link.onMessage = m => {
        if (m.k === 'full') { fail('full'); return; }
        if (m.k !== 'hello') return;
        if (m.build !== COOP.build) { fail('build'); return; }
        if (!!m.demo !== DEMO) { if (coop.guest) { link.close(); location.replace(location.pathname + (m.demo ? '?demo&coop=' : '?coop=') + coop.code); } else hello(); return; }   // DEMO: the friend typed the code on the other page: over to the right one
        if (DEMO && coop.guest && (m.map === 'new') !== !!NEW.demoKeep) {   // THE NEW KEEP: the host's page has the other Keep. Over to the same one, the code stays
          const p = new URLSearchParams(location.search), l = k => (p.get(k) || '').split(',').filter(x => x && x !== 'demoKeep'), put = (k, v) => v.length ? p.set(k, v.join(',')) : p.delete(k);
          put('new', m.map === 'new' ? [...l('new'), 'demoKeep'] : l('new')); put('old', m.map === 'new' ? l('old') : [...l('old'), 'demoKeep']); p.delete('map'); p.set('coop', coop.code); link.close(); location.replace(location.pathname + '?' + p); return;
        }
        if (DEMO && m.id === coop.heroId) { if (coop.guest) fail('same'); else { hello(); said = false; } return; }
        if (coop.guest) { coop.seed = m.seed; coop.strong = !!m.strong; coop.map = m.map; }   // the host picks the rooms and the kind of test heroes
        coop.friendName = String(m.name || 'Friend').slice(0, 14);
        hello(); start(link);   // the friend's greeting can get here before our own channels report open
      };
      link.onOpen = hello; link.onClose = why => { if (coop.host && why !== 'offline') { say(SAY.left, true); return; } fail(why); };
      if (link.open) hello();
    }
    function start(link) {
      // messages that come in while the world is being built wait here (js/game/coopGame.js picks them up)
      coop.early = []; link.onMessage = m => { if (m.k !== 'hello') coop.early.push(m); }; link.onOpen = () => {}; link.onClose = () => { coop.lostEarly = true; };
      coop.on = true; pick?.keep();
      const p = new URLSearchParams(location.search);
      p.set('coop', coop.host ? '' : coop.code); p.set('zone', DEMO && NEW.coopTown ? COOP.town : COOP.zone); p.set('seed', coop.seed); if (coop.strong) p.set('strong', ''); else p.delete('strong'); if (NEW.storyMode && !given) { if (coop.host && !pick && tier !== 'normal') p.set('tier', tier); else p.delete('tier'); }/* STORY */ if (coop.guest) { if (coop.map) p.set('map', coop.map); else p.delete('map'); }   // DUNGEON MAPS: the host picks the kind of Keep
      for (const k of ['trip', 'play', 'wave', 'boss', 'lab', 'edit', 'grip', 'pose', 'bossTest', 'travel', 'auto', ...(DEMO ? ['hero', 'from', 'cls', 'name'] : [])]) p.delete(k);
      if (DEMO && NEW.coopTown && note(COOP.town, coop.seed)) p.set('trip', '');   // TOGETHER IN TOWN: a refresh finds the way back in, for the host too
      history.replaceState(null, '', '?' + p);
      document.body.classList.add('coop');
      box.remove(); done();
    }
    async function host() {
      if (busy || pick && !pick.ready(say)) return; lock(true); coop.host = true; coop.guest = false; coop.name = name(); if (pick && NEW.storyMode && !given) { const h = pick.hero(); scalingState(h).tier = tier; if (pick.own()) saveHero(h); }/* STORY */ if (!pick) store.set('tf_coop_name', coop.name);
      coop.seed = params.has('seed') ? +params.get('seed') : Math.floor(Math.random() * 1e9);
      coop.strong = params.has('strong'); coop.code = LOCAL && given ? given : newCode(); coop.token = newCode() + newCode(); say('Making your code…');
      try { coop.link = await openLink(coop.code, true, coop.token); } catch (e) { if (e.why === 'taken' && ++tries < 3) { lock(false); host(); return; } fail(e.why); return; }
      $('.coStart').hidden = true; $('.coWait').hidden = false; box.classList.add('waiting'); $('#coMine').textContent = coop.code;
      say('Give your friend this code. The game starts when they join. Keep this tab open.');
      shake(coop.link);
    }
    async function join() {
      if (busy) return; const code = cleanCode($('#coCode').value);
      if (code.length < COOP.code.length) { say(`The code has ${COOP.code.length} letters.`, true); $('#coCode').focus(); return; }
      if (pick && !pick.ready(say)) return;
      lock(true); coop.guest = true; coop.host = false; coop.code = code; coop.name = name(); if (!pick) store.set('tf_coop_name', coop.name); say('Looking for your friend…');
      try { coop.link = await openLink(code, false); } catch (e) { fail(e.why); return; }
      const slow = setTimeout(() => { if (coop.link && !coop.link.open && !coop.on) fail('slow'); }, 20000);
      shake(coop.link); const open = coop.link.onOpen; coop.link.onOpen = () => { clearTimeout(slow); open(); };
    }
    $('#coHost').onclick = host; $('#coGo').onclick = join;
    $('#coCode').oninput = e => { e.target.value = cleanCode(e.target.value); };
    $('#coCode').onkeydown = $('#coName').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && ($('#coCode').value || e.target.id === 'coCode')) join(); };
    $('#coCopy').onclick = async () => {
      const url = location.origin + location.pathname + (DEMO ? '?demo&coop=' : '?coop=') + coop.code;
      try { await navigator.clipboard.writeText(url); say('Link copied. Send it to your friend.'); } catch (e) { say(url); }
    };
    if (auto === 'host') host(); else if (auto === 'guest') join(); else if (pick?.returning) { say('Going back to your friend…'); join(); } else if (given && !pick) $('#coName').focus();
  });
}
