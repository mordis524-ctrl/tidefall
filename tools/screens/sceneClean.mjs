// WHAT STAYS ON THE SCREEN DURING A BOSS'S SCENES: fights him with everything ready (Nolan's four, Nell's two), lets him come and die, and names every sign that is still to be seen.   node tools/screens/sceneClean.mjs [folder for pictures]      WHO=tollkeeper: the last boss instead of the Captain
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), WHO = process.env.WHO || 'captain', link = `?play&zone=drownedKeep&lvl=6&new=evershore&soulTest&seed=11&room=${WHO === 'captain' ? 6 : 9}`, out = process.argv[2] || ''; if (out) fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, link, { w: 1280, h: 720 }), p = G.p; await G.load(400);
const seen = () => p.evaluate(() => {
  const list = new Set(), scene = document.querySelector('#bossScene'), W = innerWidth, H = innerHeight;
  for (const e of document.body.querySelectorAll('*')) {
    if (scene?.contains(e) || e.closest('#bossName,script,style,defs') || e.tagName === 'CANVAS' && e.width >= W * .9) continue;
    const s = getComputedStyle(e); if (s.visibility !== 'visible' || s.display === 'none') continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right < 0 || r.bottom < 0 || r.left > W || r.top > H) continue;
    const paints = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || /^(IMG|svg|CANVAS)$/i.test(e.tagName) || s.backgroundImage !== 'none' || !/, 0\)$|transparent/.test(s.backgroundColor) || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none'; if (!paints) continue;
    let o = 1, top = e; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { o *= +getComputedStyle(n).opacity; if (n.parentElement === document.body) top = n; } if (o < .04) continue;
    list.add((top.id ? '#' + top.id : '.' + top.className) + (top === e ? '' : ' > ' + (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + (e.className?.baseVal ?? e.className))));
  } return [...list];
});
const E = f => p.evaluate(f), S = async n => { for (let k = 0; k < n; k += 10) { await G.step(Math.min(10, n - k), false); await E(() => { tfOpen.G.godMode = true; if (document.querySelector('#hatch.on')) { document.querySelector('#hatch').classList.remove('on'); tfOpen.G.paused = false; tfOpen.G.running = true; } const m = document.querySelector('dialog.mePop[open]'); if (m) [...m.querySelectorAll('button')].at(-1)?.click(); }); } }, active = () => E(() => tfScene.active);
let bad = 0; const look = async (n, count) => { await G.step(1, true); const l = await seen(); console.log(`${n}: ${l.length ? l.length + '\n   ' + l.slice(0, 30).join('\n   ') : 'nothing'}`); if (out) await p.screenshot({ path: path.join(out, n.replace(/\W+/g, '-') + '.jpg'), type: 'jpeg', quality: 82 }); if (count) bad += l.length; };
const boss = async name => {
  for (let i = 0; i < 300 && !await active(); i++) await S(2); if (!await active()) { bad++; return console.log(name, 'never came'); }
  await S(20); if (await active()) await look(name + ' comes', true); for (let i = 0; i < 100 && await active(); i++) { await E(() => { tfScene.skip(true); }); await S(4); }
  await S(60); await E(() => { const st = tfOpen.game.st; for (const k in st.cd) st.cd[k] = 0; }); await S(6); await look(name + ' fights');
  await E(() => { tfOpen.G.hero.overflow = []; tfOpen.game.killEnemy(tfOpen.G.boss); }); for (const n of [2, 30, 60]) { await S(n); if (await active()) await look(`${name} dies +${n}`, true); }
  for (let i = 0; i < 400 && await active(); i++) await S(2); await S(30); await look(name + ' after');
};
if (WHO !== 'tollkeeper') { for (const x of [18.5, 16.6, 15.3, 12.5]) { await E(`tfRun.teleport(${x}, 0, 0, 1)`); await S(3); } await boss('Captain');
}
if (WHO !== 'captain') { await E(() => { tfOpen.game.dungeon.constrain = () => {}; const S = tfRun.info().S, L = tfRun.layout; S.flags.mini = true; for (const id of ['lock', 'table', 'ropes']) S.st[L.by[id].i] = 'cleared'; }); for (let i = 0; i < 60 && !await active(); i++) { await E(() => { const S = tfRun.info().S, L = tfRun.layout, e = L.by.end, g = L.final, y = -28, a = S.st[e.i] === 'ahead'; a ? tfRun.teleport(g.x - g.ux, g.z - g.uz, 0, y) : tfRun.teleport(...e.c.slice(0, 2), 0, y); }); await S(4); await E(() => tfOpen.hands.press('use')); await S(2); await E(() => tfOpen.hands.release('use')); } await boss('Tollkeeper'); }
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 8).join('\n') || 'no errors'); console.log(bad ? `NOT CLEAN: ${bad}` : 'clean'); await G.close(); process.exit(bad ? 1 : 0);
