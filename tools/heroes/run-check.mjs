// DO THE RUNS HOLD? Every weapon a hero may carry, one stride each: how close it comes to a leg, the body, the head and the floor (cm). Then a small
// story at 60 pictures a second: stand, run, hit while running, stop, hit, run. The fastest turn of any bone and the fastest move of the hand
// in one picture, and the same with the old runs, so a jump shows up as a number.
//   node tools/heroes/run-check.mjs <repo> <class> ['more&params'] [--pair] [--lvl 12]       needs bash tools/lead/setup.sh first
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '/home/claude/work/harness.mjs';
const A = process.argv, arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, [, , dir, cls, more = ''] = A;
const g = await open(dir, `?play&zone=drownedKeep&lvl=${arg('lvl', 12)}&cls=${cls}&${more.startsWith('--') ? '' : more}`, { w: 200, h: 200 });
try {
  await g.load(300); await g.step(20, false);
  const ids = await g.p.evaluate(async pair => {
    const I = window.I = await import('/js/game/index.js'), T = window.T = await import('three'), { WEAPONS } = await import('/js/weapons.js'), { typeOf } = await import('/js/data/grips.js'), { CLASSES } = await import('/js/data/classes.js');
    window.hm = I.heroModel; const mine = CLASSES[I.G.hero.cls].weapons.map(w => w.replace('daggers', 'dagger')); window.gear = id => hm.setGear({ weapon: id, rar: 'rare', ...(pair ? { off: id, offRar: 'rare', dual: true } : {}) });
    return Object.keys(WEAPONS).filter(id => WEAPONS[id].hold !== 'off' && mine.some(t => typeOf(id).startsWith(t)));
  }, A.includes('--pair') || cls === 'rogue');
  const rows = [];
  for (const id of ids) {
    await g.p.evaluate(id => gear(id), id); for (let i = 0; i < 12; i++) { await g.p.evaluate(() => { for (let i = 0; i < 3; i++) hm.update(1 / 60, { walking: true, speed: 1, swing: 0, spin: 0 }); }); await g.p.waitForTimeout(60); }
    rows.push(await g.p.evaluate(id => {
      const V = () => new T.Vector3(), body = hm.body, bones = {}; body.traverse(o => { if (o.isBone) bones[o.name.replace(/mixamorig:?/, '')] = o; }); const held = []; body.traverse(o => { if (o.userData.weapon && o.children.length) held.push(o); });
      const P = held.map(h => { const P = []; h.traverse(o => { if (o.isMesh && !o.userData.ol && o.geometry.attributes.position) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += Math.max(1, a.count >> 9)) P.push([o, V().fromBufferAttribute(a, i)]); } }); return P; });
      const seg = (a, b, q) => { const d = b.clone().sub(a), t = Math.min(1, Math.max(0, q.clone().sub(a).dot(d) / d.lengthSq())); return a.clone().addScaledVector(d, t).distanceTo(q); }, at = n => bones[n].getWorldPosition(V()), L = [['LeftUpLeg', 'LeftLeg'], ['LeftLeg', 'LeftFoot'], ['RightUpLeg', 'RightLeg'], ['RightLeg', 'RightFoot'], ['Hips', 'Neck'], ['Neck', 'Head']], out = { leg: 9, body: 9, head: 9, floor: 9 }, y0 = I.player.position.y;
      for (let i = 0; i < 40; i++) { hm.update(1 / 60, { walking: true, speed: 1, swing: 0, spin: 0 }); body.updateMatrixWorld(true); const S = L.map(([a, b]) => [at(a), at(b)]); S[5][1].y += .16; for (const [o, v] of P.flat()) { const q = v.clone().applyMatrix4(o.matrixWorld); S.forEach(([a, b], j) => { const k = j < 4 ? 'leg' : j < 5 ? 'body' : 'head'; out[k] = Math.min(out[k], seg(a, b, q)); }); out.floor = Math.min(out.floor, q.y - y0); } }
      return [id, held.length, hm.two ? 'two' : 'one', (hm.two?.runClips?.()[0] || hm.runClip()).name, ...Object.values(out).map(v => Math.round(v * 100))];
    }, id));
  }
  console.log('weapon, held, moves, clip, leg, body, head, floor'); for (const r of rows) console.log(r.join('  '));
  await g.p.evaluate(id => gear(id), ids[0]); await g.p.waitForTimeout(500);
  console.log(JSON.stringify(await g.p.evaluate(() => {
    const body = hm.body, all = []; body.traverse(o => { if (o.isBone && !/Hand.+\d|End/.test(o.name)) all.push(o); }); const hand = all.find(o => o.name.endsWith('RightHand')), hips = all.find(o => o.name.endsWith('Hips')), res = {};
    const part = (name, sec, f) => { let worst = [0, ''], fast = 0, last = null, q = null, hy = null, drop = 0; for (let t = 0; t < sec; t += 1 / 60) { hm.update(1 / 60, { walking: false, speed: 1.15, swing: 0, spin: 0, ...f(t) }); body.updateMatrixWorld(true); const now = all.map(o => o.quaternion.clone()), h = I.player.worldToLocal(hand.getWorldPosition(new T.Vector3())), y = hips.getWorldPosition(new T.Vector3()).y; if (q) { now.forEach((n, i) => { const a = n.angleTo(q[i]) * 57.3; if (a > worst[0]) worst = [Math.round(a), all[i].name.replace(/mixamorig:?/, '')]; }); fast = Math.max(fast, h.distanceTo(last)); drop = Math.max(drop, Math.abs(y - hy)); } q = now; last = h; hy = y; } res[name] = { 'turn, deg': worst.join(' '), 'hand, cm': Math.round(fast * 100), 'hips, cm': +(drop * 100).toFixed(1) }; };
    part('settle', 1, () => ({})); part('stand', 2, () => ({})); part('start', .5, () => ({ walking: true })); part('run', 2, () => ({ walking: true })); part('hit in the run', .6, t => ({ walking: true, swing: Math.max(0, .25 - t) })); part('stop', .6, () => ({})); part('hit', .7, t => ({ swing: Math.max(0, .25 - t) })); part('off again', .5, () => ({ walking: true })); return res;
  }), null, 0).replace(/\},/g, '},\n '));
} catch (e) { console.log('FAIL', e.message); }
console.log('errors', [...new Set(g.errs)].filter(e => !/parameter 'color'/.test(e)).slice(0, 5).join('\n') || 'none'); await g.close();
