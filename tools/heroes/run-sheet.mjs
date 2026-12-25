// HOW A HERO RUNS, as one picture: moments of the run side by side, seen from several sides and from the game camera, with the numbers
// that matter: how far each foot slides on the ground, how close the weapons come to the legs, the body and the floor.
//   node tools/heroes/run-sheet.mjs <repo> <out.jpg> <class> ['more&params'] [--n 8] [--yaws 90,0,180,-90] [--zoom 1] [--game] [--lvl 12] [--pair]   (pair = the same weapon in the left hand too)
// Needs bash tools/lead/setup.sh first. yaws: 0 = his face, 90 = his left side. The hero is held on the spot, the clip is stepped by hand.
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '/home/claude/work/harness.mjs'; import fs from 'node:fs';
const A = process.argv, arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, [, , dir, out, cls, more = ''] = A;
const g = await open(dir, `?play&zone=drownedKeep&lvl=${arg('lvl', 12)}&cls=${cls}&${more.startsWith('--') ? '' : more}`, { w: 480, h: 480 });
try {
  await g.load(300); await g.step(40, false);
  if (A.includes('--pair')) { await g.p.evaluate(async () => { const I = await import('/js/game/index.js'), w = I.st.eq.weapon; I.st.eq.left = { ...structuredClone(w), stones: [] }; I.recalc(); }); for (let i = 0; i < 40; i++) { await g.step(2, false); await g.p.waitForTimeout(50); } }
  const told = await g.p.evaluate(async ([N, yaws, game, zoom, W, H]) => {
    window.__draw = true; const I = await import('/js/game/index.js'), T = await import('three'), hm = I.heroModel, r = C.renderer, body = hm.body, p = I.player, cells = [];
    for (const e of I.enemies) e.g.visible = false; p.rotation.y = Math.PI; const V = () => new T.Vector3();
    for (let i = 0; i < 40; i++) hm.update(1 / 60, { walking: true, speed: 1, swing: 0, spin: 0 });
    const clip = hm.two?.runClips?.()[0] || hm.runClip(), D = clip.duration; let bones = {}; body.traverse(o => { if (o.isBone) bones[o.name.replace(/mixamorig:?/, '')] = o; });
    const held = []; body.traverse(o => { if (o.userData.weapon && o.children.length) held.push(o); });
    const pts = held.map(h => { const P = []; h.traverse(o => { if (o.isMesh && !o.userData.ol) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += Math.max(1, a.count >> 9)) P.push([o, V().fromBufferAttribute(a, i)]); } }); return P; });
    const seg = (a, b, q) => { const d = b.clone().sub(a), t = Math.min(1, Math.max(0, q.clone().sub(a).dot(d) / d.lengthSq())); return a.clone().addScaledVector(d, t).distanceTo(q); };
    const LIMBS = [['LeftUpLeg', 'LeftLeg'], ['LeftLeg', 'LeftFoot'], ['RightUpLeg', 'RightLeg'], ['RightLeg', 'RightFoot'], ['Hips', 'Neck'], ['Neck', 'Head']], at = n => bones[n].getWorldPosition(V());
    const near = held.map(() => ({ leg: 9, body: 9, head: 9, floor: 9 })), feet = [], M = 48, y0 = p.position.y;
    const step = dt => hm.update(dt, { walking: true, speed: 1, swing: 0, spin: 0 });
    for (let i = 0; i < M; i++) { step(D / M); body.updateMatrixWorld(true); const L = LIMBS.map(([a, b]) => [at(a), at(b)]); L[5][1].y += .16;
      pts.forEach((P, h) => { for (const [o, v] of P) { const q = v.clone().applyMatrix4(o.matrixWorld); L.forEach(([a, b], j) => { const k = j < 4 ? 'leg' : j < 5 ? 'body' : 'head'; near[h][k] = Math.min(near[h][k], seg(a, b, q)); }); near[h].floor = Math.min(near[h].floor, q.y - y0); } });
      feet.push(['Left', 'Right'].map(s => { const t = p.worldToLocal(at(s + 'ToeBase')); return [t.y, t.z]; })); }
    // while a toe is down it should go back at the game's own speed: 6.5 m/s at a clip speed of 1.15
    const want = 6.5 / 1.15, slide = [0, 1].map(s => { const low = Math.min(...feet.map(f => f[s][0])); let v = []; for (let i = 0; i < M; i++) { const a = feet[i][s], b = feet[(i + 1) % M][s]; if (a[0] < low + .012 && b[0] < low + .012) v.push((a[1] - b[1]) / (D / M)); } return { low: +low.toFixed(3), down: +(v.length / M).toFixed(2), speed: v.length ? v.map(x => +x.toFixed(1)) : 0 }; });
    r.setPixelRatio(1); r.setSize(W, H, false); const ol = C.OL_WIDTH.value;
    for (let i = 0; i < N; i++) { const col = []; for (const y of yaws) { const a = p.rotation.y + y * Math.PI / 180, cam = new T.PerspectiveCamera(24 / zoom, W / H, 4.4, 200); cam.position.set(p.position.x + Math.sin(a) * 6, y0 + 1.3, p.position.z + Math.cos(a) * 6); cam.lookAt(p.position.x, y0 + .95, p.position.z); C.OL_WIDTH.value = ol * .6; body.updateMatrixWorld(true); r.setRenderTarget(null); r.render(C.scene, cam); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(r.domElement, 0, 0); col.push(c); }
      if (game) for (const turn of [Math.PI, Math.PI * .5, Math.PI * .22]) { const was = p.rotation.y; p.rotation.y = turn; p.updateMatrixWorld(true); const cam = C.camera.clone(); cam.aspect = W / H; cam.fov = 11; cam.lookAt(p.position.x, y0 + .8, p.position.z); cam.updateProjectionMatrix(); C.OL_WIDTH.value = ol; r.setRenderTarget(null); r.render(C.scene, cam); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(r.domElement, 0, 0); col.push(c); p.rotation.y = was; p.updateMatrixWorld(true); }
      cells.push(col); step(D / N); }
    const c = document.createElement('canvas'); c.width = W * N; c.height = H * cells[0].length; const x = c.getContext('2d'); cells.forEach((col, i) => col.forEach((k, j) => x.drawImage(k, i * W, j * H)));
    const cm = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 100)]));
    return { url: c.toDataURL('image/jpeg', .88), info: { model: hm.modelKey, weapon: hm.weaponId, two: !!hm.two, clip: clip.name, seconds: +D.toFixed(3), want: +want.toFixed(2), slide, 'closest, cm': near.map(cm) } };
  }, [+arg('n', 8), arg('yaws', '90,0,180,-90').split(',').map(Number), A.includes('--game'), +arg('zoom', 1), +arg('w', 230), +arg('h', 270)]);
  fs.writeFileSync(out, Buffer.from(told.url.split(',')[1], 'base64')); console.log(JSON.stringify(told.info));
} catch (e) { console.log('FAIL', e.message); }
console.log('errors', [...new Set(g.errs)].slice(0, 5).join('\n') || 'none'); await g.close();
