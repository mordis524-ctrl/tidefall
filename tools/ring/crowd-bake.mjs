// Paints assets/art/ring/crowd.webp from js/data/ring/crowd.js:  node tools/ring/crowd-bake.mjs [port of a server on this folder] [out.webp] [only=id,id]
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core');
const [port = 8787, out = 'assets/art/ring/crowd.webp', only] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 700 } });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && !/404|ERR_/.test(m.text()) && console.log(m.text().slice(0, 300)));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' })); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await p.goto(`http://127.0.0.1:${port}/tools/ring/crowd-bake.html${only ? '?' + only : ''}`, { waitUntil: 'load' }); await p.waitForFunction('globalThis.READY||globalThis.FAILED', null, { timeout: 340000, polling: 500 });
const url = await p.evaluate(() => globalThis.ATLAS.toDataURL('image/webp', .86)); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out, fs.statSync(out).size / 1024 | 0, 'KB', await p.title()); await b.close();
