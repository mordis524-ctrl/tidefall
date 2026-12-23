// SOUND CHECK: makes sounds without speakers and prints how loud, how long and how clean they are.
//   node tools/sound-check.mjs [--code] [name ...]   (--code = the backup sounds made in code)      (BOT_MODULES and BOT_CHROME as in tools/bots/run.mjs)
// peak = the highest sample (1 or more clips), loud = the loudest 0.4 s in dB, small = the part above 120 Hz in dB (what a
// laptop or phone can play), length = until it is 50 dB under its peak. Also checks that no page asks for a missing file.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), req = createRequire(path.join(process.env.BOT_MODULES || root, 'x.js')), { chromium } = req('playwright');
const asked = [], srv = http.createServer((q, r) => { const f = q.url.split('?')[0]; if (f === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<body>'); return; }
  fs.readFile(path.join(root, f), (e, b) => { asked.push(f + (e ? ' MISSING' : '')); r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.mp3') ? 'audio/mpeg' : 'text/javascript' }); r.end(b); }); }).listen(0);
const b = await chromium.launch({ executablePath: process.env.BOT_CHROME || undefined, args: ['--mute-audio'] }), p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto('http://127.0.0.1:' + srv.address().port + '/');
const code = process.argv.includes('--code'), names = process.argv.slice(2).filter(a => a !== '--code');
const rows = await p.evaluate(async ([names, code]) => {
  const A = await import('/js/audio.js'), { SOUNDS_DATA } = await import('/js/data/sounds.js'), out = [], have = new Set(A.soundNames());
  const list = names.length ? names.map(n => n.includes('+') ? n.split('+').map(x => { const [m, t] = x.split('@'); return [m, +t || 0]; }) : n) : Object.keys(SOUNDS_DATA);
  for (const n of list) {
    if (typeof n === 'string' && !have.has(n)) { out.push([n, 'NO CODE SOUND']); continue; }
    const B = await A.renderSound(n, 6, 44100, code), L = B.getChannelData(0), R = B.getChannelData(1), sr = B.sampleRate, w = Math.floor(sr * .4);
    let peak = 0, bad = 0; for (let i = 0; i < L.length; i++) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (!(v < 1e3)) bad++; if (v > peak) peak = v; }
    const off = new OfflineAudioContext(1, L.length, sr), s = off.createBufferSource(), h = off.createBiquadFilter(); s.buffer = B; h.type = 'highpass'; h.frequency.value = 120; h.Q.value = .7; s.connect(h); h.connect(off.destination); s.start(); const S = (await off.startRendering()).getChannelData(0);
    const loud = X => { let best = 0; for (let i = 0; i + w < X.length; i += w >> 2) { let e = 0; for (let j = 0; j < w; j += 2) e += X[i + j] ** 2; best = Math.max(best, e / (w / 2)); } return +(10 * Math.log10(best + 1e-12)).toFixed(1); };
    let end = L.length - 1; while (end > 0 && Math.abs(L[end]) < peak * .00316) end--;
    out.push([typeof n === 'string' ? n : n.map(x => x[0]).join('+'), 'peak ' + peak.toFixed(2), 'loud ' + loud(L), 'small ' + loud(S), 'length ' + (end / sr).toFixed(2) + 's', bad ? 'BROKEN' : peak >= 1 ? 'CLIPS' : 'ok']);
  } return out; }, [names, code]);
for (const r of rows) console.log(r[0].padEnd(24), r.slice(1).join('  '));
const got = asked.filter(f => /\.(mp3|ogg|wav)/.test(f)); console.log('sound files asked for:', new Set(got).size, 'missing:', got.filter(f => / MISSING/.test(f)).join(' ') || 'none'); await b.close(); srv.close();
