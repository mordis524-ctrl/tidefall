// node walk.mjs port url "[[x,z,tx,tz],...]" : puts the hero at x,z, clicks with the real mouse toward tx,tz until he is there, and tells how far each click got him
import { createRequire } from 'module'; const require = createRequire('/home/claude/cdn/'); const { chromium } = require('playwright-core');
const [port, url, legs] = process.argv.slice(2), b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.setDefaultTimeout(120000); p.on('pageerror', e => console.log('ERR', e.message));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: '/home/claude/cdn/node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' }));
await p.route('**/js/game/start.js*', async r => { const f = await r.fetch(); let t = await f.text(); t = t.replace('if(!hidden)lens.render(', 'if(!hidden&&globalThis.__draw!==false)lens.render('); r.fulfill({ response: f, body: t }); });
await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await p.goto(`http://127.0.0.1:${port}/${url}`, { waitUntil: 'load' });
await p.evaluate(async () => { for (let i = 0; i < 240 && document.getElementById('load'); i++) await new Promise(r => setTimeout(r, 500)); globalThis.__draw = false; const c = await import('/js/core.js'); globalThis.CAM = c.camera; globalThis.V = CAM.position.constructor; let n = 0; const k = () => { globalThis.FR = ++n; requestAnimationFrame(k); }; k(); });
for (const [x, z, tx, tz] of JSON.parse(legs)) {
  await p.evaluate(([x, z]) => tfLand.player.position.set(x, 0, z), [x, z]); await p.waitForTimeout(1200); const log = []; let far = 99;
  for (let i = 0; i < 9; i++) {
    const s = await p.evaluate(([tx, tz]) => { const P = tfLand.player.position, d = Math.hypot(tx - P.x, tz - P.z), k = Math.min(1, 9 / d), X = P.x + (tx - P.x) * k, Z = P.z + (tz - P.z) * k, H = tfLand.H.heightAt ? tfLand.H.heightAt(X, Z) - tfLand.H.heightAt(P.x, P.z) : 0, v = new V(X, H, Z).project(CAM); return { x: P.x, z: P.z, d, sx: (v.x + 1) * 640, sy: (1 - v.y) * 360, f: FR }; }, [tx, tz]); far = s.d; if (s.d < 1) break;
    await p.mouse.click(Math.max(5, Math.min(1275, s.sx)), Math.max(90, Math.min(560, s.sy))); await p.evaluate(async()=>{const G=(await import('/js/game/index.js')).G;await new Promise(r=>setTimeout(r,250));for(let i=0;i<50&&G.moving;i++)await new Promise(r=>setTimeout(r,120));});
    const e = await p.evaluate(() => ({ x: tfLand.player.position.x, z: tfLand.player.position.z, f: FR, t: document.querySelector('.qTalk,.talk')?.className })); log.push(e.x.toFixed(1)+','+e.z.toFixed(1)+(e.t?' talk:'+e.t:''));
  }
  console.log(`${x},${z} -> ${tx},${tz}: ${far < 1 ? 'THERE' : 'still ' + far.toFixed(1) + ' away'}  meters/frames per click: ${log.join(' ')}`);
}
await b.close();
