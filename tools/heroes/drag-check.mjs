// THE DRAGGED SWORD: do its dust and sparks wash the hero out? Runs away from the camera, across and toward it with a very big sword, and compares each picture with the same one without them.
//   node tools/heroes/drag-check.mjs [weapon] [folder for pictures]      wash = how much brighter his place in the picture gets, mean and worst (0 to 255), worst picture of each run
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '../speed/harness.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [, , gear = 'Moon Antler', out] = process.argv; if (out) fs.mkdirSync(out, { recursive: true });
const g = await open(REPO, `?play&zone=newBellwake&lvl=14&noarrival&new=nearAll,packHits,lowBlade,newBellwake,nolan,swordHold&gear=${encodeURIComponent(gear)}`, { w: 960, h: 600 }), p = g.p;
try {
  await g.load(560); for (let i = 0; i < 12; i++) { await g.step(3, false); await p.waitForTimeout(25); }
  const r = await p.evaluate(async () => {
    const I = await import('/js/game/index.js'), T = await import('three'), P = I.player, R = {}, shots = {}, cv = document.createElement('canvas'); cv.width = 960; cv.height = 600; const x = cv.getContext('2d', { willReadFrequently: true });
    const spots = () => { const L = []; C.scene.traverse(o => { if (o.name === 'dragDust') L.push(o); }); return L; }, eye = new T.PerspectiveCamera(50, 1.6, .05, 400), RT = C.renderer, grab = low => { window.__draw = true; if (low) { const v = P.position, y = P.rotation.y; eye.position.set(v.x - Math.sin(y) * 4.6, v.y + 1.7, v.z - Math.cos(y) * 4.6); eye.lookAt(v.x, v.y + .9, v.z); eye.updateMatrixWorld(); RT.setRenderTarget(null); RT.render(C.scene, eye); } else __pump(0); window.__draw = false; x.drawImage(C.renderer.domElement, 0, 0, 960, 600); return x.getImageData(0, 0, 960, 600).data; };
    for (const [name, code, low] of [['away', 'KeyW'], ['across', 'KeyD'], ['toward', 'KeyS'], ['close behind', 'KeyW', 1]]) {
      P.position.x = 44; P.position.z = 172; const key = t => window.dispatchEvent(new KeyboardEvent(t, { code, key: code[3].toLowerCase(), bubbles: true })); window.__draw = false; for (let i = 0; i < 30; i++) __pump(1000 / 60); key('keydown'); let worst = { mean: 0 };
      for (let i = 0; i < 75; i++) {
        for (const e of I.enemies) e.g.position.set(400, 0, 400); I.st.hp = I.st.maxHp; __pump(1000 / 60); if (i < 25 || i % 10) continue; const D = spots(), a = grab(low), url = cv.toDataURL('image/jpeg', .92); const was = D.map(o => o.material.visible); D.forEach(o => { o.material.visible = false; }); const b = grab(low); D.forEach((o, j) => { o.material.visible = was[j]; });
        const v = I.heroModel.body.getObjectByName('mixamorigSpine').getWorldPosition(new T.Vector3()).project(low ? eye : C.camera), cx = (v.x + 1) * 480, cy = (1 - v.y) * 300; let s = 0, m = 0, n = 0; for (let yy = cy - 80 | 0; yy < cy + 80; yy++) for (let xx = cx - 45 | 0; xx < cx + 45; xx++) { const k = (yy * 960 + xx) * 4; if (k < 0 || k >= a.length) continue; const d = Math.max(0, (a[k] + a[k + 1] + a[k + 2] - b[k] - b[k + 1] - b[k + 2]) / 3); s += d; m = Math.max(m, d); n++; } if (s / n >= worst.mean) { worst = { mean: s / n, most: m }; shots[name] = url; }
      } key('keyup'); R[name] = worst;
    } const c = C.camera.position.distanceTo(P.position); return { R, shots, camera: c, dust: spots().length };
  });
  console.log(gear, 'camera', r.camera.toFixed(1), 'm away,', Object.entries(r.R).map(([k, v]) => `${k}: ${v.mean.toFixed(1)} / ${(v.most || 0).toFixed(0)}`).join('   ')); if (out) for (const [k, u] of Object.entries(r.shots)) fs.writeFileSync(path.join(out, k.replace(/ /g, '_') + '.jpg'), Buffer.from(u.split(',')[1], 'base64'));
} catch (e) { console.log('FAIL', e.message.slice(0, 500)); } console.log('errors:', [...new Set(g.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 3).join('\n') || 'none'); await g.close();
