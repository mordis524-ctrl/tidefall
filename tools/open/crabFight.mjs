// The crab fight on Nolan's island by script.  THREE_DIR=<node_modules/three> node tools/open/crabFight.mjs <folder> <steps...>      Q=&crab=big begins at the big one
//   shot:name   run:30 (frames)   go:x,z   state   until:<js> (at most 900 frames)   js:<code>   do:<state of the big one>, pictures every N frames: film:name,count,frames   bot:seconds (fights by itself)
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [out, ...steps] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, `?play&zone=homeIsland&lvl=1&evershore&new=rockCrab${process.env.Q || ''}`, { w: +(process.env.W || 960), h: +(process.env.H || 540) }), p = G.p; p.setDefaultTimeout(600000); try { await G.load(600); } catch (e) { console.log(String(e).slice(0, 1500)); process.exit(1); }
const shot = async n => { await G.step(1, true); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 240000 }); };
const state = () => p.evaluate(() => { const c = tfCrab, P = tfLand.player.position, b = c.boss, f = b && tfLand.foes.live.get(b), r = v => +v.toFixed(1); return { at: c.at, wave: c.wave, foes: c.foes.length, hero: [r(P.x), r(P.z)], hp: Math.round(tfLand.st.hp) + '/' + tfLand.st.maxHp, lvl: tfLand.st.lvl, kid: [r(c.kid.her.root.position.x), r(c.kid.her.root.position.z), c.kid.her.doing], sign: c.sign.id, h: r(c.light.h), boss: f && { s: f.state, t: r(f.t), hp: Math.round(b.hp), ph: f.phase, at: [r(b.g.position.x), r(b.g.position.z)], face: r(f.face) } }; });
for (const s of steps) {
  const i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), a = i < 0 ? '' : s.slice(i + 1);
  if (k === 'shot') await shot(a); else if (k === 'run') await G.step(+a, false); else if (k === 'state') console.log(JSON.stringify(await state()));
  else if (k === 'go') { const [x, z] = a.split(',').map(Number); await p.evaluate(([x, z]) => { tfLand.go(x, z); }, [x, z]); await G.step(3, false); }
  else if (k === 'until') { const n = await p.evaluate(c => { const f = new Function('c', 'b', 'f', 'return ' + c); window.__draw = false; for (let i = 0; i < 900; i++) { const b = tfCrab.boss; if (f(tfCrab, b, b && tfLand.foes.live.get(b))) return i; __pump(); } return -1; }, a); console.log('until', a, n); }
  else if (k === 'js') console.log(JSON.stringify(await p.evaluate(a => (0, eval)(a), a)));
  else if (k === 'film') { const [n, c, f] = a.split(','); for (let j = 0; j < +c; j++) { await shot(n + String(j).padStart(2, '0')); await G.step(+f, false); } }
  // he runs at whoever is nearest, hits, and dodges most blows when they are about to land. For the big one he runs around to the crack
  else if (k === 'bot') console.log(JSON.stringify(await p.evaluate(([sec, skill]) => {
    window.__draw = false; const O = tfOpen, P = O.P, st = tfLand.st, live = tfLand.foes.live, log = { hits: 0, time: 0, low: 1 }; let hp = st.hp, press = 0; const S = Math.sin, C = Math.cos;
    const walk = (x, z, v = 5.4) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), s = Math.min(d, v / 30); if (d < .05) return; const X = P.x + dx / d * s, Z = P.z + dz / d * s; if (tfLand.H.walk(X, Z, null, { x: P.x, z: P.z })) { P.x = X; P.z = Z; } else if (tfLand.H.walk(X, P.z, null, { x: P.x, z: P.z })) P.x = X; else if (tfLand.H.walk(P.x, Z, null, { x: P.x, z: P.z })) P.z = Z; const o = { x: P.x, z: P.z }; tfLand.H.push(o, .75); if (tfLand.H.walk(o.x, o.z)) { P.x = o.x; P.z = o.z; } };          // pushed off walls and trees a little, as the game does with him
    for (let i = 0; i < sec * 30; i++) {
      const c = tfCrab; log.time = i / 30; if (c.at === 'after') { log.won = true; break; } if (st.hp < hp - 1) { log.hits++; log.by ??= {}; } hp = st.hp; log.low = Math.min(log.low, st.hp / st.maxHp);
      if (c.film || ['rise', 'fall'].includes(c.at)) { __pump(); continue; }
      const L = c.foes.filter(e => e !== c.boss).map(e => ({ e, f: live.get(e), d: Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) })).filter(q => q.f).sort((a, b) => a.d - b.d), q = L[0];
      let aim = null, hit = false, dodge = false;
      if (c.at === 'big') { const b = c.boss, f = live.get(b), B = b.g.position, d = Math.hypot(B.x - P.x, B.z - P.z), open = f.open, back = [B.x - S(f.face) * 3.1, B.z - C(f.face) * 3.1], a = Math.atan2(P.x - B.x, P.z - B.z) - f.face, side = Math.sin(a) > 0 ? 1 : -1;
        const due = f.hit && !f.hit.gone ? f.hit.wind - f.hit.age : 9; if (due < .22 && Math.random() < .5) dodge = true;
        if (['fold', 'folded', 'unfold'].includes(f.state)) { const u = Math.atan2(P.x - B.x, P.z - B.z); aim = [B.x + S(u) * 6.5, B.z + C(u) * 6.5]; }
        else if (open && (f.state !== 'slam' || Math.cos(a) < -.2)) { hit = d < 3.9; aim = back; } else if (open) { aim = [B.x + S(f.face + side * 1.7) * 4, B.z + C(f.face + side * 1.7) * 4]; } else if (d > 4.4) aim = [B.x, B.z]; else if (Math.cos(a) < .2) hit = true; else aim = [B.x + S(f.face + side * 1.3) * 4, B.z + C(f.face + side * 1.3) * 4]; }
      else if (q && q.d < 13) { const N = q.f; if ((N.state === 'lift' && N.long - N.t < .2 || N.state === 'slam') && q.d < 3.4 && Math.random() < .5) dodge = true; if (q.d > 1.5 + .5 * q.e.def.size) aim = [q.e.g.position.x, q.e.g.position.z]; else hit = true; }
      else { const W = [[6, 3], [13, 7], [17, 14], [12, 20.5], [20, 21], [30, 9], [38, -6], [39.5, -30], [37, -41], [35, -46]]; let n = window.botAt ?? (c.wave > 5 ? 8 : 0); while (n < W.length - 1 && Math.hypot(W[n][0] - P.x, W[n][1] - P.z) < 2.5) n++; window.botAt = n; aim = W[n]; }
      if (aim) { O.rig.look(Math.atan2(aim[0] - P.x, -(aim[1] - P.z)) * 57.3, 9); walk(...aim); } if (hit) { press++; if (press % 7 === 1) O.fight.press(); if (press % 7 === 3) O.fight.release(); } if (dodge) { const key = c.at === 'big' ? live.get(c.boss).hit || live.get(c.boss).a : q?.f.a; if (window.botKey !== key) { window.botKey = key; window.botYes = Math.random() < skill; } if (!window.botYes || i - (window.botLast ?? -99) < 24) dodge = false; else window.botLast = i; } if (dodge && !st.dodge) { dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft', key: 'Shift' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft', key: 'Shift' })); log.dodges = (log.dodges || 0) + 1; }
      __pump();
    } return log; }, [+a.split(',')[0], +(a.split(',')[1] || .8)])));
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined|parallel_shader|accounts\.google/.test(e)).slice(0, 10).join('\n') || 'no errors'); await G.close();
