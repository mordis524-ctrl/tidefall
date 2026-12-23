// Takes the round pictures of the page "People who owe you one" from the favors themselves (assets/art/favors/<id>.webp, 320 px).
// Needs a server for the game folder, Chrome and playwright-core:  BOT_MODULES=<folder with node_modules> BOT_CHROME=<chrome> node tools/favors/portraits.mjs http://127.0.0.1:8796 [ids] [out folder]
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire((process.env.BOT_MODULES || process.cwd()) + '/'), { chromium } = require('playwright-core'), [base, ids = '', out = 'assets/art/favors'] = process.argv.slice(2);
// who = person number (or a spot), t = the moment, up = how high it looks, d = how far away, h = how much from above, turn = around him
const SHOTS = {
  goodEvening: { t: 3.0, who: 0, up: 2.35, d: 3.6, h: 1.5 }, lightsOn: { fav: 'lightsOn:thole', t: 4.75, who: 0, up: 1.75, d: 3.3, h: 1.1 }, ninthPrompt: { t: 1.7, at: [0, 2.15, -2], d: 4.4, h: .9 }, nobodyMissesIt: { t: 2.98, bag: 1, d: 3.6, h: 1.6 },
  mindTheStep: { fav: 'mindTheStep:met', t: 1.6, at: [0, .9, .5], d: 5.0, h: 5.9 }, asFresh: { t: 3.75, who: 0, up: 2.7, d: 4.6, h: 1.2 }, nine: { t: 8.6, who: 0, up: 2.2, d: 4, h: .9 }, handleHead: { fav: 'handleHead:mend', t: .82, hand: 1, d: 3.6, h: 1.5 },
  notTonight: { fav: 'notTonight:truth', t: 2.6, who: 1, up: 1.4, d: 4.3, h: 2.2 }, theHaul: { t: 1.95, who: 0, up: 1.3, d: 5.2, h: 2.4 } };
const b = await chromium.launch({ executablePath: process.env.BOT_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
for (const [id, S] of Object.entries(SHOTS)) {
  if (ids && !ids.split(',').includes(id)) continue; const p = await b.newPage({ viewport: { width: 640, height: 640 } });
  if (process.env.THREE_DIR) await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: process.env.THREE_DIR + '/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' }));
  await p.goto(`${base}/favors-test.html?favor=${S.fav || id}&hold&foes=3`, { waitUntil: 'load' }); for (let i = 0; i < 300 && !(await p.evaluate(() => globalThis.tfFav?.ready)); i++) await p.waitForTimeout(400);
  const data = await p.evaluate(S => { const F = tfFav; window.requestAnimationFrame = () => 0; for (let i = 0; i < 12; i++) F.frame(.05, false); F.again(); F.to(S.t); const K = F.favors.runs[0].s.K, cam = F.favors.env.camera, V = cam.position.clone(), g = K.group.position; let face = 0;
    if (S.who !== undefined) { const q = K.people[S.who].g; V.copy(q.position).add(g); V.y += S.up; face = q.rotation.y; } else if (S.at) V.set(S.at[0], S.at[1], S.at[2]).add(g); else { const big = [...K.group.children].filter(o => o.visible && o.type === 'Group' && !o.children.some(c => c.userData.modelKey)); const o = S.bag ? big[1] : big[0]; V.copy(o.position).add(g); V.y += S.bag ? .7 : 0; }
    for (const e of F.enemies) e.g.visible = false; if (S.who !== undefined || S.at) F.player.visible = false; for (const w of document.querySelectorAll('.fvSay,#abil')) w.style.display = 'none'; cam.zoom = 1; cam.aspect = 1; cam.position.set(V.x + Math.sin(face * .8) * S.d, V.y + S.h, V.z + Math.cos(face * .8) * S.d); cam.lookAt(V); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); F.favors.stage.warm(false); F.time(1); const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = c.height = 320; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; F.time(1); x.drawImage(src, 0, 0, 320, 320); return c.toDataURL('image/webp', .86); }, S);
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(`${out}/${id}.webp`, Buffer.from(data.split(',')[1], 'base64')); console.log(id, Math.round(data.length * .75 / 1024) + ' KB'); await p.close();
}
await b.close();
