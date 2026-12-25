// TWO WEAPONS FOR TWO PLAYERS (switch dualWield): the friend's browser shows both weapons, follows a change, and swings right, left, both.
//   node tools/coop/dual.mjs [--shots dir]
import fs from 'node:fs'; import { openDuo, server } from './run.mjs';
const i = process.argv.indexOf('--shots'), dir = i < 0 ? '' : process.argv[i + 1]; if (dir) fs.mkdirSync(dir, { recursive: true });
let bad = 0; const ok = (n, y, m = '') => { if (!y) bad++; console.log((y ? 'ok    ' : 'WRONG ') + n, y ? '' : JSON.stringify(m).slice(0, 700)); };
const hero = (id, name, cls, o) => ({ id, name, cls, lvl: 22, zone: 'applebellGreen', created: 1, played: 1, titles: {}, stonesVersion: 9, ...o }), w = (name, rar, dmg) => ({ name, rar, slot: 'weapon', hands: 1, icon: 'sword', stats: { dmg, as: .1 }, sockets: 1, stones: [null], marks: [] });
const heroes = { host: hero('host', 'Mara', 'rogue', { eq: { weapon: w('Kris', 'legendary', 40) } }), guest: hero('guest', 'Finn', 'warrior', { line: { branch: 'gladiator', stage: 1, picks: 1 }, eq: { weapon: w('Broadsword', 'rare', 40), left: w('Battle Axe', 'magic', 40) } }) };
const init = `if(window===window.top&&location.pathname==='/duo.html')localStorage.setItem('tf_demo_v1',${JSON.stringify(JSON.stringify({ version: 1, last: null, heroes }))});localStorage.setItem('tf_drops','[]');`;
const d = await openDuo({ seed: 123, lag: 60, jitter: 30, w: dir ? 960 : 640, h: dir ? 600 : 420, extra: '&demo&new=dualWield', hostExtra: '&hero=host', guestExtra: '&hero=guest', init }), P = d.page;
const r = await P.evaluate(async () => {
  const go = s => run(s, { bots: false }), A = F.host.duo, B = F.guest.duo; await go(7); for (const e of A.I.enemies) if (!e.dead) { e.stun = 99; e.hp = e.max = 1e6; }
  const hands = m => ['Right', 'Left'].map(s => m.body.getObjectByName('mixamorig' + s + 'Hand').children.find(c => c.userData.weapon)?.userData.weapon || null);
  const friend = async k => F[k].tfCoop.friendModel();
  const o = { own: [hands(A.I.heroModel), hands(B.I.heroModel)] }; const wait = async f => { for (let i = 0; i < 60 && !f(); i++) { await new Promise(r => setTimeout(r, 150)); await go(.1); } };
  const fa = await friend('host'), fb = await friend('guest'); await wait(() => fa.two?.ready && fb.two?.ready);
  o.friend = [hands(fa), hands(fb)]; o.dual = [!!fa.two?.dual, !!fb.two?.dual, A.I.st.two, B.I.st.two];
  // the host strikes: what does the guest see?
  const e = A.I.enemies.find(e => !e.dead), names = []; if (e) { const p = A.I.player.position; e.g.position.set(p.x + 1.3, 0, p.z); await run(4, { bots: false, every: () => { A.I.st.target = e; e.stun = 9; const s = Object.entries(fb.two.acts() || {}).filter(([k, a]) => k !== 'idle' && k !== 'run' && a[1].isRunning() && a[1].getEffectiveWeight() > .6).map(x => x[0]); for (const n of s) if (names.at(-1) !== n) names.push(n); return false; } }); } o.names = names;
  window.shotReady = true; return o;
});
if (dir) { await P.evaluate(async () => { for (const f of Object.values(F)) f.__draw = true; await run(.067, { bots: false }); }); await P.screenshot({ path: dir + '/dual.png' }); await P.evaluate(() => { for (const f of Object.values(F)) f.__draw = false; }); }
const s = await P.evaluate(async () => { const I = F.host.duo.I, eq = I.st.eq; delete eq.left; I.recalc(); await run(1.5, { bots: false }); const m = F.guest.tfCoop.friendModel(); return { left: m.body.getObjectByName('mixamorigLeftHand').children.some(c => c.userData.weapon), two: !!m.two }; });
ok('an old Rogue comes with a pair, a Gladiator keeps his two', r.own[0].every(Boolean) && r.own[1][1] === 'battleaxe' && r.dual[2] && r.dual[3], r); ok('both browsers show the friend with the same two weapons', JSON.stringify(r.friend) === JSON.stringify([r.own[1], r.own[0]]) && r.dual[0] && r.dual[1], r);
ok('the friend swings right, left, both in turn', /right.*left.*both/.test(r.names.join(' ')), r.names); ok('she takes the left one off, the friend sees it', !s.left && !s.two, s); ok('no page errors', !d.errors.length, [...new Set(d.errors)]);
console.log(bad ? bad + ' wrong' : 'all good'); await d.close(); server.close(); process.exit(bad ? 1 : 0);
