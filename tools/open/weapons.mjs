// Every weapon of the test Bag (`&gear=all`) in the hero's hands, from behind him as in play: standing, running, his three hits, and one look from close by. He changes them in the Bag like a player.
//   node tools/open/weapons.mjs <folder> ['Levy,Hook'] ['<link>']      THREE_DIR=<node_modules/three>      one row of pictures per weapon: <folder>/<weapon>.jpg (needs Python with Pillow)
// Also prints how fast each blade turns at rest, running and in a hit (SWING.fast in js/data/aliveArms.js must lie between them).
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/weapons', link = process.argv[4] || '?play&zone=bloomland&lvl=14&noarrival&nogiants&new=openCamera,nearWarrior&gear=all'; fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, link, { w: 1280, h: 720 }), p = G.p; await G.load(500);
await p.evaluate(async () => { window.I = await import('/js/game/index.js'); window.T = await import('three'); window.calm = () => { for (const e of I.enemies) e.g.position.set(400, 0, 400); I.st.hp = I.st.maxHp; I.st.invuln = 99; }; });
const near = await p.evaluate(() => !!globalThis.tfOpen?.playing);
const step = (n, draw = false) => p.evaluate(([n, draw]) => { window.__draw = draw; let most = 0; const q = new T.Quaternion(), was = new T.Quaternion(), adj = () => I.heroModel.body.getObjectByName('gripAdj'); adj()?.getWorldQuaternion(was); for (let i = 0; i < n; i++) { calm(); __pump(1000 / 60); if (adj()) { adj().getWorldQuaternion(q); most = Math.max(most, q.angleTo(was) * 60); was.copy(q); } } return +most.toFixed(1); }, [n, draw]);
if (globalThis.process && near) { await p.evaluate(() => tfLand.go(-12, 60)); for (let i = 0; i < 300; i++) { await step(2); if (await p.evaluate(() => tfLand.covered())) break; await p.waitForTimeout(50); } }
await p.addStyleTag({ content: 'body.bare>*:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const shots = []; const snap = async n => { await step(1, true); await p.evaluate(() => document.body.classList.add('bare')); const at = await p.evaluate(() => { const v = I.player.position.clone(); v.y += 1.1; v.project(C.camera); return [(v.x + 1) * 640, (1 - v.y) * 360]; }); const f = path.join(out, `_${n}.png`), w = 420; await p.screenshot({ path: f, clip: { x: Math.max(0, Math.min(1280 - w, at[0] - w / 2)), y: Math.max(0, Math.min(720 - w, at[1] - w / 2)), width: w, height: w } }); shots.push(f); await p.evaluate(() => document.body.classList.remove('bare')); };
const list = (process.argv[3] || await p.evaluate(() => [I.st.eq.weapon, ...I.st.inv].slice(0, 6).map(i => i.name).join(','))).split(',');
for (const name of list) {
  shots.length = 0;
  const put = await p.evaluate(async name => { if (I.st.eq.weapon?.name === name) return 'worn'; I.toggleInv(true); const b = [...document.querySelectorAll('#bag .slot')].find(x => (x.getAttribute('aria-label') || x.title).startsWith(name)) || document.querySelectorAll('#bag .slot')[I.st.inv.findIndex(x => x.name === name)]; if (!b) return 'missing'; b.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); I.toggleInv(false); return I.st.eq.weapon.name; }, name);
  for (let i = 0; i < 200 && !await p.evaluate(() => { const a = I.heroModel.body.getObjectByName('gripAdj'); return a && a.children.length > 0; }); i++) { await step(2); await p.waitForTimeout(40); }
  if (near) await p.evaluate(() => { tfOpen.rig.look(0, 13); tfOpen.rig.reset(); I.player.rotation.y = Math.PI; });
  await step(70); const rest = await step(40); await snap('stand');
  if (near) await p.keyboard.down('KeyW'); await step(30); const run = await step(50); await snap('run'); if (near) await p.keyboard.up('KeyW'); await step(40);
  const hits = []; if (near) for (const [n, cut, rest] of [['light1', 13, 12], ['light2', 11, 14], ['light3', 19, 21]]) { await p.evaluate(n => tfOpen.body.swing(n, n === 'light3' ? .66 : .42), n); hits.push(await step(cut)); await snap(n); hits.push(await step(rest)); }
  if (near) await p.evaluate(() => tfOpen.body.stopSwing()); await step(50);
  // close by: a camera of its own on the weapon
  await p.evaluate(() => { window.__draw = true; const a = I.heroModel.body.getObjectByName('gripAdj'), b = new T.Box3().setFromObject(a), c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2, y = I.player.rotation.y, cam = new T.PerspectiveCamera(34, 1280 / 720, .05, 900), d = r / Math.tan(17 * Math.PI / 180) * .8; cam.position.set(c.x + Math.sin(y - 1.1) * d, c.y + d * .15, c.z + Math.cos(y - 1.1) * d); cam.lookAt(c); cam.updateMatrixWorld(); C.renderer.setRenderTarget(null); C.renderer.render(C.scene, cam); document.body.classList.add('bare'); });
  const f = path.join(out, '_close.png'); await p.screenshot({ path: f, clip: { x: 280, y: 0, width: 720, height: 720 } }); shots.push(f); await p.evaluate(() => document.body.classList.remove('bare'));
  execFileSync('python3', ['-I', '-c', `import sys\nfrom PIL import Image\nf=sys.argv[2:]\ns=Image.new('RGB',(420*len(f),420))\nfor i,n in enumerate(f): s.paste(Image.open(n).convert('RGB').resize((420,420)),(i*420,0))\ns.save(sys.argv[1],quality=88)`, path.join(out, name.replace(/[^a-zA-Z]/g, '') + '.jpg'), ...shots]);
  console.log(name.padEnd(16), put, '| turns: rest', rest, 'run', run, 'hits', hits.join(' '));
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 8).join('\n') || 'no errors'); await G.close();
