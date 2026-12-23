// live.mjs <query> : keeps ONE page open for its turn. Drop files in cmd/NN.js (js to run, first line may be "//shot name"); answers in cmd/NN.out ; cmd/quit ends it
import { createRequire } from 'module'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core'); import fs from 'fs';
const D = '/home/claude/work/tower/', C = D + 'cmd/', src = fs.readFileSync(D + 'tower.mjs', 'utf8'), T0 = Date.now(), secs = () => ((Date.now() - T0) / 1000).toFixed(0) + 's', bad = [];
fs.rmSync(C, { recursive: true, force: true }); fs.mkdirSync(C, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-networking', '--disable-component-update'] });
const p = await b.newPage({ viewport: { width: 1120, height: 630 } }); p.setDefaultTimeout(240000);
p.on('pageerror', e => bad.push('ERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ').replace(/http:\/\/127.0.0.1:\d+\//g, ''))); p.on('console', m => ['error', 'warning'].includes(m.type()) && !/404|GPU|GL Driver|parameter 'color'|ERR_FAILED/.test(m.text()) && bad.push(m.type() + ' ' + m.text().slice(0, 400)));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' }));
await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await p.route('**/js/game/start.js*', async r => { const f = await r.fetch(); let t = await f.text(); const a = t; t = t.replace(/clock\.getDelta\(\)/, '(globalThis.__dt??clock.getDelta())').replace(/^function frame\(/m, 'globalThis.__frame=(...a)=>frame(...a);\nfunction frame(').replace(/if\(!hidden\)requestAnimationFrame\(frame\);\}/, 'if(!hidden&&!globalThis.__held)requestAnimationFrame(frame);}'); if (a === t) console.log('PATCH NO LONGER FITS'); r.fulfill({ response: f, body: t }); });
// floors can be loaded fresh: globalThis.__v = 2 and every file of js/tower/ that a floor uses comes again
await p.route(/\/js\/tower\/tower\.js/, async r => { const f = await r.fetch(); r.fulfill({ response: f, body: (await f.text()).replace('import(`./floor${n}.js`)', 'import(`./floor${n}.js?v=${globalThis.__v||0}`)') }); });
await p.route(/\/js\/(tower|data\/tower)\/\w+\.js\?v=/, async r => { const v = r.request().url().split('?v=')[1], f = await r.fetch(); r.fulfill({ response: f, body: v === '0' ? await f.text() : (await f.text()).replace(/(from\s*'(?:\.|\.\.\/data\/tower)\/[\w/]+\.js)'/g, `$1?v=${v}'`) }); });
p.on('crash', () => { console.log('page crashed'); process.exit(1); }); process.on('SIGTERM', async () => { fs.writeFileSync(C + 'over', ''); await b.close(); process.exit(0); });
await p.goto(`http://127.0.0.1:${process.env.PORT || 8795}/${process.argv[2]}`, { waitUntil: 'load' }); await p.waitForFunction('globalThis.tfLand&&!document.getElementById("load")', null, { polling: 500 });
const setup = src.slice(src.indexOf('await p.evaluate(async () => {'), src.indexOf("await p.evaluate(fs.readFileSync")); await (new Function('p', 'return (async()=>{' + setup + '})()'))(p); await p.evaluate(fs.readFileSync(D + 'lib.js', 'utf8'));
fs.writeFileSync(C + 'ready', secs()); console.log('ready', secs()); const done = new Set();
while (Date.now() - T0 < 352000) {
  if (fs.existsSync(C + 'quit')) break; const l = fs.readdirSync(C).filter(f => f.endsWith('.js') && !done.has(f)).sort(); if (!l.length) { await new Promise(r => setTimeout(r, 250)); continue; }
  const f = l[0]; done.add(f); const js = fs.readFileSync(C + f, 'utf8'); let out = '';
  for (const part of js.split(/^\/\/shot /m)) { const i = part.indexOf('\n'), first = js.startsWith(part) && !js.startsWith('//shot'), name = first ? null : part.slice(0, i).trim(), code = first ? part : part.slice(i + 1); if (code.trim()) { const v = await p.evaluate(`(async()=>{${code}})()`).catch(e => 'EVAL ' + e.message.slice(0, 500)); out += (name || '-') + ' ' + JSON.stringify(v) + '\n'; } if (name) { await p.evaluate('__shot()'); await p.screenshot({ path: D + name + '.jpg', type: 'jpeg', quality: 88, animations: 'disabled' }); } }
  fs.writeFileSync(C + f.replace('.js', '.out'), out + bad.splice(0).join('\n') + '\n' + secs());
}
fs.writeFileSync(C + 'over', ''); await b.close(); process.exit(0);
