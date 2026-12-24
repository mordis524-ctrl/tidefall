// BALANCE BOTS runner: loads the real game without drawing it and lets bots (tools/bots/bot.js) play it on a fast clock.
//   node tools/bots/run.mjs --zones drownedKeep,iceCaverns --classes warrior,ranger,mage --skills careful,clumsy
//        --boss tollkeeper   a final boss that has no room of his own yet, as the last room of --zones (js/world.js TEST_ROOMS); with --part boss
//        --arms one|two|weak|big --form gladiator   what is in the hands (tools/bots/bot.js arm)
//        --part full|elite|boss|chain --tries 4 --seeds 11,12 --lvl right|+5|+10|<n> [--root <other checkout>] [--out file.json]
// Needs: npm packages playwright and three@0.170.0 (set BOT_MODULES to the folder that holds node_modules).
// "right" level = the dungeon's own level (Keep 1, Ice 8, Ember 15: the floors in js/data/scaling.js); a hero past level 1 gets a rare weapon.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(arg('root', path.join(here, '../..')));
const mods = process.env.BOT_MODULES || root, req = createRequire(path.join(mods, 'x.js'));
const { chromium } = req('playwright'), three = path.join(mods, 'node_modules/three');
// the level a new hero really has when it gets to each part of its first run there
const ARRIVE = { drownedKeep: { full: 1, elite: 2, boss: 3 }, iceCaverns: { full: 8, elite: 9, boss: 9 }, emberDepths: { full: 15, elite: 15, boss: 16 } };
const LEVEL = { drownedKeep: 1, iceCaverns: 8, emberDepths: 15 };
const zones = arg('zones', Object.keys(LEVEL).join()).split(','), classes = arg('classes', 'warrior,ranger,mage').split(','), skills = arg('skills', 'careful,clumsy').split(',');
const part = arg('part', 'full'), tries = +arg('tries', 3), seeds = arg('seeds', '11,12').split(','), lvlArg = arg('lvl', 'right'), pots = +arg('pots', part === 'full' ? 2 : 5);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.glb': 'model/gltf-binary' };
// Small changes to the served copy only: skip drawing, and let the bot see warnings a player sees on screen.
const patch = (f, s) => {
  const sub = (a, b) => { if (!s.includes(a)) throw new Error('bot patch no longer fits ' + f + ': ' + a); s = s.replace(a, b); };
  if (f === '/js/game/start.js') { sub('lens.render(camera,dt,()=>visuals.render(camera,dt,()=>composer.render()));', ''); sub('updateWater();', ''); sub('updateScenery();', ''); sub('updateHud(dt);', ''); }
  if (f === '/js/game/combat.js') sub("st.hp-=d;souls.onHurt(d);", "globalThis.__hurt?.(d,src);st.hp-=d;souls.onHurt(d);");
  if (f === '/js/boss/iceGiant.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, mists, icicles, chunks, blizzard: () => blizzard, radius: blizzardRadius }), start, think,');
  if (f === '/js/boss/drownedCaptain.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, waves, shots }), start, think,');
  if (f === '/js/boss/forgeTyrant.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, blobs, puddles, meteors, floor: () => floor }), start, think,');
  if (f === '/js/boss/hush.js') sub('return { start, warm, think:', 'return { haz: hazards, start, warm, think:');
  if (f === '/js/boss/unfinished.js') sub('return { start, warm, think:', 'return { haz: hazards, start, warm, think:');
  if (f === '/js/boss/lighthouseCrab.js') sub('return { start, warm, think:', 'return { haz: hazards, start, warm, think:');
  if (f === '/js/boss/tollkeeper.js') sub('return { start, warm, think:', 'return { haz: hazards, start, warm, think:');
  if (f === '/js/world.js' && arg('boss')) sub('return PRESETS[zp]||PRESETS.drownedKeep;', `return testRoom('${arg('boss')}');`);
  if (f === '/js/elites.js') sub('const patches = [],', 'const patches = globalThis.__patches = [],');
  return s;
};
const server = http.createServer((q, r) => {
  const f = decodeURIComponent(q.url.split('?')[0]), file = f.startsWith('/__three/') ? path.join(three, f.slice(9)) : f.startsWith('/tools/bots/') ? path.join(here, path.basename(f)) : path.join(root, f);
  try { let b = fs.readFileSync(file); if (f.endsWith('.js') && !f.startsWith('/__')) b = patch(f, b.toString()); if (f === '/index.html') b = b.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/', '/__three/');
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } catch (e) { if (e.code !== 'ENOENT') console.error(e.message); r.writeHead(404); r.end(); }
}).listen(0);
const base = 'http://127.0.0.1:' + server.address().port;
// A clock the bots can push: real time while the game loads, then only __v.step(dt) moves it.
const clock = () => { const raf = requestAnimationFrame.bind(window), pn = performance.now.bind(performance), sT = setTimeout.bind(window), cT = clearTimeout.bind(window); let on = false, now = 0, q = [], timers = [], id = 1e6;
  window.requestAnimationFrame = f => { if (on) { q.push(f); return ++id; } return raf(t => on ? q.push(f) : f(t)); };
  performance.now = () => on ? now : pn();
  window.setTimeout = (f, ms = 0, ...a) => { if (!on) return sT(f, ms, ...a); timers.push({ id: ++id, at: now + ms, f: () => f(...a) }); return id; };
  window.clearTimeout = i => { timers = timers.filter(t => t.id !== i); cT(i); };
  window.__v = { go() { now = pn(); on = true; }, clearTimers() { timers = []; }, step(dt) { now += dt * 1000; const due = timers.filter(t => t.at <= now); timers = timers.filter(t => t.at > now); for (const t of due) t.f(); const f = q; q = []; for (const x of f) x(now); } }; };
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'], executablePath: process.env.BOT_CHROME || undefined }), results = [];
const open = async (zone, seed) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.on('pageerror', e => console.error('PAGE ERROR', zone, e.message)); await page.addInitScript(clock);
  await page.goto(`${base}/index.html?play&zone=${zone}&seed=${seed}${arg('new') ? '&new=' + arg('new') : ''}${arg('old') ? '&old=' + arg('old') : ''}${arg('q', '')}`); await page.waitForFunction(() => globalThis.tfRun && !document.getElementById('load'), null, { timeout: 240000 });
  await page.evaluate(d => { window.__dbg = d; __v.go(); return new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); }, process.argv.includes('--debug')); await new Promise(r => setTimeout(r, 300));
  return page; };
