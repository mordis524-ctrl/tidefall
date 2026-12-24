// WHAT A BOSS SOUNDS LIKE, for somebody who can't listen: which sound starts when, and when its blow really hits the hero.
//   node tools/atelier/boss/sounds.mjs --boss hush [--lvl 10] [--phase 1] [--moves melee,Q,W,E,R]
// The hero stands still at `--at x,z` and can't die. t = seconds from the start of the move. HIT = health lost. quiet = js/audio.js quietWorld.
// How loud and how clean each sound is: node tools/sound-check.mjs --code <names>
import { open } from './harness.mjs';
const A = process.argv, arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, boss = arg('boss', 'hush'), [hx, hz] = arg('at', '0,2').split(',').map(Number);
const patch = (f, b) => f !== '/js/audio.js' ? b : b.toString().replace('export function sfx(name, more) {', "export function sfx(name, more) { (globalThis.__sfx ??= []).push([globalThis.__frame || 0, name + (SOUNDS[name] || recorded.has(name) ? '' : ' NO SUCH SOUND')]);").replace('export function quietWorld(steps) {', "export function quietWorld(steps) { (globalThis.__sfx ??= []).push([globalThis.__frame || 0, 'quiet ' + (steps ? steps.map(s => s[1]).join() : 'off')]);");
const g = await open(process.cwd(), `?bossTest=${boss}&cls=warrior&lvl=${arg('lvl', 10)}`, { w: 320, h: 180, patch }), ev = (f, a) => g.p.evaluate(f, a);
try {
  await g.load(240); for (let i = 0; i < 300 && !await ev(() => tfScene.active); i++) await g.step(1, false); await g.step(25, false);
  const scene = (await ev(() => (globalThis.__sfx || []).map(x => x[1]))); console.log('before the skip:', [...new Set(scene)].join(' '));
  await ev(() => { tfScene.skip(true); tfBossTest.brain.test.setAi(false); }); for (let i = 0; i < 300 && await ev(() => tfScene.active); i++) await g.step(1, false); await g.step(30, false);
  if (+arg('phase', 1) > 1) { await ev(n => tfBossTest.brain.test.setPhase(n), +arg('phase', 1)); await g.step(60, false); }
  for (const m of arg('moves', 'melee,Q,W,E,R').split(',')) {
    const rows = await ev(async ([m, hx, hz]) => {
      const T = tfBossTest, st = T.st, b = T.brain.boss, out = []; T.player.position.set(hx, T.player.position.y, hz); b.g.position.x = 0; b.g.position.z = -2; st.maxHp = st.hp = 1e6; window.__sfx = []; window.__frame = 0; window.__draw = false; T.brain.test.fire(m); let idle = 0;
      for (let f = 1; f < 460 && idle < 30; f++) { window.__frame = f; const hp = st.hp; __pump(); if (st.hp < hp - 1) out.push([f, 'HIT ' + Math.round(hp - st.hp)]); st.hp = 1e6; T.player.position.set(hx, T.player.position.y, hz); idle = b.act ? 0 : idle + 1; }
      return [...out, ...window.__sfx].sort((a, b) => a[0] - b[0]).map(([f, n]) => (f / 30).toFixed(2) + ' ' + n); }, [m, hx, hz]);
    console.log('\n' + m + '\n  ' + rows.join('\n  '));
  }
} catch (e) { console.log('FAIL', e.message); } console.log('errors', g.errs.filter(e => e.startsWith('PAGE')).join('\n') || 'none'); await g.close();
