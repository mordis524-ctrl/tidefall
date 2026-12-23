// node ev.mjs "<query>" "<js>" [out.png] [w h] : runs js in favors-test (hold), waits until ready first
import { createRequire } from 'module'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core');
const [qs, js, out, w = 900, h = 640] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); const bad = []; p.on('pageerror', e => bad.push('ERR ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push('CON ' + m.text().slice(0, 500)));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' }));
await p.goto(`http://127.0.0.1:8796/favors-test.html?${qs}`, { waitUntil: 'load', timeout: 90000 }); for (let i = 0; i < 100 && !(await p.evaluate(() => globalThis.tfFav?.ready)); i++) await p.waitForTimeout(400);
console.log(JSON.stringify(await p.evaluate(js), null, 1)); if (out) await p.screenshot({ path: out }); console.log([...new Set(bad)].filter(x => !/404|ERR_FAILED/.test(x)).join('\n')); await b.close();
