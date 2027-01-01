// plays the real page: every button once, both bodies, and lists errors
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http'; import path from 'path';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright'), root = '/home/claude/tidefall';
const srv = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript' }[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(b); })).listen(8791);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1000, height: 640 } }), bad = [];
p.on('pageerror', e => bad.push(e.message)); p.on('console', m => m.type() === 'error' && bad.push(m.text()));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/croc/npm/node_modules/three/' + r.request().url().split('three@0.170.0/')[1], contentType: 'text/javascript' }));
await p.goto('http://localhost:8791/glassmaw-test.html'); await p.waitForSelector('#moves button', { timeout: 240000 });
const names = await p.$$eval('button', l => l.map(e => e.textContent)); console.log(names.join(' | '));
for (const n of names) { await p.evaluate(n => [...document.querySelectorAll('button')].find(e => e.textContent === n).click(), n); await p.waitForTimeout(700); }
await p.evaluate(() => { for (const n of ['Pause', 'Slow motion', 'Much bigger', 'New body', 'Fire cave', 'Death']) [...document.querySelectorAll('button')].find(e => e.textContent === n).click(); }); await p.waitForTimeout(9000); await p.screenshot({ path: 'live.png' });
console.log('on:', await p.$$eval('button[aria-pressed=true]', l => l.map(e => e.textContent).join(', ')), 'errors:', bad.filter(e => !/404|favicon/.test(e)), 'other:', bad.length); await b.close(); srv.close();
