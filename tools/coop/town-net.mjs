// TOGETHER IN TOWN over a real connection (WebRTC, PeerJS): two browsers of their own, real time, a matchmaking service on this machine.
//   PEER_DIR=<folder with node_modules/peer> node tools/coop/town-net.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const req = createRequire(path.join(process.env.BOT_MODULES, 'x.js')), { chromium } = req('playwright'), { PeerServer } = createRequire(path.join(process.env.PEER_DIR, 'x.js'))('peer'), root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), three = path.join(process.env.BOT_MODULES, 'node_modules/three');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]), file = f.startsWith('/__three/') ? path.join(three, f.slice(9)) : path.join(root, f === '/' ? 'index.html' : f); fs.readFile(file, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } if (file.endsWith('index.html')) b = b.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/', '/__three/'); r.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
PeerServer({ host: '127.0.0.1', port: 9917, path: '/' }); const base = 'http://127.0.0.1:' + srv.address().port + '/index.html?demo&coop&town&peer=127.0.0.1:9917';
let bad = 0; const t0 = Date.now(), ok = (n, y, m = '') => { if (!y) bad++; console.log((y ? 'ok    ' : 'WRONG ') + ((Date.now() - t0) / 1000).toFixed(0) + 's ' + n, y ? '' : JSON.stringify(m).slice(0, 900)); };
const open = async cls => { const b = await chromium.launch({ executablePath: process.env.BOT_CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--ignore-gpu-blocklist', '--disable-features=WebRtcHideLocalIpsWithMdns'] }), p = await (await b.newContext({ viewport: { width: 200, height: 120 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(base + '&cls=' + cls + '&name=' + (cls === 'mage' ? 'Finn' : 'Mara')); return { b, p }; };
const H = await open('warrior'), G = await open('mage'), both = [H.p, G.p];
const until = async (f, ms = 200000) => { const s = Date.now(); for (;;) { let r = []; for (const p of both) try { r.push(await p.evaluate(f)); } catch (e) { r.push(false); } if (r.every(Boolean)) return true; if (Date.now() - s > ms) return false; await new Promise(x => setTimeout(x, 300)); } };
const look = async () => Promise.all(both.map(p => p.evaluate(() => ({ url: location.search, live: tfCoop.live, friend: tfCoop.friend?.name, open: tfCoop.link?.open, card: document.querySelector('.coCard:not([hidden])')?.innerText, gate: tfCoop.gate?.state()?.window })).catch(e => e.message)));
const at = z => `tfCoop.live&&tfCoop.friend&&location.search.includes('zone=${z}')&&!document.getElementById('load')`;
try {
  await H.p.click('#coHost', { timeout: 60000 }); await H.p.waitForFunction(() => /^[A-Z]{5}$/.test(document.getElementById('coMine')?.textContent), null, { timeout: 30000 }); const code = await H.p.textContent('#coMine'); await G.p.fill('#coCode', code); await G.p.click('#coGo');
  ok('town, over a real connection, code ' + code, await until(at('applebellGreen')), await look());
  for (const [zone, n] of [['drownedKeep', 'the Keep'], ['applebellGreen', 'back in town'], ['drownedKeep', 'the Keep again']]) {
    await G.p.evaluate(z => tfCoop.gate.ask(z), zone); await until('tfCoop.gate.on', 20000); for (const p of both) await p.evaluate(() => document.querySelector('#readyAsk .rdYes').click());
    const s = Date.now(); ok('both reach ' + n, await until(at(zone)), await look()); console.log('      ' + ((Date.now() - s) / 1000).toFixed(0) + ' s from the yes, this machine has no graphics card');
  }
  await H.p.reload(); ok('the host refreshes and is back', await until(at('drownedKeep'), 90000), await look());
} catch (e) { ok('played to the end', false, e.message); console.log(JSON.stringify(await look())); }
ok('no page errors', !H.p.errs.length && !G.p.errs.length, [...H.p.errs, ...G.p.errs].slice(0, 5)); console.log(bad ? bad + ' wrong' : 'all good'); await H.b.close(); await G.b.close(); process.exit(0);
