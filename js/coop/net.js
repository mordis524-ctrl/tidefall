// CO-OP CONNECTION: two browsers talking straight to each other (WebRTC, through the PeerJS library in js/vendor/).
// The free PeerJS service only introduces them by code. No game server, no account, no cost.
//   const link = await hostLink(code) / joinLink(code)
//   link.send(msg)        arrives once, in order (events)
//   link.quick(msg)       may arrive out of order (positions, 20 times a second)
//   link.onMessage(msg)   link.onOpen()   link.onClose(why)   link.open
// ?coopLocal = two tabs of the same browser, no internet (automated checks); &lag=120&jitter=40 adds a delay in ms.
import { COOP } from '../data/coop.js';

const Q = new URLSearchParams(location.search);
export const LOCAL = Q.has('coopLocal');
const LAG = +Q.get('lag') || 0, JITTER = +Q.get('jitter') || 0;
const PREFIX = 'tidefall-coop-' + COOP.build + '-';

export function newCode() {
  const { letters, length } = COOP.code, pick = crypto.getRandomValues(new Uint32Array(length));
  return [...pick].map(n => letters[n % letters.length]).join('');
}
export const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, COOP.code.length);

const blank = () => ({ open: false, onMessage() {}, onOpen() {}, onClose() {}, send() {}, quick() {}, retry() {}, close() {} });

// Adds the test delay, if there is one, without letting ordered messages overtake each other.
function delayed(link) {
  let last = 0;
  return (msg, ordered) => {
    if (!LAG) { link.onMessage(msg); return; }
    let at = performance.now() + LAG + Math.random() * JITTER;
    if (ordered) at = last = Math.max(last + .01, at);
    setTimeout(() => link.onMessage(msg), at - performance.now());
  };
}

// ---------- two tabs of one browser ----------
function localLink(code, host) {
  const link = blank(), line = new BroadcastChannel('tf_coop_' + code), bus = { postMessage(m) { if (!gone) line.postMessage(m); } }, me = host ? 'h' : 'g', arrive = delayed(link);
  let gone = false; const opened = () => { if (!link.open) { link.open = true; link.onOpen(); } };
  line.onmessage = ({ data: d }) => {
    if (gone || d.from === me) return;   // gone: this page has hung up, another one may be answering by now
    if (d.sys === 'hello') { bus.postMessage({ from: me, sys: 'hi' }); opened(); }
    else if (d.sys === 'hi') opened();
    else if (d.sys === 'bye') { if (link.open) { link.open = false; link.onClose('left'); } }
    else arrive(JSON.parse(d.m), d.o);
  };
  const post = (m, o) => bus.postMessage({ from: me, m: JSON.stringify(m), o });
  link.send = m => post(m, true); link.quick = m => post(m, false);
  link.retry = () => { gone = false; bus.postMessage({ from: me, sys: 'hello' }); }; link.drop = () => { link.open = false; };
  link.close = () => { bus.postMessage({ from: me, sys: 'bye' }); link.open = false; gone = true; };
  if (!host) { link.retry(); const t = setInterval(() => { if (link.open) clearInterval(t); else link.retry(); }, 400); }
  return link;
}

// ---------- over the internet ----------
let library = null;
export const loadPeer = () => library ??= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'js/vendor/peerjs.min.js';
  s.onload = () => ok(globalThis.Peer); s.onerror = () => { library = null; no(new Error('library')); };
  document.head.appendChild(s);
});
// ?peer=127.0.0.1:9000 uses your own matchmaking service instead of the free one (automated checks)
// token: who opened a code may open it again on the next page (a trip together, a refresh)
function options(token) {
  const more = token ? { token } : {}, own = Q.get('peer'); if (!own) return { debug: 0, ...more };
  const [host, port] = own.split(':'); return { debug: 0, host, port: +port, path: '/', config: { iceServers: [] }, ...more };
}
const WHY = {
  'unavailable-id': 'taken', 'peer-unavailable': 'nobody', 'browser-incompatible': 'browser',
  network: 'offline', 'server-error': 'offline', 'socket-error': 'offline', 'socket-closed': 'offline', 'ssl-unavailable': 'offline', library: 'offline',
};

