// Pictures of the checkroom's creatures in chosen poses, one page for all of them (needs playwright-core and three in CDN, and a server on PORT):
//   python3 -m http.server 8793 &   node tools/dungeons/bodies.mjs "bodies=walk&zoom=.42&lift=1.3" list.js out_
//   list.js: [['leap',{state:'leap',kinds:['hangerOn']}],['mixed',{state:['walk','offer','thanks'],kinds:['porter','porter','porter'],loads:3,face:.9}],['bed',{state:'offer',kinds:['headPorter'],phase:3,secs:3}]]
import { createRequire } from 'module'; import fs from 'fs';
const CDN = process.env.CDN || '/home/claude/cdn/', PORT = process.env.PORT || 8793, { chromium } = createRequire(CDN)('playwright-core');
const [q = 'bodies=walk', file, pre = 'body_'] = process.argv.slice(2), list = file ? eval(fs.readFileSync(file, 'utf8')) : [['walk', { state: 'walk' }]];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1200, height: 620 } }); p.setDefaultTimeout(60000); const bad = new Set(); p.on('pageerror', e => bad.add('ERR ' + e.message)); p.on('console', m => /error|warn/.test(m.type()) && bad.add(m.text().slice(0, 200)));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: CDN + 'node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' })); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await p.goto(`http://127.0.0.1:${PORT}/redmoon-kit-test.html?${q}`, { waitUntil: 'load' }); await p.waitForFunction('window.kit&&window.kit.ready');
for (const [n, o] of list) { const r = await p.evaluate(async o => { kit.still = true; await kit.show(o); kit.still = false; for (let i = 0; i < 2; i++) await new Promise(r => requestAnimationFrame(r)); kit.still = true; return 'ok'; }, o).catch(e => e.message.slice(0, 200)); await p.screenshot({ path: `${pre}${n}.jpg`, type: 'jpeg', quality: 88 }); console.log(n, r); }
console.log([...bad].filter(x => !/fonts\.g|ERR_FAILED|GPU stall|404/.test(x)).join('\n') || 'no page errors'); await b.close();
