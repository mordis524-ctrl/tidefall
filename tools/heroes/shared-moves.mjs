// SHARED MOVES (heroes-test.html) in the real game, hero by hero: does the attack hit, how hard for each second, does a shot leave, do jump, dodge and all four abilities work, how far do wrists bend and feet sink.
//   node tools/heroes/shared-moves.mjs [warrior rogue mage summoner ranger]      needs: bash tools/lead/setup.sh once
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '../speed/harness.mjs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), list = process.argv.slice(2).length ? process.argv.slice(2) : ['warrior', 'rogue', 'mage', 'summoner', 'ranger'];
for (const cls of list) {
  const g = await open(REPO, `heroes-test.html?play&zone=bloomland&cls=${cls}&lvl=14&new=nearAll,packHits&noarrival&nogiants&gear=all`, { w: 320, h: 240 }), p = g.p;
  try {
    await g.load(400); await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 60; i++) { await g.step(3, false); await p.waitForTimeout(30); }
    console.log(cls.padEnd(9), JSON.stringify(await p.evaluate(async () => {
      const I = window.I = await import('/js/game/index.js'), T = await import('three'), O = I.G.open, H = I.heroModel, st = I.st, P = I.player.position, R = { body: H.modelKey, weapon: H.weaponId }; window.__draw = false; let foe = null, shots = 0;
      { const was = O.game.engine.cast; O.game.engine.cast = (...a) => { if (a[0].basic) shots++; return was(...a); }; }
      const bone = n => H.body.getObjectByName('mixamorig' + n), D = 180 / Math.PI, bend = { side: 0, fold: 0 }, feet = [9, -9];
      const wrist = s => { const h = bone(s + 'Hand'), i = bone(s + 'HandIndex1').position, k = bone(s + 'HandPinky1').position, A = i.clone().add(k).normalize(), L = i.clone().sub(k); L.addScaledVector(A, -L.dot(A)).normalize(); const F = h.getWorldPosition(new T.Vector3()).sub(bone(s + 'ForeArm').getWorldPosition(new T.Vector3())).normalize().applyQuaternion(h.getWorldQuaternion(new T.Quaternion()).invert()); bend.side = Math.max(bend.side, Math.abs(Math.atan2(F.dot(L), F.dot(A)) * D)); bend.fold = Math.max(bend.fold, Math.abs(Math.asin(Math.max(-1, Math.min(1, F.dot(L.clone().cross(A)))))) * D); };
      const go = (n, watch, near) => { for (let i = 0; i < n; i++) { st.hp = st.maxHp; st.invuln = 9; for (const e of I.enemies) if (e !== foe) e.g.position.set(400, 0, 400); if (foe && near) { foe.g.position.set(P.x + Math.sin(yaw) * near, 0, P.z + Math.cos(yaw) * near); foe.hp = Math.max(foe.hp, 1); } __pump(1000 / 60); if (watch) { H.body.updateMatrixWorld(true); wrist('Right'); wrist('Left'); const y = Math.min(...['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'].map(n => bone(n).getWorldPosition(new T.Vector3()).y)); feet[0] = Math.min(feet[0], y); feet[1] = Math.max(feet[1], y); } } }, yaw = I.player.rotation.y;
      go(40); foe = I.enemies.find(e => !e.dead && !e.lab && !e.def?.boss && !e.peace); if (!foe) return { ...R, foe: 'none' }; foe.maxHp = foe.hp = 1e7; foe.stun = 99; const far = O.game.basicAttack().bolt ? 5 : 1.8;
      go(20, false, far); let hp = foe.hp; O.fight.press(); go(60 * 6, true, far); O.fight.release(); go(60, false, far); R.perSecond = +((hp - foe.hp) / st.dmg / (st.basicMul || 1) / 6 / (1 + (st.as || 0))).toFixed(2); R.shots = shots; R.wrists = `${Math.round(bend.side)} side, ${Math.round(bend.fold)} fold`; R.feetCm = feet.map(v => Math.round(v * 100)).join('..');
      hp = foe.hp; O.jump.press(); go(10); R.air = O.jump.air; O.fight.press(); go(4); O.fight.release(); go(80, false, far); R.airHit = hp > foe.hp; R.landed = !O.jump.air;
      const x = P.x, z = P.z; I.cast('S', new T.Vector3(P.x + 4, 0, P.z)); go(30); R.dodge = +Math.hypot(P.x - x, P.z - z).toFixed(1); go(60);
      for (const k of ['Q', 'W', 'E', 'R']) { st.cd[k] = 0; hp = foe.hp; const at = O.fight.spot(I.G.kit[k]).clone(); I.cast(k, at); go(110, false, far); R[k] = (st.cd[k] > 0 ? 'used' : 'NOT used') + (foe.hp < hp ? ', hits' : ''); }
      return R;
    })));
  } catch (e) { console.log(cls, 'FAIL', e.message.slice(0, 500)); }
  console.log('          errors:', [...new Set(g.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 4).join('\n') || 'none'); await g.close();
}
