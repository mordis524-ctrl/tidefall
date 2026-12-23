// PET BATTLES, the evening itself: puts the rules (rules.js), the thinking (mind.js), the stage (stage.js) and the screen (screen.js) together.
//   const r = await petBattle({ renderer, handler:'winnie', hero:{ name, pets:[{id, name, friend}] }, bodies, sky, seen, sfx... });
//   r = { won: true | false | null (stopped) , rounds, seen }      frame: stage.frame(dt) must be called every drawn frame until it is over: petBattle.frame(dt)
import * as T from 'three';
import { FIGHTERS, PERSONALITIES, PERSONALITY_OF, PLACES, RULES } from '../data/petBattles.js';
import { HANDLERS } from '../data/petHandlers.js';
import { petBand, petSfx } from '../audio/petSounds.js';
import { choices, copy, front, mood, naps, newBattle, play, sendIn } from './rules.js';
import { bestNext, decide } from './mind.js';
import { createActor } from './actor.js';
import { createStage, out, smooth, back } from './stage.js';
import { createScreen } from './screen.js';
import { LYING, SCENES, capRoof, eat, face, nap, travel } from './scenes.js';
import { GRANDS } from './grands.js';

// where everybody is: [0] me, [1] the other side. `bench` = the two who wait, `beds` = the first two who sleep (the last one lies down where it stood)
const FIELD = [{ at: [-.66, 0, -1.18], yaw: .66, bench: [{ at: [-2.75, 0, .35], yaw: 2.2 }, { at: [-3.25, 0, 1.65], yaw: 2.5 }], beds: [[-1.72, 0, 2.85, 2.7], [-2.75, 0, 3.45, 2.9]] }, { at: [.40, 0, 1.55], yaw: Math.PI + .30, bench: [{ at: [2.55, 0, 2.55], yaw: Math.PI + .5 }, { at: [3.25, 0, 1.45], yaw: Math.PI + .9 }], beds: [[2.15, 0, .55, 3.0], [2.5, 0, -.65, 2.6]] }];
const COLOR = { showoff: 'Red', sleepy: 'Blue', nosy: 'Yellow', sly: 'Purple', cuddly: 'Pink', grumpy: 'Gray' };
let now = null;
export const petBattle = { get on() { return !!now; }, get stage() { return now?.S; }, get state() { return now; }, frame(dt) { now?.S.frame(dt); }, size() { now?.S.size(); }, start: opts => evening(opts) };

