// HOW FAR HIS WRISTS, ELBOWS AND KNEES BEND in every move of the new Warrior, smallest..largest in degrees (Dec 26). Only measures, changes nothing.
//   node tools/heroes/joint-check.mjs Hook idle run combo Q W E       (TRUE=1 in front: with the switch trueHold; MORE=oneHand,animeSwing: with others; tools/lead/setup.sh first)
// Wrists count from the model's own rest pose, elbows and knees from straight. A real wrist: sideways about 20 to the thumb and 30 to the little finger, fold about 60.
const ROOT = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');

const { open } = await import('../speed/harness.mjs');
const gear = process.argv[2], moves = process.argv.slice(3);
const g = await open(ROOT, `?play&zone=bloomland&lvl=14&noarrival&nogiants&new=openCamera,nearWarrior${process.env.TRUE ? ',trueHold' : ''}${process.env.MORE ? ',' + process.env.MORE : ''}&gear=${gear}`, { w: 460, h: 320 }), p = g.p;
try {
  await g.load(400); await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 40; i++) { await g.step(3, false); await p.waitForTimeout(30); }
  await p.evaluate(async () => { window.I = await import('/js/game/index.js'); window.T = await import('three'); });
  for (const name of moves) {
    await p.keyboard.up('w'); if (name === 'run') await p.keyboard.down('w');
    const r = await p.evaluate(async ([name]) => {
      const pl = I.player, st = I.st, O = I.G.open; O.fight.release(); st.hp = st.maxHp; st.invuln = 99; for (const k in st.cd) st.cd[k] = 0; st.spin = 0; window.__draw = false;
      const far = () => { for (const e of I.enemies) { e.g.visible = false; e.g.position.set(400, 0, 400); } }; for (let i = 0; i < 75; i++) { far(); __pump(1000 / 60); }
      const body = I.heroModel.body, D = 180 / Math.PI; let sk = null; body.traverse(o => { if (o.isSkinnedMesh && !sk && o.skeleton.bones.some(b => /RightHand$/.test(b.name))) sk = o.skeleton; });
      const B = n => sk.bones.find(b => b.name === 'mixamorig' + n), pos = (n, bind) => { const b = B(n); if (!b) return null; if (bind) { const m = sk.boneInverses[sk.bones.indexOf(b)].clone().invert(); return new T.Vector3().setFromMatrixPosition(m); } return b.getWorldPosition(new T.Vector3()); };
      const ang = (a, b, c) => 180 - a.clone().sub(b).angleTo(c.clone().sub(b)) * D;
      const read = bind => { const o = {}; for (const s of ['Right', 'Left']) { const P = n => pos(s + n, bind), e = P('ForeArm'), h = P('Hand'), i = P('HandIndex1'), k = P('HandPinky1'), sh = P('Arm'); if (i && k) { const mid = i.clone().add(k).multiplyScalar(.5), H = mid.sub(h).normalize(), F = h.clone().sub(e).normalize(), L = i.clone().sub(k); L.addScaledVector(H, -L.dot(H)).normalize(); const N = new T.Vector3().crossVectors(H, L); o[s + ' wrist sideways'] = Math.atan2(F.dot(L), F.dot(H)) * D; o[s + ' wrist fold'] = Math.atan2(F.dot(N), F.dot(H)) * D; } o[s + ' elbow'] = ang(sh, e, h); o[s + ' knee'] = ang(P('UpLeg'), P('Leg'), P('Foot')); } return o; };
      const zero = read(true), lo = {}, hi = {}, secs = { combo: 1.75, Q: .9, W: 2.6, E: 1.1, idle: .5, run: 1.2 }[name];
      if (/^[QWER]$/.test(name)) { const a = pl.rotation.y; I.landAbility(name, I.G.kit[name], pl.position.clone().add(new T.Vector3(Math.sin(a) * 3, 0, Math.cos(a) * 3)), a); } else if (name === 'combo') O.fight.press();
      for (let t = 0; t < secs; t += 1 / 60) { far(); __pump(1000 / 60); body.updateWorldMatrix(true, true); const m = read(false); for (const k in m) { const v = /wrist/.test(k) ? m[k] - zero[k] : m[k]; if (!(lo[k] <= v)) lo[k] = v; if (!(hi[k] >= v)) hi[k] = v; } }
      return Object.keys(lo).map(k => `${k} ${lo[k].toFixed(0)}..${hi[k].toFixed(0)}`).join(' | ');
    }, [name]).catch(e => e.message.slice(0, 200)); console.log(name, r);
  }
} catch (e) { console.log('FAIL', e.message); } await g.close();
