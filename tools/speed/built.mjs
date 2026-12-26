// What does the normal game still build in the middle of play (the hiccup "building new effects" of the FPS meter)?
//   node tools/speed/built.mjs '?play&zone=applebellGreen' ['?play&zone=bellwake&new=openCamera' ...]      THREE_DIR=<node_modules/three>   MBS=6 = files over a line of 6 MB a second
// Walks all over the land, opens the windows, fights, uses every key, and names every program that was not ready after the loading screen. Must say 0.
import { open } from './harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url'; import { WALKS } from './walks.mjs';
const REPO = path.resolve(process.env.REPO || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')), links = process.argv.slice(2); let bad = 0;
const init = () => { const P = WebGL2RenderingContext.prototype, L = P.linkProgram; window.__links = 0; window.__late = []; window.__at = 'loading'; P.linkProgram = function (...a) { __links++; if (window.__play && !window.__in) __late.push([__at, 'outside a drawing', new Error().stack.split('\n').slice(2, 7).join(' < ').replace(/http:..localhost:\d+/g, ''), '']); return L.apply(this, a); }; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) P[k] = () => {}; };
for (const q of links) {
  const zone = new URLSearchParams(q).get('zone') || 'drownedKeep', G = await open(REPO, q, { w: 320, h: 180, init, seed: +(process.env.SEED || 1), mbs: +(process.env.MBS || 0) }), p = G.p, ev = (f, a) => p.evaluate(f, a);
  await G.load(400); const step = async (n, d = 3) => { for (let i = 0; i < n; i += d) { await G.step(d - 1, false); await G.step(1, true); } }, at = s => ev(s => { __at = s; }, s);
  await ev(async () => { const I = window.I = await import('/js/game/index.js'), R = C.renderer; I.G.godMode = true; I.st.invuln = 1e9; window.__play = true;
    const o = R.renderBufferDirect; R.renderBufferDirect = function (cam, sc, geo, mat, obj, grp) { const L = R.info.programs, n = __links; window.__in = true; o.call(R, cam, sc, geo, mat, obj, grp); window.__in = false; if (__links === n) return; let nm = ''; for (let q = obj; q && q.parent; q = q.parent) nm = (q.name || q.userData.part || q.userData.modelKey || q.type) + '/' + nm;
      const K = L.at(-1).cacheKey.split(','), near = L.slice(0, -1).map(q => q.cacheKey.split(',')).filter(q => q.length === K.length).map(q => [q.reduce((n, v, i) => n + (v !== K[i] ? 1 : 0), 0), q]).sort((a, b) => a[0] - b[0])[0];
      __late.push([__at, mat.type + (mat.transparent ? ' see' : '') + (mat.map ? ' map' : '') + (obj.isInstancedMesh ? ' inst' : '') + (obj.isSkinnedMesh ? ' skin' : '') + (cam === C.camera ? '' : ' cam:' + cam.type) + ' ' + nm.slice(-110), String(L.at(-1)?.name), near ? 'differs in ' + near[1].map((v, i) => v !== K[i] ? `#${i}: ${String(v).slice(-60)} -> ${String(K[i]).slice(-60)}` : '').filter(Boolean).slice(0, 4).join(' ; ') : (mat.fragmentShader || '').replace(/\s+/g, ' ').slice(-160)]); }; });
  const ready = await ev(() => __links); await at('first pictures'); await step(60, 2);
  // where to: the walk of tools/speed/walks.mjs, or a net of points over the land
  const spots = WALKS[zone]?.map(([l, x, z, w]) => [l, x, z, w]) || await ev(async () => { const W = await import('/js/world.js'), S = W.ZONE.size || 40, out = [], d = Math.max(9, S / 4); for (let z = S; z >= -S; z -= d) for (let x = -S; x <= S; x += d) if (W.walkable(x, z)) out.push([Math.round(x) + ',' + Math.round(z), x, z]); return out; });
  if (await ev(() => document.querySelector('#inv') && !!I.toggleInv)) { await at('the Bag'); await ev(() => I.toggleInv(true)); await step(20, 1); for (const t of ['skills', 'souls', 'pets', 'looks', 'minions', 'bag']) { await at('Bag, ' + t); await ev(t => { const b = document.querySelector(`#inv [data-tab="${t}"], #inv [data-hub="${t}"]`); b?.click(); }, t); await step(8, 1); } await at('the Bag closes'); await ev(() => I.toggleInv(false)); await step(10, 1); }
  for (const [label, x, z, what] of spots) {
    await at('walk to ' + label); await ev(([x, z]) => { const p = I.player.position; window.__from = [p.x, p.z, x, z]; }, [x, z]);
    for (let i = 1; i <= 12; i++) { await ev(k => { const [a, b, x, z] = __from; I.player.position.x = a + (x - a) * k; I.player.position.z = b + (z - b) * k; I.st.hp = I.st.maxHp; }, i / 12); await step(9); await p.waitForTimeout(30); }
    await at((what === 'fight' ? 'fight at ' : 'keys at ') + label);
    for (let r = 0; r < (what === 'fight' ? 10 : 5); r++) { await ev(r => { const near = I.enemies.filter(e => !e.dead && !e.calm && e.g.position.distanceTo(I.player.position) < 20)[0], k = 'QWERS'[r % 5]; I.st.cd[k] = 0; I.st.mp = 999; I.st.hp = I.st.maxHp; try { I.cast(k, near ? near.g.position.clone() : I.player.position.clone().add({ x: 2, y: 0, z: 2 })); } catch (e) { /* not here */ } if (near && r > 3) { if (near.elite) near.elite.shield = 0; I.damageEnemy(near, near.hp + 99); } }, r); await step(18); }
  }
  const L = await ev(() => __late), by = new Map(); for (const [a, w, n, k] of L) { const s = w + ' | ' + n + ' | ' + k; if (!by.has(s)) by.set(s, []); by.get(s).push(a); }
  console.log('\n== ' + q + '   ready after loading: ' + ready + ', built too late: ' + L.length); bad += L.length;
  for (const [k, v] of by) console.log('  ', v.length, k.slice(0, 420), '<<', [...new Set(v)].slice(0, 3).join('; '));
  console.log('  ', [...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 4).join('\n   ').slice(0, 700) || 'no errors'); await G.close();
}
process.exitCode = bad ? 1 : 0;
