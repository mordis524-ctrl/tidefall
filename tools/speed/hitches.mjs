// Hiccup finder. Plays things in the real game, one frame at a time, and writes down what each frame had to build:
// new programs (shaders), new pictures, new shapes, uploads in MB, and the time of the game code alone.
//   node tools/speed/hitches.mjs <repo> <scene> [<scene> ...] [--json out.json] [--reps 3] [--show 12] [--profile 60]
// Scenes:  boss:captain  boss:iceTroll  boss:emberTyrant  boss:tollkeeper  boss:vesperlock   every move in every phase
//          hero:warrior  hero:necromancer ...   the basic attack and every key, on a crowd
//          foes:drownedKeep ...                 every enemy, elite, rare, soul and drop of a zone, in and out
//          rage:captain ...  the boss as he really fights      fight:iceCaverns ...  real waves      things:drownedKeep  drops, statuses, marks, level up
//          bellwake  redmoon  vesper  events:squall  events:sunskip                    a walk past groves, camps and world bosses (tools/speed/walks.mjs)
// --profile 60 also lists what the frames whose game code took longer than 60 ms were doing.
// A program costs 50 to 300 ms on Windows, so that column matters most. Milliseconds here are from a slow machine: only compare them with each other.
import fs from 'fs';
import { open } from './harness.mjs';
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1]; };
const out = opt('json'), REPS = +opt('reps', 3), SHOW = +opt('show', 12), EXTRA = opt('extra', ''), PROF = +opt('profile', 0), [dir, ...scenes] = args;

