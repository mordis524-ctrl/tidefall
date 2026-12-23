// PICTURES OF A BOSS, many in one page load.   node tools/atelier/boss/shoot.mjs <steps file> [--boss tollkeeper] [--lvl 3] [--q '&x=1'] [--w 1600 --h 900]
// THREE_DIR = node_modules/three (0.170). Pictures go to $BOSS_OUT (default /tmp). The steps file has one step per line:
//   js <expression>       run it in the page and print the answer      run <frames>          30 frames = 1 second, nothing drawn
//   until <expression>    run frames until it is true (900 at most)    shot <name>           draw, save <name>.jpg, print draw calls and triangles
//   at hx hz bx bz        hero and boss stand here                     ai on|off  god        his brain, the hero can't be hurt
//   fire <move>           empty his hands and use this move            phase <n>             go to phase n
//   act <t>               run until his move is t seconds old          calls                 the most draw calls of the next frames: calls <frames>
//   cam x y z  lx ly lz   camera from the boss's spot, looking at a spot there (+z = toward the bottom of the picture); cam off = the game's camera
//   hud on|off            the bars, map and test panel
import { open } from './harness.mjs'; import fs from 'node:fs';
const A = process.argv, arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, out = process.env.BOSS_OUT || '/tmp';
const g = await open(process.cwd(), `?bossTest=${arg('boss', 'tollkeeper')}&cls=${arg('cls', 'warrior')}&lvl=${arg('lvl', 3)}${arg('q', '')}`, { w: +arg('w', 1600), h: +arg('h', 900) }), ev = (f, a) => g.p.evaluate(f, a);
const until = async x => { let n = 0; while (!await ev(x)) { if (++n > 900) { console.log('never', x); return; } await g.step(1, false); } };
try {
  console.log('load', await g.load(240)); const t0 = Date.now();
  await ev(() => { const c = C.camera, old = c.updateMatrixWorld; c.updateMatrixWorld = function (...a) { const k = window.__cam; if (k) { const b = tfBossTest.brain.boss?.g.position || window.__spot, y = 0; window.__spot = b.clone(); this.position.set(b.x + k[0], y + k[1], b.z + k[2]); this.lookAt(b.x + k[3], y + k[4], b.z + k[5]); } return old.apply(this, a); };
    const st = document.createElement('style'); st.textContent = 'body.nohud>*:not(canvas):not(#bossScene):not(#game){visibility:hidden!important} body.nohud #bossScene,body.nohud #bossScene *{visibility:visible!important}'; document.head.append(st); });
  for (const line of fs.readFileSync(A[2], 'utf8').split('\n')) {
    const i = line.trim().indexOf(' '), k = i < 0 ? line.trim() : line.trim().slice(0, i), v = i < 0 ? '' : line.trim().slice(i + 1); if (!k || k[0] === '#') continue;
    if (k === 'js') { const r = await ev(v); if (r !== undefined && r !== null) console.log(v.slice(0, 60), '=>', JSON.stringify(r).slice(0, 5000)); }
    else if (k === 'run') await g.step(+v, false); else if (k === 'until') await until(v);
    else if (k === 'at') await ev(([hx, hz, bx, bz]) => { const p = tfBossTest.player.position, b = tfBossTest.brain.boss; C.camera.position.x += hx - p.x; C.camera.position.z += hz - p.z; p.set(hx, p.y, hz); if (b && bx !== undefined) { b.g.position.x = bx; b.g.position.z = bz; b.g.rotation.y = Math.atan2(hx - bx, hz - bz); } }, v.split(/ +/).map(Number));
    else if (k === 'ai') await ev(on => tfBossTest.brain.test.setAi(on), v === 'on'); else if (k === 'god') await ev(() => { tfBossTest.st.maxHp = 1e6; tfBossTest.st.hp = 1e6; });
    else if (k === 'fire') await ev(m => tfBossTest.brain.test.fire(m), v); else if (k === 'phase') await ev(n => tfBossTest.brain.test.setPhase(n), +v);
    else if (k === 'act') await until(`(tfBossTest.brain.boss.act?.t??-1)>=${v}`);
    else if (k === 'cam') await ev(c => { window.__cam = c; }, v === 'off' ? null : v.split(/ +/).map(Number)); else if (k === 'hud') await ev(on => document.body.classList.toggle('nohud', !on), v === 'on');
    else if (k === 'calls') { const r = await g.step(+v, true), top = r.reduce((a, b) => a[0] > b[0] ? a : b); console.log('calls: most', top.slice(0, 2).join(' / '), ' last', r.at(-1).slice(0, 2).join(' / '), ' programs', r[0][3], '->', r.at(-1)[3]); }
    else if (k === 'shot') { const r = (await g.step(1, true)).at(-1); await g.p.screenshot({ path: `${out}/${v}.jpg`, type: 'jpeg', quality: 90 }); console.log('shot', v, r.slice(0, 2).join(' / ')); }
    else console.log('?', line);
  }
  console.log('seconds', ((Date.now() - t0) / 1000).toFixed(0));
} catch (e) { console.log('FAIL', e.message); }
console.log('errors', g.errs.length, [...new Set(g.errs)].slice(0, 8).join('\n')); await g.close();
