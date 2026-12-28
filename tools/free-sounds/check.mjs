// FREE SOUNDS, measured: each new sound against the old one it stands in for, without speakers.
//   node tools/free-sounds/check.mjs [--write]   writes the volumes into js/data/freeSounds.js   (BOT_MODULES = the folder with node_modules/playwright)
// loud = the loudest 0.2 s in dB, the way an ear weighs it. small = the same without the part a phone can't play (under 250 Hz).
// starts = ms until it is really there. want = the volume that would bring it to its place (PLACE: dB above or below an old sound)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), { chromium } = createRequire(path.join(process.env.BOT_MODULES || root, 'x.js'))('playwright');
const missing = [], srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<body>'); }
  fs.readFile(path.join(root, f), (e, b) => { if (e) missing.push(f); r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.mp3') ? 'audio/mpeg' : 'text/javascript' }); r.end(b); }); }).listen(0);
const PLACE = { hitNew: ['hit', 3], critNew: ['crit', 3], blockNew: ['block', 2], swingNew: ['swing', 6], dodgeNew: ['quickDash', -1], jumpNew: ['jump', 5], landBig: ['land', -1], landSoft: ['land', -2], coinNew: ['coin', 0], coinsNew: ['coin', 3], itemNew: ['pickup', 6], gearNew: ['pickup', 9],
  doorIn: ['pickup', 12], doorOut: ['pickup', 12], uiMove: ['cardTick', 9], uiClick: ['ribbon', 9], uiOpen: ['turn', 0], uiClose: ['turn', -1], uiBack: ['ribbon', 8], uiNo: ['block', -1],
  stepGrass: ['swing', 6], stepWood: ['swing', 7], stepStone: ['swing', 5], stepSand: ['swing', 6], stepPath: ['swing', 6] };      // swing, pickup, ribbon and cardTick were so soft that the music (about -28) covered them
const b = await chromium.launch({ executablePath: process.env.BOT_CHROME || undefined, args: ['--mute-audio'] }), p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto('http://127.0.0.1:' + srv.address().port + '/?new=freeSounds');
const rows = await p.evaluate(async PLACE => {
  const A = await import('/js/audio.js'), { FREE } = await import('/js/data/freeSounds.js'), out = [], memo = {};
  // K weighting (what loudness meters use) by two filters of the browser itself
  async function level(B, cut) { const off = new OfflineAudioContext(1, B.length, B.sampleRate), s = off.createBufferSource(); s.buffer = B; const hp = off.createBiquadFilter(), sh = off.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = cut || 60; hp.Q.value = .5; sh.type = 'highshelf'; sh.frequency.value = 1500; sh.gain.value = 4; s.connect(hp); hp.connect(sh); sh.connect(off.destination); s.start();
    const L = (await off.startRendering()).getChannelData(0), w = Math.floor(B.sampleRate * .2); let e = 0, best = 0; for (let i = 0; i < L.length; i++) { e += L[i] ** 2; if (i >= w) e -= L[i - w] ** 2; best = Math.max(best, e / w); } return 10 * Math.log10(best + 1e-12); }
  async function look(name) { if (memo[name]) return memo[name]; let loud = 0, small = 0, peak = 0, first = 0, long = 0; const N = 8; for (let k = 0; k < N; k++) { const B = await A.renderSound(name, 2), L = B.getChannelData(0); let top = 0; for (const v of L) top = Math.max(top, Math.abs(v)); let i = 0; while (i < L.length && Math.abs(L[i]) < top * .25) i++; let j = L.length - 1; while (j > 0 && Math.abs(L[j]) < top * .03) j--; peak = Math.max(peak, top); first += i / B.sampleRate / N; long += j / B.sampleRate / N; loud += await level(B) / N; small += await level(B, 250) / N; } return memo[name] = { loud, small, peak, first, long }; }
  for (const [n, [old, db]] of Object.entries(PLACE)) { const a = await look(n + '|'), o = await look(old); const want = FREE[n].volume * 10 ** ((o.loud + db - a.loud) / 20); out.push([n, a, old, o, want, FREE[n].volume]); }
  return out; }, PLACE);
const d = v => v.toFixed(1).padStart(6);
console.log('new          loud  small  peak starts long |  old          loud  small starts long | volume  want');
for (const [n, a, old, o, want, now] of rows) console.log(n.padEnd(10), d(a.loud), d(a.small), a.peak.toFixed(2).padStart(5), (a.first * 1000).toFixed(0).padStart(4) + 'ms', a.long.toFixed(2), '| ', old.padEnd(10), d(o.loud), d(o.small), (o.first * 1000).toFixed(0).padStart(4) + 'ms', o.long.toFixed(2), '|', String(now).padStart(5), want.toFixed(2).padStart(6), a.peak >= 1 ? 'CLIPS' : '');
if (process.argv.includes('--write')) { const F = path.join(root, 'js/data/freeSounds.js'); let s = fs.readFileSync(F, 'utf8'); for (const [n, , , , want] of rows) s = s.replace(new RegExp('(  ' + n + ':\\s+f\\(\'\\w+\', \\d, )[\\d.]+'), '$1' + +want.toPrecision(2)); fs.writeFileSync(F, s); console.log('volumes written'); }
console.log('missing files:', missing.join(' ') || 'none'); await b.close(); srv.close();
