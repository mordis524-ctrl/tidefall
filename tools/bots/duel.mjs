// BALANCE BOTS, one boss of the open world: node tools/bots/duel.mjs [--boss vesperlock] [--classes warrior,ranger,mage] [--skills careful,clumsy]
//        --horde iceCaverns = the horde test room of that zone instead (?horde), one line per level: --lvls 10,40
//        [--tries 3] [--lvl 35] [--weapon epic] [--pots 5]        Same bots and the same needs as tools/bots/run.mjs (BOT_MODULES, BOT_CHROME; THREE_DIR = another place of three@0.170).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const here = path.dirname(new URL(import.meta.url).pathname), root = path.join(here, '../..'), mods = process.env.BOT_MODULES || root, req = createRequire(path.join(mods, 'x.js')), { chromium } = req('playwright'), three = process.env.THREE_DIR || path.join(mods, 'node_modules/three');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.glb': 'model/gltf-binary' };
// Small changes to the served copy only: skip drawing, and let the bot see warnings a player sees on screen.
const patch = (f, s) => {
  const sub = (a, b) => { if (!s.includes(a)) throw new Error('bot patch no longer fits ' + f + ': ' + a); s = s.replace(a, b); };
  if (f === '/js/game/start.js') { sub('lens.render(camera,dt,()=>visuals.render(camera,dt,()=>composer.render()));', ''); sub('updateWater();', ''); sub('updateScenery();', ''); sub('updateHud(dt);', ''); }
  if (f === '/js/game/combat.js') sub("st.hp-=d;souls.onHurt(d);", "globalThis.__hurt?.(d,src);st.hp-=d;souls.onHurt(d);");
  if (f === '/js/boss/iceGiant.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, mists, icicles, chunks, blizzard: () => blizzard, radius: blizzardRadius }), start, think,');
  if (f === '/js/boss/drownedCaptain.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, waves, shots }), start, think,');
  if (f === '/js/boss/forgeTyrant.js') sub('return { start, think,', 'return { haz: () => ({ K, swings, blobs, puddles, meteors, floor: () => floor }), start, think,');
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
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'], executablePath: process.env.BOT_CHROME || undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.on('pageerror', e => console.error('PAGE ERROR', e.message)); page.on('response', r => { if (r.status() >= 400) console.error(r.status(), r.url()); }); await page.addInitScript(clock);
const hz = arg('horde', '');
await page.goto(`${base}/index.html?${hz ? 'play&horde&zone=' + hz : 'bossTest=' + arg('boss', 'vesperlock')}`); await page.waitForFunction(() => (globalThis.tfBossTest || globalThis.tfHorde) && !document.getElementById('load'), null, { timeout: 240000 });
await page.evaluate(() => { __v.go(); return new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); }); await new Promise(r => setTimeout(r, 300));
if (hz) for (const lvl of arg('lvls', '10').split(',')) for (const cls of arg('classes', 'warrior,ranger,mage').split(',')) for (const skill of arg('skills', 'careful').split(',')) for (let k = 0; k < +arg('tries', 3); k++)
  console.log(hz, JSON.stringify(await page.evaluate(async o => (await import('/tools/bots/bot.js')).hordeRun(o), { cls, skill, lvl: +lvl, weapon: arg('weapon', 'rare'), pots: +arg('pots', 3), seed: 100 + k })));
else for (const cls of arg('classes', 'warrior,ranger,mage').split(',')) for (const skill of arg('skills', 'careful').split(',')) for (let k = 0; k < +arg('tries', 3); k++)
  console.log(JSON.stringify(await page.evaluate(async o => (await import('/tools/bots/bot.js')).duel(o), { cls, skill, lvl: +arg('lvl', 35), weapon: arg('weapon', 'epic'), pots: +arg('pots', 5), seed: 100 + k })));
await browser.close(); server.close();
