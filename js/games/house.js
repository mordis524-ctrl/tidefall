// THE FAIR CHANCE, the playing side: sits the hero at a table, shows the panel, and moves the lamps, snails, cards and the frog of the room.
// Rules and odds: chance.js · words: stories.js · look: css/games.css · the room: assets/models/blender/redmoon/merry_house (js/land/rooms.js).
//   const house = createHouse({ rooms, hero: () => G.hero, save, sfx, toast, pause })      house.frame(dt) every drawn frame
import { HOUSE, LAMPS, lampsGame, SNAILS, WORDS, DERBY, derbyOdds, derbyPays, derbyRace, LIE, lieRound, purse, addLeaves } from './chance.js';
import { deck, claim, line } from './stories.js';
import { icon } from '../ui/icons.js';

const ROOM = 'fairChance', COLORS = ['#e0483c', '#3aa860', '#e8b23a', '#8b56c9', '#a8cf3e'], num = v => v.toLocaleString('en-US'), of100 = p => Math.round(p * 100);
export const PRIZES = [
  { id: 'soup', name: 'A soup with your name', cost: 300, note: 'It’s the same soup. It just knows you now.' },
  { id: 'chair', name: 'A chair with your name on it', cost: 2000, note: 'By the table. Nobody else sits in it. They’ve tried.' },
  { id: 'snail', name: 'A retired snail', cost: 5000, note: 'Follows you everywhere. Arrives later.' },
];
export function createHouse({ rooms, hero, save, sfx, toast, pause, won = () => {} }) {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/games.css', import.meta.url).href; document.head.append(css);
  const box = document.createElement('div'); box.id = 'fair'; box.hidden = true; box.innerHTML = '<div class="side" role="dialog" aria-label="The Fair Chance"></div>'; document.body.append(box);
  const side = box.firstChild; let open = null, stake = HOUSE.stakes[0], tasks = [], clock = 0;
  for (const t of ['pointerdown', 'mousedown', 'click', 'touchstart', 'wheel', 'contextmenu']) box.addEventListener(t, e => e.stopPropagation(), { passive: true });
  addEventListener('keydown', e => { if (!open) return; if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); return; } e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (!open.busy) leave(); } else if (/^[1-9]$/.test(e.key)) side.querySelector(`[data-key="${e.key}"]:not(:disabled)`)?.click(); }, true);

  // ---- small helpers ----
  const node = n => rooms.node(ROOM, n), info = g => rooms.room(ROOM).info.games[g];
  const home = o => o && (o.userData.home ||= { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() });
  const back = o => { const h = home(o); if (h) { o.position.copy(h.p); o.rotation.copy(h.r); o.scale.copy(h.s); } };
  const run = (seconds, fn) => new Promise(done => tasks.push({ t: 0, seconds, fn, done })), wait = s => run(s, () => {});
  const ease = k => 1 - (1 - k) ** 3, H = () => hero(), P = () => purse(H());
  const pay = n => { addLeaves(H(), n); save(); const p = side.querySelector('.purse span'); if (p) p.textContent = num(P().leaves); };
  const seat = () => { const f = open?.at; rooms.focus = f ? { x: f[0], z: f[1], near: open.near || .62 } : null; };
  function show(title, odds, says, body) {
    side.innerHTML = `<button type="button" class="close" aria-label="Get up">${icon('close', { cls: 'inherit' })}</button><h2></h2><div class="purse"><i class="leaf"></i><span>${num(P().leaves)}</span></div><p class="odds"></p><div class="says"><b>Merry Copperluck</b><span></span></div><div class="body"></div>`;
    side.querySelector('.close').onclick = () => { if (!open?.busy) { sfx('turn'); leave(); } };
    side.querySelector('h2').textContent = title; side.querySelector('.odds').textContent = odds; side.querySelector('.says span').textContent = says; const el = side.querySelector('.body'); body?.(el); return el;
  }
  const says = t => { const s = side.querySelector('.says span'); if (s) s.textContent = t; };
  function button(el, text, fn, { small, cls = '', key, off } = {}) { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; if (small) { const s = document.createElement('small'); s.textContent = small; b.append(s); } if (key) b.dataset.key = key; b.disabled = !!off; b.onclick = () => { if (!b.disabled) { sfx('turn'); fn(b); } }; el.append(b); return b; }
  const row = el => { const r = document.createElement('div'); r.className = 'row'; el.append(r); return r; };
  function stakes(el, then) {
    const r = row(el); if (P().leaves < stake) stake = HOUSE.stakes[0];
    for (const s of HOUSE.stakes) button(r, s + ' leaves', b => { stake = s; r.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b)); }, { cls: 'soft' + (s === stake ? ' on' : ''), off: P().leaves < s });
    return then;
  }
  const poor = el => { if (P().leaves >= HOUSE.stakes[0]) return false; button(row(el), 'Have the soup', soup, { small: 'Comes with ' + HOUSE.soup + ' leaves.' }); return true; };
  const exit = el => button(row(el), 'Get up', leave, { cls: 'soft' });

  function sit(id, at, near) {
    const h = H(), p = P(); open = { id, at, near }; pause(true); box.hidden = false; document.documentElement.classList.add('seated'); seat(); rooms.hush?.(true);
    if (!p.met) { p.met = true; addLeaves(h, HOUSE.gift); p.evenings++; save(); show('The Fair Chance', 'Play leaves only. They can’t be bought, and they buy nothing outside.', line(H().story?.met?.gambler ? 'known' : 'first'), el => button(row(el), 'Thank you, I think', () => GAMES[id]())); return; }
    GAMES[id]();
  }
  function leave() { if (!open) return; tidy(); open = null; tasks = []; box.hidden = true; document.documentElement.classList.remove('seated'); rooms.focus = null; pause(false); }
  function tidy() { for (let i = 1; i <= 9; i++) { back(node('hood_' + i)); const f = node('flame_' + i); if (f) f.visible = true; } SNAILS.forEach((s, i) => { back(node('snail_' + (i + 1))); const w = node('wings_' + (i + 1)); if (w) w.visible = false; }); for (let i = 1; i <= 3; i++) { const c = node('laid_' + i); if (c) c.visible = false; } }

  // ---------- Nine Lamps ----------
  function lamps(game = null, bet = 0) {
    const odds = 'Three of nine are lit: 3 in 9, then 2 in 8, then 1 in 7. A dark one ends it. The house keeps 2 in 100.';
    if (!game) { tidy(); home(node('hood_1')); return show('Nine Lamps', odds, line('lamps'), el => { if (!poor(el)) { stakes(el); const r = row(el); button(r, 'Light them', () => begin(false)); button(r, 'Light them, please', () => begin(true), { small: 'You get a hint. The lamps pay less.' }); } exit(el); }); }
    function begin(kind) { bet = stake; pay(-bet); game = lampsGame(); for (let i = 0; i < 9; i++) { const f = node('flame_' + (i + 1)); if (f) f.visible = game.isLit(i); } if (kind) game.please(); lamps(game, bet); if (kind) { hint(game.hint); } }
    const el = show('Nine Lamps', odds, game.hint && !game.open.length ? line('please') : line('lamps'), body => {
      const g = document.createElement('div'); g.className = 'grid'; body.append(g);
      for (let i = 0; i < 9; i++) button(g, String(i + 1), () => turn(i), { key: String(i + 1) });
      const r = row(body); open.stop = button(r, 'Stop here', stop, { off: true }); open.next = document.createElement('p'); open.next.className = 'odds'; open.next.style.margin = '12px 0 0'; body.append(open.next); tell();
    });
    function tell() { const [a, b] = game.chance(), f = game.found; if (game.over) return; open.next.textContent = `Next light: ${a} in ${b}. It would pay ${num(Math.floor(bet * game.pays(f + 1)))}.`; if (f) { open.stop.disabled = false; open.stop.textContent = `Stop, and take ${num(Math.floor(bet * game.pays(f)))}`; } }
    async function turn(i) {
      if (open.busy || game.over) return; open.busy = true; const b = el.querySelectorAll('.grid button')[i], hood = node('hood_' + (i + 1)), h = home(hood), O = info('lamps').open; b.disabled = true; sfx('cardTick');
      await run(.12, k => { if (hood) hood.rotation.z = h.r.z + Math.sin(k * 12) * .06; });
      const good = game.turn(i); sfx(good ? 'crit' : 'poof'); b.className = good ? 'lit' : 'dark';
      run(.5, k => { if (!hood) return; const e = ease(k); hood.position.set(h.p.x + O.move[0] * e, h.p.y + O.move[1] * e, h.p.z + O.move[2] * e); hood.rotation.x = h.r.x + O.turn[0] * e; hood.rotation.z = 0; hood.scale.copy(h.s).multiplyScalar(1 + (O.scale - 1) * e); });
      await wait(.45); open.busy = false;
      if (!game.over) { says(line('lit')); tell(); return; }
      const f = game.found; if (f === LAMPS.lit) { const sum = Math.floor(bet * game.pays(3)); pay(sum); sfx('victory'); says(line('three')); after(`${num(sum)} leaves are yours.`, true); } else { says(line('dark')); after(`${num(bet)} leaves went back to the tree.`, false); reveal(); }
    }
    function reveal() { for (let i = 0; i < 9; i++) if (!game.open.includes(i) && game.isLit(i)) { const b = el.querySelectorAll('.grid button')[i]; b.classList.add('lit'); b.style.opacity = .55; } }
    function stop() { if (open.busy) return; const sum = Math.floor(bet * game.pays(game.found)); pay(sum); sfx('coinsNew|coin'); says(line('stop')); after(`${num(sum)} leaves are yours.`, true); reveal(); }
    function after(text, good) { el.querySelectorAll('.grid button').forEach(b => b.disabled = true); open.next.textContent = text; open.next.className = 'odds ' + (good ? 'up' : 'down'); const r = open.stop.parentElement; r.innerHTML = ''; button(r, 'Again', () => lamps()); button(r, 'Get up', leave, { cls: 'soft' }); }
  }
  // the nearest lamp: lifts its hood a finger wide if it says "me", shrinks if it says "not me"
  async function hint(h) { await wait(.7); const hood = node('hood_' + (h.lamp + 1)), was = home(hood); if (!hood) return; says(h.says === 'lit' ? `Lamp ${h.lamp + 1} lifts its hood a little. “Me. It’s me.”` : `Lamp ${h.lamp + 1} pulls its hood down. “Not me.”`); await run(1.2, k => { const w = Math.sin(k * Math.PI); hood.position.y = was.p.y + (h.says === 'lit' ? .14 : -.05) * w; hood.rotation.z = Math.sin(k * 22) * .05 * w; }); back(hood); }

  // ---------- the Snail Derby ----------
  function derby() {
    tidy(); let pick = 0, talk = null; const D = info('derby');
    const el = show('The Snail Derby', 'The chance is on every slate. One of them can be talked to before the race, and there’s a right word for each. The pay is set for whoever finds it.', line('derby'), body => {
      if (poor(body)) { exit(body); return; } stakes(body); const list = row(body);
      SNAILS.forEach((s, i) => { const b = button(list, '', () => { pick = i; mark(); }, { cls: 'soft snail', key: String(i + 1) }); b.style.setProperty('--c', COLORS[i]); b.innerHTML = `<i></i><span>${s.name}<small>${s.look}</small></span><em></em>`; });
      const w = row(body); for (const [k, t] of Object.entries(WORDS)) button(w, t, b => { talk = talk?.word === k && talk.snail === pick ? null : { snail: pick, word: k }; mark(); }, { cls: 'soft word' }).dataset.word = k;
      const r = row(body); button(r, 'Off they go', go); button(r, 'Get up', leave, { cls: 'soft' });
    });
    function mark() { const odds = derbyOdds(); el.querySelectorAll('.snail').forEach((b, i) => { b.classList.toggle('on', i === pick); b.querySelector('em').innerHTML = `${of100(odds[i])} in 100<br>pays ${derbyPays(i).toFixed(2)}`; }); el.querySelectorAll('.word').forEach(b => b.classList.toggle('on', talk?.word === b.dataset.word)); if (talk) says(`To ${SNAILS[talk.snail].name}: “${WORDS[talk.word]}”`); }
    if (P().leaves >= HOUSE.stakes[0]) mark();
    async function go() {
      if (open.busy) return; open.busy = true; const bet = stake, mine = pick; pay(-bet); const race = derbyRace(talk); el.querySelectorAll('button').forEach(b => b.disabled = true); sfx('turn'); says('And they’re off. More or less.');
      const S = SNAILS.map((s, i) => { const o = node('snail_' + (i + 1)); return { o, h: home(o), lane: D.lanes[i], place: race.order.indexOf(i), a: Math.random() * 6, b: 1.6 + Math.random() * 1.4 }; });
      const wings = node('wings_' + (race.winner + 1)); let cheered = false;
      await run(9, k => { for (const s of S) {
        const end = s.place === 0 ? 1 : .95 - s.place * .045 - (s.a % 1) * .02, wob = Math.sin(k * s.b * 9 + s.a) * .05 * Math.sin(k * Math.PI), flying = race.flies && s.place === 0 && k > .55;
        let g = Math.max(0, Math.min(1, k + wob)) * end; if (race.flies && s.place === 0) g = k < .55 ? k * .7 : .385 + (1 - .385) * ((k - .55) / .45);
        const q = g * (s.lane.length - 1), i = Math.min(s.lane.length - 2, Math.floor(q)), f = q - i, x = s.lane[i][0] + (s.lane[i + 1][0] - s.lane[i][0]) * f, z = s.lane[i][1] + (s.lane[i + 1][1] - s.lane[i][1]) * f;
        if (!s.o) continue; s.o.position.set(s.h.p.x + x - s.lane[0][0], s.h.p.y + (flying ? Math.sin((k - .55) / .45 * Math.PI) * .7 : Math.abs(Math.sin(k * 40 + s.a)) * .008), s.h.p.z + z - s.lane[0][1]); s.o.scale.copy(s.h.s); s.o.scale.z *= 1 + .1 * Math.sin(k * 60 * s.b * .5 + s.a);
        if (flying && !cheered) { cheered = true; if (wings) { wings.visible = true; wings.scale.setScalar(1); } sfx('victory'); says(line('fly')); }
      } if (wings?.visible) wings.rotation.z = Math.sin(clock * 34) * .5; });
      const good = race.winner === mine, sum = Math.floor(bet * derbyPays(mine)); if (race.flies) pay(DERBY.party); if (good) pay(sum); sfx(good ? 'coin' : 'poof'); says((race.flies ? '' : SNAILS[race.winner].name + ' wins! ') + line(good ? 'won' : 'lost')); open.busy = false;
      const body = side.querySelector('.body'); body.innerHTML = `<p class="odds ${good ? 'up' : 'down'}">${good ? num(sum) + ' leaves are yours.' : num(bet) + ' leaves went back to the tree.'}${race.flies ? ' And ' + DERBY.party + ' for having been there.' : ''}</p>`; const r = row(body); button(r, 'Again', derby); button(r, 'Get up', leave, { cls: 'soft' });
    }
  }

  // ---------- Tell Me a Lie ----------
  function lie() {
    tidy(); const el = show('Tell Me a Lie', 'Three rounds. A truth is 1 point, a lie she swallows is 3. Merry calls right 6 times in 10. A wrong call gives the other one 2. She starts with 1, because it’s her house.', line('lie'), body => { if (!poor(body)) { stakes(body); button(row(body), 'Deal', go); } exit(body); });
    async function go() {
      const bet = stake; pay(-bet); const R = lieRound(), cards = deck(H()); let you = 0, he = LIE.head; const body = side.querySelector('.body');
      const score = () => `<div class="score"><span>You ${you}</span><span>Merry ${he}</span></div>`, ask = list => new Promise(ok => { body.innerHTML = score(); const r = row(body); list.forEach(([t, small, v], i) => button(r, t, () => ok(v), { cls: 'wide' + (i ? ' soft' : ''), small, key: String(i + 1) })); });
      for (let k = 0; k < LIE.rounds && open?.id === 'lie'; k++) {
        const c = cards[k] || { truth: 'I came here on my own two feet.', lies: ['I came here on somebody else’s feet.', 'I came by snail.'] }; says('Your turn. What have you done, then?');
        const said = await ask([[c.truth, 'True. 1 point if she lets it go.', 0], [c.lies[0], 'A lie. 3 points if she swallows it.', 1], [c.lies[1], 'A lie. 3 points if she swallows it.', 1]]);
        const card = node('laid_' + (k + 1)); if (card) { const h = home(card); card.visible = true; run(.3, q => { card.position.y = h.p.y + (1 - ease(q)) * .5; }); } sfx('cardTick'); body.innerHTML = score(); says('Hmm...'); await wait(.9);
        const t = R.tell(said); you += t.points; he += t.merry; says(line(said ? (t.calls ? 'caught' : 'swallowed') : t.calls ? 'doubted' : 'swallowed')); sfx(t.points ? 'pickup' : 'poof'); body.innerHTML = score(); await wait(1.7); if (!open) return;
        const m = R.merry(); says('My turn. ' + claim(H(), m.lies)); body.innerHTML = score(); await wait(.5); if (m.blinks) blink(); else sigh(); await wait(.8);
        const called = await ask([['That’s a lie', 'Right: 2 points for you. Wrong: 2 for her.', true], ['I believe you', 'If it was a lie: 3 points for her.', false]]), r = R.call(m, called); you += r.you; he += r.merry;
        says(line(m.lies ? (called ? 'mecaught' : 'mefooled') : called ? 'metrue' : 'mefair')); sfx(r.you ? 'pickup' : 'turn'); body.innerHTML = score(); await wait(1.8); if (!open) return;
      }
      const sum = you > he ? Math.floor(bet * LIE.pays) : you === he ? bet : 0; pay(sum); says(line(you > he ? 'youwin' : you === he ? 'tie' : 'iwin')); sfx(you > he ? 'victory' : 'turn');
      body.innerHTML = score() + `<p class="odds ${sum ? 'up' : 'down'}">${sum > bet ? num(sum) + ' leaves are yours.' : sum ? 'You get your ' + num(bet) + ' back.' : num(bet) + ' leaves went back to the tree.'}</p>`; const r = row(body); button(r, 'Again', lie); button(r, 'Get up', leave, { cls: 'soft' });
    }
  }
  const blink = async () => { const f = node('frog'), h = home(f); if (!f) return; for (let i = 0; i < 2; i++) await run(.22, k => { const w = Math.sin(k * Math.PI); f.scale.set(h.s.x * (1 + .12 * w), h.s.y * (1 - .3 * w), h.s.z * (1 + .12 * w)); }); back(f); sfx('cardTick'); };
  const sigh = async () => { const f = node('frog'), h = home(f); if (!f) return; await run(.9, k => { f.scale.y = h.s.y * (1 + .05 * Math.sin(k * Math.PI)); }); back(f); };

  // ---------- soup and prizes ----------
  function soup() { const own = P().won.soup ? `One ${H().name}, hot.` : null; if (P().leaves >= HOUSE.stakes[0]) { show('The soup', 'For people with nothing left. That’s the rule.', line('full'), exit); return; } addLeaves(H(), HOUSE.soup - P().leaves); save(); sfx('potion'); show('The soup', `Comes with ${HOUSE.soup} leaves.`, own ? own + ' ' + line('soup') : line('soup'), el => button(row(el), 'It really is good', leave)); }
  function prizes() {
    show('The shelf', 'Looks, comfort and a snail. Nothing on it makes you stronger.', P().won.snail ? 'How is he? Has he caught up yet?' : 'Everything on this shelf has a story. I made up most of them.', el => { for (const z of PRIZES) { const own = P().won[z.id]; button(row(el), z.name + (own ? '' : ` for ${num(z.cost)}`), () => { addLeaves(H(), -z.cost); P().won[z.id] = 1; save(); sfx('victory'); won(z.id); dress(); prizes(); says('Sold! No take-backs. Well. One take-back.'); }, { cls: 'wide' + (own ? ' soft' : ''), small: own ? 'Yours.' : z.note, off: own || P().leaves < z.cost }); } exit(el); });
  }
  const dress = () => { const c = node('your_chair'); if (c) c.visible = !!H()?.fairChance?.won.chair; };
  const GAMES = { lamps, derby, lie, soup, prizes };

  // ---------- the seats ----------
  const room = rooms.room(ROOM);
  if (room) for (const [spot, name, id, near] of [['lampsSeat', 'Play Nine Lamps', 'lamps', .6], ['derbySeat', 'Watch the Snail Derby', 'derby', .55], ['lieSeat', 'Tell Me a Lie', 'lie', .6], ['soup', 'Ask about the soup', 'soup', .8], ['prizes', 'Look at the shelf', 'prizes', .8]]) {
    const s = room.shape.spots[spot]; if (!s) continue; const table = { lamps: [-6, 1.7], derby: [.2, 1.6], lie: [5.75, 4.3] }[id] || [s[0], s[1]], at = spot === 'soup' ? [s[0] - 1.9, s[1]] : [s[0], s[1]];
    rooms.offer(ROOM, { at: [room.x + at[0], room.z + at[1]], name, r: 1.7, run: () => sit(id, [room.x + table[0], room.z + table[1]], near) });
  }
  return { sit, leave, dress, get open() { return open; }, frame(dt) { clock += dt; for (const t of [...tasks]) { t.t += dt; const k = Math.min(1, t.t / t.seconds); t.fn(k); if (k >= 1) { tasks.splice(tasks.indexOf(t), 1); t.done(); } } } };
}
