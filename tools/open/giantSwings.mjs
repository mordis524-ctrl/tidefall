// SWINGS: the plain blows of Halfstorm's two bosses, in the real game.  node tools/open/giantSwings.mjs <folder> [more switches]
// What comes when, how much each blow takes · is the claw or are the antlers really where the paint says, the moment it lands · walking out of it, dodging it, standing far away · his second half
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/swings'; fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, `?play&zone=newBellwake&lvl=10&new=nearAll,packHits,lowBlade,newBellwake,mistraluneNear,nolan,swordHold,giantSwings${process.argv[3] ? ',' + process.argv[3] : ''}&noarrival`, { w: 1280, h: 720 }), p = G.p; await G.load(400);
const go = async (x, z, yaw) => { await p.evaluate(([x, z, y]) => { tfLand.go(x, z, false); tfOpen.rig.look(y, 6); tfOpen.rig.reset(); }, [x, z, yaw]); for (let i = 0; i < 90; i++) { await G.step(2, false); if (await p.evaluate(() => tfLand.covered())) break; await p.waitForTimeout(40); } };
await p.evaluate(async () => {
  const { damageEnemy } = await import('/js/game/index.js'), T = await import('three');
  window.find = id => tfLand.giants.brains().find(q => q.spec.id === id); window.hit = (id, n) => damageEnemy(find(id).e, n);
  window.one = (id, stay) => {      // one picture: what is he doing, was the hero hurt. stay = how far from him, and on which side of him (degrees), the hero stands; null = leave him alone
    const q = find(id), e = q.e, s = tfLand.st, P = tfLand.player.position, b = e.g.position; if (stay && Math.hypot(P.x - b.x, P.z - b.z) < stay[0] - 1) { const a = (stay[1] || 0) * Math.PI / 180; P.x = b.x + Math.sin(a) * stay[0]; P.z = b.z + Math.cos(a) * stay[0]; }
    const lost = Math.round(s.maxHp - s.hp); s.hp = s.maxHp; const v = new T.Vector3(), bone = n => { const o = e.mdl?.body.getObjectByName(n); if (!o) return null; o.getWorldPosition(v); return [v.x - b.x, v.y - b.y, v.z - b.z]; }, near = {};
    const f = e.face ?? 0; for (const n of ['moon', 'head', 'handR', 'handL']) { const w = bone(n); if (w) near[n] = { front: +(w[0] * Math.sin(f) + w[2] * Math.cos(f)).toFixed(1), side: +(w[0] * Math.cos(f) - w[2] * Math.sin(f)).toFixed(1), up: +w[1].toFixed(1) }; }
    return { move: e.cue?.move || '', cue: e.cue ? (e.cue.n ??= window.__n = (window.__n || 0) + 1) : 0, lost, d: +Math.hypot(P.x - b.x, P.z - b.z).toFixed(1), off: +((Math.atan2(Math.sin(e.g.rotation.y - f), Math.cos(e.g.rotation.y - f))) * 57.3).toFixed(0), near, st: q.brain.state(), fury: q.brain.fury(), ahead: +((Math.atan2(P.x - b.x, P.z - b.z) - f) * 57.3).toFixed(0) };
  };
});
const DT = 1 / 30, shot = async n => { await G.step(1, true); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 86 }); };
async function watch(id, seconds, stay, pics, each) {
  const log = []; let cue = 0, t = 0, since = 0, now = null; const taken = {};
  while (t < seconds) { await G.step(1, false); t += DT; const o = await p.evaluate(([i, s]) => one(i, s), [id, each ? null : stay]); since += DT;
    if (o.cue !== cue && o.move) { cue = o.cue; since = 0; now = { at: +t.toFixed(1), move: o.move, d: o.d, lost: [] }; log.push(now); }
    if (o.lost && now) now.lost.push([+since.toFixed(2), o.lost]); if (each) await p.evaluate(each, [id, since, o.move]);
    for (const [move, when, name] of pics || []) if (o.move === move && !taken[name] && since >= when) { taken[name] = 1; await shot(id + '-' + name); t += DT; since += DT; console.log('   ', name, JSON.stringify({ since: +since.toFixed(2), off: o.off, ...o.near })); } }
  return log.map(l => `${l.at}s ${l.move}${l.lost.length ? ' -' + l.lost.map(x => x[1] + '@' + x[0]).join(' -') : ''}`).join(' | ');
}
for (const [id, first, back, w, a, near] of [['brasscap', 'Claw', 'Claw back', .85, .62, 3.4], ['mistralune', 'Antlers', 'Antlers back', 1.3, 1.05, 5.8]]) {
  const at = await p.evaluate(async id => (await import('/js/data/land/newvale/giants.js')).HALFSTORM_GIANTS.find(g => g.id === id).at, id); await go(at[0], at[1] + 15, 180); await G.step(30, false);
  const b = await p.evaluate(id => { const q = find(id).e.g.position; return [q.x, q.z]; }, id); await go(b[0], b[1] + near, 180); await p.evaluate(id => hit(id, 20), id);
  console.log('==', id); console.log(' beside him, standing still:', await watch(id, 34, [near, 0], [[first, w * .55, 'warn'], [first, w - .03, 'lands'], [first, w + .22, 'after'], [back, .9 * w, 'back']]));
  // the second half first, while he is still at home: down to 48%
  const half = await p.evaluate(id => { const e = find(id).e; for (let i = 0; i < 60 && e.hp > e.max * .49; i++) hit(id, Math.max(1, (e.hp - e.max * .48) * .5)); return +(e.hp / e.max).toFixed(2); }, id); console.log(' second half (', half, '), standing still:', await watch(id, 34, [near, 0], [[first, w - .03, 'fury']]));
  await p.evaluate(([id, at]) => { const q = find(id).e.g.position, P = tfLand.player.position, a = Math.atan2(at[0] - q.x, at[1] - q.z); P.x = q.x + Math.sin(a) * 6; P.z = q.z + Math.cos(a) * 6; }, [id, id === 'brasscap' ? at : b]);
  const steps = ([id, since, move]) => { const q = find(id).e.g.position, P = tfLand.player.position, claw = /^(Claw|Antlers)/.test(move), want = claw ? (id === 'brasscap' ? 5.6 : 10.2) : id === 'brasscap' ? 3.4 : 5.8, x = P.x - q.x, z = P.z - q.z, d = Math.hypot(x, z) || 1, step = Math.min(6 / 30, Math.abs(want - d)) * Math.sign(want - d); if (!claw || since > .3) { P.x += x / d * step; P.z += z / d * step; } };
  console.log(' sees the paint for .3 s, then walks out:', await watch(id, 16, null, null, steps));
  await p.evaluate(([id, at]) => { const q = find(id).e.g.position, P = tfLand.player.position, a = Math.atan2(at[0] - q.x, at[1] - q.z); P.x = q.x + Math.sin(a) * 12; P.z = q.z + Math.cos(a) * 12; }, [id, id === 'brasscap' ? at : b]);
  console.log(' somebody who always stays 12 m away:', await watch(id, 9, null, null, ([id]) => { const q = find(id).e.g.position, P = tfLand.player.position, x = P.x - q.x, z = P.z - q.z, d = Math.hypot(x, z) || 1; if (d < 12) { const a = Math.atan2(x, z) + .02; P.x = q.x + Math.sin(a) * 12; P.z = q.z + Math.cos(a) * 12; } }));
  await p.evaluate(id => hit(id, 1e7), id); await G.step(260, false);
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 8).join('\n') || 'no errors'); await G.close();
