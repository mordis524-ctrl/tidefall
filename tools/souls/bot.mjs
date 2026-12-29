// THE SOUL FIGHT, played by a pretend player: how long it takes, who does how much damage, how quickly the rings fill. No real person plays like this, but it shows
// numbers that are far off. node tools/souls/bot.mjs [fights] [skill 0..1] [combo|single|none]      Needs three@0.170.0 (THREE_DIR or /home/claude/cdn)
import { fileURLToPath } from 'url'; import { open } from '../speed/harness.mjs';
const [fights = 2, skill = .6, style = 'combo'] = process.argv.slice(2), dir = fileURLToPath(new URL('../../', import.meta.url));
const h = await open(dir, '?play&zone=soulArena&lvl=10&new=soulDemo', { w: 640, h: 360, seed: 7, init: "try{localStorage.setItem('tf_soul_lesson2','1')}catch{}" }); await h.load(200);
await h.p.evaluate(async ([skill, style]) => {
  const M = await import(location.origin + '/js/controls/moveKeys.js'), GF = await import(location.origin + '/js/fx/giantFx.js'), S = tfSouls, O = () => S.G.open; let held = false, react = null, back = 0;
  window.__book = []; window.__log = { full: 0, t: 0, dodges: 0, late: 0, ults: 0, combos: 0, starts: null }; let lateWas = 0;
  window.__bot = dt => {
    const L = window.__log, P = S.P, F = O()?.fight; if (!F) return; L.t += dt; if (F.late > lateWas + .2) L.late++; lateWas = F.late; if (!L.full && S.rings.both) L.full = L.t; if (S.n === 2 && !L.starts) L.starts = [+L.t.toFixed(1), +S.rings.v.nell.toFixed(2)]; const E = S.powers.foes(), e = E.sort((a, b) => Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z) - Math.hypot(b.g.position.x - P.x, b.g.position.z - P.z))[0];
    if (!e) { M.setStick(null); if (held) { F.release(); held = false; } return; } if (!F.locked) F.lock();
    const d = Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) - .5 * e.def.size, a = Math.atan2(e.g.position.x - P.x, -(e.g.position.z - P.z)), y = O().rig.yaw * Math.PI / 180, r = a - y;
    const m = [...S.foes.marks.live, ...S.foes.heavy.live].filter(m => !m.gone && m.age < m.wind && GF.inside(m, P.x, P.z, .3)).sort((a, b) => a.wind - a.age - b.wind + b.age)[0];
    if (m && m !== react) { react = m; m.see = Math.random() < skill; m.at = .10 + Math.random() * .32; } if (m && m.see && m.wind - m.age < m.at) { m.see = false; back = .45; M.setStick({ x: Math.random() < .5 ? -1 : 1, z: .3 }); O().hands.press('dodge'); L.dodges++; }
    back -= dt; if (back > 0) { if (held) { F.release(); held = false; } return; }
    M.setStick(d > 1.4 ? { x: Math.sin(r), z: -Math.cos(r) } : null); const want = d < 2.4; if (want !== held) { want ? F.press() : F.release(); held = want; }
    const K = S.D.hero, near = S.enemies.filter(q => !q.dead && !q.dying && Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z) < 5).length; if (K.marks.whole > 0 && !K.busy && Math.random() < dt * 1.6) { const w = S.foes.armored(e) ? 'leap' : ['leap', 'dash', 'hang'][Math.floor(Math.random() * 3)]; if (!(w === 'hang' && K.hanging) && K.marks.whole >= { dash: 1, leap: 2, hang: 3 }[w]) { O().hands.press(w); L[w] = (L[w] || 0) + 1; } } if (K.hanging === 3 && near && Math.random() < dt * 1.5) O().hands.press('hang');
    if (window.__order) { const low = S.souls.list.some(s => s.life < .35 && !(s.down > 0)), want = low ? 'back' : 'attack'; if (S.souls.order !== want && Math.random() < dt * 2) O().hands.press(want); } for (const s of S.souls.list) if (s.down > 0 && !s.wasDown) { s.wasDown = true; L.downs = (L.downs || 0) + 1; } else if (!(s.down > 0)) s.wasDown = false;
    if (S.st.hp < S.st.maxHp * .6 && S.souls.rested === 0 && Math.random() < dt * 1.5) { O().hands.press('guard'); L.helps = (L.helps || 0) + 1; }          // "I need some help"
    if (S.st.hp < S.st.maxHp * .4 && S.st.pots > 0 && Math.random() < dt * 2) O().hands.press('potion');
    if (style === 'combo' && S.rings.both && Math.random() < dt) { O().hands.press('combo'); L.combos++; } if (style === 'single') for (const k of ['nell', 'wick']) if (S.rings.full(k) && Math.random() < dt) { O().hands.press(k + 'Ult'); L.ults++; }
  };
}, [+skill, style]);
for (let k = 0; k < +fights; k++) {
  const out = await h.p.evaluate(async () => { const S = tfSouls, D = S.D; window.__draw = false; for (let i = 0; i < 30 * 420 && !D.over; i++) { window.__bot(1 / 30); window.__pump(1000 / 30); if (i % 300 === 0) await new Promise(r => setTimeout(r)); } const L = window.__log, t = D.powers.tally, r = { won: D.won, seconds: +L.t.toFixed(0), hp: Math.round(S.st.hp / S.st.maxHp * 100) + '%', potions: S.st.pots, souls: +(t.souls / (t.souls + t.hero)).toFixed(3), ringsFullAt: +L.full.toFixed(0), ogreAt: L.starts, dodges: L.dodges, late: L.late, ults: L.ults, combos: L.combos, leap: L.leap, dash: L.dash, hang: L.hang, soulsDown: L.downs || 0, helps: L.helps || 0 };
    for (let i = 0; i < 150; i++) window.__pump(1000 / 30); r.board = document.getElementById('sdOver').open; document.querySelector('#sdOver button').click(); r.again = !D.over && S.n === -1; window.__log = { full: 0, t: 0, dodges: 0, late: 0, ults: 0, combos: 0, starts: null }; return r; });
  console.log(JSON.stringify(out));
}
const errs = [...new Set(h.errs)].filter(e => !/value of undefined|ERR_/.test(e)); console.log('errors:', errs.length ? errs.slice(0, 5) : 'none'); await h.close();
