// AMBIENCE CHECK: a walk through Bellwake without speakers, written to a sound file you can listen to, with the loudness of every stop.
//   node tools/ambience-check.mjs out.wav      (BOT_MODULES and BOT_CHROME as in tools/bots/run.mjs)
// loud = dB of the whole stop, high = the part above 2 kHz (birds, leaves). For comparison the music that plays there, at its usual volume.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), req = createRequire(path.join(process.env.BOT_MODULES || root, 'x.js')), { chromium } = req('playwright');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0]; if (f === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<body>'); return; }
  fs.readFile(path.join(root, f), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.mp3') ? 'audio/mpeg' : 'text/javascript' }); r.end(b); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.BOT_CHROME || undefined, args: ['--mute-audio'] }), p = await b.newPage(); p.on('pageerror', e => { console.log('PAGE ERROR', e.message); process.exitCode = 1; });
await p.goto('http://127.0.0.1:' + srv.address().port + '/?demo');
const res = await p.evaluate(async () => {
  const M = await import('/js/audio/ambience.js'), { AMBIENCE: A } = await import('/js/data/ambience.js'), { trackFor } = await import('/js/data/music.js');
  const stops = [['orchard, away from water', -20, 66], ['at the brook', -23, 28], ['shore', 0, 126], ['waterfall (demo)', -106, 16], ['The High Roost', 0, -78], ['the west', -86, -53], ['a fight in the orchard', -20, 66]], S = 9, rate = 44100, off = new OfflineAudioContext(2, stops.length * S * rate, rate);
  const master = off.createGain(); master.gain.value = .55; master.connect(off.destination);
  const t0 = performance.now(), bed = M.createBed(off, master), make = Math.round(performance.now() - t0); bed.all.value = A.all;
  let next = 1; for (let t = 0; t < stops.length * S - .01; t += .25) off.suspend(t).then(() => {
    const [name, x, z] = stops[Math.floor(t / S)], P = M.placeAt(x, z, true), fight = name.startsWith('a fight'); bed.set(P, fight ? A.fight.beds : 1); bed.breathe();
    if (t >= next) { const W = A.places[P.id]; next = t + W.every[0] + Math.random() * (W.every[1] - W.every[0]) * .6; if (W.birds.length && !fight) bed.bird(W.birds[Math.floor(Math.random() * W.birds.length)], Math.random() * 1.6 - .8, .45 + Math.random() * .55); } off.resume(); });
  const B = await off.startRendering(), L = B.getChannelData(0), R = B.getChannelData(1), db = v => +(10 * Math.log10(v + 1e-12)).toFixed(1);
  const hi = new OfflineAudioContext(1, L.length, rate), s = hi.createBufferSource(), f = hi.createBiquadFilter(); s.buffer = B; f.type = 'highpass'; f.frequency.value = 2000; s.connect(f); f.connect(hi.destination); s.start(); const H = (await hi.startRendering()).getChannelData(0);
  const rows = stops.map(([n], i) => { let e = 0, h = 0, pk = 0, bad = 0; const a = i * S * rate + rate * 2, z = (i + 1) * S * rate; for (let j = a; j < z; j++) { e += (L[j] ** 2 + R[j] ** 2) / 2; h += H[j] ** 2; pk = Math.max(pk, Math.abs(L[j])); if (!(Math.abs(L[j]) < 9)) bad++; } return [n, db(e / (z - a)), db(h / (z - a)), +pk.toFixed(3), bad]; });
  const m = await (await fetch('/' + trackFor({ id: 'bellwake' }).file)).arrayBuffer().then(x => new OfflineAudioContext(2, 1, rate).decodeAudioData(x)), D = m.getChannelData(0); let e = 0; for (const v of D) e += (v * .7) ** 2;
  const out = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { out[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; out[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
  let bin = ''; const u = new Uint8Array(out.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768)); return { rows, make, music: db(e / D.length), pcm: btoa(bin) };
});
for (const [n, l, h, pk, bad] of res.rows) console.log(n.padEnd(28), 'loud ' + l, ' high ' + h, ' peak ' + pk, bad ? ' BROKEN' : '');
console.log('music there:', res.music, 'dB   made in', res.make, 'ms');
const pcm = Buffer.from(res.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.concat([h, pcm])); await b.close(); srv.close();