const hooks = () => {
  const N = window.__n = { prog: 0, tex: 0, texMB: 0, buf: 0, bufMB: 0, why: [] }, P = WebGL2RenderingContext.prototype;
  const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { f.call(this, ...a); return o.apply(this, a); }; };
  const say = (what, mb) => { if (N.why.length < 400) N.why.push([what, +(mb || 0).toFixed(2), window.__cur || '']); };
  wrap('linkProgram', () => { N.prog++; say('program'); });
  const px = (w, h, layers = 1) => w * h * layers * 4 / 1048576, size = s => s ? [s.width || s.videoWidth || s.displayWidth || 0, s.height || 0] : [0, 0];
  const tex = mb => { if (mb > .002) { N.tex++; N.texMB += mb; if (mb > .2) say('picture', mb); } };
  const O = P.texSubImage2D; P.texSubImage2D = function (...a) { const s = a.at(-1); tex(ArrayBuffer.isView(s) ? s.byteLength / 1048576 : px(...(a.length > 7 ? [a[4], a[5]] : size(s)))); return O.apply(this, a); };
  const Q = P.texImage2D; P.texImage2D = function (...a) { const s = a.at(-1); if (s) tex(ArrayBuffer.isView(s) ? s.byteLength / 1048576 : px(...(a.length > 7 ? [a[3], a[4]] : size(s)))); return Q.apply(this, a); };
  wrap('texSubImage3D', (...a) => tex((ArrayBuffer.isView(a[10]) ? a[10].byteLength : 0) / 1048576));
  wrap('bufferData', (t, d) => { const mb = (typeof d === 'number' ? d : d?.byteLength || 0) / 1048576; N.buf++; N.bufMB += mb; if (mb > .1) say('shape', mb); });
  // nothing is really painted: programs, pictures and shapes are still made, and the run is ten times faster
  if (!window.__paint) for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements', 'multiDrawElementsWEBGL']) if (P[k]) P[k] = () => {};
  wrap('bufferSubData', (t, o, d) => { N.bufMB += (d?.byteLength || 0) / 1048576; });
};
const inPage = async () => {
  const [I, W] = await Promise.all([import('/js/game/index.js'), import('/js/world.js')]), R = C.renderer, K = window.__n; window.I = I; window.W = W;
  C.sun.shadow.mapSize.set(256, 256); C.sun.shadow.map?.dispose(); C.sun.shadow.map = null;   // same work, fewer dots
  const name = o => { let s = ''; for (let p = o; p && p !== C.scene; p = p.parent) { const n = p.name || p.userData.part || p.userData.modelKey; if (n) s = n + '/' + s; } return s || o.type; };
  const tag = (mat, geo, o) => (mat.type.replace('Material', '') + (mat.name ? ':' + mat.name : '') + (mat.transparent ? ' see' : '') + (mat.map ? ' map' : '') + (mat.side ? ' side' + mat.side : '') + (o.isInstancedMesh ? ' inst' : '') + (o.isSkinnedMesh ? ' skin' : '') + (mat.toneMapped ? '' : ' noTM') + (mat.isShaderMaterial || Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') === false ? '' : ' [' + mat.customProgramCacheKey().slice(-46) + ']')
    + (mat.isShaderMaterial ? ' {' + mat.fragmentShader.replace(/\s+/g, ' ').replace(/^.*void main\(\) ?\{/, '').slice(0, 130) + '}' : '') + ' @' + name(o)).slice(0, 230);
  const rbd = R.renderBufferDirect; R.renderBufferDirect = function (cam, sc, geo, mat, o, g) { const was = window.__cur; window.__cur = { toString: () => tag(mat, geo, o), mat, geo, o }; const n = K.why.length; rbd.call(R, cam, sc, geo, mat, o, g); for (let i = n; i < K.why.length; i++) K.why[i][2] = tag(mat, geo, o); window.__cur = was; };
  let drawMs = 0; const rr = R.render; R.render = function (...a) { const t = __real(); try { return rr.apply(R, a); } finally { drawMs += __real() - t; } };
  window.__rows = [];
  // one row per action and time: what its frames cost
  const start = (label, rep) => ( { label, rep, prog: 0, tex: 0, texMB: 0, buf: 0, bufMB: 0, worstMB: 0, game: 0, gameAt: 0, draw: 0, over: 0, why: [] });
  const one = (row, i, each) => {
      Object.assign(K, { prog: 0, tex: 0, texMB: 0, buf: 0, bufMB: 0 }); K.why.length = 0; drawMs = 0;
      const t = __real(); each?.(i); __pump(50); const all = __real() - t, game = all - drawMs;
      row.prog += K.prog; row.tex += K.tex; row.texMB += K.texMB; row.buf += K.buf; row.bufMB += K.bufMB; row.worstMB = Math.max(row.worstMB, K.texMB + K.bufMB);
      if (game > row.game) { row.game = game; row.gameAt = i; } row.draw = Math.max(row.draw, drawMs); if (game > 12) row.over++;
      for (const w of K.why) if (row.why.length < 40) row.why.push([i, w[0], w[1], String(w[2])]);
  };
  const end = row => { for (const k of ['texMB', 'bufMB', 'worstMB', 'game', 'draw']) row[k] = +row[k].toFixed(2); window.__rows.push(row); return row; };
  window.__watch = (label, rep, frames, each) => { const row = start(label, rep); for (let i = 0; i < frames; i++) one(row, i, each); return end(row); };
  window.__stroll = async (label, rep, frames, each) => { const row = start(label, rep); for (let i = 0; i < frames; i++) { one(row, i, each); if (i % 3 === 2) { const t = __real(); await new Promise(r => setTimeout(r, 25)); row.gap = Math.max(row.gap || 0, +(__real() - t - 25).toFixed(1)); } } return end(row); };
  I.G.godMode = true; I.st.invuln = 9999; if (!new URLSearchParams(location.search).has('bossTest')) for (let i = 0; i < 20; i++) __pump(50);
};
const rowsOf = p => p.evaluate(() => { const r = __rows; __rows = []; return r; });

const plays = {
  async boss(g, id) {
    await g.p.evaluate(() => { const b = tfBossTest.brain; for (let n = 1; n <= 6; n++) __watch('entrance, part ' + n, 1, 60); for (let i = 0; i < 400 && !(b.boss && b.boss.spawn >= 1); i++) __pump(50); b.test.setAi(false); });
    const keys = await g.p.evaluate(async () => { const { BOSS_KITS } = await import('/js/data/bossKits.js'), K = BOSS_KITS[tfBossTest.brain.boss?.type || I.bossType()]; return [...new Set(['melee', 'Q', 'W', 'E', 'R', ...Object.keys(K).filter(k => /^melee|grab|bait/.test(k))])].filter(k => K[k] || k === 'melee'); });
    const rows = await rowsOf(g.p); for (const ph of [1, 2, 3]) { for (let rep = 1; rep <= REPS; rep++) { if (rep === 1) { await g.p.evaluate(([ph]) => { __watch('phase ' + ph, 1, 70, i => { if (!i) tfBossTest.brain.test.setPhase(ph); }); }, [ph]); }
      for (const k of keys) await g.p.evaluate(([ph, k, rep]) => { const b = tfBossTest.brain, p = I.player.position, B = b.boss; B.hp = Math.max(B.hp, 2); I.st.dead = 0;
        if (!k.startsWith('E')) { const x = B.g.position.x, z = B.g.position.z + 4; if (W.walkable(x, z)) p.set(x, p.y, z); }
        try { __watch('P' + ph + ' ' + k, rep, k === 'R' ? 130 : 75, i => { if (!i) b.test.fire(k); }); } catch (e) { console.error('move ' + k + ' ' + e.message); } }, [ph, k, rep]); }
      rows.push(...await rowsOf(g.p)); }
    await g.p.evaluate(() => { const b = tfBossTest.brain.boss; __watch('he dies', 1, 160, i => { if (!i) { I.G.godMode = true; I.damageEnemy(b, b.hp + 1e7); } }); }); rows.push(...await rowsOf(g.p)); return rows;
  },
  async hero(g) {
    await g.p.evaluate(() => { const crowd = () => { const p = I.player.position; while (I.enemies.filter(e => !e.dead).length < 7) { const a = Math.random() * 6.28, r = 2 + Math.random() * 3, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; I.makeEnemy(I.pickType(), W.walkable(x, z) ? x : p.x + 1, W.walkable(x, z) ? z : p.z + 1); const e = I.enemies.at(-1); e.spawn = 1; e.hp = e.max = 1e6; e.spd = 0; e.atk = 1e9; } }; window.__crowd = crowd; crowd(); I.G.toSpawn = 0; for (let i = 0; i < 40; i++) __pump(50); });
    for (let rep = 1; rep <= REPS; rep++) for (const k of ['hit', 'Q', 'W', 'E', 'R', 'S']) await g.p.evaluate(([k, rep]) => { __crowd(); for (const c in I.st.cd) I.st.cd[c] = 0; const e = I.enemies.find(e => !e.dead), name = I.G.kit[k]?.name || 'basic attack';
      __watch(k + ' ' + name, rep, k === 'R' ? 150 : 60, i => { if (k === 'hit') { if (!i) I.st.target = e; if (i === 40) I.st.target = null; } else if (!i) I.cast(k, e.g.position.clone()); }); }, [k, rep]);
    return rowsOf(g.p);
  },
  async foes(g) {
    await g.p.evaluate(async reps => { const { SOULS } = await import('/js/data/souls.js').catch(() => ({})); const types = [...new Set(Array.from({ length: 300 }, () => I.pickType()))], kinds = ['plain', 'elite', 'rare']; I.G.toSpawn = 0; let n = 0;
      for (let rep = 1; rep <= reps; rep++) for (const t of types) for (const kind of kinds) { const p = I.player.position; let e;
        __watch('in ' + kind + ' ' + t, rep, 26, i => { if (i) return; I.makeEnemy(t, p.x + 2.5, p.z - 1.5); e = I.enemies.at(-1); if (kind === 'rare') I.rares.makeRare(e); if (kind === 'elite') I.elites.makeElite(e); });
        __watch('fights ' + kind + ' ' + t, rep, 50, () => { e.hp = Math.max(e.hp, 5); I.st.hp = I.st.maxHp; });
        __watch('out ' + kind + ' ' + t, rep, 45, i => { if (!i) { if (e.elite) e.elite.shield = 0; I.damageEnemy(e, 1e7); } }); }
      for (let rep = 1; rep <= reps; rep++) for (const id of Object.keys(SOULS || {}).slice(0, 40)) { const p = I.player.position; if (rep > 1 && n++ > 12) break; __watch('soul ' + id, rep, 14, i => { if (!i) I.souls.dropOrb(id, p.x + 3, p.z + 2); }); } }, REPS);
    return rowsOf(g.p);
  },
  // the game as it is really played: waves come, everybody thinks and shoots, the hero uses every key, they fall, things drop
  async fight(g) {
    const step = [0, 1, 2, 3, 4, 5]; for (const n of step) { await g.p.evaluate(n => { I.st.lvl === 40 || 0; __watch('wave, part ' + n, 1, 300, f => { I.st.hp = I.st.maxHp; I.st.dead = false; if (!f && I.enemies.filter(e => !e.dead).length < 2) { I.G.waveTimer = 0; }
        const e = I.enemies.find(e => !e.dead && e.spawn >= 1); if (f % 25 === 12) { const k = 'QWER'[(f / 25 | 0) % 4]; I.st.cd[k] = 0; I.cast(k, e ? e.g.position.clone() : null); } if (e && f % 9 === 4) I.st.target = e;
        if (f % 16 === 10 && n > 0 && e && !e.def.boss) { e.elite && (e.elite.shield = 0); I.damageEnemy(e, e.hp + 99); } }); }, n); await g.p.waitForTimeout(60); }
    return rowsOf(g.p);
  },
  // the boss as he really fights: his own choices, all three phases
  async rage(g) {
    await g.p.evaluate(() => { const b = tfBossTest.brain; for (let i = 0; i < 400 && !(b.boss && b.boss.spawn >= 1); i++) __pump(50); });
    for (const ph of [1, 2, 3]) for (let part = 1; part <= 3; part++) { await g.p.evaluate(([ph, part]) => { const b = tfBossTest.brain; __watch('phase ' + ph + ', part ' + part, 1, 300, i => { if (!i && part === 1) b.test.setPhase(ph); I.st.hp = I.st.maxHp; I.st.dead = false; const p = I.player.position, B = b.boss?.g.position; if (B && b.boss.hp > 0) { b.boss.hp = Math.max(b.boss.hp, b.boss.max * [.8, .5, .2][ph - 1]);
        const a = i * .02, x = B.x + Math.sin(a) * 5, z = B.z + Math.cos(a) * 5; if (W.walkable(x, z) && Math.hypot(x - p.x, z - p.z) > .4) { const d = Math.hypot(x - p.x, z - p.z); p.x += (x - p.x) / d * .3; p.z += (z - p.z) / d * .3; } if (i % 40 === 20) { const k = 'QWER'[(i / 40 | 0) % 4]; I.st.cd[k] = 0; I.cast(k, B.clone()); } } }); }, [ph, part]); await g.p.waitForTimeout(60); }
    return rowsOf(g.p);
  },
  // everything small: drops, potions, level up, being hurt, statuses, marks, the chest
  async things(g) {
    await g.p.evaluate(async reps => { const [{ makeWeapon }, { STATUSES }, { TIDEMARKS }, { status, HERO }] = await Promise.all([import('/js/stones/weaponDrops.js'), import('/js/data/statuses.js'), import('/js/data/tidemarks.js'), import('/js/status/store.js')]); const p = I.player.position, at = i => [p.x + 2 + i % 3, p.z - 2 + i % 4]; I.G.toSpawn = 0; let n = 0;
      const act = (l, rep, f, frames = 26) => { try { __watch(l, rep, frames, i => { if (!i) f(); }); } catch (e) { console.error(l + ' ' + e.message); } };
      for (let rep = 1; rep <= Math.min(2, reps); rep++) {
        for (const rar of ['common', 'magic', 'rare', 'epic', 'legendary']) act('drop ' + rar, rep, () => I.dropItem(makeWeapon(Math.random, { rar, kinds: ['sword', 'axe', 'mace'], level: 20 }), ...at(n++)));
        act('potion', rep, () => I.dropPotion(...at(n++))); act('drink', rep, () => { I.st.pots = 5; I.st.hp = 5; I.st.potCd = 0; I.drink(); }); act('gold', rep, () => I.dropGold(...at(n++), 30)); act('level up', rep, () => { const l = I.st.lvl; I.st.lvl = 20; I.st.next = 10; I.gainXp(11); }, 50);
        act('hurt', rep, () => { const g = I.G.godMode; I.st.invuln = 0; I.hurtPlayer(9); I.st.invuln = 9999; }); act('poof', rep, () => I.poof(p.x + 2, p.z, 1)); act('ring', rep, () => I.ringFx(p.x, p.z, .5, 4, new C.sun.color.constructor(2, 2, 1), .8));
        I.makeEnemy(I.pickType(), p.x + 2, p.z); const e = I.enemies.at(-1); e.spawn = 1; e.hp = e.max = 1e6; e.atk = 1e9; for (const id in STATUSES) { act('status ' + id + ' foe', rep, () => status.set(e, id, { seconds: 1, from: 'test' }), 30); act('status ' + id + ' hero', rep, () => status.set(HERO, id, { seconds: 1, from: 'test' }), 30); }
        for (const id in TIDEMARKS) act('mark ' + id, rep, () => { I.markLooks.show(id, { x: p.x + 1, z: p.z, yaw: 1 }, { r: 3, e }); }); for (const w of ['light', 'medium', 'heavy', 'ultimate']) act('blow ' + w, rep, () => I.damageEnemy(e, 5, p, 1, 0, false, null, w));
        e.hp = 1; I.damageEnemy(e, 9); act('chest', rep, () => (I.bossChest.show || I.bossChest.place || I.bossChest.appear || I.bossChest.spawn)?.(p.x + 3, p.z, I.G.hero.treasure), 60); }
    }, REPS); return rowsOf(g.p);
  },
  async walk(g, stops) {
    const rows = []; for (const [label, x, z, what] of stops) {
      await g.p.evaluate(async ([label, x, z]) => { const p = I.player.position, n = Math.min(420, Math.ceil(Math.hypot(x - p.x, z - p.z) / .4)), fx = p.x, fz = p.z;
        // helpers in other threads (Bellwake's ground painter) need real time: a short breath every few frames
        await __stroll('walk to ' + label, 1, n, i => { const k = (i + 1) / n; p.x = fx + (x - fx) * k; p.z = fz + (z - fz) * k; I.st.hp = I.st.maxHp; I.G.moving = false; globalThis.tfOpen?.rig.ease(Math.atan2(x - fx, fz - z) * 57.3, null, 3, .05); /* he looks where he walks */ }); }, [label, x, z]);
      if (what === 'fight') await g.p.evaluate(async l => { const near = () => I.enemies.filter(e => !e.dead && e.g.position.distanceTo(I.player.position) < 20);
        await __stroll('fight at ' + l, 1, 160, i => { I.st.hp = I.st.maxHp; const e = near()[0]; if (e && i % 40 === 10) { const k = 'QWER'[i / 40 | 0]; I.st.cd[k] = 0; I.cast(k, e.g.position.clone()); } });
        await __stroll('they fall, ' + l, 1, 110, i => { I.st.hp = I.st.maxHp; const e = near()[0]; if (e && i % 12 === 3) { if (e.elite) e.elite.shield = 0; I.damageEnemy(e, 1e7); } }); }, label);
      else await g.p.evaluate(l => __stroll('at ' + l, 1, 60), label);
      rows.push(...await rowsOf(g.p)); }
    return rows;
  },
};
// the browser's own profiler: which functions the slow frames spent their time in (with everything they called), and overall
async function profile(p) {
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 400 }); await c.send('Profiler.start');
  return async () => {
    const { profile: P } = await c.send('Profiler.stop'), N = new Map(P.nodes.map(n => [n.id, n])); for (const n of P.nodes) for (const k of n.children || []) N.get(k).up = n;
    const nm = n => n.callFrame.functionName + ' ' + n.callFrame.url.split('/').slice(-2).join('/') + ':' + (n.callFrame.lineNumber + 1), total = {}, self = {}; let frames = [], cur = null, last = null; const top = (o, k, min) => Object.entries(o).filter(e => !/pump|root|anonymous\)/.test(e[0])).sort((a, b) => b[1] - a[1]).filter(e => e[1] > min).slice(0, k).map(e => '      ' + e[1].toFixed(0).padStart(6) + ' ms  ' + e[0]).join('\n');
    P.samples.forEach((id, i) => { const dt = P.timeDeltas[i] / 1000, n = N.get(id), path = []; let f = null; for (let q = n; q; q = q.up) { path.push(nm(q)); if (q.callFrame.functionName === '__pump' || q.callFrame.functionName === 'window.__pump') f = q; }
      const gc = n.callFrame.functionName === '(garbage collector)'; if (f || gc && cur) { if (!last) { cur = { ms: 0, in: {} }; frames.push(cur); } last = 1; cur.ms += dt; for (const k of new Set(path)) { cur.in[k] = (cur.in[k] || 0) + dt; total[k] = (total[k] || 0) + dt; } self[path[0]] = (self[path[0]] || 0) + dt; } else last = null; });
    // work between the frames: files that arrive are unpacked there
    const gaps = []; let g = null; P.samples.forEach((id, i) => { const n = N.get(id), path = []; let inFrame = false; for (let q = n; q; q = q.up) { path.push(nm(q)); if (/__pump/.test(q.callFrame.functionName)) inFrame = true; } if (inFrame || /idle/.test(n.callFrame.functionName) || /^\(program/.test(n.callFrame.functionName)) { g = null; return; } if (!g) gaps.push(g = { ms: 0, in: {} }); const dt = P.timeDeltas[i] / 1000; g.ms += dt; for (const k of new Set(path)) g.in[k] = (g.in[k] || 0) + dt; });
    for (const f of gaps.filter(f => f.ms > PROF).sort((a, b) => b.ms - a.ms).slice(0, 8)) console.log('   BETWEEN frames, ' + f.ms.toFixed(0) + ' ms\n' + top(f.in, 9, 6));
    frames = frames.filter(f => f.ms > PROF).sort((a, b) => b.ms - a.ms).slice(0, 14);
    for (const f of frames) console.log('   slow stretch, ' + f.ms.toFixed(0) + ' ms\n' + top(f.in, 26, 4)); console.log('   all together, by itself\n' + top(self, 22, 20)); console.log('   all together, with what it called\n' + top(total, 40, 60));
  };
}
const all = {}, t0 = Date.now();
for (const s of scenes) {
  const [kind, id] = s.split(':');
  const q = kind === 'boss' || kind === 'rage' ? `?bossTest=${id}&lvl=35&new=${id === 'vesperlock' ? 'vesperlock' : 'none'}` : kind === 'hero' ? `?play&zone=drownedKeep&cls=${id}&lvl=40&seed=5` : kind === 'foes' || kind === 'fight' || kind === 'things' ? `?play&zone=${id}&lvl=20&seed=5` : kind === 'vesper' ? '?play&zone=bellwake&lvl=35&new=vesperlock' : kind === 'events' ? '?play&zone=bellwake&lvl=20&event=' + (id || 'squall') : `?play&zone=${kind}&lvl=20`;
  const g = await open(dir, q + EXTRA, { w: 480, h: 270, init: hooks }); let rows = [];
  try { const sec = await g.load(400); await g.p.evaluate(inPage); const stop = PROF && await profile(g.p);
    rows = kind === 'boss' ? await plays.boss(g, id) : plays[kind] ? await plays[kind](g) : await plays.walk(g, (await import('./walks.mjs')).WALKS[kind]);
    print(s, rows, sec); if (stop) await stop(); } catch (e) { console.log(s, 'FAILED', e.message.slice(0, 400)); rows = await rowsOf(g.p).catch(() => []); }
  for (const e of [...new Set(g.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 5)) console.log('  !', e.slice(0, 260));
  all[s] = rows; await g.close(); if (out) fs.writeFileSync(out, JSON.stringify(all));
}
function print(s, rows, sec) {
  const sum = (k, f = () => 1) => rows.filter(f).reduce((a, r) => a + r[k], 0), first = r => r.rep === 1, later = r => r.rep > 1;
  console.log(`\n== ${s}  (loaded in ${sec | 0} s, ${(Date.now() - t0) / 1000 | 0} s so far)`);
  console.log(`   programs: first time ${sum('prog', first)}, repeats ${sum('prog', later)} | pictures ${sum('tex')} (${sum('texMB').toFixed(0)} MB) | shapes ${sum('buf')} (${sum('bufMB').toFixed(0)} MB) | most uploaded in one frame ${Math.max(0, ...rows.map(r => r.worstMB))} MB | game code: worst ${Math.max(0, ...rows.map(r => r.game))} ms, frames over 12 ms ${sum('over')}`);
  const score = r => r.prog * 100 + r.worstMB * 12 + r.game, top = [...rows].sort((a, b) => score(b) - score(a)).slice(0, SHOW);
  console.log('   ' + ['what', 'time', 'prog', 'pics', 'picMB', 'shapes', 'shpMB', 'frameMB', 'game ms', 'draw ms', 'between'].map((h, i) => i ? h.padStart(8) : h.padEnd(34)).join(''));
  for (const r of top) console.log('   ' + r.label.slice(0, 33).padEnd(34) + [r.rep, r.prog, r.tex, r.texMB, r.buf, r.bufMB, r.worstMB, r.game, r.draw, r.gap ?? '-'].map(v => String(v).padStart(8)).join(''));
  const why = {}; for (const r of rows) for (const [f, w, mb, who] of r.why) if (w === 'program' || mb > .5) { const k = w + (mb ? ' ' + mb + ' MB' : '') + '  ' + who; (why[k] ??= new Set()).add(r.label + '#' + r.rep); }
  for (const [k, v] of Object.entries(why).sort((a, b) => b[1].size - a[1].size).slice(0, SHOW * 2)) console.log('   > ' + k + '   x' + v.size + ' in ' + [...v].slice(0, 3).join(', '));
}
console.log('\ndone in', (Date.now() - t0) / 1000 | 0, 's');
