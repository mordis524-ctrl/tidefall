// falling at him and coming back to his door; then the same way in with an old hero from Dec 17 (no worldBosses, no auras, no story)
import { open } from '/home/claude/work/harness.mjs';
const D = '/home/claude/tf-job14', old = process.argv[2] === 'old', g = await open(D, old ? '?play&zone=applebellGreen' : '?play&zone=bellwake&lvl=35&new=vesperlock', { w: 1280, h: 720 });
const E = f => g.p.evaluate(f), say = (n, v) => console.log(n, JSON.stringify(v));
const until = async (f, n = 600) => { for (let i = 0; i < n; i++) { if (await E(f)) return true; await g.step(1, false); await g.p.waitForTimeout(4); } return false; };
try {
  if (old) { await E(() => { localStorage.clear(); localStorage.setItem('tf_save_v1', JSON.stringify({ version: 1, last: 'h1', heroes: { h1: { id: 'h1', name: 'Ann', cls: 'warrior', body: 'm', outfit: 'adventurer', zone: 'bellwake', lvl: 35, xp: 10, gold: 900, dmg: 60, maxHp: 900, bossKills: 4, kills: 300, inv: [], eq: { weapon: { name: 'Iron Sword', slot: 'weapon', rar: 'rare', stats: { dmg: 60 } } }, pets: { owned: [], active: null }, cosmetics: { owned: [], wardrobe: {} }, created: 1, played: 2, playTime: 900 } } })); });
    const u = new URL(g.p.url()); g.errs.length = 0; await g.p.goto(u.origin + '/?zone=bellwake&travel=h1&new=vesperlock'); await E(async () => { const c = await import(location.origin + '/js/core.js'); window.C = c; const r = c.renderer, rr = r.render; window.__draw = true; r.render = function (...a) { if (window.__draw) return rr.apply(r, a); }; r.info.autoReset = false; }); }
  say('load', await g.load(240));
  await E(async () => { window.I = await import(location.origin + '/js/game/index.js'); window.PUT = (x, z) => { const p = I.player.position, c = C.camera.position; c.x += x - p.x; c.z += z - p.z; p.set(x, p.y, z); }; window.CALM = () => { for (const e of I.enemies) if (e.type !== 'vesperlock') { C.scene.remove(e.g); } for (let i = I.enemies.length - 1; i >= 0; i--) if (I.enemies[i].type !== 'vesperlock') I.enemies.splice(i, 1); }; });
  for (let i = 0; i < 60; i++) { await g.step(5, false); await g.p.waitForTimeout(60); }
  say('hero', await E(() => ({ name: I.G.hero?.name, lvl: I.st.lvl, running: I.G.running, wins: I.G.hero?.worldBosses, zone: !!I.G.vale })));
  const walk = async () => { for (const [x, z] of [[60, -54], [62.3, -54.2], [63.25, -57.5], [63.9, -60.1], [64, -61.9]]) { await g.p.evaluate(([x, z]) => { CALM(); PUT(x, z); }, [x, z]); await g.step(14, false); } };
  await walk(); say('prints lit', await E(() => tfVale.gate.lit)); say('entrance', await until(() => tfScene.scenes.kind === 'enter')); await E(() => tfScene.skip(true)); await g.step(20, false);
  say('fight', await E(() => ({ boss: I.G.boss?.type, bar: document.getElementById('bossBar').style.display, lvl: I.G.boss?.def.level, hp: I.st.hp })));
  for (let n = 1; n <= 2; n++) {
    await g.step(90, false); await E(() => { I.st.invuln = 0; I.st.dodge = null; for (let i = 0; i < 6 && !I.st.dead; i++) I.hurtPlayer(99999); }); say('dead ' + n, await E(() => [I.st.dead, document.querySelector('#dead p').textContent]));
    for (let i = 0; i < 60; i++) { await g.step(3, false); await g.p.waitForTimeout(70); if (!(await E(() => I.st.dead))) break; } await g.step(40, true);
    say('back ' + n, await E(() => ({ dead: I.st.dead, hp: I.st.hp, pots: I.st.pots, at: [I.player.position.x - 64, I.player.position.z + 64.5].map(v => +v.toFixed(1)), boss: !!I.G.boss, foes: I.enemies.filter(e => e.type === 'vesperlock').length, lit: tfVale.gate.lit, scene: tfScene.scenes.kind, running: I.G.running, prints: I.BRAINS.vesperlock.props.prints.size }))); await g.p.screenshot({ path: `/home/claude/work/job14/d/back${old ? 'Old' : ''}${n}.jpg`, type: 'jpeg', quality: 88 });
    await g.p.evaluate(() => { CALM(); PUT(64, -61.9); }); say('wakes again', await until(() => tfScene.scenes.kind === 'enter')); await E(() => tfScene.skip(true)); await g.step(20, false); say('fight', await E(() => [I.G.boss?.type, I.G.boss?.phase, I.G.boss?.hp === I.G.boss?.max]));
  }
  await E(() => { I.st.hp = I.st.maxHp; I.killEnemy(I.G.boss); }); await g.step(20, false); await E(() => tfScene.skip(true)); await g.step(90, false); await g.p.waitForTimeout(2500); await g.step(60, true); say('won', await E(() => ({ wins: I.G.hero.worldBosses, auras: I.G.hero.cosmetics.auras, home: tfVale.gate.home, chest: I.bossChest.waiting, boss: !!I.G.boss, saved: Object.values(JSON.parse(localStorage.getItem('tf_save_v1') || '{"heroes":{}}').heroes).map(h => h.worldBosses) })));
  await g.p.screenshot({ path: `/home/claude/work/job14/d/won${old ? 'Old' : ''}.jpg`, type: 'jpeg', quality: 88 });
} catch (e) { console.log('FAIL', e.message.slice(0, 500)); }
console.log('errors', [...new Set(g.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 8).join('\n')); await g.close();