export function lineup(hero, handler) {            // his own pets first, the handler's lent ones fill the team up
  const own = (hero?.pets || []).filter(p => FIGHTERS[p.id]).slice(0, 3).map(p => ({ ...p, own: true })), have = new Set(own.map(p => p.id)); return [...own, ...handler.lends.filter(p => !have.has(p.id))].slice(0, 3);
}
async function evening({ renderer, handler: id = 'winnie', hero = {}, people = null, sky = null, seen = [], seed = Math.random() * 1e9 | 0, mine = null, theirs = null, quick = false, still = false, dressUp = null, duck = null }) {
  const H = HANDLERS[id], L = H.lines, known = new Set(seen), said = new Set(), shade = document.createElement('div'); shade.id = 'pbShade'; document.body.append(shade); void shade.offsetWidth; shade.classList.add('on');
  const teams = [mine || lineup(hero, H), theirs || H.team], S = await createStage({ renderer, place: H.place, sky }), W = createScreen({ sfx: petSfx }), wait = S.wait; S.dpr = renderer.getPixelRatio(); S.scene.userData.dpr = S.dpr; document.documentElement.classList.add('petBattleOn');
  const crew = await Promise.all(teams.map(t => Promise.all(t.map(p => createActor(p.id, { hue: p.coat || 0 }))))); let b = newBattle({ teams, place: H.place, seed }), stopped = false, over = false; const extra = await dressUp?.(S) || null;
  const me = now = { S, W, get b() { return b; }, crew, H }; const faces = crew[0].map(a => portrait(renderer, a));
  // ---- everybody takes a place ----
  const rings = [0, 1].map(s => ring(S)); crew.forEach((c, s) => c.forEach((a, i) => { const q = i ? FIELD[s].bench[i - 1] : FIELD[s]; a.place(q.at, q.yaw); S.add(a); a.side = s; a.i = i; }));
  const roofs = [null, null], up = s => crew[s][b.sides[s].front], view = [0, 1].map(s => b.sides[s].pets.map(p => p.max)), shown = [0, 0]; let plates = false, thinks = false, claps = 0, beats = 0, idle = 0;
  function marks(s) { const p = front(b, s), m = []; if (roofs[s]) m.push('guard'); if (p.warm) m.push('warm'); if (p.soft) m.push('soft'); if (p.cross) m.push('cross'); if (p.drowsy) m.push('drowsy'); return p.nap ? [] : m; }
  const plate = (s, full = true) => W.plate(s, b.sides[s].pets[shown[s]], view[s][shown[s]], full ? marks(s) : roofs[s] ? ['guard'] : []);
  const words = (t, k = {}) => t.replace(/\{(\w+)\}/g, (_, n) => ({ me: hero.name || 'dear', mine: teams[0][b.sides[0].front].name, hers: teams[1][b.sides[1].front].name, ...k })[n] ?? n), some = l => l[Math.floor(Math.random() * l.length)];
  const say = t => W.say(H.name, words(t), H.voice), tell = (key, k) => { if (said.has(key) || !L.first[key]) return false; said.add(key); W.say(H.name, words(L.first[key], k), H.voice); return true; };
  const where = (a, y = a.size.eye + .3) => S.screen(a.spot(0, y, 0));
  // ---- every drawn frame ----
  S.ticks.push(dt => {
    const tall = innerWidth / innerHeight < .9, my = up(0), her = up(1), p0 = plates && my.alive && S.screen([my.home.x - (tall ? .05 : .95), my.home.y + (tall ? 1.42 : 1.55), my.home.z]), p1 = plates && her.alive && S.screen([her.home.x + (tall ? .5 : .55), her.home.y + (her.size.eye + (her.size.up || 0)) * her.pose.big + (tall ? .40 : .66) + (roofs[1] ? .42 : 0), her.home.z]);
    W.frame(dt / S.fast, { plates: [p0, p1], thought: thinks ? S.screen([her.home.x - .46, her.home.y + her.size.eye + (her.size.up || 0) + .24, her.home.z]) : null, says: extra?.head ? S.screen(extra.head()) : S.screen([2.1, 2.2, 3.0]) });
    rings.forEach((r, s) => { const a = up(s); r.follow(a, a.alive && !over, PERSONALITIES[PERSONALITY_OF[a.id]].color, dt); });
    crew.forEach(c => c.forEach(a => { if (a !== up(a.side) && a.alive && a.pose.curl < .1) { a.cheer = Math.max(0, (a.cheer || 0) - dt); a.pose.y = a.cheer > 0 ? Math.abs(Math.sin(S.t * 9 + a.i)) * .16 : 0; } })); extra?.update?.(dt);
    beats += dt / S.fast / .235; const n = Math.floor(beats); if (n > (me.note ?? -1)) { me.note = n; if (!still) petBand(n, Math.min(1, claps * 1.05)); if (n % 4 === 0) duck?.(); }
  });
  const cheer = s => { crew[s].forEach(a => { if (a !== up(s)) a.cheer = 1.1; }); extra?.cheer?.(); };
  // ---- what one event does to the numbers ----
  async function land(e) {
    const a = e.pet !== undefined ? crew[e.side][e.pet] : null, front_ = e.pet === b.sides[e.side]?.front || e.pet === shown[e.side];
    if (e.t === 'tire') { view[e.side][e.pet] = e.left; const q = where(a); if (q) W.float([q[0], q[1] - 10], String(e.n), e.how === 'strong' ? 'strong' : e.by === 'late' || e.by === 'drowsy' ? 'little' : ''); plate(e.side, false); if (e.shield) { roofs[e.side]?.crack(); roofs[e.side] = null; plate(e.side, false); } }
    if (e.t === 'wake' && e.n > 0) { view[e.side][e.pet] = e.left; const q = where(a); if (q && (e.how !== 'rest' || e.n > 5)) W.float([q[0] + 26, q[1] - 24], '+' + e.n, 'up' + (e.how === 'rest' ? ' little' : '')); if (e.pet === shown[e.side]) plate(e.side, false); }
    if (e.t === 'clap') { const was = Math.floor(claps * 10); claps = e.total / RULES.full; S.set.applause(claps); W.lanterns(claps, b.star); for (let i = was; i < Math.floor(claps * 10 + .001); i++) S.wait((i - was) * .12).then(() => petSfx('lantern', i)); petSfx('clap', Math.min(1, e.n / 30)); cheer(e.side); if (e.n > 10) S.bits.burst(['petal', 'star'], [e.side ? 3 : -3.2, 2.2, 1.2], 14, { speed: [.6, 1.6], up: 1, g: 1.6, flutter: .4, sizes: [.08, .16], colors: ['#ffd98a', '#ff8ac4', '#8af0ff', '#c8a0ff'], life: [1.2, 2.2], spin: 3 }); }
    if (e.t === 'mark' && e.mark === 'guard') { const bud = crew[e.side][e.pet]; if (roofs[e.side]) roofs[e.side].crack(); const c = bud.parts.cap.clone(true); c.position.set(0, -.22, 0); c.scale.setScalar(1.25); roofs[e.side] = capRoof(S, c, up(e.side)); plate(e.side, false); }
  }
  // the little joke between two personalities, once it really lands
  function joke(s, how) { const my = up(s), you = up(1 - s), p = PERSONALITIES[PERSONALITY_OF[my.id]]; if (how !== 'strong') return; W.shout('Strong!', p.because); if (PERSONALITY_OF[you.id] === 'sleepy') { you.pose.lid = 0; S.act(you, { y: .4, tall: 1.2 }, .14, out).then(() => S.act(you, { y: 0, tall: .8 }, .14).then(() => S.act(you, { tall: 1 }, .3, back))); } if (PERSONALITY_OF[you.id] === 'nosy') for (let i = 0; i < 3; i++) S.bits.add({ kind: 'moon', at: you.spot((i - 1) * .35, you.size.eye + .4), v: [0, .5, 0], size: .24, color: '#a8c4ff', life: 1.4, wait: i * .12, rot: 0 }); }
  const after = async () => { S.act(up(0), { glow: front(b, 0).warm ? .22 : 0 }, .3); S.act(up(1), { glow: front(b, 1).warm ? .22 : 0 }, .3); };

  // ---- one round on the stage ----
  async function show(ev) {
    W.busy(true); thinks = false; W.think(null); const list = [...ev];
    while (list.length && !stopped) {
      const e = list.shift(), rest = []; const can = known.has(e.id || e.t); W.onTap = can ? () => { S.fast = 6; } : null;
      if (e.t === 'round') continue;
      if (e.t === 'move') {
        while (list.length && (['wake', 'clap', 'mark', 'steal', 'star'].includes(list[0].t) || list[0].t === 'tire' && !['late', 'drowsy'].includes(list[0].by))) rest.push(list.shift());
        const a = up(e.side), you = up(1 - e.side), m = FIGHTERS[a.id].moves[e.i], tire = rest.find(x => x.t === 'tire' && x.side !== e.side), back_ = rest.find(x => x.by === 'bounce'), stars = rest.filter(x => x.t === 'star'), woke = rest.find(x => x.t === 'wake' && x.how === 'care'); plates = true; W.box.classList.toggle('quiet', false); W.shout(m.name, '', 'dull'); let landed = false;
        const hit = () => { if (landed) return; landed = true; for (const x of rest) if (x !== back_ && x.t !== 'star') land(x); if (tire) { if (tire.caught) W.shout('Caught!', 'In the middle of something sneaky.'); else if (tire.shield) W.shout('Under the cap', 'That did very little.', 'dull'); else if (tire.bounce) W.shout('Boing', `${teams[1 - e.side][you.i].name} just sits there.`); else if (e.how === 'strong' && !e.again) joke(e.side, e.how); else if (e.again) W.shout('They saw that coming', '', 'dull'); } };
        await SCENES[m.id]({ S, me: a, you, side: e.side, hit, sfx: petSfx, mine: crew[e.side], info: { ...e, ...tire }, target: woke ? crew[woke.side][woke.pet] : a, basket: extra?.basket?.(1 - e.side) }); hit();
        if (back_) { petSfx('pop'); await S.act(you, { tall: .7 }, .1); S.act(you, { tall: 1.15 }, .12, out).then(() => S.act(you, { tall: 1 }, .3, back)); land(back_); S.bits.burst('star', a.spot(0, .7), 10, { speed: [1.4, 3], g: 4, sizes: [.14, .24], colors: ['#ffe07a', '#fff'], life: .8 }); S.shake(.5); await S.act(a, { z: -.5, tall: .7, roll: .3 }, .14, out); await S.act(a, { z: 0, tall: 1, roll: 0 }, .4, back); }
        known.add(m.id); if (!remark(e, tire, rest)) await wait(.12); for (const x of stars) await star(x);
      } else if (e.t === 'grand') {
        while (list.length && ['tire', 'wake'].includes(list[0].t) && list[0].how === 'grand') rest.push(list.shift()); const a = up(e.side), g = FIGHTERS[a.id].grand; plates = false; W.quiet(); claps = 0; S.wait(.7).then(() => { S.set.applause(0); W.lanterns(0, -1); }); W.shout(g.name, '', 'big'); let landed = false; const hit = () => { if (landed) return; landed = true; plates = true; rest.forEach(land); };
        S.mat.userData.quiet = 1; await GRANDS[g.id]({ S, me: a, you: up(1 - e.side), side: e.side, hit, sfx: petSfx, mine: crew[e.side] }); hit(); plates = true; known.add(g.id); if (e.side) say(some(L.ours)); else say(some(L.cheer));
      } else if (e.t === 'swap') { while (list.length && ['wake', 'clap', 'star'].includes(list[0].t)) rest.push(list.shift()); await change(e, rest); }
      else if (e.t === 'snack') { while (list.length && ['wake', 'clap', 'star'].includes(list[0].t)) rest.push(list.shift()); const a = up(e.side); await eat(S, a, extra?.basket?.(e.side) || [e.side ? 2.4 : -2.4, .5, e.side ? 3 : -1.6], petSfx); rest.filter(x => x.t !== 'star').forEach(land); S.bits.burst(['heart', 'star'], a.spot(0, .8), 12, { speed: [.6, 1.6], up: .8, sizes: [.1, .2], colors: ['#ff9ac4', '#ffe07a'], life: 1 }); await wait(.5); S.shot('home', .6); await S.act(a, { nod: 0, tall: 1, jaw: 0 }, .3); for (const x of rest.filter(q => q.t === 'star')) await star(x); known.add('snack'); }
      else if (e.t === 'tire') { land(e); const a = crew[e.side][e.pet]; S.act(a, { nod: .2, lid: Math.max(.7, a.manner.lid) }, .2).then(() => S.act(a, { nod: 0, lid: a.manner.lid }, .4)); if (e.by === 'drowsy') { petSfx('yawn', 1); await wait(.55); } else await wait(.12); }
      else if (e.t === 'late') { if (!said.has('late')) { petSfx('late'); tell('late'); await wait(.9); } }
      else if (e.t === 'nap') { const a = crew[e.side][e.pet]; if (roofs[e.side] && b.over) { roofs[e.side].crack(); roofs[e.side] = null; } plates = false; a.pose.glow = 0; await nap(S, a, bed(e.side), petSfx); a.benchAt = undefined; plates = !b.over; said.has(e.side ? 'napMe' : 'nap') || tell(e.side ? 'napMe' : 'nap', { hers: teams[1][e.pet].name }); S.shot('home', .8); await wait(.5); known.add('nap'); }
      else if (e.t === 'friend') { const a = crew[e.side][e.pet]; view[e.side][e.pet] = e.left; await S.act(a, { curl: .6, lid: 1, tall: .8 }, .5); await wait(.4); W.shout('Not yet!', `${teams[e.side][e.pet].name} gets up again. For you.`); petSfx('full'); S.bits.burst('heart', a.spot(0, .8), 24, { speed: [1, 2.4], up: 1, sizes: [.14, .26], colors: ['#ff8ac4', '#ffc4e2'], life: 1.3 }); await S.act(a, { curl: 0, lid: a.manner.lid, tall: 1.1 }, .4, back); S.act(a, { tall: 1 }, .2); plate(e.side); await wait(.6); }
      else if (e.t === 'place') { while (list.length && list[0].how === 'place') rest.push(list.shift()); await wave(e, rest); known.add('place'); }
      else if (e.t === 'over') over = true;
      S.fast = 1;
    }
    W.onTap = null; S.fast = 1; for (const s of [0, 1]) { if (roofs[s] && !b.sides[s].guard) { roofs[s].crack(); roofs[s] = null; } if (!b.waits[s]) plate(s); } after(); W.lanterns(claps, b.star); W.busy(false);
  }
  function bed(s) { const q = FIELD[s].beds[crew[s].filter(a => !a.alive).length]; return q ? { at: q.slice(0, 3), yaw: q[3] } : { at: FIELD[s].at, yaw: s ? Math.PI - .5 : 2.6 }; }
  crew.forEach(c => c.forEach((a, i) => { a.benchAt = i ? i - 1 : undefined; }));
  function remark(e, tire, rest) {
    const s = e.side, k = { hers: teams[1][up(1).i].name, mine: teams[0][up(0).i].name, a: COLOR[PERSONALITY_OF[up(s).id]], b: COLOR[PERSONALITY_OF[up(1 - s).id]].toLowerCase() };
    if (tire?.caught && tell('caught', k)) return true; if (tire?.bounce && tell('bounce', k)) return true; if (tire?.shield && tell('shield', k)) return true; if (e.how === 'strong' && tire && tell(s ? 'strongMe' : 'strong', k)) return true; if (e.again && !s && tell('again', k)) return true;
    if (rest.some(x => x.t === 'clap' && x.total >= 10) && Math.floor(claps * 10) > 0 && !said.has('lantern') && !said.has('lanternMe')) return tell(rest.find(x => x.t === 'clap').side ? 'lanternMe' : 'lantern', k); idle += .34; if (Math.random() < idle - .4) { idle = 0; say(some(s ? L.ours : L.cheer)); return true; } return false;
  }
  async function star(e) { S.set.applause(1); W.lanterns(1, e.side); petSfx('full'); S.dim(.3, .3); W.shout(e.side ? 'All ten! Theirs.' : 'All ten! Yours.', e.side ? `${H.name.split(' ')[0]} may do the big one.` : 'Do the big one whenever you like.'); S.shot({ at: [.6, 1.4, -3.4], look: [0, 2.9, 4.5], fov: 48, lift: 0 }, .8); await wait(1.5); S.dim(0, .5); S.shot('home', .7); tell(e.side ? 'starMe' : 'star'); await wait(.6); }
  async function change(e, rest) {
    const s = e.side, a = crew[s][e.from], c = crew[s][e.to], spot = FIELD[s].bench[c.benchAt ?? 0]; plates = false; petSfx('whoosh'); W.shout(teams[s][e.to].name + '!', '', 'dull'); a.benchAt = c.benchAt; c.benchAt = undefined; const go = travel(S, a, spot.at, spot.yaw, .6); await wait(.22); S.act(a, { glow: 0 }, .2); await Promise.all([go, travel(S, c, FIELD[s].at, FIELD[s].yaw, .7, 1.0)]); S.shake(.2); petSfx('settle'); S.bits.burst('puff', [c.home.x, .1, c.home.z], 7, { flat: 1, speed: 1.2, sizes: [.25, .5], color: '#efe2f6', alpha: .6, life: .7 }); shown[s] = e.to; roofs[s]?.over(c); plate(s, false); plates = true; rest.filter(x => x.t !== 'star').forEach(land); if (rest.some(x => x.t === 'clap' && x.why === 'clever')) W.shout('Clever!', 'Just the right one for that.'); if (!s) tell('swap'); await wait(.35); for (const x of rest.filter(q => q.t === 'star')) await star(x); known.add('swap');
  }
  async function wave(e, rest) {
    const a = up(e.side), x = a.home.x, z = a.home.z; petSfx('wave'); S.shot({ at: [1.5, 1.5, -4.6], look: [x * .4, 1.0, 2.6], fov: 44, lift: .04 }, .7); const sea = S.set.SEA, edge = S.set.EDGE; await wait(.55); await S.run(.75, (k, dt) => { for (let i = 0; i < 7; i++) { const w = (Math.random() - .5) * 5; S.bits.add({ kind: Math.random() < .5 ? 'puff' : 'drop', at: [x + w, sea + 1.2 + 2.6 * Math.sin(k * Math.PI * .5) * (1 - (w / 4) ** 2), edge + .2], v: [(x - (x + w)) * .5, 2.2 * (1 - k), -2.8 - Math.random() * 1.6], g: 4.4, size: .16 + Math.random() * .34, color: ['#dffcff', '#8fe8f4', '#7ffbd0'][i % 3], alpha: .9, life: 1.2, rot: Math.random() < .5 ? 0 : undefined, floor: .04 }); } }); S.bits.burst('drop', [x, 1.7, z], 46, { spread: .7, speed: [.2, .8], up: -1.8, g: 5, sizes: [.10, .22], colors: ['#dffcff', '#8fe8f4', '#7ffbd0'], life: .7, rot: 0, floor: .04 }); petSfx('splash'); a.pose.lid = 0; S.act(a, { tall: .8, nod: .2 }, .1); await wait(.25); rest.forEach(land); await S.run(.7, k => { a.pose.yaw = Math.sin(k * 44) * .4 * (1 - k); a.pose.roll = Math.sin(k * 38) * .14 * (1 - k); if (Math.random() < .6) S.bits.burst('drop', a.spot(0, .6), 2, { speed: [1.6, 2.6], g: 4, sizes: [.06, .12], color: '#c8f8ff', life: .6, rot: 0 }); }); a.pose.yaw = a.pose.roll = 0; S.act(a, { tall: 1, nod: 0 }, .25, back); S.shot('home', .7); tell('wave'); await wait(.6);
  }
  // ---- the evening, from hello to good night ----
  const leave = new Promise(ok => { W.stop.onclick = () => { petSfx('pick'); if (stopped || over) return; if (!W.stop.dataset.sure) { W.stop.dataset.sure = 1; W.stop.textContent = 'Stop here?'; setTimeout(() => { delete W.stop.dataset.sure; W.stop.textContent = 'Stop'; }, 3000); return; } stopped = true; ok('stop'); }; }), or = p => Promise.race([p, leave]);
  async function result() {
    if (stopped) { await fade(); return { won: null, rounds: b.round, seen: [...known], stopped: true }; }
    const won = b.winner === 0; plates = false; W.quiet(); W.box.classList.add('done'); const winner = up(b.winner), loser = crew[1 - b.winner].find(a => a.i === b.sides[1 - b.winner].front); S.dim(.35, 1.2); petSfx('goodNight'); S.shot(face(winner, 2.6, .7, .1), .8); await S.act(winner, { tall: 1.16, y: .2 }, .2, out); await S.act(winner, { tall: .9, y: 0 }, .15); await S.act(winner, { tall: 1 }, .25, back); W.shout(won ? 'Good night!' : 'Good night!', won ? `Everybody on ${H.name.split(' ')[0]}’s side is asleep. You won.` : 'Your three are fast asleep. Winnie won?!', 'big'); await wait(1.5);
    // the winner goes over and lies down next to them
    const to = [loser.home.x + (loser.home.x < 0 ? 1.02 : -1.02), 0, loser.home.z + .05], mx = (loser.home.x + to[0]) / 2; S.shot({ at: [mx + .25, 1.0, loser.home.z - 3.5], look: [mx - .05, 1.05, loser.home.z], fov: 46, lift: .10 }, 1.8); await travel(S, winner, to, Math.atan2(loser.home.x - to[0], loser.home.z - to[2]), 1.5, .5); await S.act(winner, { nod: .3 }, .5); await wait(.4); await S.act(winner, { nod: 0 }, .3); winner.pose.wing = 0; winner.yaw = Math.atan2(loser.home.x - to[0], 0) * .35 + Math.PI * .92; await S.act(winner, { ...LYING[winner.id], curl: 1, lid: 1, wag: .3 }, .9); for (let i = 0; i < 3; i++) S.bits.add({ kind: 'heart', at: [(loser.home.x + to[0]) / 2, .9, loser.home.z], v: [0, .35, 0], size: .16 + i * .04, color: '#ff9ac4', life: 2, wait: .3 + i * .4, rot: 0, flutter: .1 }); await wait(.8); say(some(won ? L.won : L.lost)); await wait(1.2);
    const again = await W.ask(won ? 'You won' : 'Winnie won', won ? 'Nobody got hurt, and everybody’s tired. That’s how it should be.' : hero.lost ? 'Again! She’ll have to find something new to be proud of.' : 'That has never happened before.', [['Another one', true], ['That’s enough for tonight', false, true]]); await fade(); return { won, again, rounds: b.round, seen: [...known] };
  }
  async function fade() { over = true; W.quiet(); shade.classList.add('on'); await real(480); }
  const real = ms => new Promise(ok => setTimeout(ok, ms));
  try {
    [0, 1].forEach(s => plate(s)); W.lanterns(0, -1); S.set.applause(0); S.step(.03); await real(60); shade.classList.remove('on');
    if (!quick) { S.shot({ at: [.3, 2.5, -2.2], look: [.9, 3.8, 14], fov: 50, lift: 0 }, 0); S.wait(.6).then(() => S.shot('home', 3.2)); say(some(teams[0].some(p => p.own) ? teams[0].every(p => p.own) ? L.open : L.fill : L.lend)); W.place(PLACES[H.place].line); await or(wait(3.4)); } else S.shot('home', 0);
    if (!stopped) { const to = await or(W.send(b, { faces, title: 'Who goes first?', open: true })); if (!stopped && to) { b.sides[0].front = to; shown[0] = to; const a = crew[0][0], c = crew[0][to], q = FIELD[0].bench[to - 1]; a.benchAt = to - 1; c.benchAt = undefined; petSfx('whoosh'); await Promise.all([travel(S, a, q.at, q.yaw, .6), travel(S, c, FIELD[0].at, FIELD[0].yaw, .7, 1)]); plate(0); } if (!stopped && !quick) say(some(L.open)); }
    while (!b.over && !stopped) {
      const theirs_ = decide(b, 1, { roll: Math.random, bold: H.bold }), m = mood(b, 1, theirs_); plates = true; plate(0); plate(1); W.think(m.mood); thinks = true; if (b.round > 0) tell('mood');
      const mine_ = await or(W.choose(b, { faces })); if (stopped) break; const ev = play(b, [mine_, theirs_]); W.busy(true); await show(ev); if (stopped || b.over) break;
      if (b.waits[0] || b.waits[1]) {
        const their = b.waits[1] ? bestNext(b, 1) : -1, my = b.waits[0] ? (naps(b, 0) === 2 ? b.sides[0].pets.findIndex(p => !p.nap) : await or(W.send(b, { faces, title: 'Who comes next?' }))) : -1; if (stopped) break;
        await Promise.all([[0, my], [1, their]].filter(x => x[1] >= 0).map(async ([s, to]) => { sendIn(b, s, to); const c = crew[s][to]; shown[s] = to; c.benchAt = undefined; petSfx('whoosh'); W.shout(teams[s][to].name + '!', '', 'dull'); await travel(S, c, FIELD[s].at, FIELD[s].yaw, .7, 1); S.bits.burst('puff', [c.home.x, .1, c.home.z], 7, { flat: 1, speed: 1.2, sizes: [.25, .5], color: '#efe2f6', alpha: .6, life: .7 }); roofs[s]?.over(c); plate(s); })); await wait(.2);
      }
    }
    return await result();
  } finally { await real(30); now = null; W.close(); extra?.end?.(); S.dispose(); document.documentElement.classList.remove('petBattleOn'); shade.classList.remove('on'); setTimeout(() => shade.remove(), 600); }
}
// ---------- small things ----------
// the ring under the feet, in the color of the personality
function ring(S) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new T.Color() }, k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float k,t;varying vec2 vU;void main(){float r=length(vU),a=atan(vU.y,vU.x);float w=smoothstep(.045,.02,abs(r-.86)),d=smoothstep(.025,.008,abs(r-.74))*step(.5,fract(a*3.8197+t*.12)),g=exp(-abs(r-.86)*13.)*.4+smoothstep(.95,.1,r)*.13;gl_FragColor=vec4(mix(c,vec3(1.),w*.35),clamp(w+d*.8+g,0.,1.)*k);\n#include <colorspace_fragment>\n}' });
  const o = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m); o.renderOrder = 1; o.position.y = .045; S.scene.add(o); return { follow(a, on, color, dt) { const p = a.root.position; o.position.x = p.x; o.position.z = p.z; o.scale.setScalar(a.size.wide * 1.75); m.uniforms.c.value.lerp(new T.Color(color), Math.min(1, dt * 8)); m.uniforms.t.value += dt; m.uniforms.k.value += ((on && a.pose.y < .8 ? 1 : 0) - m.uniforms.k.value) * Math.min(1, dt * 6); } };
}
// a picture of a pet for its button, taken from the pet itself
function portrait(renderer, a) {
  const N = 256, rt = new T.WebGLRenderTarget(N, N), s = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 20); rt.isXRRenderTarget = true; rt.texture.colorSpace = T.SRGBColorSpace; s.add(new T.HemisphereLight('#ffffff', '#b090c0', 1.15)); const k = new T.DirectionalLight('#fff0d8', 1); k.position.set(1, 2, 3); s.add(k, a.root); const lid = a.pose.lid; if (a.id !== 'bud') a.pose.lid = 0; a.place([0, 0, 0], .5); a.update(.001, V.set(0, 1, 3)); const y = a.size.eye + (a.id === 'zip' ? .02 : .04); c.position.set(0, y + .12, 2.35); c.lookAt(0, y - .02, 0);
  const old = renderer.getRenderTarget(), al = renderer.getClearAlpha(), col = renderer.getClearColor(new T.Color()), sh = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.setRenderTarget(rt); renderer.setClearColor('#000000', 0); renderer.clear(); renderer.render(s, c); const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); renderer.setRenderTarget(old); renderer.setClearColor(col, al); renderer.shadowMap.enabled = sh; rt.dispose(); a.pose.lid = lid; a.root.removeFromParent();
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N); for (let j = 0; j < N; j++) im.data.set(px.subarray((N - 1 - j) * N * 4, (N - j) * N * 4), j * N * 4); g.putImageData(im, 0, 0); return cv.toDataURL();
}
const V = new T.Vector3();
export { choices, copy };
