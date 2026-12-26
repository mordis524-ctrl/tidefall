// WHICH SIDE OF THE BLADE LEADS, how fast the tip moves, and how deep the weapon goes into the ground (Dec 26). Only measures, changes nothing.
//   node tools/heroes/edge-check.mjs Hook idle run combo Q W E        (TRUE=1 in front: with the switch trueHold; MORE=oneHand,animeSwing: with others; tools/lead/setup.sh first; gear names with a space: Second%20Pulse)
// The angle: 0 = the +x side of the model leads (on Hook that is the sharp side), 90 = the flat, 180 = the back. Other weapons: look first which side is sharp.
const ROOT = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');

const { open } = await import('../speed/harness.mjs');
const gear = process.argv[2], moves = process.argv.slice(3);
const g = await open(ROOT, `?play&zone=bloomland&lvl=14&noarrival&nogiants&new=openCamera,nearWarrior${process.env.TRUE ? ',trueHold' : ''}${process.env.MORE ? ',' + process.env.MORE : ''}&gear=${gear}`, { w: 460, h: 320 }), p = g.p;
try {
  await g.load(400); await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 40; i++) { await g.step(3, false); await p.waitForTimeout(30); }
  await p.evaluate(async () => { window.I = await import('/js/game/index.js'); window.T = await import('three'); window.GY = (await import('/js/world.js')).groundY; });
  for (const name of moves) {
    await p.keyboard.up('w'); if (name === 'run') await p.keyboard.down('w');
    const r = await p.evaluate(async ([name]) => {
      const pl = I.player, st = I.st, O = I.G.open; O.fight.release(); st.hp = st.maxHp; st.invuln = 99; for (const k in st.cd) st.cd[k] = 0; st.spin = 0; window.__draw = false;
      const far = () => { for (const e of I.enemies) { e.g.visible = false; e.g.position.set(400, 0, 400); } };
      for (let i = 0; i < 75; i++) { far(); __pump(1000 / 60); }
      const body = I.heroModel.body, bone = n => body.getObjectByName('mixamorig' + n), piv = bone('RightHand').children.find(c => c.userData.weapon && c.children.length); let mesh = null; piv.traverse(o => { if (o.isMesh && !o.userData.ol && !mesh) mesh = o; });
      const pts = []; piv.traverse(o => { if (o.isMesh && !o.userData.ol) { const at = o.geometry.attributes.position; for (let i = 0; i < at.count; i += Math.max(1, at.count >> 9)) pts.push([o, new T.Vector3().fromBufferAttribute(at, i)]); } });
      const secs = { combo: 1.75, Q: .9, W: 2.6, E: 1.1, idle: .5, run: 1.2 }[name] || 1;
      if (/^[QWER]$/.test(name)) { const a = pl.rotation.y; I.landAbility(name, I.G.kit[name], pl.position.clone().add(new T.Vector3(Math.sin(a) * 3, 0, Math.cos(a) * 3)), a); } else if (name === 'combo') O.fight.press();
      let was = null; const out = []; let low = 9, lowT = 0, under = 0, n = 0; const hits = []; let prev = null;
      for (let t = 0; t < secs; t += 1 / 60) {
        far(); __pump(1000 / 60); body.updateWorldMatrix(true, true); n++;
        let l = 9; const v = new T.Vector3(); for (const [o, q] of pts) { v.copy(q).applyMatrix4(o.matrixWorld); l = Math.min(l, v.y - (O.ground(v.x, v.z) - (O.lift.heroY - pl.position.y))); } if (l < low) { low = l; lowT = t; } if (l < -.02) under++;
        const m = mesh.matrixWorld, tip = new T.Vector3(0, .25, 0).applyMatrix4(m), ax = new T.Vector3(0, 1, 0).transformDirection(m), ex = new T.Vector3(1, 0, 0).transformDirection(m), ez = new T.Vector3(0, 0, 1).transformDirection(m); const rel = tip.clone().sub(pl.position);
        if (was) { const d = rel.clone().sub(was); d.addScaledVector(ax, -d.dot(ax)); const sp = d.length() * 60; if (sp > 6) out.push([+t.toFixed(2), +sp.toFixed(0), Math.round(Math.atan2(d.dot(ez), d.dot(ex)) * 180 / Math.PI)]); } was = rel;
      }
      return { weapon: I.heroModel.weaponId, haste: 1 + (st.as ?? st.gb.as ?? 0), name: st.eq.weapon?.name, lowCm: Math.round(low * 100), at: +lowT.toFixed(2), underPct: Math.round(under / n * 100), out };
    }, [name]).catch(e => ({ err: e.message.slice(0, 200) }));
    const { out, ...rest } = r; console.log(name, JSON.stringify(rest)); if (/combo|Q|W/.test(name)) console.log('   t,speed,angle(0=sharp side +x leads, 180=back leads):', (out || []).map(o => o.join('/')).join('  '));
  }
} catch (e) { console.log('FAIL', e.message); }
console.log('errors:', [...new Set(g.errs)].slice(0, 3).join('|') || 'none'); await g.close();
