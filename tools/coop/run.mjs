// CO-OP CHECK: two copies of the real game in one browser window, played by bots on a fast clock with a delay between them.
//   node tools/coop/run.mjs --seed 123 --lag 60 --jitter 30 --skills careful,clumsy --tries 1 [--from boss] [--lvl 3] [--limit 900] [--shots dir]
// Needs the npm packages playwright and three@0.170.0 (BOT_MODULES = the folder that holds node_modules, BOT_CHROME = the browser).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../..'), mods = process.env.BOT_MODULES || root, req = createRequire(path.join(mods, 'x.js'));
const { chromium } = req('playwright'), three = path.join(mods, 'node_modules/three');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
const DRAW = process.argv.includes('--shots'), ZONE = arg('zone', ''), BOSS = arg('boss', '');   // --zone iceCaverns = the same check in another dungeon
const patch = (f, s) => {
  const sub = (a, b) => { if (!s.includes(a)) throw new Error('patch no longer fits ' + f + ': ' + a); s = s.replace(a, b); };
  if (f === '/js/game/start.js') sub('if(!hidden)lens.render(', 'if(!hidden&&(globalThis.__v?.on?globalThis.__draw:!globalThis.__every||!((globalThis.__n=(globalThis.__n||0)+1)%globalThis.__every)))lens.render(');   // __every = 12: draw one frame in twelve while it loads (a whole land is slow without a graphics card)
  if (f === '/js/data/coop.js' && ZONE) sub("zone: 'drownedKeep'", `zone: '${ZONE}'`);
  // --boss vesperlock = that boss in the dungeon's boss room, at the heroes' level (a boss of the open Vale has no co-op of his own yet)
  if (f === '/js/zones/drownedKeep.js' && BOSS === 'vesperlock') sub('  bossSpawn: [0, -13],', `  boss: '${BOSS}', bossSpawn: [0, -13],`);
  if (f === '/js/data/enemies.js' && BOSS === 'vesperlock') { sub('minLevel:VESPER_LEVEL,aside:true,', ''); sub('hp:11000', 'hp:2600'); }
  if (f === '/js/game/combat.js') sub('st.hp-=d;souls.onHurt(d);', 'globalThis.__hurt?.(d,src);st.hp-=d;souls.onHurt(d);');
  if (f === '/js/boss/iceGiant.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, mists, icicles, chunks, blizzard: () => blizzard, radius: blizzardRadius }), start, think,');
  if (f === '/js/boss/drownedCaptain.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, waves, shots }), start, think,');
  if (f === '/js/boss/forgeTyrant.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, blobs, puddles, meteors, floor: () => floor }), start, think,');
  if (f === '/js/boss/tollkeeper.js') sub('return { start, warm, think:', 'return { haz: hazards, start, warm, think:');
  if (f === '/js/world.js' && BOSS && BOSS !== 'vesperlock') sub('return PRESETS[zp]||PRESETS.drownedKeep;', `return testRoom('${arg('boss')}');`);   // --boss tollkeeper = a final boss without a room of his own, as the last room of the Keep
  if (f === '/js/elites.js') sub('const patches = [],', 'const patches = globalThis.__patches = [],');
  return s;
};
export const server = http.createServer((q, r) => {
  const f = decodeURIComponent(q.url.split('?')[0]);
  if (f === '/duo.html') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<body style="margin:0;background:#000;display:flex"></body>'); return; }
  const file = f.startsWith('/__three/') ? path.join(three, f.slice(9)) : path.join(root, f);
  try { let b = fs.readFileSync(file); if (f.endsWith('.js') && !f.startsWith('/__')) b = patch(f, b.toString()); if (f === '/index.html') b = b.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/', '/__three/');
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); } catch (e) { if (e.code !== 'ENOENT') console.error(e.message); r.writeHead(404); r.end(); }
}).listen(0);
server.keepAliveTimeout = 600000;   // or a slow machine now and then asks on a line that was just closed, and a module "failed to fetch"
const base = 'http://127.0.0.1:' + server.address().port;
const clock = () => { if (window === window.top) return; const raf = requestAnimationFrame.bind(window), pn = performance.now.bind(performance), sT = setTimeout.bind(window), cT = clearTimeout.bind(window); let on = false, now = 0, q = [], timers = [], id = 1e6;
  window.requestAnimationFrame = f => { if (on) { q.push(f); return ++id; } return raf(t => on ? q.push(f) : f(t)); };
  performance.now = () => on ? now : pn();
  window.setTimeout = (f, ms = 0, ...a) => { if (!on) return sT(f, ms, ...a); timers.push({ id: ++id, at: now + ms, f: () => f(...a) }); return id; };
  window.clearTimeout = i => { timers = timers.filter(t => t.id !== i); cT(i); };
  window.__v = { get on() { return on; }, go() { now = pn(); on = true; }, step(dt) { now += dt * 1000; const due = timers.filter(t => t.at <= now).sort((a, b) => a.at - b.at); timers = timers.filter(t => t.at > now); for (const t of due) t.f(); const f = q; q = []; for (const x of f) x(now); } }; };

