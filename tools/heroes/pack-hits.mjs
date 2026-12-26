// THE PACK'S HITS (switch `packHits`) in the real game, every weapon in the Bag: his free arm, picture by picture (60 a second), standing and running, all three hits held down as he plays them.
// turn = the most one of its bones turns in one picture, in degrees · snap = the most that changes from one picture to the next · left/right = wrists sideways (- thumb, + little finger) · fingers = how far the free hand is from its own again, a second later
//   node tools/heroes/pack-hits.mjs [switches, default nearAll,packHits]      needs: bash tools/lead/setup.sh once
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '../speed/harness.mjs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), g = await open(REPO, `?play&zone=bloomland&lvl=14&noarrival&nogiants&new=${process.argv[2] || 'nearAll,packHits'}&gear=all`, { w: 320, h: 240 }), p = g.p;
try {
  await g.load(400); await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 60; i++) { await g.step(3, false); await p.waitForTimeout(30); }
  const names = await p.evaluate(async () => { window.I = await import('/js/game/index.js'); window.T = await import('three'); window.__draw = false; return [I.st.eq.weapon, ...I.st.inv.filter(i => i?.slot === 'weapon')].map(i => i.name); });
  for (const name of names) {
    await p.evaluate(n => { const st = I.st, i = st.inv.findIndex(x => x?.name === n); if (i >= 0) { const was = st.eq.weapon; st.eq.weapon = st.inv[i]; st.inv[i] = was; } I.recalc(); }, name); for (let i = 0; i < 25; i++) { await g.step(2, false); await p.waitForTimeout(25); }
    console.log(name.padEnd(16), JSON.stringify(await p.evaluate(() => {
      const O = I.G.open, H = I.heroModel, st = I.st, B = O.body, bone = n => H.body.getObjectByName('mixamorig' + n), D = 180 / Math.PI, key = t => window.dispatchEvent(new KeyboardEvent(t, { code: 'KeyW', key: 'w', bubbles: true }));
      const arm = ['LeftArm', 'LeftForeArm', 'LeftHand'].map(bone), idx = bone('LeftHandIndex2'); let was = null, wt = 0, now = ''; const R = {}, wr = { Left: [99, -99], Right: [99, -99] }, seen = {};
      const side = s => { const h = bone(s + 'Hand'), i = bone(s + 'HandIndex1').position, k = bone(s + 'HandPinky1').position, A = i.clone().add(k).normalize(), L = i.clone().sub(k); L.addScaledVector(A, -L.dot(A)).normalize(); const F = h.getWorldPosition(new T.Vector3()).sub(bone(s + 'ForeArm').getWorldPosition(new T.Vector3())).normalize().applyQuaternion(h.getWorldQuaternion(new T.Quaternion()).invert()); return Math.atan2(F.dot(L), F.dot(A)) * D; };
      const look = n => { for (let i = 0; i < n; i++) { for (const e of I.enemies) e.g.position.set(400, 0, 400); st.hp = st.maxHp; st.invuln = 9; __pump(1000 / 60); H.body.updateMatrixWorld(true); const q = arm.map(b => b.getWorldQuaternion(new T.Quaternion())), r = R[now] ??= { turn: 0, snap: 0 }; seen[B.moving || '-'] = 1;
        if (was) { const t = Math.max(...q.map((a, j) => a.angleTo(was[j]) * D)); if (t > r.turn) { r.turn = Math.round(t); r.in = B.moving; } if (Math.abs(t - wt) > r.snap) r.snap = Math.round(Math.abs(t - wt)); wt = t; } was = q; for (const s in wr) { const w = side(s); wr[s] = [Math.min(wr[s][0], w), Math.max(wr[s][1], w)]; } } };
      now = 'stand'; look(40); const open0 = idx.quaternion.clone(); O.fight.press(); now = 'hits'; look(110); O.fight.release(); now = 'to stand'; look(70); const open1 = idx.quaternion.angleTo(open0) * D; key('keydown'); now = 'run'; look(50); O.fight.press(); now = 'run hits'; look(110); O.fight.release(); now = 'to run'; look(50); key('keyup'); now = 'stop'; look(50); O.fight.press(); now = 'one hit'; look(4); O.fight.release(); now = 'one, to stand'; look(70);
      return { hands: H.one ? 1 : H.both ? 2 : 0, ...Object.fromEntries(Object.entries(R).map(([k, v]) => [k, `${v.turn}/${v.snap}${v.in ? ' ' + v.in : ''}`])), left: wr.Left.map(Math.round).join('..'), right: wr.Right.map(Math.round).join('..'), fingers: Math.round(open1), seen: Object.keys(seen).join(' ') };
    })));
  }
} catch (e) { console.log('FAIL', e.message); }
console.log('errors:', [...new Set(g.errs)].slice(0, 4).join('\n') || 'none'); await g.close();
