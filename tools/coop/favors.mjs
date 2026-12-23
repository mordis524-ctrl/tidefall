// CO-OP CHECK FOR FAVORS (C and V): two copies of the real game, each player calls two favors in the boss fight, one of them while the other lies down.
//   BOT_MODULES=... BOT_CHROME=... node tools/coop/favors.mjs        (same needs as run.mjs)
import { openDuo, server } from './run.mjs';
const d = await openDuo({ seed: 123, lag: 60, jitter: 30, w: 480, h: 270 }), P = d.page; let bad = 0;
const ok = (name, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + name, yes ? '' : JSON.stringify(more)); };
await P.evaluate(async () => {
  window.A = F.host; window.B = F.guest; window.nap = ms => new Promise(r => { const c = new MessageChannel(), t = Date.now(); c.port1.onmessage = () => Date.now() - t > ms ? r() : c.port2.postMessage(0); c.port2.postMessage(0); });
  A.duo.I.coopRestart(A.tfRun.layout.rooms.length - 1); await run(4, { bots: false });
  for (let i = 0; i < 20 && !(A.duo.I.G.boss && B.duo.I.G.boss); i++) await run(1);
  window.boss = f => f.duo.I.G.boss; const R = [await A.eval("import('/js/favors/rules.js')"), await B.eval("import('/js/favors/rules.js')")];
  window.take = async (f, a, b) => { const h = f.duo.I.G.hero, s = R[f === A ? 0 : 1].favorState(h); h.guilds = { fighters: { rank: 3 } }; s.test = { ...(s.test || {}), [a]: true, [b]: true }; s.told[a] = s.told[b] = 1; s.worn = [a, b]; s.rest = {}; f.tfFavors.clock.clear();
    for (let i = 0; i < 80; i++) { await run(.3, { bots: false }); await nap(120); const w = f.tfFavors.state().shows; if (w[a] === 'ready' && w[b] === 'ready') return true; } return f.tfFavors.state().shows; };
  window.near = f => { const p = boss(f).g.position; f.duo.I.player.position.set(p.x + (f === A ? 3 : -3), 0, p.z + 2.5); f.duo.I.st.hp = f.duo.I.st.maxHp; };
  window.look = () => ({ host: A.tfFavors.state().running, guest: B.tfFavors.state().running, hostBoss: Math.round(boss(A)?.hp), guestBoss: Math.round(boss(B)?.hp), apart: Math.round(Math.hypot(boss(A).g.position.x - boss(B).g.position.x, boss(A).g.position.z - boss(B).g.position.z) * 10) / 10, mul: [boss(A).exposedMul, boss(B).exposedMul], live: [A.tfCoop.live, B.tfCoop.live], dead: [A.duo.I.st.dead, B.duo.I.st.dead] });
});
const go = f => P.evaluate(f);
ok('both are in the boss fight', await go(() => !!boss(A) && !!boss(B)));
ok('guest has two favors ready', await go(() => take(B, 'lightsOn', 'ninthPrompt')) === true);
let r = await go(async () => { near(A); near(B); const hp = boss(A).hp; const called = [B.tfFavors.call(0), B.tfFavors.call(1)]; await run(2.6, { bots: false }); return { called, hp, ...look() }; });
ok('the guest calls both at once', r.called.every(x => x === true), r); ok('the host draws both of them', r.host.length === 2 && r.host.every(x => !x.mine), r); ok('the guest’s crow hurts the host’s boss', r.hostBoss < r.hp, r); ok('both count the extra damage', r.mul.every(m => m >= 1.2), r);
r = await go(async () => { for (let i = 0; i < 30 && look().host.length + look().guest.length; i++) await run(1, { bots: false }); await run(1, { bots: false }); return look(); });
ok('afterward nothing is left running', !r.host.length && !r.guest.length, r); ok('the boss stands in the same place for both', r.apart < 2.5, r); ok('and has the same health', Math.abs(r.hostBoss - r.guestBoss) <= Math.max(3, r.hostBoss * .03), r);
ok('host has two favors ready', await go(() => take(A, 'goodEvening', 'theHaul')) === true);
r = await go(async () => { near(A); near(B); const hp = boss(B).hp, called = [A.tfFavors.call(0), A.tfFavors.call(1)]; await run(3, { bots: false }); return { called, hp, ...look() }; });
ok('the host calls both at once', r.called.every(x => x === true), r); ok('the guest sees both', r.guest.length === 2 && r.guest.every(x => !x.mine), r); ok('the guest’s boss loses the same health', r.guestBoss < r.hp, r);
r = await go(async () => { await run(8, { bots: false }); await take(B, 'mindTheStep', 'asFresh'); near(A); near(B); A.duo.I.st.invuln = 0; A.duo.I.st.hp = 0; A.duo.I.st.hp = 1; const c = await A.eval("import('/js/game/combat.js')"); (c.hurtPlayer || c.hurt || c.playerHit)?.(9999, boss(A)); await run(.8, { bots: false }); const down = A.duo.I.st.dead, hp = boss(A).hp; near(B); const called = [B.tfFavors.call(0), B.tfFavors.call(1)]; await run(2.6, { bots: false }); return { down, called, hp, ...look() }; });
ok('the host lies down', r.down, r); ok('the guest’s favors still work while he does', r.hostBoss < r.hp, r); ok('the game goes on for both', r.live.every(Boolean), r);
r = await go(async () => { await run(12, { bots: false }); return look(); });
ok('nothing is stuck', !r.host.length && !r.guest.length, r);
ok('no errors on either side', !d.errors.length, d.errors.slice(0, 4));
console.log(bad ? bad + ' problems' : 'all good'); await d.close(); server.close(); process.exit(bad ? 1 : 0);
