// Changing weapons in the Bag: is anything of the last one left standing in the world, and what is built too late?
//   node tools/speed/swaps.mjs ['<link>'] [how many weapons]      THREE_DIR=<node_modules/three>
// Puts on every weapon of the test Bag like a player, closes the Bag, runs, hits and dodges with it. Must say: left standing 0, built too late 0.
process.env.THREE_DIR ??= '/home/claude/cdn/node_modules/three';
import { open } from './harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(process.env.REPO || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')), link = process.argv[2] || '?play&zone=bloomland&lvl=14&new=nearAll,packHits,lowBlade,stillWater&noarrival&gear=all', most = +(process.argv[3] || 16);
const init = () => { const P = WebGL2RenderingContext.prototype, L = P.linkProgram; window.__links = 0; P.linkProgram = function (...a) { __links++; return L.apply(this, a); }; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) P[k] = () => {}; };          // nothing is painted, the programs are still asked for: ten times as fast
const G = await open(REPO, link, { w: 256, h: 144, init }), p = G.p, ev = (f, a) => p.evaluate(f, a); await G.load(600);
await ev(async () => { const I = window.I = await import('/js/game/index.js'), R = C.renderer; I.st.invuln = 1e9; window.__late = []; window.__at = 'first pictures';
  const o = R.renderBufferDirect; R.renderBufferDirect = function (cam, sc, geo, mat, obj, grp) { const n = __links; o.call(R, cam, sc, geo, mat, obj, grp); if (__links === n) return; let nm = ''; for (let q = obj; q?.parent; q = q.parent) nm = (q.name || q.type) + '/' + nm;
    const K = R.info.programs.at(-1).cacheKey.split(','), near = R.info.programs.slice(0, -1).map(q => q.cacheKey.split(',')).filter(q => q.length === K.length).map(q => [q.reduce((n, v, i) => n + (v !== K[i]), 0), q]).sort((a, b) => a[0] - b[0])[0];
    __late.push([__at, mat.type + (mat.transparent ? ' see' : '') + (mat.map ? ' map' : '') + (obj.isSkinnedMesh ? ' skin' : '') + (obj.isInstancedMesh ? ' inst' : '') + (cam === C.camera ? '' : ' cam:' + cam.type) + ' ' + nm.slice(-90), near ? near[1].map((v, i) => v !== K[i] ? `#${i} ${String(v).slice(-30)}>${String(K[i]).slice(-30)}` : '').filter(Boolean).slice(0, 4).join(' ; ') : 'own code']); };
  // copies of the hero that stand in the world without a dodge going on
  window.__left = () => C.scene.children.filter(o => o.visible && o.userData.painted && o.userData.ol && o.isMesh).map(o => { const v = new C.scene.position.constructor().setFromMatrixPosition(o.matrix); return [v.x.toFixed(1), v.z.toFixed(1)].join(); }); });
const step = async (n, d = 3) => { for (let i = 0; i < n; i += d) { if (d > 1) await G.step(d - 1, false); await G.step(1, true); } };
await step(60, 3); const names = await ev(() => [I.st.eq.weapon, ...I.st.inv].map(i => i?.name).filter((n, i, a) => n && a.indexOf(n) === i)); let left = 0;
for (const name of names.slice(0, most)) {
  await ev(n => { __at = n + ', in the Bag'; I.toggleInv(true); }, name); await step(6, 1);
  const put = await ev(n => { if (I.st.eq.weapon?.name === n) return n; const all = [...document.querySelectorAll('#bag .slot')], b = all.find(x => (x.getAttribute('aria-label') || x.title || '').startsWith(n)) || all[I.st.inv.findIndex(x => x?.name === n)]; b?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); return I.st.eq.weapon?.name; }, name);
  for (let i = 0; i < 100 && !await ev(() => I.heroModel.body.getObjectByName('gripAdj')?.children.length > 0); i++) { await G.step(1, true); await p.waitForTimeout(30); }
  await step(10, 1); await ev(n => { I.toggleInv(false); __at = n + ', in play'; }, name); await step(12, 1); const L = await ev(() => __left()); left += L.length;
  await ev(() => { globalThis.tfOpen?.body?.swing('light1', .42); }); await step(24, 2);
  await ev(() => { __at += ', dodge'; I.st.cd.S = 0; try { I.cast('S', I.player.position.clone().add({ x: 0, y: 0, z: 3 })); } catch (e) { /* not here */ } }); await step(40, 2); const M = await ev(() => __left()); left += M.length;
  console.log(name.padEnd(18), put === name ? '' : 'NOT WORN, ' + put, '| left after the Bag', L.length, L[0] || '', '| after a dodge', M.length, '| late so far', await ev(() => __late.length));
}
const late = await ev(() => __late), by = new Map(); for (const [a, w, d] of late) { const s = w + ' | ' + d; if (!by.has(s)) by.set(s, []); by.get(s).push(a); }
console.log('\nleft standing', left, ' built too late', late.length); for (const [k, v] of by) console.log(' ', v.length, k.slice(0, 330), '<<', [...new Set(v)].slice(0, 3).join('; '));
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 5).join('\n').slice(0, 800) || 'no errors'); await G.close(); process.exitCode = left || late.length ? 1 : 0;