export async function openDuo({ seed = 123, lag = 0, jitter = 0, w = 640, h = 400, extra = '', hostExtra = '', init = null } = {}) {   // hostExtra = page options only the host has, init = a function run in every page before the game
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--ignore-gpu-blocklist'], executablePath: process.env.BOT_CHROME || undefined });
  const page = await browser.newPage({ viewport: { width: w * 2, height: h } }), errors = [];
  page.on('pageerror', e => errors.push('PAGE ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); page.on('console', m => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(clock); if (init) await page.addInitScript(init); await page.goto(base + '/duo.html');
  await page.evaluate(async ({ seed, lag, jitter, w, h, extra, hostExtra }) => {
    window.F = {};
    for (const role of ['host', 'guest']) { const f = document.createElement('iframe'); f.style.cssText = `width:${w}px;height:${h}px;border:0`; f.src = `/index.html?coop=ABCDE&coopLocal&auto=${role}&name=${role === 'host' ? 'Mara' : 'Finn'}&seed=${seed}&lag=${lag}&jitter=${jitter}${extra}${role === 'host' ? hostExtra : ''}`; document.body.append(f); F[role] = f.contentWindow; }
    const wait = c => new Promise((ok, no) => { const t0 = Date.now(), i = setInterval(() => { if (c()) { clearInterval(i); ok(); } else if (Date.now() - t0 > 240000) { clearInterval(i); no(new Error('loading took too long: ' + [F.host, F.guest].map(f => f.document.body?.innerText.slice(0, 200)).join(' | '))); } }, 200); });
    await wait(() => [F.host, F.guest].every(f => f.tfCoop?.on && (f.tfRun || f.tfLand) && !f.document.getElementById('load')));
    for (const f of [F.host, F.guest]) f.eval("import('/tools/coop/duo.js').then(m=>window.duo=m)");
    await wait(() => F.host.duo && F.guest.duo);
    F.host.__v.go(); F.guest.__v.go(); await new Promise(r => setTimeout(r, 400));
    const ch = new MessageChannel(); let done = null; ch.port1.onmessage = () => done(); const turn = () => new Promise(r => { done = r; ch.port2.postMessage(0); });
    // every = (host, guest) => true to stop; scenes: true = let the door, entrances and death scenes play (else both players skip them)
    window.run = async (seconds, { bots = true, afk = {}, every = null, dt = 1 / 30, scenes = false } = {}) => { for (let t = 0; t < seconds; t += dt) { for (const [k, f] of Object.entries(F)) { if (!scenes) f.tfScene?.skip(true); if (bots) f.duo.tick(dt, { afk: !!afk[k] }); f.__v.step(dt); } await turn(); if (every && every(F.host.duo, F.guest.duo, t)) return t; } return seconds; };
    await run(6, { bots: false, every: (a, b) => a.coop.live && b.coop.live });
  }, { seed, lag, jitter, w, h, extra, hostExtra }).catch(e => { console.error(errors.join('\n')); throw e; });
  return { page, errors, close: async () => { await browser.close(); }, state: () => page.evaluate(() => ({ host: F.host.duo.state(), guest: F.guest.duo.state() })) };
}

// One page of the game alone on the same fast clock: F = its window, one(seconds, t => true to stop).   ready = when it has loaded (js, in the page)
export async function openOne(url, ready) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--ignore-gpu-blocklist'], executablePath: process.env.BOT_CHROME || undefined }), page = await browser.newPage({ viewport: { width: 640, height: 400 } }), errors = [];
  page.on('pageerror', e => errors.push('PAGE ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); page.on('console', m => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(clock); await page.addInitScript(() => { globalThis.__every = 12; }); await page.goto(base + '/duo.html');
  await page.evaluate(async ([url, ready]) => { const f = document.createElement('iframe'); f.style.cssText = 'width:640px;height:400px;border:0'; f.src = url; document.body.append(f); const w = window.F = f.contentWindow, t0 = Date.now(); while (!w.eval(ready)) { await new Promise(r => setTimeout(r, 200)); if (Date.now() - t0 > 200000) throw new Error('loading took too long'); } w.__v.go(); await new Promise(r => setTimeout(r, 300));
    const ch = new MessageChannel(); let done = null; ch.port1.onmessage = () => done(); window.one = async (s, stop) => { for (let t = 0; t < s; t += 1 / 30) { w.__v.step(1 / 30); await new Promise(r => { done = r; ch.port2.postMessage(0); }); if (stop?.(t) === true) return t; } return s; }; }, [url, ready]).catch(e => { console.error(errors.join('\n')); throw e; });
  return { page, errors, close: () => browser.close() };
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [ha, ga] = arg('skills', 'careful,careful').split(',');
  for (const seed of arg('seed', '123').split(',')) for (let k = 0; k < +arg('tries', 1); k++) {
    const d = await openDuo({ seed, lag: +arg('lag', 60), jitter: +arg('jitter', 30), hostExtra: process.argv.includes('--strong') ? '&strong' : '' }), t0 = Date.now();
    const r = await d.page.evaluate(async ({ ha, ga, from, limit, k, seed, lvl }) => {
      let s = (+seed + k * 977) >>> 0; for (const f of [F.host, F.guest]) f.Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      F.host.duo.start(ha, lvl); F.guest.duo.start(ga, lvl);
      if (from) { const n = F.host.tfRun.layout.rooms.length - 1, room = from === 'boss' ? n : from === 'elite' ? n - 2 : +from; F.host.duo.I.coopRestart(room); }
      let bossT = 0, worst = 0, gap = 0, seen = 0;
      const t = await run(limit, { every: (a, b) => { const A = a.I.G, B = b.I.G; if (A.boss) bossT += 1 / 30;
        for (const e of a.I.enemies) if (e.nid && !e.dead) { const o = b.I.foeOf(e.nid); if (o && !o.dead) { const q = Math.hypot(e.g.position.x - o.g.position.x, e.g.position.z - o.g.position.z); gap += q; seen++; worst = Math.max(worst, q); } }
        return A.bossBeaten && B.bossBeaten; } });
      const left = F.host.duo.state().foes, stuck = F.host.tfRun.info();
      await run(7, { bots: false });
      const show = f => ({ ...f.duo.log, feed: [...f.document.querySelectorAll('.coFeed p')].map(p => p.textContent) });
      return { left, stuck, t: Math.round(t), bossT: +bossT.toFixed(1), gap: +(gap / Math.max(1, seen)).toFixed(2), worst: +worst.toFixed(1), host: { ...F.host.duo.state(), log: show(F.host) }, guest: { ...F.guest.duo.state(), log: show(F.guest) } };
    }, { ha, ga, from: arg('from', ''), limit: +arg('limit', 900), k, seed, lvl: +arg('lvl', 0) });
    const line = p => `lvl ${p.lvl} room ${p.room} ${p.beaten ? 'WON' : 'not beaten'} hp ${p.hp}/${p.max} pots ${p.pots} gold ${p.gold} bag ${p.inv} downs ${p.log.downs} raised ${p.log.raised} restarts ${p.log.restarts}\n      hurt ${JSON.stringify(p.log.hurt)} rooms ${JSON.stringify(p.log.rooms)}\n      treasure ${JSON.stringify(p.treasure)} foes ${p.foes.length} feed ${JSON.stringify(p.log.feed)}`;
    console.log(`seed ${seed} try ${k} ${ha}+${ga}: ${r.t} s, boss ${r.bossT} s, enemies apart on average ${r.gap} m, worst ${r.worst} m (${Math.round((Date.now() - t0) / 1000)} s real)\n host  ${line(r.host)}\n guest ${line(r.guest)}`);
    if (!r.host.beaten) console.log(' LEFT', JSON.stringify(r.left), JSON.stringify(r.stuck));
    if (d.errors.length) console.log(' ERRORS', [...new Set(d.errors)].slice(0, 12).join('\n  '));
    await d.close();
  }
  server.close();
}
