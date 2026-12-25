// CONNECTION TEST (connection-test.html): the same check on both screens, in plain words. The game never loads this file.
// Alone, right when the page opens: is the matchmaking service there, does this network have an address others can see, does the relay answer.
// For two, three connections at the same time: "direct" (no relay allowed), "relay" (only the relay allowed), "game" (openLink from net.js, as the game does it).
// The result text never holds an address (IP) or a code.
import { newCode, cleanCode, openLink, loadPeer } from './net.js';
import { COOP } from '../data/coop.js';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), WAIT = 35000, PREFIX = 'tidefall-check-';
// Automated checks only, and only on a machine of our own: &peer=host:port&stun=host:port&turn=host:port
const HOME = /^(localhost|127\.|10\.)/.test(location.hostname), own = HOME ? { peer: Q.get('peer'), stun: Q.get('stun'), turn: Q.get('turn') } : {};
const STUN = own.stun ? [{ urls: 'stun:' + own.stun }] : [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
// The relay the game has today is the free one that comes with PeerJS.
const relayServers = () => own.turn ? [{ urls: 'turn:' + own.turn, username: 'test', credential: 'test' }] : globalThis.peerjs.util.defaultConfig.iceServers.filter(s => [].concat(s.urls).some(u => u.startsWith('turn')));
const service = () => { if (!own.peer) return {}; const [host, port] = own.peer.split(':'); return { host, port: +port, path: '/' }; };

// ---------- what is on the page ----------
const facts = { solo: {}, pair: {} }; let side = '';
function line(list, id, name, is, text, small = '') {
  let li = $(id); if (!li) { li = document.createElement('li'); li.id = id; $(list).append(li); }
  li.dataset.is = is; li.replaceChildren(Object.assign(document.createElement('b'), { textContent: name }), document.createElement('span'));
  li.lastChild.append(text); if (small) li.lastChild.append(Object.assign(document.createElement('small'), { textContent: small }));
}
const say = t => { $('say').textContent = t || ''; };

// ---------- alone ----------
// Collects the ways this browser can be reached. Stops early when `enough` says so.
function gather(iceServers, iceTransportPolicy, ms, enough) {
  return new Promise(done => {
    const found = [], errors = new Set(), pc = new RTCPeerConnection({ iceServers, iceTransportPolicy }), t = setTimeout(end, ms); let over = false;
    function end() { if (over) return; over = true; clearTimeout(t); pc.close(); done({ found, errors: [...errors] }); }
    pc.onicecandidate = e => { if (!e.candidate) { end(); return; } if (e.candidate.candidate) found.push(e.candidate); if (enough?.(found)) end(); };
    pc.onicecandidateerror = e => errors.add(e.errorCode);
    pc.createDataChannel('x'); pc.createOffer().then(o => pc.setLocalDescription(o)).catch(end);
  });
}
async function matchmaking() {
  let Peer; try { Peer = await loadPeer(); } catch (e) { return 'library'; }
  return new Promise(done => {
    const peer = new Peer({ debug: 0, ...service() }), end = r => { clearTimeout(t); peer.destroy(); done(r); }, t = setTimeout(() => end('no answer'), 12000);
    peer.once('open', () => end('')); peer.once('error', e => end(e.type || 'error'));
  });
}
async function alone() {
  const S = facts.solo;
  line('soloList', 'sMeet', 'Matchmaking', 'wait', 'Checking…'); line('soloList', 'sSeen', 'Your network', 'wait', 'Checking…'); line('soloList', 'sRelay', 'The relay', 'wait', 'Checking…');
  if (!globalThis.RTCPeerConnection) { S.webrtc = false; for (const [id, n] of [['sSeen', 'Your network'], ['sRelay', 'The relay']]) line('soloList', id, n, 'no', 'This browser can’t connect to other players.', 'A privacy setting or an add-on may be turning it off. Try Chrome.'); }
  const meet = matchmaking().then(why => { S.meet = why || 'yes'; line('soloList', 'sMeet', 'Matchmaking', why ? 'no' : 'yes', why ? 'It didn’t answer. Without it you two can’t find each other.' : 'It answers. That’s the service that introduces you two.', why ? 'An ad blocker or a firewall can cause this.' : ''); });
  if (S.webrtc === false) { await meet; return; }
  const seen = gather(STUN, 'all', 8000).then(({ found, errors }) => {
    const out = found.filter(c => c.type === 'srflx'); S.seen = out.length; S.ports = new Set(out.map(c => c.port)).size; S.local = found.filter(c => c.type === 'host' && c.protocol === 'udp').length; S.seenErrors = errors;
    line('soloList', 'sSeen', 'Your network', out.length ? 'yes' : 'no', out.length ? 'Others can see an address for you. A direct connection has a chance.' : 'No address that others can see. A direct connection from here will hardly work.');
  });
  await meet; if (S.meet === 'library') { line('soloList', 'sRelay', 'The relay', 'no', 'Not checked.'); await seen; return; }
  const { found, errors } = await gather(relayServers(), 'relay', 12000, f => f.length); S.relay = found.length ? 'yes' : 'no'; S.relayErrors = errors;
  line('soloList', 'sRelay', 'The relay', found.length ? 'yes' : 'no', found.length ? 'The relay answers you.' : 'The relay doesn’t answer you.', 'This is the free relay the game uses today.');
  await seen;
}

// ---------- for two ----------
const KINDS = {
  direct: { name: 'Direct', yes: 'Works. You two reach each other without help.', no: 'Doesn’t work between your two networks.' },
  relay: { name: 'Relay', yes: 'Works. Everything can go through the relay.', no: 'Doesn’t work.' },
  game: { name: 'The game', yes: 'Connects, the way it does it today.', no: 'Doesn’t connect, the way it does it today.' },
};
const setup = kind => ({ debug: 0, ...service(), config: { iceServers: kind === 'relay' ? relayServers() : STUN, iceTransportPolicy: kind === 'relay' ? 'relay' : 'all', sdpSemantics: 'unified-plan' } });

// One connection. `arrived` = the friend is there; the clock starts then. The result: { ok, ms, why }
function pair(kind, code, host, arrived, ready) {
  return new Promise(done => {
    let over = false, t = 0, conn = null, tries = 0; const id = PREFIX + code + '-' + kind, peer = host ? new Peer(id, setup(kind)) : new Peer(setup(kind));
    const end = r => { if (over) return; over = true; clearTimeout(t); setTimeout(() => peer.destroy(), 1500); done(r); };
    const clock = () => { t ||= setTimeout(() => end({ ok: false, why: conn ? 'time ran out' : 'never found each other' }), WAIT); };
    started.push(clock);
    function use(c) {
      conn = c; clock(); const sent = [], pc = c.peerConnection; let n = 0, best = Infinity;
      // the host sees a caller; the caller knows it once an answer came back
      if (host) arrived(); else pc?.addEventListener('signalingstatechange', () => { if (pc.signalingState === 'stable') arrived(); });
      const ping = () => { sent[n] = performance.now(); c.send({ ping: n++ }); };
      c.on('open', () => { if (!host) ping(); });
      c.on('data', m => {
        if ('ping' in m) c.send({ pong: m.ping });
        else if ('pong' in m) { best = Math.min(best, performance.now() - sent[m.pong]); if (n < 6) ping(); else { c.send({ done: best }); end({ ok: true, ms: Math.round(best) }); } }
        else if ('done' in m) end({ ok: true, ms: Math.round(m.done) });
      });
      c.on('error', e => c === conn && end({ ok: false, why: e.type === 'negotiation-failed' ? 'no way through' : e.type || 'error' }));
      c.on('close', () => c === conn && end({ ok: false, why: 'closed' }));
    }
    const dial = () => use(peer.connect(id, { reliable: true, serialization: 'json' }));
    peer.on('open', () => { if (host) ready(); else if (!conn) dial(); });
    peer.on('connection', c => { if (host && !conn) use(c); else c.close(); });
    peer.on('error', e => {
      if (e.type === 'unavailable-id') { ready('taken'); end({ ok: false, why: 'taken' }); }
      else if (e.type === 'peer-unavailable') { if (over) return; if (++tries < 4) setTimeout(() => { if (!over) dial(); }, 1500); else end({ ok: false, why: 'nobody' }); }
      else if (!conn?.open) { ready(e.type); end({ ok: false, why: e.type }); }
    });
  });
}
// The real thing: the same function the game calls, untouched.
async function asInGame(code, host, ready) {
  let link; try { link = await openLink(code, host); } catch (e) { ready(e.why); return { ok: false, why: e.why }; } ready();
  return new Promise(done => {
    const t0 = performance.now(), end = r => { clearTimeout(t); setTimeout(() => link.close(), 1500); done(r); }; let t = 0;
    started.push(() => { t ||= setTimeout(() => end({ ok: false, why: 'time ran out' }), WAIT); }); if (begun) started.at(-1)();
    link.onOpen = () => end({ ok: true, took: Math.round(performance.now() - t0) }); link.onClose = why => { if (!link.open) end({ ok: false, why }); }; if (link.open) link.onOpen();
  });
}
let started = [], begun = false, mine = '';
function begin() { if (begun) return; begun = true; for (const f of started) f(); $('wait').hidden = true; $('two').hidden = false; for (const k in KINDS) if (!facts.pair[k]) line('pairList', 'p-' + k, KINDS[k].name, 'wait', 'Trying…'); say('Found your friend. This takes up to half a minute. Keep the page open.'); }

const VERDICT = {
  yy: ['Direct works. The relay works too.', 'You two can connect straight to each other, and there is a backup.'],
  yn: ['Direct works. The relay doesn’t.', 'You two can connect straight to each other, but there is no backup if that fails one day.'],
  ny: ['The relay works. Direct doesn’t.', 'Your two networks won’t talk to each other directly, but a relay in the middle solves it.'],
  nn: ['Neither works.', 'Your two networks won’t talk to each other directly, and the free relay doesn’t help. So the game needs a relay of its own.'],
  lost: ['You two never found each other.', 'So this says nothing about your networks yet. Check the code, keep both pages open and try again.'],
};
async function run(code, host, opened) {
  await soloDone; if (facts.solo.meet !== 'yes') { say('The matchmaking service doesn’t answer, so the test can’t start. Reload the page and try again.'); return 'off'; }
  started = []; begun = false; let open = 0, bad = '', ready; const all = new Promise(r => { ready = why => { if (why) bad ||= why; if (why || ++open === 3) r(); }; });
  const jobs = { direct: pair('direct', code, host, begin, ready), relay: pair('relay', code, host, begin, ready), game: asInGame(code, host, ready) };
  for (const k in jobs) jobs[k] = jobs[k].then(r => { facts.pair[k] = r; if (begun) line('pairList', 'p-' + k, KINDS[k].name, r.ok ? 'yes' : 'no', KINDS[k][r.ok ? 'yes' : 'no'], r.ms != null ? `There and back in ${r.ms} thousandths of a second.` : ''); return r; });
  if (host) { await all; if (bad) return bad; if (!begun) opened(); } else { for (const f of started) f(); }
  const [d, r, g] = await Promise.all([jobs.direct, jobs.relay, jobs.game]); if (!begun) return 'nobody';
  const v = !d.ok && !r.ok && !g.ok && [d, r].every(x => /nobody|never/.test(x.why)) ? 'lost' : (d.ok ? 'y' : 'n') + (r.ok ? 'y' : 'n'); let [head, text] = VERDICT[v];
  if (v !== 'lost' && v !== 'nn' && !g.ok) text += ' But the game still didn’t connect, so something in the game’s own code is wrong too.';
  if (v === 'nn' && g.ok) text = 'But the game did connect, so try the test again.';
  facts.verdict = head; $('verdict').hidden = false; $('start').hidden = $('wait').hidden = true; $('verdict').children[0].textContent = head; $('verdict').children[1].textContent = text; say('Done. Copy your result and send it. Your friend’s result helps too.'); $('copy').hidden = $('again').hidden = false; scrollTo({ top: 0, behavior: 'smooth' }); return '';
}

// ---------- the result as text ----------
function browser() { const u = navigator.userAgent, b = /(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/.exec(u.replace(/Chrome(?=.*(Edg|OPR)\/)/, '')) || []; return `${{ Edg: 'Edge', OPR: 'Opera', Version: 'Safari' }[b[1]] || b[1] || 'unknown'} ${b[2] || ''}, ${/Windows|Android|iPhone|iPad|Mac|CrOS|Linux/.exec(u)?.[0] || 'unknown'}`; }
function report() {
  const S = facts.solo, one = r => !r ? 'not tested' : r.ok ? 'yes' + (r.ms != null ? `, ${r.ms} ms` : '') : 'no (' + r.why + ')';
  return ['Tidefall connection test, ' + new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) + ', ' + (side || 'alone'), facts.verdict || 'Only my own side', 'Direct: ' + one(facts.pair.direct), 'Relay: ' + one(facts.pair.relay), 'The game: ' + one(facts.pair.game),
    `My side: matchmaking ${S.meet}; seen from outside ${S.seen || 0}, different ports ${S.ports || 0}, networks ${S.local || 0}; relay answers ${S.relay || 'not tested'}${S.relayErrors?.length ? ' (' + S.relayErrors.join(', ') + ')' : ''}`, browser() + ', game build ' + COOP.build].join('\n');
}
async function copy(text, done) { try { await navigator.clipboard.writeText(text); $('copied').textContent = done; } catch (e) { $('copied').textContent = text; } $('copied').style.whiteSpace = 'pre-wrap'; }

// ---------- buttons ----------
const given = cleanCode(Q.get('code')), lock = on => { for (const id of ['host', 'join', 'code']) $(id).disabled = on; };
if (given) { $('code').value = given; $('hostPart').hidden = true; $('or').textContent = 'Your friend is waiting. Press Connect.'; }
$('code').oninput = e => { e.target.value = cleanCode(e.target.value); }; $('code').onkeydown = e => { if (e.key === 'Enter') $('join').click(); };
$('host').onclick = async () => {
  lock(true); side = 'the one with the code'; say('Making your code…');
  for (let n = 0; n < 3; n++) {
    const code = newCode(), why = await run(code, true, () => { mine = code; $('start').hidden = true; $('wait').hidden = false; $('mine').textContent = code; say('Waiting for your friend…'); });
    if (why === 'taken') continue; if (why && why !== 'off') say('That didn’t work. Reload the page and try again.'); if (why) lock(false); return;
  }
};
$('join').onclick = async () => {
  const code = cleanCode($('code').value); if (code.length < COOP.code.length) { say(`The code has ${COOP.code.length} letters.`); $('code').focus(); return; }
  lock(true); side = 'the one who joined'; say('Looking for your friend…'); if (await run(code, false) === 'nobody') { say('Nobody has that code open. Check the letters, or ask for a new one.'); lock(false); }
};
$('link').onclick = () => copy(location.origin + location.pathname + '?code=' + mine, 'Link copied. Send it to your friend.');
$('copy').onclick = () => copy(report(), 'Copied. Paste it in a message.');
$('again').onclick = () => { location.href = location.pathname; };
const soloDone = alone().then(() => { $('copy').hidden = false; }); globalThis.tfCheck = { facts, report };
