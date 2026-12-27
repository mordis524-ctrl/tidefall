// Halfstorm's monsters in the real game.  node tools/open/valelife.mjs <folder> <camp ids,comma> [lvl]      STANDINS=1 = with the stand-ins, FIGHT=seconds = let them fight (he stands still, can't die)
// Per camp: a picture as one meets them, then `FIGHT` seconds of their blows: which states they went through, how much they hurt him, a second picture, any error.
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [, , out = '/tmp/life', ids = 'eastBeach', lvl = 3] = process.argv; fs.mkdirSync(out, { recursive: true });
const G = await open(REPO, `?play&zone=newBellwake&lvl=${lvl}&new=nearAll,packHits,newBellwake&noarrival${process.env.STANDINS ? '&standins' : ''}${process.env.MORE || ''}`, { w: 1280, h: 720 }), p = G.p; try { await G.load(400); } catch (e) { console.log(String(e).slice(0, 900)); console.log(G.errs.slice(0, 8).join('\n')); await G.close(); process.exit(1); }
const shot = async n => { await G.step(2, true); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 84 }); };
for (const id of ids.split(',')) {
  const c = await p.evaluate(async id => { const { CAMPS } = await import('/js/data/land/newvale/camps.js'); return CAMPS.find(c => c.id === id); }, id); if (!c) { console.log('no camp', id); continue; }
  const off = +(process.env.OFF || 11), a = +(process.env.FROM || 0); await p.evaluate(([x, z, y]) => { for (const e of tfLand.foes.live.keys()) e.dead ||= .001; tfLand.go(x, z); tfLand.camps.reset(); tfOpen.rig.look(y, 9); tfOpen.rig.reset(); }, [c.at[0] + Math.sin(a) * off, c.at[1] + Math.cos(a) * off, (a * 57.3 + 0) % 360]);
  for (let i = 0; i < 90; i++) { await G.step(2, false); if (await p.evaluate(() => tfLand.covered())) break; await p.waitForTimeout(40); } await G.step(40, false); await p.evaluate(y => { tfOpen.rig.look(y, 9); tfOpen.rig.reset(); }, a * 57.3); await shot(id);
  const see = () => p.evaluate(at => [...tfLand.foes.live].filter(([e]) => Math.hypot(e.g.position.x - at[0], e.g.position.z - at[1]) < 30).map(([e, f]) => ({ k: e.type, s: f.state, lv: e.def.level, hp: Math.round(e.hp), dmg: Math.round(e.def.dmg), xp: e.def.xp, calm: !!e.calm, peace: !!e.peace })), c.at);
  console.log(id, JSON.stringify(await see()));
  if (process.env.FIGHT) {
    await p.evaluate(([x, z]) => { tfLand.go(x, z + 3); globalThis.__hurt = 0; globalThis.__seen = {}; }, c.at); if (c.peaceful) await p.evaluate(async at => { const { rouse } = await import('/js/peace/peace.js'); for (const [e] of tfLand.foes.live) if (Math.hypot(e.g.position.x - at[0], e.g.position.z - at[1]) < 20) { rouse(e); break; } }, c.at);
    const N = Math.round(process.env.FIGHT * 30); let pic = false; for (let i = 0; i < N; i += 3) { await G.step(3, false); const st = await p.evaluate(() => { const s = tfLand.st; if (s.hp < s.maxHp) { __hurt += s.maxHp - s.hp; s.hp = s.maxHp; } let strike = false; for (const [e, f] of tfLand.foes.live) if (!e.calm) { const k = e.type + ':' + f.state; __seen[k] = (__seen[k] || 0) + 1; if (/snip|lunge|leap|charge|slash|spit/.test(f.state)) strike = true; } return strike; }); if (st && !pic && i > 40) { pic = true; await shot(id + '-blow'); } }
    console.log('   hurt', await p.evaluate(() => [Math.round(__hurt), 'of', tfLand.st.maxHp].join(' ')), JSON.stringify(await p.evaluate(() => __seen)));
  }
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 8).join('\n') || 'no errors'); await G.close();
