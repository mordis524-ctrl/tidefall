// Real pictures and a real try of the open camera.  node tools/open/look.mjs <folder> [first,run,...]      THREE_DIR=<node_modules/three>
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/open', want = (process.argv[3] || 'balcony,ribbons,mill,cliff,up,fight').split(','); fs.mkdirSync(out, { recursive: true });
const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's', G = await open(REPO, '?play&zone=bloomland&lvl=14&new=openCamera&noarrival', { w: 1280, h: 720 }), p = G.p;
try { await G.load(400); } catch (e) { console.log(String(e).slice(0, 1500)); await p.screenshot({ path: path.join(out, 'stuck.jpg'), type: 'jpeg' }); await G.close(); process.exit(1); }
console.log('loaded', T(), await p.evaluate(() => !!globalThis.tfOpen && tfOpen.playing), G.errs.slice(0, 5).join('\n'));
const go = async (x, z, yaw, pitch = 13, n = 50) => { await p.evaluate(([x, z]) => { tfLand.go(x, z); tfLand.st.hp = tfLand.st.maxHp; }, [x, z]); for (let i = 0; i < 300; i++) { await G.step(2, false); if (await p.evaluate(() => tfLand.covered())) break; await p.waitForTimeout(50); } await p.evaluate(([y, q]) => { tfOpen.rig.look(y, q); tfOpen.rig.reset(); tfLand.player.rotation.y = Math.PI - y * Math.PI / 180; }, [yaw, pitch]); await G.step(n, false); };
const shot = async name => { const r = await G.step(2, true); await p.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 88 }); const o = await p.evaluate(() => ({ ...tfOpen.rig.out })); console.log(name, T(), 'calls', r.at(-1)[0], 'triangles', r.at(-1)[1], 'distance', o.dist.toFixed(1), 'pitch', o.pitch.toFixed(0)); };
const S = {
  async balcony() { await go(-8, 101, 0); await shot('balcony'); },
  async ribbons() { await go(-12, 60, 0); await shot('ribbons'); await go(-12, 60, 180); await shot('ribbonsSouth'); await go(-12, 60, 90); await shot('ribbonsEast'); },
  async mill() { await go(8, -36, 0, 5); await shot('mill'); },
  async cliff() { await go(74, 30, 90, 8); await shot('cliff'); },
  async up() { await go(-12, 60, 0, -25); await shot('up'); await go(-12, 60, 0, 60); await shot('down'); },
  async brink() { await go(14, -184, 0, 8); await shot('brink'); }, async puffs() { await go(-88, 20, 300, 6); await shot('puffs'); },
  async bridge() { const B = [124, 45]; await go(B[0], B[1], 90, 14); await shot('bridgeOver'); for (const [n, yaw, q] of [['bridgeUnder', 0, 14], ['bridgeUnder2', 90, 14], ['bridgeUnder3', 0, 50]]) { await p.evaluate(([x, z]) => { tfLand.go(x, z, true); }, B); await G.step(20, false); await p.evaluate(([y, q]) => { tfOpen.rig.look(y, q); tfOpen.rig.reset(); }, [yaw, q]); await G.step(20, false); await shot(n); console.log('   under', await p.evaluate(() => tfOpen.lift.hero.under + ', ' + tfOpen.lift.heroY.toFixed(1) + ' high, arch at ' + tfOpen.H.deckAt(tfOpen.P.x, tfOpen.P.z)?.toFixed(1))); } },
  async fight() { await go(14, 66, 0, 13, 10); await p.evaluate(() => tfLand.camps.reset()); await p.evaluate(() => { tfLand.st.invuln = 0; }); await G.step(60, false); await shot('fight0'); await p.keyboard.down('KeyW'); await G.step(20, false); await p.keyboard.up('KeyW'); await p.evaluate(() => tfOpen.hands.press('light')); for (let i = 0; i < 8; i++) { await G.step(5, false); await shot('fight' + (i + 1)); } await p.evaluate(() => tfOpen.hands.release('light')); },
};
for (const w of want) { if (S[w]) await S[w](); else { const [x, z, yaw, pitch] = w.split('_').map(Number); await go(x, z, yaw || 0, pitch || 13); await shot(w); } }
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 12).join('\n') || 'no errors'); await G.close();
