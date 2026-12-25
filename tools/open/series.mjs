// Pictures and short picture series for somebody who scores them without having played.  node tools/open/series.mjs <folder> [world,camera,fight]     THREE_DIR=<node_modules/three>
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/series', want = (process.argv[3] || 'world,camera,fight').split(','); fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, '?play&zone=bloomland&lvl=14&new=openCamera&noarrival', { w: 1280, h: 720 }), p = G.p; await G.load(400); const ev = (f, a) => p.evaluate(f, a), sheets = [];
const go = async (x, z, yaw = 0, pitch = 13, n = 40, under = false) => { await ev(([x, z, u]) => { const O = tfOpen; O.fight.reset(); tfLand.go(O.P.x > 0 ? -60 : 60, 60); }, [x, z, under]); await G.step(3, false); await ev(([x, z, u]) => { tfLand.go(x, z, u); tfOpen.st.hp = tfOpen.st.maxHp; }, [x, z, under]); for (let i = 0; i < 300; i++) { await G.step(2, false); if (await ev(() => tfLand.covered())) break; await p.waitForTimeout(30); } await ev(([y, q]) => { tfOpen.rig.look(y, q); tfOpen.rig.reset(); tfOpen.player.rotation.y = Math.PI - y * Math.PI / 180; }, [yaw, pitch]); await G.step(n, false); };
const snap = async f => { await G.step(1, true); await p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 88 }); };
const hold = k => p.keyboard.down(k), let_ = k => p.keyboard.up(k);
async function series(name, n, gap, each) { const L = []; for (let i = 0; i < n; i++) { await each?.(i); if (gap > 1) await G.step(gap - 1, false); const f = `_${name}_${i}.jpg`; await snap(f); L.push(f); } sheets.push([name, L]); }
if (want.includes('world')) for (const [name, x, z, yaw, pitch, u] of [['01', -8, 101, 0, 12], ['02', -12, 60, 20, 10], ['03', 30, 40, 80, 8], ['04', -46, 40, 200, 8], ['05', -88, 20, 300, 6], ['06', -110, 34, 170, 10], ['07', -139, 14, 340, 10], ['08', 58, -14, 30, 4], ['09', 96, 40, 100, 6], ['10', 158, 10, 270, 12], ['11', 8, -36, 0, -4], ['12', -33, -120, 150, 8], ['13', 14, -184, 0, 8], ['14', 92, -112, 60, 6], ['15', 118, 41, 20, 8, true], ['16', -96, -48, 0, 2]]) { await go(x, z, yaw, pitch, 100, !!u); await snap(`world_${name}.jpg`); console.log('world', name); }
if (want.includes('camera')) {
  await go(20, -30, 200, 13); await hold('KeyW'); await series('camera_1_running_over_a_hill', 8, 9); await let_('KeyW');
  await go(-100, 20, 60, 12); await hold('KeyW'); await series('camera_2_through_the_tall_dandelions', 8, 9, () => ev(() => tfOpen.rig.turn(9, 0))); await let_('KeyW');
  await go(76, 30, 270, 12); await series('camera_3_turning_with_a_cliff_behind_him', 8, 4, () => ev(() => tfOpen.rig.turn(24, 0)));
  await go(-12, 60, 0, 13); await series('camera_4_looking_up_and_down', 8, 4, i => ev(i => tfOpen.rig.turn(0, i < 4 ? -11 : 24), i));
}
if (want.includes('fight')) {
  const camp = async (x, z, yaw) => { await go(x, z, yaw, 13, 6); await ev(() => { tfLand.camps.reset(); tfOpen.st.invuln = 50; }); await G.step(30, false); };
  await camp(14, 65, 0); await ev(() => tfOpen.hands.press('light')); await series('fight_1_holding_the_light_button', 12, 4); await ev(() => tfOpen.hands.release('light'));
  await camp(-34, 71, 0); await series('fight_2_light_light_heavy', 12, 4, i => ev(i => { const h = tfOpen.hands; if (i === 0 || i === 3) { h.press('light'); h.release('light'); } if (i === 6) { h.press('heavy'); h.release('heavy'); } }, i));
  await camp(36, 39, 0); await series('fight_3_jump_and_heavy_hit_down', 8, 4, i => ev(i => { const h = tfOpen.hands; if (i === 0) h.press('jump'); if (i === 3) h.press('heavy'); if (i === 5) { h.release('heavy'); h.release('jump'); } }, i));
  await camp(-46, 39, 0); await ev(() => { tfOpen.fight.lock(); }); await hold('KeyD'); await series('fight_4_locked_on_and_running_around_him', 8, 7); await let_('KeyD');
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 6).join('\n') || 'no errors'); await G.close();
const py = `import sys,json\nfrom PIL import Image\nout,S=sys.argv[1],json.loads(sys.argv[2])\nfor n,L in S:\n  W=Image.new('RGB',(4*480,((len(L)+3)//4)*270))\n  for i,f in enumerate(L): W.paste(Image.open(out+'/'+f).resize((480,270)),((i%4)*480,(i//4)*270))\n  W.save(out+'/'+n+'.jpg',quality=90)`; execFileSync('python3', ['-c', py, out, JSON.stringify(sheets)]); for (const [, L] of sheets) for (const f of L) fs.unlinkSync(path.join(out, f));
