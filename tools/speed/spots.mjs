// WHERE THE TIME GOES: stands at places of a zone and lists what one picture costs, biggest first.
//   node tools/speed/spots.mjs <repo> '?demo&zone=bellwake&travel=demo1' '0,62;0,0' [--top 14] [--hero '{"lvl":3}'] [--pic folder/prefix]
// Kinds: S shadow, O ink outline, M the picture itself. draw = median time of a painted frame (no graphics card: only for comparing).
import { open } from './harness.mjs';
const a = process.argv, arg = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, [, , dir, q, spots] = a;
const hero = { id: 'demo1', name: 'Robin', cls: 'warrior', zone: 'bellwake', created: 1, played: 1, titles: {}, ...JSON.parse(arg('hero', '{}')) };
const init = `if(!localStorage.getItem('__made')){localStorage.setItem('__made','1');for(const k of ['tf_save_v1','tf_demo_v1'])localStorage.setItem(k,${JSON.stringify(JSON.stringify({ version: 1, last: 'demo1', heroes: { demo1: hero } }))});}`;
const g = await open(dir, q, { w: 1280, h: 720, init });
try { await g.load(300);
  for (const [n, s] of spots.split(';').entries()) { const [x, z] = s.split(',').map(Number);
    for (let k = 0; k < 6; k++) { await g.p.evaluate(async ([x, z]) => { const I = await import('/js/game/index.js'), p = I.player.position; I.G.godMode = true; C.camera.position.x += x - p.x; C.camera.position.z += z - p.z; p.set(x, p.y, z); I.G.moving = false; I.st.target = null; __draw = false; for (let i = 0; i < 20; i++) { I.st.hp = I.st.maxHp; __pump(); } }, [x, z]); await g.p.waitForTimeout(250); }
    const r = await g.p.evaluate(() => { const m = {}, R = C.renderer, o = R.renderBufferDirect, sum = {}; __draw = true; __pump();
      R.renderBufferDirect = function (cam, sc, geo, mat, obj, grp) { const t0 = R.info.render.triangles; o.call(R, cam, sc, geo, mat, obj, grp); const t = R.info.render.triangles - t0; let nm = '', k = 0; for (let p = obj; p && p !== C.scene && k++ < 5; p = p.parent) nm = (p.name || p.userData.part || p.userData.modelKey || p.type) + '/' + nm;
        const kind = mat.isMeshDepthMaterial || mat.isMeshDistanceMaterial ? 'S' : obj.userData.ol ? 'O' : 'M', e = m[kind + ' ' + nm + (obj.isInstancedMesh ? ' x' + (obj.userData.total || obj.count) : '') + ' ' + geo.type] ??= [0, 0]; e[0] += t; e[1]++; (sum[kind] ??= [0, 0])[0] += t; sum[kind][1]++; };
      R.info.reset(); __pump(); R.renderBufferDirect = o; const calls = R.info.render.calls, tris = R.info.render.triangles, gl = R.getContext(), px = new Uint8Array(4), T = [];
      for (let i = 0; i < 7; i++) { const t = __real(); __pump(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(__real() - t); }
      let lamps = 0; C.scene.traverseVisible(l => { if (l.isPointLight && l.layers.test(C.camera.layers)) lamps++; });
      return { calls, tris, sum, lamps, draw: +T.sort((a, b) => a - b)[3].toFixed(0), list: Object.entries(m).sort((a, b) => b[1][0] - a[1][0]) }; });
    console.log(`@ ${x},${z}: ${r.calls} drawings, ${(r.tris / 1000).toFixed(0)}k triangles, ${r.lamps} lamps, ${r.draw} ms`, JSON.stringify(r.sum));
    for (const [k, v] of r.list.slice(0, +arg('top', 12))) console.log('   ', String(v[1]).padStart(4), (v[0] / 1000).toFixed(1).padStart(7) + 'k', k.slice(0, 120));
    if (arg('pic')) await g.p.screenshot({ path: arg('pic') + n + '.jpg', type: 'jpeg', quality: 88 }); }
} catch (e) { console.log('FAIL', e.message.slice(0, 400)); }
const bad = [...new Set(g.errs)].filter(x => /PAGE/.test(x)); if (bad.length) console.log(bad.slice(0, 4)); await g.close();
