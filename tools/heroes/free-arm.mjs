// DOES HIS FREE ARM KEEP ITS PLACE? (switch `oneHand`, js/looks/freeArm.js.) One game, every weapon swapped in the way the Bag does it. For each: standing, the three hits, the same while he runs,
// the hit in the air, Q, W, E. Prints how far the fist leaves its spot at rest and at most (cm, seen from his chest), how far the elbow is bent, the biggest turn of a bone of that arm between two
// pictures (degrees, 60 a second), the sword wrist sideways (- thumb, + little finger) and page errors.     node tools/heroes/free-arm.mjs [more switches]      needs: bash tools/lead/setup.sh once
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '../speed/harness.mjs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), g = await open(REPO, `?play&zone=bloomland&lvl=14&noarrival&nogiants&new=nearAll,oneHand${process.argv[2] ? ',' + process.argv[2] : ''}&gear=all`, { w: 320, h: 240 }), p = g.p;
try {
  await g.load(400); await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 60; i++) { await g.step(3, false); await p.waitForTimeout(30); }
  const names = await p.evaluate(async () => { window.I = await import('/js/game/index.js'); window.T = await import('three'); window.ONE = (await import('/js/data/oneHand.js')).ONE; window.__draw = false; return [I.st.eq.weapon, ...I.st.inv.filter(i => i?.slot === 'weapon')].map(i => i.name); });
  for (const name of names) {
    await p.evaluate(n => { const st = I.st, i = st.inv.findIndex(x => x?.name === n); if (i >= 0) { const was = st.eq.weapon; st.eq.weapon = st.inv[i]; st.inv[i] = was; } I.recalc(); }, name); for (let i = 0; i < 25; i++) { await g.step(2, false); await p.waitForTimeout(25); }
    console.log(name.padEnd(16), JSON.stringify(await p.evaluate(() => {
      const O = I.G.open, H = I.heroModel, st = I.st, B = O.body, bone = n => H.body.getObjectByName('mixamorig' + n), D = 180 / Math.PI, key = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { code: 'KeyW', key: 'w', bubbles: true }));
      const step = () => { for (const e of I.enemies) e.g.position.set(400, 0, 400); st.hp = st.maxHp; st.invuln = 9; for (const k in st.cd) st.cd[k] = 0; __pump(1000 / 60); }, arm = ['LeftArm', 'LeftForeArm', 'LeftHand'].map(bone); let was = null, turn = 0, where = '', off = 0, el = [999, 0], wr = [99, -99], now = 'stand';
      const wrist = () => { const h = bone('RightHand'), i = bone('RightHandIndex1').position, k = bone('RightHandPinky1').position, A = i.clone().add(k).normalize(), L = i.clone().sub(k); L.addScaledVector(A, -L.dot(A)).normalize(); const F = h.getWorldPosition(new T.Vector3()).sub(bone('RightForeArm').getWorldPosition(new T.Vector3())).normalize().applyQuaternion(h.getWorldQuaternion(new T.Quaternion()).invert()); return Math.atan2(F.dot(L), F.dot(A)) * D; };
      const look = n => { for (let i = 0; i < n; i++) { step(); H.body.updateMatrixWorld(true); const q = arm.map(b => b.quaternion.clone()); if (was) q.forEach((a, j) => { const x = a.angleTo(was[j]) * D; if (x > turn) { turn = x; where = now + ' ' + i; } }); was = q; const w = wrist(); wr = [Math.min(wr[0], w), Math.max(wr[1], w)]; if (H.one) { const m = B.freeArm.measure(); off = Math.max(off, new T.Vector3(...m.at).distanceTo(new T.Vector3(...ONE.spot))); el = [Math.min(el[0], m.elbow), Math.max(el[1], m.elbow)]; } } }, spot = () => H.one ? +(new T.Vector3(...B.freeArm.measure().at).distanceTo(new T.Vector3(...ONE.spot)) * 100).toFixed(1) : null;
      const row = () => { for (const n of ['light1', 'light2', 'light3']) { now = n; B.swing(n, n === 'light3' ? .66 : .42); look(n === 'light3' ? 40 : 25); } B.stopSwing(); };
      for (let i = 0; i < 40; i++) step(); look(10); const rest = spot(); row(); look(40); const after = spot(); key('keydown'); now = 'run'; look(40); row(); now = 'run after'; look(20); key('keyup'); look(40); now = 'air'; B.swing('airLight', .46); look(27); B.stopSwing(); look(40);
      const a = I.player.rotation.y; for (const [k, n] of [['Q', 60], ['W', 150], ['E', 80]]) { now = k; I.landAbility(k, I.G.kit[k], I.player.position.clone().add(new T.Vector3(Math.sin(a) * 3, 0, Math.cos(a) * 3)), a); look(n); }
      return { hands: H.one ? 1 : H.both ? 2 : 0, rest, after, most: Math.round(off * 100), elbow: el.map(Math.round).join('..'), turn: Math.round(turn), where, wrist: wr.map(Math.round).join('..') };
    })));
  }
} catch (e) { console.log('FAIL', e.message); }
console.log('errors:', [...new Set(g.errs)].slice(0, 4).join('\n') || 'none'); await g.close();
