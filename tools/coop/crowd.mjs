// CO-OP CROWD PICTURE: both heroes in one pile, one picture per screen, to see that the friend has a color of their own.   node tools/coop/crowd.mjs <folder>
import fs from 'node:fs'; import { openDuo, server } from './run.mjs';
const dir = process.argv[2] || '.'; fs.mkdirSync(dir, { recursive: true });
const d = await openDuo({ seed: 123, lag: 60, jitter: 30, w: 1000, h: 700 }), P = d.page;
const r = await P.evaluate(async () => {
  const h = F.host.duo.I, g = F.guest.duo.I, p = h.player.position, alive = () => { for (const f of Object.values(F)) f.duo.I.st.hp = f.duo.I.st.maxHp; };
  for (const e of h.enemies) if (!e.dead) h.killEnemy(e); await run(2, { bots: false }); g.player.position.set(p.x + 2.6, p.y, p.z - .6);
  const kinds = ['sailor', 'skeleton', 'sailor', 'archer']; for (let i = 0; i < 20; i++) { const a = i * 2.4, q = 2 + i * .13; h.makeEnemy(kinds[i % 4], p.x + 1.3 + Math.cos(a) * q, p.z + Math.sin(a) * q); const e = h.enemies.at(-1); e.hp = e.max = 1e6; }
  await run(3, { bots: false, every: alive }); for (const f of Object.values(F)) f.__draw = true; await run(.07, { bots: false });
  return Object.fromEntries(Object.entries(F).map(([k, f]) => [k, [f.tfHeroMark.k, f.tfHeroMark.draws]])); });
console.log(JSON.stringify(r)); for (const [i, f] of (await P.$$('iframe')).entries()) await f.screenshot({ path: `${dir}/crowd${i}.jpg`, type: 'jpeg', quality: 88 });
console.log(d.errors.length ? [...new Set(d.errors)].join('\n') : 'no page errors'); await d.close(); server.close();
