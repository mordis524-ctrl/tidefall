// ONE PLAYER against each Redmoon giant after a change to js/boss/giantKit.js: every move of its table runs, phases, weak moment, death and pay.
//   node tools/coop/giantsSolo.mjs      (on the giants' own test page, on a fast clock; BOT_MODULES and BOT_CHROME like run.mjs)
import { openOne, server } from './run.mjs';
let bad = 0; const ok = (n, yes, more) => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + n, yes ? '' : JSON.stringify(more).slice(0, 600)); };
for (const boss of ['vinegar', 'arch', 'shepherd']) {
  const d = await openOne(`/redmoon-giants-test.html?boss=${boss}&awake`, "globalThis.tfGiants?.get()&&!document.getElementById('load')");
  const r = await d.page.evaluate(async boss => {
    const T = F.tfGiants, { st, player } = T, o = { ran: [], auto: [] }, G = T.get(); st.maxHp = st.hp = 1e7; const at = () => G.g.position;
    const R = boss === 'arch' ? 7 : 4, run_ = G.run; G.run = (g, n) => { o.auto.push(n); run_(g, n); };
    await one(8, () => G.state === 'fight'); o.fight = G.state; const hurt0 = st.hp;
    await one(60, t => { player.position.x = at().x + Math.sin(t * .2) * R; player.position.z = at().z + Math.cos(t * .2) * R; }); o.hurt = hurt0 - st.hp; const own = o.auto.length; o.auto = o.auto.slice(0, own);
    for (const m of Object.keys(G.moves)) { if (m === 'wake') continue; if (st.dead) st.dead = false; st.hp = st.maxHp; G.start(m, ...(m === 'walk' ? [1.5, 3] : m === 'aim' ? [1] : m === 'footBreaks' ? ['fftL'] : [])); const a = G.act; const t = await one(26, () => G.act !== a); o.ran.push([m, +t.toFixed(1)]); }
    G.hp = G.spec.hp * .6; await one(1); o.phase = G.phase; const dizzy = Object.keys(G.moves).find(k => k === 'dizzy') || 'kneel'; G.start(dizzy); await one(8, () => G.e.exposed > 0); await one(.1); o.open = G.e.exposed > 0; const p = G.parts.find(q => q.p.live && ['tap', 'face', 'lantern'].includes(q.id)) || G.parts.find(q => q.p.live), was = G.hp; p.p.hp -= 100; await one(.1); o.took = Math.round(was - G.hp);
    G.hp = 1; const q = G.parts.find(q => q.p.live); q.p.hp -= 10; await one(14, () => G.state === 'remains'); await one(.5); o.end = G.state; o.wins = T.G.hero.worldBosses; return o; }, boss);
  ok(boss + ': wakes and fights by himself, and hits', r.fight === 'fight' && r.auto.length > 6 && r.hurt > 0, r); ok(boss + ': every move runs to its end', r.ran.every(([, t]) => t < 26), r.ran); ok(boss + ': phase 2, the weak moment takes more, he falls and pays', r.phase === 2 && r.open && r.took > 140 && r.end === 'remains' && Object.values(r.wins || {})[0] === 1, r);
  console.log('      ', r.ran.map(x => x.join(' ')).join(' · ')); if (d.errors.length) { bad++; console.log('ERRORS', [...new Set(d.errors)].slice(0, 6).join('\n')); } await d.close();
}
console.log(bad ? bad + ' wrong' : 'all good'); server.close(); process.exit(bad ? 1 : 0);
