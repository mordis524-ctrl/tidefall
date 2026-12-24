// ABILITY TIP check with a real mouse. Needs the server: python3 -m http.server 8791
//   node tools/hover-shots.mjs <out folder> <name> "<query>" <w> <h> <slots, e.g. Q,W,S,P> [touch]
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, out, name, q, w = 1280, h = 720, slots = 'Q,W,E,R,S,P', touch] = process.argv, THREE = process.env.THREE_DIR || '/home/claude/cdn/node_modules/three';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch }), p = await c.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: fs.readFileSync(new URL(r.request().url()).pathname.replace(/^\/npm\/three@[\d.]+\//, THREE + '/')), contentType: 'text/javascript' }));
await p.goto('http://localhost:8791/' + q);
await p.waitForFunction(() => { const l = document.getElementById('load'); return !l || l.style.opacity === '0'; }, null, { timeout: 240000, polling: 500 });
await p.evaluate(async () => { window.S = await import(location.origin + '/js/game/index.js'); const c = await import(location.origin + '/js/core.js'); c.renderer.setPixelRatio(.4); S.st.maxHp > 0 && (S.st.invuln = 9999); });
await p.waitForTimeout(1500);
if (process.env.SETUP) await p.evaluate(process.env.SETUP);   // e.g. learn an Awakening first
const read = () => p.evaluate(() => { const t = document.querySelector('.abTip'); if (!t || t.hidden) return null; const r = t.getBoundingClientRect(), a = [...document.querySelectorAll('#abil .ab,#abil small')].map(x => x.getBoundingClientRect().top); return { text: t.innerText.replace(/\s*\n+\s*/g, ' | '), box: [r.left, r.top, r.right, r.bottom].map(Math.round), above: r.bottom < Math.min(...a), inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0, font: getComputedStyle(t.querySelector('p')).fontSize }; });
const mid = async s => { const r = await p.locator('#a' + s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
if (!touch) {
  for (const s of slots.split(',')) { const [x, y] = await mid(s); await p.mouse.move(x, y); await p.waitForFunction(() => { const t = document.querySelector('.abTip'); return t && !t.hidden; }, null, { timeout: 8000, polling: 100 }).catch(() => 0); await p.waitForTimeout(400); console.log(name, s, JSON.stringify(await read())); if (s !== 'P' || slots.length < 6) await p.screenshot({ path: `${out}/${name}_${s}.png` }); }
  const [x, y] = await mid('Q'); await p.mouse.move(x, y); await p.waitForTimeout(400);
  await p.evaluate(() => { S.st.cd.Q = 0; }); await p.mouse.click(x, y); await p.waitForTimeout(300); console.log('click casts:', await p.evaluate(() => S.st.cd.Q > 0), 'still open:', !!(await read()));
  await p.mouse.move(+w / 2, +h / 3); await p.waitForTimeout(300); console.log('gone after leaving:', !(await read()));
  await p.mouse.move(x, y); await p.waitForTimeout(500); await p.keyboard.press('k'); await p.waitForTimeout(900); console.log('gone when a menu opens:', !(await read()));
} else {
  const cdp = await c.newCDPSession(p), [x, y] = await mid('Q'), ev = (type, on) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: on ? [{ x, y }] : [] });
  await p.evaluate(() => { S.st.cd.Q = 0; }); await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); await p.waitForTimeout(1500);   // the game stands still, so a slow computer's long pictures don't get in the way of the finger
  await ev('touchStart', 1); await p.waitForTimeout(900); console.log('held:', JSON.stringify(await read())); await ev('touchEnd', 0); await p.waitForTimeout(400); console.log('held finger casts:', await p.evaluate(() => S.st.cd.Q > 0), 'still readable:', !!(await read()));
  await p.screenshot({ path: `${out}/${name}_touch.png` });
  await ev('touchStart', 1); await p.waitForTimeout(60); await ev('touchEnd', 0); await p.waitForTimeout(500); console.log('tap casts:', await p.evaluate(() => S.st.cd.Q > 0), 'bubble:', !!(await read()));
}
console.log('page errors:', errs.length ? errs.slice(0, 5) : 'none'); await b.close();