async function peerLink(code, host, token) {
  const Peer = await loadPeer(), link = blank(), arrive = delayed(link), id = PREFIX + code;
  const peer = host ? new Peer(id, options(token)) : new Peer(options());
  let main = null, fast = null;
  // Each side opens two channels: "main" keeps the order, "fast" doesn't wait for a lost packet.
  function wire(c) {
    const ordered = c.label === 'main';
    c.on('open', () => {
      if (ordered) main = c; else fast = c;
      if (main?.open && fast?.open && !link.open) { link.open = true; link.onOpen(); }
    });
    c.on('data', m => { if (c === main || c === fast) arrive(m, ordered); });
    c.on('close', () => { if (c === main) lost('left'); });
    c.on('error', () => { if (c === main) lost('lost'); });
  }
  function lost(why) { const was = link.open; link.open = false; try { main?.close(); fast?.close(); } catch (e) { /* already gone */ } main = fast = null; if (was) link.onClose(why); }
  link.send = m => { if (main?.open) main.send(m); };
  link.quick = m => { if (fast?.open) fast.send(m); };
  link.drop = () => lost('lost');
  link.close = () => { try { peer.destroy(); } catch (e) { /* already gone */ } link.open = false; };
  const dial = () => {
    if (peer.disconnected && !peer.destroyed) { peer.reconnect(); return; }
    for (const label of ['main', 'fast']) wire(peer.connect(id, { label, reliable: label === 'main', serialization: 'json' }));
  };
  link.retry = () => { if (!host && !link.open && !peer.destroyed) dial(); };
  if (host) {
    peer.on('connection', c => {
      // a third player is turned away
      if (link.open && main && c.peer !== main.peer) { c.on('open', () => { if (c.label === 'main') c.send({ k: 'full' }); setTimeout(() => c.close(), 800); }); return; }
      wire(c);
    });
    peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500); });   // the code keeps working
  }
  await new Promise((ok, no) => {
    const bad = e => no(Object.assign(new Error(e.type || e.message), { why: WHY[e.type || e.message] || 'offline' }));
    const t = setTimeout(() => bad({ type: 'network' }), 15000);
    peer.once('open', () => { clearTimeout(t); peer.off('error', bad); ok(); }); peer.once('error', bad);
  });
  peer.on('error', e => { const why = WHY[e.type] || 'offline'; if (!link.open) link.onClose(why); });
  if (!host) dial();
  return link;
}
export async function openLink(code, host, token) {
  if (LOCAL) return localLink(code, host);
  try { return await peerLink(code, host, token); } catch (e) { e.why ??= WHY[e.message] || 'offline'; throw e; }
}

// A TRIP TOGETHER: both browsers load the next place and find each other again there, in whatever order they arrive. The link is here at once and
// opens when it can; until then it keeps trying by itself.
export function steadyLink(code, host, token) {
  const link = blank(); let real = null, over = false, t = 0;
  const later = (f, ms) => { clearTimeout(t); t = setTimeout(() => { if (!over) f(); }, ms); };
  const again = () => { if (link.open) return; if (real && !host) { real.retry(); later(again, 6000); } };
  async function dial() {
    let r; try { r = await openLink(code, host, token); } catch (e) { later(dial, 1200); return; }
    if (over) { r.close(); return; } real = r; r.onMessage = m => link.onMessage(m);
    r.onOpen = () => { clearTimeout(t); link.open = true; link.onOpen(); };
    r.onClose = why => { const was = link.open; link.open = false; if (was) link.onClose(why); else if (!host) later(again, 1200); };
    if (r.open) r.onOpen(); else if (!host) later(again, 6000);
  }
  link.send = m => real?.send(m); link.quick = m => real?.quick(m); link.drop = () => { real?.drop?.(); link.open = !!real?.open; }; link.retry = () => real?.retry();
  link.close = () => { over = true; clearTimeout(t); link.open = false; real?.close(); };
  dial(); return link;
}
