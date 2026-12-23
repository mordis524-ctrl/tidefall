// node shots.mjs port url jsfile out-prefix : opens the page once; jsfile exports list [[name, js]]; a picture after each
import { createRequire } from 'module'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core'); import fs from 'fs';
const [port, url, file, pre] = process.argv.slice(2), list = eval(fs.readFileSync(file, 'utf8'));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), bad = new Set(); p.setDefaultTimeout(120000);
p.on('pageerror', e => bad.add('ERR ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => m.type() === 'error' && bad.add('CON ' + m.text().slice(0, 300)));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' }));
await p.route('**/js/game/start.js*', async r => { const f = await r.fetch(); let t = await f.text(); if (!t.includes('if(!hidden)lens.render(')) console.log('PATCH NO LONGER FITS'); t = t.replace('if(!hidden)lens.render(', 'if(!hidden&&globalThis.__draw!==false)lens.render('); r.fulfill({ response: f, body: t }); });
await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await p.goto(`http://127.0.0.1:${port}/${url}`, { waitUntil: 'load', timeout: 120000 });
await p.evaluate(async () => { for (let i = 0; i < 240 && document.getElementById('load'); i++) await new Promise(r => setTimeout(r, 500)); });
await p.evaluate(() => { globalThis.__draw = false; globalThis.T = s => new Promise(r => setTimeout(r, s * 1000)); globalThis.go = (x, z) => tfLand.player.position.set(x, 0, z); });
for (const [n, js, wait = 100, pic = true] of list) { const r = await Promise.race([p.evaluate(js).catch(e => 'FAIL ' + e.message.slice(0, 200)), new Promise(r => setTimeout(() => r('TIMEOUT'), 90000))]); await p.waitForTimeout(wait); if (pic) { await p.evaluate(async () => { globalThis.__draw = true; for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); }); await p.screenshot({ path: pre + n + '.png', animations: 'disabled' }).catch(e => console.log('no picture', n)); await p.evaluate(() => { globalThis.__draw = false; }); } console.log(n, JSON.stringify(r)); }
console.log([...bad].filter(x => !/fonts\.g|ERR_FAILED|404/.test(x)).join('\n') || 'no page errors'); await b.close();
