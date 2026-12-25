// SKILL EFFECTS, WHAT THEY COST with 40 enemies around: draws, triangles, new programs and the time of the game code, the frames of one cast.
//   node tools/skills/crowd.mjs <repo> <class> <key> [--old] [more=params]
import { open } from '/home/claude/work/harness.mjs';
const A = process.argv, [, , dir, cls, key] = A, old = A.includes('--old'), g = await open(dir, `?play&zone=drownedKeep&cls=${cls}&lvl=24${old ? '&old=skillEffects' : ''}`, { w: 1280, h: 720 }); await g.load(240); await g.step(40, false);
const r = await g.p.evaluate(async ([cls, key]) => { const I = await import('/js/game/index.js'), p = I.player.position, R = C.renderer.info;
  for (let i = 0; i < 40; i++) { const a = i * 2.4, d = 3 + (i % 5); I.makeEnemy(['sailor', 'skeleton', 'sailor', 'crab'][i % 4], p.x + Math.sin(a) * d, p.z + Math.cos(a) * d); const e = I.enemies.at(-1); e.hp = e.max = 1e7; }
  const run = (n, draw, out) => { window.__draw = draw; for (let i = 0; i < n; i++) { I.st.hp = I.st.maxHp; I.st.invuln = 9; for (const e of I.enemies) e.stun = .5; R.reset(); const t = __real(); __pump(1000 / 60); out?.push([R.render.calls, R.render.triangles, __real() - t, R.programs.length]); } };
  run(90, false); if (cls === 'necromancer') { for (let i = 0; i < 3; i++) { I.st.cd.Q = 0; const V = p.clone(); V.z -= 1; I.cast('Q', V); run(20, false); } } run(120, false); run(4, true);
  const before = [], cast = [], js = []; run(12, true, before); const V = p.clone(); V.z -= 4; I.st.cd[key] = 0; I.cast(key, V); run(48, true, cast); run(60, false); I.st.cd[key] = 0; I.cast(key, V); run(60, false, js);
  const mid = (l, i) => { const s = l.map(x => x[i]).sort((a, b) => a - b); return s[s.length >> 1]; }, top = (l, i) => Math.max(...l.map(x => x[i]));
  return { alive: I.enemies.filter(e => !e.dead).length, drawsBefore: mid(before, 0), drawsTop: top(cast, 0), trisBefore: mid(before, 1), trisTop: top(cast, 1), newPrograms: cast.at(-1)[3] - before.at(-1)[3], codeMs: +mid(js, 2).toFixed(1) }; }, [cls, key]);
console.log(cls, key, old ? 'OLD' : 'NEW', JSON.stringify(r)); await g.close();
