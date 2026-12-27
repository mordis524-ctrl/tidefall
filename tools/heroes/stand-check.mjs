// HOW THE WARRIOR STANDS WITH EVERY WEAPON HE CAN HOLD, in the world and in the Bag (Dec 27). Only measures, changes nothing.
//   THREE_DIR=<node_modules/three> node tools/heroes/stand-check.mjs [folder for pictures of the Bag]     NEW=<more switches>   ONLY=<part of a name>
// For each weapon: which pose, how far the blade points down and out to his right (degrees, middle of one round of the clip), how close its lowest corner comes to the ground (cm),
// the most his right wrist bends sideways and folds, how far his free hand's elbow bends, and in the Bag how much room is left to the edge of the screen (pixels at 1920 x 1080, below 0 = cut off)
import { open } from '../speed/harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), pics = process.argv[2], only = process.env.ONLY;
const g = await open(REPO, `?play&zone=bloomland&lvl=14&new=nearAll,packHits,newScreens${process.env.NEW ? ',' + process.env.NEW : ''}&noarrival&nogiants&gear=all`, { w: 1920, h: 1080 }), p = g.p;
await g.load(500); await p.evaluate(() => { window.tfLand?.go(-10, 74); }); for (let i = 0; i < 40; i++) { await g.step(3, false); await p.waitForTimeout(30); }
const list = await p.evaluate(async () => {
  window.I = await import('/js/game/index.js'); window.T = await import('three'); window.S = await import('/js/looks/stand.js'); window.WP = (await import('/js/weapons.js')).WEAPONS;
  const all = [I.st.eq.weapon, ...I.st.inv].filter(i => i?.slot === 'weapon' || i?.name), seen = new Set(); window.ALL = [];
  window.wear = it => { I.st.eq.weapon = it; I.recalc(); };
  for (const it of all) { if (seen.has(it.base || it.name)) continue; seen.add(it.base || it.name); ALL.push(it); } return ALL.map(i => i.name);
});
console.log('weapon'.padEnd(26), 'id'.padEnd(16), 'pose'.padEnd(9), 'hands down  out  tip  ground(cm)  wrist side/fold  free elbow   Bag: room(px)');
const read = n => p.evaluate(n => {
  const D = 180 / Math.PI, h = I.heroModel, body = h.body, pl = I.player, O = I.G.open; let sk = null; body.traverse(o => { if (o.isSkinnedMesh && !sk && o.skeleton.bones.some(b => /RightHand$/.test(b.name))) sk = o.skeleton; });
  const B = n => sk.bones.find(b => b.name === 'mixamorig' + n), at = (n, bind) => bind ? new T.Vector3().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(B(n))].clone().invert()) : B(n).getWorldPosition(new T.Vector3());
  const wrist = bind => { const P = n => at('Right' + n, bind), H0 = P('Hand'), H = P('HandIndex1').add(P('HandPinky1')).multiplyScalar(.5).sub(H0).normalize(), F = H0.clone().sub(P('ForeArm')).normalize(), L = P('HandIndex1').sub(P('HandPinky1')); L.addScaledVector(H, -L.dot(H)).normalize(); const N = new T.Vector3().crossVectors(H, L); return [Math.atan2(F.dot(L), F.dot(H)) * D, Math.atan2(F.dot(N), F.dot(H)) * D]; };
  const zero = wrist(true), out = { low: 9, side: 0, fold: 0, down: [], right: [], elbow: [], room: 9999 }, pv = () => B('RightHand').children.find(c => c.userData.weapon && c.children.length), draw = new T.Vector3(), far = () => { for (const e of I.enemies) { e.g.visible = false; e.g.position.set(400, 0, 400); } };
  const bag = document.getElementById('inv').classList.contains('open'); window.__draw = false;
  for (let i = 0; i < n; i++) {
    far(); __pump(50); if (i < n * .3) continue; body.updateWorldMatrix(true, true); const P = pv(); if (!P) return { none: true }; const adj = P.children[0], d = new T.Vector3(0, 1, 0).transformDirection(adj.matrixWorld), a = pl.rotation.y, f = d.x * Math.sin(a) + d.z * Math.cos(a), r = -d.x * Math.cos(a) + d.z * Math.sin(a);
    out.down.push(-Math.asin(d.y) * D); out.right.push(Math.atan2(r, f) * D); const w = wrist(false); out.side = Math.abs(w[0] - zero[0]) > Math.abs(out.side) ? w[0] - zero[0] : out.side; out.fold = Math.abs(w[1] - zero[1]) > Math.abs(out.fold) ? w[1] - zero[1] : out.fold;
    const E = at('LeftForeArm'); out.elbow.push(180 - at('LeftArm').sub(E).angleTo(at('LeftHand').sub(E)) * D);
    if (bag) { C.camera.updateMatrixWorld(true); } if (i % 6 === 0) adj.traverse(o => { const q = o.isMesh && o.visible && !o.userData.ol && !o.material?.isShaderMaterial && !o.material?.transparent && o.material?.colorWrite !== false && o.geometry.attributes.position; if (!q) return; for (let j = 0; j < q.count; j += Math.max(1, q.count >> 10)) { draw.fromBufferAttribute(q, j).applyMatrix4(o.matrixWorld); const gy = bag || !O ? body.getWorldPosition(new T.Vector3()).y : O.ground(draw.x, draw.z) - (O.lift.heroY - pl.position.y); out.low = Math.min(out.low, draw.y - gy); if (bag) { draw.project(C.camera); const x = (draw.x + 1) / 2 * innerWidth, y = (1 - draw.y) / 2 * innerHeight; out.room = Math.min(out.room, x, y, innerHeight - y); } } });
  }
  const m = a => a.sort((x, y) => x - y)[a.length >> 1]; const c = h.weaponId; return { id: c, down: m(out.down), right: m(out.right), low: out.low * 100, side: out.side, fold: out.fold, elbow: m(out.elbow), room: out.room, one: h.one, big: S.bigOne(c), two: !!h.two };
}, n);
for (let i = 0; i < list.length; i++) {
  if (only && !list[i].toLowerCase().includes(only.toLowerCase())) continue;
  await p.evaluate(i => wear(ALL[i]), i); for (let k = 0; k < 12; k++) { await g.step(2, false); await p.waitForTimeout(40); }
  const a = await read(200); await p.keyboard.press('KeyI'); await g.step(8, false); const b = await read(180);
  if (pics) { await g.step(2, true); await p.screenshot({ path: path.join(pics, String(i).padStart(2, '0') + '.png'), clip: await p.evaluate(() => { const r = document.getElementById('heroWin').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }) }); }
  await p.keyboard.press('KeyI'); await g.step(6, false); const f = v => v === undefined ? '-' : v.toFixed(0), w = r => r.none ? 'NO WEAPON' : `${f(r.down).padStart(4)} ${f(r.right).padStart(4)} ${f(r.low).padStart(4)}  ${f(r.side).padStart(4)}/${f(r.fold).padEnd(4)} ${f(r.elbow).padStart(3)}`;
  console.log(list[i].padEnd(26), (a.id || '').padEnd(16), (a.two ? 'two ' : a.big ? 'big ' : 'light').padEnd(6), a.one ? '1h' : '2h', w(a), '  | Bag', w(b), f(b.room).padStart(5));
}
const e = [...new Set(g.errs)]; console.log(e.length ? 'errors: ' + e.slice(0, 3).join(' | ') : 'no errors'); await g.close();
