// Takes the pictures of the souls for the soul board from our own 3D models: assets/ui/soulBoard/<id>_face.webp, _body.webp, _bump.webp.
//   THREE_DIR=<folder of three 0.170.0> node tools/soulBoard/pictures.mjs [nell orren ...]        SHEET=/tmp/x.png = only one overview, nothing is saved in the game
// Who is photographed, and from where: tools/soulBoard/who.mjs. Needs Python with Pillow.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url'; import { WHO } from './who.mjs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), dir = fileURLToPath(new URL('../../', import.meta.url)), only = process.argv.slice(2), tmp = fs.mkdtempSync('/tmp/soulpics-'), out = dir + 'assets/ui/soulBoard';
const MT = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, s) => fs.readFile(path.join(dir, decodeURIComponent(q.url.split('?')[0])), (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MT[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); s.end(b); })); await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = async () => { const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE', e.message.slice(0, 200))); await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: fs.readFileSync((process.env.THREE_DIR || '/home/claude/cdn/node_modules/three') + '/' + new URL(r.request().url()).pathname.replace(/^\/npm\/three@[\d.]+\//, '')), contentType: 'text/javascript' })); await p.goto(`http://localhost:${srv.address().port}/tools/soulBoard/lab.html`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); return p; };
let p = await page(); const ids = Object.keys(WHO).filter(k => !only.length || only.includes(k)); let n = 0;
for (const id of ids) {
  try { const res = await p.evaluate(([o, w]) => photo(o, w), [WHO[id], (process.env.WANT || 'face body').split(' ')]); console.log(id, res.info.map(v => +v.toFixed(2)).join(' '), res.names || ''); for (const k of ['face', 'body', 'bump']) if (res[k]) fs.writeFileSync(`${tmp}/${id}_${k}.png`, Buffer.from(res[k].split(',')[1], 'base64')); } catch (e) { console.log(id, 'FAILED', e.message.slice(0, 300)); }
  if (++n % 8 === 0) { await p.close(); p = await page(); }
}
await b.close(); srv.close(); fs.mkdirSync(out, { recursive: true });
execFileSync('python3', [fileURLToPath(new URL('./shrink.py', import.meta.url)), tmp, out, process.env.SHEET || '', ...ids], { stdio: 'inherit' }); fs.rmSync(tmp, { recursive: true });
