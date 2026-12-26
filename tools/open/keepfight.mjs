// The Captain with the camera behind the hero: a pretend player fights him, everything is counted.   node tools/open/keepfight.mjs <folder> [careful|good|new|stand]
// careful = sees a warning after .30 s and answers right 9 times out of 10, good = .38 s and 8 of 10, new = .5 s and 6 of 10, stand = never moves. SHOTS=1 pictures. SWITCH= more switches. RUNS=2
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2] || '/tmp/fight', who = process.argv[3] || 'good'; fs.mkdirSync(out, { recursive: true });
const SW = process.env.SWITCH ?? 'openKeep,captainNear', G = await open(REPO, `?play&zone=drownedKeep&lvl=${process.env.LVL || 5}&seed=11&new=${SW}&room=7`, { w: 960, h: 540, seed: +(process.env.SEED || 1) }), p = G.p; await G.load(300);
const E = (f, a) => p.evaluate(f, a), RUNS = +(process.env.RUNS || 1);
async function enter() { for (let i = 0; i < 90 && !await E(() => tfOpen.playing); i++) await G.step(4, false); await E(() => tfOpen.rig.look(-90, 12)); await p.keyboard.down('KeyW'); for (let i = 0; i < 120 && !await E(() => tfOpen.G.boss); i++) { await G.step(4, false); await E(() => tfOpen.rig.look(tfOpen.yawTo(4, tfOpen.P.x > 18 ? -6.2 : 2), 12)); } await p.keyboard.up('KeyW'); for (let i = 0; i < 80 && await E(() => tfScene.active || tfOpen.G.boss?.entering); i++) { await G.step(6, false); if (i > 8 && !process.env.SCENE) await p.keyboard.press('KeyK'); } }
await E(([who]) => {
  const O = tfOpen, H = O.hands, w = globalThis.F = { t: 0, log: [], hits: [], used: {}, pots: 0 }, SKILL = { careful: [.30, .9], good: [.38, .8], new: [.5, .6], stand: [9, 0] }[who]; let known = null, plan = null, wait = 0, hp = O.st.hp, seenWave = null, jumpT = 0, rnd = Math.random;
  w.keys = { w: 0, a: 0, s: 0, d: 0 };
  w.think = dt => {
    const b = O.G.boss, P = O.P, st = O.st; w.t += dt; w.keys = { w: 0, a: 0, s: 0, d: 0 }; if (!b || b.dead || b.dying || st.dead) return; if (!O.fight.locked) O.fight.lock();
    const p = b.g.position, d = Math.hypot(p.x - P.x, p.z - P.z), a = b.act, N = O.game.BRAINS.captain.near, off = Math.abs(O.wrap((Math.atan2(P.x - p.x, P.z - p.z) - b.g.rotation.y) * 57.3)); if (a?.kind && a !== w.last) { w.last = a; w.used[a.kind] = (w.used[a.kind] || 0) + 1; w.doing = a.kind; }
    if (st.hp < hp - st.maxHp * .02) w.hits.push([+w.t.toFixed(1), w.doing, +((hp - st.hp) / st.maxHp).toFixed(2)]); hp = st.hp; if (who !== 'stand' && st.hp < st.maxHp * .45 && st.pots > 0 && !(st.potCd > 0)) { O.game.drink(); w.pots++; }
    if (who === 'stand') { if (d < 3.6) H.press('light'); else H.release('light'), w.keys.w = d > 3; return; }
    // a new warning: does he see it, and does he choose right?
    const sign = a?.near && a.stage === 'wind' ? a : a?.kind === 'Q' && a.stage === 'windup' ? a : null; if (sign && sign !== known) { known = sign; wait = SKILL[0] + rnd() * .15; plan = rnd() < SKILL[1] ? sign.kind : 'late'; } if (!sign) plan = null; wait -= dt;
    const wave = N?.rings[0]; if (wave && wave !== seenWave) { const g = Math.hypot(P.x - wave.x, P.z - wave.z) - wave.r; if (g < 2.3 && g > 0) { seenWave = wave; if (rnd() < SKILL[1]) { H.press('jump'); jumpT = .3; } } } else if (!wave) seenWave = null; if ((jumpT -= dt) < 0) H.release('jump');
    let hit = d < 4.0, go = d > 3.0; const left = sign ? (a.near ? a.wind - a.t : 1.2 - a.t) : 9;
    if (plan && wait < 0) {
      if (plan === 'sweep') { hit = left > .55 && hit; if (left < .16) { w.keys.w = 1; H.press('dodge'); plan = 'done'; return; } }
      else if (plan === 'chop') { hit = false; go = false; if (off < 60) w.keys.a = 1; else hit = d < 4; }
      else if (plan === 'turn') { hit = false; go = false; if (d < 6) { w.keys.s = 1; if (left < .5 && d < 5) H.press('dodge'); } }
      else if (plan === 'leap') { hit = false; go = false; w.keys.s = left > .5 ? 0 : 1; if (left < .5) w.keys.a = 1; if (left < .3) H.press('dodge'); }
      else if (plan === 'Q') { hit = go = false; w.keys.d = 1; }
    }
    if (O.game.BRAINS.captain.dangers().length && O.game.BRAINS.captain.props.columns.length) { const c = O.game.BRAINS.captain.props.columns.filter(c => !c.gone).sort((x, y) => Math.hypot(x.x - P.x, x.z - P.z) - Math.hypot(y.x - P.x, y.z - P.z))[0]; if (c) { const to = O.wrap(O.yawTo(c.x, c.z - 1.3) - O.rig.yaw); w.keys.w = Math.abs(to) < 60 ? 1 : 0; w.keys.s = Math.abs(to) > 120 ? 1 : 0; w.keys.d = to > 25 && to < 155 ? 1 : 0; w.keys.a = to < -25 && to > -155 ? 1 : 0; H.release('light'); return; } }
    if (hit) { H.press('light'); if (!(st.cd.Q > 0) && b.exposed > 0) H.press('Q'); } else H.release('light'); if (go && !Object.values(w.keys).some(Boolean)) w.keys.w = 1;
  };
}, [who]);
const K = { w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD' }, down = {};
for (let run = 0; run < RUNS; run++) {
  await enter(); if (process.env.DRAW) await E(() => { F.draw = true; F.n = 0; }); await E(() => { Object.assign(F, { t: 0, hits: [], used: {}, pots: 0 }); tfOpen.st.pots = 3; tfOpen.st.hp = tfOpen.st.maxHp; });
  const N = 2, dt = N * .0333, seen = {}; let res = null, minFrame = 9, low = 1, inPic = 0, all = 0, close = 0, mean = 0; console.log('begins at', await E(() => JSON.stringify([tfOpen.P.x, tfOpen.P.z, tfOpen.G.boss?.g.position.x, tfOpen.G.boss?.g.position.z].map(v => +v?.toFixed(1)))));
  for (let t = 0; t < 300; t += dt) {
    await E(([N, dt]) => { window.__draw = false; for (let i = 0; i < N; i++) window.__pump(); F.think(dt); if (F.draw && ++F.n % 5 === 0) { const R = C.renderer.info, was = R.programs.length; window.__draw = true; window.__pump(1); window.__draw = false; F.calls = Math.max(F.calls || 0, R.render.calls); R.reset(); if (R.programs.length > was) (F.late ??= []).push([+F.t.toFixed(1), F.doing, R.programs.length - was]); } }, [N, dt]); const s = await E(() => { const O = tfOpen, b = O.G.boss, o = { dist: O.rig.out.dist, keys: F.keys, dead: O.st.dead, won: !b || b.dead || b.dying, kind: b?.act?.near ? b.act.kind + b.phase : b?.act?.kind, stage: b?.act?.stage, left: b?.act?.near ? b.act.wind - b.act.t : 0, hp: b ? b.hp / b.max : 0 }; if (b) { const v = b.g.position.clone(); v.y += 3; v.project(O.eye); o.see = v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1.15; } return o; });
    all++; if (s.see) inPic++; if (s.dist < 4) close++; mean += s.dist; low = Math.min(low, s.hp); for (const k in K) if (!!s.keys[k] !== !!down[k]) { down[k] = !!s.keys[k]; await p.keyboard[down[k] ? 'down' : 'up'](K[k]); }
    if (process.env.SHOTS && s.kind) for (const [n, yes] of [['wind', s.stage === 'wind' && s.left < .5 && s.left > .28], ['flash', s.stage === 'wind' && s.left < .24], ['blow', s.stage === 'after']]) { const id = s.kind + '_' + n; if (yes && (seen[id] = (seen[id] || 0) + 1) === 1) { await G.step(1, true); await p.screenshot({ path: path.join(out, id + '.jpg'), type: 'jpeg', quality: 84 }); console.log('  ', id, await E(() => JSON.stringify([tfOpen.P.x, tfOpen.P.z, tfOpen.rig.out.dist, tfOpen.rig.out.pitch, tfOpen.rig.yaw].map(v => +v.toFixed(1))))); } }
    if (s.dead || s.won) { res = s.won ? 'WON' : 'lost'; break; }
  }
  for (const k in K) if (down[k]) { down[k] = false; await p.keyboard.up(K[k]); } const f = await E(() => ({ t: +F.t.toFixed(0), used: F.used, hits: F.hits, pots: F.pots, hp: +(tfOpen.st.hp / tfOpen.st.maxHp).toFixed(2) })); await E(() => { tfOpen.hands.release('light'); tfOpen.hands.release('jump'); });
  const by = {}; for (const [, k, s] of f.hits) (by[k] ??= []).push(s); console.log(`${who} ${res || 'time is up'} ${f.t}s, his health at the end ${(low * 100).toFixed(0)}%, own ${f.hp}, potions ${f.pots}, he was in the picture ${(inPic / all * 100).toFixed(0)}%, camera ${(mean / all).toFixed(1)} m away, under 4 m ${(close / all * 100).toFixed(0)}% | used ${JSON.stringify(f.used)} | hurt by ${JSON.stringify(by)}`);
  if (process.env.DRAW) console.log('most drawings in one picture', await E(() => F.calls), 'programs built in the fight', await E(() => JSON.stringify(F.late || 0)));
  if (process.env.SHOTS && res === 'WON') { for (let i = 0; i < 7; i++) { await G.step(18, false); await G.step(1, true); await p.screenshot({ path: path.join(out, 'fall' + i + '.jpg'), type: 'jpeg', quality: 84 }); } }
  if (run < RUNS - 1) { for (let i = 0; i < 60 && await E(() => tfScene.active); i++) { await G.step(6, false); await p.keyboard.press('KeyK'); } if (res === 'WON') { await E(() => { tfOpen.G.boss = null; tfOpen.G.bossBeaten = false; tfRun.start(5); }); await G.step(10, false); await E(() => tfRun.start(6)); } else for (let i = 0; i < 60 && await E(() => tfOpen.st.dead); i++) { await p.waitForTimeout(150); await G.step(3, false); } await G.step(20, false); }
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 8).join('\n') || 'no errors'); await G.close();
