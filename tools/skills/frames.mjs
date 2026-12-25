// SKILL EFFECTS, still pictures from the game camera, several moments of one cast side by side.
//   node tools/skills/frames.mjs <repo> <out.png> <class> <key> <t1,t2,...> [--old] [--query 'more&params'] [--foes 5] [--far 5] [--w 640 --h 420] [--crop 1] [--aim 90]   [--warn <look id>]   (aim = degrees, 0 = up the screen, 90 = to the right)
// Needs bash tools/lead/setup.sh first (it puts harness.mjs into /home/claude/work).
import { open } from '/home/claude/work/harness.mjs'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const A = process.argv, arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, [, , dir, out, cls, key, times] = A, W = +arg('w', 1280), H = +arg('h', 720);
const q = `?play&zone=${arg('zone', 'drownedKeep')}&cls=${cls}&lvl=${arg('lvl', 24)}&${A.includes('--old') ? 'old=skillEffects&' : ''}${arg('query', '')}`, g = await open(dir, q, { w: W, h: H }), files = [];
try {
  console.log('load', (await g.load(240)) ?? 'ok');
  await g.step(40, false);
  await g.p.evaluate(async ([foes, far, spread, aim]) => { const I = window.I = await import('/js/game/index.js'); window.foesOf = () => I.enemies.filter(e => !e.dead);
    for (const e of foesOf()) I.killEnemy(e); const p = I.player.position; I.player.rotation.y = Math.PI;
    for (let i = 0; i < foes; i++) { const u = (i - (foes - 1) / 2) * spread + .6, v = far + (i % 2) * .9; I.makeEnemy('sailor', p.x + u * Math.cos(aim) + v * Math.sin(aim), p.z + u * Math.sin(aim) - v * Math.cos(aim)); const e = I.enemies.at(-1); e.hp = e.max = 1e6; e.elite = e.rare = null; e.napping = true; }
    window.nap = () => { I.st.hp = I.st.maxHp; for (const e of foesOf()) if (!e.napping) { e.g.position.y = -50; e.g.position.x += 60; e.stun = 9; } else { e.stun = Math.max(e.stun || 0, .4); e.atk = 9; } }; }, [+arg('foes', 5), +arg('far', 5), +arg('spread', 1.5), +arg('aim', 0) * Math.PI / 180]);
  const run = (s, draw = false) => g.p.evaluate(([s, draw]) => { window.__draw = draw; for (let t = 0; t < s - 1e-6; t += 1 / 60) { nap(); __pump(1000 / 60); } }, [s, draw]);
  await run(1.4); if (cls === 'necromancer' && arg('raise', 1) !== '0') { for (const x of [-1, 1]) { await g.p.evaluate(x => { const V = I.player.position.clone(); V.x += x; V.z -= 1; I.st.cd.Q = 0; I.cast('Q', V); }, x); await run(.4); } await run(3); }
  if (cls === 'necromancer') await g.p.evaluate(() => { const p = I.player.position; I.minions.rules.list.forEach((m, i) => { m.x = p.x + [-1.5, 1.5, -.8, .9, -2.2][i % 5]; m.z = p.z + [.1, .2, .9, 1, .8][i % 5]; m.target = null; }); });
  await g.p.evaluate(([key, far, aim]) => { const V = I.player.position.clone(); V.z -= far * Math.cos(aim) - .3 * Math.sin(aim); V.x += far * Math.sin(aim) + .3 * Math.cos(aim); I.st.cd[key] = 0; I.cast(key, V); }, [key, +arg('far', 5), +arg('aim', 0) * Math.PI / 180]);
  if (arg('warn', '')) await g.p.evaluate(([id, far]) => { const o = I.player.position.clone(); o.z -= far; o.x += .8; I.visuals.play(id, { origin: o, overrides: { radius: 2, duration: 4 } }); }, [arg('warn'), +arg('far', 5)]);   // an enemy warning on the same spot: is it still easy to see?
  let now = 0; const c = +arg('crop', .5);
  for (const t of times.split(',').map(Number)) { await run(t - now - 1 / 60); await run(1 / 60, true); now = t; const f = `${out}.${files.length}.png`; await g.p.screenshot({ path: f, clip: { x: W * (1 - c) / 2, y: Math.max(0, H * (1 - c) / 2 - H * arg('up', .04)), width: W * c, height: H * c } }); files.push(f); }
} catch (e) { console.log('FAIL', e.message); }
console.log('errors', [...new Set(g.errs)].filter(e => !/404|hair/.test(e)).slice(0, 6).join('\n') || 'none'); await g.close();
if (files.length) execFileSync('python3', ['-c', 'import cv2,sys,numpy as np\nI=[cv2.imread(f) for f in sys.argv[3:]];n=int(sys.argv[2])\nwhile len(I)%n: I.append(np.zeros_like(I[0]))\ncv2.imwrite(sys.argv[1],np.vstack([np.hstack(I[i:i+n]) for i in range(0,len(I),n)]))', out, arg('cols', '3'), ...files]); for (const f of files) fs.unlinkSync(f);
