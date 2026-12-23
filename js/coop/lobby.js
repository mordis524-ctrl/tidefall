// CO-OP LOBBY (?coop): Host gives you a code, Join takes one. It runs before the world is built, because both players
// need the same rooms: the host's seed goes to the friend, and then both browsers build the same Keep.
// A link with the code in it (?coop=ABCDE) opens straight on Join.
import { COOP } from '../data/coop.js';
import { coop } from './state.js';
import { openLink, newCode, cleanCode, LOCAL } from './net.js';

const SAY = {
  nobody: 'Nobody is hosting with that code. Check the letters, or ask your friend for a new code.',
  offline: 'Could not reach the matchmaking service. Check your internet and try again.',
  browser: 'This browser can’t connect to other players. Chrome, Edge and Firefox work.',
  taken: 'That code is in use. Trying another one…',
  full: 'That game already has two players.',
  gate: 'Your friend is in a place that isn’t open to everybody yet. Ask them for the full test link, open it once, then join again.',   // LAND:
  build: 'You two have different versions of the game. Both of you: refresh this page, then try again.',
  slow: 'Found your friend, but the two networks won’t connect. Try again, or have one of you use a phone hotspot.',
  left: 'Your friend left.',
};
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };

// LAND: may this browser go there? js/land/gate.js reads the address once, so the zone is written into it first.
async function landOpen(zone) {
  const p = new URLSearchParams(location.search); p.set('zone', zone); history.replaceState(null, '', '?' + p);
  return !!COOP.lands[zone] && (await import('../land/gate.js')).open;
}
export function openLobby() {
  const params = new URLSearchParams(location.search), given = cleanCode(params.get('coop')), auto = params.get('auto');
  const box = document.createElement('div'); box.id = 'coopLobby'; box.className = 'screen on';
  box.innerHTML = `<div class="panel">
    <h2>Play together</h2>
    <p class="coSub">${COOP.lands[params.get('zone')]?.sub || 'Two Warriors, one Drowned Keep. This is a test: these heroes are not saved.'}</p>
    <label class="lbl" for="coName">Your name</label>
    <input id="coName" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Name your Warrior">
    <div class="coStart">
      <button id="coHost" type="button">Host a game</button>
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
  document.body.append(box);
  const $ = s => box.querySelector(s), say = (t, bad) => { $('.coSay').textContent = t || ''; $('.coSay').classList.toggle('bad', !!bad); };
  $('#coName').value = params.get('name') || store.get('tf_coop_name') || '';
  if (given) { $('#coCode').value = given; box.classList.add('invited'); $('.coOr').textContent = 'or'; say('Your friend is waiting. Type your name and press Join.'); }
  $('#coBack').onclick = () => { coop.link?.close(); location.href = location.pathname; };

  return new Promise(done => {
    let busy = false, tries = 0;
    const name = () => ($('#coName').value.trim() || (coop.host ? 'Host' : 'Friend')).slice(0, 14);
    const lock = on => { busy = on; for (const id of ['#coHost', '#coGo', '#coName', '#coCode']) $(id).disabled = on; };
    const fail = why => { coop.link?.close(); coop.link = null; lock(false); $('.coWait').hidden = true; $('.coStart').hidden = false; say(SAY[why] || SAY.offline, true); };

    // Both sides greet each other; the host's greeting carries the seed.
    function shake(link) {
      let said = false;
      const hello = () => { if (said) return; said = true; link.send({ k: 'hello', build: COOP.build, name: coop.name, seed: coop.seed, strong: coop.strong, map: params.get('map') || undefined, zone: coop.zone || undefined }); };
      link.onMessage = async m => {
        if (m.k === 'full') { fail('full'); return; }
        if (m.k !== 'hello') { coop.early?.push(m); return; }
        if (m.build !== COOP.build) { fail('build'); return; }
        if (coop.guest) { coop.seed = m.seed; coop.strong = !!m.strong; coop.map = m.map; coop.zone = null; if (m.zone) { coop.early = []; if (!await landOpen(m.zone)) { coop.early = null; fail('gate'); return; } coop.zone = m.zone; } }   // LAND:   // the host picks the rooms and the kind of test heroes
        coop.friendName = String(m.name || 'Friend').slice(0, 14);
        hello(); start(link);   // the friend's greeting can get here before our own channels report open
      };
      link.onOpen = hello; link.onClose = why => { if (coop.host && why !== 'offline') { say(SAY.left, true); return; } fail(why); };
      if (link.open) hello();
    }
    function start(link) {
      // messages that come in while the world is being built wait here (js/game/coopGame.js picks them up)
      coop.early ||= []; link.onMessage = m => { if (m.k !== 'hello') coop.early.push(m); }; link.onOpen = () => {}; link.onClose = () => { coop.lostEarly = true; };
      coop.on = true;
      const p = new URLSearchParams(location.search);
      p.set('coop', coop.host ? '' : coop.code); p.set('zone', coop.zone || COOP.zone); p.set('seed', coop.seed); if (coop.strong) p.set('strong', ''); else p.delete('strong'); if (coop.guest) { if (coop.map) p.set('map', coop.map); else p.delete('map'); }   // DUNGEON MAPS: the host picks the kind of Keep
      for (const k of ['play', 'wave', 'boss', 'lab', 'edit', 'grip', 'pose', 'bossTest', 'travel', 'auto']) p.delete(k);
      history.replaceState(null, '', '?' + p);
      document.body.classList.add('coop');
      box.remove(); done();
    }
    async function host() {
      if (busy) return; lock(true); coop.host = true; coop.guest = false; coop.name = name(); store.set('tf_coop_name', coop.name);
      coop.seed = params.has('seed') ? +params.get('seed') : Math.floor(Math.random() * 1e9);
      coop.strong = params.has('strong'); coop.zone = COOP.lands[params.get('zone')] && await landOpen(params.get('zone')) ? params.get('zone') : null;/* LAND: */ coop.code = LOCAL && given ? given : newCode(); say('Making your code…');
      try { coop.link = await openLink(coop.code, true); } catch (e) { if (e.why === 'taken' && ++tries < 3) { lock(false); host(); return; } fail(e.why); return; }
      $('.coStart').hidden = true; $('.coWait').hidden = false; $('#coMine').textContent = coop.code;
      say('Give your friend this code. The game starts when they join. Keep this tab open.');
      shake(coop.link);
    }
    async function join() {
      if (busy) return; const code = cleanCode($('#coCode').value);
      if (code.length < COOP.code.length) { say(`The code has ${COOP.code.length} letters.`, true); $('#coCode').focus(); return; }
      lock(true); coop.guest = true; coop.host = false; coop.code = code; coop.name = name(); store.set('tf_coop_name', coop.name); say('Looking for your friend…');
      try { coop.link = await openLink(code, false); } catch (e) { fail(e.why); return; }
      const slow = setTimeout(() => { if (coop.link && !coop.link.open && !coop.on) fail('slow'); }, 20000);
      shake(coop.link); const open = coop.link.onOpen; coop.link.onOpen = () => { clearTimeout(slow); open(); };
    }
    $('#coHost').onclick = host; $('#coGo').onclick = join;
    $('#coCode').oninput = e => { e.target.value = cleanCode(e.target.value); };
    $('#coCode').onkeydown = $('#coName').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && ($('#coCode').value || e.target.id === 'coCode')) join(); };
    $('#coCopy').onclick = async () => {
      const url = location.origin + location.pathname + '?coop=' + coop.code;
      try { await navigator.clipboard.writeText(url); say('Link copied. Send it to your friend.'); } catch (e) { say(url); }
    };
    if (auto === 'host') host(); else if (auto === 'guest') join(); else if (given) $('#coName').focus();
  });
}
