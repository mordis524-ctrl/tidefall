// WHAT A MOVE LOOKS LIKE IN THE REAL GAME, moments side by side, seen from behind (as the player does), from his right side and from the front.
//   node tools/heroes/move-sheet.mjs <out folder> '<params>' <move[:from:to:count]> ...        moves: idle run combo light1 light2 light3 Q W E R
//   node tools/heroes/move-sheet.mjs /tmp/m 'new=openCamera,nearWarrior&gear=Hook' idle run Q:0:.9:10 W:0:2.6:16
// Real abilities through landAbility, real game clock (60 steps a second); only the land around him is hidden. --views back,right,front,high --zoom 1 --w 230 --h 270
// Needs: bash tools/lead/setup.sh once. Prints how low the blade comes, how far the free hand moves, and page errors.
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from '../speed/harness.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); if (i < 0) return d; const v = A[i + 1]; A.splice(i, 2); return v; };
const views = opt('views', 'back,right').split(','), zoom = +opt('zoom', 1), W = +opt('w', 230), H = +opt('h', 270), lvl = opt('lvl', 14), zone = opt('zone', 'bloomland'), [out, more, ...moves] = A;
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); fs.mkdirSync(out, { recursive: true });
const g = await open(REPO, `?play&zone=${zone}&lvl=${lvl}&noarrival&nogiants&${more}`, { w: 460, h: 320 }), p = g.p;
try {
  await g.load(400); if (zone === 'bloomland') await p.evaluate(() => { tfLand.go(-10, 74); }); for (let i = 0; i < 40; i++) { await g.step(3, false); await p.waitForTimeout(30); }
  await p.evaluate(async () => {
    const I = window.I = await import('/js/game/index.js'), T = window.T = await import('three'), S = C.scene, pl = I.player; window.old = new Set(S.children.filter(o => o !== pl && !o.isLight && !o.isCamera && !o.target && !/heavySlash|dragDust/.test(o.name)));
    const floor = window.floor = new T.Mesh(new T.CircleGeometry(9, 48).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#8fa67a' })); floor.receiveShadow = true; const grid = new T.GridHelper(18, 18, '#6f8560', '#7d936c'); grid.position.y = .01; floor.add(grid);
    for (const e of I.enemies) { e.g.visible = false; e.g.position.set(400, 0, 400); }
    window.shoot = (list, W, H, zoom) => { const r = C.renderer, was = [...old].map(o => [o, o.visible]); for (const [o] of was) o.visible = false; S.add(floor); floor.position.copy(pl.position); const fog = S.fog, bg = S.background; S.fog = null; S.background = new T.Color('#cfe0ea');
      const size = r.getSize(new T.Vector2()), pr = r.getPixelRatio(), ol = C.OL_WIDTH.value, up = I.G.open?.lift?.air != null ? I.G.open.lift.air - I.G.open.lift.base : 0; r.setPixelRatio(1); r.setSize(W, H, false); C.OL_WIDTH.value = ol * .7; const urls = [], draw = window.__draw; window.__draw = true;
      const fist = I.heroModel.body.getObjectByName('mixamorigRightHand')?.getWorldPosition(new T.Vector3());
      for (const v of list) { if (/^hand|^palm|^top$/.test(v)) { const a = window.yaw0 + { hand: 235, palm: 60, top: 200 }[v] * Math.PI / 180, cam = new T.PerspectiveCamera(20, W / H, .05, 50); cam.position.set(fist.x + Math.sin(a) * 1.5, fist.y + (v === 'top' ? 1.4 : .35), fist.z + Math.cos(a) * 1.5); cam.lookAt(fist); r.setRenderTarget(null); r.render(S, cam); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(r.domElement, 0, 0); urls.push(c); continue; }
        const a = window.yaw0 + { back: 180, right: 270, front: 0, left: 90, high: 180, close: 215 }[v] * Math.PI / 180, far = (v === 'close' ? 2.6 : 5.4) / zoom, top = v === 'high' ? 4.4 : v === 'back' ? 1.9 : 1.2, cam = new T.PerspectiveCamera(32, W / H, .1, 200); cam.position.set(pl.position.x + Math.sin(a) * far, pl.position.y + top, pl.position.z + Math.cos(a) * far); cam.lookAt(pl.position.x, pl.position.y + (v === 'close' ? .9 : 1.05), pl.position.z);
        r.setRenderTarget(null); r.render(S, cam); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(r.domElement, 0, 0); urls.push(c); }
      window.__draw = draw; C.OL_WIDTH.value = ol; r.setPixelRatio(pr); r.setSize(size.x, size.y, false); S.fog = fog; S.background = bg; S.remove(floor); for (const [o, v] of was) o.visible = v; return urls; };
  });
  for (const spec of moves) {
    const [name, a = name === 'idle' ? 0 : 0, b = { idle: 6, run: .5, W: 2.6, Q: .9, E: 1.1, R: 1.4, combo: 1.9 }[name] || .55, n = 8] = spec.split(':'), from = +a, to = +b, N = +n;
    await p.evaluate(() => { const st = I.st; st.hp = st.maxHp; st.invuln = 99; for (const k in st.cd) st.cd[k] = 0; st.spin = 0; I.player.rotation.set(0, Math.PI, 0); window.yaw0 = Math.PI; }); if (name === 'run') await p.keyboard.down('w'); else await p.keyboard.up('w');
    await p.evaluate(() => { for (let i = 0; i < 75; i++) { window.__draw = false; for (const e of I.enemies) { e.g.visible = false; e.g.position.set(400, 0, 400); } __pump(1000 / 60); } window.yaw0 = I.player.rotation.y; });
    const r = await p.evaluate(async ([name, from, to, N, views, W, H, zoom]) => {
      const pl = I.player, O = I.G.open; O?.fight.release(); window.__draw = false; if (/^[QWER]$/.test(name)) { const a = pl.rotation.y; I.landAbility(name, I.G.kit[name], pl.position.clone().add(new T.Vector3(Math.sin(a) * 3, 0, Math.cos(a) * 3)), a); } else if (name === 'combo') O.fight.press(); /* the button stays down: all three, as he plays it */ else if (/^light|^air/.test(name)) O.body.swing(name, { light3: .66 }[name] || .42);
      const cells = []; let t = 0, k = 0; const body = I.heroModel.body, bone = n => body.getObjectByName('mixamorig' + n) || body.getObjectByName('mixamorig:' + n), v = new T.Vector3(), piv = bone('RightHand').children.find(c => c.userData.weapon && c.children.length), pts = []; piv?.traverse(o => { if (o.isMesh && !o.userData.ol) { const at = o.geometry.attributes.position; for (let i = 0; i < at.count; i += Math.max(1, at.count >> 8)) pts.push([o, new T.Vector3().fromBufferAttribute(at, i)]); } });
      let low = 9, trace = [];
      const look = () => { body.updateWorldMatrix(true, true); const hand = bone('RightHand').getWorldPosition(new T.Vector3()).sub(pl.position), left = bone('LeftHand').getWorldPosition(new T.Vector3()).sub(pl.position), hip = bone('Hips').getWorldPosition(new T.Vector3()).sub(pl.position); for (const [o, q] of pts) low = Math.min(low, v.copy(q).applyMatrix4(o.matrixWorld).y - pl.position.y); trace.push([t, hand.y, left.y, hip.y]); };
      for (; k < N;) { const want = from + (to - from) * (N > 1 ? k / (N - 1) : 0); while (t < want - 1e-6) { __pump(1000 / 60); t += 1 / 60; look(); } cells.push(shoot(views, W, H, zoom)); k++; }
      const c = document.createElement('canvas'); c.width = W * N; c.height = (H + 14) * views.length; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000'; x.font = '12px sans-serif';
      cells.forEach((col, i) => col.forEach((im, j) => { x.drawImage(im, i * W, j * (H + 14) + 14); x.fillText((from + (to - from) * (N > 1 ? i / (N - 1) : 0)).toFixed(2) + ' ' + views[j], i * W + 4, j * (H + 14) + 11); }));
      return { url: c.toDataURL('image/jpeg', .9), info: { weapon: I.heroModel.weaponId, body: I.heroModel.modelKey, clip: O?.body.moving, bladeLowestCm: Math.round(low * 100), hips: trace.filter((_, i) => i % 6 === 0).map(q => +q[3].toFixed(2)).join(' ') } };
    }, [name, from, to, N, views, W, H, zoom]);
    fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(r.url.split(',')[1], 'base64')); console.log(name, JSON.stringify(r.info));
  }
} catch (e) { console.log('FAIL', e.message); }
console.log('errors:', [...new Set(g.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 5).join('\n') || 'none'); await g.close();