// --part chain: one brand-new hero plays the zones in order, trying each again (keeping level, skills and gear) until it wins, up to 6 times.
if (part === 'chain') {
  await Promise.all([0, 1].map(async w => { for (const seed of seeds.filter((_, i) => i % 2 === w)) { const saved = {};
    for (const zone of zones) { const page = await open(zone, seed);
      for (const cls of classes) for (const skill of skills) { const key = cls + skill; let hero = saved[key]; if (zone !== zones[0] && !hero) continue; let r, n = 0;
        do { r = await page.evaluate(async o => (await import('/tools/bots/bot.js')).play(o), { cls, skill, hero, pots: Math.max(2, r?.potsLeft ?? 0), seed: +seed * 100 + n }); hero = r.hero; n++; } while (!r.won && n < 6);
        console.log(seed, zone, cls, skill, r.won ? 'won' : 'NOT beaten', 'on try', n, '| level', r.lvl, '->', r.end, '| boss', r.won ? r.bossT + 's, boss level ' + r.log.at(-1).blvl : '-'); saved[key] = r.won ? hero : null; }
      await page.close(); } } }));
  await browser.close(); server.close(); process.exit(0);
}
const jobs = zones.flatMap(z => seeds.map(s => [z, s]));
await Promise.all([0, 1].map(async () => { while (jobs.length) { const [zone, seed] = jobs.shift();
  const page = await open(zone, seed);
  for (const cls of classes) for (const skill of skills) for (let k = 0; k < tries; k++) {
    const t0 = Date.now(), right = LEVEL[zone], lvl = lvlArg === 'right' ? ARRIVE[zone][part] : lvlArg[0] === '+' ? right + +lvlArg : +lvlArg;
    const r = await page.evaluate(async o => { const { play } = await import('/tools/bots/bot.js'); const r = await play(o); delete r.hero; return r; }, { cls, skill, lvl, weapon: arg('weapon', '') || !(zone === 'drownedKeep' && lvlArg === 'right'), from: part === 'full' ? 0 : part, only: part === 'full' ? null : part, pots, seed: +seed * 100 + k, arms: arg('arms', ''), form: arg('form', '') });
    results.push({ zone, part, want: lvlArg, seed, ...r });
    if (arg('out')) fs.writeFileSync(arg('out'), JSON.stringify(results));
    if (process.argv.includes('--log')) console.log(zone, seed, cls, skill, r.won ? 'won' : r.died ? 'died' : 'timeout', r.t + 's', 'lvl', r.lvl + '-' + r.end, r.log.map(l => l.type[0] + ':' + l.t.toFixed(0) + 's/' + l.pots + 'p/' + (l.hurt * 100).toFixed(0) + '%').join(' '), '(' + ((Date.now() - t0) / 1000).toFixed(0) + 's real)'); }
  await page.close(); } }));
await browser.close(); server.close();
if (arg('out')) fs.writeFileSync(arg('out'), JSON.stringify(results));
// ---------- the table ----------
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f1 = n => Number.isNaN(n) ? '-' : n.toFixed(1);
console.log('zone | class | player | tries | won | elite: seconds, potions, health lost | boss: seconds, potions, health lost, deaths | moves per fight');
for (const z of zones) for (const c of classes) for (const s of skills) { const R = results.filter(r => r.zone === z && r.cls === c && r.skill === s), of = t => R.flatMap(r => r.log.filter(l => l.type === t).map(l => ({ ...l, r })));
  const E = of('elite'), B = of('boss'), won = B.filter(b => b.r.won), mv = {}; for (const b of B) for (const k in b.r.moves) mv[k] = (mv[k] || 0) + b.r.moves[k];
  console.log([z, c, s, R.length, R.filter(r => part === 'elite' ? !r.died : r.won).length, `${f1(avg(E.map(e => e.t)))}s ${f1(avg(E.map(e => e.pots)))}p ${f1(avg(E.map(e => e.hurt * 100)))}%`,
    `${f1(avg(won.map(b => b.r.bossT)))}s ${f1(avg(B.map(b => b.pots)))}p ${f1(avg(B.map(b => b.hurt * 100)))}% ${B.filter(b => b.r.died).length}d`, Object.entries(mv).map(([k, n]) => k + f1(n / B.length)).join(' ')].join(' | ')); }
