// node strip.mjs <favor[:answer]> out.png "t1,t2,..." [extra query] [w=760] [h=500] : pictures at these seconds, side by side (4 in a row)
import { createRequire } from 'module'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core'); import { execFileSync } from 'child_process'; import fs from 'fs';
const [fav, out, times, extra = '', w = 760, h = 500] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); const bad = [];
p.on('pageerror', e => bad.push('ERR ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => ['error', 'warning'].includes(m.type()) && bad.push('CON ' + m.text().slice(0, 700))); p.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url()));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' })); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await p.goto(`http://127.0.0.1:8796/favors-test.html?favor=${fav}&hold&${extra}`, { waitUntil: 'load', timeout: 90000 }); const t0 = Date.now();
let ready = false; while (Date.now() - t0 < 60000 && !(ready = await p.evaluate(() => globalThis.tfFav?.ready))) await p.waitForTimeout(400); if (!ready) console.log('NOT READY', await p.evaluate(() => JSON.stringify(globalThis.tfFav?.favors.state())));
const list = []; if (ready) { await p.evaluate(() => { for (let i = 0; i < 12; i++) tfFav.frame(.05, false); tfFav.again(); }); const base = await p.evaluate(() => { tfFav.to(.001); return 0; });
  for (const t of times.split(',')) { await p.evaluate(t => tfFav.to(t), +t); const f = `/tmp/fs_${t}.png`; await p.screenshot({ path: f, timeout: 60000 }); list.push(f); } }
if (list.length) execFileSync('montage', [...list.flatMap(f => ['-label', f.slice(8, -4) + ' s', f]), '-tile', list.length > 4 ? '4x' : list.length + 'x', '-geometry', '+4+4', '-background', '#111', '-fill', '#fff', out]);
console.log([...new Set(bad)].filter(x => !/fonts\.g|ERR_FAILED|GPU stall|swiftshader/i.test(x)).slice(0, 12).join('\n') || 'no page errors'); await b.close();
