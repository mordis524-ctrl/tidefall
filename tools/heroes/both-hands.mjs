// IS THE LEFT HAND REALLY ON THE HANDLE? The new Warrior swings every weapon with both hands (js/looks/bothHands.js). For each weapon: the three hits in a row, the same while he
// runs, the hit in the air and Q, 60 pictures a second. Prints the farthest the left fist ever is from its place on the handle, and that it lets go afterward.
//   node tools/heroes/both-hands.mjs [weapon names ...]          needs: bash tools/lead/setup.sh once
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '../speed/harness.mjs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), list = process.argv.slice(2).length ? process.argv.slice(2) : ['Hook', 'Riftbound', 'Second Pulse', 'Cutlass', 'Battle Axe', 'Morningstar', 'Greatsword', 'Warhammer']; let bad = 0;
for (const gear of list) {
  const g = await open(REPO, `?play&zone=bloomland&lvl=14&noarrival&nogiants&new=openCamera,nearWarrior&gear=${encodeURIComponent(gear)}`, { w: 320, h: 240 }), p = g.p;
  try {
    await g.load(400); await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 40; i++) { await g.step(3, false); await p.waitForTimeout(30); }
    const out = await p.evaluate(async () => {
      const I = await import('/js/game/index.js'), T = await import('three'), O = I.G.open, H = I.heroModel, st = I.st, res = {}; window.__draw = false; const key = (t, code) => document.dispatchEvent(new KeyboardEvent(t, { code, key: 'w', bubbles: true }));
      const step = () => { for (const e of I.enemies) e.g.position.set(400, 0, 400); st.hp = st.maxHp; __pump(1000 / 60); }, rest = n => { for (let i = 0; i < n; i++) step(); }, hold = () => H.both?.measure();
      const watch = (n, from, to) => { let off = 0, turned = 0, elbow = 999, last = null, jump = 0; const q = new T.Quaternion(), was = new T.Quaternion(), hand = H.body.getObjectByName('mixamorigLeftHand'); for (let i = 0; i < n; i++) { step(); if (i / 60 < from || i / 60 > to) { last = null; continue; } const m = hold(); if (!m) return null; off = Math.max(off, m.off); turned = Math.max(turned, m.turned); elbow = Math.min(elbow, m.elbow); hand.getWorldQuaternion(q); if (last) jump = Math.max(jump, q.angleTo(was) * 57.3); was.copy(q); last = 1; } return { cm: +(off * 100).toFixed(1), turned: Math.round(turned), elbow: Math.round(elbow), jump: Math.round(jump) }; };
      const row = () => { let r = null; for (const n of ['light1', 'light2', 'light3']) { O.body.swing(n, n === 'light3' ? .66 : .42); const m = watch(n === 'light3' ? 40 : 25, n === 'light1' ? .13 : 0, 9); if (!m) return null; r = r ? { cm: Math.max(r.cm, m.cm), turned: Math.max(r.turned, m.turned), elbow: Math.min(r.elbow, m.elbow), jump: Math.max(r.jump, m.jump) } : m; } O.body.stopSwing(); return r; };
      rest(60); res.weapon = H.weaponId; res.free = +(hold().off * 100).toFixed(0); res.standing = row(); rest(50); res.after = +(hold().off * 100).toFixed(0);
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', key: 'w', bubbles: true })); rest(30); res.ran = !!O.run?.dir; res.running = row(); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', key: 'w', bubbles: true })); rest(60);
      O.body.swing('airLight', .46); res.air = watch(27, .13, 9); O.body.stopSwing(); rest(50);
      const a = I.player.rotation.y; I.landAbility('Q', I.G.kit.Q, I.player.position.clone().add(new T.Vector3(Math.sin(a) * 3, 0, Math.cos(a) * 3)), a); res.Q = watch(60, .13, .55); rest(50); res.apart = +(hold().apart * 100).toFixed(1); return res;
    });
    const two = out.after < 4, moves = ['standing', 'running', 'air', 'Q'], ok = moves.every(k => out[k] && out[k].cm < 1.5 && out[k].turned < 4) && (two || out.after > 15); if (!ok) bad++;
    console.log(ok ? 'ok  ' : 'BAD ', gear.padEnd(13), `hands ${out.apart} cm apart, free ${out.free} cm, after ${out.after} cm${two ? ' (always both)' : ''}, ran ${out.ran} |`, moves.map(k => `${k} ${JSON.stringify(out[k])}`).join(' ').replace(/"/g, ''));
  } catch (e) { bad++; console.log('FAIL', gear, e.message); }
  const errs = [...new Set(g.errs)].filter(e => !/value of undefined/.test(e)); if (errs.length) { bad++; console.log('errors', errs.slice(0, 4)); } await g.close();
}
console.log(bad ? `${bad} BAD` : 'all right'); process.exit(bad ? 1 : 0);
