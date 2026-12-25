// Every new move of the Warrior as one picture, moments side by side.  node tools/open/swings.mjs <out.jpg folder>      THREE_DIR=<node_modules/three>
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/swings', only = process.argv[3]?.split(','); fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, '?play&zone=bloomland&lvl=14&new=openCamera&noarrival&nogiants', { w: 460, h: 460 }), p = G.p; await G.load(400); await p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' });
await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 60; i++) { await G.step(3, false); await p.waitForTimeout(30); }
for (const name of only || ['light1', 'light2', 'light3', 'heavy1', 'heavy2', 'heavy3', 'airLight', 'jump']) for (const [side, yaw] of [['back', 20], ['side', 250]]) {
  await p.evaluate(([y]) => { const O = tfOpen; O.body.stop0?.(); O.rig.look(y, 8); O.screen.settings.far = 4.6; O.player.rotation.y = Math.PI; }, [yaw]); await G.step(20, false);
  const long = await p.evaluate(n => { const O = tfOpen, c = O.body.clips[n]; if (n === 'jump') O.body.play(n, 0); else { O.body.swing(n, c.long); } window.__n = n; return c.long; }, name);
  for (let i = 0; i < 6; i++) { await p.evaluate(ms => { window.__draw = false; for (let k = 0; k < 4; k++) { if (window.__n !== 'jump') { const t = (window.__t ??= 0); window.__t += ms / 4000; } window.__pump(ms / 4); } }, long * 1000 / 7); await p.evaluate(() => { window.__draw = true; window.__pump(.5); }); await p.screenshot({ path: path.join(out, `${name}_${side}_${i}.jpg`), type: 'jpeg', quality: 85 }); }
  await G.step(30, false);
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 6).join('\n') || 'no errors'); await G.close();
