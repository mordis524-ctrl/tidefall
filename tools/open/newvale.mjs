// Real pictures of the new Bellwake Vale from behind the hero.  node tools/open/newvale.mjs <folder> [landing,cave,x_z_yaw_pitch,x_z_yaw_pitch_under,...]      THREE_DIR=<node_modules/three>
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/newvale', want = (process.argv[3] || 'landing').split(','); fs.mkdirSync(out, { recursive: true });
const V = { landing: null, beach: [4, 172, 330, 8], road: [-46, 152, 20, 5], meadow: [10, 96, 350, 3], mill: [-50, 80, 300, 6], shelfRoad: [106, 30, 0, 8], arena: [-35, -4, 0, 6], falls: [-80, -76, 320, 0], keep: [-136, -100, 250, 2], castleRoad: [88, -108, 60, 10], castle: [0, -108, 0, -6], lookout: [-32, -73, 170, 18], crossing: [120, -176, 100, 6],
  forest: [196, 100, 330, 10], woods: [186, 28, 20, 10], woodsDown: [186, 28, 200, 45], clearing: [205, -8, 0, 8], grotto: [156, -106, 310, 8], caveIn: [-254, 38, 80, 6], tube: [-196, 26, 70, 8, 1], hall: [-146, -21, 60, 8, 1], caveUp: [-150, -76, 280, 8, 1], caveOut: [-206, -62, 270, 6], strand: [-236, 70, 330, 0], village: [-160, 158, 290, 4], orison: [-60, -186, 310, -6], north: [0, -205, 0, 25] };
const G = await open(REPO, '?play&zone=newBellwake&lvl=10&new=nearAll,newBellwake', { w: 1280, h: 720 }), p = G.p, t0 = Date.now();
try { await G.load(400); } catch (e) { console.log(String(e).slice(0, 1200), G.errs.slice(0, 8).join('\n')); await p.screenshot({ path: path.join(out, 'stuck.jpg'), type: 'jpeg' }); await G.close(); process.exit(1); }
console.log('loaded', ((Date.now() - t0) / 1000).toFixed(0) + 's', await p.evaluate(() => !!globalThis.tfOpen && tfOpen.playing));
for (const w of want) {
  const v = w in V ? V[w] : w.split('_').map(Number);
  if (v) { const [x, z, yaw = 0, pitch = 10, under] = v; await p.evaluate(([x, z, u]) => { tfLand.go(x, z, !!u); tfLand.st.hp = tfLand.st.maxHp; }, [x, z, under]); await G.step(20, false); await p.evaluate(([y, q]) => { tfOpen.rig.look(y, q); tfOpen.rig.reset(); tfLand.player.rotation.y = Math.PI - y * Math.PI / 180; }, [yaw, pitch]); }
  for (let i = 0; i < 200; i++) { await G.step(2, false); if (await p.evaluate(() => tfLand.covered())) break; await p.waitForTimeout(50); } await G.step(30, false);
  const r = await G.step(2, true); await p.screenshot({ path: path.join(out, w + '.jpg'), type: 'jpeg', quality: 86 }); const o = await p.evaluate(() => ({ ...tfOpen.rig.out, h: tfLand.lift.heroY, u: tfLand.lift.hero.under, x: tfLand.player.position.x, z: tfLand.player.position.z })); console.log(w, 'calls', r.at(-1)[0], 'triangles', r.at(-1)[1], 'dist', o.dist.toFixed(1), 'pitch', o.pitch.toFixed(0), 'at', o.x.toFixed(0), o.z.toFixed(0), 'h', o.h.toFixed(1), o.u ? 'under' : '');
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 10).join('\n') || 'no errors'); await G.close();
