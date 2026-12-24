// CHECK: "Report a problem", the sounds of Bellwake and the music spots, in the real game without a graphics card.
//   THREE_DIR=... node tools/report/check.mjs [folder for pictures]
import { open } from '../lead/harness.mjs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), shots = process.argv[2]; let bad = 0;
const ok = (what, yes, more = '') => { console.log(yes ? 'ok  ' : 'BAD ', what, more); if (!yes) bad++; };
const known = /drownedGunner\.bin|lines\.json|status of 404|parameter 'color'|knight\.hair|accounts\.google|Context Lost/;

{ // the Vale
  const g = await open(root, '?demo&play&zone=bellwake&lvl=4&pass=secretword', { w: 1600, h: 900 }), { p } = g, snap = n => shots && p.screenshot({ path: `${shots}/${n}.jpg`, quality: 88, type: 'jpeg' });
  await g.load(300); await g.step(6, false); await p.mouse.move(800, 300); await p.keyboard.press('F9'); await p.waitForTimeout(500);
  const at = async (x, z) => { await p.evaluate(async ([x, z]) => { const { G, player, enemies } = await import('/js/game/index.js'); window.G = G; window.EN = enemies; player.position.set(x, .02, z); }, [x, z]); await g.step(12, false); return p.evaluate(() => G.ambience?.state()); };
  let s = await at(-20, 104); ok('the bed plays after the first key', s?.on && s.playing, JSON.stringify(s?.levels && { place: s.place, brook: +s.levels.brook.toFixed(2), sea: +s.levels.sea.toFixed(2) }));
  s = await at(-19, 28); ok('water at the brook', s.levels.brook > .6, s.levels.brook.toFixed(2)); for (let i = 0; i < 60 && !(await p.evaluate(() => G.vale.covered())); i++) { await g.step(4, false); await p.waitForTimeout(250); } await g.step(4, true); await snap('vale');
  s = await at(0, 126); ok('the sea at the shore', s.levels.sea > .7 && s.levels.brook < .01, s.levels.sea.toFixed(2));
  s = await p.evaluate(async () => { const { makeEnemy, player } = await import('/js/game/index.js'); makeEnemy('sailor', player.position.x + 5, player.position.z - 3); return 1; }); await g.step(12, false); s = await p.evaluate(() => G.ambience.state()); ok('birds stop in a fight', s.war > 0);
  await p.keyboard.press('Escape'); await g.step(3, true); await p.waitForTimeout(900); await snap('pause');
  await p.evaluate(() => { setTimeout(() => { throw new Error('test: the crab forgot his lines'); }, 0); }); await p.waitForTimeout(100);
  await p.click('#pReport'); await p.waitForTimeout(200); await p.waitForTimeout(700); await p.keyboard.type('I was fighting by the water and my hero got stuck. Wow!'); ok('the window is open', await p.evaluate(() => document.getElementById('report').classList.contains('on')));
  await snap('report'); await p.click('#report summary'); await p.waitForTimeout(150); await snap('report-open');
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {}); await p.click('#report [data-do=copy]'); await p.waitForTimeout(200);
  const text = await p.evaluate(() => navigator.clipboard.readText()); console.log('\n' + text + '\n');
  ok('what he wrote is in it', /my hero got stuck\. Wow!/.test(text)); ok('place, hero, error', /Bellwake Vale, demo/.test(text) && /level 4/.test(text) && /forgot his lines/.test(text)); ok('no password, no address', !/secretword|pass=|http/.test(text)); ok('says it is copied', /Copied/.test(await p.textContent('#report .rpSay')));
  await p.keyboard.press('Escape'); ok('Escape goes back to the pause menu', await p.evaluate(() => !document.getElementById('report').classList.contains('on') && document.getElementById('pause').classList.contains('on')));
  await p.setViewportSize({ width: 390, height: 780 }); await p.click('#pReport'); await p.waitForTimeout(900); await snap('report-phone'); const fits = await p.evaluate(() => { const r = document.querySelector('#report .panel').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }); ok('fits a phone', fits); await p.keyboard.press('Escape');
  await p.setViewportSize({ width: 1600, height: 900 }); await g.step(3, true); await p.click('#pSettings'); await p.waitForTimeout(900); await snap('settings');
  ok('Settings still fit', await p.evaluate(() => { const q = document.querySelector('#settings .panel'); return q.scrollHeight - q.clientHeight < 4; }));
  await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; document.body.append(c); c.dispatchEvent(new Event('webglcontextlost')); }); await p.waitForTimeout(800); ok('another stage letting go is no alarm', await p.evaluate(() => !document.getElementById('report').classList.contains('on')));
  await p.evaluate(() => { tfErrors.canvas.dispatchEvent(new Event('webglcontextlost')); }); await p.waitForTimeout(1500); ok('the picture dies: the window comes by itself', await p.evaluate(() => document.getElementById('report').classList.contains('on') && !document.querySelector('#report [data-do=again]').hidden)); await snap('report-picture');
  const errs = g.errs.filter(e => !known.test(e) && !/forgot his lines/.test(e)); ok('no page errors', !errs.length, errs.join('\n')); await g.close();
}
{ // the Keep: today's music stays; with a song in the Captain's spot it changes and comes back
  const g = await open(root, '?play&zone=drownedKeep&boss&lvl=10', { w: 800, h: 450 }), { p } = g;
  const st = () => p.evaluate(async () => (await import('/js/music.js')).musicState()), wait = async f => { for (let i = 0; i < 60; i++) { await g.step(2, false); if (await f()) return true; await p.waitForTimeout(150); } return false; };
  await g.load(300); await p.keyboard.press('F9'); await p.evaluate(async () => { window.G = (await import('/js/game/index.js')).G; });
  ok('the Keep plays its own music', await wait(async () => (await st()).current === 'keep')); ok('the Captain is up', await wait(() => p.evaluate(() => G.boss?.type === 'captain'))); ok('no song yet: nothing changes', (await st()).want === 'keep' && (await st()).current === 'keep');
  await p.evaluate(async () => { const M = await import('/js/music.js'), D = await import('/js/data/music.js'); D.TRACKS.captain = { ...D.TRACKS.ice, here: true }; M.bossMusic(null); M.bossMusic('captain'); });
  ok('with a song: it starts with him', await wait(async () => (await st()).current === 'captain')); await p.evaluate(() => { G.boss = null; });
  ok('and the Keep comes back after him', await wait(async () => (await st()).current === 'keep')); const errs = g.errs.filter(e => !known.test(e)); ok('no page errors', !errs.length, errs.join('\n')); await g.close();
}
console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
