// node shot.mjs <port> "<path?query>" out.png [waitMs=6000] [w=1280] [h=720] [js to run in page before the shot]
import { createRequire } from 'module'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core');
import fs from 'fs';
const [port, url, out, wait = 6000, w = 1280, h = 720, js] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); const bad = [];
p.on('pageerror', e => bad.push('ERR ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push('CON ' + m.text().slice(0, 300)));
p.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url()));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => { const f = '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0]; r.fulfill({ path: f, contentType: 'text/javascript' }); });
await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await p.goto(`http://127.0.0.1:${port}/${url}`, { waitUntil: 'load', timeout: 90000 });
await p.waitForTimeout(+wait);
if (js) { const r = await p.evaluate(js); console.log('js:', JSON.stringify(r)); await p.waitForTimeout(1200); }
if (out && out !== '-') await p.screenshot({ path: out, timeout: 90000 });
console.log([...new Set(bad)].filter(x => !/fonts\.g|ERR_FAILED/.test(x)).join('\n') || 'no page errors'); await b.close();
