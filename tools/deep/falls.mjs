// THE NEW DROWNED KEEP: jumping over the low walls.   node tools/deep/falls.mjs      Down the whole shaft, past a shut gate, onto a lower stair, off the Lookout.
import { open } from '../speed/harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), G = await open(REPO, `?play&zone=drownedKeep&lvl=6&new=${process.env.NEW || "nearAll,newKeep"}&seed=11`, { w: 640, h: 360 }), p = G.p; let bad = 0; await G.load(400);
const jump = async (name, [x, z, y], yaw, seconds, want, free) => {
  if (free) { await p.evaluate(() => { const S = tfRun.info().S; for (const i in S.st) if (!tfRun.layout.rooms[i].def.boss) S.st[i] = 'cleared'; for (const q of tfRun.map.paths) S.open[q.id] = 1; }); await G.step(10, false); }
  await p.evaluate(([x, z, y, yaw]) => { tfRun.teleport(x, z, 0, y); tfOpen.rig.look(yaw, 10); }, [x, z, y, yaw]); await G.step(20, false); const a = await p.evaluate(() => { tfOpen.st.hp = tfOpen.st.maxHp; return { y: tfOpen.lift.heroY, x: tfOpen.P.x, z: tfOpen.P.z }; });
  await p.keyboard.down('KeyW'); await G.step(4, false); await p.evaluate(() => tfOpen.jump.press()); await G.step(12, false); await p.evaluate(() => tfOpen.jump.release()); let low = 99, wild = 0, last = null; for (let i = 0; i < seconds * 30; i++) { if (i === 25) await p.keyboard.up('KeyW'); await G.step(1, false); const y = await p.evaluate(() => tfOpen.lift.heroY); low = Math.min(low, y); if (last !== null && Math.abs(y - last) > 2 && y > last && y !== a.y && Math.abs(y - a.y) > 1) wild++; last = y; } await p.keyboard.up('KeyW');
  const b = await p.evaluate(() => ({ y: +tfOpen.lift.heroY.toFixed(1), at: [tfOpen.P.x, tfOpen.P.z].map(v => +v.toFixed(1)), hp: Math.round(tfOpen.st.hp / tfOpen.st.maxHp * 100), dead: !!tfOpen.st.dead, air: tfOpen.jump.air, on: tfRun.layout.pick(tfOpen.P.x, tfOpen.P.z, tfRun.layout.me.y)?.id })), ok = want(b, a, low) && !b.air; if (!ok) bad++; console.log((ok ? 'ok   ' : 'WRONG'), name, 'from', a.y.toFixed(1), 'lowest', low.toFixed(1), JSON.stringify(b), wild ? 'jumped about ' + wild : ''); };
await p.evaluate(() => { tfOpen.game.dungeon.start(0); }); await G.step(20, false);
await jump('from the tower into the shaft, gates shut', [54.5, -3.5, 47], 270, 5, (b, a) => Math.abs(b.y - a.y) < 1 && !b.dead && b.hp > 85);
await jump('from the Toll landing onto a lower floor, gate shut', [38.5, -12, 29], 175, 5, (b, a) => Math.abs(b.y - a.y) < 1.5 && !b.dead);
await jump('a jump on the spot on a landing', [38, -13, 29], 330, 2, (b, a) => Math.abs(b.y - a.y) < .5 && b.hp === 100);
await jump('from the bridge, everything open', [45.3, 4.4, 19], 185, 5, (b, a) => Math.abs(b.y - a.y) < 1.5 && !b.dead, true);
await jump('down the last stairs into the water', [31, 1, -22.5], 80, 4, b => b.on === 'ropes' && !b.dead);
await jump('off the Lookout into the Captain\'s room', [-5, -14.4, 11], 180, 4, b => b.y < 3 && b.on === 'table');
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 5).join('\n') || 'no errors', bad ? '\nNOT OK' : '\nOK'); await G.close(); process.exit(bad ? 1 : 0);
