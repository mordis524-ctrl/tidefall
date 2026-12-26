// The Dandledown from right behind the hero: pictures of flowers, grass and rock, and what each spot costs.  node tools/open/near.mjs <folder> [switches] [spot,spot]      THREE_DIR=<node_modules/three>
// switches: openCamera,nearBloom (default) or openCamera (as it was). A spot is one of SPOTS or x_z_yaw_pitch. OLD=1 = the high camera.
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/near', sw = process.argv[3] || 'openCamera,nearBloom'; fs.mkdirSync(out, { recursive: true });
const SPOTS = { ribbons: [-12, 60, 0, 2], ribbonsDown: [-12, 60, 200, 28], knoll: [-96, -66, 0, 6], squeeze: [-96, -55, 90, 4], shelf: [96, 40, 90, 6], cliff: [76, 30, 90, 6], puffs: [-88, 20, 300, 4], upland: [-33, -120, 270, 4], white: [-2, 64, 90, 6], balcony: [-8, 101, 0, 8] };
const want = (process.argv[4] || Object.keys(SPOTS).join(',')).split(','), OLD = !!process.env.OLD, t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's', G = await open(REPO, `?play&zone=bloomland&lvl=14&new=${sw}&noarrival`, { w: 1280, h: 720 }), p = G.p;
try { await G.load(500); } catch (e) { console.log(String(e).slice(0, 1500)); await p.screenshot({ path: path.join(out, 'stuck.jpg'), type: 'jpeg' }); await G.close(); process.exit(1); }
console.log('loaded', T()); await p.addStyleTag({ content: process.env.HUD ? '' : 'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
for (const w of want) { const [x, z, yaw = 0, pitch = 6] = SPOTS[w] || w.split('_').map(Number);
  await p.evaluate(([x, z]) => { tfLand.go(x, z); tfLand.st.hp = tfLand.st.maxHp; tfLand.st.invuln = 999; }, [x, z]); for (let i = 0; i < 300; i++) { await G.step(2, false); if (await p.evaluate(() => tfLand.covered())) break; await p.waitForTimeout(50); }
  if (!OLD) await p.evaluate(([y, q]) => { tfOpen.rig.look(y, q); tfOpen.rig.reset(); tfLand.player.rotation.y = Math.PI - y * Math.PI / 180; }, [yaw, pitch]); await G.step(40, false); const r = (await G.step(2, true)).at(-1);
  await p.screenshot({ path: path.join(out, w + '.jpg'), type: 'jpeg', quality: 92 }); console.log(w.padEnd(12), T(), 'calls', r[0], 'triangles', r[1]); }
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 8).join('\n') || 'no errors'); await G.close();
