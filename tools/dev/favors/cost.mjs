// node cost.mjs fav1,fav2:ans,... "t1,t2" [parts]
import { createRequire } from 'module'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core');
const [list, times, parts] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
for (const one of list.split(',')) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' }));
  await p.goto(`http://127.0.0.1:8796/favors-test.html?favor=${one}&hold&foes=4`, { waitUntil: 'load' }); for (let i = 0; i < 150 && !(await p.evaluate(() => globalThis.tfFav?.ready)); i++) await p.waitForTimeout(400);
  const r = await p.evaluate(([ts, parts]) => { for (let i = 0; i < 12; i++) tfFav.frame(.05, false); tfFav.again(); return ts.map(t => { tfFav.to(t); return { t, ...tfFav.cost(parts ? 8 : 14, parts) }; }); }, [times.split(',').map(Number), !!parts]); console.log(one); for (const x of r) console.log('  ', JSON.stringify(x)); await p.close(); }
await b.close();
